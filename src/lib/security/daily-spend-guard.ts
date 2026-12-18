import "server-only";

import { randomUUID } from "node:crypto";
import {
  getTodayLlmUsageRecord,
  releaseLlmBudgetRpc,
  reserveLlmBudgetRpc,
  settleLlmBudgetRpc,
} from "@/lib/db/llm-budget";

const DEFAULT_DAILY_REQUEST_LIMIT = 500;
const DEFAULT_DAILY_SPEND_CAP_USD = 5.0;

export interface SpendGuardSettings {
  dailyRequestLimit: number;
  dailySpendCapUsd: number;
}

export interface BudgetReservationResult {
  allowed: boolean;
  requestId?: string;
  estimatedCostUsd: number;
  reason?: string;
}

export interface BudgetStoreAdapter {
  getUsage: typeof getTodayLlmUsageRecord;
  reserve: typeof reserveLlmBudgetRpc;
  settle: typeof settleLlmBudgetRpc;
  release: typeof releaseLlmBudgetRpc;
}

const DEFAULT_STORE: BudgetStoreAdapter = {
  getUsage: getTodayLlmUsageRecord,
  reserve: reserveLlmBudgetRpc,
  settle: settleLlmBudgetRpc,
  release: releaseLlmBudgetRpc,
};

export function getSpendGuardSettings(): SpendGuardSettings {
  const parsedRequests = Number.parseInt(
    process.env.LLM_DAILY_REQUEST_LIMIT ?? "",
    10
  );
  const parsedCap = Number.parseFloat(
    process.env.LLM_DAILY_SPEND_CAP_USD ?? ""
  );

  return {
    dailyRequestLimit:
      Number.isFinite(parsedRequests) && parsedRequests > 0
        ? parsedRequests
        : DEFAULT_DAILY_REQUEST_LIMIT,
    dailySpendCapUsd:
      Number.isFinite(parsedCap) && parsedCap > 0
        ? Math.min(parsedCap, DEFAULT_DAILY_SPEND_CAP_USD)
        : DEFAULT_DAILY_SPEND_CAP_USD,
  };
}

/**
 * Atomically reserves budget against both Postgres daily USD cap (via SQL
 * FOR UPDATE row lock) and configured request-count / spend-cap safeguards.
 */
export async function reserveDailyLlmBudget(
  estimatedCostUsd: number,
  store: BudgetStoreAdapter = DEFAULT_STORE
): Promise<BudgetReservationResult> {
  const settings = getSpendGuardSettings();
  const safeEstimate = Number(Math.max(0.0001, estimatedCostUsd).toFixed(6));

  try {
    const usageBefore = await store.getUsage();
    if (usageBefore) {
      if (usageBefore.requests_reserved >= settings.dailyRequestLimit) {
        return {
          allowed: false,
          estimatedCostUsd: safeEstimate,
          reason:
            "Daily AI intake request limit reached. Manual workload configuration remains available.",
        };
      }

      const projectedCost =
        usageBefore.reserved_cost_usd +
        usageBefore.actual_cost_usd +
        safeEstimate;
      if (projectedCost > settings.dailySpendCapUsd) {
        return {
          allowed: false,
          estimatedCostUsd: safeEstimate,
          reason:
            "Daily AI intake budget ($5.00 cap) reached. Manual workload configuration remains fully available.",
        };
      }
    }

    const requestId = randomUUID();
    const reserved = await store.reserve(requestId, safeEstimate);
    if (!reserved) {
      return {
        allowed: false,
        estimatedCostUsd: safeEstimate,
        reason:
          "Daily AI intake budget reached. Manual workload configuration remains fully available.",
      };
    }

    // Re-check post-reserve to guard concurrent requests at the exact limit boundary.
    const usageAfter = await store.getUsage();
    if (
      usageAfter &&
      (usageAfter.requests_reserved > settings.dailyRequestLimit ||
        usageAfter.reserved_cost_usd + usageAfter.actual_cost_usd >
          settings.dailySpendCapUsd + 1e-6)
    ) {
      await store.release(requestId).catch(() => false);
      return {
        allowed: false,
        estimatedCostUsd: safeEstimate,
        reason:
          "Daily AI intake budget reached. Manual workload configuration remains fully available.",
      };
    }

    return {
      allowed: true,
      requestId,
      estimatedCostUsd: safeEstimate,
    };
  } catch {
    return {
      allowed: false,
      estimatedCostUsd: safeEstimate,
      reason:
        "Unable to verify AI intake budget right now. Please configure workloads manually below.",
    };
  }
}

export async function settleDailyLlmBudget(
  requestId: string,
  actualCostUsd: number,
  reservedEstimatedCostUsd: number,
  store: BudgetStoreAdapter = DEFAULT_STORE
): Promise<boolean> {
  // SQL settle_llm_budget raises if p_actual_cost_usd > estimated_cost_usd.
  const boundedActual = Number(
    Math.min(Math.max(0, actualCostUsd), reservedEstimatedCostUsd).toFixed(6)
  );
  return store.settle(requestId, boundedActual);
}

export async function releaseDailyLlmBudget(
  requestId: string,
  store: BudgetStoreAdapter = DEFAULT_STORE
): Promise<boolean> {
  return store.release(requestId);
}
