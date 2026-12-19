import { NextRequest, NextResponse } from "next/server";
import { createReportSnapshot } from "@/lib/db/reports";
import { optimizePortfolio } from "@/lib/optimizer/optimizer";
import { INPUT_LIMITS } from "@/lib/security/input-limits";
import { enforceApiRateLimit } from "@/lib/security/rate-limit";
import { validateWorkloadLines } from "@/lib/validation/workload-schema";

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

  if (Buffer.byteLength(rawBodyText, "utf8") > INPUT_LIMITS.MAX_REQUEST_BODY_BYTES) {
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

  const rateLimit = await enforceApiRateLimit(request, "/api/optimize");
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many optimisation requests. Try again in ${rateLimit.retryAfterSeconds}s.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const candidateWorkloads =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>).workloads
      : undefined;

  const validation = validateWorkloadLines(candidateWorkloads);
  if (!validation.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: validation.error ?? "Workload validation failed.",
        fieldErrors: validation.fieldErrors,
      },
      { status: 400 }
    );
  }

  // Deterministic COE v1.2 calculation always runs authoritatively on server.
  const results = optimizePortfolio(validation.workloads);

  try {
    const persisted = await createReportSnapshot(validation.workloads, results);
    return NextResponse.json(
      {
        ok: true,
        persisted: true,
        reportId: persisted.id,
        publicId: persisted.publicId,
        engineVersion: persisted.engineVersion,
        pricingCatalogVersion: persisted.pricingCatalogVersion,
        createdAt: persisted.createdAt,
        results,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: true,
        persisted: false,
        reportId: null,
        publicId: null,
        engineVersion: results.engineVersion,
        pricingCatalogVersion: results.pricingCatalogCheckedAt,
        createdAt: null,
        persistenceWarning:
          "Optimisation results were calculated accurately, but the report snapshot could not be persisted to Supabase.",
        results,
      },
      { status: 200 }
    );
  }
}
