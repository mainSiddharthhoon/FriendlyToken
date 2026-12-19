import { DEFAULT_CACHE_HIT_RATE } from "@/lib/assumptions/cache-assumptions";
import {
  getEasyRequestShare,
  getRoutingAssumptionNote,
} from "@/lib/assumptions/routing-rules";
import { MODEL_REGISTRY } from "@/lib/models/model-registry";
import { resolveEffectivePricing } from "@/lib/pricing/apply-conditional-pricing";
import type { ModelDefinition } from "@/types/models";
import type { PricingRecord } from "@/types/pricing";
import type { AppliedConditionalRule } from "@/types/results";
import type { WorkloadLineInput } from "@/types/workload";
import {
  checkRoutingEligibility,
  type EligibilityOptions,
} from "./eligibility";
import {
  COST_EPSILON,
  evaluateModelScenarios,
  type ModelScenarioEvaluation,
} from "./scenarios";

export interface RoutingCandidatePlan {
  easyShare: number;
  complexRequests: number;
  easyRequests: number;
  complexEvaluation: ModelScenarioEvaluation;
  easyEvaluation: ModelScenarioEvaluation;
  totalMonthlyCost: number;
  assumptionNote: string;
  appliedConditionalRules: AppliedConditionalRule[];
}

export interface RoutingResult {
  bestRouting: RoutingCandidatePlan | null;
  rejectedReasons: string[];
}

/**
 * COE v1.2 Section 7.2 — Independently evaluates small-model routing for the
 * easy-request subset when qualityRequirement !== "MUST_STAY_FRONTIER".
 */
export function evaluateRouting(
  workload: WorkloadLineInput,
  currentModel: ModelDefinition,
  currentPricing: PricingRecord,
  currentBestCost: number,
  options?: EligibilityOptions & {
    models?: readonly ModelDefinition[];
    cacheHitRate?: number;
    easyShareOverride?: number;
  }
): RoutingResult {
  if (workload.qualityRequirement === "MUST_STAY_FRONTIER") {
    return {
      bestRouting: null,
      rejectedReasons: ["ROUTING_DISABLED_BY_QUALITY_REQUIREMENT"],
    };
  }

  const rawEasyShare =
    options?.easyShareOverride !== undefined
      ? options.easyShareOverride
      : getEasyRequestShare(workload.taskType, workload.qualityRequirement);

  const easyShare = Math.min(1, Math.max(0, rawEasyShare));

  if (easyShare <= 0) {
    return {
      bestRouting: null,
      rejectedReasons: ["ROUTING_SHARE_ZERO"],
    };
  }

  const models = options?.models ?? MODEL_REGISTRY;
  const cacheHitRate = options?.cacheHitRate ?? DEFAULT_CACHE_HIT_RATE;

  const easyRequests = workload.monthlyRequests * easyShare;
  const complexRequests = workload.monthlyRequests - easyRequests;

  const complexEvaluation = evaluateModelScenarios(
    currentModel,
    currentPricing,
    complexRequests,
    workload.avgInputTokens,
    workload.avgOutputTokens,
    workload.repeatedInputPercent,
    workload.batchEligiblePercent,
    cacheHitRate
  );

  const plans: RoutingCandidatePlan[] = [];
  const rejectedReasonSet = new Set<string>();
  const assumptionNote = getRoutingAssumptionNote(
    workload.taskType,
    workload.qualityRequirement,
    easyShare
  );

  for (const candidate of models) {
    const eligibility = checkRoutingEligibility(candidate, workload, options);
    if (!eligibility.eligible || !eligibility.pricing) {
      if (candidate.providerTier === "small") {
        for (const reason of eligibility.reasons) {
          rejectedReasonSet.add(`${candidate.id}:${reason}`);
        }
      }
      continue;
    }

    const resolvedCandidate = resolveEffectivePricing(
      eligibility.pricing,
      workload.avgInputTokens,
      options?.asOfDate
    );

    const easyEvaluation = evaluateModelScenarios(
      candidate,
      resolvedCandidate.effectivePricing,
      easyRequests,
      workload.avgInputTokens,
      workload.avgOutputTokens,
      workload.repeatedInputPercent,
      workload.batchEligiblePercent,
      cacheHitRate
    );

    const totalMonthlyCost =
      complexEvaluation.best.monthlyCost + easyEvaluation.best.monthlyCost;

    if (totalMonthlyCost < currentBestCost - COST_EPSILON) {
      plans.push({
        easyShare,
        complexRequests,
        easyRequests,
        complexEvaluation,
        easyEvaluation,
        totalMonthlyCost,
        assumptionNote,
        appliedConditionalRules: resolvedCandidate.appliedRules,
      });
    }
  }

  plans.sort((a, b) => {
    const diff = a.totalMonthlyCost - b.totalMonthlyCost;
    if (Math.abs(diff) > COST_EPSILON) {
      return diff;
    }
    const aChanges =
      a.complexEvaluation.best.changeCount + a.easyEvaluation.best.changeCount;
    const bChanges =
      b.complexEvaluation.best.changeCount + b.easyEvaluation.best.changeCount;
    if (aChanges !== bChanges) {
      return aChanges - bChanges;
    }
    const aSameProvider =
      a.easyEvaluation.model.providerId === workload.providerId ? 0 : 1;
    const bSameProvider =
      b.easyEvaluation.model.providerId === workload.providerId ? 0 : 1;
    if (aSameProvider !== bSameProvider) {
      return aSameProvider - bSameProvider;
    }
    return a.easyEvaluation.model.id.localeCompare(b.easyEvaluation.model.id);
  });

  return {
    bestRouting: plans[0] ?? null,
    rejectedReasons: Array.from(rejectedReasonSet),
  };
}
