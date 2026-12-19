"use client";

import { useState } from "react";
import Link from "next/link";
import type { PortfolioOptimizationResult } from "@/types/results";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { formatUsdCompact } from "@/lib/utils/currency";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowRightIcon, ShieldCheckIcon } from "@/components/ui/Icons";
import { PriceAlertSignup } from "@/components/leads/PriceAlertSignup";

interface MeterlineCTAProps {
  results: PortfolioOptimizationResult;
  trackedModelIds: string[];
  canSaveReport?: boolean;
  isPublicReport?: boolean;
}

export function MeterlineCTA({
  results,
  trackedModelIds,
  canSaveReport = false,
  isPublicReport = false,
}: MeterlineCTAProps) {
  const [noteVisible, setNoteVisible] = useState(false);
  const reducedMotion = useReducedMotion();

  const showEfficient = results.portfolioPreMeterlineSavings < 50;
  const showMeterline = results.portfolioWaterfall.meterlineSavings > 0;
  const isHighSavings = results.portfolioTotalSavingsWithMeterline > 1000;

  if (!showEfficient && !showMeterline) {
    return null;
  }

  const handleExploreMeterline = () => {
    setNoteVisible(true);
    if (!canSaveReport) return;

    const section = document.getElementById("save-report-section");
    section?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "center",
    });

    const emailInput = document.getElementById("save-report-email");
    if (emailInput instanceof HTMLInputElement) {
      window.setTimeout(() => {
        emailInput.focus({ preventScroll: true });
      }, reducedMotion ? 0 : 350);
    }
  };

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
                Shown separately from provider savings using an assumed 20%
                committed-capacity discount (estimated assumption; commercial
                terms require confirmation).
              </p>
            </div>

            {isHighSavings && (
              <div className="flex flex-col items-start gap-2.5 lg:items-end shrink-0">
                {canSaveReport ? (
                  <Button
                    variant="light"
                    size="md"
                    onClick={handleExploreMeterline}
                  >
                    Save report for Meterline review
                    <ArrowRightIcon className="h-4 w-4" />
                  </Button>
                ) : isPublicReport ? (
                  <Link
                    href="/#optimizer"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#FAF7F2] px-5 text-sm font-medium text-[#260614] transition-colors hover:bg-[#EFE7DC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9C87B]"
                  >
                    Run your own analysis
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                ) : (
                  <Button
                    variant="light"
                    size="md"
                    onClick={() => setNoteVisible(true)}
                  >
                    Explore Meterline
                    <ArrowRightIcon className="h-4 w-4" />
                  </Button>
                )}

                {noteVisible && (
                  <p className="max-w-xs text-xs leading-relaxed text-[#E9C87B] lg:text-right">
                    {canSaveReport
                      ? "Saving your report keeps this analysis on hand for a potential Meterline discussion. Committed capacity is not guaranteed."
                      : "Report saving is unavailable in this session. Committed-capacity pricing remains an estimated 20% assumption."}
                  </p>
                )}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
