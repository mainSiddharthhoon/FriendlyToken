"use client";

import { useState } from "react";
import type { PortfolioOptimizationResult } from "@/types/results";
import { formatUsdCompact } from "@/lib/utils/currency";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowRightIcon, ShieldCheckIcon } from "@/components/ui/Icons";
import { PriceAlertSignup } from "@/components/leads/PriceAlertSignup";

interface MeterlineCTAProps {
  results: PortfolioOptimizationResult;
  trackedModelIds: string[];
}

export function MeterlineCTA({ results, trackedModelIds }: MeterlineCTAProps) {
  const [infoExpanded, setInfoExpanded] = useState(false);

  const showEfficient = results.portfolioPreMeterlineSavings < 50;
  const showMeterline = results.portfolioWaterfall.meterlineSavings > 0;
  const isHighSavings = results.portfolioTotalSavingsWithMeterline > 1000;

  if (!showEfficient && !showMeterline) {
    return null;
  }

  return (
    <div className="space-y-5">
      {showEfficient && (
        <Card
          tone="paper"
          className="border-l-4 border-l-[#156E6C] bg-[#F6FAFA] p-6 sm:p-7"
        >
          <div className="flex items-start gap-4">
            <ShieldCheckIcon className="mt-1 h-5 w-5 shrink-0 text-[#156E6C]" />
            <div className="flex-1">
              <h4 className="font-display text-2xl font-normal text-[#2A0818]">
                Your stack is already efficient.
              </h4>
              <p className="mt-1.5 text-[15.5px] leading-relaxed text-[#53434A]">
                Additional model, caching, or batch changes save less than{" "}
                <strong className="font-medium text-[#2A0818]">
                  $50/month
                </strong>{" "}
                ({formatUsdCompact(results.portfolioPreMeterlineSavings)}/month).
              </p>
              <div className="mt-4">
                <PriceAlertSignup trackedModelIds={trackedModelIds} />
              </div>
            </div>
          </div>
        </Card>
      )}

      {showMeterline && (
        <Card
          tone={isHighSavings ? "burgundy" : "paper"}
          className="p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p
                className={`text-[15px] font-medium ${
                  isHighSavings ? "text-[#E9C87B]" : "text-[#8C5B0A]"
                }`}
              >
                Additional estimated savings with Meterline
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <span
                  className={`font-display text-3xl font-normal tabular-nums sm:text-4xl ${
                    isHighSavings ? "text-[#FAF7F2]" : "text-[#2A0818]"
                  }`}
                >
                  +{formatUsdCompact(results.portfolioWaterfall.meterlineSavings)}
                  /mo
                </span>
                <span
                  className={`font-mono text-sm tabular-nums ${
                    isHighSavings ? "text-[#D7C7CE]" : "text-[#53434A]"
                  }`}
                >
                  ({formatUsdCompact(results.portfolioMeterlineCost)}/mo final
                  bill · {formatUsdCompact(results.portfolioTotalSavingsWithMeterline)}
                  /mo combined savings)
                </span>
              </div>
              <p
                className={`mt-2.5 text-[15px] leading-relaxed ${
                  isHighSavings ? "text-[#D7C7CE]" : "text-[#53434A]"
                }`}
              >
                Shown separately from normal optimisation using an assumed flat
                20% committed-capacity discount (assignment assumption;
                commercial terms require confirmation).
              </p>
            </div>

            {isHighSavings && (
              <div className="shrink-0">
                {infoExpanded ? (
                  <p className="max-w-xs rounded-xl border border-[#E9C87B]/35 bg-[#FAF7F2]/10 px-4 py-3 text-sm text-[#E9C87B]">
                    Meterline capacity inquiries are planned for the next
                    release.
                  </p>
                ) : (
                  <Button
                    variant="light"
                    size="md"
                    onClick={() => setInfoExpanded(true)}
                  >
                    Explore Meterline
                    <ArrowRightIcon className="h-4 w-4" />
                  </Button>
                )}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
