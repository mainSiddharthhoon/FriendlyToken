import { MODEL_REGISTRY } from "@/lib/models/model-registry";
import { INPUT_LIMITS } from "@/lib/security/input-limits";
import { isValidUuid } from "@/lib/utils/formatting";
import { isValidEmailAddress } from "@/lib/validation/lead-schema";

const KNOWN_MODEL_IDS = new Set(MODEL_REGISTRY.map((m) => m.id));

export interface ValidatedPriceAlertInput {
  email: string;
  stackModelIds: string[];
  consent: true;
}

export interface PriceAlertValidationResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  data?: ValidatedPriceAlertInput;
}

export function validatePriceAlertSignup(
  payload: unknown
): PriceAlertValidationResult {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      ok: false,
      error: "Request body must be a JSON object.",
    };
  }

  const record = payload as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const rawEmail = typeof record.email === "string" ? record.email.trim() : "";
  if (!rawEmail) {
    fieldErrors.email = "Enter an email address for price-drop updates.";
  } else if (!isValidEmailAddress(rawEmail)) {
    fieldErrors.email = "Enter a valid email address (for example, alex@company.com).";
  }

  const rawStack = record.stackModelIds;
  const validatedStack: string[] = [];
  if (!Array.isArray(rawStack) || rawStack.length === 0) {
    fieldErrors.stackModelIds = "Include at least one model to follow.";
  } else if (rawStack.length > INPUT_LIMITS.MAX_WORKLOAD_LINES) {
    fieldErrors.stackModelIds = `You can track up to ${INPUT_LIMITS.MAX_WORKLOAD_LINES} models at once.`;
  } else {
    const seen = new Set<string>();
    for (const item of rawStack) {
      if (typeof item !== "string") {
        fieldErrors.stackModelIds = "All tracked model IDs must be strings.";
        break;
      }
      const trimmed = item.trim();
      if (!KNOWN_MODEL_IDS.has(trimmed)) {
        fieldErrors.stackModelIds = `Unknown model ID in stack: ${trimmed}.`;
        break;
      }
      if (!seen.has(trimmed)) {
        seen.add(trimmed);
        validatedStack.push(trimmed);
      }
    }
    if (!fieldErrors.stackModelIds && validatedStack.length === 0) {
      fieldErrors.stackModelIds = "Include at least one valid model to follow.";
    }
  }

  const rawConsent = record.consent ?? record.marketingOptIn;
  if (rawConsent !== true) {
    fieldErrors.consent =
      "Please confirm consent to save your email for future price-drop notifications.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error:
        fieldErrors.email ??
        fieldErrors.consent ??
        fieldErrors.stackModelIds ??
        "Price-alert signup failed validation.",
      fieldErrors,
    };
  }

  validatedStack.sort();

  return {
    ok: true,
    data: {
      email: rawEmail.toLowerCase(),
      stackModelIds: validatedStack,
      consent: true,
    },
  };
}

export function validateUnsubscribeToken(token: unknown): string | null {
  if (typeof token !== "string") return null;
  const trimmed = token.trim();
  return isValidUuid(trimmed) ? trimmed : null;
}
