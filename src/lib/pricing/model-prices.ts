import type { ProviderId } from "../../types/models";
import type {
  PricingCatalogMetadata,
  PricingRecord,
} from "../../types/pricing";

export const PRICING_CATALOG_METADATA: PricingCatalogMetadata = {
  "checkedAt": "2026-12-17",
  "timezone": "Asia/Kolkata",
  "currency": "USD",
  "unit": "per_1m_tokens",
  "coeVersionCompatibility": "1.2",
  "meterlineDiscountFactor": 0.8
};

export const MODEL_PRICES: readonly PricingRecord[] = [
  {
    "providerId": "openai",
    "modelId": "gpt-6.3-astra",
    "inputPricePer1M": 8,
    "outputPricePer1M": 40,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 1024,
      "readPricePer1M": 0.4,
      "writePricePer1M": 10,
      "ttlSeconds": 1800,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 4,
      "outputPricePer1M": 20
    },
    "batchCache": {
      "readPricePer1M": 0.2,
      "writePricePer1M": 5
    },
    "officialPricingUrl": "https://developers.openai.com/api/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "openai",
    "modelId": "gpt-6.2-sol",
    "inputPricePer1M": 2,
    "outputPricePer1M": 10,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 1024,
      "readPricePer1M": 0.1,
      "writePricePer1M": 2.5,
      "ttlSeconds": 1800,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 1,
      "outputPricePer1M": 5
    },
    "batchCache": {
      "readPricePer1M": 0.05,
      "writePricePer1M": 1.25
    },
    "officialPricingUrl": "https://developers.openai.com/api/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "openai",
    "modelId": "gpt-6.1-terra",
    "inputPricePer1M": 1,
    "outputPricePer1M": 5,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 1024,
      "readPricePer1M": 0.05,
      "writePricePer1M": 1.25,
      "ttlSeconds": 1800,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 0.5,
      "outputPricePer1M": 2.5
    },
    "batchCache": {
      "readPricePer1M": 0.025,
      "writePricePer1M": 0.625
    },
    "officialPricingUrl": "https://developers.openai.com/api/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "openai",
    "modelId": "gpt-6-luna",
    "inputPricePer1M": 0.1,
    "outputPricePer1M": 0.5,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 1024,
      "readPricePer1M": 0.01,
      "writePricePer1M": 0.125,
      "ttlSeconds": 1800,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 0.05,
      "outputPricePer1M": 0.25
    },
    "batchCache": {
      "readPricePer1M": 0.005,
      "writePricePer1M": 0.0625
    },
    "officialPricingUrl": "https://developers.openai.com/api/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "anthropic",
    "modelId": "claude-fable-5-2",
    "inputPricePer1M": 8,
    "outputPricePer1M": 40,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 512,
      "readPricePer1M": 0.2,
      "writePricePer1M": 10,
      "ttlSeconds": 300,
      "mode": "explicit"
    },
    "batch": {
      "inputPricePer1M": 4,
      "outputPricePer1M": 20
    },
    "batchCache": {
      "readPricePer1M": 0.1,
      "writePricePer1M": 5
    },
    "officialPricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "anthropic",
    "modelId": "claude-opus-5-5",
    "inputPricePer1M": 4,
    "outputPricePer1M": 20,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 512,
      "readPricePer1M": 0.2,
      "writePricePer1M": 5,
      "ttlSeconds": 300,
      "mode": "explicit"
    },
    "batch": {
      "inputPricePer1M": 2,
      "outputPricePer1M": 10
    },
    "batchCache": {
      "readPricePer1M": 0.1,
      "writePricePer1M": 2.5
    },
    "officialPricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "anthropic",
    "modelId": "claude-sonnet-5-5",
    "inputPricePer1M": 2,
    "outputPricePer1M": 10,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 512,
      "readPricePer1M": 0.1,
      "writePricePer1M": 2.5,
      "ttlSeconds": 300,
      "mode": "explicit"
    },
    "batch": {
      "inputPricePer1M": 1,
      "outputPricePer1M": 5
    },
    "batchCache": {
      "readPricePer1M": 0.05,
      "writePricePer1M": 1.25
    },
    "officialPricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "anthropic",
    "modelId": "claude-haiku-5-5",
    "inputPricePer1M": 0.1,
    "outputPricePer1M": 0.5,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 512,
      "readPricePer1M": 0.01,
      "writePricePer1M": 0.125,
      "ttlSeconds": 300,
      "mode": "explicit"
    },
    "batch": {
      "inputPricePer1M": 0.05,
      "outputPricePer1M": 0.25
    },
    "batchCache": {
      "readPricePer1M": 0.005,
      "writePricePer1M": 0.0625
    },
    "officialPricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "google",
    "modelId": "gemini-4-carbon",
    "inputPricePer1M": 4,
    "outputPricePer1M": 20,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 4096,
      "readPricePer1M": 0.2,
      "writePricePer1M": 4,
      "ttlSeconds": null,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 2,
      "outputPricePer1M": 10
    },
    "batchCache": {
      "readPricePer1M": 0.1,
      "writePricePer1M": 2
    },
    "officialPricingUrl": "https://aistudio.google.com/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "google",
    "modelId": "gemini-4-neon",
    "inputPricePer1M": 3,
    "outputPricePer1M": 15,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 4096,
      "readPricePer1M": 0.15,
      "writePricePer1M": 3,
      "ttlSeconds": null,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 1.5,
      "outputPricePer1M": 7.5
    },
    "batchCache": {
      "readPricePer1M": 0.075,
      "writePricePer1M": 1.5
    },
    "officialPricingUrl": "https://aistudio.google.com/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "google",
    "modelId": "gemini-4-hydrogen",
    "inputPricePer1M": 1.5,
    "outputPricePer1M": 7.5,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 4096,
      "readPricePer1M": 0.075,
      "writePricePer1M": 1.5,
      "ttlSeconds": null,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 0.75,
      "outputPricePer1M": 3.75
    },
    "batchCache": {
      "readPricePer1M": 0.0375,
      "writePricePer1M": 0.75
    },
    "officialPricingUrl": "https://aistudio.google.com/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "google",
    "modelId": "gemini-3.8-flash",
    "inputPricePer1M": 0.75,
    "outputPricePer1M": 3.75,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 4096,
      "readPricePer1M": 0.075,
      "writePricePer1M": 0.75,
      "ttlSeconds": null,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 0.375,
      "outputPricePer1M": 1.875
    },
    "batchCache": {
      "readPricePer1M": 0.0375,
      "writePricePer1M": 0.375
    },
    "officialPricingUrl": "https://aistudio.google.com/docs/models/gemini-3.8-flash",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "google",
    "modelId": "gemini-3.5-flash-lite",
    "inputPricePer1M": 0.3,
    "outputPricePer1M": 2.5,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": true,
    "batchCacheStackingStatus": "VERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": null,
      "readPricePer1M": 0.03,
      "writePricePer1M": 0.3,
      "ttlSeconds": null,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 0.15,
      "outputPricePer1M": 1.25
    },
    "batchCache": {
      "readPricePer1M": 0.015,
      "writePricePer1M": 0.15
    },
    "officialPricingUrl": "https://aistudio.google.com/docs/models/gemini-3.5-flash-lite",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "mistral",
    "modelId": "mistral-large-4-0",
    "inputPricePer1M": 0.7,
    "outputPricePer1M": 2.1,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "UNVERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 64,
      "readPricePer1M": 0.07,
      "writePricePer1M": 0.7,
      "ttlSeconds": null,
      "mode": "explicit"
    },
    "batch": {
      "inputPricePer1M": 0.35,
      "outputPricePer1M": 1.05
    },
    "batchCache": null,
    "officialPricingUrl": "https://docs.mistral.ai/inference/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "mistral",
    "modelId": "zai-glm-5-4",
    "inputPricePer1M": 1.4,
    "outputPricePer1M": 4.4,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "UNVERIFIED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 64,
      "readPricePer1M": 0.14,
      "writePricePer1M": 1.4,
      "ttlSeconds": null,
      "mode": "explicit"
    },
    "batch": {
      "inputPricePer1M": 0.7,
      "outputPricePer1M": 2.2
    },
    "batchCache": null,
    "officialPricingUrl": "https://docs.mistral.ai/inference/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "mistral",
    "modelId": "mistral-small-2603",
    "inputPricePer1M": 0.15,
    "outputPricePer1M": 0.6,
    "supportsCaching": false,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "NOT_APPLICABLE",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": null,
    "cache": null,
    "batch": {
      "inputPricePer1M": 0.075,
      "outputPricePer1M": 0.3
    },
    "batchCache": null,
    "officialPricingUrl": "https://docs.mistral.ai/inference/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "mistral",
    "modelId": "ministral-8b-2512",
    "inputPricePer1M": 0.15,
    "outputPricePer1M": 0.15,
    "supportsCaching": false,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "NOT_APPLICABLE",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": null,
    "cache": null,
    "batch": {
      "inputPricePer1M": 0.075,
      "outputPricePer1M": 0.075
    },
    "batchCache": null,
    "officialPricingUrl": "https://docs.mistral.ai/inference/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "mistral",
    "modelId": "ministral-3b-2512",
    "inputPricePer1M": 0.1,
    "outputPricePer1M": 0.1,
    "supportsCaching": false,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "NOT_APPLICABLE",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": null,
    "cache": null,
    "batch": {
      "inputPricePer1M": 0.05,
      "outputPricePer1M": 0.05
    },
    "batchCache": null,
    "officialPricingUrl": "https://docs.mistral.ai/inference/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "deepseek",
    "modelId": "deepseek-v4-pro",
    "inputPricePer1M": 1.32,
    "outputPricePer1M": 3.96,
    "supportsCaching": true,
    "supportsBatch": false,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "NOT_APPLICABLE",
    "batchDiscountPercent": null,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 64,
      "readPricePer1M": 0.044,
      "writePricePer1M": 1.32,
      "ttlSeconds": null,
      "mode": "automatic"
    },
    "batch": null,
    "batchCache": null,
    "officialPricingUrl": "https://api-docs.deepseek.com/quick_start/pricing/",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "deepseek",
    "modelId": "deepseek-flash",
    "inputPricePer1M": 0.3,
    "outputPricePer1M": 1.2,
    "supportsCaching": true,
    "supportsBatch": false,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "NOT_APPLICABLE",
    "batchDiscountPercent": null,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": 64,
      "readPricePer1M": 0.006,
      "writePricePer1M": 0.3,
      "ttlSeconds": null,
      "mode": "automatic"
    },
    "batch": null,
    "batchCache": null,
    "officialPricingUrl": "https://api-docs.deepseek.com/quick_start/pricing/",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "together",
    "modelId": "moonshotai/Kimi-K3.1-Pro",
    "inputPricePer1M": 2,
    "outputPricePer1M": 10,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "UNVERIFIED",
    "batchDiscountPercent": 0,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": null,
      "readPricePer1M": 0.2,
      "writePricePer1M": 2,
      "ttlSeconds": null,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 2,
      "outputPricePer1M": 10
    },
    "batchCache": null,
    "officialPricingUrl": "https://docs.together.ai/docs/serverless/models",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "together",
    "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "inputPricePer1M": 0.24,
    "outputPricePer1M": 0.96,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "UNVERIFIED",
    "batchDiscountPercent": 0,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": null,
      "readPricePer1M": 0.0048,
      "writePricePer1M": 0.24,
      "ttlSeconds": null,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 0.24,
      "outputPricePer1M": 0.96
    },
    "batchCache": null,
    "officialPricingUrl": "https://docs.together.ai/docs/serverless/models",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "together",
    "modelId": "zai-org/GLM-5.3-Flash",
    "inputPricePer1M": 0.15,
    "outputPricePer1M": 0.5,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "UNVERIFIED",
    "batchDiscountPercent": 0,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": null,
      "readPricePer1M": 0.03,
      "writePricePer1M": 0.15,
      "ttlSeconds": null,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 0.15,
      "outputPricePer1M": 0.5
    },
    "batchCache": null,
    "officialPricingUrl": "https://docs.together.ai/docs/serverless/models",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "together",
    "modelId": "Qwen/Qwen3.5-9B",
    "inputPricePer1M": 0.17,
    "outputPricePer1M": 0.25,
    "supportsCaching": false,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "NOT_APPLICABLE",
    "batchDiscountPercent": 0,
    "cacheStoragePricePer1MPerHour": null,
    "cache": null,
    "batch": {
      "inputPricePer1M": 0.17,
      "outputPricePer1M": 0.25
    },
    "batchCache": null,
    "officialPricingUrl": "https://docs.together.ai/docs/serverless/models",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "groq",
    "modelId": "qwen/qwen3.8-27b",
    "inputPricePer1M": 0.8,
    "outputPricePer1M": 4,
    "supportsCaching": false,
    "supportsBatch": false,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "NOT_APPLICABLE",
    "batchDiscountPercent": null,
    "cacheStoragePricePer1MPerHour": null,
    "cache": null,
    "batch": null,
    "batchCache": null,
    "officialPricingUrl": "https://console.groq.com/docs/models",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "groq",
    "modelId": "openai/gpt-oss-120b",
    "inputPricePer1M": 0.33,
    "outputPricePer1M": 0.71,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "PROHIBITED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": null,
      "readPricePer1M": 0.17,
      "writePricePer1M": 0.33,
      "ttlSeconds": 7200,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 0.165,
      "outputPricePer1M": 0.355
    },
    "batchCache": null,
    "officialPricingUrl": "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    "checkedAt": "2026-12-17"
  },
  {
    "providerId": "groq",
    "modelId": "openai/gpt-oss-20b",
    "inputPricePer1M": 0.17,
    "outputPricePer1M": 0.36,
    "supportsCaching": true,
    "supportsBatch": true,
    "canStackBatchAndCache": false,
    "batchCacheStackingStatus": "PROHIBITED",
    "batchDiscountPercent": 50,
    "cacheStoragePricePer1MPerHour": 0,
    "cache": {
      "minCacheTokens": null,
      "readPricePer1M": 0.09,
      "writePricePer1M": 0.17,
      "ttlSeconds": 7200,
      "mode": "automatic"
    },
    "batch": {
      "inputPricePer1M": 0.085,
      "outputPricePer1M": 0.18
    },
    "batchCache": null,
    "officialPricingUrl": "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    "checkedAt": "2026-12-17"
  }
];

export function getPricingByModelId(
  modelId: string,
  providerId?: ProviderId
): PricingRecord | undefined {
  return MODEL_PRICES.find(
    (record) =>
      record.modelId === modelId &&
      (providerId === undefined || record.providerId === providerId)
  );
}
