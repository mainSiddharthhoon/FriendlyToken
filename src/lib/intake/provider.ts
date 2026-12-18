import "server-only";

import { buildIntakeUserPrompt, INTAKE_SYSTEM_PROMPT } from "@/lib/intake/prompt";
import { getPricingByModelId } from "@/lib/pricing/model-prices";

const DEFAULT_INTAKE_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_GEMINI_TIMEOUT_MS = 15_000;
const MAX_OUTPUT_TOKENS = 2048;

export type IntakeProviderErrorCode =
  | "MISSING_API_KEY"
  | "TIMEOUT"
  | "RATE_LIMITED"
  | "UPSTREAM_ERROR"
  | "EMPTY_RESPONSE";

export class IntakeProviderError extends Error {
  readonly code: IntakeProviderErrorCode;
  readonly statusCode: number;

  constructor(
    code: IntakeProviderErrorCode,
    message: string,
    statusCode = 502
  ) {
    super(message);
    this.name = "IntakeProviderError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface GeminiIntakeCallResult {
  rawText: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  actualCostUsd: number;
}

export interface GeminiIntakeOptions {
  fetchFn?: typeof fetch;
  timeoutMs?: number;
  apiKey?: string;
  model?: string;
}

export function getConfiguredIntakeModel(override?: string): string {
  return (
    override?.trim() ||
    process.env.LLM_INTAKE_MODEL?.trim() ||
    DEFAULT_INTAKE_MODEL
  );
}

function getIntakeModelRatesPer1M(modelId: string): {
  inputPricePer1M: number;
  outputPricePer1M: number;
} {
  const pricing = getPricingByModelId(modelId, "google");
  if (pricing) {
    return {
      inputPricePer1M: pricing.inputPricePer1M,
      outputPricePer1M: pricing.outputPricePer1M,
    };
  }
  // Safe conservative fallback ceiling if env overrides to another Gemini Flash model
  return {
    inputPricePer1M: 1.0,
    outputPricePer1M: 5.0,
  };
}

/**
 * Reserves a conservative upper-bound USD estimate prior to calling Gemini so
 * settle_llm_budget never exceeds reserved_cost_usd.
 */
export function estimateIntakeReservationCostUsd(
  descriptionLength: number,
  modelId = getConfiguredIntakeModel()
): number {
  const rates = getIntakeModelRatesPer1M(modelId);
  const estimatedInputTokens =
    Math.ceil((INTAKE_SYSTEM_PROMPT.length + descriptionLength) / 3) + 500;
  const maxCost =
    (estimatedInputTokens * rates.inputPricePer1M +
      MAX_OUTPUT_TOKENS * rates.outputPricePer1M) /
    1_000_000;
  return Number(Math.max(0.01, maxCost * 1.25).toFixed(6));
}

export function computeActualIntakeCostUsd(
  inputTokens: number,
  outputTokens: number,
  modelId: string
): number {
  const rates = getIntakeModelRatesPer1M(modelId);
  const raw =
    (Math.max(0, inputTokens) * rates.inputPricePer1M +
      Math.max(0, outputTokens) * rates.outputPricePer1M) /
    1_000_000;
  return Number(Math.max(0, raw).toFixed(6));
}

export async function extractWorkloadsWithGemini(
  description: string,
  options?: GeminiIntakeOptions
): Promise<GeminiIntakeCallResult> {
  const apiKey = (options?.apiKey ?? process.env.GEMINI_API_KEY)?.trim();
  if (!apiKey) {
    throw new IntakeProviderError(
      "MISSING_API_KEY",
      "AI workload extraction is not configured on this server. Configure workloads manually below.",
      503
    );
  }

  const model = getConfiguredIntakeModel(options?.model);
  const fetchFn = options?.fetchFn ?? fetch;
  const timeoutMs = options?.timeoutMs ?? DEFAULT_GEMINI_TIMEOUT_MS;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const requestBody = JSON.stringify({
    systemInstruction: {
      parts: [{ text: INTAKE_SYSTEM_PROMPT }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: buildIntakeUserPrompt(description) }],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      responseMimeType: "application/json",
    },
  });

  let response: Response | undefined;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      response = await fetchFn(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: requestBody,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (err) {
      if (
        err instanceof Error &&
        (err.name === "TimeoutError" || err.name === "AbortError")
      ) {
        throw new IntakeProviderError(
          "TIMEOUT",
          "Gemini intake request timed out. Please configure workloads manually or try again.",
          504
        );
      }
      throw new IntakeProviderError(
        "UPSTREAM_ERROR",
        "Unable to reach Gemini intake service. You can continue using the manual workload builder.",
        502
      );
    }

    if (response.status !== 503 || attempt === 1) {
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 650));
  }

  if (!response) {
    throw new IntakeProviderError(
      "UPSTREAM_ERROR",
      "Unable to reach Gemini intake service. You can continue using the manual workload builder.",
      502
    );
  }

  if (response.status === 429) {
    throw new IntakeProviderError(
      "RATE_LIMITED",
      "Gemini intake rate limit reached. Please wait a moment or enter workloads manually.",
      429
    );
  }

  if (!response.ok) {
    throw new IntakeProviderError(
      "UPSTREAM_ERROR",
      `Gemini intake service returned HTTP ${response.status}. You can continue using the manual workload builder.`,
      502
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new IntakeProviderError(
      "EMPTY_RESPONSE",
      "Gemini returned an unreadable response payload.",
      502
    );
  }

  const root = payload as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
    };
  };

  const rawText =
    root.candidates?.[0]?.content?.parts
      ?.map((part) => (typeof part.text === "string" ? part.text : ""))
      .join("")
      .trim() ?? "";

  if (!rawText) {
    throw new IntakeProviderError(
      "EMPTY_RESPONSE",
      "Gemini returned an empty response. Please refine your prompt or configure workloads manually.",
      502
    );
  }

  const inputTokens = Number(root.usageMetadata?.promptTokenCount ?? 0);
  const outputTokens = Number(root.usageMetadata?.candidatesTokenCount ?? 0);
  const actualCostUsd = computeActualIntakeCostUsd(
    inputTokens,
    outputTokens,
    model
  );

  return {
    rawText,
    model,
    inputTokens,
    outputTokens,
    actualCostUsd,
  };
}
