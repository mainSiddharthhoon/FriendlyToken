import type { TaskType } from "@/types/models";
import type { QualityRequirement } from "@/types/workload";

/**
 * Easy-request traffic shares (q) per task type and quality requirement.
 * Routing sends q * R to an eligible small-tier model and retains (1 - q) * R
 * on the original model. MUST_STAY_FRONTIER strictly disables routing (q = 0).
 */
export const EASY_REQUEST_SHARES: Record<
  Exclude<QualityRequirement, "MUST_STAY_FRONTIER">,
  Record<TaskType, number>
> = {
  GOOD_ENOUGH: {
    chat: 0.5,
    classification_extraction: 0.6,
    summarisation: 0.5,
    code_generation: 0.4,
    rag_qa: 0.4,
    agentic: 0.25,
  },
  CHEAPEST_THAT_WORKS: {
    chat: 0.65,
    classification_extraction: 0.75,
    summarisation: 0.6,
    code_generation: 0.5,
    rag_qa: 0.5,
    agentic: 0.35,
  },
};

export function getEasyRequestShare(
  taskType: TaskType,
  qualityRequirement: QualityRequirement
): number {
  if (qualityRequirement === "MUST_STAY_FRONTIER") {
    return 0;
  }
  return EASY_REQUEST_SHARES[qualityRequirement][taskType];
}

export function getRoutingAssumptionNote(
  taskType: TaskType,
  qualityRequirement: QualityRequirement,
  easyShare: number
): string {
  if (qualityRequirement === "MUST_STAY_FRONTIER" || easyShare <= 0) {
    return "MUST_STAY_FRONTIER keeps easy-request routing disabled per COE v1.2.";
  }
  const easyPct = Math.round(easyShare * 100);
  const complexPct = 100 - easyPct;
  return `Assumed ${easyPct}% easy-request / ${complexPct}% complex-request split for ${taskType} under ${qualityRequirement} using identical average token counts per cohort.`;
}
