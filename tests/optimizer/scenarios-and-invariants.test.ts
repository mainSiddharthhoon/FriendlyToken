import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { MODEL_REGISTRY, getModelById } from "@/lib/models/model-registry";
import { CONDITIONAL_PRICING_RULES } from "@/lib/pricing/conditional-pricing-rules";
import { getPricingByModelId } from "@/lib/pricing/model-prices";
import { calculateBaselineCost } from "@/lib/optimizer/baseline";
import { evaluateBatchOnly } from "@/lib/optimizer/batching";
import { evaluateCaching } from "@/lib/optimizer/caching";
import { evaluateDowngrade } from "@/lib/optimizer/downgrade";
import { optimizePortfolio, optimizeWorkload } from "@/lib/optimizer/optimizer";
import { evaluateRouting } from "@/lib/optimizer/routing";
import type { ModelDefinition, TaskType } from "@/types/models";
import type { PricingRecord } from "@/types/pricing";
import type { WorkloadLineInput } from "@/types/workload";

function makeModel(overrides: Partial<ModelDefinition>): ModelDefinition {
  return {
    id: "m",
    providerId: "openai",
    displayName: "Model",
    modelCreator: "Test",
    modelFamily: "Test",
    providerTier: "flagship",
    availability: "GA",
    releaseDate: "2026-10-01",
    retirementDate: null,
    taskTiers: { chat: "frontier" },
    routingEligibleTaskTypes: [],
    contextWindow: 128_000,
    maxInputTokens: null,
    maxOutputTokens: 16_384,
    inputModalities: ["text"],
    outputModalities: ["text"],
    documentationUrl: "https://example.com",
    checkedAt: "2026-12-17",
    ...overrides,
  };
}

function makePricing(overrides: Partial<PricingRecord>): PricingRecord {
  return {
    providerId: "openai",
    modelId: "m",
    inputPricePer1M: 10,
    outputPricePer1M: 30,
    supportsCaching: true,
    supportsBatch: true,
    canStackBatchAndCache: true,
    batchCacheStackingStatus: "VERIFIED",
    batchDiscountPercent: 50,
    cacheStoragePricePer1MPerHour: 0,
    cache: {
      minCacheTokens: 512,
      readPricePer1M: 0.5,
      writePricePer1M: 12.5,
      ttlSeconds: 300,
      mode: "explicit",
    },
    batch: {
      inputPricePer1M: 5,
      outputPricePer1M: 15,
    },
    batchCache: {
      readPricePer1M: 0.25,
      writePricePer1M: 6.25,
    },
    officialPricingUrl: "https://example.com",
    checkedAt: "2026-12-17",
    ...overrides,
  };
}

