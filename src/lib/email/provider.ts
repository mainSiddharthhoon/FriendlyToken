import "server-only";

import { Resend } from "resend";
import {
  renderPriceDropAlertEmail,
  type PriceDropEmailTemplateInput,
} from "@/lib/email/templates/price-drop-email";
import { renderSavedReportEmail } from "@/lib/email/templates/report-email";
import type { PortfolioOptimizationResult } from "@/types/results";

export type EmailDeliveryErrorCode =
  | "EMAIL_NOT_CONFIGURED"
  | "EMAIL_PROVIDER_ERROR";

export class ReportEmailDeliveryError extends Error {
  readonly code: EmailDeliveryErrorCode;

  constructor(code: EmailDeliveryErrorCode, message: string) {
    super(message);
    this.name = "ReportEmailDeliveryError";
    this.code = code;
  }
}

export interface EmailSendPayload {
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}

export interface EmailSendResult {
  data: { id: string } | null;
  error: { message?: string; name?: string } | null;
}

export interface ResendEmailClient {
  send(
    payload: EmailSendPayload,
    options?: { idempotencyKey?: string }
  ): Promise<EmailSendResult>;
}

function cleanEnvValue(raw: string | undefined): string {
  return (raw ?? "").trim().replace(/^["']|["']$/g, "").trim();
}

function resolveResendConfig(): { apiKey: string; fromEmail: string } {
  const apiKey = cleanEnvValue(process.env.RESEND_API_KEY);
  // Support EMAIL_FROM (defined in .env.example) and RESEND_FROM_EMAIL equally.
  const fromEmail =
    cleanEnvValue(process.env.RESEND_FROM_EMAIL) ||
    cleanEnvValue(process.env.EMAIL_FROM);

  if (!apiKey || !fromEmail) {
    throw new ReportEmailDeliveryError(
      "EMAIL_NOT_CONFIGURED",
      "Email delivery is not configured on this server (RESEND_API_KEY / sender address missing)."
    );
  }

  if (/[\r\n\0]/.test(fromEmail) || !/@.+\..+/.test(fromEmail)) {
    throw new ReportEmailDeliveryError(
      "EMAIL_NOT_CONFIGURED",
      "Configured sender email address is invalid."
    );
  }

  return { apiKey, fromEmail };
}

function createDefaultResendClient(apiKey: string): ResendEmailClient {
  const resend = new Resend(apiKey);
  return {
    send: async (payload, options) => {
      const response = await resend.emails.send(
        payload,
        options?.idempotencyKey
          ? { idempotencyKey: options.idempotencyKey }
          : undefined
      );
      return {
        data: response.data ? { id: response.data.id } : null,
        error: response.error
          ? {
              message: response.error.message,
              name: response.error.name,
            }
          : null,
      };
    },
  };
}

async function dispatchEmail(params: {
  payload: Omit<EmailSendPayload, "from">;
  idempotencyKey?: string;
  client?: ResendEmailClient;
}): Promise<{ providerMessageId: string }> {
  const { apiKey, fromEmail } = resolveResendConfig();
  const client = params.client ?? createDefaultResendClient(apiKey);

  let sendResult: EmailSendResult;
  try {
    sendResult = await client.send(
      {
        from: fromEmail,
        ...params.payload,
      },
      params.idempotencyKey
        ? { idempotencyKey: params.idempotencyKey }
        : undefined
    );
  } catch (error) {
    const safeReason =
      error instanceof Error
        ? error.message.replace(/re_[a-zA-Z0-9_-]{8,}/g, "[redacted]")
        : "Unexpected Resend network error";
    throw new ReportEmailDeliveryError(
      "EMAIL_PROVIDER_ERROR",
      `Failed to contact Resend email service: ${safeReason}`
    );
  }

  if (sendResult.error || !sendResult.data?.id) {
    const detail = sendResult.error?.message
      ? sendResult.error.message.replace(/re_[a-zA-Z0-9_-]{8,}/g, "[redacted]")
      : "Provider did not return a message ID.";
    throw new ReportEmailDeliveryError(
      "EMAIL_PROVIDER_ERROR",
      `Resend rejected email delivery: ${detail}`
    );
  }

  return { providerMessageId: sendResult.data.id };
}

export async function sendSavedReportEmail(params: {
  toEmail: string;
  reportUrl: string;
  results: PortfolioOptimizationResult;
  idempotencyKey?: string;
  client?: ResendEmailClient;
}): Promise<{ providerMessageId: string }> {
  const rendered = renderSavedReportEmail({
    reportUrl: params.reportUrl,
    results: params.results,
  });

  return dispatchEmail({
    payload: {
      to: params.toEmail,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    },
    idempotencyKey: params.idempotencyKey,
    client: params.client,
  });
}

export async function sendPriceDropAlertEmail(
  params: PriceDropEmailTemplateInput & {
    toEmail: string;
    idempotencyKey?: string;
    client?: ResendEmailClient;
  }
): Promise<{ providerMessageId: string }> {
  const rendered = renderPriceDropAlertEmail({
    catalogVersion: params.catalogVersion,
    affectedModels: params.affectedModels,
    unsubscribeUrl: params.unsubscribeUrl,
  });

  const headers: Record<string, string> | undefined = params.unsubscribeUrl
    ? { "List-Unsubscribe": `<${params.unsubscribeUrl}>` }
    : undefined;

  return dispatchEmail({
    payload: {
      to: params.toEmail,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      ...(headers ? { headers } : {}),
    },
    idempotencyKey: params.idempotencyKey,
    client: params.client,
  });
}
