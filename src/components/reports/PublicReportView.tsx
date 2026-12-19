"use client";

import { useState } from "react";
import Link from "next/link";
import type { PublicReportData } from "@/types/results";
import { ArrowRightIcon, CheckIcon, CopyIcon } from "@/components/ui/Icons";
import { ResultsSection } from "@/components/results/ResultsSection";

interface PublicReportViewProps {
  report: PublicReportData;
}

export function PublicReportView({ report }: PublicReportViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-[#FAF7F2]">
      <section className="border-b border-[#FAF7F2]/12 bg-[#260614] py-12 text-[#FAF7F2] sm:py-16">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-end sm:px-6 lg:px-8">
          <div className="min-w-0">
            <span className="inline-block rounded-full border border-[#E9C87B]/35 bg-[#E9C87B]/12 px-3 py-0.5 text-xs font-medium text-[#E9C87B]">
              {report.isDemoFixture ? "Sample report" : "Saved report"}
            </span>
            <h1 className="font-display mt-3 text-3xl font-normal leading-tight tracking-[-0.02em] text-[#FAF7F2] text-balance sm:text-5xl">
              {report.title}
            </h1>
            <p className="mt-2.5 max-w-2xl text-[16px] leading-relaxed text-[#D7C7CE]">
              {report.summaryNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#FAF7F2]/25 bg-[#FAF7F2]/8 px-5 text-sm font-medium text-[#FAF7F2] transition-colors hover:border-[#FAF7F2]/45 hover:bg-[#FAF7F2]/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9C87B]"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-4 w-4 text-[#E9C87B]" />
                  Link copied
                </>
              ) : (
                <>
                  <CopyIcon className="h-4 w-4" />
                  Copy share link
                </>
              )}
            </button>

            <Link
              href="/#optimizer"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#B5174D] px-6 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#96103E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9C87B]"
            >
              Analyse my costs
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ResultsSection
          workloads={report.workloads}
          results={report.results}
          showLeadCapture={false}
          showDemoBanner={false}
        />
      </div>
    </div>
  );
}
