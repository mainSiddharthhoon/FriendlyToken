import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { MODEL_REGISTRY, getModelById } from "@/lib/models/model-registry";
import { getPricingByModelId } from "@/lib/pricing/model-prices";
import { calculateBaselineCost } from "@/lib/optimizer/baseline";
import {
  evaluateBatchOnly,
  evaluateCombinedCachingAndBatch,
} from "@/lib/optimizer/batching";
import { evaluateCaching } from "@/lib/optimizer/caching";
import { checkFullWorkloadEligibility } from "@/lib/optimizer/eligibility";
import { optimizePortfolio, optimizeWorkload } from "@/lib/optimizer/optimizer";
import { evaluateRouting } from "@/lib/optimizer/routing";
import { evaluateModelScenarios } from "@/lib/optimizer/scenarios";
import type { WorkloadLineInput } from "@/types/workload";

describe("Cost Optimisation Engine Version 1.2 (Deterministic Suite)", () => {
  it("1. computes baseline monthly expenditure accurately from catalog pricing", () => {
    const astraPricing = getPricingByModelId("gpt-6.3-astra", "openai");
    expect(astraPricing).toBeDefined();

    // $8 / 1M input, $40 / 1M output -> 100k * (2000*8 + 500*40) / 1e6 = $3,600.00
    const baseline = calculateBaselineCost(100_000, 2_000, 500, astraPricing!);
    expect(baseline).toBeCloseTo(3600, 8);

    // Claude Haiku 5.5 ($0.10 / 1M in, $0.50 / 1M out) -> 200k * (1000*0.1 + 200*0.5) / 1e6 = $40.00
    const haikuPricing = getPricingByModelId("claude-haiku-5-5", "anthropic");
    expect(haikuPricing).toBeDefined();
    expect(calculateBaselineCost(200_000, 1_000, 200, haikuPricing!)).toBeCloseTo(
      40,
      8
    );
  });

  it("2. enforces task-specific tiers, null output limits, and context ceilings in downgrade eligibility", () => {
    // zai-glm-5-4 has no verified chat tier -> must fail TASK_TYPE_UNSUPPORTED
    const glmModel = getModelById("zai-glm-5-4", "mistral");
    expect(glmModel).toBeDefined();
    const chatWorkload: WorkloadLineInput = {
      id: "w-elig-1",
      label: "Chat eligibility check",
      providerId: "openai",
      modelId: "gpt-6.3-astra",
      monthlyRequests: 50_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "CHEAPEST_THAT_WORKS",
      repeatedInputPercent: 0,
      batchEligiblePercent: 0,
    };
    const glmCheck = checkFullWorkloadEligibility(glmModel!, chatWorkload);
    expect(glmCheck.eligible).toBe(false);
    expect(glmCheck.reasons).toContain("TASK_TYPE_UNSUPPORTED");

    // mistral-large-4-0 has maxOutputTokens === null -> rejected as downgrade candidate
    const mistralLarge = getModelById("mistral-large-4-0", "mistral");
    expect(mistralLarge?.maxOutputTokens).toBeNull();
    const codingCheck = checkFullWorkloadEligibility(mistralLarge!, {
      ...chatWorkload,
      taskType: "code_generation",
    });
    expect(codingCheck.eligible).toBe(false);
    expect(codingCheck.reasons).toContain("MAX_OUTPUT_TOKENS_UNVERIFIED");

    // Request exceeding a model's verified maxOutputTokens is rejected
    const haiku = getModelById("claude-haiku-5-5", "anthropic")!;
    const oversizeOutputCheck = checkFullWorkloadEligibility(haiku, {
      ...chatWorkload,
      avgOutputTokens: (haiku.maxOutputTokens ?? 64_000) + 5_000,
    });
    expect(oversizeOutputCheck.eligible).toBe(false);
    expect(oversizeOutputCheck.reasons).toContain("MAX_OUTPUT_TOKENS_EXCEEDED");
  });

  it("3. selects valid downgrade targets using C_best(model) while respecting MUST_STAY_FRONTIER & providerLocked", () => {
    const frontierCodeWorkload: WorkloadLineInput = {
      id: "w-frontier-code",
      label: "Mission-Critical Code Engine",
      providerId: "openai",
      modelId: "gpt-6.3-astra",
      monthlyRequests: 80_000,
      avgInputTokens: 3_000,
      avgOutputTokens: 800,
      taskType: "code_generation",
      qualityRequirement: "MUST_STAY_FRONTIER",
      repeatedInputPercent: 60,
      batchEligiblePercent: 0,
    };

    const frontierResult = optimizeWorkload(frontierCodeWorkload);
    expect(frontierResult.selectedPrimaryStrategy).not.toBe("ROUTING");

    for (const alt of frontierResult.alternatives) {
      expect(alt.taskTier).toBe("frontier");
    }

    const chosenModel = getModelById(frontierResult.selectedModelIds[0]);
    expect(chosenModel?.taskTiers.code_generation).toBe("frontier");

    // Provider-locked workload keeps recommendations inside the current provider
    const lockedResult = optimizeWorkload({
      ...frontierCodeWorkload,
      qualityRequirement: "CHEAPEST_THAT_WORKS",
      providerLocked: true,
    });
    for (const group of lockedResult.modelGroups) {
      expect(group.providerId).toBe("openai");
    }
    for (const alt of lockedResult.alternatives) {
      expect(alt.providerId).toBe("openai");
    }
  });

  it("4. disables routing on MUST_STAY_FRONTIER and competes routing vs downgrade cleanly otherwise", () => {
    const fableModel = getModelById("claude-fable-5-2", "anthropic")!;
    const fablePricing = getPricingByModelId("claude-fable-5-2", "anthropic")!;
    const baseWorkload: WorkloadLineInput = {
      id: "w-route-1",
      label: "Customer Support Chat",
      providerId: "anthropic",
      modelId: "claude-fable-5-2",
      monthlyRequests: 200_000,
      avgInputTokens: 2_400,
      avgOutputTokens: 400,
      taskType: "chat",
      qualityRequirement: "GOOD_ENOUGH",
      repeatedInputPercent: 75,
      batchEligiblePercent: 0,
    };

    const baseBest = evaluateModelScenarios(
      fableModel,
      fablePricing,
      baseWorkload.monthlyRequests,
      baseWorkload.avgInputTokens,
      baseWorkload.avgOutputTokens,
      baseWorkload.repeatedInputPercent,
      baseWorkload.batchEligiblePercent
    ).best.monthlyCost;

    // Strict frontier blocks routing completely
    const frontierRouting = evaluateRouting(
      {
        ...baseWorkload,
        qualityRequirement: "MUST_STAY_FRONTIER",
      },
      fableModel,
      fablePricing,
      baseBest
    );
    expect(frontierRouting.bestRouting).toBeNull();
    expect(frontierRouting.rejectedReasons).toContain(
      "ROUTING_DISABLED_BY_QUALITY_REQUIREMENT"
    );

    // Under GOOD_ENOUGH on chat, small routing candidates are evaluated properly
    const routingEval = evaluateRouting(
      baseWorkload,
      fableModel,
      fablePricing,
      baseBest
    );
    expect(routingEval.bestRouting).not.toBeNull();
    expect(routingEval.bestRouting!.easyEvaluation.model.providerTier).toBe(
      "small"
    );
    expect(routingEval.bestRouting!.easyShare).toBeCloseTo(0.5, 8);
    expect(routingEval.bestRouting!.complexEvaluation.model.id).toBe(
      baseWorkload.modelId
    );

    // Optimizer competes Original vs Downgrade vs Routing without stacking Downgrade + Routing
    const optResult = optimizeWorkload(baseWorkload);
    expect(["NONE", "DOWNGRADE", "ROUTING"]).toContain(
      optResult.selectedPrimaryStrategy
    );
    expect(
      !(
        optResult.waterfall.downgradeSavings !== 0 &&
        optResult.waterfall.routingSavings !== 0
      )
    ).toBe(true);
  });

  it("5. applies exact COE v1.2 caching formula and enforces minimum token floors & null handling", () => {
    const astraPricing = getPricingByModelId("gpt-6.3-astra", "openai")!;

    // Below 1024 minCacheTokens: avgInputTokens=1000 * 50% = 500 < 1024 -> caching ineligible
    const belowFloor = evaluateCaching(100_000, 1_000, 200, 50, astraPricing);
    expect(belowFloor.applicable).toBe(false);
    expect(belowFloor.skippedReason).toContain("CACHE_PREFIX_BELOW_MINIMUM");

    // Above 1024 minCacheTokens: avgInputTokens=4000 * 50% = 2000 >= 1024
    // Expected: 100k * (2000*8 + 2000*(0.85*0.4 + 0.15*10) + 500*40) / 1e6
    // = 100k * (16000 + 3680 + 20000) / 1e6 = 100k * 39680 / 1e6 = $3,968.00
    const aboveFloor = evaluateCaching(
      100_000,
      4_000,
      500,
      50,
      astraPricing,
      0.85
    );
    expect(aboveFloor.applicable).toBe(true);
    expect(aboveFloor.monthlyCost).toBeCloseTo(3968, 8);

    // Unpublished minCacheTokens (null) on gemini-3.5-flash-lite must NEVER assume 0 tokens
    const litePricing = getPricingByModelId("gemini-3.5-flash-lite", "google")!;
    expect(litePricing.cache?.minCacheTokens).toBeNull();
    const unverifiedCache = evaluateCaching(
      100_000,
      5_000,
      300,
      80,
      litePricing
    );
    expect(unverifiedCache.applicable).toBe(false);
    expect(unverifiedCache.skippedReason).toBe("CACHE_MINIMUM_UNVERIFIED");
  });

  it("6. respects batch processing cohorts, 0% discounts, and VERIFIED vs PROHIBITED stacking", () => {
    // 1) Together Kimi K3.1 Pro has 0% batch discount -> must not fabricate batch savings
    const kimiPricing = getPricingByModelId(
      "moonshotai/Kimi-K3.1-Pro",
      "together"
    )!;
    const kimiBaseline = calculateBaselineCost(50_000, 2_000, 400, kimiPricing);
    const kimiBatch = evaluateBatchOnly(50_000, 2_000, 400, 100, kimiPricing);
    expect(kimiBatch.applicable).toBe(true);
    expect(kimiBatch.monthlyCost).toBeCloseTo(kimiBaseline, 8);

    // 2) Groq gpt-oss-120b has batchCacheStackingStatus === PROHIBITED -> combined scenario rejected
    const ossPricing = getPricingByModelId("openai/gpt-oss-120b", "groq")!;
    expect(ossPricing.batchCacheStackingStatus).toBe("PROHIBITED");
    const prohibitedCombined = evaluateCombinedCachingAndBatch(
      100_000,
      4_000,
      400,
      70,
      50,
      ossPricing
    );
    expect(prohibitedCombined.valid).toBe(false);
    expect(prohibitedCombined.rejectedReason).toBe(
      "COMBINED_STACKING_PROHIBITED"
    );

    // 3) OpenAI gpt-6.3-astra has VERIFIED stacking -> combined scenario picks cheapest mix cleanly
    const astraModel = getModelById("gpt-6.3-astra", "openai")!;
    const astraPricing = getPricingByModelId("gpt-6.3-astra", "openai")!;
    const scenarios = evaluateModelScenarios(
      astraModel,
      astraPricing,
      100_000,
      4_000,
      500,
      75,
      100
    );
    expect(scenarios.cCombined).not.toBeNull();
    expect(scenarios.best.scenario).toBe("CACHING_BATCH");
    expect(scenarios.best.monthlyCost).toBeLessThan(scenarios.cBatchOnly!);
    expect(scenarios.best.monthlyCost).toBeLessThan(scenarios.cCachingOnly!);
  });

  it("7. never double-counts levers and reconciles every waterfall and portfolio total exactly", () => {
    const portfolio: WorkloadLineInput[] = [
      {
        id: "p1",
        label: "Primary Chat",
        providerId: "openai",
        modelId: "gpt-6.3-astra",
        monthlyRequests: 150_000,
        avgInputTokens: 2_800,
        avgOutputTokens: 450,
        taskType: "chat",
        qualityRequirement: "GOOD_ENOUGH",
        repeatedInputPercent: 75,
        batchEligiblePercent: 0,
      },
      {
        id: "p2",
        label: "Nightly Classification",
        providerId: "anthropic",
        modelId: "claude-opus-5-5",
        monthlyRequests: 250_000,
        avgInputTokens: 2_500,
        avgOutputTokens: 150,
        taskType: "classification_extraction",
        qualityRequirement: "CHEAPEST_THAT_WORKS",
        repeatedInputPercent: 60,
        batchEligiblePercent: 90,
      },
      {
        id: "p3",
        label: "Already Lean Small Classification",
        providerId: "google",
        modelId: "gemini-3.5-flash-lite",
        monthlyRequests: 20_000,
        avgInputTokens: 800,
        avgOutputTokens: 100,
        taskType: "classification_extraction",
        qualityRequirement: "GOOD_ENOUGH",
        repeatedInputPercent: 0,
        batchEligiblePercent: 0,
      },
    ];

    const result = optimizePortfolio(portfolio);

    let sumPreSavings = 0;
    let sumDowngrade = 0;
    let sumRouting = 0;
    let sumCaching = 0;
    let sumBatch = 0;

    for (const wl of result.workloadResults) {
      // Primary strategies never both run on one workload
      expect(
        wl.waterfall.downgradeSavings !== 0 &&
          wl.waterfall.routingSavings !== 0
      ).toBe(false);

      const waterfallPre =
        wl.waterfall.downgradeSavings +
        wl.waterfall.routingSavings +
        wl.waterfall.cachingSavings +
        wl.waterfall.batchSavings;

      // Exact waterfall reconciliation: C0 - (D + R + C + B) === C_opt
      expect(waterfallPre).toBeCloseTo(wl.monthlySavingsBeforeMeterline, 6);
      expect(wl.currentMonthlyCost - waterfallPre).toBeCloseTo(
        wl.optimizedMonthlyCost,
        6
      );
      expect(wl.optimizedMonthlyCost * 0.8).toBeCloseTo(
        wl.meterlineMonthlyCost,
        6
      );

      sumPreSavings += wl.monthlySavingsBeforeMeterline;
      sumDowngrade += wl.waterfall.downgradeSavings;
      sumRouting += wl.waterfall.routingSavings;
      sumCaching += wl.waterfall.cachingSavings;
      sumBatch += wl.waterfall.batchSavings;
    }

    expect(result.portfolioPreMeterlineSavings).toBeCloseTo(sumPreSavings, 6);
    expect(result.portfolioWaterfall.downgradeSavings).toBeCloseTo(
      sumDowngrade,
      6
    );
    expect(result.portfolioWaterfall.routingSavings).toBeCloseTo(
      sumRouting,
      6
    );
    expect(result.portfolioWaterfall.cachingSavings).toBeCloseTo(sumCaching, 6);
    expect(result.portfolioWaterfall.batchSavings).toBeCloseTo(sumBatch, 6);
    expect(
      sumDowngrade +
        sumRouting +
        sumCaching +
        sumBatch +
        result.portfolioWaterfall.meterlineSavings
    ).toBeCloseTo(result.portfolioTotalSavingsWithMeterline, 6);
    expect(result.annualSavingsWithMeterline).toBeCloseTo(
      result.portfolioTotalSavingsWithMeterline * 12,
      6
    );
  });

  it("8. enforces $50 / $1,000 portfolio thresholds and surfaces long-context cliff notices", () => {
    // Tiny already-efficient workload: < $50 pre-Meterline savings
    const leanResult = optimizePortfolio([
      {
        id: "lean-1",
        label: "Lean Classification",
        providerId: "google",
        modelId: "gemini-3.5-flash-lite",
        monthlyRequests: 50_000,
        avgInputTokens: 600,
        avgOutputTokens: 80,
        taskType: "classification_extraction",
        qualityRequirement: "CHEAPEST_THAT_WORKS",
        repeatedInputPercent: 0,
        batchEligiblePercent: 0,
      },
    ]);
    expect(leanResult.portfolioPreMeterlineSavings).toBeLessThan(50);
    expect(leanResult.showAlreadyEfficientBanner).toBe(true);
    expect(leanResult.showMeterlineCta).toBe(false);

    // Large flagship workload triggers Meterline > $1,000 CTA and OpenAI >272K context notice
    const heavyResult = optimizePortfolio([
      {
        id: "heavy-1",
        label: "Long-Context RAG",
        providerId: "openai",
        modelId: "gpt-6.3-astra",
        monthlyRequests: 10_000,
        avgInputTokens: 300_000,
        avgOutputTokens: 1_000,
        taskType: "rag_qa",
        qualityRequirement: "GOOD_ENOUGH",
        repeatedInputPercent: 80,
        batchEligiblePercent: 0,
      },
    ]);
    expect(heavyResult.portfolioTotalSavingsWithMeterline).toBeGreaterThan(1000);
    expect(heavyResult.showMeterlineCta).toBe(true);
    expect(
      heavyResult.workloadResults[0].assumptions.some((a) =>
        a.includes("272,000 input tokens")
      )
    ).toBe(true);
    expect(
      heavyResult.workloadResults[0].appliedConditionalRules?.some(
        (r) => r.ruleId === "openai-gpt6-long-context-272k"
      )
    ).toBe(true);

    // Confirm catalog sanity (27 models referenced cleanly)
    expect(MODEL_REGISTRY).toHaveLength(27);
  });
});
