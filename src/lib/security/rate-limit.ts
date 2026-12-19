import "server-only";

import { createHmac } from "node:crypto";
import type { NextRequest } from "next/server";
import { incrementApiRateLimitRecord } from "@/lib/db/rate-limits";

const DEFAULT_WINDOW_SECONDS = 60;
const DEFAULT_MAX_REQUESTS = 10;

export interface RateLimitCheckResult {
  allowed: boolean;
  count: number;
  limit: number;
  windowSeconds: number;
  retryAfterSeconds: number;
  degraded?: boolean;
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getRateLimitSettings(endpoint: string): {
  windowSeconds: number;
  maxRequests: number;
} {
  const windowSeconds = parsePositiveInt(
    process.env.RATE_LIMIT_WINDOW_SECONDS,
    DEFAULT_WINDOW_SECONDS
  );
  const configuredMax = parsePositiveInt(
    process.env.RATE_LIMIT_MAX_REQUESTS,
    DEFAULT_MAX_REQUESTS
  );

  // Protect the costly Gemini intake and email/alert signup endpoints with the tight
  // configured ceiling; allow higher headroom for optimisation & report reads.
  const maxRequests =
    endpoint === "/api/intake" ||
    endpoint === "/api/leads" ||
    endpoint === "/api/price-alerts"
      ? configuredMax
      : Math.max(configuredMax * 3, 30);

  return { windowSeconds, maxRequests };
}

export function extractClientIp(request: Pick<NextRequest, "headers">): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown-client";
}

export function hashClientIp(ip: string): string {
  const secret =
    process.env.RATE_LIMIT_SALT?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "friendlytoken-local-rate-limit-salt";

  return createHmac("sha256", secret).update(ip).digest("hex");
}

export function getCurrentWindowStart(
  windowSeconds: number,
  nowMs = Date.now()
): { windowStartIso: string; retryAfterSeconds: number } {
  const windowMs = windowSeconds * 1000;
  const bucketStartMs = Math.floor(nowMs / windowMs) * windowMs;
  const nextBucketMs = bucketStartMs + windowMs;
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((nextBucketMs - nowMs) / 1000)
  );

  return {
    windowStartIso: new Date(bucketStartMs).toISOString(),
    retryAfterSeconds,
  };
}

export async function enforceApiRateLimit(
  request: Pick<NextRequest, "headers">,
  endpoint: string,
  options?: {
    failClosed?: boolean;
    incrementFn?: typeof incrementApiRateLimitRecord;
  }
): Promise<RateLimitCheckResult> {
  const { windowSeconds, maxRequests } = getRateLimitSettings(endpoint);
  const { windowStartIso, retryAfterSeconds } =
    getCurrentWindowStart(windowSeconds);
  const ipHash = hashClientIp(extractClientIp(request));
  const incrementFn = options?.incrementFn ?? incrementApiRateLimitRecord;

  try {
    const count = await incrementFn(ipHash, endpoint, windowStartIso);
    return {
      allowed: count <= maxRequests,
      count,
      limit: maxRequests,
      windowSeconds,
      retryAfterSeconds,
    };
  } catch {
    if (options?.failClosed) {
      return {
        allowed: false,
        count: maxRequests,
        limit: maxRequests,
        windowSeconds,
        retryAfterSeconds,
        degraded: true,
      };
    }

    return {
      allowed: true,
      count: 0,
      limit: maxRequests,
      windowSeconds,
      retryAfterSeconds,
      degraded: true,
    };
  }
}
