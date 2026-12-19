import { NextRequest, NextResponse } from "next/server";
import {
  markLeadEmailFailed,
  markLeadEmailSent,
  sanitizeSafeErrorText,
  saveLeadAndClaimEmailDelivery,
} from "@/lib/db/leads";
import { getReportForLeadLookup } from "@/lib/db/reports";
import {
  ReportEmailDeliveryError,
  sendSavedReportEmail,
} from "@/lib/email/provider";
import {
  buildPublicReportUrl,
  getPublicReportPath,
} from "@/lib/reports/public-report";
import { INPUT_LIMITS } from "@/lib/security/input-limits";
import { enforceApiRateLimit } from "@/lib/security/rate-limit";
import { validateLeadSubmission } from "@/lib/validation/lead-schema";

export async function POST(request: NextRequest): Promise<NextResponse> {
  let rawBodyText = "";
  try {
    rawBodyText = await request.text();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        leadSaved: false,
        reportSaved: false,
        emailSent: false,
        error: "Unable to read request body.",
      },
      { status: 400 }
    );
  }

  if (
    Buffer.byteLength(rawBodyText, "utf8") > INPUT_LIMITS.MAX_REQUEST_BODY_BYTES
  ) {
    return NextResponse.json(
      {
        ok: false,
        leadSaved: false,
        reportSaved: false,
        emailSent: false,
        error: "Request payload exceeds allowed size limits.",
      },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBodyText);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        leadSaved: false,
        reportSaved: false,
        emailSent: false,
        error: "Request body must be valid JSON.",
      },
      { status: 400 }
    );
  }

  const validation = validateLeadSubmission(body);
  if (!validation.ok || !validation.data) {
    return NextResponse.json(
      {
        ok: false,
        leadSaved: false,
        reportSaved: false,
        emailSent: false,
        error: validation.error ?? "Invalid lead submission.",
        fieldErrors: validation.fieldErrors,
      },
      { status: 400 }
    );
  }

  const rateLimit = await enforceApiRateLimit(request, "/api/leads", {
    failClosed: true,
  });
  if (!rateLimit.allowed) {
    const status = rateLimit.degraded ? 503 : 429;
    return NextResponse.json(
      {
        ok: false,
        leadSaved: false,
        reportSaved: false,
        emailSent: false,
        code: rateLimit.degraded ? "RATE_LIMIT_UNAVAILABLE" : "RATE_LIMITED",
        error: rateLimit.degraded
          ? "Rate-limit protection is temporarily unavailable. Please try again shortly."
          : `Too many email requests. Try again in ${rateLimit.retryAfterSeconds}s.`,
      },
      {
        status,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  let report;
  try {
    report = await getReportForLeadLookup({
      reportId: validation.data.reportId,
      publicId: validation.data.publicId,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        leadSaved: false,
        reportSaved: false,
        emailSent: false,
        error: "Unable to verify saved report in database.",
      },
      { status: 500 }
    );
  }

  if (!report) {
    return NextResponse.json(
      {
        ok: false,
        leadSaved: false,
        reportSaved: false,
        emailSent: false,
        error: "Saved report could not be found. Re-run the calculation and try again.",
      },
      { status: 404 }
    );
  }

  const reportPath = getPublicReportPath(report.publicId);
  let resolvedReportUrl: string | null = null;
  let baseUrlConfigError: string | null = null;
  try {
    resolvedReportUrl = buildPublicReportUrl(report.publicId);
  } catch (err) {
    baseUrlConfigError =
      err instanceof Error
        ? err.message
        : "Canonical application base URL is not configured.";
  }

  let claim;
  try {
    claim = await saveLeadAndClaimEmailDelivery(report.id, validation.data);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        leadSaved: false,
        reportSaved: true,
        emailSent: false,
        publicId: report.publicId,
        reportPath,
        reportUrl: resolvedReportUrl,
        error:
          "Your report is saved, but we could not store your request right now. Use the report link below.",
      },
      { status: 500 }
    );
  }

  if (claim.status === "already_sent") {
    return NextResponse.json(
      {
        ok: true,
        leadSaved: true,
        reportSaved: true,
        emailSent: true,
        alreadySent: true,
        publicId: report.publicId,
        reportPath,
        reportUrl: resolvedReportUrl,
        message: "This saved report was already sent to that email address.",
      },
      { status: 200 }
    );
  }

  if (claim.status === "in_progress") {
    return NextResponse.json(
      {
        ok: false,
        code: "EMAIL_IN_PROGRESS",
        leadSaved: true,
        reportSaved: true,
        emailSent: false,
        inProgress: true,
        publicId: report.publicId,
        reportPath,
        reportUrl: resolvedReportUrl,
        error:
          "Email delivery for this report is already in progress. Please wait a moment.",
      },
      { status: 409 }
    );
  }

  if (!resolvedReportUrl) {
    await markLeadEmailFailed(
      claim.leadId,
      baseUrlConfigError ?? "NEXT_PUBLIC_APP_URL is not configured."
    );
    return NextResponse.json(
      {
        ok: false,
        code: "APP_URL_NOT_CONFIGURED",
        leadSaved: true,
        reportSaved: true,
        emailSent: false,
        publicId: report.publicId,
        reportPath,
        reportUrl: null,
        error:
          "Your details and report are saved, but email delivery cannot generate an external link until the server base URL is configured. Open your report directly below.",
      },
      { status: 503 }
    );
  }

  try {
    const idempotencyKey = claim.isRetry && claim.retryToken
      ? `friendlytoken-report-${report.id}-${claim.leadId}-retry-${claim.retryToken}`
      : `friendlytoken-report-${report.id}-${claim.leadId}`;

    const { providerMessageId } = await sendSavedReportEmail({
      toEmail: validation.data.email,
      reportUrl: resolvedReportUrl,
      results: report.resultSnapshot,
      idempotencyKey,
    });

    await markLeadEmailSent(claim.leadId, providerMessageId);

    return NextResponse.json(
      {
        ok: true,
        leadSaved: true,
        reportSaved: true,
        emailSent: true,
        alreadySent: false,
        publicId: report.publicId,
        reportPath,
        reportUrl: resolvedReportUrl,
        message: "Saved report sent to your email.",
      },
      { status: 200 }
    );
  } catch (err) {
    const isConfigMissing =
      err instanceof ReportEmailDeliveryError &&
      err.code === "EMAIL_NOT_CONFIGURED";
    const safeReason = sanitizeSafeErrorText(
      err instanceof Error ? err.message : "Email delivery failed."
    );

    await markLeadEmailFailed(claim.leadId, safeReason);

    return NextResponse.json(
      {
        ok: false,
        code: isConfigMissing ? "EMAIL_NOT_CONFIGURED" : "EMAIL_DELIVERY_FAILED",
        leadSaved: true,
        reportSaved: true,
        emailSent: false,
        publicId: report.publicId,
        reportPath,
        reportUrl: resolvedReportUrl,
        providerDetail: safeReason,
        error: isConfigMissing
          ? "Your details and report are saved, but email delivery is not configured on this server yet. Access your report directly using the link below."
          : "Your details and report are saved, but email delivery failed. You can open your report directly using the link below or retry sending.",
      },
      { status: isConfigMissing ? 503 : 502 }
    );
  }
}
