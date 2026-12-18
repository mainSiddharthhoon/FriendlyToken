import {
  normalizeProviderAlias,
  resolveModelReference,
} from "@/lib/intake/normalize";
import { INPUT_LIMITS, sanitizePlainText } from "@/lib/security/input-limits";
import {
  isValidQualityRequirement,
  isValidTaskType,
  VALID_PROVIDER_IDS,
} from "@/lib/validation/workload-schema";
import type {
  ExtractedWorkloadLine,
  InferredWorkloadField,
} from "@/types/workload";

const VALID_FIELD_NAMES: readonly InferredWorkloadField[] = [
  "providerId",
  "modelId",
  "monthlyRequests",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedInputPercent",
  "batchEligiblePercent",
] as const;

export type IntakeValidationErrorCode =
  | "INVALID_PROMPT"
  | "MALFORMED_JSON"
  | "SCHEMA_VALIDATION_FAILED";

export type IntakePromptValidationResult =
  | { ok: true; description: string }
  | { ok: false; error: string; code: "INVALID_PROMPT" };

export type IntakeExtractionValidationResult =
  | { ok: true; workloads: ExtractedWorkloadLine[]; warnings: string[] }
  | {
      ok: false;
      error: string;
      code: "MALFORMED_JSON" | "SCHEMA_VALIDATION_FAILED";
    };

export function validateIntakePromptBody(
  body: unknown
): IntakePromptValidationResult {
  if (!body || typeof body !== "object") {
    return {
      ok: false,
      code: "INVALID_PROMPT",
      error: "Request body must be a JSON object with a 'description' field.",
    };
  }

  const rawDescription = (body as Record<string, unknown>).description;
  if (typeof rawDescription !== "string") {
    return {
      ok: false,
      code: "INVALID_PROMPT",
      error: "Workload description must be plain text.",
    };
  }

  const cleaned = sanitizePlainText(
    rawDescription,
    INPUT_LIMITS.MAX_DESCRIPTION_LENGTH + 1
  );

  if (cleaned.length < INPUT_LIMITS.MIN_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      code: "INVALID_PROMPT",
      error: `Describe your AI workload in at least ${INPUT_LIMITS.MIN_DESCRIPTION_LENGTH} characters (including approximate request volume or model usage).`,
    };
  }

  if (rawDescription.trim().length > INPUT_LIMITS.MAX_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      code: "INVALID_PROMPT",
      error: `Workload description exceeds the ${INPUT_LIMITS.MAX_DESCRIPTION_LENGTH}-character limit.`,
    };
  }

  return {
    ok: true,
    description: cleaned,
  };
}

