/**
 * Shared input bounds and text sanitisation helpers enforced consistently on
 * both client validation and server API route handlers.
 */
export const INPUT_LIMITS = {
  MIN_DESCRIPTION_LENGTH: 10,
  MAX_DESCRIPTION_LENGTH: 2000,
  MIN_WORKLOAD_LINES: 1,
  MAX_WORKLOAD_LINES: 20,
  MIN_LABEL_LENGTH: 1,
  MAX_LABEL_LENGTH: 120,
  MIN_MONTHLY_REQUESTS: 1,
  MAX_MONTHLY_REQUESTS: 1_000_000_000,
  MIN_INPUT_TOKENS: 1,
  MAX_INPUT_TOKENS: 2_000_000,
  MIN_OUTPUT_TOKENS: 1,
  MAX_OUTPUT_TOKENS: 256_000,
  MIN_PERCENT: 0,
  MAX_PERCENT: 100,
  MAX_CONFIDENCE_NOTE_LENGTH: 400,
  MAX_REQUEST_BODY_BYTES: 64 * 1024,
  MIN_EMAIL_LENGTH: 3,
  MAX_EMAIL_LENGTH: 320,
  MAX_COMPANY_NAME_LENGTH: 120,
  MAX_ROLE_LENGTH: 120,
} as const;

export function sanitizePlainText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") {
    return "";
  }
  const withoutControlChars = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  return withoutControlChars.trim().slice(0, maxLength);
}
