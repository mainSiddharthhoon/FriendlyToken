"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { PortfolioOptimizationResult } from "@/types/results";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { formatUsdCompact } from "@/lib/utils/currency";
import { Card } from "@/components/ui/Card";

gsap.registerPlugin(useGSAP);

interface CostComparisonChartProps {
  results: PortfolioOptimizationResult;
}

export function CostComparisonChart({ results }: CostComparisonChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const maxSpend = Math.max(1, results.portfolioCurrentCost);
  const optimizedPct = Math.max(
    1.5,
    (results.portfolioOptimizedCost / maxSpend) * 100
  );

  const preSavingsPct =
    results.portfolioCurrentCost > 0
      ? (results.portfolioPreMeterlineSavings / results.portfolioCurrentCost) *
        100
      : 0;

  useGSAP(
    () => {
      if (reducedMotion) return;
      gsap.from(".comparison-bar-fill", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });
    },
    {
      scope: chartRef,
      dependencies: [
        reducedMotion,
        results.fixtureId,
        results.portfolioCurrentCost,
        results.portfolioOptimizedCost,
      ],
    }
  );

  return (
    <Card ref={chartRef} tone="paper" className="h-full p-6 sm:p-8">
      <div className="border-b border-[#2A0818]/10 pb-4">
        <h4 className="font-display text-xl font-normal text-[#2A0818] sm:text-2xl">
          Monthly spend comparison
        </h4>
      </div>

      <div className="mt-6 space-y-5">
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <span className="text-[15px] font-medium text-[#2A0818]">
              Current cost
            </span>
            <span className="font-mono text-base font-semibold text-[#1C1216] tabular-nums">
              {formatUsdCompact(results.portfolioCurrentCost)} / mo
            </span>
          </div>
          <div className="h-5 w-full overflow-hidden rounded-lg bg-[#FAF7F2]">
            <div
              className="comparison-bar-fill h-full rounded-lg bg-[#2A0818]"
              style={{ width: "100%" }}
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <span className="text-[15px] font-medium text-[#156E6C]">
              Optimised cost
            </span>
            <div className="flex items-baseline gap-2.5">
              <span className="rounded-full bg-[#156E6C]/12 px-2.5 py-0.5 font-mono text-xs font-medium text-[#156E6C] tabular-nums">
                -{preSavingsPct.toFixed(0)}%
              </span>
              <span className="font-mono text-base font-semibold text-[#156E6C] tabular-nums">
                {formatUsdCompact(results.portfolioOptimizedCost)} / mo
              </span>
            </div>
          </div>
          <div className="h-5 w-full overflow-hidden rounded-lg bg-[#FAF7F2]">
            <div
              className="comparison-bar-fill h-full rounded-lg bg-[#156E6C]"
              style={{ width: `${Math.min(100, optimizedPct)}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
