import type { PricingRecord } from "@/types/pricing";

/**
 * Baseline unoptimised monthly expenditure per COE v1.2:
 * C_normal = R * (Ti * Pi + To * Po) / 1,000,000
 */
export function calculateBaselineCost(
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  pricing: Pick<PricingRecord, "inputPricePer1M" | "outputPricePer1M">
): number {
  return (
    (monthlyRequests *
      (avgInputTokens * pricing.inputPricePer1M +
        avgOutputTokens * pricing.outputPricePer1M)) /
    1_000_000
  );
}
