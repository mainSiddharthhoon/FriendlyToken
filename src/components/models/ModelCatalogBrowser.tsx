"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MODEL_REGISTRY, PROVIDER_IDS } from "@/lib/models/model-registry";
import { getPricingByModelId } from "@/lib/pricing/model-prices";
import { PROVIDER_DISPLAY_NAMES } from "@/types/configuration";
import type { ProviderId } from "@/types/models";
import type { PricingRecord } from "@/types/pricing";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { formatTokenRatePer1M } from "@/lib/utils/currency";
import { formatCompactTokens } from "@/lib/utils/formatting";
import { ChevronDownIcon } from "@/components/ui/Icons";

gsap.registerPlugin(useGSAP);

type ProviderFilter = ProviderId | "all";

const MODEL_COUNTS_BY_PROVIDER: Record<string, number> = (() => {
  const counts: Record<string, number> = { all: MODEL_REGISTRY.length };
  for (const pid of PROVIDER_IDS) {
    counts[pid] = MODEL_REGISTRY.filter((m) => m.providerId === pid).length;
  }
  return counts;
})();

function formatCachingNote(pricing: PricingRecord | undefined): string {
  if (!pricing?.supportsCaching || !pricing.cache) {
    return "No caching";
  }
  if (pricing.cache.minCacheTokens === null) {
    return "Caching (floor unverified)";
  }
  return `Cache ≥ ${formatCompactTokens(pricing.cache.minCacheTokens)} tok`;
}

function formatBatchNote(pricing: PricingRecord | undefined): string {
  if (!pricing?.supportsBatch) {
    return "No batch";
  }
  if (!pricing.batchDiscountPercent || pricing.batchDiscountPercent <= 0) {
    return "Batch (0% discount)";
  }
  return `Batch -${pricing.batchDiscountPercent}%`;
}

