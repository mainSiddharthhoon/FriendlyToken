import "server-only";

import { getSupabaseAdmin } from "@/lib/db/client";

export interface DailyLlmUsageRow {
  usage_date: string;
  reserved_cost_usd: number;
  actual_cost_usd: number;
  requests_reserved: number;
  requests_completed: number;
  daily_limit_usd: number;
}

export function getTodayUtcDateString(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export async function getTodayLlmUsageRecord(): Promise<DailyLlmUsageRow | null> {
  const supabase = getSupabaseAdmin();
  const today = getTodayUtcDateString();
  const { data, error } = await supabase
    .from("llm_daily_usage")
    .select(
      "usage_date, reserved_cost_usd, actual_cost_usd, requests_reserved, requests_completed, daily_limit_usd"
    )
    .eq("usage_date", today)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to query llm_daily_usage: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  return {
    usage_date: String(data.usage_date),
    reserved_cost_usd: Number(data.reserved_cost_usd ?? 0),
    actual_cost_usd: Number(data.actual_cost_usd ?? 0),
    requests_reserved: Number(data.requests_reserved ?? 0),
    requests_completed: Number(data.requests_completed ?? 0),
    daily_limit_usd: Number(data.daily_limit_usd ?? 5),
  };
}

export async function reserveLlmBudgetRpc(
  requestId: string,
  estimatedCostUsd: number
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc("reserve_llm_budget", {
    p_request_id: requestId,
    p_estimated_cost_usd: estimatedCostUsd,
  });

  if (error) {
    throw new Error(`reserve_llm_budget failed: ${error.message}`);
  }

  return Boolean(data);
}

export async function settleLlmBudgetRpc(
  requestId: string,
  actualCostUsd: number
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc("settle_llm_budget", {
    p_request_id: requestId,
    p_actual_cost_usd: actualCostUsd,
  });

  if (error) {
    throw new Error(`settle_llm_budget failed: ${error.message}`);
  }

  return Boolean(data);
}

export async function releaseLlmBudgetRpc(requestId: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc("release_llm_budget", {
    p_request_id: requestId,
  });

  if (error) {
    throw new Error(`release_llm_budget failed: ${error.message}`);
  }

  return Boolean(data);
}
