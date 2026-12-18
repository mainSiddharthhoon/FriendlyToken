import { DEFAULT_CACHE_HIT_RATE } from "@/lib/assumptions/cache-assumptions";
import type { PricingRecord } from "@/types/pricing";
import { calculateBaselineCost } from "./baseline";
import { evaluateCaching } from "./caching";

export interface BatchEvaluation {
  applicable: boolean;
  monthlyCost: number;
  normalRequests: number;
  batchRequests: number;
  skippedReason?: string;
}

/**
 * COE v1.2 Section 8.3 Scenario C — Batch Only.
 * Applies model-specific batch rates exclusively to the batch-eligible traffic share.
 */
export function evaluateBatchOnly(
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  batchEligiblePercent: number,
  pricing: PricingRecord
): BatchEvaluation {
  const clampedBatchPct = Math.min(100, Math.max(0, batchEligiblePercent));
  const batchShare = clampedBatchPct / 100;
  const batchRequests = monthlyRequests * batchShare;
  const normalRequests = monthlyRequests - batchRequests;

  const normalAllCost = calculateBaselineCost(
    monthlyRequests,
    avgInputTokens,
    avgOutputTokens,
    pricing
  );

  if (!pricing.supportsBatch || pricing.batch === null) {
    return {
      applicable: false,
      monthlyCost: normalAllCost,
      normalRequests: monthlyRequests,
      batchRequests: 0,
      skippedReason: "BATCH_UNSUPPORTED",
    };
  }

  if (batchRequests <= 0) {
    return {
      applicable: false,
      monthlyCost: normalAllCost,
      normalRequests: monthlyRequests,
      batchRequests: 0,
      skippedReason: "NO_BATCH_ELIGIBLE_TRAFFIC",
    };
  }

  const normalCohortCost =
    (normalRequests *
      (avgInputTokens * pricing.inputPricePer1M +
        avgOutputTokens * pricing.outputPricePer1M)) /
    1_000_000;

  const batchCohortCost =
    (batchRequests *
      (avgInputTokens * pricing.batch.inputPricePer1M +
        avgOutputTokens * pricing.batch.outputPricePer1M)) /
    1_000_000;

  return {
    applicable: true,
    monthlyCost: normalCohortCost + batchCohortCost,
    normalRequests,
    batchRequests,
  };
}

export interface CombinedBatchCacheEvaluation {
  valid: boolean;
  cacheApplied: boolean;
  batchApplied: boolean;
  monthlyCost: number;
  rejectedReason?: string;
}

/**
 * COE v1.2 Section 8.3 Scenario D — Caching + Batch Combined.
 * Allowed ONLY when supportsCaching, supportsBatch, canStackBatchAndCache === true,
 * and explicit batchCache rates exist. When cache gate fails, caching does not apply
 * to either cohort while batch still applies to batch-eligible requests.
 */
export function evaluateCombinedCachingAndBatch(
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedInputPercent: number,
  batchEligiblePercent: number,
  pricing: PricingRecord,
  cacheHitRate = DEFAULT_CACHE_HIT_RATE
): CombinedBatchCacheEvaluation {
  if (!pricing.supportsCaching || pricing.cache === null) {
    return {
      valid: false,
      cacheApplied: false,
      batchApplied: false,
      monthlyCost: Infinity,
      rejectedReason: "COMBINED_REJECTED_CACHING_UNSUPPORTED",
    };
  }

  if (!pricing.supportsBatch || pricing.batch === null) {
    return {
      valid: false,
      cacheApplied: false,
      batchApplied: false,
      monthlyCost: Infinity,
      rejectedReason: "COMBINED_REJECTED_BATCH_UNSUPPORTED",
    };
  }

  if (!pricing.canStackBatchAndCache || pricing.batchCache === null) {
    return {
      valid: false,
      cacheApplied: false,
      batchApplied: false,
      monthlyCost: Infinity,
      rejectedReason: `COMBINED_STACKING_${pricing.batchCacheStackingStatus}`,
    };
  }

  const batchEval = evaluateBatchOnly(
    monthlyRequests,
    avgInputTokens,
    avgOutputTokens,
    batchEligiblePercent,
    pricing
  );

  if (!batchEval.applicable) {
    return {
      valid: false,
      cacheApplied: false,
      batchApplied: false,
      monthlyCost: Infinity,
      rejectedReason: batchEval.skippedReason ?? "NO_BATCH_ELIGIBLE_TRAFFIC",
    };
  }

  const cacheGate = evaluateCaching(
    monthlyRequests,
    avgInputTokens,
    avgOutputTokens,
    repeatedInputPercent,
    pricing,
    cacheHitRate
  );

  // If minimum-token cache gate fails, caching does not apply to either cohort,
  // while batch processing still applies to eligible requests (Section 8.3).
  if (!cacheGate.applicable) {
    return {
      valid: true,
      cacheApplied: false,
      batchApplied: true,
      monthlyCost: batchEval.monthlyCost,
      rejectedReason: cacheGate.skippedReason,
    };
  }

  const h = Math.min(1, Math.max(0, cacheHitRate));
  const { normalRequests, batchRequests } = batchEval;
  const { repeatedTokens: tRepeat, nonRepeatedTokens: tNonRepeat } = cacheGate;

  const normalCachedCost =
    (normalRequests *
      (tNonRepeat * pricing.inputPricePer1M +
        tRepeat * h * pricing.cache.readPricePer1M +
        tRepeat * (1 - h) * pricing.cache.writePricePer1M +
        avgOutputTokens * pricing.outputPricePer1M)) /
    1_000_000;

  const batchCachedCost =
    (batchRequests *
      (tNonRepeat * pricing.batch.inputPricePer1M +
        tRepeat * h * pricing.batchCache.readPricePer1M +
        tRepeat * (1 - h) * pricing.batchCache.writePricePer1M +
        avgOutputTokens * pricing.batch.outputPricePer1M)) /
    1_000_000;

  return {
    valid: true,
    cacheApplied: true,
    batchApplied: true,
    monthlyCost: normalCachedCost + batchCachedCost,
  };
}
