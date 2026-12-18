import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

const dbMocks = vi.hoisted(() => ({
  insertPayload: null as Record<string, unknown> | null,
  shouldFailInsert: false,
  incrementRateLimit: vi.fn(),
}));

vi.mock("@/lib/db/rate-limits", () => ({
  incrementApiRateLimitRecord: dbMocks.incrementRateLimit,
}));

vi.mock("@/lib/db/client", () => ({
  getSupabaseAdmin: () => ({
    from: (table: string) => {
      if (table !== "reports") {
        throw new Error(`Unexpected table: ${table}`);
      }
      return {
        insert: (payload: Record<string, unknown>) => {
          dbMocks.insertPayload = payload;
          return {
            select: () => ({
              single: async () => {
                if (dbMocks.shouldFailInsert) {
                  return {
                    data: null,
                    error: { message: "Simulated Supabase write failure" },
                  };
                }
                return {
                  data: {
                    id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                    engine_version: payload.engine_version,
                    pricing_catalog_version: payload.pricing_catalog_version,
                    created_at: "2026-12-18T12:00:00.000Z",
                  },
                  error: null,
                };
              },
            }),
          };
        },
      };
    },
  }),
}));

import { POST as optimizePOST } from "@/app/api/optimize/route";
import { POST as reportsPOST } from "@/app/api/reports/route";
import { PRICING_CATALOG_METADATA } from "@/lib/pricing/model-prices";

function makeOptimizeRequest(workloads: unknown): NextRequest {
  return new NextRequest("http://localhost:3000/api/optimize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workloads }),
  });
}

describe("Supabase Report Snapshot Persistence & Failure Handling (Section 13)", () => {
  beforeEach(() => {
    dbMocks.insertPayload = null;
    dbMocks.shouldFailInsert = false;
    dbMocks.incrementRateLimit.mockResolvedValue(1);
  });

  const sampleWorkload = [
    {
      id: "snap-1",
      label: "Golden Code Check",
      providerId: "openai",
      modelId: "gpt-6.2-sol",
      monthlyRequests: 80_000,
      avgInputTokens: 6_000,
      avgOutputTokens: 1_200,
      taskType: "code_generation",
      qualityRequirement: "MUST_STAY_FRONTIER",
      repeatedInputPercent: 0,
      batchEligiblePercent: 0,
    },
  ];

  it("writes matching pricing_snapshot, engine_version, and catalogue version to Supabase reports table", async () => {
    const res = await optimizePOST(makeOptimizeRequest(sampleWorkload));
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.persisted).toBe(true);
    expect(json.reportId).toBe("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    expect(json.engineVersion).toBe("1.2.0");
    expect(json.pricingCatalogVersion).toBe(PRICING_CATALOG_METADATA.checkedAt);

    expect(dbMocks.insertPayload).not.toBeNull();
    const inserted = dbMocks.insertPayload!;
    expect(inserted.engine_version).toBe("1.2.0");
    expect(inserted.pricing_catalog_version).toBe("2026-12-17");
    expect(Array.isArray(inserted.workload_snapshot)).toBe(true);

    const pricingSnap = inserted.pricing_snapshot as {
      catalogCheckedAt: string;
      meterlineDiscountFactor: number;
      modelsUsed: Array<{ modelId: string; inputPricePer1M: number }>;
    };
    expect(pricingSnap.catalogCheckedAt).toBe("2026-12-17");
    expect(pricingSnap.meterlineDiscountFactor).toBe(0.8);
    expect(
      pricingSnap.modelsUsed.some(
        (m) => m.modelId === "gpt-6.2-sol" && m.inputPricePer1M === 2
      )
    ).toBe(true);
  });

  it("handles Supabase persistence failures honestly without returning fabricated saved state", async () => {
    dbMocks.shouldFailInsert = true;

    // /api/optimize still computes accurately, sets persisted=false, reportId=null, and warns
    const optRes = await optimizePOST(makeOptimizeRequest(sampleWorkload));
    const optJson = await optRes.json();
    expect(optRes.status).toBe(200);
    expect(optJson.ok).toBe(true);
    expect(optJson.persisted).toBe(false);
    expect(optJson.reportId).toBeNull();
    expect(typeof optJson.persistenceWarning).toBe("string");
    expect(optJson.results.portfolioCurrentCost).toBeCloseTo(1920, 8);

    // /api/reports POST fails with HTTP 500 when persistence explicitly fails
    const repRes = await reportsPOST(
      new NextRequest("http://localhost:3000/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workloads: sampleWorkload }),
      })
    );
    expect(repRes.status).toBe(500);
    const repJson = await repRes.json();
    expect(repJson.ok).toBe(false);
  });
});