function stripJsonCodeFences(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```$/i);
  return fencedMatch ? fencedMatch[1].trim() : trimmed;
}

function filterFieldNameList(value: unknown): InferredWorkloadField[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const unique = new Set<InferredWorkloadField>();
  for (const item of value) {
    if (
      typeof item === "string" &&
      (VALID_FIELD_NAMES as readonly string[]).includes(item)
    ) {
      unique.add(item as InferredWorkloadField);
    }
  }
  return [...unique];
}

function requireValidInteger(
  value: unknown,
  fieldName: string,
  min: number,
  max: number
): { ok: true; value: number } | { ok: false; error: string } {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return { ok: false, error: `'${fieldName}' must be a valid finite number.` };
  }
  if (value < min || value > max) {
    return {
      ok: false,
      error: `'${fieldName}' (${value}) is outside valid bounds [${min}, ${max}].`,
    };
  }
  const rounded = Math.round(value);
  if (Math.abs(value - rounded) > 1e-6) {
    return { ok: false, error: `'${fieldName}' must be a whole integer.` };
  }
  return { ok: true, value: rounded };
}

function requireValidPercent(
  value: unknown,
  fieldName: string
): { ok: true; value: number } | { ok: false; error: string } {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return { ok: false, error: `'${fieldName}' must be a numeric percentage.` };
  }
  if (value < INPUT_LIMITS.MIN_PERCENT || value > INPUT_LIMITS.MAX_PERCENT) {
    return {
      ok: false,
      error: `'${fieldName}' (${value}) must be between 0 and 100.`,
    };
  }
  return { ok: true, value: Math.round(value) };
}

/**
 * Parses and strictly validates structured JSON produced by the LLM intake step.
 * Rejects malformed JSON, unknown providers/models, negative or out-of-range
 * metrics, invalid enums, and missing required fields.
 */
export function validateIntakeExtractionResponse(
  rawTextOrObject: unknown
): IntakeExtractionValidationResult {
  let parsed: unknown = rawTextOrObject;

  if (typeof rawTextOrObject === "string") {
    const cleaned = stripJsonCodeFences(rawTextOrObject);
    if (!cleaned) {
      return {
        ok: false,
        code: "MALFORMED_JSON",
        error: "Gemini returned an empty response instead of structured JSON.",
      };
    }
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return {
        ok: false,
        code: "MALFORMED_JSON",
        error: "Gemini returned malformed JSON that could not be parsed.",
      };
    }
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      code: "SCHEMA_VALIDATION_FAILED",
      error: "Extraction output must be a JSON object.",
    };
  }

  const root = parsed as Record<string, unknown>;
  if (!Array.isArray(root.workloads) || root.workloads.length === 0) {
    return {
      ok: false,
      code: "SCHEMA_VALIDATION_FAILED",
      error: "Extraction output must contain at least one workload entry.",
    };
  }

  if (root.workloads.length > INPUT_LIMITS.MAX_WORKLOAD_LINES) {
    return {
      ok: false,
      code: "SCHEMA_VALIDATION_FAILED",
      error: `Extraction returned too many workloads (max ${INPUT_LIMITS.MAX_WORKLOAD_LINES}).`,
    };
  }

  const validatedWorkloads: ExtractedWorkloadLine[] = [];
  const warnings: string[] = [];

  for (let i = 0; i < root.workloads.length; i += 1) {
    const rawItem = root.workloads[i];
    if (!rawItem || typeof rawItem !== "object" || Array.isArray(rawItem)) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1} in extraction output must be an object.`,
      };
    }

    const item = rawItem as Record<string, unknown>;

    // Required fields presence check
    const requiredKeys = [
      "label",
      "providerId",
      "modelId",
      "monthlyRequests",
      "avgInputTokens",
      "avgOutputTokens",
      "taskType",
      "qualityRequirement",
      "repeatedInputPercent",
      "batchEligiblePercent",
    ];
    for (const key of requiredKeys) {
      if (item[key] === undefined || item[key] === null) {
        return {
          ok: false,
          code: "SCHEMA_VALIDATION_FAILED",
          error: `Workload #${i + 1} is missing required field '${key}'.`,
        };
      }
    }

    const label = sanitizePlainText(item.label, INPUT_LIMITS.MAX_LABEL_LENGTH);
    if (label.length === 0) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1} has an empty 'label'.`,
      };
    }

    const rawProvider = item.providerId;
    const providerId =
      typeof rawProvider === "string" &&
      (VALID_PROVIDER_IDS as readonly string[]).includes(rawProvider)
        ? (rawProvider as (typeof VALID_PROVIDER_IDS)[number])
        : normalizeProviderAlias(rawProvider);

    if (!providerId) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1} specified unknown provider '${String(rawProvider)}'.`,
      };
    }

    const modelResolution = resolveModelReference(item.modelId, providerId);
    if (!modelResolution.matched || !modelResolution.model) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error:
          modelResolution.reason ??
          `Workload #${i + 1} specified unknown model '${String(item.modelId)}'.`,
      };
    }
    const resolvedModel = modelResolution.model;

    if (!isValidTaskType(item.taskType)) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1} has invalid taskType '${String(item.taskType)}'.`,
      };
    }

    if (!isValidQualityRequirement(item.qualityRequirement)) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1} has invalid qualityRequirement '${String(item.qualityRequirement)}'.`,
      };
    }

    const monthlyRequests = requireValidInteger(
      item.monthlyRequests,
      "monthlyRequests",
      INPUT_LIMITS.MIN_MONTHLY_REQUESTS,
      INPUT_LIMITS.MAX_MONTHLY_REQUESTS
    );
    if (!monthlyRequests.ok) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1}: ${monthlyRequests.error}`,
      };
    }

    const maxAllowedInput = Math.min(
      resolvedModel.maxInputTokens ?? resolvedModel.contextWindow,
      resolvedModel.contextWindow
    );
    const avgInputTokens = requireValidInteger(
      item.avgInputTokens,
      "avgInputTokens",
      INPUT_LIMITS.MIN_INPUT_TOKENS,
      maxAllowedInput
    );
    if (!avgInputTokens.ok) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1}: ${avgInputTokens.error}`,
      };
    }

    const maxAllowedOutput = Math.min(
      resolvedModel.maxOutputTokens ?? INPUT_LIMITS.MAX_OUTPUT_TOKENS,
      resolvedModel.contextWindow - avgInputTokens.value
    );
    if (maxAllowedOutput < INPUT_LIMITS.MIN_OUTPUT_TOKENS) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1}: input tokens leave no capacity within ${resolvedModel.displayName}'s context window.`,
      };
    }

    const avgOutputTokens = requireValidInteger(
      item.avgOutputTokens,
      "avgOutputTokens",
      INPUT_LIMITS.MIN_OUTPUT_TOKENS,
      maxAllowedOutput
    );
    if (!avgOutputTokens.ok) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1}: ${avgOutputTokens.error}`,
      };
    }

    const repeatedInputPercent = requireValidPercent(
      item.repeatedInputPercent,
      "repeatedInputPercent"
    );
    if (!repeatedInputPercent.ok) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1}: ${repeatedInputPercent.error}`,
      };
    }

    const batchEligiblePercent = requireValidPercent(
      item.batchEligiblePercent,
      "batchEligiblePercent"
    );
    if (!batchEligiblePercent.ok) {
      return {
        ok: false,
        code: "SCHEMA_VALIDATION_FAILED",
        error: `Workload #${i + 1}: ${batchEligiblePercent.error}`,
      };
    }

    const inferredFields = filterFieldNameList(item.inferredFields) ?? [];
    const suppliedFields = filterFieldNameList(item.suppliedFields) ?? undefined;
    const missingFields = filterFieldNameList(item.missingFields) ?? undefined;
    const uncertainSet = new Set<InferredWorkloadField>(
      filterFieldNameList(item.uncertainFields) ?? []
    );

    if (modelResolution.needsModelReview) {
      uncertainSet.add("modelId");
    }

    const needsModelReview =
      item.needsModelReview === true ||
      modelResolution.needsModelReview ||
      uncertainSet.has("modelId");

    if (modelResolution.reason) {
      warnings.push(`Workload #${i + 1}: ${modelResolution.reason}`);
    }

    const confidenceNote =
      sanitizePlainText(
        item.confidenceNote,
        INPUT_LIMITS.MAX_CONFIDENCE_NOTE_LENGTH
      ) ||
      "Review extracted fields before running deterministic cost calculations.";

    validatedWorkloads.push({
      id: `intake-${i + 1}`,
      label,
      providerId: resolvedModel.providerId,
      modelId: resolvedModel.id,
      monthlyRequests: monthlyRequests.value,
      avgInputTokens: avgInputTokens.value,
      avgOutputTokens: avgOutputTokens.value,
      taskType: item.taskType,
      qualityRequirement: item.qualityRequirement,
      repeatedInputPercent: repeatedInputPercent.value,
      batchEligiblePercent: batchEligiblePercent.value,
      providerLocked: item.providerLocked === true,
      inferredFields,
      suppliedFields,
      missingFields,
      uncertainFields: uncertainSet.size > 0 ? [...uncertainSet] : undefined,
      needsModelReview,
      confidenceNote,
    });
  }

  return {
    ok: true,
    workloads: validatedWorkloads,
    warnings,
  };
}
