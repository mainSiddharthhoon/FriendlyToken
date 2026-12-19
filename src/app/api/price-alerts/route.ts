import { NextRequest, NextResponse } from "next/server";
import {
  savePriceAlertSignup,
  unsubscribePriceAlertByToken,
} from "@/lib/db/price-alerts";
import { INPUT_LIMITS } from "@/lib/security/input-limits";
import { enforceApiRateLimit } from "@/lib/security/rate-limit";
import {
  validatePriceAlertSignup,
  validateUnsubscribeToken,
} from "@/lib/validation/price-alert-schema";

const MONITORING_NOTICE =
  "Preferences are stored for verified catalogue-change monitoring. Scheduled runs and alert emails require CRON_SECRET and a verified Resend sender domain before going live.";

export async function POST(request: NextRequest): Promise<NextResponse> {
  let rawBodyText = "";
  try {
    rawBodyText = await request.text();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to read request body." },
      { status: 400 }
    );
  }

  if (
    Buffer.byteLength(rawBodyText, "utf8") > INPUT_LIMITS.MAX_REQUEST_BODY_BYTES
  ) {
    return NextResponse.json(
      { ok: false, error: "Request payload exceeds allowed size limits." },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBodyText);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const validation = validatePriceAlertSignup(body);
  if (!validation.ok || !validation.data) {
    return NextResponse.json(
      {
        ok: false,
        error: validation.error ?? "Invalid price-alert signup request.",
        fieldErrors: validation.fieldErrors,
      },
      { status: 400 }
    );
  }

  const rateLimit = await enforceApiRateLimit(request, "/api/price-alerts", {
    failClosed: true,
  });
  if (!rateLimit.allowed) {
    const status = rateLimit.degraded ? 503 : 429;
    return NextResponse.json(
      {
        ok: false,
        code: rateLimit.degraded ? "RATE_LIMIT_UNAVAILABLE" : "RATE_LIMITED",
        error: rateLimit.degraded
          ? "Rate-limit protection is temporarily unavailable. Please try again shortly."
          : `Too many requests. Try again in ${rateLimit.retryAfterSeconds}s.`,
      },
      {
        status,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  try {
    const saved = await savePriceAlertSignup(validation.data);

    let message = `Saved ${saved.stack.length} model${
      saved.stack.length === 1 ? "" : "s"
    } for future price-drop alerts.`;
    if (saved.status === "already_subscribed") {
      message = "You are already signed up for price-drop alerts on this stack.";
    } else if (saved.status === "updated") {
      message = `Updated your saved price-drop stack (${saved.stack.length} models).`;
    } else if (saved.status === "resubscribed") {
      message = `Reactivated your saved price-drop alert stack (${saved.stack.length} models).`;
    }

    return NextResponse.json(
      {
        ok: true,
        status: saved.status,
        alreadySubscribed: saved.alreadySubscribed,
        stack: saved.stack,
        baselineCaptured: saved.baselineCaptured,
        monitoringActive: false,
        message,
        monitoringNotice: MONITORING_NOTICE,
      },
      { status: saved.status === "created" ? 201 : 200 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to save your price-drop preference right now. Please try again.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  const token = validateUnsubscribeToken(
    request.nextUrl.searchParams.get("token")
  );
  if (!token) {
    return NextResponse.json(
      { ok: false, error: "Provide a valid unsubscribe token." },
      { status: 400 }
    );
  }

  const rateLimit = await enforceApiRateLimit(request, "/api/price-alerts", {
    failClosed: true,
  });
  if (!rateLimit.allowed) {
    const status = rateLimit.degraded ? 503 : 429;
    return NextResponse.json(
      {
        ok: false,
        error: rateLimit.degraded
          ? "Rate-limit protection is temporarily unavailable."
          : `Too many requests. Try again in ${rateLimit.retryAfterSeconds}s.`,
      },
      {
        status,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  try {
    const updated = await unsubscribePriceAlertByToken(token);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "Subscription not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        unsubscribed: true,
        message: "You have been unsubscribed from future price-drop notifications.",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to process unsubscribe request right now." },
      { status: 500 }
    );
  }
}
