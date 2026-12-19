import type { WorkloadOptimizationResult } from "@/types/results";
import { humanizeConfigurationText } from "@/lib/reports/plain-english";
import { formatUsdCompact } from "@/lib/utils/currency";
import { Card } from "@/components/ui/Card";
import { ArrowRightIcon } from "@/components/ui/Icons";

interface WorkloadBreakdownProps {
  workloads: WorkloadOptimizationResult[];
}

function buildShortRecommendationReason(
  line: WorkloadOptimizationResult
): string {
  const saved = formatUsdCompact(line.monthlySavingsBeforeMeterline);
  if (line.monthlySavingsBeforeMeterline <= 0) {
    return `Keep ${line.currentModelDisplayName} — your current setup is already optimal for your settings.`;
  }

  if (line.selectedPrimaryStrategy === "ROUTING") {
    const easyGroup = line.modelGroups.find(
      (g) => g.modelId !== line.currentModelId
    );
    const targetName = easyGroup?.modelDisplayName ?? "a smaller model";
    return `Route simple requests to ${targetName} while keeping complex prompts on ${line.currentModelDisplayName}. Estimated savings: ${saved}/month.`;
  }

  if (line.selectedPrimaryStrategy === "DOWNGRADE") {
    const targetName =
      line.modelGroups[0]?.modelDisplayName ??
      humanizeConfigurationText(line.recommendedSummary);
    return `Switch from ${line.currentModelDisplayName} to ${targetName}. Estimated savings: ${saved}/month.`;
  }

  return `Keep ${line.currentModelDisplayName} and apply caching or batch pricing. Estimated savings: ${saved}/month.`;
}

export function WorkloadBreakdown({ workloads }: WorkloadBreakdownProps) {
  return (
    <section aria-labelledby="what-to-change-heading">
      <h3
        id="what-to-change-heading"
        className="font-display mb-4 text-2xl font-normal text-[#2A0818] sm:text-[1.75rem]"
      >
        What should I change?
      </h3>

      <Card tone="paper" className="divide-y divide-[#2A0818]/10 px-6 sm:px-8">
        {workloads.map((line) => {
          const reductionPct =
            line.currentMonthlyCost > 0
              ? (line.monthlySavingsBeforeMeterline / line.currentMonthlyCost) *
                100
              : 0;

          const recommendedDisplay =
            line.modelGroups.length === 1
              ? line.modelGroups[0].modelDisplayName
              : humanizeConfigurationText(line.recommendedSummary);

          return (
            <div key={line.workloadId} className="py-6">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div className="min-w-0 flex-1 space-y-2">
                  <h4 className="font-display text-xl font-medium text-[#2A0818] sm:text-2xl">
                    {line.label}
                  </h4>

                  <div className="flex flex-wrap items-center gap-2 text-[15px] text-[#53434A]">
                    <span>{line.currentModelDisplayName}</span>
                    <ArrowRightIcon className="h-4 w-4 shrink-0 text-[#B5174D]" />
                    <span className="font-semibold text-[#2A0818]">
                      {recommendedDisplay}
                    </span>
                  </div>

                  <p className="text-[15.5px] leading-relaxed text-[#53434A]">
                    {buildShortRecommendationReason(line)}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 rounded-xl border border-[#2A0818]/12 bg-[#FAF7F2] p-4 lg:w-[330px] lg:shrink-0">
                  <div>
                    <p className="text-xs text-[#706067]">Current</p>
                    <p className="mt-1 font-mono text-[15px] font-medium text-[#1C1216] tabular-nums">
                      {formatUsdCompact(line.currentMonthlyCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#706067]">New est.</p>
                    <p className="mt-1 font-mono text-[15px] font-semibold text-[#156E6C] tabular-nums">
                      {formatUsdCompact(line.optimizedMonthlyCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#706067]">Savings</p>
                    <p className="mt-1 font-mono text-[15px] font-semibold text-[#B5174D] tabular-nums">
                      {formatUsdCompact(line.monthlySavingsBeforeMeterline)}
                    </p>
                    <p className="font-mono text-xs text-[#156E6C] tabular-nums">
                      -{Math.max(0, reductionPct).toFixed(0)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </Card>
    </section>
  );
}
