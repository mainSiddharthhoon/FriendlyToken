import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  getTodayLlmUsageRecord: vi.fn(),
  reserveLlmBudgetRpc: vi.fn(),
  settleLlmBudgetRpc: vi.fn(),
  releaseLlmBudgetRpc: vi.fn(),
  incrementApiRateLimitRecord: vi.fn(),
  createReportSnapshot: vi.fn(),
  getReportSnapshotById: vi.fn(),
  extractWorkloadsWithGemini: vi.fn(),
}));

vi.mock("@/lib/db/llm-budget", () => ({
  getTodayLlmUsageRecord: mocks.getTodayLlmUsageRecord,
  reserveLlmBudgetRpc: mocks.reserveLlmBudgetRpc,
  settleLlmBudgetRpc: mocks.settleLlmBudgetRpc,
  releaseLlmBudgetRpc: mocks.releaseLlmBudgetRpc,
}));

vi.mock("@/lib/db/rate-limits", () => ({
  incrementApiRateLimitRecord: mocks.incrementApiRateLimitRecord,
}));

vi.mock("@/lib/db/reports", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/db/reports")>();
  return {
    ...actual,
    createReportSnapshot: mocks.createReportSnapshot,
    getReportSnapshotById: mocks.getReportSnapshotById,
  };
});

import { POST as intakePOST } from "@/app/api/intake/route";
import { POST as optimizePOST } from "@/app/api/optimize/route";
import { GET as reportsGET, POST as reportsPOST } from "@/app/api/reports/route";
import { resolveModelReference } from "@/lib/intake/normalize";
import * as providerModule from "@/lib/intake/provider";
import { reserveDailyLlmBudget } from "@/lib/security/daily-spend-guard";
import { enforceApiRateLimit, hashClientIp } from "@/lib/security/rate-limit";
import { validateIntakeExtractionResponse } from "@/lib/validation/intake-schema";
import { validateWorkloadLines } from "@/lib/validation/workload-schema";