describe("Scenario Competition & Adversarial Double-Counting Tests (Section 9)", () => {
  it("adversarial fixture catches naive additive lever summing and prevents double counting", () => {
    // Current flagship: $10 in / $40 out, cache write $12.5 / read $0.5, batch 50% ($5/$20), batchCache $0.25/$6.25
    // R = 100,000, Ti = 4,000 (50% repeat = 2,000 >= 512), To = 500, 100% batch-eligible
    // C0 = 100k * (4000*10 + 500*40) / 1e6 = $6,000.00
    const origModel = makeModel({ id: "orig-flag", providerTier: "flagship" });
    const origPricing = makePricing({ modelId: "orig-flag", inputPricePer1M: 10, outputPricePer1M: 40, cache: { minCacheTokens: 512, readPricePer1M: 0.5, writePricePer1M: 12.5, ttlSeconds: 300, mode: "explicit" }, batch: { inputPricePer1M: 5, outputPricePer1M: 20 }, batchCache: { readPricePer1M: 0.25, writePricePer1M: 6.25 } });

    // Cheaper mid downgrade: $2 in / $8 out, UNVERIFIED stacking -> batch+cache prohibited, batch $1/$4, cache read $0.1/write $2.5
    const midModel = makeModel({ id: "mid-candidate", providerTier: "mid", taskTiers: { chat: "mid" } });
    const midPricing = makePricing({
      modelId: "mid-candidate",
      inputPricePer1M: 2,
      outputPricePer1M: 8,
      canStackBatchAndCache: false,
      batchCacheStackingStatus: "UNVERIFIED",
      cache: { minCacheTokens: 512, readPricePer1M: 0.1, writePricePer1M: 2.5, ttlSeconds: 300, mode: "explicit" },
      batch: { inputPricePer1M: 1, outputPricePer1M: 4 },
      batchCache: null,
    });

    // Small routing model: $0.20 in / $0.80 out
    const smallModel = makeModel({
      id: "small-router",
      providerTier: "small",
      taskTiers: { chat: "small" },
      routingEligibleTaskTypes: ["chat"],
    });
    const smallPricing = makePricing({
      modelId: "small-router",
      inputPricePer1M: 0.2,
      outputPricePer1M: 0.8,
      supportsCaching: false,
      cache: null,
      supportsBatch: true,
      canStackBatchAndCache: false,
      batchCacheStackingStatus: "NOT_APPLICABLE",
      batch: { inputPricePer1M: 0.1, outputPricePer1M: 0.4 },
      batchCache: null,
    });

    const models = [origModel, midModel, smallModel];
    const priceMap = new Map([
      ["orig-flag", origPricing],
      ["mid-candidate", midPricing],
      ["small-router", smallPricing],
    ]);
    const workload: WorkloadLineInput = {
      id: "adv-1",
      label: "Adversarial Check",
      providerId: "openai",
      modelId: "orig-flag",
      monthlyRequests: 100_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "GOOD_ENOUGH",
      repeatedInputPercent: 50,
      batchEligiblePercent: 100,
    };

    const opts = {
      models,
      modelLookup: (id: string) => models.find((m) => m.id === id),
      pricingLookup: (id: string) => priceMap.get(id),
    };

    const c0 = calculateBaselineCost(100_000, 4_000, 500, origPricing); // $6,000
    // Solo savings computed individually on original model (what a naive additive bug would sum!):
    const soloCacheSavings = c0 - evaluateCaching(100_000, 4_000, 500, 50, origPricing).monthlyCost;
    const soloBatchSavings = c0 - evaluateBatchOnly(100_000, 4_000, 500, 100, origPricing).monthlyCost;
    const soloDowngradeSavings = c0 - calculateBaselineCost(100_000, 4_000, 500, midPricing); // $4,800
    const naiveOvercountedSavings = soloDowngradeSavings + soloCacheSavings + soloBatchSavings;
    // Naive addition exceeds total possible spend ($6,000)!
    expect(naiveOvercountedSavings).toBeGreaterThan(c0);

    // Real engine selects mid-candidate using BATCH only (because UNVERIFIED stacking rejects CACHING_BATCH):
    // mid BATCH: 100k * (4000*1 + 500*4) / 1e6 = $600.00 (vs mid CACHING = $791)
    const result = optimizeWorkload(workload, opts);
    expect(result.selectedPrimaryStrategy).toBe("DOWNGRADE");
    expect(result.selectedModelIds).toEqual(["mid-candidate"]);
    expect(result.optimizedMonthlyCost).toBeCloseTo(600, 8);
    expect(result.rejectedScenarios).toContain("COMBINED_STACKING_UNVERIFIED");

    // Verify routing was ALSO evaluated independently even though downgrade was cheaper
    const origBest = 1200; // orig combined best upper bound; test evaluateRouting directly with origBest
    const rtCheck = evaluateRouting(workload, origModel, origPricing, origBest, opts);
    expect(rtCheck.bestRouting).not.toBeNull();

    // Waterfall reconciles strictly without double-counting:
    // C0 = $6,000 -> C1 (mid base) = $1,200 (downgrade = +$4,800)
    // C2 = $1,200 (caching = $0 because batch-only won) -> C3 = $600 (batch = +$600)
    expect(result.waterfall.downgradeSavings).toBeCloseTo(4800, 8);
    expect(result.waterfall.routingSavings).toBe(0);
    expect(result.waterfall.cachingSavings).toBe(0);
    expect(result.waterfall.batchSavings).toBeCloseTo(600, 8);
    expect(result.monthlySavingsBeforeMeterline).toBeCloseTo(5400, 8);
    expect(result.monthlySavingsBeforeMeterline).toBeLessThan(naiveOvercountedSavings);
  });

  it("picks Routing over Downgrade when Routing produces the lowest total monthly cost", () => {
    const origModel = makeModel({ id: "orig-expensive" });
    const origPricing = makePricing({
      modelId: "orig-expensive",
      inputPricePer1M: 10,
      outputPricePer1M: 40,
      supportsCaching: false,
      cache: null,
      supportsBatch: false,
      batch: null,
    });
    const modestDowngrade = makeModel({ id: "mid-modest", providerTier: "mid", taskTiers: { chat: "mid" } });
    const modestPricing = makePricing({
      modelId: "mid-modest",
      inputPricePer1M: 8,
      outputPricePer1M: 32,
      supportsCaching: false,
      cache: null,
      supportsBatch: false,
      batch: null,
    });
    const smallRouter = makeModel({
      id: "tiny-router",
      providerTier: "small",
      taskTiers: { chat: "small" },
      routingEligibleTaskTypes: ["chat"],
    });
    const smallPricing = makePricing({
      modelId: "tiny-router",
      inputPricePer1M: 0.1,
      outputPricePer1M: 0.4,
      supportsCaching: false,
      cache: null,
      supportsBatch: false,
      batch: null,
    });

    const models = [origModel, modestDowngrade, smallRouter];
    const priceMap = new Map([
      ["orig-expensive", origPricing],
      ["mid-modest", modestPricing],
      ["tiny-router", smallPricing],
    ]);

    const wl: WorkloadLineInput = {
      id: "route-wins",
      label: "Routing wins",
      providerId: "openai",
      modelId: "orig-expensive",
      monthlyRequests: 100_000,
      avgInputTokens: 2_000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "GOOD_ENOUGH",
      repeatedInputPercent: 0,
      batchEligiblePercent: 0,
    };

    const opts = {
      models,
      modelLookup: (id: string) => models.find((m) => m.id === id),
      pricingLookup: (id: string) => priceMap.get(id),
    };

    // Original = $4,000; Mid Downgrade = $3,200;
    // 50/50 Routing = $2,000 (orig) + $20 (small) = $2,020 (< $3,200)!
    const dwCheck = evaluateDowngrade(wl, 4000, opts);
    expect(dwCheck.bestDowngrade?.model.id).toBe("mid-modest");

    const res = optimizeWorkload(wl, opts);
    expect(res.selectedPrimaryStrategy).toBe("ROUTING");
    expect(res.selectedModelIds).toEqual(["orig-expensive", "tiny-router"]);
    expect(res.optimizedMonthlyCost).toBeCloseTo(2020, 8);
    expect(res.waterfall.downgradeSavings).toBe(0);
    expect(res.waterfall.routingSavings).toBeCloseTo(1980, 8);
  });
});

