import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getModelById } from "@/lib/models/model-registry";
import { getPricingByModelId } from "@/lib/pricing/model-prices";
import { calculateBaselineCost } from "@/lib/optimizer/baseline";
import {
  evaluateBatchOnly,
  evaluateCombinedCachingAndBatch,
} from "@/lib/optimizer/batching";
import { evaluateCaching } from "@/lib/optimizer/caching";
import { evaluateDowngrade } from "@/lib/optimizer/downgrade";
import {
  checkFullWorkloadEligibility,
  checkRoutingEligibility,
} from "@/lib/optimizer/eligibility";
import { optimizePortfolio, optimizeWorkload } from "@/lib/optimizer/optimizer";
import { evaluateRouting } from "@/lib/optimizer/routing";
import { evaluateModelScenarios } from "@/lib/optimizer/scenarios";
import type { ModelDefinition } from "@/types/models";
import type { PricingRecord } from "@/types/pricing";
import type { WorkloadLineInput } from "@/types/workload";

function makeSyntheticModel(
  overrides: Partial<ModelDefinition>
): ModelDefinition {
  return {
    id: "synthetic-model",
    providerId: "openai",
    displayName: "Synthetic Model",
    modelCreator: "Test",
    modelFamily: "Test",
    providerTier: "mid",
    availability: "GA",
    releaseDate: "2026-10-01",
    retirementDate: null,
    taskTiers: { chat: "mid" },
    routingEligibleTaskTypes: [],
    contextWindow: 128_000,
    maxInputTokens: null,
    maxOutputTokens: 16_384,
    inputModalities: ["text"],
    outputModalities: ["text"],
    documentationUrl: "https://example.com/docs",
    checkedAt: "2026-12-17",
    ...overrides,
  };
}

function makeSyntheticPricing(
  overrides: Partial<PricingRecord>
): PricingRecord {
  return {
    providerId: "openai",
    modelId: "synthetic-model",
    inputPricePer1M: 1.0,
    outputPricePer1M: 5.0,
    supportsCaching: false,
    supportsBatch: false,
    canStackBatchAndCache: false,
    batchCacheStackingStatus: "NOT_APPLICABLE",
    batchDiscountPercent: null,
    cacheStoragePricePer1MPerHour: null,
    cache: null,
    batch: null,
    batchCache: null,
    officialPricingUrl: "https://example.com/pricing",
    checkedAt: "2026-12-17",
    ...overrides,
  };
}

