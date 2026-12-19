import "server-only";

import { randomUUID } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/db/client";
import { PRICING_CATALOG_METADATA } from "@/lib/pricing/model-prices";
import {
  buildBaselinePricingSnapshot,
  mergeBaselinePricingSnapshots,
  normalizeBaselinePricingMap,
  type BaselinePricingMap,
  type ModelPriceDrop,
} from "@/lib/pricing/price-change-detector";
import { isValidUuid } from "@/lib/utils/formatting";
import type { ValidatedPriceAlertInput } from "@/lib/validation/price-alert-schema";

export type PriceAlertSaveStatus =
  | "created"
  | "already_subscribed"
  | "updated"
  | "resubscribed";

export interface PriceAlertSaveResult {
  status: PriceAlertSaveStatus;
  alreadySubscribed: boolean;
  isActive: true;
  stack: string[];
  baselineCaptured: boolean;
}

export interface ActivePriceAlertRecord {
  id: string;
  email: string;
  stack: string[];
  unsubscribeToken: string;
  baselinePricing: BaselinePricingMap;
  baselineCatalogVersion: string | null;
}

export type NotificationClaimResult =
  | { status: "claimed"; notificationId: string; isRetry: boolean; retryToken?: string }
  | { status: "already_sent" }
  | { status: "in_progress" };

interface ExistingPriceAlertRow {
  id: string;
  email: string;
  stack: unknown;
  is_active: boolean;
  consented_at: string;
  unsubscribed_at: string | null;
  baseline_pricing?: unknown;
  baseline_catalog_version?: string | null;
}

function normalizeStackArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    )
  ).sort();
}

function stacksEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((val, idx) => val === b[idx]);
}

function escapeLikePattern(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

function isMissingColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    Boolean(error.message?.includes("baseline_pricing"))
  );
}

async function findPriceAlertByEmail(
  normalizedEmail: string
): Promise<{ row: ExistingPriceAlertRow | null; hasMonitoringColumns: boolean }> {
  const supabase = getSupabaseAdmin();
  const pattern = escapeLikePattern(normalizedEmail);

  const primary = await supabase
    .from("price_alert_signups")
    .select(
      "id, email, stack, is_active, consented_at, unsubscribed_at, baseline_pricing, baseline_catalog_version"
    )
    .ilike("email", pattern);

  if (!primary.error) {
    const rows = (primary.data ?? []) as ExistingPriceAlertRow[];
    return {
      row:
        rows.find(
          (row) => String(row.email).trim().toLowerCase() === normalizedEmail
        ) ?? null,
      hasMonitoringColumns: true,
    };
  }

  // Fallback for environments where optional monitoring migration 0004 has not been applied yet.
  if (isMissingColumnError(primary.error)) {
    const legacy = await supabase
      .from("price_alert_signups")
      .select("id, email, stack, is_active, consented_at, unsubscribed_at")
      .ilike("email", pattern);

    if (legacy.error) {
      throw new Error(
        `Failed to look up price alert signup: ${legacy.error.message}`
      );
    }

    const rows = (legacy.data ?? []) as ExistingPriceAlertRow[];
    return {
      row:
        rows.find(
          (row) => String(row.email).trim().toLowerCase() === normalizedEmail
        ) ?? null,
      hasMonitoringColumns: false,
    };
  }

  throw new Error(`Failed to look up price alert signup: ${primary.error.message}`);
}

