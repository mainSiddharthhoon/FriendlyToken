import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { MonitoringMigrationMissingError } from "@/lib/db/price-alerts";
import { runPriceAlertMonitoring } from "@/lib/price-alerts/monitor";

const MIN_CRON_SECRET_LENGTH = 16;

function isAuthorizedCronRequest(request: NextRequest):
  | { authorized: true }
  | { authorized: false; status: 401 | 503; error: string } {
  const configuredSecret = (process.env.CRON_SECRET ?? "")
    .trim()
    .replace(/^["']|["']$/g, "");

  if (!configuredSecret || configuredSecret.length < MIN_CRON_SECRET_LENGTH) {
    return {
      authorized: false,
      status: 503,
      error:
        "Scheduled price monitoring is disabled until CRON_SECRET (16+ characters) is configured.",
    };
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return {
      authorized: false,
      status: 401,
      error: "Unauthorized.",
    };
  }

  const suppliedBuf = Buffer.from(match[1].trim(), "utf8");
  const expectedBuf = Buffer.from(configuredSecret, "utf8");
  if (
    suppliedBuf.length !== expectedBuf.length ||
    !timingSafeEqual(suppliedBuf, expectedBuf)
  ) {
    return {
      authorized: false,
      status: 401,
      error: "Unauthorized.",
    };
  }

  return { authorized: true };
}

async function handleMonitorRequest(
  request: NextRequest
): Promise<NextResponse> {
  const auth = isAuthorizedCronRequest(request);
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const dryRunParam = request.nextUrl.searchParams.get("dryRun");
  const dryRun = dryRunParam === "1" || dryRunParam === "true";

  try {
    const summary = await runPriceAlertMonitoring({ dryRun });
    return NextResponse.json(summary, {
      status: summary.failedCount > 0 ? 207 : 200,
    });
  } catch (error) {
    if (error instanceof MonitoringMigrationMissingError) {
      return NextResponse.json(
        {
          ok: false,
          code: "MIGRATION_REQUIRED",
          error: error.message,
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      {
        ok: false,
        error: "Price-monitoring run failed.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  return handleMonitorRequest(request);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  return handleMonitorRequest(request);
}
