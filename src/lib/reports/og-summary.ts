import { formatUsdCompact } from "@/lib/utils/currency";
import type { PublicReportData } from "@/types/results";

export interface ReportOgViewModel {
  available: boolean;
  heading: string;
  sublabel: string;
  currentMonthlyText: string;
  optimizedMonthlyText: string;
  monthlySavingsText: string;
  annualSavingsText: string;
  meterlineAdditionalText: string | null;
  savingsPercentText: string | null;
}

/**
 * Projects only non-PII financial metrics from a saved public report snapshot
 * for Open Graph card rendering. Never computes costs or exposes lead fields.
 */
export function buildReportOgViewModel(
  report: PublicReportData | null
): ReportOgViewModel {
  if (!report || !report.results) {
    return {
      available: false,
      heading: "LLM Cost Optimisation Report",
      sublabel: "This saved report link may be invalid or no longer available.",
      currentMonthlyText: "—",
      optimizedMonthlyText: "—",
      monthlySavingsText: "—",
      annualSavingsText: "—",
      meterlineAdditionalText: null,
      savingsPercentText: null,
    };
  }

  const r = report.results;
  const current = Number.isFinite(r.portfolioCurrentCost)
    ? r.portfolioCurrentCost
    : 0;
  const optimized = Number.isFinite(r.portfolioOptimizedCost)
    ? r.portfolioOptimizedCost
    : 0;
  const preSavings = Number.isFinite(r.portfolioPreMeterlineSavings)
    ? r.portfolioPreMeterlineSavings
    : 0;
  const meterlineSavings =
    r.portfolioWaterfall &&
    Number.isFinite(r.portfolioWaterfall.meterlineSavings)
      ? r.portfolioWaterfall.meterlineSavings
      : 0;
  const workloadCount = Array.isArray(r.workloadResults)
    ? r.workloadResults.length
    : 0;

  const pct =
    current > 0 && preSavings > 0
      ? `${Math.round((preSavings / current) * 100)}% lower`
      : null;

  return {
    available: true,
    heading:
      preSavings > 0
        ? "Estimated monthly savings"
        : "Your AI stack is already efficient",
    sublabel:
      workloadCount > 0
        ? `Based on ${workloadCount} saved workload${
            workloadCount === 1 ? "" : "s"
          } · Published provider pricing`
        : "Saved cost comparison · Published provider pricing",
    currentMonthlyText: `${formatUsdCompact(current)}/mo`,
    optimizedMonthlyText: `${formatUsdCompact(optimized)}/mo`,
    monthlySavingsText:
      preSavings > 0
        ? `${formatUsdCompact(preSavings)}/mo`
        : `${formatUsdCompact(Math.max(0, preSavings))}/mo`,
    annualSavingsText: `${formatUsdCompact(Math.max(0, preSavings * 12))}/yr`,
    meterlineAdditionalText:
      meterlineSavings > 0 ? `+${formatUsdCompact(meterlineSavings)}/mo` : null,
    savingsPercentText: pct,
  };
}
