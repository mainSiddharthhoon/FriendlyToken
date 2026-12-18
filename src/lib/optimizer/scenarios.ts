import { DEFAULT_CACHE_HIT_RATE } from "@/lib/assumptions/cache-assumptions";
import type { OptimizationScenario } from "@/types/configuration";
import type { ModelDefinition } from "@/types/models";
import type { PricingRecord } from "@/types/pricing";
import { calculateBaselineCost } from "./baseline";
import {
  evaluateBatchOnly,
  evaluateCombinedCachingAndBatch,
} from "./batching";
import { evaluateCaching } from "./caching";

export const COST_EPSILON = 1e-9;

export interface ScenarioCandidateResult {
  scenario: OptimizationScenario;
  monthlyCost: number;
  cachingEnabled: boolean;
  batchEnabled: boolean;
  changeCount: number;
  configurationLabel: string;
}

export interface ModelScenarioEvaluation {
  model: ModelDefinition;
  pricing: PricingRecord;
  cNone: number;
  cCachingOnly: number | null;
  cBatchOnly: number | null;
  cCombined: number | null;
  best: ScenarioCandidateResult;
  skippedReasons: string[];
  rejectedScenarios: string[];
}

function getScenarioRank(scenario: OptimizationScenario): number {
  switch (scenario) {
    case "NONE":
      return 0;
    case "CACHING":
      return 1;
    case "BATCH":
      return 2;
    case "CACHING_BATCH":
      return 3;
  }
}

function formatScenarioLabel(
  scenario: OptimizationScenario,
  pricing: PricingRecord,
  batchEligiblePercent: number
): string {
  const roundedBatch = Math.round(batchEligiblePercent);
  switch (scenario) {
    case "NONE":
      return "Standard on-demand (No optimisation)";
    case "CACHING":
      return `Prompt Caching (${pricing.cache?.minCacheTokens ?? "verified"}-tok floor)`;
    case "BATCH":
      return `${roundedBatch}% Batch Only`;
    case "CACHING_BATCH":
      return `Caching + ${roundedBatch}% Batch (${pricing.batchCacheStackingStatus})`;
  }
}

/**
 * Evaluates all four COE v1.2 scenarios independently for a single model group
 * and selects the cheapest valid local configuration with deterministic tie-breaking.
 */
export function evaluateModelScenarios(
  model: ModelDefinition,
  pricing: PricingRecord,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedInputPercent: number,
  batchEligiblePercent: number,
  cacheHitRate: number = DEFAULT_CACHE_HIT_RATE
): ModelScenarioEvaluation {
  const skippedReasons: string[] = [];
  const rejectedScenarios: string[] = [];

  const cNone = calculateBaselineCost(
    monthlyRequests,
    avgInputTokens,
    avgOutputTokens,
    pricing
  );

  const candidates: ScenarioCandidateResult[] = [
    {
      scenario: "NONE",
      monthlyCost: cNone,
      cachingEnabled: false,
      batchEnabled: false,
      changeCount: 0,
      configurationLabel: formatScenarioLabel(
        "NONE",
        pricing,
        batchEligiblePercent
      ),
    },
  ];

  // Scenario B — Caching Only
  const cacheEval = evaluateCaching(
    monthlyRequests,
    avgInputTokens,
    avgOutputTokens,
    repeatedInputPercent,
    pricing,
    cacheHitRate
  );
  let cCachingOnly: number | null = null;

  if (cacheEval.applicable) {
    cCachingOnly = cacheEval.monthlyCost;
    candidates.push({
      scenario: "CACHING",
      monthlyCost: cacheEval.monthlyCost,
      cachingEnabled: true,
      batchEnabled: false,
      changeCount: 1,
      configurationLabel: formatScenarioLabel(
        "CACHING",
        pricing,
        batchEligiblePercent
      ),
    });
  } else if (repeatedInputPercent > 0 && cacheEval.skippedReason) {
    skippedReasons.push(cacheEval.skippedReason);
  }

  // Scenario C — Batch Only
  const batchEval = evaluateBatchOnly(
    monthlyRequests,
    avgInputTokens,
    avgOutputTokens,
    batchEligiblePercent,
    pricing
  );
  let cBatchOnly: number | null = null;

  if (batchEval.applicable) {
    cBatchOnly = batchEval.monthlyCost;
    candidates.push({
      scenario: "BATCH",
      monthlyCost: batchEval.monthlyCost,
      cachingEnabled: false,
      batchEnabled: true,
      changeCount: 1,
      configurationLabel: formatScenarioLabel(
        "BATCH",
        pricing,
        batchEligiblePercent
      ),
    });
  } else if (batchEligiblePercent > 0 && batchEval.skippedReason) {
    skippedReasons.push(batchEval.skippedReason);
  }

  // Scenario D — Combined Caching + Batch
  const combinedEval = evaluateCombinedCachingAndBatch(
    monthlyRequests,
    avgInputTokens,
    avgOutputTokens,
    repeatedInputPercent,
    batchEligiblePercent,
    pricing,
    cacheHitRate
  );
  let cCombined: number | null = null;

  if (
    combinedEval.valid &&
    combinedEval.cacheApplied &&
    combinedEval.batchApplied
  ) {
    cCombined = combinedEval.monthlyCost;
    candidates.push({
      scenario: "CACHING_BATCH",
      monthlyCost: combinedEval.monthlyCost,
      cachingEnabled: true,
      batchEnabled: true,
      changeCount: 2,
      configurationLabel: formatScenarioLabel(
        "CACHING_BATCH",
        pricing,
        batchEligiblePercent
      ),
    });
  } else if (
    repeatedInputPercent > 0 &&
    batchEligiblePercent > 0 &&
    combinedEval.rejectedReason
  ) {
    rejectedScenarios.push(combinedEval.rejectedReason);
  }

  // Deterministic tie-breaking:
  // 1. Lowest monthly cost
  // 2. Fewer optimisation changes
  // 3. Stable scenario order (NONE < CACHING < BATCH < CACHING_BATCH)
  const sorted = [...candidates].sort((a, b) => {
    const diff = a.monthlyCost - b.monthlyCost;
    if (Math.abs(diff) > COST_EPSILON) {
      return diff;
    }
    if (a.changeCount !== b.changeCount) {
      return a.changeCount - b.changeCount;
    }
    return getScenarioRank(a.scenario) - getScenarioRank(b.scenario);
  });

  return {
    model,
    pricing,
    cNone,
    cCachingOnly,
    cBatchOnly,
    cCombined,
    best: sorted[0],
    skippedReasons,
    rejectedScenarios,
  };
}
