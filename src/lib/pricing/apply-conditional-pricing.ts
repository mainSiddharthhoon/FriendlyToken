import { getConditionalRulesForModel } from "@/lib/pricing/conditional-pricing-rules";
import type { ConditionalPricingRule, PricingRecord } from "@/types/pricing";
import type { AppliedConditionalRule } from "@/types/results";

export interface ResolvedPricingResult {
  effectivePricing: PricingRecord;
  appliedRules: AppliedConditionalRule[];
  warnings: string[];
}

function normalizeUtcDateKey(rawDate: string): string {
  const trimmed = rawDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return trimmed.slice(0, 10);
}

export function isConditionalRuleEffectiveOnDate(
  rule: Pick<ConditionalPricingRule, "effectiveStartDate" | "effectiveEndDate">,
  asOfDate: string
): boolean {
  const key = normalizeUtcDateKey(asOfDate);
  if (rule.effectiveStartDate && key < normalizeUtcDateKey(rule.effectiveStartDate)) {
    return false;
  }
  if (rule.effectiveEndDate && key > normalizeUtcDateKey(rule.effectiveEndDate)) {
    return false;
  }
  return true;
}

function clonePricingRecord(pricing: PricingRecord): PricingRecord {
  return {
    ...pricing,
    cache: pricing.cache ? { ...pricing.cache } : null,
    batch: pricing.batch ? { ...pricing.batch } : null,
    batchCache: pricing.batchCache ? { ...pricing.batchCache } : null,
  };
}

function formatMultiplierSummary(multipliers: Record<string, number>): string {
  const entries: string[] = [];
  if (multipliers.input !== undefined) entries.push(`${multipliers.input}× input`);
  if (multipliers.output !== undefined) entries.push(`${multipliers.output}× output`);
  if (multipliers.cachedRead !== undefined) {
    entries.push(`${multipliers.cachedRead}× cache read`);
  }
  if (multipliers.cacheWrite !== undefined) {
    entries.push(`${multipliers.cacheWrite}× cache write`);
  }
  if (multipliers.storagePerHour !== undefined) {
    entries.push(`${multipliers.storagePerHour}× cache storage`);
  }
  return entries.join(", ");
}

function applyRuleMultipliers(
  next: PricingRecord,
  original: PricingRecord,
  rule: ConditionalPricingRule,
  includeCacheWriteVariants: boolean
): Record<string, number> {
  const mults = rule.multipliers;
  const applied: Record<string, number> = {};
  if (!mults) return applied;

  if (
    rule.affectedPriceFields.includes("input") &&
    typeof mults.input === "number"
  ) {
    next.inputPricePer1M *= mults.input;
    if (rule.stacksWithBatch && next.batch) {
      next.batch.inputPricePer1M *= mults.input;
    }
    applied.input = mults.input;
  }

  if (
    rule.affectedPriceFields.includes("output") &&
    typeof mults.output === "number"
  ) {
    next.outputPricePer1M *= mults.output;
    if (rule.stacksWithBatch && next.batch) {
      next.batch.outputPricePer1M *= mults.output;
    }
    applied.output = mults.output;
  }

  if (
    rule.affectedPriceFields.includes("cachedRead") &&
    typeof mults.cachedRead === "number"
  ) {
    if (next.cache) next.cache.readPricePer1M *= mults.cachedRead;
    if (rule.stacksWithBatch && next.batchCache) {
      next.batchCache.readPricePer1M *= mults.cachedRead;
    }
    applied.cachedRead = mults.cachedRead;
  }

  if (includeCacheWriteVariants) {
    const writeMultiplier =
      typeof mults.cacheWrite === "number"
        ? mults.cacheWrite
        : typeof mults.cacheWrite5m === "number" &&
            (original.cache?.ttlSeconds === null ||
              original.cache?.ttlSeconds === 300)
          ? mults.cacheWrite5m
          : undefined;

    if (
      writeMultiplier !== undefined &&
      (rule.affectedPriceFields.includes("cacheWrite") ||
        rule.affectedPriceFields.includes("cacheWrite5m"))
    ) {
      if (next.cache) next.cache.writePricePer1M *= writeMultiplier;
      if (rule.stacksWithBatch && next.batchCache) {
        next.batchCache.writePricePer1M *= writeMultiplier;
      }
      applied.cacheWrite = writeMultiplier;
    }
  }

  if (
    rule.affectedPriceFields.includes("storagePerHour") &&
    typeof mults.storagePerHour === "number"
  ) {
    if (next.cacheStoragePricePer1MPerHour !== null) {
      next.cacheStoragePricePer1MPerHour *= mults.storagePerHour;
    }
    applied.storagePerHour = mults.storagePerHour;
  }

  return applied;
}

