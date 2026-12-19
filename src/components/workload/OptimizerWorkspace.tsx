"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { PortfolioOptimizationResult } from "@/types/results";
import type { WorkloadLineInput } from "@/types/workload";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ResultsSection } from "@/components/results/ResultsSection";
import { ModelCatalogBrowser } from "@/components/models/ModelCatalogBrowser";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { WorkloadForm } from "./WorkloadForm";

gsap.registerPlugin(useGSAP);

interface ReportPersistenceMeta {
  reportId: string | null;
  publicId: string | null;
  createdAt: string | null;
  persisted: boolean;
  persistenceWarning?: string | null;
}

export function OptimizerWorkspace() {
  const [activeTab, setActiveTab] = useState<"input" | "results">("input");
  const [submittedWorkloads, setSubmittedWorkloads] = useState<
    WorkloadLineInput[]
  >([]);
  const [calculatedResults, setCalculatedResults] =
    useState<PortfolioOptimizationResult | null>(null);
  const [reportMeta, setReportMeta] = useState<ReportPersistenceMeta | null>(
    null
  );
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculateError, setCalculateError] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const sectionTopRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !panelRef.current) return;
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { scope: panelRef, dependencies: [activeTab, reducedMotion] }
  );

  const handleOptimize = async (lines: WorkloadLineInput[]) => {
    setIsCalculating(true);
    setCalculateError(null);

    try {
      const response = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workloads: lines }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        results?: PortfolioOptimizationResult;
        reportId?: string | null;
        publicId?: string | null;
        createdAt?: string | null;
        persisted?: boolean;
        persistenceWarning?: string | null;
      };

      if (!response.ok || !data.ok || !data.results) {
        setCalculateError(
          data.error ??
            "Could not calculate optimisation results. Check your workload fields and try again."
        );
        return;
      }

      setSubmittedWorkloads(lines);
      setCalculatedResults(data.results);
      setReportMeta({
        reportId: data.reportId ?? null,
        publicId: data.publicId ?? null,
        createdAt: data.createdAt ?? null,
        persisted: Boolean(data.persisted),
        persistenceWarning: data.persistenceWarning ?? null,
      });
      setActiveTab("results");

      sectionTopRef.current?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    } catch {
      setCalculateError(
        "Network error reaching the calculation service. Check your connection and try again."
      );
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <section
      ref={sectionTopRef}
      id="optimizer"
      className="scroll-mt-20 border-b border-[#2A0818]/12 bg-[#F3EDE4] py-16 text-[#1C1216] sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 border-b border-[#2A0818]/14 pb-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-[2.25rem] font-normal leading-[1.08] tracking-[-0.02em] text-[#2A0818] text-balance sm:text-[2.75rem]">
              Cost optimiser
            </h2>
            <p className="mt-2 text-[17px] text-[#53434A]">
              Enter your AI workloads to estimate monthly and annual savings.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Workspace view"
            className="inline-flex self-start rounded-full border border-[#2A0818]/18 bg-[#FFFFFF] p-1.5 shadow-sm md:self-auto"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "input"}
              onClick={() => setActiveTab("input")}
              className={`cursor-pointer rounded-full px-5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] ${
                activeTab === "input"
                  ? "bg-[#2A0818] text-[#FAF7F2]"
                  : "text-[#53434A] hover:text-[#1C1216]"
              }`}
            >
              1. Workloads
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "results"}
              onClick={() => setActiveTab("results")}
              className={`cursor-pointer rounded-full px-5 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] ${
                activeTab === "results"
                  ? "bg-[#2A0818] text-[#FAF7F2]"
                  : "text-[#53434A] hover:text-[#1C1216]"
              }`}
            >
              2. Results
              {submittedWorkloads.length > 0
                ? ` (${submittedWorkloads.length})`
                : ""}
            </button>
          </div>
        </div>

        <div ref={panelRef} className="mt-7">
          {activeTab === "input" ? (
            <WorkloadForm
              isSubmitting={isCalculating}
              submitError={calculateError}
              onOptimize={handleOptimize}
            />
          ) : calculatedResults ? (
            <div className="space-y-6">
              <div>
                <button
                  type="button"
                  onClick={() => setActiveTab("input")}
                  className="cursor-pointer text-[15px] font-medium text-[#B5174D] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
                >
                  ← Edit workloads
                </button>
              </div>
              <ResultsSection
                workloads={submittedWorkloads}
                results={calculatedResults}
                reportId={reportMeta?.reportId}
                publicId={reportMeta?.publicId}
                persisted={reportMeta?.persisted}
                persistenceWarning={reportMeta?.persistenceWarning}
              />
            </div>
          ) : (
            <Card
              tone="paper"
              className="flex flex-col items-center justify-center p-10 text-center sm:p-12"
            >
              <h3 className="font-display text-2xl font-normal text-[#2A0818] sm:text-3xl">
                No results yet
              </h3>
              <p className="mt-2 max-w-md text-[16px] text-[#53434A]">
                Configure at least one workload and click{" "}
                <strong className="font-medium text-[#2A0818]">
                  Calculate savings
                </strong>{" "}
                to generate your report.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setActiveTab("input")}
                >
                  Configure workloads
                  <ArrowRightIcon className="h-4 w-4" />
                </Button>
                <Link
                  href="/report/demo-saas-support"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-[#2A0818]/22 bg-[#FFFFFF] px-5 text-sm font-medium text-[#2A0818] transition-colors hover:border-[#2A0818]/45 hover:bg-[#FAF7F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
                >
                  View sample report
                </Link>
              </div>
            </Card>
          )}
        </div>

        <ModelCatalogBrowser />
      </div>
    </section>
  );
}
