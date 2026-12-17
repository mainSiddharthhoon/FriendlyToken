import type { ProviderId } from "./models";

export type BatchCacheStackingStatus =
  | "VERIFIED"
  | "PROHIBITED"
  | "UNVERIFIED"
  | "NOT_APPLICABLE";

export type CacheMode = "automatic" | "explicit";

export interface CachePricing {
  // Null means unpublished minimum; engine must not assume 0.
  minCacheTokens: number | null;
  readPricePer1M: number;
  writePricePer1M: number;
  // Null means best-effort or unpublished TTL (cache remains supported).
  ttlSeconds: number | null;
  mode: CacheMode;
}

export interface BatchPricing {
  inputPricePer1M: number;
  outputPricePer1M: number;
}

export interface BatchCachePricing {
  readPricePer1M: number;
  writePricePer1M: number;
}

export interface PricingRecord {
  providerId: ProviderId;
  modelId: string;

  // All prices are USD per 1M tokens.
  inputPricePer1M: number;
  outputPricePer1M: number;

  supportsCaching: boolean;
  supportsBatch: boolean;
  // True only when batchCacheStackingStatus === "VERIFIED".
  canStackBatchAndCache: boolean;
  batchCacheStackingStatus: BatchCacheStackingStatus;
  batchDiscountPercent: number | null;
  cacheStoragePricePer1MPerHour: number | null;

  cache: CachePricing | null;
  batch: BatchPricing | null;
  batchCache: BatchCachePricing | null;

  officialPricingUrl: string;
  checkedAt: string;
}

export type ConditionalPricingConditionType =
  | "prompt_length_cliff"
  | "cache_ttl_tier"
  | "regional_processing"
  | "speed_tier"
  | "scheduled_price_change"
  | "async_background_window"
  | "tokenizer_inflation"
  | "scheduled_cache_write_change"
  | "explicit_cache_storage_fee"
  | "time_of_day_schedule";

export type ConditionalPricingStatus =
  | "ACTIVE"
  | "ACTIVE_BETA"
  | "SCHEDULED_FUTURE";

export interface ConditionalPricingRule {
  ruleId: string;
  providerId: ProviderId;
  modelIds: string[];
  conditionType: ConditionalPricingConditionType;
  status: ConditionalPricingStatus;
  thresholdTokens: number | null;
  thresholdMetric: string;
  appliesToEntireRequest: boolean;
  effectiveStartDate: string | null;
  effectiveEndDate: string | null;
  verifiedActiveAt: string;
  affectedPriceFields: string[];
  multipliers?: Record<string, number>;
  activePreTransitionMultipliers?: Record<string, number>;
  storageUsdPer1MPerHour?: Record<string, number>;
  stacksWithBatch: boolean;
  officialUrl: string;
}

export interface PricingCatalogMetadata {
  checkedAt: string;
  timezone: string;
  currency: "USD";
  unit: "per_1m_tokens";
  coeVersionCompatibility: "1.2";
  // Fixed assignment assumption (not a guaranteed provider rate-card discount).
  meterlineDiscountFactor: 0.8;
}

export interface ProviderPricingCapabilityRule {
  providerId: ProviderId;
  supportsCaching: boolean;
  cachingNotes: string;
  supportsBatch: boolean;
  batchDiscountPercent: number | null;
  batchNotes: string;
  batchCacheStackingStatus: BatchCacheStackingStatus | "MIXED";
  stackingNotes: string;
  officialUrls: string[];
  checkedAt: string;
}

export interface PricingSourceDiscrepancy {
  id: string;
  providerId: ProviderId | "multiple";
  summary: string;
  resolution: string;
  officialUrls: string[];
}
