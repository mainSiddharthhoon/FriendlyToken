import { getPricingByModelId } from "@/lib/pricing/model-prices";
import type { ModelDefinition, ModelTier, ProviderId } from "@/types/models";
import type { PricingRecord } from "@/types/pricing";
import type { QualityRequirement, WorkloadLineInput } from "@/types/workload";

export type EligibilityRejectionReason =
  | "MODEL_DEPRECATED"
  | "TASK_TYPE_UNSUPPORTED"
  | "QUALITY_REQUIREMENT_NOT_MET"
  | "CONTEXT_WINDOW_EXCEEDED"
  | "MAX_OUTPUT_TOKENS_EXCEEDED"
  | "MAX_OUTPUT_TOKENS_UNVERIFIED"
  | "PRICING_UNAVAILABLE"
  | "PROVIDER_LOCK_RESTRICTED"
  | "ROUTING_DISABLED_BY_QUALITY_REQUIREMENT"
  | "NOT_SMALL_TIER_MODEL"
  | "ROUTING_TASK_UNSUPPORTED"
  | "SAME_MODEL_ROUTING";

export interface EligibilityResult {
  eligible: boolean;
  reasons: EligibilityRejectionReason[];
  taskTier?: ModelTier;
  pricing?: PricingRecord;
}

export interface EligibilityOptions {
  lockedProviderId?: ProviderId;
  pricingLookup?: (
    modelId: string,
    providerId: ProviderId
  ) => PricingRecord | undefined;
  asOfDate?: string;
}

export function doesTaskTierMeetRequirement(
  taskTier: ModelTier,
  requirement: QualityRequirement
): boolean {
  if (requirement === "MUST_STAY_FRONTIER") {
    return taskTier === "frontier";
  }
  if (requirement === "GOOD_ENOUGH") {
    return taskTier === "frontier" || taskTier === "mid";
  }
  return taskTier === "frontier" || taskTier === "mid" || taskTier === "small";
}

function checkCommonLimitsAndPricing(
  model: ModelDefinition,
  workload: WorkloadLineInput,
  options?: EligibilityOptions
): {
  reasons: EligibilityRejectionReason[];
  pricing?: PricingRecord;
} {
  const reasons: EligibilityRejectionReason[] = [];

  if (model.availability === "deprecated") {
    reasons.push("MODEL_DEPRECATED");
  }

  if (
    workload.avgInputTokens + workload.avgOutputTokens > model.contextWindow ||
    (model.maxInputTokens !== null &&
      workload.avgInputTokens > model.maxInputTokens)
  ) {
    reasons.push("CONTEXT_WINDOW_EXCEEDED");
  }

  if (model.maxOutputTokens === null) {
    reasons.push("MAX_OUTPUT_TOKENS_UNVERIFIED");
  } else if (workload.avgOutputTokens > model.maxOutputTokens) {
    reasons.push("MAX_OUTPUT_TOKENS_EXCEEDED");
  }

  const lockedProvider =
    options?.lockedProviderId ??
    (workload.providerLocked ? workload.providerId : undefined);
  if (lockedProvider && model.providerId !== lockedProvider) {
    reasons.push("PROVIDER_LOCK_RESTRICTED");
  }

  const lookup = options?.pricingLookup ?? getPricingByModelId;
  const pricing = lookup(model.id, model.providerId);
  if (!pricing) {
    reasons.push("PRICING_UNAVAILABLE");
  }

  return { reasons, pricing };
}

/**
 * COE v1.2 Section 5.1A: Full-workload replacement / downgrade eligibility.
 * Uses taskTiers[taskType] explicitly; never substitutes providerTier.
 */
export function checkFullWorkloadEligibility(
  model: ModelDefinition,
  workload: WorkloadLineInput,
  options?: EligibilityOptions
): EligibilityResult {
  const reasons: EligibilityRejectionReason[] = [];
  const taskTier = model.taskTiers[workload.taskType];

  if (taskTier === undefined) {
    reasons.push("TASK_TYPE_UNSUPPORTED");
  } else if (!doesTaskTierMeetRequirement(taskTier, workload.qualityRequirement)) {
    reasons.push("QUALITY_REQUIREMENT_NOT_MET");
  }

  const common = checkCommonLimitsAndPricing(model, workload, options);
  reasons.push(...common.reasons);

  return {
    eligible: reasons.length === 0,
    reasons,
    taskTier,
    pricing: common.pricing,
  };
}

/**
 * COE v1.2 Section 5.1B: Routing small-model eligibility.
 * Evaluates providerTier === "small" and routingEligibleTaskTypes rather than
 * full-workload taskTiers, because the small model handles only the easy cohort.
 */
export function checkRoutingEligibility(
  model: ModelDefinition,
  workload: WorkloadLineInput,
  options?: EligibilityOptions
): EligibilityResult {
  const reasons: EligibilityRejectionReason[] = [];

  if (model.availability === "deprecated") {
    reasons.push("MODEL_DEPRECATED");
  }

  if (workload.qualityRequirement === "MUST_STAY_FRONTIER") {
    reasons.push("ROUTING_DISABLED_BY_QUALITY_REQUIREMENT");
  }

  if (model.providerTier !== "small") {
    reasons.push("NOT_SMALL_TIER_MODEL");
  }

  if (!model.routingEligibleTaskTypes.includes(workload.taskType)) {
    reasons.push("ROUTING_TASK_UNSUPPORTED");
  }

  if (
    model.id === workload.modelId &&
    model.providerId === workload.providerId
  ) {
    reasons.push("SAME_MODEL_ROUTING");
  }

  const common = checkCommonLimitsAndPricing(model, workload, options);
  reasons.push(...common.reasons);

  return {
    eligible: reasons.length === 0,
    reasons,
    taskTier: model.taskTiers[workload.taskType],
    pricing: common.pricing,
  };
}