describe("Golden Baseline Test Cases (Sections 2 & 3)", () => {
  it("Golden Test Case A: Single Workload Baseline — gpt-6.2-sol must equal $1,920/month", () => {
    // Independent hand calculation:
    // Input:  80,000 * 6,000 * $2.00 / 1,000,000  = $960.00
    // Output: 80,000 * 1,200 * $10.00 / 1,000,000 = $960.00
    // Total:  $960 + $960 = $1,920.00
    const workloadA: WorkloadLineInput = {
      id: "golden-a",
      label: "Golden Code Generation Workload",
      providerId: "openai",
      modelId: "gpt-6.2-sol",
      monthlyRequests: 80_000,
      avgInputTokens: 6_000,
      avgOutputTokens: 1_200,
      taskType: "code_generation",
      qualityRequirement: "MUST_STAY_FRONTIER",
      repeatedInputPercent: 0,
      batchEligiblePercent: 0,
    };

    const solPricing = getPricingByModelId("gpt-6.2-sol", "openai")!;
    expect(solPricing.inputPricePer1M).toBe(2);
    expect(solPricing.outputPricePer1M).toBe(10);

    const directBaseline = calculateBaselineCost(
      workloadA.monthlyRequests,
      workloadA.avgInputTokens,
      workloadA.avgOutputTokens,
      solPricing
    );
    expect(directBaseline).toBeCloseTo(1920, 8);

    const singleResult = optimizeWorkload(workloadA);
    expect(singleResult.currentMonthlyCost).toBeCloseTo(1920, 8);

    const portfolioResult = optimizePortfolio([workloadA]);
    expect(portfolioResult.portfolioCurrentCost).toBeCloseTo(1920, 8);
  });

  it("Golden Test Case B: Three-Workload Portfolio — baseline must remain $1,966.25/month", () => {
    // Independent hand calculations:
    // W1 (gpt-6.2-sol, $2/$10): 120,000 * (3,000*2 + 500*10) / 1e6 = $1,320.00
    // W2 (claude-haiku-5-5, $0.10/$0.50): 500,000 * (800*0.10 + 100*0.50) / 1e6 = $65.00
    // W3 (gemini-4-hydrogen, $1.50/$7.50): 25,000 * (8,000*1.50 + 1,500*7.50) / 1e6 = $581.25
    // Total: $1,320 + $65 + $581.25 = $1,966.25
    const workloads: WorkloadLineInput[] = [
      {
        id: "golden-b1",
        label: "Customer Support Assistant",
        providerId: "openai",
        modelId: "gpt-6.2-sol",
        monthlyRequests: 120_000,
        avgInputTokens: 3_000,
        avgOutputTokens: 500,
        taskType: "chat",
        qualityRequirement: "GOOD_ENOUGH",
        repeatedInputPercent: 70,
        batchEligiblePercent: 10,
      },
      {
        id: "golden-b2",
        label: "Customer Ticket Classification",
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
        id: "golden-b3",
        label: "Document Summarisation",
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
    ];

    const portfolio = optimizePortfolio(workloads);
    expect(portfolio.workloadResults).toHaveLength(3);
    expect(portfolio.workloadResults.map((w) => w.workloadId)).toEqual([
      "golden-b1",
      "golden-b2",
      "golden-b3",
    ]);

    expect(portfolio.workloadResults[0].currentMonthlyCost).toBeCloseTo(1320, 8);
    expect(portfolio.workloadResults[1].currentMonthlyCost).toBeCloseTo(65, 8);
    expect(portfolio.workloadResults[2].currentMonthlyCost).toBeCloseTo(581.25, 8);
    expect(portfolio.portfolioCurrentCost).toBeCloseTo(1966.25, 8);

    // Baseline must be strictly invariant regardless of optimisation strategy constraints
    const frontierLocked = optimizePortfolio(
      workloads.map((w) => ({
        ...w,
        qualityRequirement: "MUST_STAY_FRONTIER" as const,
        repeatedInputPercent: 0,
        batchEligiblePercent: 0,
      }))
    );
    expect(frontierLocked.portfolioCurrentCost).toBeCloseTo(1966.25, 8);
  });
});

describe("Model Downgrade Verification (Section 4)", () => {
  it("filters by taskTiers[taskType], separates providerTier from taskTier, and excludes missing/null/deprecated models", () => {
    const baseWorkload: WorkloadLineInput = {
      id: "dw-1",
      label: "Chat downgrade test",
      providerId: "openai",
      modelId: "current-flagship",
      monthlyRequests: 100_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 1_000,
      taskType: "chat",
      qualityRequirement: "GOOD_ENOUGH",
      repeatedInputPercent: 0,
      batchEligiblePercent: 0,
    };

    const currentFlagship = makeSyntheticModel({
      id: "current-flagship",
      providerTier: "flagship",
      taskTiers: { chat: "frontier" },
    });
    const fakeSmallTaskFrontier = makeSyntheticModel({
      id: "small-provider-frontier-task",
      providerTier: "small",
      taskTiers: { chat: "frontier" }, // providerTier is "small", but chat rating is "frontier"
    });
    const cheapSmallTask = makeSyntheticModel({
      id: "cheap-small-task",
      providerTier: "mid",
      taskTiers: { chat: "small" }, // should be rejected under GOOD_ENOUGH and MUST_STAY_FRONTIER
    });
    const missingTaskEvidence = makeSyntheticModel({
      id: "missing-chat-tier",
      providerTier: "mid",
      taskTiers: { code_generation: "mid" }, // missing chat
    });
    const nullOutputLimit = makeSyntheticModel({
      id: "null-output-model",
      providerTier: "mid",
      taskTiers: { chat: "mid" },
      maxOutputTokens: null,
    });
    const tinyContextModel = makeSyntheticModel({
      id: "tiny-context",
      providerTier: "mid",
      taskTiers: { chat: "mid" },
      contextWindow: 4_096, // 4,000 + 1,000 = 5,000 > 4,096
    });
    const deprecatedModel = makeSyntheticModel({
      id: "deprecated-cheap",
      providerTier: "mid",
      availability: "deprecated",
      taskTiers: { chat: "frontier" },
    });
    const eligibleMid = makeSyntheticModel({
      id: "eligible-mid",
      providerTier: "mid",
      taskTiers: { chat: "mid" },
    });

    const priceMap = new Map<string, PricingRecord>([
      ["current-flagship", makeSyntheticPricing({ modelId: "current-flagship", inputPricePer1M: 10, outputPricePer1M: 30 })],
      ["small-provider-frontier-task", makeSyntheticPricing({ modelId: "small-provider-frontier-task", inputPricePer1M: 2, outputPricePer1M: 8 })],
      ["cheap-small-task", makeSyntheticPricing({ modelId: "cheap-small-task", inputPricePer1M: 0.01, outputPricePer1M: 0.02 })],
      ["missing-chat-tier", makeSyntheticPricing({ modelId: "missing-chat-tier", inputPricePer1M: 0.05, outputPricePer1M: 0.1 })],
      ["null-output-model", makeSyntheticPricing({ modelId: "null-output-model", inputPricePer1M: 0.05, outputPricePer1M: 0.1 })],
      ["tiny-context", makeSyntheticPricing({ modelId: "tiny-context", inputPricePer1M: 0.05, outputPricePer1M: 0.1 })],
      ["deprecated-cheap", makeSyntheticPricing({ modelId: "deprecated-cheap", inputPricePer1M: 0.02, outputPricePer1M: 0.05 })],
      ["eligible-mid", makeSyntheticPricing({ modelId: "eligible-mid", inputPricePer1M: 0.5, outputPricePer1M: 2 })],
    ]);

    const syntheticModels = [
      currentFlagship,
      fakeSmallTaskFrontier,
      cheapSmallTask,
      missingTaskEvidence,
      nullOutputLimit,
      tinyContextModel,
      deprecatedModel,
      eligibleMid,
    ];
    const pricingLookup = (modelId: string) => priceMap.get(modelId);
    const modelLookup = (modelId: string) =>
      syntheticModels.find((m) => m.id === modelId);

    // Individual eligibility assertions
    expect(checkFullWorkloadEligibility(missingTaskEvidence, baseWorkload, { pricingLookup }).reasons).toContain("TASK_TYPE_UNSUPPORTED");
    expect(checkFullWorkloadEligibility(nullOutputLimit, baseWorkload, { pricingLookup }).reasons).toContain("MAX_OUTPUT_TOKENS_UNVERIFIED");
    expect(checkFullWorkloadEligibility(tinyContextModel, baseWorkload, { pricingLookup }).reasons).toContain("CONTEXT_WINDOW_EXCEEDED");
    expect(checkFullWorkloadEligibility(deprecatedModel, baseWorkload, { pricingLookup }).reasons).toContain("MODEL_DEPRECATED");
    expect(checkFullWorkloadEligibility(cheapSmallTask, baseWorkload, { pricingLookup }).reasons).toContain("QUALITY_REQUIREMENT_NOT_MET");

    // 1) Under MUST_STAY_FRONTIER: only frontier taskTier allowed (picks small-provider-frontier-task despite providerTier="small"!)
    const frontierRes = evaluateDowngrade(
      { ...baseWorkload, qualityRequirement: "MUST_STAY_FRONTIER" },
      7_000,
      { models: syntheticModels, pricingLookup }
    );
    expect(frontierRes.bestDowngrade?.model.id).toBe("small-provider-frontier-task");

    // 2) Under GOOD_ENOUGH: picks eligible-mid ($0.50/$2 -> $400/mo), still excluding small/deprecated/null/tiny
    const goodRes = optimizeWorkload(baseWorkload, {
      models: syntheticModels,
      modelLookup,
      pricingLookup,
    });
    expect(goodRes.selectedModelIds).toEqual(["eligible-mid"]);
    // 100k * (4000*0.5 + 1000*2) / 1e6 = $400.00
    expect(goodRes.optimizedMonthlyCost).toBeCloseTo(400, 8);

    // 3) Under CHEAPEST_THAT_WORKS: picks cheap-small-task ($0.01/$0.02 -> $6/mo), STILL excluding deprecated & null
    const cheapestRes = optimizeWorkload(
      { ...baseWorkload, qualityRequirement: "CHEAPEST_THAT_WORKS" },
      { models: syntheticModels, modelLookup, pricingLookup }
    );
    expect(cheapestRes.selectedModelIds).toEqual(["cheap-small-task"]);
    // 100k * (4000*0.01 + 1000*0.02) / 1e6 = $6.00
    expect(cheapestRes.optimizedMonthlyCost).toBeCloseTo(6, 8);
  });
});

describe("Routing Eligibility, Cohort Split & Boundary Verification (Section 5)", () => {
  it("enforces small-tier + routingEligibleTaskTypes, reconciles cohorts, and verifies 0% and 100% routing boundaries", () => {
    const workload: WorkloadLineInput = {
      id: "rt-1",
      label: "Routing unit test",
      providerId: "anthropic",
      modelId: "claude-fable-5-2",
      monthlyRequests: 100_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "GOOD_ENOUGH",
      repeatedInputPercent: 0,
      batchEligiblePercent: 0,
    };

    const fable = getModelById("claude-fable-5-2", "anthropic")!;
    const fablePricing = getPricingByModelId("claude-fable-5-2", "anthropic")!;
    const midNonSmall = getModelById("claude-sonnet-5-5", "anthropic")!;
    const haiku = getModelById("claude-haiku-5-5", "anthropic")!;

    // Mid tier cannot be a routing target
    expect(checkRoutingEligibility(midNonSmall, workload).reasons).toContain(
      "NOT_SMALL_TIER_MODEL"
    );

    // Task not in routingEligibleTaskTypes (e.g. gpt-oss-120b cannot route rag_qa or code)
    const oss120 = getModelById("openai/gpt-oss-120b", "groq")!;
    expect(
      checkRoutingEligibility(oss120, { ...workload, taskType: "rag_qa" })
        .reasons
    ).toContain("ROUTING_TASK_UNSUPPORTED");

    // Deprecated small model excluded from routing
    const deprecatedSmall = makeSyntheticModel({
      id: "dep-small",
      providerId: "openai",
      providerTier: "small",
      availability: "deprecated",
      routingEligibleTaskTypes: ["chat"],
    });
    expect(
      checkRoutingEligibility(deprecatedSmall, workload, {
        pricingLookup: () => makeSyntheticPricing({ modelId: "dep-small" }),
      }).reasons
    ).toContain("MODEL_DEPRECATED");

    const fableBaseline = calculateBaselineCost(
      workload.monthlyRequests,
      workload.avgInputTokens,
      workload.avgOutputTokens,
      fablePricing
    );

    // MUST_STAY_FRONTIER disables routing
    const frontierRouting = evaluateRouting(
      { ...workload, qualityRequirement: "MUST_STAY_FRONTIER" },
      fable,
      fablePricing,
      fableBaseline
    );
    expect(frontierRouting.bestRouting).toBeNull();
    expect(frontierRouting.rejectedReasons).toContain(
      "ROUTING_DISABLED_BY_QUALITY_REQUIREMENT"
    );

    // 0% routing share -> no routing plan returned
    const zeroShare = evaluateRouting(workload, fable, fablePricing, fableBaseline, {
      easyShareOverride: 0,
    });
    expect(zeroShare.bestRouting).toBeNull();

    // Controlled 50% routing share vs Haiku 5.5 only
    const halfShare = evaluateRouting(workload, fable, fablePricing, fableBaseline, {
      models: [haiku],
      easyShareOverride: 0.5,
    });
    expect(halfShare.bestRouting).not.toBeNull();
    // Fable ($8/$40): 50k * (2000*8 + 500*40) / 1e6 = $1,800.00
    // Haiku ($0.10/$0.50): 50k * (2000*0.10 + 500*0.50) / 1e6 = $22.50
    expect(halfShare.bestRouting!.complexRequests).toBe(50_000);
    expect(halfShare.bestRouting!.easyRequests).toBe(50_000);
    expect(halfShare.bestRouting!.complexEvaluation.best.monthlyCost).toBeCloseTo(1800, 8);
    expect(halfShare.bestRouting!.easyEvaluation.best.monthlyCost).toBeCloseTo(22.5, 8);
    expect(halfShare.bestRouting!.totalMonthlyCost).toBeCloseTo(1822.5, 8);

    // 100% routing share -> entire load shifts cleanly to Haiku 5.5 with zero complex cost
    const fullShare = evaluateRouting(workload, fable, fablePricing, fableBaseline, {
      models: [haiku],
      easyShareOverride: 1.0,
    });
    expect(fullShare.bestRouting!.complexRequests).toBe(0);
    expect(fullShare.bestRouting!.easyRequests).toBe(100_000);
    expect(fullShare.bestRouting!.complexEvaluation.best.monthlyCost).toBe(0);
    // 100k * (2000*0.1 + 500*0.5) / 1e6 = $45.00
    expect(fullShare.bestRouting!.totalMonthlyCost).toBeCloseTo(45, 8);
  });
});

describe("Prompt Caching Formula & Edge-Case Verification (Section 6)", () => {
  it("matches exact COE v1.2 formula across thresholds, cache hit rates (0%, 85%, 100%), null floors, and unsupported providers", () => {
    const sonnetPricing = getPricingByModelId("claude-sonnet-5-5", "anthropic")!;
    // sonnet: Pi=2, Po=10, minCacheTokens=512, P_read=0.1, P_write=2.5

    // 1. No repeated input -> inapplicable
    const noRepeat = evaluateCaching(100_000, 2_000, 500, 0, sonnetPricing);
    expect(noRepeat.applicable).toBe(false);
    expect(noRepeat.skippedReason).toContain("CACHE_PREFIX_BELOW_MINIMUM");
    expect(noRepeat.monthlyCost).toBeCloseTo(900, 8);

    // 2. Repeated input with unsupported caching
    const noCachePricing = makeSyntheticPricing({ supportsCaching: false, cache: null });
    const unsupported = evaluateCaching(100_000, 2_000, 500, 50, noCachePricing);
    expect(unsupported.applicable).toBe(false);
    expect(unsupported.skippedReason).toBe("CACHING_UNSUPPORTED");

    // 3. Repeated tokens below minimum (2000 * 20% = 400 < 512)
    const belowMin = evaluateCaching(100_000, 2_000, 500, 20, sonnetPricing);
    expect(belowMin.applicable).toBe(false);
    expect(belowMin.skippedReason).toContain("CACHE_PREFIX_BELOW_MINIMUM");

    // 4. Exact minimum boundary (1024 * 50% = 512 == 512) at h=0.85
    // T_nonrepeat = 512, T_repeat = 512
    // Input per req = 512*2 + 512*0.85*0.1 + 512*0.15*2.5 = 1024 + 43.52 + 192 = 1259.52
    // Output per req = 200*10 = 2000 -> total/req * 100k / 1e6 = 0.1 * 3259.52 = $325.952
    const atMinBoundary = evaluateCaching(100_000, 1_024, 200, 50, sonnetPricing, 0.85);
    expect(atMinBoundary.applicable).toBe(true);
    expect(atMinBoundary.monthlyCost).toBeCloseTo(325.952, 8);

    // 5. Boundary h = 1.0 (100% cache hit -> zero write surcharge)
    // Input per req = 512*2 + 512*1*0.1 + 0 = 1075.2; + 2000 output = $307.52
    const hit100 = evaluateCaching(100_000, 1_024, 200, 50, sonnetPricing, 1.0);
    expect(hit100.monthlyCost).toBeCloseTo(307.52, 8);

    // 6. Boundary h = 0.0 (0% cache hit -> 100% write surcharge P_write=2.5 > P_i=2.0 -> higher than NONE!)
    // Input per req = 512*2 + 0 + 512*1*2.5 = 1024 + 1280 = 2304; + 2000 = $430.40
    // Baseline = 100k*(1024*2 + 200*10)/1e6 = $404.80
    const hit0 = evaluateCaching(100_000, 1_024, 200, 50, sonnetPricing, 0.0);
    expect(hit0.monthlyCost).toBeCloseTo(430.4, 8);
    const sonnetModel = getModelById("claude-sonnet-5-5", "anthropic")!;
    const evalZeroHit = evaluateModelScenarios(
      sonnetModel,
      sonnetPricing,
      100_000,
      1_024,
      200,
      50,
      0,
      0.0
    );
    // Scenario selector refuses CACHING when 0% hit costs more than standard NONE
    expect(evalZeroHit.best.scenario).toBe("NONE");
    expect(evalZeroHit.best.monthlyCost).toBeCloseTo(404.8, 8);

    // 7. Unknown minCacheTokens (null) on gemini-3.5-flash-lite is never defaulted to 0
    const flashLitePricing = getPricingByModelId("gemini-3.5-flash-lite", "google")!;
    expect(flashLitePricing.cache?.minCacheTokens).toBeNull();
    const nullMin = evaluateCaching(100_000, 10_000, 500, 80, flashLitePricing);
    expect(nullMin.applicable).toBe(false);
    expect(nullMin.skippedReason).toBe("CACHE_MINIMUM_UNVERIFIED");
  });
});

describe("Batch Processing & Batch+Cache Compatibility Matrix (Sections 7 & 8)", () => {
  it("calculates batch cohorts separately, refuses 0% discount hype, and tests VERIFIED / PROHIBITED / UNVERIFIED / NOT_APPLICABLE", () => {
    const astraPricing = getPricingByModelId("gpt-6.3-astra", "openai")!;
    // astra: standard $8/$40, batch $4/$20, minCache 1024, cache read/write $0.4/$10, batchCache read/write $0.2/$5

    // 1. 0% batch-eligible traffic
    const batch0 = evaluateBatchOnly(100_000, 4_000, 500, 0, astraPricing);
    expect(batch0.applicable).toBe(false);
    expect(batch0.monthlyCost).toBeCloseTo(5200, 8);

    // 2. Partial batch-eligible traffic (35%) -> 65,000 normal + 35,000 batch
    // Normal: 65k * (4000*8 + 500*40) / 1e6 = 65k * 52,000 / 1e6 = $3,380
    // Batch:  35k * (4000*4 + 500*20) / 1e6 = 35k * 26,000 / 1e6 = $910
    // Total = $4,290.00
    const batch35 = evaluateBatchOnly(100_000, 4_000, 500, 35, astraPricing);
    expect(batch35.applicable).toBe(true);
    expect(batch35.normalRequests).toBe(65_000);
    expect(batch35.batchRequests).toBe(35_000);
    expect(batch35.monthlyCost).toBeCloseTo(4290, 8);

    // 3. Zero-discount Batch API (Together Kimi-K3.1-Pro: batchDiscountPercent === 0) must not create savings
    const kimiPricing = getPricingByModelId("moonshotai/Kimi-K3.1-Pro", "together")!;
    const kimiBase = calculateBaselineCost(40_000, 2_000, 400, kimiPricing);
    const kimiBatch = evaluateBatchOnly(40_000, 2_000, 400, 100, kimiPricing);
    expect(kimiBatch.monthlyCost).toBeCloseTo(kimiBase, 8);

    // 4. Unsupported Batch API (DeepSeek) does not apply generic 50% discount
    const dsPricing = getPricingByModelId("deepseek-flash", "deepseek")!;
    const dsBatch = evaluateBatchOnly(100_000, 2_000, 500, 100, dsPricing);
    expect(dsBatch.applicable).toBe(false);
    expect(dsBatch.skippedReason).toBe("BATCH_UNSUPPORTED");

    // 5. Batch + Cache stacking states:
    // A) VERIFIED (gpt-6.3-astra): R=100k, Ti=4000 (50% repeat -> 2000 >= 1024), 40% batch, h=0.85
    // Normal cohort (60,000): 60k * (2000*8 + 2000*0.85*0.4 + 2000*0.15*10 + 500*40) / 1e6
    //                       = 60k * (16000 + 680 + 3000 + 20000) / 1e6 = 60k * 39680 / 1e6 = $2,380.80
    // Batch cohort  (40,000): 40k * (2000*4 + 2000*0.85*0.2 + 2000*0.15*5  + 500*20) / 1e6
    //                       = 40k * (8000 + 340 + 1500 + 10000) / 1e6 = 40k * 19840 / 1e6 = $793.60
    // Combined total = $2,380.80 + $793.60 = $3,174.40
    const verified = evaluateCombinedCachingAndBatch(
      100_000,
      4_000,
      500,
      50,
      40,
      astraPricing,
      0.85
    );
    expect(verified.valid).toBe(true);
    expect(verified.cacheApplied).toBe(true);
    expect(verified.batchApplied).toBe(true);
    expect(verified.monthlyCost).toBeCloseTo(3174.4, 8);

    // B) PROHIBITED (Groq openai/gpt-oss-120b)
    const prohibitedPricing = getPricingByModelId("openai/gpt-oss-120b", "groq")!;
    expect(prohibitedPricing.batchCacheStackingStatus).toBe("PROHIBITED");
    const prohibitedRes = evaluateCombinedCachingAndBatch(
      100_000,
      4_000,
      500,
      50,
      50,
      prohibitedPricing
    );
    expect(prohibitedRes.valid).toBe(false);
    expect(prohibitedRes.rejectedReason).toBe("COMBINED_STACKING_PROHIBITED");

    // C) UNVERIFIED (Mistral Large 4) -> never multiplies unverified discounts
    const unverifiedPricing = getPricingByModelId("mistral-large-4-0", "mistral")!;
    expect(unverifiedPricing.batchCacheStackingStatus).toBe("UNVERIFIED");
    const unverifiedRes = evaluateCombinedCachingAndBatch(
      100_000,
      4_000,
      500,
      50,
      50,
      unverifiedPricing
    );
    expect(unverifiedRes.valid).toBe(false);
    expect(unverifiedRes.rejectedReason).toBe("COMBINED_STACKING_UNVERIFIED");

    // D) NOT_APPLICABLE (Mistral Small 4)
    const naPricing = getPricingByModelId("mistral-small-2603", "mistral")!;
    expect(naPricing.batchCacheStackingStatus).toBe("NOT_APPLICABLE");
    const naRes = evaluateCombinedCachingAndBatch(
      100_000,
      4_000,
      500,
      50,
      50,
      naPricing
    );
    expect(naRes.valid).toBe(false);
    expect(naRes.rejectedReason).toBe(
      "COMBINED_REJECTED_CACHING_UNSUPPORTED"
    );
  });
});
