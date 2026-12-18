"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { PortfolioOptimizationResult } from "@/types/results";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { formatUsdCompact } from "@/lib/utils/currency";
import { Card } from "@/components/ui/Card";

gsap.registerPlugin(useGSAP);

interface SavingsWaterfallProps {
  results: PortfolioOptimizationResult;
}

export function SavingsWaterfall({ results }: SavingsWaterfallProps) {
  const wfRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const wf = results.portfolioWaterfall;

  const levers = [
    {
      label: "Model change",
      amount: wf.downgradeSavings,
      color: "bg-[#B5174D]",
    },
    {
      label: "Caching",
      amount: wf.cachingSavings,
      color: "bg-[#156E6C]",
    },
    {
      label: "Batch processing",
      amount: wf.batchSavings,
      color: "bg-[#684B8C]",
    },
    {
      label: "Routing",
      amount: wf.routingSavings,
      color: "bg-[#C89226]",
    },
  ];

  const maxAbs = Math.max(1, ...levers.map((b) => Math.abs(b.amount)));

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.from(".wf-bar-fill", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.55,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform",
      });
    },
    {
      scope: wfRef,
      dependencies: [
        reducedMotion,
        results.fixtureId,
        results.portfolioCurrentCost,
        results.portfolioPreMeterlineSavings,
      ],
    }
  );

  return (
    <Card ref={wfRef} tone="paper" className="h-full p-6 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#2A0818]/10 pb-4">
        <h4 className="font-display text-xl font-normal text-[#2A0818] sm:text-2xl">
          Savings breakdown
        </h4>
        <span className="font-mono text-sm font-semibold text-[#B5174D] tabular-nums">
          {formatUsdCompact(results.portfolioPreMeterlineSavings)} / mo total
        </span>
      </div>

      <div className="mt-6 space-y-4">
        {levers.map((bar) => {
          const isNegative = bar.amount < 0;
          const widthPct =
            bar.amount === 0
              ? 0
              : Math.max(3, Math.round((Math.abs(bar.amount) / maxAbs) * 100));

          return (
            <div key={bar.label} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[15px] font-medium text-[#2A0818]">
                  {bar.label}
                </span>
                <span
                  className={`font-mono text-[15px] font-semibold tabular-nums ${
                    isNegative
                      ? "text-[#B42334]"
                      : bar.amount > 0
                        ? "text-[#1C1216]"
                        : "text-[#8A7A80]"
                  }`}
                >
                  {bar.amount > 0
                    ? `+${formatUsdCompact(bar.amount)}`
                    : formatUsdCompact(bar.amount)}
                </span>
              </div>

              <div className="h-3 w-full overflow-hidden rounded-full bg-[#FAF7F2]">
                <div
                  className={`wf-bar-fill h-full rounded-full ${
                    isNegative ? "bg-[#B42334]" : bar.color
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
