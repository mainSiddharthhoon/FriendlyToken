import "server-only";

import { randomUUID } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/db/client";
import type { ValidatedLeadSubmission } from "@/lib/validation/lead-schema";

export type EmailDeliveryStatus = "pending" | "sending" | "sent" | "failed";

export type LeadClaimResult =
  | {
      status: "claimed";
      leadId: string;
      isRetry: boolean;
      retryToken?: string;
    }
  | {
      status: "already_sent";
      leadId: string;
      emailSentAt: string | null;
    }
  | {
      status: "in_progress";
      leadId: string;
    };

interface ExistingLeadRow {
  id: string;
  email: string;
  company_name: string | null;
  role: string | null;
  monthly_llm_spend_band: string | null;
  marketing_opt_in: boolean;
  email_delivery_status: EmailDeliveryStatus;
  email_sent_at: string | null;
}

export function sanitizeSafeErrorText(message: string): string {
  const redacted = message
    .replace(/re_[a-zA-Z0-9_-]{8,}/g, "[redacted]")
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[email]")
    .replace(/[\r\n\0]/g, " ")
    .trim();
  return redacted.slice(0, 240) || "Email delivery failed.";
}

async function findLeadForReportAndEmail(
  reportId: string,
  normalizedEmail: string
): Promise<ExistingLeadRow | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("leads")
    .select(
      "id, email, company_name, role, monthly_llm_spend_band, marketing_opt_in, email_delivery_status, email_sent_at"
    )
    .eq("report_id", reportId);

  if (error) {
    throw new Error(`Failed to look up saved lead record: ${error.message}`);
  }

  const rows = (data ?? []) as ExistingLeadRow[];
  return (
    rows.find(
      (row) => String(row.email).trim().toLowerCase() === normalizedEmail
    ) ?? null
  );
}

export async function saveLeadAndClaimEmailDelivery(
  reportId: string,
  submission: ValidatedLeadSubmission
): Promise<LeadClaimResult> {
  const supabase = getSupabaseAdmin();
  const existing = await findLeadForReportAndEmail(reportId, submission.email);

  if (!existing) {
    const nowIso = new Date().toISOString();
    const { data: inserted, error: insertError } = await supabase
      .from("leads")
      .insert({
        report_id: reportId,
        email: submission.email,
        company_name: submission.companyName,
        role: submission.role,
        monthly_llm_spend_band: submission.monthlySpendBand,
        marketing_opt_in: submission.marketingOptIn,
        email_delivery_status: "sending",
        updated_at: nowIso,
      })
      .select("id")
      .single();

    if (!insertError && inserted) {
      return {
        status: "claimed",
        leadId: String(inserted.id),
        isRetry: false,
      };
    }

    // Handle unique index race if a concurrent request inserted first.
    if (insertError?.code === "23505") {
      const concurrent = await findLeadForReportAndEmail(
        reportId,
        submission.email
      );
      if (concurrent) {
        if (concurrent.email_delivery_status === "sent") {
          return {
            status: "already_sent",
            leadId: String(concurrent.id),
            emailSentAt: concurrent.email_sent_at
              ? String(concurrent.email_sent_at)
              : null,
          };
        }
        if (concurrent.email_delivery_status === "sending") {
          return {
            status: "in_progress",
            leadId: String(concurrent.id),
          };
        }
      }
    }

    throw new Error(
      `Failed to save lead record: ${insertError?.message ?? "Insert failed"}`
    );
  }

  if (existing.email_delivery_status === "sent") {
    return {
      status: "already_sent",
      leadId: String(existing.id),
      emailSentAt: existing.email_sent_at
        ? String(existing.email_sent_at)
        : null,
    };
  }

  if (existing.email_delivery_status === "sending") {
    return {
      status: "in_progress",
      leadId: String(existing.id),
    };
  }

  // Only transition pending/failed -> sending atomically to block concurrent sends.
  const nowIso = new Date().toISOString();
  const { data: claimedRow, error: claimError } = await supabase
    .from("leads")
    .update({
      company_name: submission.companyName ?? existing.company_name ?? null,
      role: submission.role ?? existing.role ?? null,
      monthly_llm_spend_band:
        submission.monthlySpendBand ?? existing.monthly_llm_spend_band ?? null,
      marketing_opt_in: existing.marketing_opt_in || submission.marketingOptIn,
      email_delivery_status: "sending",
      email_error: null,
      updated_at: nowIso,
    })
    .eq("id", existing.id)
    .in("email_delivery_status", ["pending", "failed"])
    .select("id")
    .maybeSingle();

  if (claimError) {
    throw new Error(`Failed to claim email delivery lock: ${claimError.message}`);
  }

  if (claimedRow) {
    return {
      status: "claimed",
      leadId: String(claimedRow.id),
      isRetry: true,
      retryToken: randomUUID().slice(0, 8),
    };
  }

  const latest = await findLeadForReportAndEmail(reportId, submission.email);
  if (latest?.email_delivery_status === "sent") {
    return {
      status: "already_sent",
      leadId: String(latest.id),
      emailSentAt: latest.email_sent_at ? String(latest.email_sent_at) : null,
    };
  }

  return {
    status: "in_progress",
    leadId: String(existing.id),
  };
}

export async function markLeadEmailSent(
  leadId: string,
  providerMessageId: string | null
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  await supabase
    .from("leads")
    .update({
      email_delivery_status: "sent",
      email_provider_id: providerMessageId,
      email_error: null,
      email_sent_at: nowIso,
      updated_at: nowIso,
    })
    .eq("id", leadId);
}

export async function markLeadEmailFailed(
  leadId: string,
  safeErrorMessage: string
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  await supabase
    .from("leads")
    .update({
      email_delivery_status: "failed",
      email_error: sanitizeSafeErrorText(safeErrorMessage),
      updated_at: nowIso,
    })
    .eq("id", leadId);
}
