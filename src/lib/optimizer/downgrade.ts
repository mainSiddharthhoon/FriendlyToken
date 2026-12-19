import { DEFAULT_CACHE_HIT_RATE } from "@/lib/assumptions/cache-assumptions";
import { MODEL_REGISTRY } from "@/lib/models/model-registry";
import { resolveEffectivePricing } from "@/lib/pricing/apply-conditional-pricing";
import { PROVIDER_DISPLAY_NAMES } from "@/types/configuration";
import type { ModelDefinition, ModelTier } from "@/types/models";
import type { PricingRecord } from "@/types/pricing";
import type { AppliedConditionalRule, ModelAlternative } from "@/types/results";
import type { WorkloadLineInput } from "@/types/workload";
import {
  checkFullWorkloadEligibility,
  type EligibilityOptions,
} from "./eligibility";
import {
  COST_EPSILON,
  evaluateModelScenarios,
  type ModelScenarioEvaluation,
} from "./scenarios";

export interface DowngradeCandidate {
  model: ModelDefinition;
  pricing: PricingRecord;
  taskTier: ModelTier;
  evaluation: ModelScenarioEvaluation;
  appliedConditionalRules: AppliedConditionalRule[];
}

export interface DowngradeResult {
  bestDowngrade: DowngradeCandidate | null;
  alternatives: ModelAlternative[];
  rejectedReasons: string[];
}

function describeCandidateTradeOff(
  candidate: DowngradeCandidate,
  workload: WorkloadLineInput
): string {
  const parts: string[] = [];

  if (candidate.model.providerId === workload.providerId) {
    parts.push("Same-provider migration");
  } else {
    const providerLabel =
      PROVIDER_DISPLAY_NAMES[candidate.model.providerId] ??
      candidate.model.providerId;
    parts.push(`Cross-provider switch to ${providerLabel}`);
  }

  parts.push(
    `${candidate.taskTier}-tier quality for ${workload.taskType.replace("_", " ")}`
  );

  if (candidate.appliedConditionalRules.length > 0) {
    parts.push(candidate.appliedConditionalRules[0].description.replace(/\.$/, ""));
  } else if (
    !candidate.pricing.canStackBatchAndCache &&
    workload.batchEligiblePercent > 0 &&
    workload.repeatedInputPercent > 0
  ) {
    parts.push(
      `batch+cache stacking ${candidate.pricing.batchCacheStackingStatus}`
    );
  } else if (candidate.evaluation.skippedReasons.length > 0) {
    parts.push(candidate.evaluation.skippedReasons[0]);
  }

  return `${parts.join("; ")}.`;
}

function toModelAlternative(
  candidate: DowngradeCandidate,
  workload: WorkloadLineInput
): ModelAlternative {
  return {
    modelId: candidate.model.id,
    displayName: candidate.model.displayName,
    providerId: candidate.model.providerId,
    estimatedMonthlyCost: candidate.evaluation.best.monthlyCost,
    configurationLabel: candidate.evaluation.best.configurationLabel,
    taskTier: candidate.taskTier,
    inputPricePer1M: candidate.pricing.inputPricePer1M,
    outputPricePer1M: candidate.pricing.outputPricePer1M,
    mainTradeOff: describeCandidateTradeOff(candidate, workload),
  };
}

/**
 * COE v1.2 Section 7.1 — Evaluates all eligible single-model candidates
 * using their cheapest valid caching/batch configurations and ranks top 3 alternatives.
 */
export function evaluateDowngrade(
  workload: WorkloadLineInput,
  currentBestCost: number,
  options?: EligibilityOptions & {
    models?: readonly ModelDefinition[];
    cacheHitRate?: number;
  }
): DowngradeResult {
  const models = options?.models ?? MODEL_REGISTRY;
  const cacheHitRate = options?.cacheHitRate ?? DEFAULT_CACHE_HIT_RATE;
  const eligibleCandidates: DowngradeCandidate[] = [];
  const rejectedReasonSet = new Set<string>();

  for (const model of models) {
    const eligibility = checkFullWorkloadEligibility(model, workload, options);
    if (!eligibility.eligible || !eligibility.pricing || !eligibility.taskTier) {
      for (const reason of eligibility.reasons) {
        rejectedReasonSet.add(`${model.id}:${reason}`);
      }
      continue;
    }

    const resolved = resolveEffectivePricing(
      eligibility.pricing,
      workload.avgInputTokens,
      options?.asOfDate
    );

    const evaluation = evaluateModelScenarios(
      model,
      resolved.effectivePricing,
      workload.monthlyRequests,
      workload.avgInputTokens,
      workload.avgOutputTokens,
      workload.repeatedInputPercent,
      workload.batchEligiblePercent,
      cacheHitRate
    );

    eligibleCandidates.push({
      model,
      pricing: resolved.effectivePricing,
      taskTier: eligibility.taskTier,
      evaluation,
      appliedConditionalRules: resolved.appliedRules,
    });
  }

  // Deterministic ranking by lowest effective monthly cost C_best(model)
  const ranked = [...eligibleCandidates].sort((a, b) => {
    const diff =
      a.evaluation.best.monthlyCost - b.evaluation.best.monthlyCost;
    if (Math.abs(diff) > COST_EPSILON) {
      return diff;
    }
    if (a.evaluation.best.changeCount !== b.evaluation.best.changeCount) {
      return a.evaluation.best.changeCount - b.evaluation.best.changeCount;
    }
    const aSameProvider = a.model.providerId === workload.providerId ? 0 : 1;
    const bSameProvider = b.model.providerId === workload.providerId ? 0 : 1;
    if (aSameProvider !== bSameProvider) {
      return aSameProvider - bSameProvider;
    }
    return a.model.id.localeCompare(b.model.id);
  });

  // Strict downgrade candidates: exclude current model and require cost < currentBestCost
  const cheaperReplacements = ranked.filter(
    (c) =>
      !(
        c.model.id === workload.modelId &&
        c.model.providerId === workload.providerId
      ) && c.evaluation.best.monthlyCost < currentBestCost - COST_EPSILON
  );

  const bestDowngrade = cheaperReplacements[0] ?? null;

  // Build Top 3 Alternatives per Section 7.1:
  // Ensure at least one cheaper same-provider option when available,
  // supplemented by cheapest eligible cross-provider alternatives.
  // Never pad with ineligible models.
  const selectedAlternatives: DowngradeCandidate[] = [];
  const sameProviderCheaper = ranked.find(
    (c) =>
      c.model.providerId === workload.providerId &&
      !(
        c.model.id === workload.modelId &&
        c.model.providerId === workload.providerId
      ) &&
      c.evaluation.best.monthlyCost < currentBestCost - COST_EPSILON
  );

  for (const candidate of ranked) {
    if (selectedAlternatives.length >= 3) break;
    selectedAlternatives.push(candidate);
  }

  if (
    sameProviderCheaper &&
    !selectedAlternatives.some(
      (c) =>
        c.model.id === sameProviderCheaper.model.id &&
        c.model.providerId === sameProviderCheaper.model.providerId
    )
  ) {
    if (selectedAlternatives.length >= 3) {
      selectedAlternatives[2] = sameProviderCheaper;
    } else {
      selectedAlternatives.push(sameProviderCheaper);
    }
  }

  return {
    bestDowngrade,
    alternatives: selectedAlternatives.map((c) =>
      toModelAlternative(c, workload)
    ),
    rejectedReasons: Array.from(rejectedReasonSet),
  };
}
