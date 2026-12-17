export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "together"
  | "groq";

export type ProviderTier = "flagship" | "mid" | "small";

export type ModelTier = "frontier" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

export type ModelAvailability = "GA" | "preview" | "deprecated";

export interface ModelDefinition {
  id: string;
  providerId: ProviderId;
  displayName: string;
  modelCreator: string;
  modelFamily: string;

  // Provider catalogue tier; never interchangeable with taskTiers.
  providerTier: ProviderTier;
  availability: ModelAvailability;
  releaseDate: string | null;
  retirementDate: string | null;

  // Task-specific quality tiers; missing tasks remain undefined.
  taskTiers: Partial<Record<TaskType, ModelTier>>;

  // Easy-request routing eligibility (non-empty only on small models with evidence).
  routingEligibleTaskTypes: TaskType[];

  contextWindow: number;
  maxInputTokens: number | null;
  // Null means unpublished limit and must never be treated as unlimited.
  maxOutputTokens: number | null;

  inputModalities: string[];
  outputModalities: string[];

  documentationUrl: string;
  apiDocumentationUrl?: string;
  pricingUrl?: string;
  checkedAt: string;
}

export interface ProviderCatalogueGap {
  providerId: ProviderId;
  presentTiers: ProviderTier[];
  missingTiers: ProviderTier[];
  activeModelCount: number;
  note: string;
}

export type TierConfidence = "High" | "Medium" | "Low-Med";

export interface TaskTierEvidenceSummary {
  taskType: TaskType;
  primaryBenchmarks: string[];
  unassignedModelKeys: string[];
}
