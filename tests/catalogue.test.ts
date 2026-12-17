import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MODEL_REGISTRY,
  PROVIDER_CATALOGUE_GAPS,
  PROVIDER_IDS,
  RESEARCH_AS_OF_DATE,
  getModelById,
  getModelsByProvider,
} from "@/lib/models/model-registry";
import {
  getModelTaskTier,
  getModelsWithTaskTier,
  isRoutingEligibleForTask,
} from "@/lib/models/model-tiers";
import {
  MODEL_PRICES,
  PRICING_CATALOG_METADATA,
  getPricingByModelId,
} from "@/lib/pricing/model-prices";
import {
  CONDITIONAL_PRICING_RULES,
  getConditionalRulesByProvider,
  getConditionalRulesForModel,
} from "@/lib/pricing/conditional-pricing-rules";
import {
  METERLINE_ASSUMPTION,
  PROVIDER_PRICING_RULES,
} from "@/lib/pricing/pricing-rules";

vi.mock("server-only", () => ({}));

describe("FriendlyToken researched model & pricing catalogue", () => {
  it("exposes 27 models across 7 providers with consistent google IDs", () => {
    expect(RESEARCH_AS_OF_DATE).toBe("2026-12-17");
    expect(MODEL_REGISTRY).toHaveLength(27);
    expect(PROVIDER_IDS).toHaveLength(7);
    expect(getModelsByProvider("google")).toHaveLength(5);

    const zai = getModelById("zai-glm-5-4", "mistral");
    expect(zai).toBeDefined();
    expect(zai?.modelCreator).toBe("Z.ai");
    expect(zai?.maxOutputTokens).toBeNull();
  });

  it("preserves provider catalogue gaps without inventing missing tiers", () => {
    const deepseekGap = PROVIDER_CATALOGUE_GAPS.find(
      (g) => g.providerId === "deepseek"
    );
    const groqGap = PROVIDER_CATALOGUE_GAPS.find(
      (g) => g.providerId === "groq"
    );
    expect(deepseekGap?.missingTiers).toEqual(["mid"]);
    expect(groqGap?.missingTiers).toEqual(["flagship"]);
  });

  it("separates task-specific tiers and easy-request routing eligibility", () => {
    const ministral3b = getModelById("ministral-3b-2512", "mistral");
    expect(ministral3b).toBeDefined();
    if (!ministral3b) return;

    expect(getModelTaskTier(ministral3b, "agentic")).toBeUndefined();
    expect(
      isRoutingEligibleForTask(ministral3b, "classification_extraction")
    ).toBe(true);
    expect(isRoutingEligibleForTask(ministral3b, "summarisation")).toBe(false);
    expect(getModelsWithTaskTier("chat").length).toBe(18);
  });

  it("preserves 27 pricing records, stacking statuses, and 20 conditional rules", () => {
    expect(MODEL_PRICES).toHaveLength(27);
    expect(CONDITIONAL_PRICING_RULES).toHaveLength(20);
    expect(PRICING_CATALOG_METADATA.meterlineDiscountFactor).toBe(0.8);
    expect(METERLINE_ASSUMPTION.discountFactor).toBe(0.8);
    expect(Object.keys(PROVIDER_PRICING_RULES)).toHaveLength(7);

    const groq120b = getPricingByModelId("openai/gpt-oss-120b", "groq");
    expect(groq120b?.canStackBatchAndCache).toBe(false);
    expect(groq120b?.batchCacheStackingStatus).toBe("PROHIBITED");
    expect(groq120b?.batchCache).toBeNull();

    const haikuRules = getConditionalRulesForModel(
      "claude-haiku-5-5",
      "anthropic"
    );
    expect(haikuRules.some((r) => r.ruleId === "anthropic-haiku-5-5-100k-cliff")).toBe(
      true
    );
    expect(getConditionalRulesByProvider("openai")).toHaveLength(6);
  });
});

describe("Supabase admin client guard", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("throws a generic error when required server env vars are missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    const { getSupabaseAdmin } = await import("@/lib/db/client");

    expect(() => getSupabaseAdmin()).toThrow(
      "Supabase server environment variables are missing."
    );
  });
});
