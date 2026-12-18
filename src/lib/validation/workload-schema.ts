import { getModelById } from "@/lib/models/model-registry";
import { INPUT_LIMITS, sanitizePlainText } from "@/lib/security/input-limits";
import { getPricingByModelId } from "@/lib/pricing/model-prices";
import type { ProviderId, TaskType } from "@/types/models";
import type {
  QualityRequirement,
  WorkloadLineInput,
  WorkloadValidationErrors,
} from "@/types/workload";

export const VALID_PROVIDER_IDS: readonly ProviderId[] = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "together",
  "groq",
] as const;

export const VALID_TASK_TYPES: readonly TaskType[] = [
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
] as const;

export const VALID_QUALITY_REQUIREMENTS: readonly QualityRequirement[] = [
  "MUST_STAY_FRONTIER",
  "GOOD_ENOUGH",
  "CHEAPEST_THAT_WORKS",
] as const;

export interface SingleWorkloadValidationResult {
  valid: boolean;
  workload?: WorkloadLineInput;
  errors: WorkloadValidationErrors;
  summaryError?: string;
}

export interface PortfolioWorkloadValidationResult {
  ok: boolean;
  workloads: WorkloadLineInput[];
  fieldErrors: Record<number, WorkloadValidationErrors>;
  error?: string;
}

function isFiniteInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && Number.isFinite(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function isValidProviderId(value: unknown): value is ProviderId {
  return (
    typeof value === "string" &&
    (VALID_PROVIDER_IDS as readonly string[]).includes(value)
  );
}

export function isValidTaskType(value: unknown): value is TaskType {
  return (
    typeof value === "string" &&
    (VALID_TASK_TYPES as readonly string[]).includes(value)
  );
}

export function isValidQualityRequirement(
  value: unknown
): value is QualityRequirement {
  return (
    typeof value === "string" &&
    (VALID_QUALITY_REQUIREMENTS as readonly string[]).includes(value)
  );
}

export function validateSingleWorkloadLine(
  raw: unknown,
  index = 0
): SingleWorkloadValidationResult {
  const errors: WorkloadValidationErrors = {};

  if (!raw || typeof raw !== "object") {
    return {
      valid: false,
      errors,
      summaryError: `Workload #${index + 1} must be an object.`,
    };
  }

  const candidate = raw as Record<string, unknown>;

  const rawId = sanitizePlainText(candidate.id, 80) || `workload-${index + 1}`;
  const label = sanitizePlainText(
    candidate.label,
    INPUT_LIMITS.MAX_LABEL_LENGTH
  );
  if (label.length < INPUT_LIMITS.MIN_LABEL_LENGTH) {
    errors.label = "Enter a short workload name.";
  }

  if (!isValidProviderId(candidate.providerId)) {
    errors.modelId = "Select a valid provider.";
  }

  if (typeof candidate.modelId !== "string" || candidate.modelId.trim().length === 0) {
    errors.modelId = "Select a valid model from the catalogue.";
  }

  const resolvedModel =
    isValidProviderId(candidate.providerId) && typeof candidate.modelId === "string"
      ? getModelById(candidate.modelId.trim(), candidate.providerId)
      : undefined;

  if (!errors.modelId && !resolvedModel) {
    errors.modelId =
      "Selected model does not belong to the chosen provider or is missing from the catalogue.";
  }

  if (
    resolvedModel &&
    !getPricingByModelId(resolvedModel.id, resolvedModel.providerId)
  ) {
    errors.modelId = "Verified pricing is not available for the selected model.";
  }

  if (!isValidTaskType(candidate.taskType)) {
    errors.modelId = errors.modelId ?? "Select a supported task type.";
  }

  if (!isValidQualityRequirement(candidate.qualityRequirement)) {
    errors.modelId = errors.modelId ?? "Select a valid quality requirement.";
  }

  if (!isFiniteInteger(candidate.monthlyRequests)) {
    errors.monthlyRequests = "Monthly requests must be a whole number.";
  } else if (
    candidate.monthlyRequests < INPUT_LIMITS.MIN_MONTHLY_REQUESTS ||
    candidate.monthlyRequests > INPUT_LIMITS.MAX_MONTHLY_REQUESTS
  ) {
    errors.monthlyRequests = `Monthly requests must be between ${INPUT_LIMITS.MIN_MONTHLY_REQUESTS.toLocaleString("en-US")} and ${INPUT_LIMITS.MAX_MONTHLY_REQUESTS.toLocaleString("en-US")}.`;
  }

  if (!isFiniteInteger(candidate.avgInputTokens)) {
    errors.avgInputTokens = "Average input tokens must be a whole number.";
  } else if (
    candidate.avgInputTokens < INPUT_LIMITS.MIN_INPUT_TOKENS ||
    candidate.avgInputTokens > INPUT_LIMITS.MAX_INPUT_TOKENS
  ) {
    errors.avgInputTokens = `Average input tokens must be between ${INPUT_LIMITS.MIN_INPUT_TOKENS} and ${INPUT_LIMITS.MAX_INPUT_TOKENS.toLocaleString("en-US")}.`;
  } else if (
    resolvedModel?.maxInputTokens !== null &&
    resolvedModel?.maxInputTokens !== undefined &&
    candidate.avgInputTokens > resolvedModel.maxInputTokens
  ) {
    errors.avgInputTokens = `${resolvedModel.displayName} supports at most ${resolvedModel.maxInputTokens.toLocaleString("en-US")} input tokens.`;
  } else if (
    resolvedModel &&
    candidate.avgInputTokens > resolvedModel.contextWindow
  ) {
    errors.avgInputTokens = `Exceeds ${resolvedModel.displayName} context window (${resolvedModel.contextWindow.toLocaleString("en-US")} tokens).`;
  }

  if (!isFiniteInteger(candidate.avgOutputTokens)) {
    errors.avgOutputTokens = "Average output tokens must be a whole number.";
  } else if (
    candidate.avgOutputTokens < INPUT_LIMITS.MIN_OUTPUT_TOKENS ||
    candidate.avgOutputTokens > INPUT_LIMITS.MAX_OUTPUT_TOKENS
  ) {
    errors.avgOutputTokens = `Average output tokens must be between ${INPUT_LIMITS.MIN_OUTPUT_TOKENS} and ${INPUT_LIMITS.MAX_OUTPUT_TOKENS.toLocaleString("en-US")}.`;
  } else if (
    resolvedModel?.maxOutputTokens !== null &&
    resolvedModel?.maxOutputTokens !== undefined &&
    candidate.avgOutputTokens > resolvedModel.maxOutputTokens
  ) {
    errors.avgOutputTokens = `${resolvedModel.displayName} supports at most ${resolvedModel.maxOutputTokens.toLocaleString("en-US")} output tokens.`;
  }

  if (
    !errors.avgInputTokens &&
    !errors.avgOutputTokens &&
    resolvedModel &&
    isFiniteInteger(candidate.avgInputTokens) &&
    isFiniteInteger(candidate.avgOutputTokens) &&
    candidate.avgInputTokens + candidate.avgOutputTokens >
      resolvedModel.contextWindow
  ) {
    errors.avgOutputTokens = `Combined input and output tokens (${(
      candidate.avgInputTokens + candidate.avgOutputTokens
    ).toLocaleString("en-US")}) exceed ${resolvedModel.displayName} context window (${resolvedModel.contextWindow.toLocaleString("en-US")}).`;
  }

  if (!isFiniteNumber(candidate.repeatedInputPercent)) {
    errors.repeatedInputPercent = "Repeated input percentage must be a number.";
  } else if (
    candidate.repeatedInputPercent < INPUT_LIMITS.MIN_PERCENT ||
    candidate.repeatedInputPercent > INPUT_LIMITS.MAX_PERCENT
  ) {
    errors.repeatedInputPercent = "Repeated input percentage must be between 0% and 100%.";
  }

  if (!isFiniteNumber(candidate.batchEligiblePercent)) {
    errors.batchEligiblePercent = "Batch-eligible percentage must be a number.";
  } else if (
    candidate.batchEligiblePercent < INPUT_LIMITS.MIN_PERCENT ||
    candidate.batchEligiblePercent > INPUT_LIMITS.MAX_PERCENT
  ) {
    errors.batchEligiblePercent = "Batch-eligible percentage must be between 0% and 100%.";
  }

  const hasErrors = Object.keys(errors).length > 0;
  if (hasErrors || !resolvedModel) {
    const firstMessage =
      errors.label ??
      errors.modelId ??
      errors.monthlyRequests ??
      errors.avgInputTokens ??
      errors.avgOutputTokens ??
      errors.repeatedInputPercent ??
      errors.batchEligiblePercent ??
      `Workload #${index + 1} is invalid.`;
    return {
      valid: false,
      errors,
      summaryError: firstMessage,
    };
  }

  return {
    valid: true,
    errors: {},
    workload: {
      id: rawId,
      label,
      providerId: resolvedModel.providerId,
      modelId: resolvedModel.id,
      monthlyRequests: candidate.monthlyRequests as number,
      avgInputTokens: candidate.avgInputTokens as number,
      avgOutputTokens: candidate.avgOutputTokens as number,
      taskType: candidate.taskType as TaskType,
      qualityRequirement: candidate.qualityRequirement as QualityRequirement,
      repeatedInputPercent: candidate.repeatedInputPercent as number,
      batchEligiblePercent: candidate.batchEligiblePercent as number,
      providerLocked: candidate.providerLocked === true,
    },
  };
}

export function validateWorkloadLines(
  rawWorkloads: unknown
): PortfolioWorkloadValidationResult {
  if (!Array.isArray(rawWorkloads)) {
    return {
      ok: false,
      workloads: [],
      fieldErrors: {},
      error: "Request must include a non-empty 'workloads' array.",
    };
  }

  if (rawWorkloads.length < INPUT_LIMITS.MIN_WORKLOAD_LINES) {
    return {
      ok: false,
      workloads: [],
      fieldErrors: {},
      error: "Add at least one workload line to run an optimisation analysis.",
    };
  }

  if (rawWorkloads.length > INPUT_LIMITS.MAX_WORKLOAD_LINES) {
    return {
      ok: false,
      workloads: [],
      fieldErrors: {},
      error: `At most ${INPUT_LIMITS.MAX_WORKLOAD_LINES} workload lines can be analysed in a single request.`,
    };
  }

  const validWorkloads: WorkloadLineInput[] = [];
  const fieldErrors: Record<number, WorkloadValidationErrors> = {};
  let firstError: string | undefined;

  for (let i = 0; i < rawWorkloads.length; i += 1) {
    const result = validateSingleWorkloadLine(rawWorkloads[i], i);
    if (!result.valid || !result.workload) {
      fieldErrors[i] = result.errors;
      if (!firstError) {
        firstError = `Workload #${i + 1}: ${result.summaryError ?? "Invalid input."}`;
      }
    } else {
      validWorkloads.push(result.workload);
    }
  }

  if (firstError || validWorkloads.length !== rawWorkloads.length) {
    return {
      ok: false,
      workloads: [],
      fieldErrors,
      error: firstError ?? "One or more workloads failed validation.",
    };
  }

  return {
    ok: true,
    workloads: validWorkloads,
    fieldErrors: {},
  };
}