export async function savePriceAlertSignup(
  input: ValidatedPriceAlertInput
): Promise<PriceAlertSaveResult> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  const catalogVersion = PRICING_CATALOG_METADATA.checkedAt;
  const { row: existing, hasMonitoringColumns } = await findPriceAlertByEmail(
    input.email
  );

  if (!existing) {
    const unsubscribeToken = randomUUID();
    const baselinePricing = buildBaselinePricingSnapshot(input.stackModelIds);
    const payload: Record<string, unknown> = {
      email: input.email,
      stack: input.stackModelIds,
      is_active: true,
      consented_at: nowIso,
      unsubscribed_at: null,
      unsubscribe_token: unsubscribeToken,
    };

    if (hasMonitoringColumns) {
      payload.baseline_pricing = baselinePricing;
      payload.baseline_catalog_version = catalogVersion;
    }

    const { data: inserted, error: insertError } = await supabase
      .from("price_alert_signups")
      .insert(payload)
      .select("id, stack")
      .single();

    if (!insertError && inserted) {
      return {
        status: "created",
        alreadySubscribed: false,
        isActive: true,
        stack: input.stackModelIds,
        baselineCaptured: hasMonitoringColumns,
      };
    }

    // Handle concurrent unique constraint race cleanly when migration 0003 is applied.
    if (insertError?.code === "23505") {
      const concurrent = await findPriceAlertByEmail(input.email);
      if (concurrent.row && concurrent.row.is_active) {
        return {
          status: "already_subscribed",
          alreadySubscribed: true,
          isActive: true,
          stack: normalizeStackArray(concurrent.row.stack),
          baselineCaptured: concurrent.hasMonitoringColumns,
        };
      }
    }

    throw new Error(
      `Failed to store price alert signup: ${insertError?.message ?? "Insert failed"}`
    );
  }

  const existingStack = normalizeStackArray(existing.stack);
  const mergedStack = Array.from(
    new Set([...existingStack, ...input.stackModelIds])
  ).sort();
  const mergedBaseline = mergeBaselinePricingSnapshots(
    normalizeBaselinePricingMap(existing.baseline_pricing),
    mergedStack
  );

  if (existing.is_active) {
    if (stacksEqual(existingStack, mergedStack)) {
      return {
        status: "already_subscribed",
        alreadySubscribed: true,
        isActive: true,
        stack: existingStack,
        baselineCaptured: hasMonitoringColumns,
      };
    }

    const updatePayload: Record<string, unknown> = {
      stack: mergedStack,
      consented_at: nowIso,
    };
    if (hasMonitoringColumns) {
      updatePayload.baseline_pricing = mergedBaseline;
      updatePayload.baseline_catalog_version =
        existing.baseline_catalog_version ?? catalogVersion;
    }

    const { error: updateError } = await supabase
      .from("price_alert_signups")
      .update(updatePayload)
      .eq("id", existing.id);

    if (updateError) {
      throw new Error(
        `Failed to update price alert stack: ${updateError.message}`
      );
    }

    return {
      status: "updated",
      alreadySubscribed: false,
      isActive: true,
      stack: mergedStack,
      baselineCaptured: hasMonitoringColumns,
    };
  }

  // Reactivate only upon fresh explicit consent and rotate unsubscribe token.
  const resubPayload: Record<string, unknown> = {
    stack: mergedStack,
    is_active: true,
    consented_at: nowIso,
    unsubscribed_at: null,
    unsubscribe_token: randomUUID(),
  };
  if (hasMonitoringColumns) {
    resubPayload.baseline_pricing = mergedBaseline;
    resubPayload.baseline_catalog_version =
      existing.baseline_catalog_version ?? catalogVersion;
  }

  const { error: resubscribeError } = await supabase
    .from("price_alert_signups")
    .update(resubPayload)
    .eq("id", existing.id);

  if (resubscribeError) {
    throw new Error(
      `Failed to reactivate price alert signup: ${resubscribeError.message}`
    );
  }

  return {
    status: "resubscribed",
    alreadySubscribed: false,
    isActive: true,
    stack: mergedStack,
    baselineCaptured: hasMonitoringColumns,
  };
}