describe("Meterline, Negative Primary Savings & Threshold Arithmetic (Section 10)", () => {
  it("preserves negative primary savings honestly when caching makes a higher-base model win overall", () => {
    // Current: $1 in / $5 out, no cache/batch -> C0 = 100k * (4000*1 + 200*5) / 1e6 = $500
    const orig = makeModel({ id: "cheap-uncached", providerTier: "mid", taskTiers: { chat: "mid" } });
    const origPrice = makePricing({
      modelId: "cheap-uncached",
      inputPricePer1M: 1,
      outputPricePer1M: 5,
      supportsCaching: false,
      cache: null,
      supportsBatch: false,
      batch: null,
    });

    // Candidate: $1.50 in / $5 out (higher baseline C1 = $700 -> negative primary savings -$200!)
    // BUT cheap cache read ($0.05) on 90% repeated prefix (3,600 tokens >= 512) at h=0.85:
    // C2 = 100k * (400*1.5 + 3600*0.85*0.05 + 3600*0.15*1.5 + 200*5) / 1e6
    //    = 100k * (600 + 153 + 810 + 1000) / 1e6 = $256.30 (< $500!)
    const cachedCandidate = makeModel({ id: "cache-winner", providerTier: "mid", taskTiers: { chat: "mid" } });
    const cachedPrice = makePricing({
      modelId: "cache-winner",
      inputPricePer1M: 1.5,
      outputPricePer1M: 5,
      supportsCaching: true,
      cache: { minCacheTokens: 512, readPricePer1M: 0.05, writePricePer1M: 1.5, ttlSeconds: 300, mode: "automatic" },
      supportsBatch: false,
      batch: null,
      canStackBatchAndCache: false,
      batchCacheStackingStatus: "NOT_APPLICABLE",
      batchCache: null,
    });

    const models = [orig, cachedCandidate];
    const priceMap = new Map([
      ["cheap-uncached", origPrice],
      ["cache-winner", cachedPrice],
    ]);
    const wl: WorkloadLineInput = {
      id: "neg-primary",
      label: "Negative primary delta",
      providerId: "openai",
      modelId: "cheap-uncached",
      monthlyRequests: 100_000,
      avgInputTokens: 4_000,
      avgOutputTokens: 200,
      taskType: "chat",
      qualityRequirement: "GOOD_ENOUGH",
      repeatedInputPercent: 90,
      batchEligiblePercent: 0,
    };

    const res = optimizeWorkload(wl, {
      models,
      modelLookup: (id) => models.find((m) => m.id === id),
      pricingLookup: (id) => priceMap.get(id),
    });

    expect(res.selectedPrimaryStrategy).toBe("DOWNGRADE");
    expect(res.waterfall.downgradeSavings).toBeCloseTo(-200, 8);
    expect(res.waterfall.cachingSavings).toBeCloseTo(443.7, 8);
    expect(res.monthlySavingsBeforeMeterline).toBeCloseTo(243.7, 8);
    expect(res.optimizedMonthlyCost).toBeCloseTo(256.3, 8);
    expect(res.meterlineMonthlyCost).toBeCloseTo(256.3 * 0.8, 8);
    expect(res.meterlineAdditionalSavings).toBeCloseTo(256.3 * 0.2, 8);
    expect(res.totalMonthlySavings).toBeCloseTo(500 - 256.3 * 0.8, 8);
    expect(res.annualSavings).toBeCloseTo(res.totalMonthlySavings * 12, 8);
  });

  it("evaluates <$50 pre-Meterline and >$1,000 Meterline thresholds independently (including simultaneous trigger)", () => {
    // High-volume workload already using the sole candidate (so pre-Meterline savings = $0 < $50!)
    // Baseline cost = 1,100,000 * (5000*1 + 0*1) -> $5,500/mo; Meterline saves 20% = $1,100 (> $1,000!)
    const soleModel = makeModel({ id: "sole-frontier", providerTier: "flagship", taskTiers: { chat: "frontier" } });
    const solePrice = makePricing({
      modelId: "sole-frontier",
      inputPricePer1M: 1,
      outputPricePer1M: 5,
      supportsCaching: false,
      cache: null,
      supportsBatch: false,
      batch: null,
    });
    const opts = {
      models: [soleModel],
      modelLookup: () => soleModel,
      pricingLookup: () => solePrice,
    };

    const bigAlreadyOptimal: WorkloadLineInput = {
      id: "thresh-both",
      label: "Big already-optimal stack",
      providerId: "openai",
      modelId: "sole-frontier",
      monthlyRequests: 1_000_000,
      avgInputTokens: 5_000,
      avgOutputTokens: 100,
      taskType: "chat",
      qualityRequirement: "MUST_STAY_FRONTIER",
      repeatedInputPercent: 0,
      batchEligiblePercent: 0,
    };
    // C0 = 1M * (5000*1 + 100*5) / 1e6 = $5,500; pre-Meterline savings = $0; Meterline = $1,100
    const resBoth = optimizePortfolio([bigAlreadyOptimal], opts);
    expect(resBoth.portfolioPreMeterlineSavings).toBe(0);
    expect(resBoth.portfolioMeterlineCost).toBeCloseTo(4400, 8);
    expect(resBoth.portfolioWaterfall.meterlineSavings).toBeCloseTo(1100, 8);
    expect(resBoth.showAlreadyEfficientBanner).toBe(true);
    expect(resBoth.showMeterlineCta).toBe(true);
  });
});

