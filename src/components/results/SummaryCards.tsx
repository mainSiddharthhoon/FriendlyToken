"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { PortfolioOptimizationResult } from "@/types/results";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { formatUsdCompact } from "@/lib/utils/currency";

gsap.registerPlugin(useGSAP);

interface SummaryCardsProps {
  results: PortfolioOptimizationResult;
}

export function SummaryCards({ results }: SummaryCardsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const savingsPercent =
    results.portfolioCurrentCost > 0
      ? Math.round(
          (results.portfolioPreMeterlineSavings /
            results.portfolioCurrentCost) *
            100
        )
      : 0;

  const annualSavings = results.portfolioPreMeterlineSavings * 12;

  const metrics = [
    {
      id: "current",
      label: "Current monthly cost",
      target: results.portfolioCurrentCost,
      sublabel: "Standard pricing before discounts",
      barClass: "bg-[#2A0818]",
      valueClass: "text-[#1C1216]",
    },
    {
      id: "optimized",
      label: "Optimised monthly cost",
      target: results.portfolioOptimizedCost,
      sublabel: "After recommended changes",
      barClass: "bg-[#156E6C]",
      valueClass: "text-[#156E6C]",
    },
    {
      id: "monthly-savings",
      label: "Monthly savings",
      target: results.portfolioPreMeterlineSavings,
      sublabel:
        savingsPercent > 0
          ? `${savingsPercent}% lower monthly bill`
          : "Already near lowest pricing",
      barClass: "bg-[#B5174D]",
      valueClass: "text-[#B5174D]",
    },
    {
      id: "annual-savings",
      label: "Annual savings",
      target: annualSavings,
      sublabel: "12 months at current traffic",
      barClass: "bg-[#C89226]",
      valueClass: "text-[#2A0818]",
    },
  ];

  useGSAP(
    () => {
      if (reducedMotion) return;

      const elements = gsap.utils.toArray<HTMLElement>(".metric-counter");
      elements.forEach((el) => {
        const target = Number(el.dataset.target ?? "0");
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: target,
          duration: 0.7,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = formatUsdCompact(proxy.val);
          },
        });
      });
    },
    {
      scope: containerRef,
      dependencies: [
        reducedMotion,
        results.fixtureId,
        results.portfolioCurrentCost,
        results.portfolioOptimizedCost,
        results.portfolioPreMeterlineSavings,
      ],
    }
  );

  return (
    <section aria-labelledby="spending-summary-heading">
      <h3
        id="spending-summary-heading"
        className="font-display mb-4 text-2xl font-normal text-[#2A0818] sm:text-[1.75rem]"
      >
        What am I spending?
      </h3>

      <div
        ref={containerRef}
        className="grid gap-px overflow-hidden rounded-2xl border border-[#2A0818]/14 bg-[#2A0818]/12 sm:grid-cols-2 xl:grid-cols-4"
      >
        {metrics.map((metric) => (
          <div
            key={metric.id}
            className="flex flex-col justify-between bg-[#FFFFFF] p-6 sm:p-7"
          >
            <div>
              <span
                className={`mb-4 block h-1 w-10 rounded-full ${metric.barClass}`}
                aria-hidden="true"
              />
              <p className="text-[15px] font-medium text-[#53434A]">
                {metric.label}
              </p>
              <p
                data-target={metric.target}
                className={`metric-counter font-display mt-3 text-[2.5rem] font-normal leading-none tracking-tight tabular-nums sm:text-[3rem] ${metric.valueClass}`}
              >
                {formatUsdCompact(metric.target)}
              </p>
            </div>
            <p className="mt-4 text-sm text-[#706067]">{metric.sublabel}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
