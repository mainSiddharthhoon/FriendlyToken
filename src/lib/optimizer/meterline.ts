import { PRICING_CATALOG_METADATA } from "@/lib/pricing/model-prices";

export function applyMeterlineDiscount(optimizedMonthlyCost: number): {
  meterlineMonthlyCost: number;
  meterlineSavings: number;
} {
  const factor = PRICING_CATALOG_METADATA.meterlineDiscountFactor;
  const meterlineMonthlyCost = optimizedMonthlyCost * factor;
  const meterlineSavings = optimizedMonthlyCost - meterlineMonthlyCost;

  return {
    meterlineMonthlyCost,
    meterlineSavings,
  };
}
