"use client";

import { useMemo, useState } from "react";
import { getCacheHitAssumptionText } from "@/lib/assumptions/cache-assumptions";
import {
  getEasyRequestShare,
  getRoutingAssumptionNote,
} from "@/lib/assumptions/routing-rules";
import { TASK_TIER_EVIDENCE_SUMMARIES } from "@/lib/models/model-tiers";
import { getPricingByModelId } from "@/lib/pricing/model-prices";
import { PROVIDER_DISPLAY_NAMES } from "@/types/configuration";
import type { TaskType } from "@/types/models";
import type { PricingRecord } from "@/types/pricing";
import type { PortfolioOptimizationResult } from "@/types/results";
import type { WorkloadLineInput } from "@/types/workload";
import { formatTokenRatePer1M } from "@/lib/utils/currency";
import { Card } from "@/components/ui/Card";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { ModelAlternatives } from "./ModelAlternatives";

interface CalculationDetailsProps {
  workloads?: readonly WorkloadLineInput[];
  results: PortfolioOptimizationResult;
  reportId?: string | null;
  persisted?: boolean;
  persistenceWarning?: string | null;
}

export function CalculationDetails({
  workloads = [],
  results,
  reportId = null,
  persisted = false,
  persistenceWarning = null,
}: CalculationDetailsProps) {
  const [expanded, setExpanded] = useState(false);

  const pricingRows = useMemo(() => {
    const seen = new Set<string>();
    const items: Array<{
      displayName: string;
      record: PricingRecord;
    }> = [];

    const add = (
      modelId: string,
      providerId: WorkloadLineInput["providerId"],
      displayName: string
    ) => {
      const key = `${providerId}:${modelId}`;
      if (seen.has(key)) return;
      const record = getPricingByModelId(modelId, providerId);
      if (record) {
        seen.add(key);
        items.push({ displayName, record });
      }
    };

    for (const wr of results.workloadResults) {
      add(wr.currentModelId, wr.currentProviderId, wr.currentModelDisplayName);
      for (const grp of wr.modelGroups) {
        add(grp.modelId, grp.providerId, grp.modelDisplayName);
      }
    }

    return items;
  }, [results]);

  const uniqueTaskTypes = useMemo(() => {
    const set = new Set<TaskType>();
    for (const wr of results.workloadResults) {
      set.add(wr.taskType);
    }
    return [...set];
  }, [results]);

  return (
    <section aria-labelledby="why-trust-heading">
      <div className="rounded-2xl border border-[#2A0818]/14 bg-[#FFFFFF]">
        <button
          id="why-trust-heading"
          type="button"
          aria-expanded={expanded}
          aria-controls="calculation-details-panel"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-6 py-5 text-left transition-colors hover:bg-[#FAF7F2]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] sm:px-8"
        >
          <div>
            <span className="font-display block text-xl font-normal text-[#2A0818] sm:text-2xl">
              View calculation details
            </span>
            <span className="mt-1 block text-sm text-[#53434A]">
              Inspect applied model pricing, quality benchmarks, assumptions,
              alternatives, and official source links.
            </span>
          </div>
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#2A0818]/14 bg-[#FAF7F2] text-[#2A0818]">
            <ChevronDownIcon
              className={`h-4 w-4 transition-transform duration-200 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </span>
        </button>

        {expanded && (
          <div
            id="calculation-details-panel"
            className="space-y-8 border-t border-[#2A0818]/12 px-6 py-7 sm:px-8"
          >
            {/* 1. Applied Pricing & Official Source Links */}
            <div>
              <h4 className="font-display text-xl font-normal text-[#2A0818]">
                Applied pricing &amp; official sources
              </h4>
              <div className="mt-4 overflow-x-auto rounded-xl border border-[#2A0818]/12">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-b border-[#2A0818]/12 bg-[#FAF7F2] text-[#53434A]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Model</th>
                      <th className="px-4 py-3 font-medium">Input / 1M</th>
                      <th className="px-4 py-3 font-medium">Output / 1M</th>
                      <th className="px-4 py-3 font-medium">Cache &amp; Batch</th>
                      <th className="px-4 py-3 font-medium">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2A0818]/10 bg-[#FFFFFF]">
                    {pricingRows.map(({ displayName, record }) => (
                      <tr key={`${record.providerId}:${record.modelId}`}>
                        <td className="px-4 py-3 font-medium text-[#2A0818]">
                          {displayName}{" "}
                          <span className="font-normal text-[#706067]">
                            (
                            {PROVIDER_DISPLAY_NAMES[record.providerId] ??
                              record.providerId}
                            )
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-[#1C1216]">
                          {formatTokenRatePer1M(record.inputPricePer1M)}
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-[#1C1216]">
                          {formatTokenRatePer1M(record.outputPricePer1M)}
                        </td>
                        <td className="px-4 py-3 text-[#53434A]">
                          {record.supportsCaching && record.cache
                            ? `Cache min ${
                                record.cache.minCacheTokens ?? "unverified"
                              } tok`
                            : "No cache"}
                          {" · "}
                          {record.supportsBatch
                            ? `Batch (${record.batchDiscountPercent ?? 0}%)`
                            : "No batch"}
                        </td>
                        <td className="px-4 py-3">
                          <a
                            href={record.officialPricingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-[#B5174D] underline-offset-4 hover:underline"
                          >
                            Pricing docs
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2. Top Alternatives Compared */}
            <div>
              <h4 className="font-display mb-4 text-xl font-normal text-[#2A0818]">
                Other models evaluated
              </h4>
              <ModelAlternatives workloads={results.workloadResults} />
            </div>

            {/* 3. Assumptions & Evidence */}
            <div className="grid gap-5 md:grid-cols-2">
              <Card className="bg-[#FAF7F2] p-5">
                <h4 className="text-base font-semibold text-[#2A0818]">
                  Cache, batch &amp; Meterline assumptions
                </h4>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#53434A]">
                  <li>{getCacheHitAssumptionText()}</li>
                  <li>
                    Batch pricing applies strictly to the batch-eligible share
                    and only combines with caching when provider stacking is
                    verified.
                  </li>
                  <li>
                    Meterline figures assume a flat 20% committed-capacity
                    discount applied on top of optimised monthly spend.
                  </li>
                  {results.workloadResults.flatMap((wr) =>
                    wr.assumptions.map((a, idx) => (
                      <li key={`${wr.workloadId}-assump-${idx}`}>
                        <span className="font-medium text-[#2A0818]">
                          {wr.label}:
                        </span>{" "}
                        {a}
                      </li>
                    ))
                  )}
                </ul>
              </Card>

              <Card className="bg-[#FAF7F2] p-5">
                <h4 className="text-base font-semibold text-[#2A0818]">
                  Quality-tier evidence &amp; routing rules
                </h4>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#53434A]">
                  {uniqueTaskTypes.map((taskType) => {
                    const summary = TASK_TIER_EVIDENCE_SUMMARIES[taskType];
                    return (
                      <li key={taskType}>
                        <span className="font-medium text-[#2A0818]">
                          {taskType.replace(/_/g, " ")}:
                        </span>{" "}
                        {summary.primaryBenchmarks.join(", ")}
                      </li>
                    );
                  })}
                  {workloads.map((wl) => {
                    const share = getEasyRequestShare(
                      wl.taskType,
                      wl.qualityRequirement
                    );
                    return (
                      <li key={`route-note-${wl.id}`}>
                        <span className="font-medium text-[#2A0818]">
                          {wl.label}:
                        </span>{" "}
                        {getRoutingAssumptionNote(
                          wl.taskType,
                          wl.qualityRequirement,
                          share
                        )}
                      </li>
                    );
                  })}
                  {results.workloadResults
                    .filter((wr) => wr.skippedReasons.length > 0)
                    .map((wr) => (
                      <li key={`skip-${wr.workloadId}`}>
                        <span className="font-medium text-[#2A0818]">
                          {wr.label} exclusions:
                        </span>{" "}
                        {wr.skippedReasons.join(", ")}
                      </li>
                    ))}
                </ul>
              </Card>
            </div>

            {/* 4. Internal Audit Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A0818]/10 pt-4 text-xs text-[#706067]">
              <span>
                Calculation engine v{results.engineVersion} · Catalogue checked{" "}
                {results.pricingCatalogCheckedAt}
              </span>
              {persisted && reportId ? (
                <span translate="no" className="font-mono">
                  Saved snapshot: {reportId}
                </span>
              ) : persistenceWarning ? (
                <span>{persistenceWarning}</span>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
