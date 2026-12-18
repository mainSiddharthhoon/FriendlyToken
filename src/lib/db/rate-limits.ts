import "server-only";

import { getSupabaseAdmin } from "@/lib/db/client";

export async function incrementApiRateLimitRecord(
  ipHash: string,
  endpoint: string,
  windowStartIso: string
): Promise<number> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.rpc("increment_api_rate_limit", {
    p_ip_hash: ipHash,
    p_endpoint: endpoint,
    p_window_start: windowStartIso,
  });

  if (error) {
    throw new Error(`Rate limit RPC failed: ${error.message}`);
  }

  const count = Number(data);
  if (!Number.isFinite(count)) {
    throw new Error("Rate limit RPC returned a non-numeric count.");
  }

  return count;
}
