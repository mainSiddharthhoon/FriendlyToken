import { describe, expect, it } from "vitest";
import { optimizeWorkload } from "@/lib/optimizer/optimizer";
import { resolveEffectivePricing } from "@/lib/pricing/apply-conditional-pricing";
import { getPricingByModelId } from "@/lib/pricing/model-prices";
import type { WorkloadLineInput } from "@/types/workload";

describe("Dynamic Conditional Pricing Rules & Cliffs (COE v1.3.0)", () => {
  it("applies Anthropic claude-haiku-5-5 5x cliff strictly above 100,000 input tokens across baseline, cache, and batch without mutating catalog", () => {
    const rawHaiku = getPricingByModelId("claude-haiku-5-5", "anthropic")!;
    const origInput = rawHaiku.inputPricePer1M;
    const origOutput = rawHaiku.outputPricePer1M;

    const below = resolveEffectivePricing(rawHaiku, 99_999, "2026-12-19");
    const at = resolveEffectivePricing(rawHaiku, 100_000, "2026-12-19");
    const above = resolveEffectivePricing(rawHaiku, 100_001, "2026-12-19");

    expect(below.appliedRules).toHaveLength(0);
    expect(at.appliedRules).toHaveLength(0);
    expect(at.effectivePricing.inputPricePer1M).toBe(0.1);
    expect(at.effectivePricing.outputPricePer1M).toBe(0.5);

    expect(above.appliedRules).toHaveLength(1);
    expect(above.appliedRules[0].ruleId).toBe("anthropic-haiku-5-5-100k-cliff");
    expect(above.effectivePricing.inputPricePer1M).toBeCloseTo(0.5, 8);
    expect(above.effectivePricing.outputPricePer1M).toBeCloseTo(2.5, 8);
    expect(above.effectivePricing.cache?.readPricePer1M).toBeCloseTo(0.05, 8);
    expect(above.effectivePricing.cache?.writePricePer1M).toBeCloseTo(0.625, 8);
    expect(above.effectivePricing.batch?.inputPricePer1M).toBeCloseTo(0.25, 8);
    expect(above.effectivePricing.batch?.outputPricePer1M).toBeCloseTo(1.25, 8);
    expect(above.effectivePricing.batchCache?.readPricePer1M).toBeCloseTo(
      0.025,
      8
    );
    expect(above.effectivePricing.batchCache?.writePricePer1M).toBeCloseTo(
      0.3125,
      8
    );

    // Non-5m TTL must NOT receive the cacheWrite5m multiplier
    const oneHourTtl = {
      ...rawHaiku,
      cache: { ...rawHaiku.cache!, ttlSeconds: 3600 },
    };
    const oneHourAbove = resolveEffectivePricing(oneHourTtl, 100_001, "2026-12-19");
    expect(oneHourAbove.effectivePricing.cache?.writePricePer1M).toBe(
      rawHaiku.cache?.writePricePer1M
    );

    // Original catalogue record must stay completely unmutated
    expect(rawHaiku.inputPricePer1M).toBe(origInput);
    expect(rawHaiku.outputPricePer1M).toBe(origOutput);

    // Verify end-to-end optimizeWorkload reflects exact 5x baseline & batch savings
    const wlAt: WorkloadLineInput = {
      id: "haiku-at-100k",
      label: "At 100K Haiku",
      providerId: "anthropic",
      modelId: "claude-haiku-5-5",
      monthlyRequests: 10_000,
      avgInputTokens: 100_000,
      avgOutputTokens: 500,
      taskType: "classification_extraction",
      qualityRequirement: "CHEAPEST_THAT_WORKS",
      repeatedInputPercent: 0,
      batchEligiblePercent: 100,
      providerLocked: true,
    };
    const resAt = optimizeWorkload(wlAt, { asOfDate: "2026-12-19" });
    // Independent math at 100,000: 10,000 * (100,000 * 0.1 + 500 * 0.5) / 1e6 = 102.50
    expect(resAt.currentMonthlyCost).toBeCloseTo(102.5, 6);
    expect(resAt.optimizedMonthlyCost).toBeCloseTo(51.25, 6);
    expect(resAt.appliedConditionalRules ?? []).toHaveLength(0);

    const wlAbove: WorkloadLineInput = {
      ...wlAt,
      id: "haiku-above-100k",
      avgInputTokens: 100_001,
    };
    const resAbove = optimizeWorkload(wlAbove, { asOfDate: "2026-12-19" });
    // Independent math: 10,000 * (100,001 * 0.5 + 500 * 2.5) / 1e6 = 512.505
    expect(resAbove.currentMonthlyCost).toBeCloseTo(512.505, 6);
    // 100% batch at 50% discount -> 256.2525 (exact 5x, no double-counting)
    expect(resAbove.optimizedMonthlyCost).toBeCloseTo(256.2525, 6);
    expect(resAbove.appliedConditionalRules?.[0].ruleId).toBe(
      "anthropic-haiku-5-5-100k-cliff"
    );

    // Combined CACHING_BATCH end-to-end check at 100,001 (50% repeat, 100% batch, h=0.85)
    const wlStack: WorkloadLineInput = {
      ...wlAbove,
      id: "haiku-stack-above",
      avgInputTokens: 120_000,
      repeatedInputPercent: 50,
      batchEligiblePercent: 100,
    };
    const resStack = optimizeWorkload(wlStack, { asOfDate: "2026-12-19" });
    // T_nonrepeat=60,000, T_repeat=60,000; 5x batch rates: in=0.25, out=1.25, bcRead=0.025, bcWrite=0.3125
    const expectedBatchCache =
      (10_000 *
        (60_000 * 0.25 +
          60_000 * 0.85 * 0.025 +
          60_000 * 0.15 * 0.3125 +
          500 * 1.25)) /
      1_000_000;
    expect(resStack.optimizedMonthlyCost).toBeCloseTo(expectedBatchCache, 6);
  });

  it("applies OpenAI GPT-6 2x input/cache and 1.5x output cliff strictly above 272,000 input tokens across all four GPT-6 models", () => {
    const gpt6Models = [
      "gpt-6.3-astra",
      "gpt-6.2-sol",
      "gpt-6.1-terra",
      "gpt-6-luna",
    ] as const;

    for (const modelId of gpt6Models) {
      const record = getPricingByModelId(modelId, "openai")!;
      const below = resolveEffectivePricing(record, 271_999, "2026-12-19");
      const at = resolveEffectivePricing(record, 272_000, "2026-12-19");
      const above = resolveEffectivePricing(record, 272_001, "2026-12-19");

      expect(below.appliedRules).toHaveLength(0);
      expect(at.appliedRules).toHaveLength(0);
      expect(at.effectivePricing.inputPricePer1M).toBe(record.inputPricePer1M);
      expect(at.effectivePricing.outputPricePer1M).toBe(record.outputPricePer1M);

      expect(above.appliedRules).toHaveLength(1);
      expect(above.appliedRules[0].ruleId).toBe("openai-gpt6-long-context-272k");
      expect(above.effectivePricing.inputPricePer1M).toBeCloseTo(
        record.inputPricePer1M * 2,
        8
      );
      expect(above.effectivePricing.outputPricePer1M).toBeCloseTo(
        record.outputPricePer1M * 1.5,
        8
      );
      expect(above.effectivePricing.cache?.readPricePer1M).toBeCloseTo(
        record.cache!.readPricePer1M * 2,
        8
      );
      expect(above.effectivePricing.cache?.writePricePer1M).toBeCloseTo(
        record.cache!.writePricePer1M * 2,
        8
      );
      expect(above.effectivePricing.batch?.inputPricePer1M).toBeCloseTo(
        record.batch!.inputPricePer1M * 2,
        8
      );
      expect(above.effectivePricing.batch?.outputPricePer1M).toBeCloseTo(
        record.batch!.outputPricePer1M * 1.5,
        8
      );
      expect(above.effectivePricing.batchCache?.readPricePer1M).toBeCloseTo(
        record.batchCache!.readPricePer1M * 2,
        8
      );
      expect(above.effectivePricing.batchCache?.writePricePer1M).toBeCloseTo(
        record.batchCache!.writePricePer1M * 2,
        8
      );
    }

    const wlAt: WorkloadLineInput = {
      id: "gpt6-at-272k",
      label: "At 272K GPT-6",
      providerId: "openai",
      modelId: "gpt-6.3-astra",
      monthlyRequests: 1_000,
      avgInputTokens: 272_000,
      avgOutputTokens: 500,
      taskType: "rag_qa",
      qualityRequirement: "MUST_STAY_FRONTIER",
      repeatedInputPercent: 50,
      batchEligiblePercent: 100,
      providerLocked: true,
    };
    const resAt = optimizeWorkload(wlAt, { asOfDate: "2026-12-19" });
    expect(resAt.currentMonthlyCost).toBeCloseTo(
      (1_000 * (272_000 * 8 + 500 * 40)) / 1_000_000,
      6
    );
    expect(resAt.appliedConditionalRules ?? []).toHaveLength(0);

    const wlAbove: WorkloadLineInput = {
      ...wlAt,
      id: "gpt6-above-272k",
      avgInputTokens: 272_001,
    };
    const resAbove = optimizeWorkload(wlAbove, { asOfDate: "2026-12-19" });
    // Independent math: 1,000 * (272,001 * 16 + 500 * 60) / 1e6 = 4,382.016
    expect(resAbove.currentMonthlyCost).toBeCloseTo(4382.016, 6);
    // CACHING_BATCH at 2x input/cache (in=8, bcRead=0.4, bcWrite=10) and 1.5x output (out=30)
    const repeat = 272_001 * 0.5;
    const nonRepeat = 272_001 - repeat;
    const expectedOpt =
      (1_000 *
        (nonRepeat * 8 +
          repeat * 0.85 * 0.4 +
          repeat * 0.15 * 10 +
          500 * 30)) /
      1_000_000;
    expect(resAbove.optimizedMonthlyCost).toBeCloseTo(expectedOpt, 6);
  });

  it("gates Google Gemini 3.8 Flash doubling strictly on UTC date >= 2027-01-01 without touching unlisted cacheWrite", () => {
    const flash = getPricingByModelId("gemini-3.8-flash", "google")!;

    // All instants prior to 2027-01-01T00:00:00Z (including +05:30 local date already in 2027!)
    for (const dateBefore of [
      "2026-12-31",
      "2026-12-31T23:59:59Z",
      "2027-01-01T00:30:00+05:30",
    ]) {
      const before = resolveEffectivePricing(flash, 10_000, dateBefore);
      expect(before.appliedRules).toHaveLength(0);
      expect(before.effectivePricing.inputPricePer1M).toBe(0.75);
      expect(before.effectivePricing.outputPricePer1M).toBe(3.75);
    }

    for (const dateOnOrAfter of [
      "2027-01-01",
      "2027-01-01T00:00:00Z",
      "2027-01-02",
    ]) {
      const onDate = resolveEffectivePricing(flash, 10_000, dateOnOrAfter);
      expect(onDate.appliedRules).toHaveLength(1);
      expect(onDate.appliedRules[0].ruleId).toBe(
        "google-gemini-3-8-flash-scheduled-doubling-2027-01-01"
      );
      expect(onDate.effectivePricing.inputPricePer1M).toBeCloseTo(1.5, 8);
      expect(onDate.effectivePricing.outputPricePer1M).toBeCloseTo(7.5, 8);
      expect(onDate.effectivePricing.cache?.readPricePer1M).toBeCloseTo(0.15, 8);
      // cacheWrite and batchCache.writePricePer1M are NOT in affectedPriceFields
      expect(onDate.effectivePricing.cache?.writePricePer1M).toBe(
        flash.cache?.writePricePer1M
      );
      expect(onDate.effectivePricing.batchCache?.writePricePer1M).toBe(
        flash.batchCache?.writePricePer1M
      );
      expect(onDate.effectivePricing.batch?.inputPricePer1M).toBeCloseTo(0.75, 8);
      expect(onDate.effectivePricing.batch?.outputPricePer1M).toBeCloseTo(3.75, 8);
      expect(onDate.effectivePricing.batchCache?.readPricePer1M).toBeCloseTo(
        0.075,
        8
      );
    }

    // Verify non-zero storagePerHour doubles accurately
    const withStorage = { ...flash, cacheStoragePricePer1MPerHour: 0.5 };
    const storageRes = resolveEffectivePricing(withStorage, 10_000, "2027-01-01");
    expect(storageRes.effectivePricing.cacheStoragePricePer1MPerHour).toBeCloseTo(
      1.0,
      8
    );

    // End-to-end optimizeWorkload on 2026-12-31 vs 2027-01-01
    const wl: WorkloadLineInput = {
      id: "flash-sched-e2e",
      label: "Flash Scheduled",
      providerId: "google",
      modelId: "gemini-3.8-flash",
      monthlyRequests: 10_000,
      avgInputTokens: 10_000,
      avgOutputTokens: 1_000,
      taskType: "summarisation",
      qualityRequirement: "MUST_STAY_FRONTIER",
      repeatedInputPercent: 0,
      batchEligiblePercent: 100,
      providerLocked: true,
    };
    const res2026 = optimizeWorkload(wl, { asOfDate: "2026-12-31" });
    const res2027 = optimizeWorkload(wl, { asOfDate: "2027-01-01" });
    expect(res2026.currentMonthlyCost).toBeCloseTo(112.5, 6);
    expect(res2027.currentMonthlyCost).toBeCloseTo(225, 6);
    expect(res2027.optimizedMonthlyCost).toBeCloseTo(112.5, 6);
  });

  it("gates Google Gemini 4 cache-write 1.25x rule strictly on UTC >= 2027-01-12 and >= 4,096 input tokens across all Gemini 4 models", () => {
    const gemini4Models = [
      "gemini-4-carbon",
      "gemini-4-neon",
      "gemini-4-hydrogen",
    ] as const;

    for (const modelId of gemini4Models) {
      const record = getPricingByModelId(modelId, "google")!;

      for (const dateBefore of [
        "2027-01-11",
        "2027-01-11T23:59:59Z",
        "2027-01-12T00:30:00+05:30",
      ]) {
        const before = resolveEffectivePricing(record, 8_000, dateBefore);
        expect(before.appliedRules).toHaveLength(0);
        expect(before.effectivePricing.cache?.writePricePer1M).toBe(
          record.cache?.writePricePer1M
        );
      }

      const belowTokens = resolveEffectivePricing(record, 4_095, "2027-01-12");
      expect(belowTokens.appliedRules).toHaveLength(0);

      for (const tokens of [4_096, 4_097]) {
        const active = resolveEffectivePricing(record, tokens, "2027-01-12T00:00:00Z");
        expect(active.appliedRules).toHaveLength(1);
        expect(active.effectivePricing.inputPricePer1M).toBe(
          record.inputPricePer1M
        );
        expect(active.effectivePricing.outputPricePer1M).toBe(
          record.outputPricePer1M
        );
        expect(active.effectivePricing.cache?.readPricePer1M).toBe(
          record.cache?.readPricePer1M
        );
        expect(active.effectivePricing.cache?.writePricePer1M).toBeCloseTo(
          record.cache!.writePricePer1M * 1.25,
          8
        );
        // batch and batchCache remain completely unadjusted
        expect(active.effectivePricing.batch?.inputPricePer1M).toBe(
          record.batch?.inputPricePer1M
        );
        expect(active.effectivePricing.batchCache?.writePricePer1M).toBe(
          record.batchCache?.writePricePer1M
        );
        expect(active.warnings.length).toBeGreaterThan(0);
      }
    }

    // End-to-end optimizeWorkload on gemini-4-hydrogen with caching (50% repeat of 8,192 = 4,096 prefix)
    const wl: WorkloadLineInput = {
      id: "g4-cache-write-e2e",
      label: "Gemini 4 Cache Write",
      providerId: "google",
      modelId: "gemini-4-hydrogen",
      monthlyRequests: 10_000,
      avgInputTokens: 8_192,
      avgOutputTokens: 200,
      taskType: "rag_qa",
      qualityRequirement: "MUST_STAY_FRONTIER",
      repeatedInputPercent: 50,
      batchEligiblePercent: 0,
      providerLocked: true,
    };
    const resBefore = optimizeWorkload(wl, { asOfDate: "2027-01-11" });
    const resAfter = optimizeWorkload(wl, { asOfDate: "2027-01-12" });
    // Before: write=1.50; After: write=1.875. Delta on cache misses (15% of 4,096 * 10,000 = 6.144M tokens) = 6.144 * 0.375 = $2.304
    const expectedBefore =
      (10_000 *
        (4_096 * 1.5 + 4_096 * 0.85 * 0.075 + 4_096 * 0.15 * 1.5 + 200 * 7.5)) /
      1_000_000;
    const expectedAfter =
      (10_000 *
        (4_096 * 1.5 + 4_096 * 0.85 * 0.075 + 4_096 * 0.15 * 1.875 + 200 * 7.5)) /
      1_000_000;
    expect(resBefore.optimizedMonthlyCost).toBeCloseTo(expectedBefore, 6);
    expect(resAfter.optimizedMonthlyCost).toBeCloseTo(expectedAfter, 6);
    expect(resAfter.optimizedMonthlyCost - resBefore.optimizedMonthlyCost).toBeCloseTo(
      2.304,
      6
    );
  });
});