/**
 * Evaluates verified, unconditional conditional pricing rules from
 * CONDITIONAL_PRICING_RULES for a model at a given prompt length and UTC date.
 * Optional user-elected tiers (residency, fast mode, TTL variants, off-peak)
 * are intentionally left untouched because WorkloadLineInput does not capture them.
 */
export function resolveEffectivePricing(
  pricing: PricingRecord,
  avgInputTokens: number,
  asOfDate: string = new Date().toISOString().slice(0, 10)
): ResolvedPricingResult {
  const rules = getConditionalRulesForModel(pricing.modelId, pricing.providerId);
  if (rules.length === 0) {
    return {
      effectivePricing: pricing,
      appliedRules: [],
      warnings: [],
    };
  }

  let effectivePricing: PricingRecord | null = null;
  const appliedRules: AppliedConditionalRule[] = [];
  const warnings: string[] = [];

  const ensureClone = (): PricingRecord => {
    if (!effectivePricing) {
      effectivePricing = clonePricingRecord(pricing);
    }
    return effectivePricing;
  };

  for (const rule of rules) {
    if (!isConditionalRuleEffectiveOnDate(rule, asOfDate) || !rule.multipliers) {
      continue;
    }

    // 1. Active prompt-length cliffs (e.g., OpenAI GPT-6 >272K, Anthropic Haiku 5.5 >100K)
    if (
      rule.conditionType === "prompt_length_cliff" &&
      rule.status === "ACTIVE" &&
      rule.thresholdTokens !== null &&
      avgInputTokens > rule.thresholdTokens
    ) {
      const next = ensureClone();
      const applied = applyRuleMultipliers(next, pricing, rule, true);
      if (Object.keys(applied).length > 0) {
        appliedRules.push({
          ruleId: rule.ruleId,
          modelId: pricing.modelId,
          description: `Long-prompt pricing applied (above ${rule.thresholdTokens.toLocaleString("en-US")} input tokens): ${formatMultiplierSummary(applied)}.`,
          officialUrl: rule.officialUrl,
          thresholdTokens: rule.thresholdTokens,
          effectiveStartDate: rule.effectiveStartDate,
          affectedMultipliers: applied,
        });
      }
      continue;
    }

    // 2. Scheduled unconditional calendar-date price updates (e.g., Gemini 3.8 Flash on 2027-01-01)
    if (
      rule.conditionType === "scheduled_price_change" &&
      rule.thresholdMetric === "calendar_date_utc" &&
      rule.effectiveStartDate !== null
    ) {
      const next = ensureClone();
      const applied = applyRuleMultipliers(next, pricing, rule, false);
      if (Object.keys(applied).length > 0) {
        appliedRules.push({
          ruleId: rule.ruleId,
          modelId: pricing.modelId,
          description: `Scheduled provider rate update effective ${normalizeUtcDateKey(rule.effectiveStartDate)}: ${formatMultiplierSummary(applied)}.`,
          officialUrl: rule.officialUrl,
          thresholdTokens: rule.thresholdTokens,
          effectiveStartDate: rule.effectiveStartDate,
          affectedMultipliers: applied,
        });
      }
      continue;
    }

    // 3. Scheduled cache-write surcharges (e.g., Gemini 4 1.25x on 2027-01-12; stacksWithBatch: false)
    if (
      rule.conditionType === "scheduled_cache_write_change" &&
      rule.effectiveStartDate !== null &&
      rule.thresholdTokens !== null &&
      avgInputTokens >= rule.thresholdTokens &&
      rule.affectedPriceFields.includes("cacheWrite") &&
      typeof rule.multipliers.cacheWrite === "number"
    ) {
      const next = ensureClone();
      if (next.cache) {
        next.cache.writePricePer1M *= rule.multipliers.cacheWrite;
      }
      const applied: Record<string, number> = {
        cacheWrite: rule.multipliers.cacheWrite,
      };
      appliedRules.push({
        ruleId: rule.ruleId,
        modelId: pricing.modelId,
        description: `Scheduled cache-write adjustment effective ${normalizeUtcDateKey(rule.effectiveStartDate)} (from ${rule.thresholdTokens.toLocaleString("en-US")} input tokens): ${formatMultiplierSummary(applied)}.`,
        officialUrl: rule.officialUrl,
        thresholdTokens: rule.thresholdTokens,
        effectiveStartDate: rule.effectiveStartDate,
        affectedMultipliers: applied,
      });
      if (!rule.stacksWithBatch && next.supportsBatch && next.canStackBatchAndCache) {
        warnings.push(
          `Scheduled cache-write adjustment for ${pricing.modelId} does not specify batch stacking; combined batch-cache write rate remains unadjusted.`
        );
      }
    }
  }

  return {
    effectivePricing: effectivePricing ?? pricing,
    appliedRules,
    warnings,
  };
}
