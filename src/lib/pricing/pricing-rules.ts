import type { ProviderId } from "../../types/models";
import type {
  PricingSourceDiscrepancy,
  ProviderPricingCapabilityRule,
} from "../../types/pricing";

export const METERLINE_ASSUMPTION = {
  discountFactor: 0.8 as const,
  discountPercent: 20 as const,
  isAssignmentAssumption: true as const,
  displayLabel:
    "Modeled Committed-Capacity Estimate (Flat 20% Assumption — COE v1.2)",
  note: "Assignment assumption per COE v1.2; not a guaranteed provider rate-card discount.",
} as const;

export const PROVIDER_PRICING_RULES: Record<
  ProviderId,
  ProviderPricingCapabilityRule
> = {
  openai: {
    providerId: "openai",
    supportsCaching: true,
    cachingNotes:
      "Automatic prefix caching >= 1,024 tokens; default 30m TTL (1.25x write), optional 12h Responses API TTL (2.5x write), $0 storage.",
    supportsBatch: true,
    batchDiscountPercent: 50,
    batchNotes:
      "Batch API cuts Standard rates by 50% (24h window, max 50,000 requests / 200 MB).",
    batchCacheStackingStatus: "VERIFIED",
    stackingNotes:
      "Batch + Caching stacking is VERIFIED (0.5x on cached reads and writes).",
    officialUrls: [
      "https://developers.openai.com/api/docs/pricing",
      "https://developers.openai.com/api/docs/guides/prompt-caching",
      "https://developers.openai.com/api/docs/guides/batch",
    ],
    checkedAt: "2026-12-17",
  },
  anthropic: {
    providerId: "anthropic",
    supportsCaching: true,
    cachingNotes:
      "Opt-in via cache_control (automatic or explicit) >= 512 tokens; 5m TTL (1.25x write) or 1h TTL (2.0x write), $0 storage.",
    supportsBatch: true,
    batchDiscountPercent: 50,
    batchNotes:
      "Batch API cuts Standard rates by 50% (24h window, max 100,000 requests / 256 MB).",
    batchCacheStackingStatus: "VERIFIED",
    stackingNotes:
      "Batch + Caching stacking is VERIFIED (0.5x on cached reads and writes).",
    officialUrls: [
      "https://platform.claude.com/docs/en/about-claude/pricing",
      "https://platform.claude.com/docs/en/build-with-claude/prompt-caching",
      "https://platform.claude.com/docs/en/build-with-claude/batch-processing",
    ],
    checkedAt: "2026-12-17",
  },
  google: {
    providerId: "google",
    supportsCaching: true,
    cachingNotes:
      "Implicit caching on Gemini 4 (>= 4,096 tokens, 95% read discount; 1.25x write starts 2027-01-12) and Gemini 3.8 Flash (>= 4,096 tokens, 90% read discount). Gemini 3.5 Flash-Lite minCacheTokens is unpublished (null). Gemini 3 explicit cache incurs hourly storage fees.",
    supportsBatch: true,
    batchDiscountPercent: 50,
    batchNotes:
      "Batch API runs at 50% off Standard (24h SLO / 48h expiry).",
    batchCacheStackingStatus: "VERIFIED",
    stackingNotes:
      "VERIFIED on live model pricing cards for Gemini 4, 3.8 Flash, and 3.5 Flash-Lite (50% Batch discount applies on top of cached read rates).",
    officialUrls: [
      "https://aistudio.google.com/docs/pricing",
      "https://ai.google.dev/gemini-api/docs/caching",
      "https://ai.google.dev/gemini-api/docs/batch-api",
    ],
    checkedAt: "2026-12-17",
  },
  mistral: {
    providerId: "mistral",
    supportsCaching: true,
    cachingNotes:
      "Explicit prompt_cache_key (64-token blocks, no write surcharge, unpublished TTL) for mistral-large-4-0 and zai-glm-5-4. mistral-small-2603 and ministral-3 omit cached rates ('—') on live pricing and are marked supportsCaching: false.",
    supportsBatch: true,
    batchDiscountPercent: 50,
    batchNotes:
      "Batch API provides 50% off Standard (1h-168h configurable timeout).",
    batchCacheStackingStatus: "MIXED",
    stackingNotes:
      "UNVERIFIED for mistral-large-4-0 and zai-glm-5-4; NOT_APPLICABLE where caching is unsupported.",
    officialUrls: [
      "https://docs.mistral.ai/inference/pricing",
      "https://docs.mistral.ai/inference/conversations/advanced/prompt-caching",
      "https://docs.mistral.ai/inference/batch-processing",
    ],
    checkedAt: "2026-12-17",
  },
  deepseek: {
    providerId: "deepseek",
    supportsCaching: true,
    cachingNotes:
      "Automatic disk-based prefix caching (64-token unit, no write surcharge, $0 storage, best-effort TTL null).",
    supportsBatch: false,
    batchDiscountPercent: null,
    batchNotes:
      "No first-party Batch API is offered; off-peak UTC schedule provides 50% discount instead.",
    batchCacheStackingStatus: "NOT_APPLICABLE",
    stackingNotes: "NOT_APPLICABLE because first-party Batch API does not exist.",
    officialUrls: [
      "https://api-docs.deepseek.com/quick_start/pricing/",
      "https://api-docs.deepseek.com/guides/kv_cache/",
    ],
    checkedAt: "2026-12-17",
  },
  together: {
    providerId: "together",
    supportsCaching: true,
    cachingNotes:
      "Fleet-shared automatic caching on Kimi-K3.1-Pro, DeepSeek-V4.1-Flash-1214, and GLM-5.3-Flash (min tokens and TTL unpublished/null). Unsupported on Qwen3.5-9B.",
    supportsBatch: true,
    batchDiscountPercent: 0,
    batchNotes:
      "Serverless text Batch API provides 0% price discount (runs at real-time rates with separate rate-limit pool).",
    batchCacheStackingStatus: "MIXED",
    stackingNotes:
      "UNVERIFIED for cached models; NOT_APPLICABLE for Qwen/Qwen3.5-9B.",
    officialUrls: [
      "https://docs.together.ai/docs/serverless/models",
      "https://docs.together.ai/docs/inference/batch/overview",
    ],
    checkedAt: "2026-12-17",
  },
  groq: {
    providerId: "groq",
    supportsCaching: true,
    cachingNotes:
      "Automatic prompt caching (50% off, 7,200s idle TTL, per-model min floor unpublished/null) applies to openai/gpt-oss-120b and openai/gpt-oss-20b. Unsupported on qwen/qwen3.8-27b.",
    supportsBatch: true,
    batchDiscountPercent: 50,
    batchNotes:
      "50% Batch API discount applies to gpt-oss-120b and gpt-oss-20b; unsupported on qwen/qwen3.8-27b.",
    batchCacheStackingStatus: "MIXED",
    stackingNotes:
      "Explicitly PROHIBITED for openai/gpt-oss-120b and openai/gpt-oss-20b; NOT_APPLICABLE for qwen/qwen3.8-27b.",
    officialUrls: [
      "https://console.groq.com/docs/models",
      "https://console.groq.com/docs/prompt-caching",
      "https://console.groq.com/docs/batch",
    ],
    checkedAt: "2026-12-17",
  },
};