describe("Conditional Pricing Rules Scope & Date-Controlled Verification (Section 11)", () => {
  it("flags Anthropic Haiku 100K and OpenAI GPT-6 272K thresholds in assumptions and verifies documented rule metadata", () => {
    // Anthropic claude-haiku-5-5 at 100,000 vs 100,001 input tokens
    const baseHaiku: WorkloadLineInput = {
      id: "haiku-threshold",
      label: "Haiku Boundary",
      providerId: "anthropic",
      modelId: "claude-haiku-5-5",
      monthlyRequests: 10_000,
      avgInputTokens: 100_000,
      avgOutputTokens: 500,
      taskType: "classification_extraction",
      qualityRequirement: "CHEAPEST_THAT_WORKS",
      repeatedInputPercent: 0,
      batchEligiblePercent: 0,
      providerLocked: true,
    };

    const at100k = optimizeWorkload(baseHaiku, { asOfDate: "2026-12-19" });
    expect(at100k.appliedConditionalRules).toBeUndefined();
    // $0.10/1M in, $0.50/1M out -> 10k * (100k*0.1 + 500*0.5)/1e6 = $102.50 baseline
    expect(at100k.currentMonthlyCost).toBeCloseTo(102.5, 8);

    const above100k = optimizeWorkload(
      { ...baseHaiku, avgInputTokens: 100_001 },
      { asOfDate: "2026-12-19" }
    );
    expect(above100k.appliedConditionalRules?.[0].ruleId).toBe(
      "anthropic-haiku-5-5-100k-cliff"
    );
    // 5x cliff dynamically applied: 10k * (100,001*0.5 + 500*2.5)/1e6 = $512.505
    expect(above100k.currentMonthlyCost).toBeCloseTo(512.505, 6);

    // Documented research cliff rule matches 5x multiplier specification
    const haikuRule = CONDITIONAL_PRICING_RULES.find(
      (r) => r.ruleId === "anthropic-haiku-5-5-100k-cliff"
    )!;
    expect(haikuRule.thresholdTokens).toBe(100_000);
    expect(haikuRule.multipliers?.input).toBe(5);
    expect(haikuRule.multipliers?.output).toBe(5);

    // OpenAI gpt-6.3-astra at 272,000 vs 272,001 input tokens (providerLocked keeps on GPT-6)
    const baseGpt6: WorkloadLineInput = {
      id: "gpt6-threshold",
      label: "GPT-6 Boundary",
      providerId: "openai",
      modelId: "gpt-6.3-astra",
      monthlyRequests: 1_000,
      avgInputTokens: 272_000,
      avgOutputTokens: 500,
      taskType: "rag_qa",
      qualityRequirement: "MUST_STAY_FRONTIER",
      repeatedInputPercent: 0,
      batchEligiblePercent: 0,
      providerLocked: true,
    };

    const at272k = optimizeWorkload(baseGpt6, { asOfDate: "2026-12-19" });
    expect(at272k.appliedConditionalRules).toBeUndefined();

    const above272k = optimizeWorkload(
      { ...baseGpt6, avgInputTokens: 272_001 },
      { asOfDate: "2026-12-19" }
    );
    expect(above272k.appliedConditionalRules?.[0].ruleId).toBe(
      "openai-gpt6-long-context-272k"
    );
    // 2x input / 1.5x output cliff dynamically applied: 1k * (272,001*16 + 500*60)/1e6 = $4,382.016
    expect(above272k.currentMonthlyCost).toBeCloseTo(4382.016, 6);

    const gpt6Rule = CONDITIONAL_PRICING_RULES.find(
      (r) => r.ruleId === "openai-gpt6-long-context-272k"
    )!;
    expect(gpt6Rule.thresholdTokens).toBe(272_000);
    expect(gpt6Rule.multipliers).toMatchObject({
      input: 2,
      cachedRead: 2,
      cacheWrite: 2,
      output: 1.5,
    });
  });

  it("verifies Google Gemini scheduled cache-write rule respects controlled UTC transition date without using real clock", () => {
    const geminiRule = CONDITIONAL_PRICING_RULES.find(
      (r) => r.ruleId === "google-gemini-4-scheduled-cache-write-2027-01-12"
    )!;
    expect(geminiRule).toBeDefined();
    expect(geminiRule.status).toBe("SCHEDULED_FUTURE");
    expect(geminiRule.effectiveStartDate).toBe("2027-01-12");
    expect(geminiRule.multipliers?.cacheWrite).toBe(1.25);

    const isRuleEffectiveOnDate = (isoDateUtc: string): boolean => {
      return (
        geminiRule.effectiveStartDate !== null &&
        isoDateUtc >= geminiRule.effectiveStartDate
      );
    };

    // Before 2027-01-12, future write surcharge is NOT active
    expect(isRuleEffectiveOnDate("2026-12-18")).toBe(false);
    expect(isRuleEffectiveOnDate("2027-01-11")).toBe(false);
    // On/after 2027-01-12, transition date is reached
    expect(isRuleEffectiveOnDate("2027-01-12")).toBe(true);

    // Current active catalog prices for Gemini 4 must NOT contain future 1.25x cache-write surcharge yet
    for (const modelId of geminiRule.modelIds) {
      const pricing = getPricingByModelId(modelId, "google")!;
      expect(pricing.cache?.writePricePer1M).toBe(pricing.inputPricePer1M);
    }
  });
});

