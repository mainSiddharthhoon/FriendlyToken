"use client";

import type { PortfolioOptimizationResult } from "@/types/results";
import type { WorkloadLineInput } from "@/types/workload";
import { AlertIcon } from "@/components/ui/Icons";
import { SaveReportForm } from "@/components/leads/SaveReportForm";
import { CalculationDetails } from "./CalculationDetails";
import { CostComparisonChart } from "./CostComparisonChart";
import { MeterlineCTA } from "./MeterlineCTA";
import { SavingsWaterfall } from "./SavingsWaterfall";
import { SummaryCards } from "./SummaryCards";
import { WorkloadBreakdown } from "./WorkloadBreakdown";

interface ResultsSectionProps {
  workloads?: readonly WorkloadLineInput[];
  results: PortfolioOptimizationResult;
  reportId?: string | null;
  publicId?: string | null;
  persisted?: boolean;
  persistenceWarning?: string | null;
  showLeadCapture?: boolean;
  showDemoBanner?: boolean;
}

export function ResultsSection({
  workloads = [],
  results,
  reportId = null,
  publicId = null,
  persisted = false,
  persistenceWarning = null,
  showLeadCapture = true,
  showDemoBanner = true,
}: ResultsSectionProps) {
  const trackedModelIds = results.workloadResults.map((w) => w.currentModelId);

  return (
    <div className="space-y-10">
      {showDemoBanner && results.isDemoFixture && (
        <div className="flex items-center gap-3 rounded-xl border border-[#C89226]/35 bg-[#FDF5E6] px-5 py-3.5 text-sm text-[#6E4508]">
          <AlertIcon className="h-4 w-4 shrink-0 text-[#B86B11]" />
          <span>
            <strong className="font-medium text-[#2A0818]">
              Sample report:
            </strong>{" "}
            {results.fixtureTitle} (example dataset).
          </span>
        </div>
      )}

      {/* A. What am I spending? */}
      <SummaryCards results={results} />

      {/* B. What should I change? */}
      <WorkloadBreakdown workloads={results.workloadResults} />

      {/* C. Where does the saving come from? */}
      <section aria-labelledby="where-savings-come-from-heading">
        <h3
          id="where-savings-come-from-heading"
          className="font-display mb-4 text-2xl font-normal text-[#2A0818] sm:text-[1.75rem]"
        >
          Where does the saving come from?
        </h3>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <CostComparisonChart results={results} />
          </div>
          <div className="lg:col-span-6">
            <SavingsWaterfall results={results} />
          </div>
        </div>
      </section>

      {/* Meterline kept strictly separate */}
      <MeterlineCTA
        results={results}
        trackedModelIds={trackedModelIds}
        canSaveReport={showLeadCapture && persisted && Boolean(reportId)}
        isPublicReport={!showLeadCapture}
      />

      {/* D. Why should I trust it? */}
      <CalculationDetails
        workloads={workloads}
        results={results}
        reportId={reportId}
        persisted={persisted}
        persistenceWarning={persistenceWarning}
      />

      {showLeadCapture && (
        <SaveReportForm
          key={reportId ?? "unsaved"}
          reportId={reportId}
          publicId={publicId}
          persisted={persisted}
        />
      )}
    </div>
  );
}