export const PRICING_SOURCE_DISCREPANCIES: readonly PricingSourceDiscrepancy[] = [
  {
    id: "mistral-small-ministral-caching",
    providerId: "mistral",
    summary:
      "Mistral's general prompt-caching guide states 10% cached input for most models, but live docs.mistral.ai/inference/pricing displays '—' for mistral-small-2603, ministral-8b-2512, and ministral-3b-2512.",
    resolution:
      "Preserved conservatively as supportsCaching: false until Mistral publishes official cached rates.",
    officialUrls: [
      "https://docs.mistral.ai/inference/pricing",
      "https://docs.mistral.ai/inference/conversations/advanced/prompt-caching",
    ],
  },
  {
    id: "mistral-zai-glm-5-4-eur-usd",
    providerId: "mistral",
    summary:
      "Mistral's EUR pricing table lists 0.221€ cached input for zai-glm-5-4 versus $0.14 (10%) on the USD pricing card.",
    resolution:
      "USD pricing ($0.14 cached read) is preserved in the USD pricing catalogue; EUR anomaly is flagged here.",
    officialUrls: ["https://docs.mistral.ai/inference/pricing"],
  },
  {
    id: "google-batch-caching-doc-conflict",
    providerId: "google",
    summary:
      "Google's general Batch API overview states batch cache hits bill at standard caching rates, conflicting with live model pricing tables and the Context Caching guide for Gemini 4 / 3.8 Flash / 3.5 Flash-Lite.",
    resolution:
      "Followed live model-specific pricing tables (VERIFIED 50% Batch discount on cached reads for the 5 active Google models).",
    officialUrls: [
      "https://aistudio.google.com/docs/pricing",
      "https://ai.google.dev/gemini-api/docs/caching",
      "https://ai.google.dev/gemini-api/docs/batch-api",
    ],
  },
  {
    id: "groq-gpt-oss-live-hike-and-rounding",
    providerId: "groq",
    summary:
      "Live 2026-12-17 Groq rates ($0.33/$0.71 for 120B; $0.17/$0.36 for 20B) more than double historical $0.15/$0.60 and $0.075/$0.30 figures; published cached-read prices ($0.17 / $0.09) round up by $0.005 from exact 50% ($0.165 / $0.085).",
    resolution:
      "Preserved live published USD rates verbatim ($0.33/$0.71/$0.17 and $0.17/$0.36/$0.09) and PROHIBITED batch+cache stacking.",
    officialUrls: [
      "https://console.groq.com/docs/models",
      "https://console.groq.com/docs/model/openai/gpt-oss-120b",
      "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    ],
  },
  {
    id: "together-qwen4-max-listing-gap",
    providerId: "together",
    summary:
      "Together AI's November 2026 changelog announced Qwen/Qwen4-Max, but it is absent from the live Serverless Chat Models pricing table.",
    resolution: "Excluded from MODEL_REGISTRY and MODEL_PRICES rather than assumed active.",
    officialUrls: ["https://docs.together.ai/docs/serverless/models"],
  },
  {
    id: "unpublished-null-limits-and-cache-fields",
    providerId: "multiple",
    summary:
      "9 models omit maxOutputTokens; 21 models omit maxInputTokens; 6 cached models omit minCacheTokens; 12 cached models omit ttlSeconds; 5 active conditional rules omit effectiveStartDate.",
    resolution:
      "Preserved all unpublished values as null rather than substituting 0 or inferring from peer models.",
    officialUrls: [],
  },
];

/**
 * Non-active research notes for potential post-v1.2 COE improvements.
 * Do NOT apply automatically inside COE v1.2 calculations.
 */
export const FUTURE_COE_RESEARCH_NOTES = {
  anthropicTokenizerMultiplierVsBaseline: 1.3,
  applyTokenizerMultiplierToMeasuredUsage: false,
  note: "Do not multiply user-supplied provider usage tokens by 1.30; measured Anthropic token counts already reflect Claude 4.7+/5.x tokenization.",
} as const;
