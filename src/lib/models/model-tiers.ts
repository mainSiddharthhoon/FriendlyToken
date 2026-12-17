import type {
  ModelDefinition,
  ModelTier,
  TaskTierEvidenceSummary,
  TaskType,
} from "../../types/models";
import { MODEL_REGISTRY } from "./model-registry";

/**
 * Task-specific quality tier metadata backed by independent leaderboards in
 * MODEL_TIERS.md (research as-of 2026-12-17). Models lacking sufficient
 * independent evidence remain undefined in ModelDefinition.taskTiers.
 */
export const TASK_TIER_EVIDENCE_SUMMARIES: Record<
  TaskType,
  TaskTierEvidenceSummary
> = {
  chat: {
    taskType: "chat",
    primaryBenchmarks: [
      "Arena Text Leaderboard (2026-12-15 / 2026-11-22)",
      "compar:IA (2026-11-24)",
    ],
    unassignedModelKeys: [
      "mistral:zai-glm-5-4",
      "mistral:mistral-small-2603",
      "mistral:ministral-8b-2512",
      "mistral:ministral-3b-2512",
      "deepseek:deepseek-v4-pro",
      "together:Qwen/Qwen3.5-9B",
      "groq:qwen/qwen3.8-27b",
      "groq:openai/gpt-oss-120b",
      "groq:openai/gpt-oss-20b",
    ],
  },
  classification_extraction: {
    taskType: "classification_extraction",
    primaryBenchmarks: [
      "IFBench / IFEval",
      "LiveBench 2.0 / v1 Data Analysis & Instruction Following",
      "AA-AnalystAgent",
    ],
    unassignedModelKeys: [
      "mistral:zai-glm-5-4",
      "together:zai-org/GLM-5.3-Flash",
      "mistral:ministral-8b-2512",
      "mistral:ministral-3b-2512",
    ],
  },
  summarisation: {
    taskType: "summarisation",
    primaryBenchmarks: [
      "Vectara Hallucination Leaderboard HHEM-2.3 (2026-11-30)",
      "AA-Omniscience v1.1 Non-Hallucination / Accuracy",
    ],
    unassignedModelKeys: [
      "google:gemini-3.5-flash-lite",
      "mistral:mistral-large-4-0",
      "mistral:zai-glm-5-4",
      "together:moonshotai/Kimi-K3.1-Pro",
      "together:zai-org/GLM-5.3-Flash",
      "together:Qwen/Qwen3.5-9B",
      "groq:qwen/qwen3.8-27b",
      "groq:openai/gpt-oss-120b",
      "groq:openai/gpt-oss-20b",
    ],
  },
  code_generation: {
    taskType: "code_generation",
    primaryBenchmarks: [
      "Terminal-Bench 4.0 / 4.1",
      "FrontierCode-AA 2.0",
      "LiveBench Coding",
      "Arena WebDev",
    ],
    unassignedModelKeys: [
      "mistral:ministral-8b-2512",
      "mistral:ministral-3b-2512",
    ],
  },
  rag_qa: {
    taskType: "rag_qa",
    primaryBenchmarks: [
      "AA-LCR v1.1",
      "Kaggle AA-LCR Clean-77 Audit",
      "SimpleQA Verified",
      "GraphWalks (256K-1M)",
    ],
    unassignedModelKeys: [
      "google:gemini-3.5-flash-lite",
      "mistral:ministral-8b-2512",
      "mistral:ministral-3b-2512",
      "together:zai-org/GLM-5.3-Flash",
      "groq:qwen/qwen3.8-27b",
    ],
  },
  agentic: {
    taskType: "agentic",
    primaryBenchmarks: [
      "Arena Agent Index (2026-12-15)",
      "Zapier AutomationBench 1.5 (pass^5)",
      "AutomationBench-AA",
      "AA-Briefcase v1.1",
    ],
    unassignedModelKeys: ["mistral:ministral-3b-2512"],
  },
};

export function getModelTaskTier(
  model: ModelDefinition,
  taskType: TaskType
): ModelTier | undefined {
  return model.taskTiers[taskType];
}

export function isRoutingEligibleForTask(
  model: ModelDefinition,
  taskType: TaskType
): boolean {
  return (
    model.providerTier === "small" &&
    model.routingEligibleTaskTypes.includes(taskType)
  );
}

export function getModelsWithTaskTier(
  taskType: TaskType
): ModelDefinition[] {
  return MODEL_REGISTRY.filter(
    (model) => model.taskTiers[taskType] !== undefined
  );
}
