import { INPUT_LIMITS, sanitizePlainText } from "@/lib/security/input-limits";
import { isValidUuid } from "@/lib/utils/formatting";
import {
  MONTHLY_SPEND_BAND_OPTIONS,
  type MonthlySpendBand,
} from "@/types/configuration";

export { isValidUuid };

const EMAIL_FORMAT_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const ALLOWED_SPEND_BANDS = new Set<string>(
  MONTHLY_SPEND_BAND_OPTIONS.map((item) => item.value)
);

export interface ValidatedLeadSubmission {
  reportId?: string;
  publicId?: string;
  email: string;
  companyName: string | null;
  role: string | null;
  monthlySpendBand: MonthlySpendBand | null;
  marketingOptIn: boolean;
}

export interface LeadValidationResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  data?: ValidatedLeadSubmission;
}

export function isValidEmailAddress(rawEmail: string): boolean {
  const trimmed = rawEmail.trim();
  if (
    trimmed.length < INPUT_LIMITS.MIN_EMAIL_LENGTH ||
    trimmed.length > INPUT_LIMITS.MAX_EMAIL_LENGTH
  ) {
    return false;
  }

  if (/[\r\n\0\s]/.test(trimmed)) {
    return false;
  }

  if (!EMAIL_FORMAT_REGEX.test(trimmed)) {
    return false;
  }

  const parts = trimmed.split("@");
  if (parts.length !== 2) {
    return false;
  }

  const [localPart, domainPart] = parts;
  if (!localPart || !domainPart) {
    return false;
  }
  if (localPart.length > 64 || domainPart.length > 253) {
    return false;
  }
  if (
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..") ||
    domainPart.includes("..")
  ) {
    return false;
  }

  const tld = domainPart.split(".").pop() ?? "";
  if (tld.length < 2) {
    return false;
  }

  return true;
}

export function validateLeadSubmission(payload: unknown): LeadValidationResult {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      ok: false,
      error: "Request body must be a JSON object.",
    };
  }

  const record = payload as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const rawReportId =
    typeof record.reportId === "string" ? record.reportId.trim() : "";
  const rawPublicId =
    typeof record.publicId === "string" ? record.publicId.trim() : "";

  if (!rawReportId && !rawPublicId) {
    fieldErrors.reportId = "A saved report reference is required.";
  } else {
    if (rawReportId && !isValidUuid(rawReportId)) {
      fieldErrors.reportId = "Invalid reportId format.";
    }
    if (rawPublicId && !isValidUuid(rawPublicId)) {
      fieldErrors.publicId = "Invalid publicId format.";
    }
  }

  const rawEmail = typeof record.email === "string" ? record.email.trim() : "";
  if (!rawEmail) {
    fieldErrors.email = "Enter an email address to send your report.";
  } else if (!isValidEmailAddress(rawEmail)) {
    fieldErrors.email = "Enter a valid email address (for example, alex@company.com).";
  }

  let companyName: string | null = null;
  if (record.companyName !== undefined && record.companyName !== null) {
    if (typeof record.companyName !== "string") {
      fieldErrors.companyName = "Company name must be plain text.";
    } else {
      const trimmed = record.companyName.trim();
      if (trimmed.length > INPUT_LIMITS.MAX_COMPANY_NAME_LENGTH) {
        fieldErrors.companyName = `Company name cannot exceed ${INPUT_LIMITS.MAX_COMPANY_NAME_LENGTH} characters.`;
      } else {
        const clean = sanitizePlainText(
          trimmed,
          INPUT_LIMITS.MAX_COMPANY_NAME_LENGTH
        );
        companyName = clean.length > 0 ? clean : null;
      }
    }
  }

  let role: string | null = null;
  if (record.role !== undefined && record.role !== null) {
    if (typeof record.role !== "string") {
      fieldErrors.role = "Role must be plain text.";
    } else {
      const trimmed = record.role.trim();
      if (trimmed.length > INPUT_LIMITS.MAX_ROLE_LENGTH) {
        fieldErrors.role = `Role cannot exceed ${INPUT_LIMITS.MAX_ROLE_LENGTH} characters.`;
      } else {
        const clean = sanitizePlainText(trimmed, INPUT_LIMITS.MAX_ROLE_LENGTH);
        role = clean.length > 0 ? clean : null;
      }
    }
  }

  let monthlySpendBand: MonthlySpendBand | null = null;
  if (
    record.monthlySpendBand !== undefined &&
    record.monthlySpendBand !== null &&
    record.monthlySpendBand !== ""
  ) {
    if (
      typeof record.monthlySpendBand !== "string" ||
      !ALLOWED_SPEND_BANDS.has(record.monthlySpendBand)
    ) {
      fieldErrors.monthlySpendBand = "Select a valid monthly LLM spend range.";
    } else {
      monthlySpendBand = record.monthlySpendBand as MonthlySpendBand;
    }
  }

  let marketingOptIn = false;
  if (record.marketingOptIn !== undefined && record.marketingOptIn !== null) {
    if (typeof record.marketingOptIn !== "boolean") {
      fieldErrors.marketingOptIn = "Marketing consent must be a boolean value.";
    } else {
      marketingOptIn = record.marketingOptIn;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error:
        fieldErrors.email ??
        fieldErrors.reportId ??
        Object.values(fieldErrors)[0] ??
        "Lead details failed validation.",
      fieldErrors,
    };
  }

  return {
    ok: true,
    data: {
      ...(rawReportId ? { reportId: rawReportId } : {}),
      ...(rawPublicId ? { publicId: rawPublicId } : {}),
      email: rawEmail.toLowerCase(),
      companyName,
      role,
      monthlySpendBand,
      marketingOptIn,
    },
  };
}