export async function unsubscribePriceAlertByToken(
  token: string
): Promise<boolean> {
  const cleanToken = token.trim();
  if (!isValidUuid(cleanToken)) {
    return false;
  }

  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from("price_alert_signups")
    .update({
      is_active: false,
      unsubscribed_at: nowIso,
    })
    .eq("unsubscribe_token", cleanToken)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to unsubscribe price alert: ${error.message}`);
  }

  return Boolean(data);
}

export class MonitoringMigrationMissingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MonitoringMigrationMissingError";
  }
}

export async function listActivePriceAlertSignups(): Promise<
  ActivePriceAlertRecord[]
> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("price_alert_signups")
    .select(
      "id, email, stack, unsubscribe_token, baseline_pricing, baseline_catalog_version"
    )
    .eq("is_active", true);

  if (error) {
    if (isMissingColumnError(error)) {
      throw new MonitoringMigrationMissingError(
        "Database migration 0004_price_alert_monitoring.sql is required before running price monitoring."
      );
    }
    throw new Error(`Failed to list active price alert signups: ${error.message}`);
  }

  return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
    id: String(row.id),
    email: String(row.email),
    stack: normalizeStackArray(row.stack),
    unsubscribeToken: String(row.unsubscribe_token),
    baselinePricing: normalizeBaselinePricingMap(row.baseline_pricing),
    baselineCatalogVersion:
      typeof row.baseline_catalog_version === "string"
        ? row.baseline_catalog_version
        : null,
  }));
}

export async function claimPriceAlertNotification(params: {
  signupId: string;
  changeKey: string;
  catalogVersion: string;
  affectedModels: readonly ModelPriceDrop[];
}): Promise<NotificationClaimResult> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  const compactModels = params.affectedModels.map((m) => ({
    modelId: m.modelId,
    providerId: m.providerId,
    drops: m.drops,
  }));

  const { data: inserted, error: insertError } = await supabase
    .from("price_alert_notifications")
    .insert({
      signup_id: params.signupId,
      change_key: params.changeKey,
      catalog_version: params.catalogVersion,
      affected_models: compactModels,
      status: "sending",
      updated_at: nowIso,
    })
    .select("id")
    .single();

  if (!insertError && inserted) {
    return {
      status: "claimed",
      notificationId: String(inserted.id),
      isRetry: false,
    };
  }

  if (insertError?.code === "PGRST205" || insertError?.code === "42P01") {
    throw new MonitoringMigrationMissingError(
      "Database migration 0004_price_alert_monitoring.sql is required before running price monitoring."
    );
  }

  if (insertError?.code !== "23505") {
    throw new Error(
      `Failed to claim price alert notification: ${insertError?.message ?? "Insert failed"}`
    );
  }

  const { data: existing, error: fetchError } = await supabase
    .from("price_alert_notifications")
    .select("id, status")
    .eq("signup_id", params.signupId)
    .eq("change_key", params.changeKey)
    .maybeSingle();

  if (fetchError || !existing) {
    throw new Error(
      `Failed to inspect existing price alert notification: ${fetchError?.message ?? "Missing row"}`
    );
  }

  if (existing.status === "sent") {
    return { status: "already_sent" };
  }
  if (existing.status === "sending") {
    return { status: "in_progress" };
  }

  // Only failed rows may be retried, guarded atomically on status='failed'.
  const { data: retried, error: retryError } = await supabase
    .from("price_alert_notifications")
    .update({
      status: "sending",
      error_message: null,
      updated_at: nowIso,
    })
    .eq("id", existing.id)
    .eq("status", "failed")
    .select("id")
    .maybeSingle();

  if (retryError) {
    throw new Error(
      `Failed to retry price alert notification: ${retryError.message}`
    );
  }

  if (!retried) {
    return { status: "in_progress" };
  }

  return {
    status: "claimed",
    notificationId: String(retried.id),
    isRetry: true,
    retryToken: randomUUID(),
  };
}

export async function markPriceAlertNotificationSent(
  notificationId: string,
  providerMessageId: string
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  const { error } = await supabase
    .from("price_alert_notifications")
    .update({
      status: "sent",
      provider_message_id: providerMessageId,
      error_message: null,
      sent_at: nowIso,
      updated_at: nowIso,
    })
    .eq("id", notificationId);

  if (error) {
    throw new Error(
      `Failed to mark price alert notification as sent: ${error.message}`
    );
  }
}

export async function markPriceAlertNotificationFailed(
  notificationId: string,
  errorMessage: string
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  const sanitized = errorMessage
    .replace(/re_[a-zA-Z0-9_-]{8,}/g, "[redacted]")
    .slice(0, 400);

  await supabase
    .from("price_alert_notifications")
    .update({
      status: "failed",
      error_message: sanitized,
      updated_at: nowIso,
    })
    .eq("id", notificationId);
}

export async function updatePriceAlertAfterCheck(params: {
  signupId: string;
  baselinePricing?: BaselinePricingMap;
  catalogVersion?: string;
  notified?: boolean;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  const patch: Record<string, unknown> = {
    last_checked_at: nowIso,
  };

  if (params.baselinePricing) {
    patch.baseline_pricing = params.baselinePricing;
  }
  if (params.catalogVersion) {
    patch.baseline_catalog_version = params.catalogVersion;
  }
  if (params.notified) {
    patch.last_notified_at = nowIso;
  }

  await supabase
    .from("price_alert_signups")
    .update(patch)
    .eq("id", params.signupId);
}
