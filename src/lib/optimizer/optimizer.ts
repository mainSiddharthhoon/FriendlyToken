import {
  DEFAULT_CACHE_HIT_RATE,
  getCacheHitAssumptionText,
} from "@/lib/assumptions/cache-assumptions";
import {
  getModelById,
  MODEL_REGISTRY,
  RESEARCH_AS_OF_DATE,
} from "@/lib/models/model-registry";
import {
  getPricingByModelId,
  PRICING_CATALOG_METADATA,
} from "@/lib/pricing/model-prices";
import { resolveEffectivePricing } from "@/lib/pricing/apply-conditional-pricing";
import { METERLINE_ASSUMPTION } from "@/lib/pricing/pricing-rules";
import type { PrimaryStrategy } from "@/types/configuration";
import type { ModelDefinition } from "@/types/models";
import type { PricingRecord } from "@/types/pricing";
import type {
  AppliedConditionalRule,
  ModelGroupOptimization,
  PortfolioOptimizationResult,
  WaterfallBreakdown,
  WorkloadOptimizationResult,
} from "@/types/results";

export const ENGINE_VERSION = "1.3.0";
import type { WorkloadLineInput } from "@/types/workload";
import { calculateBaselineCost } from "./baseline";
import { evaluateDowngrade } from "./downgrade";
import type { EligibilityOptions } from "./eligibility";
import { applyMeterlineDiscount } from "./meterline";
import { evaluateRouting } from "./routing";
import {
  COST_EPSILON,
  evaluateModelScenarios,
  type ModelScenarioEvaluation,
} from "./scenarios";

export interface OptimizeWorkloadOptions extends EligibilityOptions {
  models?: readonly ModelDefinition[];
  modelLookup?: (
    modelId: string,
    providerId: WorkloadLineInput["providerId"]
  ) => ModelDefinition | undefined;
  cacheHitRate?: number;
  easyShareOverride?: number;
}

function getGroupWaterfallCosts(evalResult: ModelScenarioEvaluation): {
  c1: number;
  c2: number;
  c3: number;
} {
  const c1 = evalResult.cNone;
  const c3 = evalResult.best.monthlyCost;
  // C2 reflects caching-only cost when caching is actually part of the selected scenario;
  // otherwise caching contributes $0 so waterfall levers never misattribute savings.
  const c2 = evalResult.best.cachingEnabled
    ? (evalResult.cCachingOnly ?? c1)
    : c1;

  return { c1, c2, c3 };
}

function toModelGroupOptimization(
  evalResult: ModelScenarioEvaluation,
  requestShare: number,
  monthlyRequests: number
): ModelGroupOptimization {
  return {
    modelId: evalResult.model.id,
    modelDisplayName: evalResult.model.displayName,
    providerId: evalResult.model.providerId,
    requestShare,
    monthlyRequests,
    monthlyCost: evalResult.best.monthlyCost,
    cachingEnabled: evalResult.best.cachingEnabled,
    batchEnabled: evalResult.best.batchEnabled,
    selectedScenario: evalResult.best.scenario,
  };
}

function summarizeSecondaryLevers(groups: ModelGroupOptimization[]): string {
  const hasCaching = groups.some((g) => g.cachingEnabled);
  const hasBatch = groups.some((g) => g.batchEnabled);
  if (hasCaching && hasBatch) return "Prompt Caching + Batch API";
  if (hasCaching) return "Prompt Caching";
  if (hasBatch) return "Batch API";
  return "";
}

/**
 * COE Version 1.2 deterministic single-workload optimisation entry point.
 * Evaluates Plan A (Original), Plan B (Best Downgrade), and Plan C (Best Routing)
 * independently and selects the lowest valid total monthly cost.
 */
