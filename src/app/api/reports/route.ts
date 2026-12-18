import { NextRequest, NextResponse } from "next/server";
import {
  createReportSnapshot,
  getReportSnapshotById,
  isValidUuid,
} from "@/lib/db/reports";
import { optimizePortfolio } from "@/lib/optimizer/optimizer";
import { INPUT_LIMITS } from "@/lib/security/input-limits";
import { enforceApiRateLimit } from "@/lib/security/rate-limit";
import { validateWorkloadLines } from "@/lib/validation/workload-schema";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const reportId = request.nextUrl.searchParams.get("id")?.trim() ?? "";
  if (!reportId || !isValidUuid(reportId)) {
    return NextResponse.json(
      { ok: false, error: "Provide a valid internal report UUID via '?id='." },
      { status: 400 }
    );
  }

  const rateLimit = await enforceApiRateLimit(request, "/api/reports");
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many requests. Try again in ${rateLimit.retryAfterSeconds}s.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  try {
    const report = await getReportSnapshotById(reportId);
    if (!report) {
      return NextResponse.json(
        { ok: false, error: "Report snapshot not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, report }, { status: 200 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to load report snapshot from database." },
      { status: 500 }
    );
  }
}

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

  const rateLimit = await enforceApiRateLimit(request, "/api/reports");
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: `Too many requests. Try again in ${rateLimit.retryAfterSeconds}s.`,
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

  // Always recompute deterministically on server rather than trusting client totals.
  const authoritativeResults = optimizePortfolio(validation.workloads);

  try {
    const persisted = await createReportSnapshot(
      validation.workloads,
      authoritativeResults
    );
    return NextResponse.json(
      {
        ok: true,
        reportId: persisted.id,
        engineVersion: persisted.engineVersion,
        pricingCatalogVersion: persisted.pricingCatalogVersion,
        createdAt: persisted.createdAt,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to persist report snapshot to database." },
      { status: 500 }
    );
  }
}