export function ModelCatalogBrowser() {
  const [expanded, setExpanded] = useState(false);
  const [selectedProvider, setSelectedProvider] =
    useState<ProviderFilter>("openai");
  const panelRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash === "#models") {
        setExpanded(true);
      }
    };
    const openFromNavEvent = () => {
      setExpanded(true);
    };

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    window.addEventListener("friendlytoken-open-models", openFromNavEvent);
    return () => {
      window.removeEventListener("hashchange", openFromHash);
      window.removeEventListener("friendlytoken-open-models", openFromNavEvent);
    };
  }, []);

  useGSAP(
    () => {
      if (!expanded || reducedMotion || !panelRef.current) return;
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.3,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { scope: panelRef, dependencies: [expanded, selectedProvider, reducedMotion] }
  );

  const visibleEntries = useMemo(() => {
    const filtered =
      selectedProvider === "all"
        ? MODEL_REGISTRY
        : MODEL_REGISTRY.filter((m) => m.providerId === selectedProvider);

    return filtered.map((model) => ({
      model,
      pricing: getPricingByModelId(model.id, model.providerId),
    }));
  }, [selectedProvider]);

  return (
    <div
      id="models"
      className="mt-8 scroll-mt-24 rounded-2xl border border-[#2A0818]/14 bg-[#FFFFFF]"
    >
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="supported-models-panel"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-6 py-5 text-left transition-colors hover:bg-[#FAF7F2]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] sm:px-7"
      >
        <div>
          <span className="font-display block text-xl font-normal text-[#2A0818] sm:text-2xl">
            Supported models &amp; prices ({MODEL_REGISTRY.length})
          </span>
          <span className="mt-1 block text-sm text-[#53434A]">
            See available providers, standard token rates, context sizes, and
            caching/batch support.
          </span>
        </div>

        <span className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-[#2A0818]/16 bg-[#FAF7F2] px-4 text-xs font-medium text-[#2A0818]">
          <span>{expanded ? "Hide" : "Browse"}</span>
          <ChevronDownIcon
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {expanded && (
        <div
          id="supported-models-panel"
          className="border-t border-[#2A0818]/12 px-6 py-6 sm:px-7"
        >
          {/* Provider Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter models by provider"
            className="flex flex-wrap gap-2"
          >
            {PROVIDER_IDS.map((pid) => {
              const active = selectedProvider === pid;
              return (
                <button
                  key={pid}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setSelectedProvider(pid)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] ${
                    active
                      ? "bg-[#2A0818] text-[#FAF7F2]"
                      : "border border-[#2A0818]/16 bg-[#FAF7F2] text-[#53434A] hover:text-[#1C1216]"
                  }`}
                >
                  {PROVIDER_DISPLAY_NAMES[pid] ?? pid} ({MODEL_COUNTS_BY_PROVIDER[pid]})
                </button>
              );
            })}
            <button
              role="tab"
              type="button"
              aria-selected={selectedProvider === "all"}
              onClick={() => setSelectedProvider("all")}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] ${
                selectedProvider === "all"
                  ? "bg-[#2A0818] text-[#FAF7F2]"
                  : "border border-[#2A0818]/16 bg-[#FAF7F2] text-[#53434A] hover:text-[#1C1216]"
              }`}
            >
              All ({MODEL_COUNTS_BY_PROVIDER.all})
            </button>
          </div>

          {/* Model & Pricing Table */}
          <div
            ref={panelRef}
            className="mt-5 overflow-x-auto rounded-xl border border-[#2A0818]/12"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#2A0818]/12 bg-[#FAF7F2] text-[#53434A]">
                <tr>
                  <th className="px-4 py-3 font-medium">Model</th>
                  {selectedProvider === "all" && (
                    <th className="px-4 py-3 font-medium">Provider</th>
                  )}
                  <th className="px-4 py-3 font-medium">Input / 1M</th>
                  <th className="px-4 py-3 font-medium">Output / 1M</th>
                  <th className="px-4 py-3 font-medium">Context window</th>
                  <th className="px-4 py-3 font-medium">Optimisation support</th>
                  <th className="px-4 py-3 font-medium">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A0818]/10 bg-[#FFFFFF]">
                {visibleEntries.map(({ model, pricing }) => (
                  <tr key={`${model.providerId}:${model.id}`}>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-[#2A0818]">
                          {model.displayName}
                        </span>
                        {model.availability === "preview" && (
                          <span className="rounded bg-[#F3EDE4] px-1.5 py-0.5 text-xs text-[#53434A]">
                            Preview
                          </span>
                        )}
                      </div>
                      <span
                        translate="no"
                        className="block font-mono text-xs text-[#706067]"
                      >
                        {model.id}
                      </span>
                    </td>

                    {selectedProvider === "all" && (
                      <td className="px-4 py-3.5 text-[#53434A]">
                        {PROVIDER_DISPLAY_NAMES[model.providerId] ??
                          model.providerId}
                      </td>
                    )}

                    <td className="px-4 py-3.5 font-mono text-[#1C1216] tabular-nums">
                      {pricing ? formatTokenRatePer1M(pricing.inputPricePer1M) : "—"}
                    </td>

                    <td className="px-4 py-3.5 font-mono text-[#1C1216] tabular-nums">
                      {pricing ? formatTokenRatePer1M(pricing.outputPricePer1M) : "—"}
                    </td>

                    <td className="px-4 py-3.5 font-mono text-[#53434A] tabular-nums">
                      {formatCompactTokens(model.contextWindow)}
                    </td>

                    <td className="px-4 py-3.5 text-[#53434A]">
                      {formatCachingNote(pricing)} · {formatBatchNote(pricing)}
                    </td>

                    <td className="px-4 py-3.5">
                      <a
                        href={pricing?.officialPricingUrl ?? model.pricingUrl ?? model.documentationUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[#B5174D] underline-offset-4 hover:underline"
                      >
                        Pricing
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-xs text-[#706067]">
            Standard API rates shown in USD per million tokens.
          </p>
        </div>
      )}
    </div>
  );
}
