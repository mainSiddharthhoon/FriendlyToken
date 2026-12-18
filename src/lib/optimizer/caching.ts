import { DEFAULT_CACHE_HIT_RATE } from "@/lib/assumptions/cache-assumptions";
import type { PricingRecord } from "@/types/pricing";
import { calculateBaselineCost } from "./baseline";

export interface CachingEvaluation {
  applicable: boolean;
  monthlyCost: number;
  repeatedTokens: number;
  nonRepeatedTokens: number;
  minCacheTokens: number | null;
  skippedReason?: string;
}

/**
 * COE v1.2 Section 8.3 Scenario B — Prompt Caching.
 * Hard-enforces cache support, verified non-null minCacheTokens, and T_repeat >= minCacheTokens.
 */
export function evaluateCaching(
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedInputPercent: number,
  pricing: PricingRecord,
  cacheHitRate = DEFAULT_CACHE_HIT_RATE
): CachingEvaluation {
  const normalCost = calculateBaselineCost(
    monthlyRequests,
    avgInputTokens,
    avgOutputTokens,
    pricing
  );

  const clampedRepeatedPct = Math.min(100, Math.max(0, repeatedInputPercent));
  const repeatedTokens = avgInputTokens * (clampedRepeatedPct / 100);
  const nonRepeatedTokens = avgInputTokens - repeatedTokens;

  if (!pricing.supportsCaching || pricing.cache === null) {
    return {
      applicable: false,
      monthlyCost: normalCost,
      repeatedTokens,
      nonRepeatedTokens,
      minCacheTokens: null,
      skippedReason: "CACHING_UNSUPPORTED",
    };
  }

  if (pricing.cache.minCacheTokens === null) {
    return {
      applicable: false,
      monthlyCost: normalCost,
      repeatedTokens,
      nonRepeatedTokens,
      minCacheTokens: null,
      skippedReason: "CACHE_MINIMUM_UNVERIFIED",
    };
  }

  if (
    repeatedTokens <= 0 ||
    repeatedTokens < pricing.cache.minCacheTokens
  ) {
    return {
      applicable: false,
      monthlyCost: normalCost,
      repeatedTokens,
      nonRepeatedTokens,
      minCacheTokens: pricing.cache.minCacheTokens,
      skippedReason: `CACHE_PREFIX_BELOW_MINIMUM (${Math.round(repeatedTokens)} < ${pricing.cache.minCacheTokens} tokens)`,
    };
  }

  const h = Math.min(1, Math.max(0, cacheHitRate));
  const cachedMonthlyCost =
    (monthlyRequests *
      (nonRepeatedTokens * pricing.inputPricePer1M +
        repeatedTokens * h * pricing.cache.readPricePer1M +
        repeatedTokens * (1 - h) * pricing.cache.writePricePer1M +
        avgOutputTokens * pricing.outputPricePer1M)) /
    1_000_000;

  return {
    applicable: true,
    monthlyCost: cachedMonthlyCost,
    repeatedTokens,
    nonRepeatedTokens,
    minCacheTokens: pricing.cache.minCacheTokens,
  };
}
