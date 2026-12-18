import { NextRequest, NextResponse } from "next/server";
import {
  estimateIntakeReservationCostUsd,
  extractWorkloadsWithGemini,
  IntakeProviderError,
} from "@/lib/intake/provider";
import {
  releaseDailyLlmBudget,
  reserveDailyLlmBudget,
  settleDailyLlmBudget,
} from "@/lib/security/daily-spend-guard";
import { INPUT_LIMITS } from "@/lib/security/input-limits";
import { enforceApiRateLimit } from "@/lib/security/rate-limit";
import {
  validateIntakeExtractionResponse,
  validateIntakePromptBody,
} from "@/lib/validation/intake-schema";

export async function POST(request: NextRequest): Promise<NextResponse> {
  let rawBodyText = "";
  try {
    rawBodyText = await request.text();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to read request body.",
        fallbackToManual: true,
      },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawBodyText, "utf8") > INPUT_LIMITS.MAX_REQUEST_BODY_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        error: "Request payload exceeds allowed size limits.",
        fallbackToManual: true,
      },
      { status: 413 }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBodyText);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Request body must be valid JSON.",
        fallbackToManual: true,
      },
      { status: 400 }
    );
  }

  const promptCheck = validateIntakePromptBody(body);
  if (!promptCheck.ok) {
    return NextResponse.json(
      {
        ok: false,
        code: promptCheck.code,
        error: promptCheck.error,
        fallbackToManual: true,
      },
      { status: 400 }
    );
  }

  const rateLimit = await enforceApiRateLimit(request, "/api/intake", {
    failClosed: true,
  });
  if (!rateLimit.allowed) {
    const status = rateLimit.degraded ? 503 : 429;
    const message = rateLimit.degraded
      ? "Rate-limit protection is temporarily unavailable. Continue with the manual workload builder below."
      : `Too many AI intake requests. Try again in ${rateLimit.retryAfterSeconds}s or use the manual workload builder.`;
    return NextResponse.json(
      {
        ok: false,
        code: rateLimit.degraded ? "RATE_LIMIT_UNAVAILABLE" : "RATE_LIMITED",
        error: message,
        fallbackToManual: true,
      },
      {
        status,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const estimatedCostUsd = estimateIntakeReservationCostUsd(
    promptCheck.description.length
  );
  const reservation = await reserveDailyLlmBudget(estimatedCostUsd);

  if (!reservation.allowed || !reservation.requestId) {
    return NextResponse.json(
      {
        ok: false,
        code: "DAILY_BUDGET_EXHAUSTED",
        error:
          reservation.reason ??
          "Daily AI intake budget limit reached. Manual workload configuration remains fully available.",
        budgetExhausted: true,
        fallbackToManual: true,
      },
      { status: 429 }
    );
  }

  const requestId = reservation.requestId;
  let settled = false;

  try {
    const geminiResult = await extractWorkloadsWithGemini(
      promptCheck.description
    );

    // Record actual Gemini token expenditure as soon as Gemini responds
    await settleDailyLlmBudget(
      requestId,
      geminiResult.actualCostUsd,
      reservation.estimatedCostUsd
    ).catch(() => false);
    settled = true;

    const validated = validateIntakeExtractionResponse(geminiResult.rawText);
    if (!validated.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: validated.code,
          error: `${validated.error} You can review and configure your workloads directly in the manual builder.`,
          fallbackToManual: true,
        },
        { status: 422 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        workloads: validated.workloads,
        warnings: validated.warnings,
        model: geminiResult.model,
        requiresUserConfirmation: true,
      },
      { status: 200 }
    );
  } catch (err) {
    if (!settled) {
      await releaseDailyLlmBudget(requestId).catch(() => false);
    }

    if (err instanceof IntakeProviderError) {
      return NextResponse.json(
        {
          ok: false,
          code: err.code,
          error: err.message,
          fallbackToManual: true,
        },
        { status: err.statusCode }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        code: "INTAKE_FAILED",
        error:
          "AI workload extraction failed unexpectedly. Continue configuring your workloads manually below.",
        fallbackToManual: true,
      },
      { status: 502 }
    );
  }
}
