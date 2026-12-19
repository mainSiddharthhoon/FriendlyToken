import type { ModelTier, ProviderId, TaskType } from "./models";
import type { OptimizationScenario, PrimaryStrategy } from "./configuration";
import type { WorkloadLineInput } from "./workload";

export interface ModelGroupOptimization {
  modelId: string;
  modelDisplayName: string;
  providerId: ProviderId;
  requestShare: number;
  monthlyRequests: number;
  monthlyCost: number;
  cachingEnabled: boolean;
  batchEnabled: boolean;
  selectedScenario: OptimizationScenario;
}

export interface ModelAlternative {
  modelId: string;
  displayName: string;
  providerId: ProviderId;
  estimatedMonthlyCost: number;
  configurationLabel: string;
  taskTier: ModelTier;
  inputPricePer1M: number;
  outputPricePer1M: number;
  mainTradeOff: string;
}

export interface WaterfallBreakdown {
  downgradeSavings: number;
  routingSavings: number;
  cachingSavings: number;
  batchSavings: number;
  meterlineSavings: number;
}

export interface AppliedConditionalRule {
  ruleId: string;
  modelId: string;
  description: string;
  officialUrl: string;
  thresholdTokens: number | null;
  effectiveStartDate: string | null;
  affectedMultipliers: Record<string, number>;
}

export interface WorkloadOptimizationResult {
  workloadId: string;
  label: string;
  taskType: TaskType;
  currentProviderId: ProviderId;
  currentModelId: string;
  currentModelDisplayName: string;

  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  meterlineMonthlyCost: number;

  monthlySavingsBeforeMeterline: number;
  meterlineAdditionalSavings: number;
  totalMonthlySavings: number;
  annualSavings: number;

  selectedPrimaryStrategy: PrimaryStrategy;
  selectedModelIds: string[];
  recommendedSummary: string;
  explanation: string;

  modelGroups: ModelGroupOptimization[];
  waterfall: WaterfallBreakdown;
  alternatives: ModelAlternative[];

  assumptions: string[];
  skippedReasons: string[];
  rejectedScenarios: string[];
  appliedConditionalRules?: AppliedConditionalRule[];
}

export interface PortfolioOptimizationResult {
  isDemoFixture: boolean;
  fixtureId?: string;
  fixtureTitle?: string;
  engineVersion: string;
  pricingCatalogCheckedAt: string;

  portfolioCurrentCost: number;
  portfolioOptimizedCost: number;
  portfolioMeterlineCost: number;

  portfolioPreMeterlineSavings: number;
  portfolioTotalSavingsWithMeterline: number;
  annualSavingsWithMeterline: number;

  showAlreadyEfficientBanner: boolean;
  showMeterlineCta: boolean;

  portfolioWaterfall: WaterfallBreakdown;
  workloadResults: WorkloadOptimizationResult[];
}

/**
 * Public shareable report representation.
 * Email addresses and company names are intentionally excluded by type.
 */
export interface PublicReportData {
  publicId: string;
  createdAt: string;
  isDemoFixture: boolean;
  title: string;
  summaryNote: string;
  workloads: WorkloadLineInput[];
  results: PortfolioOptimizationResult;
}
