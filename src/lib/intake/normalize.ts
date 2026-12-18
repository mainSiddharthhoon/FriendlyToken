import { MODEL_REGISTRY, getModelById } from "@/lib/models/model-registry";
import type { ModelDefinition, ProviderId } from "@/types/models";

const VALID_PROVIDER_ALIASES: Record<string, ProviderId> = {
  openai: "openai",
  "open ai": "openai",
  anthropic: "anthropic",
  claude: "anthropic",
  google: "google",
  "google gemini": "google",
  gemini: "google",
  vertex: "google",
  mistral: "mistral",
  "mistral ai": "mistral",
  deepseek: "deepseek",
  together: "together",
  "together ai": "together",
  togetherai: "together",
  groq: "groq",
};

/**
 * Curated alias table mapping common shorthand or family descriptions strictly
 * to active MODEL_REGISTRY IDs. Ambiguous or version-omitted aliases always set
 * needsModelReview = true so the user must verify the matched model.
 */
const CURATED_MODEL_ALIASES: Record<
  string,
  { modelId: string; ambiguous: boolean }
> = {
  "gpt-6 astra": { modelId: "gpt-6.3-astra", ambiguous: true },
  "gpt 6 astra": { modelId: "gpt-6.3-astra", ambiguous: true },
  "gpt-6.3 astra": { modelId: "gpt-6.3-astra", ambiguous: false },
  "gpt 6.3 astra": { modelId: "gpt-6.3-astra", ambiguous: false },
  "gpt-6.2 sol": { modelId: "gpt-6.2-sol", ambiguous: false },
  "gpt 6.2 sol": { modelId: "gpt-6.2-sol", ambiguous: false },
  "gpt-6.1 terra": { modelId: "gpt-6.1-terra", ambiguous: false },
  "gpt 6.1 terra": { modelId: "gpt-6.1-terra", ambiguous: false },
  "gpt-6 luna": { modelId: "gpt-6-luna", ambiguous: false },
  "gpt 6 luna": { modelId: "gpt-6-luna", ambiguous: false },
  "claude fable 5.2": { modelId: "claude-fable-5-2", ambiguous: false },
  "claude fable": { modelId: "claude-fable-5-2", ambiguous: true },
  "claude opus 5.5": { modelId: "claude-opus-5-5", ambiguous: false },
  "opus 5.5": { modelId: "claude-opus-5-5", ambiguous: true },
  "claude sonnet 5.5": { modelId: "claude-sonnet-5-5", ambiguous: false },
  "claude sonnet": { modelId: "claude-sonnet-5-5", ambiguous: true },
  "sonnet 5.5": { modelId: "claude-sonnet-5-5", ambiguous: true },
  "claude haiku 5.5": { modelId: "claude-haiku-5-5", ambiguous: false },
  "claude haiku": { modelId: "claude-haiku-5-5", ambiguous: true },
  "haiku 5.5": { modelId: "claude-haiku-5-5", ambiguous: true },
  "gemini 4 carbon": { modelId: "gemini-4-carbon", ambiguous: false },
  "gemini carbon": { modelId: "gemini-4-carbon", ambiguous: true },
  "gemini 4 neon": { modelId: "gemini-4-neon", ambiguous: false },
  "gemini neon": { modelId: "gemini-4-neon", ambiguous: true },
  "gemini 4 hydrogen": { modelId: "gemini-4-hydrogen", ambiguous: false },
  "gemini hydrogen": { modelId: "gemini-4-hydrogen", ambiguous: true },
  "gemini 3.8 flash": { modelId: "gemini-3.8-flash", ambiguous: false },
  "gemini flash": { modelId: "gemini-3.8-flash", ambiguous: true },
  "gemini 3.5 flash-lite": { modelId: "gemini-3.5-flash-lite", ambiguous: false },
  "gemini 3.5 flash lite": { modelId: "gemini-3.5-flash-lite", ambiguous: false },
  "gemini flash-lite": { modelId: "gemini-3.5-flash-lite", ambiguous: true },
  "mistral large 4": { modelId: "mistral-large-4-0", ambiguous: false },
  "mistral large": { modelId: "mistral-large-4-0", ambiguous: true },
  "glm 5.4": { modelId: "zai-glm-5-4", ambiguous: true },
  "mistral small 4": { modelId: "mistral-small-2603", ambiguous: false },
  "mistral small": { modelId: "mistral-small-2603", ambiguous: true },
  "ministral 8b": { modelId: "ministral-8b-2512", ambiguous: true },
  "ministral 3b": { modelId: "ministral-3b-2512", ambiguous: true },
  "deepseek v4 pro": { modelId: "deepseek-v4-pro", ambiguous: false },
  "deepseek pro": { modelId: "deepseek-v4-pro", ambiguous: true },
  "deepseek v4.1 flash": { modelId: "deepseek-flash", ambiguous: true },
  "deepseek flash": { modelId: "deepseek-flash", ambiguous: true },
  "kimi k3.1 pro": { modelId: "moonshotai/Kimi-K3.1-Pro", ambiguous: true },
  "glm 5.3 flash": { modelId: "zai-org/GLM-5.3-Flash", ambiguous: true },
  "qwen 3.5 9b": { modelId: "Qwen/Qwen3.5-9B", ambiguous: true },
  "qwen 3.8 27b": { modelId: "qwen/qwen3.8-27b", ambiguous: true },
  "gpt oss 120b": { modelId: "openai/gpt-oss-120b", ambiguous: true },
  "gpt oss 20b": { modelId: "openai/gpt-oss-20b", ambiguous: true },
};

function normalizeLookupKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[()]/g, " ")
    .replace(/\s+/g, " ");
}

export function normalizeProviderAlias(raw: unknown): ProviderId | null {
  if (typeof raw !== "string") {
    return null;
  }
  const key = normalizeLookupKey(raw);
  return VALID_PROVIDER_ALIASES[key] ?? null;
}

export interface ModelResolutionResult {
  matched: boolean;
  model: ModelDefinition | null;
  needsModelReview: boolean;
  matchKind: "exact_id" | "exact_display" | "curated_alias" | "unknown";
  reason?: string;
}

/**
 * Resolves a raw model identifier or display string against MODEL_REGISTRY.
 * Never fabricates unknown model IDs.
 */
export function resolveModelReference(
  rawModelInput: unknown,
  expectedProviderId?: ProviderId | null
): ModelResolutionResult {
  if (typeof rawModelInput !== "string" || rawModelInput.trim().length === 0) {
    return {
      matched: false,
      model: null,
      needsModelReview: true,
      matchKind: "unknown",
      reason: "Model identifier is empty or missing.",
    };
  }

  const trimmed = rawModelInput.trim();

  // 1. Exact ID match
  const exact = getModelById(trimmed);
  if (exact) {
    if (expectedProviderId && exact.providerId !== expectedProviderId) {
      return {
        matched: false,
        model: null,
        needsModelReview: true,
        matchKind: "unknown",
        reason: `Model '${trimmed}' belongs to '${exact.providerId}', not '${expectedProviderId}'.`,
      };
    }
    return {
      matched: true,
      model: exact,
      needsModelReview: false,
      matchKind: "exact_id",
    };
  }

  const normalized = normalizeLookupKey(trimmed);

  // 2. Case-insensitive ID or displayName match
  const byDisplayOrCaseId = MODEL_REGISTRY.find((candidate) => {
    const matchesId = candidate.id.toLowerCase() === normalized;
    const matchesDisplay =
      normalizeLookupKey(candidate.displayName) === normalized;
    return matchesId || matchesDisplay;
  });

  if (byDisplayOrCaseId) {
    if (
      expectedProviderId &&
      byDisplayOrCaseId.providerId !== expectedProviderId
    ) {
      return {
        matched: false,
        model: null,
        needsModelReview: true,
        matchKind: "unknown",
        reason: `Model '${trimmed}' resolves to provider '${byDisplayOrCaseId.providerId}', not '${expectedProviderId}'.`,
      };
    }
    return {
      matched: true,
      model: byDisplayOrCaseId,
      needsModelReview: false,
      matchKind: "exact_display",
    };
  }

  // 3. Curated shorthand / family alias match
  const aliasEntry = CURATED_MODEL_ALIASES[normalized];
  if (aliasEntry) {
    const aliasedModel = getModelById(aliasEntry.modelId);
    if (aliasedModel) {
      if (
        expectedProviderId &&
        aliasedModel.providerId !== expectedProviderId
      ) {
        return {
          matched: false,
          model: null,
          needsModelReview: true,
          matchKind: "unknown",
          reason: `Model alias '${trimmed}' resolves to provider '${aliasedModel.providerId}', not '${expectedProviderId}'.`,
        };
      }
      return {
        matched: true,
        model: aliasedModel,
        needsModelReview: aliasEntry.ambiguous,
        matchKind: "curated_alias",
        reason: aliasEntry.ambiguous
          ? `Matched shorthand '${trimmed}' to ${aliasedModel.displayName}; please confirm model version.`
          : undefined,
      };
    }
  }

  return {
    matched: false,
    model: null,
    needsModelReview: true,
    matchKind: "unknown",
    reason: `Unknown model '${trimmed}' not found in the active FriendlyToken catalogue.`,
  };
}
