import type { ProviderId, TaskType } from "./models";

export type QualityRequirement =
  | "MUST_STAY_FRONTIER"
  | "GOOD_ENOUGH"
  | "CHEAPEST_THAT_WORKS";

export interface WorkloadLineInput {
  id: string;
  label: string;
  providerId: ProviderId;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedInputPercent: number;
  batchEligiblePercent: number;
  providerLocked?: boolean;
}

export type InferredWorkloadField =
  | "providerId"
  | "modelId"
  | "monthlyRequests"
  | "avgInputTokens"
  | "avgOutputTokens"
  | "taskType"
  | "qualityRequirement"
  | "repeatedInputPercent"
  | "batchEligiblePercent";

export interface ExtractedWorkloadLine extends WorkloadLineInput {
  inferredFields: InferredWorkloadField[];
  suppliedFields?: InferredWorkloadField[];
  missingFields?: InferredWorkloadField[];
  uncertainFields?: InferredWorkloadField[];
  needsModelReview?: boolean;
  confidenceNote: string;
}

export interface WorkloadValidationErrors {
  label?: string;
  modelId?: string;
  monthlyRequests?: string;
  avgInputTokens?: string;
  avgOutputTokens?: string;
  repeatedInputPercent?: string;
  batchEligiblePercent?: string;
}

export const TASK_TYPE_OPTIONS: readonly {
  value: TaskType;
  label: string;
  description: string;
}[] = [
  {
    value: "chat",
    label: "Chat & Assistant",
    description: "Interactive multi-turn support, copilots, and dialogue.",
  },
  {
    value: "classification_extraction",
    label: "Classification & Extraction",
    description: "Tagging, routing, sentiment, and structured JSON extraction.",
  },
  {
    value: "summarisation",
    label: "Summarisation",
    description: "Grounded meeting, ticket, or document synthesis.",
  },
  {
    value: "code_generation",
    label: "Code Generation",
    description: "Patches, repository edits, tests, and developer tooling.",
  },
  {
    value: "rag_qa",
    label: "RAG / Q&A",
    description: "Retrieval-augmented answers over long document contexts.",
  },
  {
    value: "agentic",
    label: "Agentic / Multi-step",
    description: "Tool-calling workflows, browser tasks, and orchestration.",
  },
];

export const QUALITY_REQUIREMENT_OPTIONS: readonly {
  value: QualityRequirement;
  label: string;
  description: string;
}[] = [
  {
    value: "MUST_STAY_FRONTIER",
    label: "Must stay frontier",
    description:
      "Only frontier-tier models allowed; disables easy-request routing.",
  },
  {
    value: "GOOD_ENOUGH",
    label: "Good enough is fine",
    description:
      "Allows frontier or mid-tier replacements plus easy-request routing.",
  },
  {
    value: "CHEAPEST_THAT_WORKS",
    label: "Cheapest that works",
    description:
      "Evaluates frontier, mid, and small tiers that meet context and output limits.",
  },
];