function makeJsonRequest(url: string, body: unknown): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "203.0.113.42",
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("AI Intake, Validation, Security & API Integration Tests", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();

    mocks.incrementApiRateLimitRecord.mockResolvedValue(1);
    mocks.getTodayLlmUsageRecord.mockResolvedValue({
      usage_date: "2026-12-18",
      reserved_cost_usd: 0.05,
      actual_cost_usd: 0.12,
      requests_reserved: 15,
      requests_completed: 14,
      daily_limit_usd: 5.0,
    });
    mocks.reserveLlmBudgetRpc.mockResolvedValue(true);
    mocks.settleLlmBudgetRpc.mockResolvedValue(true);
    mocks.releaseLlmBudgetRpc.mockResolvedValue(true);
    mocks.createReportSnapshot.mockResolvedValue({
      id: "22222222-2222-4222-8222-222222222222",
      engineVersion: "1.2",
      pricingCatalogVersion: "2026-12-17",
      createdAt: "2026-12-18T10:00:00.000Z",
    });
  });

  it("1. validates and returns structured Gemini extraction with user confirmation gate", async () => {
    vi.spyOn(providerModule, "extractWorkloadsWithGemini").mockResolvedValue({
      rawText: JSON.stringify({
        workloads: [
          {
            label: "Customer Support Assistant",
            providerId: "openai",
            modelId: "GPT-6 Astra",
            monthlyRequests: 200000,
            avgInputTokens: 3000,
            avgOutputTokens: 500,
            taskType: "chat",
            qualityRequirement: "GOOD_ENOUGH",
            repeatedInputPercent: 60,
            batchEligiblePercent: 0,
            suppliedFields: [
              "monthlyRequests",
              "avgInputTokens",
              "avgOutputTokens",
              "taskType",
            ],
            inferredFields: ["repeatedInputPercent", "qualityRequirement"],
            missingFields: ["batchEligiblePercent"],
            uncertainFields: ["modelId"],
            needsModelReview: true,
            confidenceNote:
              "Matched 'GPT-6 Astra' shorthand to gpt-6.3-astra for manual review.",
          },
        ],
      }),
      model: "gemini-3.5-flash-lite",
      inputTokens: 900,
      outputTokens: 160,
      actualCostUsd: 0.00067,
    });

    const response = await intakePOST(
      makeJsonRequest("http://localhost:3000/api/intake", {
        description:
          "We run a customer support assistant using GPT-6 Astra with 200,000 monthly requests, ~3,000 input tokens, 500 output tokens, and shared system prompts.",
      })
    );
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.requiresUserConfirmation).toBe(true);
    expect(json.workloads).toHaveLength(1);
    expect(json.workloads[0].modelId).toBe("gpt-6.3-astra");
    expect(json.workloads[0].needsModelReview).toBe(true);
    expect(json.workloads[0].uncertainFields).toContain("modelId");
    expect(mocks.reserveLlmBudgetRpc).toHaveBeenCalledOnce();
    expect(mocks.settleLlmBudgetRpc).toHaveBeenCalledWith(
      expect.any(String),
      0.00067
    );
  });

  it("2. rejects malformed Gemini JSON, unknown models, negative counts, and out-of-range inputs with manual fallback", async () => {
    expect(validateIntakeExtractionResponse("{not valid json").ok).toBe(false);
    expect(
      validateIntakeExtractionResponse({
        workloads: [
          {
            label: "Bad model",
            providerId: "openai",
            modelId: "gpt-99-imaginary",
            monthlyRequests: 1000,
            avgInputTokens: 500,
            avgOutputTokens: 100,
            taskType: "chat",
            qualityRequirement: "GOOD_ENOUGH",
            repeatedInputPercent: 0,
            batchEligiblePercent: 0,
          },
        ],
      }).ok
    ).toBe(false);
    expect(
      validateIntakeExtractionResponse({
        workloads: [
          {
            label: "Negative volume",
            providerId: "openai",
            modelId: "gpt-6.3-astra",
            monthlyRequests: -10,
            avgInputTokens: 500,
            avgOutputTokens: 100,
            taskType: "chat",
            qualityRequirement: "GOOD_ENOUGH",
            repeatedInputPercent: 0,
            batchEligiblePercent: 0,
          },
        ],
      }).ok
    ).toBe(false);
    expect(
      validateIntakeExtractionResponse({
        workloads: [
          {
            label: "Bad percent",
            providerId: "openai",
            modelId: "gpt-6.3-astra",
            monthlyRequests: 1000,
            avgInputTokens: 500,
            avgOutputTokens: 100,
            taskType: "chat",
            qualityRequirement: "GOOD_ENOUGH",
            repeatedInputPercent: 140,
            batchEligiblePercent: 0,
          },
        ],
      }).ok
    ).toBe(false);

    vi.spyOn(providerModule, "extractWorkloadsWithGemini").mockResolvedValue({
      rawText: "Here are your workloads: {broken json",
      model: "gemini-3.5-flash-lite",
      inputTokens: 400,
      outputTokens: 20,
      actualCostUsd: 0.00017,
    });

    const response = await intakePOST(
      makeJsonRequest("http://localhost:3000/api/intake", {
        description:
          "We run 50,000 classification tasks monthly on GPT-6.3 Astra.",
      })
    );
    const json = await response.json();

    expect(response.status).toBe(422);
    expect(json.ok).toBe(false);
    expect(json.fallbackToManual).toBe(true);
    expect(json.code).toBe("MALFORMED_JSON");
  });

  it("3. releases reserved LLM budget on provider timeout and exercises Gemini fetch client safely", async () => {
    const spy = vi
      .spyOn(providerModule, "extractWorkloadsWithGemini")
      .mockRejectedValue(
        new providerModule.IntakeProviderError(
          "TIMEOUT",
          "Gemini intake timed out.",
          504
        )
      );

    const response = await intakePOST(
      makeJsonRequest("http://localhost:3000/api/intake", {
        description: "We run 100k monthly chat requests on Claude Sonnet 5.5.",
      })
    );
    const json = await response.json();

    expect(response.status).toBe(504);
    expect(json.ok).toBe(false);
    expect(json.fallbackToManual).toBe(true);
    expect(mocks.releaseLlmBudgetRpc).toHaveBeenCalledOnce();
    expect(mocks.settleLlmBudgetRpc).not.toHaveBeenCalled();

    spy.mockRestore();

    // Direct provider fetch unit check (x-goog-api-key header, usage cost math, never leaking key in URL)
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify({ workloads: [] }) }],
              },
            },
          ],
          usageMetadata: { promptTokenCount: 1000, candidatesTokenCount: 200 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const directResult = await providerModule.extractWorkloadsWithGemini(
      "We run 10k summarization requests.",
      {
        apiKey: "test-key-never-logged",
        model: "gemini-3.5-flash-lite",
        fetchFn: fetchMock,
      }
    );
    expect(fetchMock).toHaveBeenCalledOnce();
    const [calledUrl, init] = fetchMock.mock.calls[0];
    expect(String(calledUrl)).not.toContain("test-key-never-logged");
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe(
      "test-key-never-logged"
    );
    expect(directResult.actualCostUsd).toBeGreaterThan(0);

    // Unknown model IDs are never fabricated
    expect(resolveModelReference("totally-fake-model", "openai").matched).toBe(
      false
    );
  });

  it("4. halts AI intake when daily $5/request budget is exhausted while deterministic optimise continues working", async () => {
    // Real guard stops at $5.00 cap boundary
    const exhaustCheck = await reserveDailyLlmBudget(0.01, {
      getUsage: async () => ({
        usage_date: "2026-12-18",
        reserved_cost_usd: 4.995,
        actual_cost_usd: 0,
        requests_reserved: 200,
        requests_completed: 200,
        daily_limit_usd: 5.0,
      }),
      reserve: vi.fn(),
      settle: vi.fn(),
      release: vi.fn(),
    });
    expect(exhaustCheck.allowed).toBe(false);

    // End-to-end API route rejects intake cleanly when Postgres RPC returns false
    mocks.reserveLlmBudgetRpc.mockResolvedValue(false);

    const intakeRes = await intakePOST(
      makeJsonRequest("http://localhost:3000/api/intake", {
        description: "We run 100k chats per month on GPT-6.3 Astra.",
      })
    );
    const intakeJson = await intakeRes.json();
    expect(intakeRes.status).toBe(429);
    expect(intakeJson.budgetExhausted).toBe(true);
    expect(intakeJson.fallbackToManual).toBe(true);

    // Deterministic /api/optimize MUST continue working normally
    const optRes = await optimizePOST(
      makeJsonRequest("http://localhost:3000/api/optimize", {
        workloads: [
          {
            id: "manual-1",
            label: "Support Chat",
            providerId: "openai",
            modelId: "gpt-6.3-astra",
            monthlyRequests: 100_000,
            avgInputTokens: 2_000,
            avgOutputTokens: 400,
            taskType: "chat",
            qualityRequirement: "GOOD_ENOUGH",
            repeatedInputPercent: 60,
            batchEligiblePercent: 0,
          },
        ],
      })
    );
    const optJson = await optRes.json();
    expect(optRes.status).toBe(200);
    expect(optJson.ok).toBe(true);
    expect(optJson.results.portfolioCurrentCost).toBeCloseTo(3200, 4);
  });

  it("5. hashes client IPs with HMAC and enforces rate limits safely", async () => {
    const hashed = hashClientIp("203.0.113.42");
    expect(hashed.length).toBeGreaterThanOrEqual(64);
    expect(hashed).not.toContain("203.0.113.42");

    const fakeReq = makeJsonRequest("http://localhost:3000/api/intake", {
      description: "We run 50k code reviews per month.",
    });

    const blockedCheck = await enforceApiRateLimit(fakeReq, "/api/intake", {
      incrementFn: async () => 999,
    });
    expect(blockedCheck.allowed).toBe(false);

    mocks.incrementApiRateLimitRecord.mockResolvedValue(999);
    const res = await intakePOST(fakeReq);
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("Retry-After"))).toBeGreaterThan(0);
  });

  it("6. persists authoritative COE v1.2 reports via Supabase adapter and rejects tampered or invalid workloads", async () => {
    // Reject invalid workload exceeding gpt-6.3-astra maxInputTokens (922,000) / contextWindow (1,050,000)
    const invalidValidation = validateWorkloadLines([
      {
        id: "bad-1",
        label: "Too large input",
        providerId: "openai",
        modelId: "gpt-6.3-astra",
        monthlyRequests: 10_000,
        avgInputTokens: 950_000,
        avgOutputTokens: 20_000,
        taskType: "rag_qa",
        qualityRequirement: "GOOD_ENOUGH",
        repeatedInputPercent: 0,
        batchEligiblePercent: 0,
      },
    ]);
    expect(invalidValidation.ok).toBe(false);

    // Optimize ignores any client-tampered cost numbers
    const optRes = await optimizePOST(
      makeJsonRequest("http://localhost:3000/api/optimize", {
        workloads: [
          {
            id: "w-real-1",
            label: "Ticket Tagger",
            providerId: "openai",
            modelId: "gpt-6.3-astra",
            monthlyRequests: 100_000,
            avgInputTokens: 2_000,
            avgOutputTokens: 500,
            taskType: "classification_extraction",
            qualityRequirement: "CHEAPEST_THAT_WORKS",
            repeatedInputPercent: 0,
            batchEligiblePercent: 0,
            currentMonthlyCost: 999_999,
          },
        ],
      })
    );
    const optJson = await optRes.json();
    expect(optRes.status).toBe(200);
    expect(optJson.persisted).toBe(true);
    expect(optJson.reportId).toBe("22222222-2222-4222-8222-222222222222");
    expect(optJson.results.portfolioCurrentCost).toBeCloseTo(3600, 6);
    expect(mocks.createReportSnapshot).toHaveBeenCalledOnce();

    // /api/reports POST + GET checks
    const repPostRes = await reportsPOST(
      makeJsonRequest("http://localhost:3000/api/reports", {
        workloads: [
          {
            id: "w-real-2",
            label: "Code Helper",
            providerId: "anthropic",
            modelId: "claude-sonnet-5-5",
            monthlyRequests: 25_000,
            avgInputTokens: 1_500,
            avgOutputTokens: 300,
            taskType: "code_generation",
            qualityRequirement: "MUST_STAY_FRONTIER",
            repeatedInputPercent: 50,
            batchEligiblePercent: 0,
          },
        ],
      })
    );
    expect(repPostRes.status).toBe(201);
    const repPostJson = await repPostRes.json();
    expect(repPostJson.publicUrl).toBeUndefined();

    // GET invalid UUID returns 400
    const badGet = await reportsGET(
      new NextRequest("http://localhost:3000/api/reports?id=not-a-uuid")
    );
    expect(badGet.status).toBe(400);

    // GET valid UUID returns snapshot cleanly without email/PII
    mocks.getReportSnapshotById.mockResolvedValue({
      id: "22222222-2222-4222-8222-222222222222",
      workloadSnapshot: [],
      resultSnapshot: optJson.results,
      pricingSnapshot: {
        catalogCheckedAt: "2026-12-17",
        currency: "USD",
        unit: "per_1m_tokens",
        meterlineDiscountFactor: 0.8,
        modelsUsed: [],
      },
      engineVersion: "1.2",
      pricingCatalogVersion: "2026-12-17",
      createdAt: "2026-12-18T10:00:00.000Z",
    });

    const goodGet = await reportsGET(
      new NextRequest(
        "http://localhost:3000/api/reports?id=22222222-2222-4222-8222-222222222222"
      )
    );
    expect(goodGet.status).toBe(200);
    const goodGetJson = await goodGet.json();
    expect(goodGetJson.ok).toBe(true);
    expect(goodGetJson.report.engineVersion).toBe("1.2");
  });

  it("7. rejects missing numeric fields without defaulting to 0 and rejects fractional/excessive tokens and unknown providers", () => {
    // Missing required monthlyRequests (null or undefined) must fail, never silently become 0
    expect(
      validateIntakeExtractionResponse({
        workloads: [
          {
            label: "Missing requests",
            providerId: "openai",
            modelId: "gpt-6.3-astra",
            monthlyRequests: null,
            avgInputTokens: 1000,
            avgOutputTokens: 200,
            taskType: "chat",
            qualityRequirement: "GOOD_ENOUGH",
            repeatedInputPercent: 0,
            batchEligiblePercent: 0,
          },
        ],
      }).ok
    ).toBe(false);

    // Unknown provider rejected
    expect(
      validateIntakeExtractionResponse({
        workloads: [
          {
            label: "Unknown provider",
            providerId: "fakecloud",
            modelId: "gpt-6.3-astra",
            monthlyRequests: 1000,
            avgInputTokens: 1000,
            avgOutputTokens: 200,
            taskType: "chat",
            qualityRequirement: "GOOD_ENOUGH",
            repeatedInputPercent: 0,
            batchEligiblePercent: 0,
          },
        ],
      }).ok
    ).toBe(false);

    // Negative batch percent rejected
    expect(
      validateIntakeExtractionResponse({
        workloads: [
          {
            label: "Negative batch",
            providerId: "openai",
            modelId: "gpt-6.3-astra",
            monthlyRequests: 1000,
            avgInputTokens: 1000,
            avgOutputTokens: 200,
            taskType: "chat",
            qualityRequirement: "GOOD_ENOUGH",
            repeatedInputPercent: 0,
            batchEligiblePercent: -1,
          },
        ],
      }).ok
    ).toBe(false);

    // Fractional requests / excessively large tokens exceeding context rejected
    expect(
      validateWorkloadLines([
        {
          id: "w-frac",
          label: "Fractional",
          providerId: "openai",
          modelId: "gpt-6.3-astra",
          monthlyRequests: 100.5,
          avgInputTokens: 1000,
          avgOutputTokens: 200,
          taskType: "chat",
          qualityRequirement: "GOOD_ENOUGH",
          repeatedInputPercent: 0,
          batchEligiblePercent: 0,
        },
      ]).ok
    ).toBe(false);

    expect(
      validateWorkloadLines([
        {
          id: "w-excess",
          label: "Over max tokens",
          providerId: "anthropic",
          modelId: "claude-haiku-5-5",
          monthlyRequests: 1000,
          avgInputTokens: 5_000_000,
          avgOutputTokens: 200,
          taskType: "chat",
          qualityRequirement: "GOOD_ENOUGH",
          repeatedInputPercent: 0,
          batchEligiblePercent: 0,
        },
      ]).ok
    ).toBe(false);
  });

  it("8. ignores client-supplied pricing/savings overrides and aggregates multi-workload API portfolios accurately", async () => {
    const res = await optimizePOST(
      makeJsonRequest("http://localhost:3000/api/optimize", {
        workloads: [
          {
            id: "b1",
            label: "Customer Support",
            providerId: "openai",
            modelId: "gpt-6.2-sol",
            monthlyRequests: 120_000,
            avgInputTokens: 3_000,
            avgOutputTokens: 500,
            taskType: "chat",
            qualityRequirement: "GOOD_ENOUGH",
            repeatedInputPercent: 70,
            batchEligiblePercent: 10,
            // Tampered client prices & fake savings must be stripped/ignored
            inputPricePer1M: 999,
            outputPricePer1M: 999,
            monthlySavingsBeforeMeterline: 999_999,
          },
          {
            id: "b2",
            label: "Ticket Tagger",
            providerId: "anthropic",
            modelId: "claude-haiku-5-5",
            monthlyRequests: 500_000,
            avgInputTokens: 800,
            avgOutputTokens: 100,
            taskType: "classification_extraction",
            qualityRequirement: "CHEAPEST_THAT_WORKS",
            repeatedInputPercent: 30,
            batchEligiblePercent: 100,
          },
          {
            id: "b3",
            label: "Document Summary",
            providerId: "google",
            modelId: "gemini-4-hydrogen",
            monthlyRequests: 25_000,
            avgInputTokens: 8_000,
            avgOutputTokens: 1_500,
            taskType: "summarisation",
            qualityRequirement: "GOOD_ENOUGH",
            repeatedInputPercent: 15,
            batchEligiblePercent: 80,
          },
        ],
      })
    );

    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.results.workloadResults).toHaveLength(3);
    // Exact Golden B portfolio baseline ($1,320 + $65 + $581.25 = $1,966.25)
    expect(json.results.portfolioCurrentCost).toBeCloseTo(1966.25, 8);
    expect(json.results.engineVersion).toBe("1.3.0");
    expect(json.results.pricingCatalogCheckedAt).toBe("2026-12-17");
  });
});