export function optimizeWorkload(
  workload: WorkloadLineInput,
  options?: OptimizeWorkloadOptions
): WorkloadOptimizationResult {
  const cacheHitRate = options?.cacheHitRate ?? DEFAULT_CACHE_HIT_RATE;
  const findModel = options?.modelLookup ?? getModelById;
  const findPricing = options?.pricingLookup ?? getPricingByModelId;

  const currentModel = findModel(workload.modelId, workload.providerId);
  if (!currentModel) {
    throw new Error(
      `Unknown model "${workload.modelId}" for provider "${workload.providerId}".`
    );
  }

  const currentPricing: PricingRecord | undefined = findPricing(
    currentModel.id,
    currentModel.providerId
  );
  if (!currentPricing) {
    throw new Error(
      `Verified pricing unavailable for "${currentModel.providerId}:${currentModel.id}".`
    );
  }

  const resolvedCurrent = resolveEffectivePricing(
    currentPricing,
    workload.avgInputTokens,
    options?.asOfDate
  );
  const effectiveCurrentPricing = resolvedCurrent.effectivePricing;

  const c0 = calculateBaselineCost(
    workload.monthlyRequests,
    workload.avgInputTokens,
    workload.avgOutputTokens,
    effectiveCurrentPricing
  );

  // Plan A — Original model evaluated across valid caching/batch scenarios
  const originalEval = evaluateModelScenarios(
    currentModel,
    effectiveCurrentPricing,
    workload.monthlyRequests,
    workload.avgInputTokens,
    workload.avgOutputTokens,
    workload.repeatedInputPercent,
    workload.batchEligiblePercent,
    cacheHitRate
  );
  const currentBestCost = originalEval.best.monthlyCost;

  // Plan B — Best single-model replacement
  const downgradeResult = evaluateDowngrade(
    workload,
    currentBestCost,
    options
  );

  // Plan C — Best small-model routing plan (independently evaluated)
  const routingResult = evaluateRouting(
    workload,
    currentModel,
    effectiveCurrentPricing,
    currentBestCost,
    options
  );

  // Compare available primary plans strictly on complete monthly cost
  const planOptions: Array<{
    strategy: PrimaryStrategy;
    monthlyCost: number;
    priority: number;
  }> = [
    {
      strategy: "NONE",
      monthlyCost: currentBestCost,
      priority: 0,
    },
  ];

  if (downgradeResult.bestDowngrade) {
    planOptions.push({
      strategy: "DOWNGRADE",
      monthlyCost: downgradeResult.bestDowngrade.evaluation.best.monthlyCost,
      priority: 1,
    });
  }

  if (routingResult.bestRouting) {
    planOptions.push({
      strategy: "ROUTING",
      monthlyCost: routingResult.bestRouting.totalMonthlyCost,
      priority: 2,
    });
  }

  planOptions.sort((a, b) => {
    const diff = a.monthlyCost - b.monthlyCost;
    if (Math.abs(diff) > COST_EPSILON) {
      return diff;
    }
    return a.priority - b.priority;
  });

  const selectedStrategy = planOptions[0].strategy;

  let c1 = 0;
  let c2 = 0;
  let c3 = 0;
  let modelGroups: ModelGroupOptimization[] = [];
  let selectedModelIds: string[] = [];
  let skippedReasons: string[] = [];
  let rejectedScenarios: string[] = [];
  let recommendedSummary = "";
  let explanation = "";
  const assumptions: string[] = [];
  const appliedRulesMap = new Map<string, AppliedConditionalRule>();

  const registerRules = (rules: readonly AppliedConditionalRule[]) => {
    for (const r of rules) {
      appliedRulesMap.set(`${r.modelId}:${r.ruleId}`, r);
    }
  };

  if (selectedStrategy === "DOWNGRADE" && downgradeResult.bestDowngrade) {
    registerRules(downgradeResult.bestDowngrade.appliedConditionalRules);
    const evalPlan = downgradeResult.bestDowngrade.evaluation;
    const wfCosts = getGroupWaterfallCosts(evalPlan);
    c1 = wfCosts.c1;
    c2 = wfCosts.c2;
    c3 = wfCosts.c3;
    modelGroups = [
      toModelGroupOptimization(evalPlan, 1, workload.monthlyRequests),
    ];
    selectedModelIds = [evalPlan.model.id];
    skippedReasons = [...evalPlan.skippedReasons];
    rejectedScenarios = [
      ...evalPlan.rejectedScenarios,
      ...routingResult.rejectedReasons,
    ];

    const secondaryText = summarizeSecondaryLevers(modelGroups);
    recommendedSummary = secondaryText
      ? `Switch to ${evalPlan.model.displayName} + ${secondaryText}`
      : `Switch to ${evalPlan.model.displayName}`;

    const primaryDelta = c0 - c1;
    if (primaryDelta < -COST_EPSILON) {
      explanation = `Switches from ${currentModel.displayName} to ${evalPlan.model.displayName}; although its unoptimised base rate is higher, ${evalPlan.best.configurationLabel.toLowerCase()} yields a lower complete monthly bill.`;
    } else {
      explanation = `Replaces ${currentModel.displayName} with ${evalPlan.model.displayName} (${downgradeResult.bestDowngrade.taskTier}-tier for ${workload.taskType.replace("_", " ")}) using ${evalPlan.best.configurationLabel.toLowerCase()}.`;
    }
  } else if (selectedStrategy === "ROUTING" && routingResult.bestRouting) {
    registerRules(resolvedCurrent.appliedRules);
    registerRules(routingResult.bestRouting.appliedConditionalRules);
    const plan = routingResult.bestRouting;
    const complexWf = getGroupWaterfallCosts(plan.complexEvaluation);
    const easyWf = getGroupWaterfallCosts(plan.easyEvaluation);
    c1 = complexWf.c1 + easyWf.c1;
    c2 = complexWf.c2 + easyWf.c2;
    c3 = complexWf.c3 + easyWf.c3;

    modelGroups = [
      toModelGroupOptimization(
        plan.complexEvaluation,
        1 - plan.easyShare,
        plan.complexRequests
      ),
      toModelGroupOptimization(
        plan.easyEvaluation,
        plan.easyShare,
        plan.easyRequests
      ),
    ];
    selectedModelIds = [
      plan.complexEvaluation.model.id,
      plan.easyEvaluation.model.id,
    ];
    skippedReasons = Array.from(
      new Set([
        ...plan.complexEvaluation.skippedReasons,
        ...plan.easyEvaluation.skippedReasons,
      ])
    );
    rejectedScenarios = Array.from(
      new Set([
        ...plan.complexEvaluation.rejectedScenarios,
        ...plan.easyEvaluation.rejectedScenarios,
      ])
    );

    const easyPct = Math.round(plan.easyShare * 100);
    const complexPct = 100 - easyPct;
    const secondaryText = summarizeSecondaryLevers(modelGroups);
    recommendedSummary = secondaryText
      ? `Route ${easyPct}% easy requests to ${plan.easyEvaluation.model.displayName} + ${secondaryText}`
      : `Route ${easyPct}% easy requests to ${plan.easyEvaluation.model.displayName}`;
    explanation = `Keeps ${complexPct}% complex requests on ${currentModel.displayName} and routes ${easyPct}% easy requests to ${plan.easyEvaluation.model.displayName}, optimising each cohort independently.`;
    assumptions.push(plan.assumptionNote);
  } else {
    registerRules(resolvedCurrent.appliedRules);
    const wfCosts = getGroupWaterfallCosts(originalEval);
    c1 = wfCosts.c1;
    c2 = wfCosts.c2;
    c3 = wfCosts.c3;
    modelGroups = [
      toModelGroupOptimization(originalEval, 1, workload.monthlyRequests),
    ];
    selectedModelIds = [currentModel.id];
    skippedReasons = [...originalEval.skippedReasons];
    rejectedScenarios = [
      ...originalEval.rejectedScenarios,
      ...routingResult.rejectedReasons,
    ];

    const secondaryText = summarizeSecondaryLevers(modelGroups);
    recommendedSummary = secondaryText
      ? `Keep ${currentModel.displayName} + ${secondaryText}`
      : `Keep ${currentModel.displayName} (already optimal)`;
    explanation = secondaryText
      ? `Retains ${currentModel.displayName} and reduces spend via ${originalEval.best.configurationLabel.toLowerCase()}.`
      : `Retains ${currentModel.displayName}; no eligible downgrade or routing configuration lowers monthly spend under current constraints.`;
  }

  const primarySavings = c0 - c1;
  const downgradeSavings =
    selectedStrategy === "DOWNGRADE" ? primarySavings : 0;
  const routingSavings = selectedStrategy === "ROUTING" ? primarySavings : 0;
  const cachingSavings = c1 - c2;
  const batchSavings = c2 - c3;

  const { meterlineMonthlyCost, meterlineSavings } =
    applyMeterlineDiscount(c3);

  const monthlySavingsBeforeMeterline = c0 - c3;
  const totalMonthlySavings = c0 - meterlineMonthlyCost;
  const annualSavings = totalMonthlySavings * 12;

  if (modelGroups.some((g) => g.cachingEnabled)) {
    assumptions.push(getCacheHitAssumptionText(cacheHitRate));
  }
  assumptions.push(METERLINE_ASSUMPTION.displayLabel);

  const appliedConditionalRules = Array.from(appliedRulesMap.values());
  for (const rule of appliedConditionalRules) {
    assumptions.push(rule.description);
  }
  for (const warning of resolvedCurrent.warnings) {
    if (selectedModelIds.includes(currentModel.id)) {
      assumptions.push(warning);
    }
  }

  const waterfall: WaterfallBreakdown = {
    downgradeSavings,
    routingSavings,
    cachingSavings,
    batchSavings,
    meterlineSavings,
  };

  return {
    workloadId: workload.id,
    label: workload.label,
    taskType: workload.taskType,
    currentProviderId: workload.providerId,
    currentModelId: workload.modelId,
    currentModelDisplayName: currentModel.displayName,
    currentMonthlyCost: c0,
    optimizedMonthlyCost: c3,
    meterlineMonthlyCost,
    monthlySavingsBeforeMeterline,
    meterlineAdditionalSavings: meterlineSavings,
    totalMonthlySavings,
    annualSavings,
    selectedPrimaryStrategy: selectedStrategy,
    selectedModelIds,
    recommendedSummary,
    explanation,
    modelGroups,
    waterfall,
    alternatives: downgradeResult.alternatives,
    assumptions: Array.from(new Set(assumptions)),
    skippedReasons: Array.from(new Set(skippedReasons)),
    rejectedScenarios: Array.from(new Set(rejectedScenarios)),
    ...(appliedConditionalRules.length > 0
      ? { appliedConditionalRules }
      : {}),
  };
}

