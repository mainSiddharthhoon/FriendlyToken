"use client";

import { useMemo, useState } from "react";
import { DEFAULT_CACHE_HIT_RATE } from "@/lib/assumptions/cache-assumptions";
import { TASK_TIER_EVIDENCE_SUMMARIES } from "@/lib/models/model-tiers";
import { getPricingByModelId } from "@/lib/pricing/model-prices";
import {
  buildNonRepetitiveCalculationNotes,
  buildWorkloadSelectionRationale,
  formatCatalogDatePlain,
  getQualitySettingMeta,
  getTaskCategoryMeta,
} from "@/lib/reports/plain-english";
import { PROVIDER_DISPLAY_NAMES } from "@/types/configuration";
import type { TaskType } from "@/types/models";
import type { PricingRecord } from "@/types/pricing";
import type { PortfolioOptimizationResult } from "@/types/results";
import type { QualityRequirement, WorkloadLineInput } from "@/types/workload";
import { formatTokenRatePer1M } from "@/lib/utils/currency";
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
  persistenceWarning = null,
}: CalculationDetailsProps) {
  const [expanded, setExpanded] = useState(false);
  const [showBenchmarkNames, setShowBenchmarkNames] = useState(false);
  const [showRatesAndSources, setShowRatesAndSources] = useState(false);
  const [showAlternatives, setShowAlternatives] = useState(false);

  const cacheHitPct = Math.round(DEFAULT_CACHE_HIT_RATE * 100);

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

  const uniqueQualitySettings = useMemo(() => {
    const set = new Set<QualityRequirement>();
    for (const wl of workloads) {
      set.add(wl.qualityRequirement);
    }
    return [...set];
  }, [workloads]);

  const notes = useMemo(
    () => buildNonRepetitiveCalculationNotes(results.workloadResults, workloads),
    [results.workloadResults, workloads]
  );

  const hasCachingEnabled = results.workloadResults.some((wr) =>
    wr.modelGroups.some((g) => g.cachingEnabled)
  );
  const hasBatchEnabled = results.workloadResults.some((wr) =>
    wr.modelGroups.some((g) => g.batchEnabled)
  );
  const adjustedModelIds = useMemo(() => {
    const ids = new Set<string>();
    for (const wr of results.workloadResults) {
      for (const rule of wr.appliedConditionalRules ?? []) {
        ids.add(rule.modelId);
      }
    }
    return ids;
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
              See how your savings were calculated and how model quality was checked.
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
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
              {/* Section 1: How we calculated your savings */}
              <div className="space-y-5">
                <h4 className="font-display border-b border-[#2A0818]/10 pb-3 text-[1.45rem] font-normal text-[#2A0818]">
                  How we calculated your savings
                </h4>

                <dl className="space-y-5 text-[15px] leading-relaxed text-[#53434A]">
                  <div>
                    <dt className="font-semibold text-[#2A0818]">
                      Model selection
                    </dt>
                    <dd className="mt-1">
                      We compare keeping your current model, switching to a more cost-effective model, or sending simpler requests to a smaller model—picking whichever saves the most without counting any saving twice.
                      {notes.routingNotes.length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-[#53434A]">
                          {notes.routingNotes.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-semibold text-[#2A0818]">Caching</dt>
                    <dd className="mt-1">
                      {hasCachingEnabled
                        ? `Repeated instructions can be reused at lower rates when they meet the provider's minimum token requirement for caching. Estimates assume ${cacheHitPct}% of repeated text is served from cache.`
                        : `When repeated instructions meet a provider's minimum token requirement for caching, estimates assume an ${cacheHitPct}% cache reuse rate.`}
                      {notes.cachingExceptions.length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-[#53434A]">
                          {notes.cachingExceptions.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-semibold text-[#2A0818]">
                      Batch processing
                    </dt>
                    <dd className="mt-1">
                      {hasBatchEnabled
                        ? "Requests that can wait up to 24 hours receive provider batch discounts where offered. Caching and batch discounts are combined only when verified together."
                        : "Discounts apply only to the share of requests marked flexible enough to wait up to 24 hours, and combine with caching only when supported together."}
                      {notes.pricingThresholdAlerts.length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-[#9E1C2B]">
                          {notes.pricingThresholdAlerts.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-semibold text-[#2A0818]">
                      Meterline pricing assumption
                    </dt>
                    <dd className="mt-1">
                      Meterline figures are shown separately and assume an additional 20% discount on top of your optimised spend. Final commercial terms require confirmation.
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Section 2: How we assessed model quality */}
              <div className="space-y-5">
                <h4 className="font-display border-b border-[#2A0818]/10 pb-3 text-[1.45rem] font-normal text-[#2A0818]">
                  How we assessed model quality
                </h4>

                <dl className="space-y-5 text-[15px] leading-relaxed text-[#53434A]">
                  <div>
                    <dt className="font-semibold text-[#2A0818]">
                      Quality requirements
                    </dt>
                    <dd className="mt-1">
                      {uniqueQualitySettings.length > 0 ? (
                        <ul className="mt-1.5 space-y-1.5">
                          {uniqueQualitySettings.map((req) => {
                            const meta = getQualitySettingMeta(req);
                            return (
                              <li key={req}>
                                <span className="font-medium text-[#2A0818]">
                                  {meta.label}:
                                </span>{" "}
                                {meta.description}
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        "Recommendations only include models verified to meet each workload's quality level and reply-length limits."
                      )}
                    </dd>
                  </div>

                  <div>
                    <dt className="font-semibold text-[#2A0818]">
                      Relevant benchmark evidence
                    </dt>
                    <dd className="mt-1">
                      <p>
                        Independent benchmarks help compare how reliably models perform each type of work, though real-world accuracy still depends on your own prompts and data.
                      </p>
                      <ul className="mt-2.5 space-y-2 text-sm">
                        {uniqueTaskTypes.map((taskType) => {
                          const cat = getTaskCategoryMeta(taskType);
                          return (
                            <li key={taskType}>
                              <span className="font-medium text-[#2A0818]">
                                {cat.label}:
                              </span>{" "}
                              {cat.benchmarkExplanation}
                            </li>
                          );
                        })}
                      </ul>

                      <div className="mt-3">
                        <button
                          type="button"
                          aria-expanded={showBenchmarkNames}
                          onClick={() => setShowBenchmarkNames((prev) => !prev)}
                          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#B5174D] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
                        >
                          {showBenchmarkNames
                            ? "Hide benchmark sources"
                            : "View benchmark sources"}
                          <ChevronDownIcon
                            className={`h-3.5 w-3.5 transition-transform duration-150 ${
                              showBenchmarkNames ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {showBenchmarkNames && (
                          <ul className="mt-2.5 space-y-1.5 rounded-xl border border-[#2A0818]/10 bg-[#FAF7F2] p-3.5 text-xs leading-relaxed text-[#53434A]">
                            {uniqueTaskTypes.map((taskType) => {
                              const cat = getTaskCategoryMeta(taskType);
                              const summary =
                                TASK_TIER_EVIDENCE_SUMMARIES[taskType];
                              return (
                                <li key={`bench-${taskType}`}>
                                  <span className="font-medium text-[#2A0818]">
                                    {cat.label}:
                                  </span>{" "}
                                  {summary.primaryBenchmarks.join(", ")}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </dd>
                  </div>

                  <div>
                    <dt className="font-semibold text-[#2A0818]">
                      Model selection rationale
                    </dt>
                    <dd className="mt-1">
                      <ul className="mt-1.5 space-y-2">
                        {results.workloadResults.map((wr) => (
                          <li key={`rationale-${wr.workloadId}`}>
                            {buildWorkloadSelectionRationale(wr)}
                          </li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Secondary technical details kept collapsed by default */}
            <div className="space-y-3 border-t border-[#2A0818]/10 pt-5">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  aria-expanded={showRatesAndSources}
                  onClick={() => setShowRatesAndSources((prev) => !prev)}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#2A0818]/18 bg-[#FAF7F2] px-4 text-sm font-medium text-[#2A0818] transition-colors hover:border-[#2A0818]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
                >
                  {showRatesAndSources
                    ? "Hide published pricing & sources"
                    : "View published pricing & sources"}
                  <ChevronDownIcon
                    className={`h-4 w-4 transition-transform duration-150 ${
                      showRatesAndSources ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <button
                  type="button"
                  aria-expanded={showAlternatives}
                  onClick={() => setShowAlternatives((prev) => !prev)}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#2A0818]/18 bg-[#FAF7F2] px-4 text-sm font-medium text-[#2A0818] transition-colors hover:border-[#2A0818]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
                >
                  {showAlternatives
                    ? "Hide other models compared"
                    : "Compare other evaluated models"}
                  <ChevronDownIcon
                    className={`h-4 w-4 transition-transform duration-150 ${
                      showAlternatives ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              {showRatesAndSources && (
                <div className="mt-4 overflow-x-auto rounded-xl border border-[#2A0818]/12">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-[#2A0818]/12 bg-[#FAF7F2] text-[#53434A]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Model</th>
                        <th className="px-4 py-3 font-medium">Input / 1M</th>
                        <th className="px-4 py-3 font-medium">Output / 1M</th>
                        <th className="px-4 py-3 font-medium">
                          Caching &amp; batch
                        </th>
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
                            {adjustedModelIds.has(record.modelId) && (
                              <span className="mt-0.5 block text-xs font-normal text-[#9E1C2B]">
                                Standard rate shown; conditional multiplier applied in estimate.
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums text-[#1C1216]">
                            {formatTokenRatePer1M(record.inputPricePer1M)}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums text-[#1C1216]">
                            {formatTokenRatePer1M(record.outputPricePer1M)}
                          </td>
                          <td className="px-4 py-3 text-[#53434A]">
                            {record.supportsCaching && record.cache
                              ? record.cache.minCacheTokens !== null
                                ? `Caching from ${record.cache.minCacheTokens.toLocaleString()} tokens`
                                : "Caching minimum not published"
                              : "No caching"}
                            {" · "}
                            {record.supportsBatch
                              ? `${record.batchDiscountPercent ?? 0}% batch discount`
                              : "No batch discount"}
                          </td>
                          <td className="px-4 py-3">
                            <a
                              href={record.officialPricingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-medium text-[#B5174D] underline-offset-4 hover:underline"
                            >
                              Official pricing
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {showAlternatives && (
                <div className="pt-2">
                  <ModelAlternatives workloads={results.workloadResults} />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A0818]/10 pt-4 text-xs text-[#706067]">
              <span>
                Provider rates checked{" "}
                {formatCatalogDatePlain(results.pricingCatalogCheckedAt)}.
              </span>
              {persistenceWarning && <span>{persistenceWarning}</span>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
