import type { ProviderId } from "../../types/models";
import type { ConditionalPricingRule } from "../../types/pricing";

export const CONDITIONAL_PRICING_RULES: readonly ConditionalPricingRule[] = [
  {
    "ruleId": "openai-gpt6-long-context-272k",
    "providerId": "openai",
    "modelIds": [
      "gpt-6.3-astra",
      "gpt-6.2-sol",
      "gpt-6.1-terra",
      "gpt-6-luna"
    ],
    "conditionType": "prompt_length_cliff",
    "status": "ACTIVE",
    "thresholdTokens": 272000,
    "thresholdMetric": "total_input_tokens_including_cached",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2026-09-22",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "cacheWrite",
      "output"
    ],
    "multipliers": {
      "input": 2,
      "cachedRead": 2,
      "cacheWrite": 2,
      "output": 1.5
    },
    "stacksWithBatch": true,
    "officialUrl": "https://developers.openai.com/api/docs/pricing"
  },
  {
    "ruleId": "openai-gpt6-cache-write-12h",
    "providerId": "openai",
    "modelIds": [
      "gpt-6.3-astra",
      "gpt-6.2-sol",
      "gpt-6.1-terra",
      "gpt-6-luna"
    ],
    "conditionType": "cache_ttl_tier",
    "status": "ACTIVE",
    "thresholdTokens": 1024,
    "thresholdMetric": "prompt_cache_retention_12h_responses_api",
    "appliesToEntireRequest": false,
    "effectiveStartDate": "2026-09-22",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "cacheWrite"
    ],
    "multipliers": {
      "cacheWrite": 2.5
    },
    "stacksWithBatch": true,
    "officialUrl": "https://developers.openai.com/api/docs/pricing"
  },
  {
    "ruleId": "openai-gpt6-regional-residency",
    "providerId": "openai",
    "modelIds": [
      "gpt-6.3-astra",
      "gpt-6.2-sol",
      "gpt-6.1-terra",
      "gpt-6-luna"
    ],
    "conditionType": "regional_processing",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "data_residency_endpoint_enabled",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2026-03-05",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "cacheWrite",
      "output"
    ],
    "multipliers": {
      "input": 1.1,
      "cachedRead": 1.1,
      "cacheWrite": 1.1,
      "output": 1.1
    },
    "stacksWithBatch": true,
    "officialUrl": "https://developers.openai.com/api/docs/pricing"
  },
  {
    "ruleId": "openai-gpt6-fast-mode",
    "providerId": "openai",
    "modelIds": [
      "gpt-6.3-astra",
      "gpt-6.2-sol",
      "gpt-6.1-terra",
      "gpt-6-luna"
    ],
    "conditionType": "speed_tier",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "service_tier_fast",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2026-07-30",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "cacheWrite",
      "output"
    ],
    "multipliers": {
      "input": 2,
      "cachedRead": 2,
      "cacheWrite": 2,
      "output": 2
    },
    "stacksWithBatch": false,
    "officialUrl": "https://developers.openai.com/api/docs/pricing"
  },
  {
    "ruleId": "openai-gpt62-sol-ultrafast-transition",
    "providerId": "openai",
    "modelIds": [
      "gpt-6.2-sol"
    ],
    "conditionType": "scheduled_price_change",
    "status": "SCHEDULED_FUTURE",
    "thresholdTokens": null,
    "thresholdMetric": "service_tier_ultrafast",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2027-03-01",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "cacheWrite",
      "output"
    ],
    "multipliers": {
      "input": 6,
      "cachedRead": 6,
      "cacheWrite": 6,
      "output": 6
    },
    "activePreTransitionMultipliers": {
      "input": 3,
      "cachedRead": 3,
      "cacheWrite": 3,
      "output": 3
    },
    "stacksWithBatch": false,
    "officialUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol"
  },
  {
    "ruleId": "openai-gpt6-background-2h-8h",
    "providerId": "openai",
    "modelIds": [
      "gpt-6.3-astra",
      "gpt-6.2-sol",
      "gpt-6.1-terra",
      "gpt-6-luna"
    ],
    "conditionType": "async_background_window",
    "status": "ACTIVE_BETA",
    "thresholdTokens": null,
    "thresholdMetric": "responses_api_background_2h_or_8h",
    "appliesToEntireRequest": true,
    "effectiveStartDate": null,
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "output"
    ],
    "multipliers": {
      "window_2h": 0.7,
      "window_8h": 0.6
    },
    "stacksWithBatch": false,
    "officialUrl": "https://developers.openai.com/api/docs/pricing"
  },
  {
    "ruleId": "anthropic-haiku-5-5-100k-cliff",
    "providerId": "anthropic",
    "modelIds": [
      "claude-haiku-5-5"
    ],
    "conditionType": "prompt_length_cliff",
    "status": "ACTIVE",
    "thresholdTokens": 100000,
    "thresholdMetric": "total_input_tokens_including_cached",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2026-10-07",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "cacheWrite5m",
      "cacheWrite1h",
      "output"
    ],
    "multipliers": {
      "input": 5,
      "cachedRead": 5,
      "cacheWrite5m": 5,
      "cacheWrite1h": 5,
      "output": 5
    },
    "stacksWithBatch": true,
    "officialUrl": "https://platform.claude.com/docs/en/about-claude/pricing"
  },
  {
    "ruleId": "anthropic-claude-5-1h-cache-write",
    "providerId": "anthropic",
    "modelIds": [
      "claude-fable-5-2",
      "claude-opus-5-5",
      "claude-sonnet-5-5",
      "claude-haiku-5-5"
    ],
    "conditionType": "cache_ttl_tier",
    "status": "ACTIVE",
    "thresholdTokens": 512,
    "thresholdMetric": "ephemeral_ttl_3600s",
    "appliesToEntireRequest": false,
    "effectiveStartDate": "2026-09-22",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "cacheWrite"
    ],
    "multipliers": {
      "cacheWrite": 2
    },
    "stacksWithBatch": true,
    "officialUrl": "https://platform.claude.com/docs/en/about-claude/pricing"
  },
  {
    "ruleId": "anthropic-claude-5-us-residency",
    "providerId": "anthropic",
    "modelIds": [
      "claude-fable-5-2",
      "claude-opus-5-5",
      "claude-sonnet-5-5",
      "claude-haiku-5-5"
    ],
    "conditionType": "regional_processing",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "inference_geo_us",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2026-02-11",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "cacheWrite",
      "output"
    ],
    "multipliers": {
      "input": 1.1,
      "cachedRead": 1.1,
      "cacheWrite": 1.1,
      "output": 1.1
    },
    "stacksWithBatch": true,
    "officialUrl": "https://platform.claude.com/docs/en/about-claude/pricing"
  },
  {
    "ruleId": "anthropic-claude-5-fast-mode",
    "providerId": "anthropic",
    "modelIds": [
      "claude-fable-5-2",
      "claude-opus-5-5"
    ],
    "conditionType": "speed_tier",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "fast_mode_enabled",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2026-09-22",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "cacheWrite",
      "output"
    ],
    "multipliers": {
      "input": 2,
      "cachedRead": 2,
      "cacheWrite": 2,
      "output": 2
    },
    "stacksWithBatch": false,
    "officialUrl": "https://platform.claude.com/docs/en/about-claude/pricing"
  },
  {
    "ruleId": "anthropic-tokenizer-expansion-4-7-plus",
    "providerId": "anthropic",
    "modelIds": [
      "claude-fable-5-2",
      "claude-opus-5-5",
      "claude-sonnet-5-5",
      "claude-haiku-5-5"
    ],
    "conditionType": "tokenizer_inflation",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "approximate_token_count_vs_pre_4_7",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2026-04-13",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "cacheWrite",
      "output"
    ],
    "multipliers": {
      "tokenCountApprox": 1.3
    },
    "stacksWithBatch": true,
    "officialUrl": "https://platform.claude.com/docs/en/about-claude/pricing"
  },
  {
    "ruleId": "google-gemini-4-scheduled-cache-write-2027-01-12",
    "providerId": "google",
    "modelIds": [
      "gemini-4-carbon",
      "gemini-4-neon",
      "gemini-4-hydrogen"
    ],
    "conditionType": "scheduled_cache_write_change",
    "status": "SCHEDULED_FUTURE",
    "thresholdTokens": 4096,
    "thresholdMetric": "implicit_cache_write_unless_opted_out",
    "appliesToEntireRequest": false,
    "effectiveStartDate": "2027-01-12",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "cacheWrite"
    ],
    "multipliers": {
      "cacheWrite": 1.25
    },
    "stacksWithBatch": false,
    "officialUrl": "https://ai.google.dev/gemini-api/docs/caching"
  },
  {
    "ruleId": "google-gemini-3-8-flash-scheduled-doubling-2027-01-01",
    "providerId": "google",
    "modelIds": [
      "gemini-3.8-flash"
    ],
    "conditionType": "scheduled_price_change",
    "status": "SCHEDULED_FUTURE",
    "thresholdTokens": null,
    "thresholdMetric": "calendar_date_utc",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2027-01-01",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "output",
      "cachedRead",
      "storagePerHour"
    ],
    "multipliers": {
      "input": 2,
      "output": 2,
      "cachedRead": 2,
      "storagePerHour": 2
    },
    "stacksWithBatch": true,
    "officialUrl": "https://aistudio.google.com/docs/models/gemini-3.8-flash"
  },
  {
    "ruleId": "google-gemini-3-explicit-cache-storage",
    "providerId": "google",
    "modelIds": [
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite"
    ],
    "conditionType": "explicit_cache_storage_fee",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "explicit_cached_content_resource_storage_usd_per_1m_per_hour",
    "appliesToEntireRequest": false,
    "effectiveStartDate": null,
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "cacheStoragePer1MPerHour"
    ],
    "storageUsdPer1MPerHour": {
      "gemini-3.8-flash_through_2026_12_31": 0.5,
      "gemini-3.8-flash_from_2027_01_01": 1,
      "gemini-3.5-flash-lite": 1
    },
    "stacksWithBatch": true,
    "officialUrl": "https://aistudio.google.com/docs/models/gemini-3.5-flash-lite"
  },
  {
    "ruleId": "google-gemini-priority-tier",
    "providerId": "google",
    "modelIds": [
      "gemini-4-carbon",
      "gemini-4-neon",
      "gemini-4-hydrogen",
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite"
    ],
    "conditionType": "speed_tier",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "priority_inference_tier",
    "appliesToEntireRequest": true,
    "effectiveStartDate": null,
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "output",
      "cachedRead"
    ],
    "multipliers": {
      "input": 1.8,
      "output": 1.8,
      "cachedRead": 1.8
    },
    "stacksWithBatch": false,
    "officialUrl": "https://aistudio.google.com/docs/pricing"
  },
  {
    "ruleId": "google-vertex-regional-endpoint-uplift",
    "providerId": "google",
    "modelIds": [
      "gemini-4-carbon",
      "gemini-4-neon",
      "gemini-4-hydrogen",
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite"
    ],
    "conditionType": "regional_processing",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "non_global_regional_endpoint_google_cloud",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2026-07-01",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "output",
      "cachedRead"
    ],
    "multipliers": {
      "input": 1.1,
      "output": 1.1,
      "cachedRead": 1.1
    },
    "stacksWithBatch": true,
    "officialUrl": "https://cloud.google.com/model-garden/pricing"
  },
  {
    "ruleId": "mistral-regional-inference-1-1x",
    "providerId": "mistral",
    "modelIds": [
      "mistral-large-4-0",
      "zai-glm-5-4",
      "mistral-small-2603",
      "ministral-8b-2512",
      "ministral-3b-2512"
    ],
    "conditionType": "regional_processing",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "regional_endpoint_eu_or_us",
    "appliesToEntireRequest": true,
    "effectiveStartDate": null,
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "cacheWrite",
      "output"
    ],
    "multipliers": {
      "input": 1.1,
      "cachedRead": 1.1,
      "cacheWrite": 1.1,
      "output": 1.1
    },
    "stacksWithBatch": false,
    "officialUrl": "https://docs.mistral.ai/inference/regional-inference"
  },
  {
    "ruleId": "mistral-priority-tier-1-75x",
    "providerId": "mistral",
    "modelIds": [
      "mistral-large-4-0",
      "zai-glm-5-4",
      "mistral-small-2603",
      "ministral-8b-2512",
      "ministral-3b-2512"
    ],
    "conditionType": "speed_tier",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "service_tier_priority_enterprise",
    "appliesToEntireRequest": true,
    "effectiveStartDate": null,
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "output"
    ],
    "multipliers": {
      "input": 1.75,
      "cachedRead": 1.75,
      "output": 1.75
    },
    "stacksWithBatch": false,
    "officialUrl": "https://docs.mistral.ai/inference/priority-tier"
  },
  {
    "ruleId": "deepseek-off-peak-50-pct-discount",
    "providerId": "deepseek",
    "modelIds": [
      "deepseek-v4-pro",
      "deepseek-flash"
    ],
    "conditionType": "time_of_day_schedule",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "outside_mon_fri_0100_0400_and_0600_1000_utc_plus_cn_holidays",
    "appliesToEntireRequest": true,
    "effectiveStartDate": "2026-08-16T16:00:00Z",
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "output"
    ],
    "multipliers": {
      "input": 0.5,
      "cachedRead": 0.5,
      "output": 0.5
    },
    "stacksWithBatch": false,
    "officialUrl": "https://api-docs.deepseek.com/quick_start/pricing/"
  },
  {
    "ruleId": "together-us-only-geo-1-25x",
    "providerId": "together",
    "modelIds": [
      "moonshotai/Kimi-K3.1-Pro",
      "zai-org/GLM-5.3-Flash"
    ],
    "conditionType": "regional_processing",
    "status": "ACTIVE",
    "thresholdTokens": null,
    "thresholdMetric": "us_api_together_ai_endpoint",
    "appliesToEntireRequest": true,
    "effectiveStartDate": null,
    "effectiveEndDate": null,
    "verifiedActiveAt": "2026-12-17",
    "affectedPriceFields": [
      "input",
      "cachedRead",
      "output"
    ],
    "multipliers": {
      "input": 1.25,
      "cachedRead": 1.25,
      "output": 1.25
    },
    "stacksWithBatch": false,
    "officialUrl": "https://docs.together.ai/docs/serverless/overview"
  }
];

export function getConditionalRulesByProvider(
  providerId: ProviderId
): ConditionalPricingRule[] {
  return CONDITIONAL_PRICING_RULES.filter(
    (rule) => rule.providerId === providerId
  );
}

export function getConditionalRulesForModel(
  modelId: string,
  providerId?: ProviderId
): ConditionalPricingRule[] {
  return CONDITIONAL_PRICING_RULES.filter(
    (rule) =>
      rule.modelIds.includes(modelId) &&
      (providerId === undefined || rule.providerId === providerId)
  );
}
