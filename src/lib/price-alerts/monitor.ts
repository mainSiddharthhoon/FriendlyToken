import "server-only";

import {
  claimPriceAlertNotification,
  listActivePriceAlertSignups,
  markPriceAlertNotificationFailed,
  markPriceAlertNotificationSent,
  updatePriceAlertAfterCheck,
  type ActivePriceAlertRecord,
  type NotificationClaimResult,
} from "@/lib/db/price-alerts";
import { sendPriceDropAlertEmail } from "@/lib/email/provider";
import {
  MODEL_PRICES,
  PRICING_CATALOG_METADATA,
} from "@/lib/pricing/model-prices";
import {
  detectPriceDropsForSignup,
  type BaselinePricingMap,
  type ModelPriceDrop,
} from "@/lib/pricing/price-change-detector";
import {
  getConfiguredAppBaseUrl,
  normalizeAppBaseUrl,
} from "@/lib/reports/public-report";
import type { PricingRecord } from "@/types/pricing";

export interface PriceMonitorDependencies {
  listActiveSignups: () => Promise<ActivePriceAlertRecord[]>;
  claimNotification: (params: {
    signupId: string;
    changeKey: string;
    catalogVersion: string;
    affectedModels: readonly ModelPriceDrop[];
  }) => Promise<NotificationClaimResult>;
  markSent: (notificationId: string, providerMessageId: string) => Promise<void>;
  markFailed: (notificationId: string, errorMessage: string) => Promise<void>;
  updateAfterCheck: (params: {
    signupId: string;
    baselinePricing?: BaselinePricingMap;
    catalogVersion?: string;
    notified?: boolean;
  }) => Promise<void>;
  sendEmail: typeof sendPriceDropAlertEmail;
  catalog: readonly PricingRecord[];
  catalogVersion: string;
  baseUrl: string | null;
}

export interface PriceMonitorRunSummary {
  ok: true;
  source: "verified_pricing_catalogue";
  catalogVersion: string;
  dryRun: boolean;
  checkedSignups: number;
  signupsWithDrops: number;
  sentCount: number;
  failedCount: number;
  skippedDuplicateCount: number;
  noChangeCount: number;
}

function buildUnsubscribeUrl(
  baseUrl: string | null,
  unsubscribeToken: string
): string | null {
  if (!baseUrl) return null;
  try {
    const normalized = normalizeAppBaseUrl(baseUrl);
    return `${normalized}/price-alerts/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;
  } catch {
    return null;
  }
}

export async function runPriceAlertMonitoring(
  options?: {
    dryRun?: boolean;
    deps?: Partial<PriceMonitorDependencies>;
  }
): Promise<PriceMonitorRunSummary> {
  const dryRun = Boolean(options?.dryRun);
  const deps: PriceMonitorDependencies = {
    listActiveSignups:
      options?.deps?.listActiveSignups ?? listActivePriceAlertSignups,
    claimNotification:
      options?.deps?.claimNotification ?? claimPriceAlertNotification,
    markSent: options?.deps?.markSent ?? markPriceAlertNotificationSent,
    markFailed: options?.deps?.markFailed ?? markPriceAlertNotificationFailed,
    updateAfterCheck:
      options?.deps?.updateAfterCheck ?? updatePriceAlertAfterCheck,
    sendEmail: options?.deps?.sendEmail ?? sendPriceDropAlertEmail,
    catalog: options?.deps?.catalog ?? MODEL_PRICES,
    catalogVersion:
      options?.deps?.catalogVersion ?? PRICING_CATALOG_METADATA.checkedAt,
    baseUrl:
      options?.deps && "baseUrl" in options.deps
        ? (options.deps.baseUrl ?? null)
        : getConfiguredAppBaseUrl(),
  };

  const signups = await deps.listActiveSignups();
  let signupsWithDrops = 0;
  let sentCount = 0;
  let failedCount = 0;
  let skippedDuplicateCount = 0;
  let noChangeCount = 0;

  for (const signup of signups) {
    const batch = detectPriceDropsForSignup({
      trackedModelIds: signup.stack,
      baselinePricing: signup.baselinePricing,
      catalog: deps.catalog,
      catalogVersion: deps.catalogVersion,
    });

    if (!batch) {
      noChangeCount += 1;
      if (!dryRun) {
        await deps.updateAfterCheck({ signupId: signup.id });
      }
      continue;
    }

    signupsWithDrops += 1;
    if (dryRun) {
      continue;
    }

    const claim = await deps.claimNotification({
      signupId: signup.id,
      changeKey: batch.changeKey,
      catalogVersion: batch.catalogVersion,
      affectedModels: batch.affectedModels,
    });

    if (claim.status === "already_sent" || claim.status === "in_progress") {
      skippedDuplicateCount += 1;
      await deps.updateAfterCheck({ signupId: signup.id });
      continue;
    }

    const idempotencyKey =
      claim.isRetry && claim.retryToken
        ? `friendlytoken-price-alert-${signup.id}-${claim.notificationId}-retry-${claim.retryToken}`
        : `friendlytoken-price-alert-${signup.id}-${batch.changeKey}`;

    const unsubscribeUrl = buildUnsubscribeUrl(
      deps.baseUrl,
      signup.unsubscribeToken
    );

    try {
      const { providerMessageId } = await deps.sendEmail({
        toEmail: signup.email,
        catalogVersion: batch.catalogVersion,
        affectedModels: batch.affectedModels,
        unsubscribeUrl,
        idempotencyKey,
      });

      await deps.markSent(claim.notificationId, providerMessageId);
      // Advance baseline ONLY after successful delivery so failed sends retry cleanly.
      await deps.updateAfterCheck({
        signupId: signup.id,
        baselinePricing: batch.nextBaseline,
        catalogVersion: batch.catalogVersion,
        notified: true,
      });
      sentCount += 1;
    } catch (error) {
      const safeMessage =
        error instanceof Error ? error.message : "Price-alert email failed.";
      await deps.markFailed(claim.notificationId, safeMessage);
      await deps.updateAfterCheck({ signupId: signup.id });
      failedCount += 1;
    }
  }

  return {
    ok: true,
    source: "verified_pricing_catalogue",
    catalogVersion: deps.catalogVersion,
    dryRun,
    checkedSignups: signups.length,
    signupsWithDrops,
    sentCount,
    failedCount,
    skippedDuplicateCount,
    noChangeCount,
  };
}