/**
 * Aggregates individually optimised workload lines using full floating-point
 * precision and evaluates portfolio messaging thresholds strictly.
 */
export function optimizePortfolio(
  workloads: readonly WorkloadLineInput[],
  options?: OptimizeWorkloadOptions
): PortfolioOptimizationResult {
  if (workloads.length === 0) {
    throw new Error("At least one workload line is required for optimisation.");
  }

  const workloadResults = workloads.map((w) => optimizeWorkload(w, options));

  let portfolioCurrentCost = 0;
  let portfolioOptimizedCost = 0;
  let portfolioMeterlineCost = 0;

  const portfolioWaterfall: WaterfallBreakdown = {
    downgradeSavings: 0,
    routingSavings: 0,
    cachingSavings: 0,
    batchSavings: 0,
    meterlineSavings: 0,
  };

  for (const res of workloadResults) {
    portfolioCurrentCost += res.currentMonthlyCost;
    portfolioOptimizedCost += res.optimizedMonthlyCost;
    portfolioMeterlineCost += res.meterlineMonthlyCost;

    portfolioWaterfall.downgradeSavings += res.waterfall.downgradeSavings;
    portfolioWaterfall.routingSavings += res.waterfall.routingSavings;
    portfolioWaterfall.cachingSavings += res.waterfall.cachingSavings;
    portfolioWaterfall.batchSavings += res.waterfall.batchSavings;
    portfolioWaterfall.meterlineSavings += res.waterfall.meterlineSavings;
  }

  const portfolioPreMeterlineSavings =
    portfolioCurrentCost - portfolioOptimizedCost;
  const portfolioTotalSavingsWithMeterline =
    portfolioCurrentCost - portfolioMeterlineCost;
  const annualSavingsWithMeterline = portfolioTotalSavingsWithMeterline * 12;

  // Strict boundaries per COE v1.2 Section 10.1:
  // < $50 pre-Meterline savings -> already efficient
  // > $1,000 total savings with Meterline -> Meterline CTA
  const showAlreadyEfficientBanner = portfolioPreMeterlineSavings < 50;
  const showMeterlineCta = portfolioTotalSavingsWithMeterline > 1000;

  return {
    isDemoFixture: false,
    engineVersion: ENGINE_VERSION,
    pricingCatalogCheckedAt:
      PRICING_CATALOG_METADATA.checkedAt ?? RESEARCH_AS_OF_DATE,
    portfolioCurrentCost,
    portfolioOptimizedCost,
    portfolioMeterlineCost,
    portfolioPreMeterlineSavings,
    portfolioTotalSavingsWithMeterline,
    annualSavingsWithMeterline,
    showAlreadyEfficientBanner,
    showMeterlineCta,
    portfolioWaterfall,
    workloadResults,
  };
}

export { MODEL_REGISTRY };
