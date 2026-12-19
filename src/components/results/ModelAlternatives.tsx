"use client";

import { useState } from "react";
import type { WorkloadOptimizationResult } from "@/types/results";
import { PROVIDER_DISPLAY_NAMES } from "@/types/configuration";
import {
  formatModelTierBadge,
  humanizeConfigurationText,
  humanizeTradeOffText,
} from "@/lib/reports/plain-english";
import {
  formatTokenRatePer1M,
  formatUsdCompact,
} from "@/lib/utils/currency";

interface ModelAlternativesProps {
  workloads: WorkloadOptimizationResult[];
}

export function ModelAlternatives({ workloads }: ModelAlternativesProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const safeIndex = selectedIndex < workloads.length ? selectedIndex : 0;
  const activeWorkload = workloads[safeIndex];

  if (!activeWorkload) return null;

  return (
    <div className="space-y-4">
      {workloads.length > 1 && (
        <div
          role="tablist"
          aria-label="Select workload for evaluated alternatives"
          className="flex flex-wrap gap-2"
        >
          {workloads.map((w, idx) => (
            <button
              key={w.workloadId}
              role="tab"
              type="button"
              aria-selected={idx === safeIndex}
              onClick={() => setSelectedIndex(idx)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] ${
                idx === safeIndex
                  ? "bg-[#2A0818] text-[#FAF7F2]"
                  : "border border-[#2A0818]/18 bg-[#FAF7F2] text-[#53434A] hover:text-[#1C1216]"
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      )}

      {activeWorkload.alternatives.length === 0 ? (
        <p className="text-sm text-[#53434A]">
          No additional replacement candidates passed quality and token limits
          for this workload.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {activeWorkload.alternatives.slice(0, 3).map((alt, idx) => (
            <div
              key={`${activeWorkload.workloadId}-${alt.modelId}`}
              className={`flex flex-col justify-between rounded-xl border p-5 ${
                idx === 0
                  ? "border-[#2A0818]/25 bg-[#FAF7F2]"
                  : "border-[#2A0818]/12 bg-[#FFFFFF]"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-medium text-[#706067]">
                      {PROVIDER_DISPLAY_NAMES[alt.providerId] ?? alt.providerId}
                    </span>
                    <h5 className="font-display mt-0.5 text-xl font-normal text-[#2A0818]">
                      {alt.displayName}
                    </h5>
                  </div>
                  <span className="rounded-full border border-[#2A0818]/14 bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-medium text-[#53434A]">
                    {formatModelTierBadge(alt.taskTier)}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between border-y border-[#2A0818]/10 py-2.5">
                  <span className="font-display text-2xl font-medium text-[#2A0818] tabular-nums">
                    {formatUsdCompact(alt.estimatedMonthlyCost)}
                    <span className="font-sans text-xs font-normal text-[#706067]">
                      /mo
                    </span>
                  </span>
                  <span
                    translate="no"
                    className="font-mono text-xs text-[#53434A] tabular-nums"
                  >
                    {formatTokenRatePer1M(alt.inputPricePer1M)} /{" "}
                    {formatTokenRatePer1M(alt.outputPricePer1M)}
                  </span>
                </div>

                <p className="mt-2.5 text-xs font-medium text-[#156E6C]">
                  {humanizeConfigurationText(alt.configurationLabel)}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#53434A]">
                  {humanizeTradeOffText(alt.mainTradeOff)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