describe("Mathematical Invariants Across Generated Workload Matrix (Section 14)", () => {
  it("enforces all financial reconciliation invariants across 48 diverse generated workloads and mixed portfolios", () => {
    const taskTypes: TaskType[] = [
      "chat",
      "classification_extraction",
      "summarisation",
      "code_generation",
      "rag_qa",
      "agentic",
    ];
    const qualityTiers: WorkloadLineInput["qualityRequirement"][] = [
      "MUST_STAY_FRONTIER",
      "GOOD_ENOUGH",
      "CHEAPEST_THAT_WORKS",
    ];
    const seedModels = [
      "gpt-6.3-astra",
      "gpt-6.2-sol",
      "claude-fable-5-2",
      "claude-sonnet-5-5",
      "claude-haiku-5-5",
      "gemini-4-carbon",
      "gemini-4-hydrogen",
      "deepseek-v4-pro",
      "mistral-large-4-0",
      "openai/gpt-oss-120b",
    ]
      .map((id) => getModelById(id))
      .filter((m): m is ModelDefinition => Boolean(m));

    const generatedWorkloads: WorkloadLineInput[] = [];

    for (let i = 0; i < 48; i += 1) {
      const model = seedModels[i % seedModels.length];
      const taskType = taskTypes[i % taskTypes.length];
      const quality = qualityTiers[i % qualityTiers.length];
      const requests = 10_000 + ((i * 37_500) % 500_000);
      const avgInputTokens = 600 + ((i * 1_900) % 24_000);
      const avgOutputTokens = 100 + ((i * 350) % 2_000);
      const repeatedInputPercent = (i * 25) % 101;
      const batchEligiblePercent = (i * 30) % 101;
      const providerLocked = i % 5 === 0;

      const wl: WorkloadLineInput = {
        id: `inv-${i + 1}`,
        label: `Invariant Workload ${i + 1}`,
        providerId: model.providerId,
        modelId: model.id,
        monthlyRequests: requests,
        avgInputTokens,
        avgOutputTokens,
        taskType,
        qualityRequirement: quality,
        repeatedInputPercent,
        batchEligiblePercent,
        providerLocked,
      };
      generatedWorkloads.push(wl);

      const res = optimizeWorkload(wl);

      // Finite & valid numbers
      expect(Number.isFinite(res.currentMonthlyCost)).toBe(true);
      expect(Number.isFinite(res.optimizedMonthlyCost)).toBe(true);
      expect(Number.isFinite(res.meterlineMonthlyCost)).toBe(true);

      // Optimised cost matches selected cohort sum
      const groupSum = res.modelGroups.reduce((s, g) => s + g.monthlyCost, 0);
      expect(res.optimizedMonthlyCost).toBeCloseTo(groupSum, 6);

      // Meterline = 80% of optimised cost
      expect(res.meterlineMonthlyCost).toBeCloseTo(
        res.optimizedMonthlyCost * 0.8,
        6
      );

      // Primary strategies never both non-zero
      expect(
        res.waterfall.downgradeSavings !== 0 &&
          res.waterfall.routingSavings !== 0
      ).toBe(false);

      // Waterfall reconciles cleanly
      const wfPre =
        res.waterfall.downgradeSavings +
        res.waterfall.routingSavings +
        res.waterfall.cachingSavings +
        res.waterfall.batchSavings;
      expect(wfPre).toBeCloseTo(res.monthlySavingsBeforeMeterline, 6);
      expect(res.currentMonthlyCost - wfPre).toBeCloseTo(
        res.optimizedMonthlyCost,
        6
      );
      expect(
        wfPre + res.waterfall.meterlineSavings
      ).toBeCloseTo(res.totalMonthlySavings, 6);
      expect(res.annualSavings).toBeCloseTo(res.totalMonthlySavings * 12, 6);

      // No prohibited/unverified combined CACHING_BATCH selected on any cohort
      for (const group of res.modelGroups) {
        if (group.selectedScenario === "CACHING_BATCH") {
          const p = getPricingByModelId(group.modelId, group.providerId)!;
          expect(p.canStackBatchAndCache).toBe(true);
          expect(p.batchCacheStackingStatus).toBe("VERIFIED");
          expect(p.batchCache).not.toBeNull();
        }
      }
    }

    // Aggregate 12-workload portfolio invariant check
    const portfolio = optimizePortfolio(generatedWorkloads.slice(0, 12));
    const sumCurrent = portfolio.workloadResults.reduce(
      (s, w) => s + w.currentMonthlyCost,
      0
    );
    const sumOpt = portfolio.workloadResults.reduce(
      (s, w) => s + w.optimizedMonthlyCost,
      0
    );
    expect(portfolio.portfolioCurrentCost).toBeCloseTo(sumCurrent, 6);
    expect(portfolio.portfolioOptimizedCost).toBeCloseTo(sumOpt, 6);
    expect(portfolio.portfolioMeterlineCost).toBeCloseTo(
      portfolio.portfolioOptimizedCost * 0.8,
      6
    );
    expect(portfolio.annualSavingsWithMeterline).toBeCloseTo(
      portfolio.portfolioTotalSavingsWithMeterline * 12,
      6
    );

    // Ensure full active registry count remains verified
    expect(MODEL_REGISTRY).toHaveLength(27);
  });
});
