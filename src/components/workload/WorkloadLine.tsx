"use client";

import { useMemo, useState } from "react";
import { MODEL_REGISTRY, PROVIDER_IDS } from "@/lib/models/model-registry";
import { getPricingByModelId } from "@/lib/pricing/model-prices";
import { PROVIDER_DISPLAY_NAMES } from "@/types/configuration";
import type { ProviderId, TaskType } from "@/types/models";
import {
  QUALITY_REQUIREMENT_OPTIONS,
  TASK_TYPE_OPTIONS,
  type QualityRequirement,
  type WorkloadLineInput,
  type WorkloadValidationErrors,
} from "@/types/workload";
import { formatTokenRatePer1M } from "@/lib/utils/currency";
import { clampPercentage } from "@/lib/utils/formatting";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ChevronDownIcon, InfoIcon, TrashIcon } from "@/components/ui/Icons";

interface WorkloadLineProps {
  index: number;
  line: WorkloadLineInput;
  errors: WorkloadValidationErrors;
  canRemove: boolean;
  onChange: (updated: WorkloadLineInput) => void;
  onRemove: () => void;
}

export function WorkloadLine({
  index,
  line,
  errors,
  canRemove,
  onChange,
  onRemove,
}: WorkloadLineProps) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [openTip, setOpenTip] = useState<
    "task" | "quality" | "caching" | "batch" | null
  >(null);

  const hasAdvancedError = Boolean(
    errors.repeatedInputPercent || errors.batchEligiblePercent
  );
  const isAdvancedVisible = advancedOpen || hasAdvancedError;

  const providerModels = useMemo(
    () => MODEL_REGISTRY.filter((m) => m.providerId === line.providerId),
    [line.providerId]
  );

  const selectedPricing = useMemo(
    () => getPricingByModelId(line.modelId, line.providerId),
    [line.modelId, line.providerId]
  );

  const handleProviderChange = (nextProvider: ProviderId) => {
    const models = MODEL_REGISTRY.filter((m) => m.providerId === nextProvider);
    onChange({
      ...line,
      providerId: nextProvider,
      modelId: models[0]?.id ?? "",
    });
  };

  const handleNumberChange = (
    field: "monthlyRequests" | "avgInputTokens" | "avgOutputTokens",
    rawValue: string
  ) => {
    if (rawValue === "") {
      onChange({ ...line, [field]: 0 });
      return;
    }
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    onChange({ ...line, [field]: Math.max(0, Math.round(parsed)) });
  };

  const toggleTip = (key: "task" | "quality" | "caching" | "batch") => {
    setOpenTip((prev) => (prev === key ? null : key));
  };

  return (
    <Card
      tone="paper"
      className="workload-line-card p-6 transition-colors duration-150 hover:border-[#2A0818]/24 sm:p-7"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-[#2A0818]/10 pb-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2A0818] font-mono text-xs font-semibold text-[#FAF7F2]">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <label htmlFor={`workload-${line.id}-label`} className="sr-only">
              Workload name
            </label>
            <input
              id={`workload-${line.id}-label`}
              name={`workload-${line.id}-label`}
              type="text"
              autoComplete="off"
              value={line.label}
              onChange={(e) => onChange({ ...line, label: e.target.value })}
              placeholder="Workload name (e.g. Support Assistant…)"
              className="font-display w-full rounded-lg bg-transparent px-1.5 py-0.5 text-xl font-medium text-[#2A0818] placeholder:text-[#8A7A80] focus-visible:bg-[#FAF7F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] sm:text-2xl"
            />
            {errors.label && (
              <p className="mt-1 text-sm font-medium text-[#B42334]" role="alert">
                {errors.label}
              </p>
            )}
          </div>
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove workload ${line.label || index + 1}`}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#2A0818]/15 bg-[#FFFFFF] px-3.5 text-xs font-medium text-[#53434A] transition-colors hover:border-[#B42334]/45 hover:text-[#B42334] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B42334]"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {/* Primary Inputs */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Select
          id={`workload-${line.id}-provider`}
          name={`workload-${line.id}-provider`}
          label="Provider"
          value={line.providerId}
          onChange={(e) => handleProviderChange(e.target.value as ProviderId)}
        >
          {PROVIDER_IDS.map((pid) => (
            <option key={pid} value={pid}>
              {PROVIDER_DISPLAY_NAMES[pid] ?? pid}
            </option>
          ))}
        </Select>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor={`workload-${line.id}-model`}
              className="text-[15px] font-medium text-[#2A0818]"
            >
              Model
            </label>
            {selectedPricing && (
              <span
                translate="no"
                className="font-mono text-xs text-[#706067] tabular-nums"
              >
                {formatTokenRatePer1M(selectedPricing.inputPricePer1M)} /{" "}
                {formatTokenRatePer1M(selectedPricing.outputPricePer1M)} per 1M
              </span>
            )}
          </div>
          <Select
            id={`workload-${line.id}-model`}
            name={`workload-${line.id}-model`}
            value={line.modelId}
            error={errors.modelId}
            onChange={(e) => onChange({ ...line, modelId: e.target.value })}
          >
            {providerModels.map((model) => (
              <option key={model.id} value={model.id}>
                {model.displayName}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <div className="mb-1.5 flex items-center gap-1.5">
            <label
              htmlFor={`workload-${line.id}-task`}
              className="text-[15px] font-medium text-[#2A0818]"
            >
              Task type
            </label>
            <button
              type="button"
              aria-expanded={openTip === "task"}
              aria-label="Explain task type"
              onClick={() => toggleTip("task")}
              className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#706067] hover:bg-[#2A0818]/10 hover:text-[#2A0818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
            >
              <InfoIcon className="h-3.5 w-3.5" />
            </button>
          </div>
          <Select
            id={`workload-${line.id}-task`}
            name={`workload-${line.id}-task`}
            value={line.taskType}
            onChange={(e) =>
              onChange({ ...line, taskType: e.target.value as TaskType })
            }
          >
            {TASK_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
          {openTip === "task" && (
            <p className="mt-2 rounded-lg border border-[#2A0818]/12 bg-[#FAF7F2] px-3 py-2 text-[13.5px] text-[#53434A]">
              Matches replacement models only on verified benchmarks for this
              specific task.
            </p>
          )}
        </div>
      </div>

      {/* Volume & Token Counts */}
      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        <Input
          id={`workload-${line.id}-requests`}
          name={`workload-${line.id}-requests`}
          label="Monthly requests"
          type="number"
          inputMode="numeric"
          min={1}
          step={1000}
          numeric
          placeholder="e.g. 200000…"
          value={line.monthlyRequests || ""}
          error={errors.monthlyRequests}
          onChange={(e) =>
            handleNumberChange("monthlyRequests", e.target.value)
          }
        />

        <Input
          id={`workload-${line.id}-input-tokens`}
          name={`workload-${line.id}-input-tokens`}
          label="Avg input tokens"
          type="number"
          inputMode="numeric"
          min={1}
          step={50}
          numeric
          placeholder="e.g. 3000…"
          value={line.avgInputTokens || ""}
          error={errors.avgInputTokens}
          onChange={(e) =>
            handleNumberChange("avgInputTokens", e.target.value)
          }
        />

        <Input
          id={`workload-${line.id}-output-tokens`}
          name={`workload-${line.id}-output-tokens`}
          label="Avg output tokens"
          type="number"
          inputMode="numeric"
          min={1}
          step={25}
          numeric
          placeholder="e.g. 500…"
          value={line.avgOutputTokens || ""}
          error={errors.avgOutputTokens}
          onChange={(e) =>
            handleNumberChange("avgOutputTokens", e.target.value)
          }
        />
      </div>

      {/* Quality Requirement */}
      <div className="mt-5">
        <div className="flex items-center gap-1.5">
          <span
            id={`workload-${line.id}-quality-label`}
            className="text-[15px] font-medium text-[#2A0818]"
          >
            Quality requirement
          </span>
          <button
            type="button"
            aria-expanded={openTip === "quality"}
            aria-label="Explain quality requirements"
            onClick={() => toggleTip("quality")}
            className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#706067] hover:bg-[#2A0818]/10 hover:text-[#2A0818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
          >
            <InfoIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        {openTip === "quality" && (
          <p className="mt-2 rounded-lg border border-[#2A0818]/12 bg-[#FAF7F2] px-3 py-2 text-[13.5px] text-[#53434A]">
            &ldquo;Must stay frontier&rdquo; restricts recommendations to
            top-tier models; &ldquo;Good enough&rdquo; and &ldquo;Cheapest that
            works&rdquo; also evaluate smaller models and partial routing.
          </p>
        )}

        <div
          role="radiogroup"
          aria-labelledby={`workload-${line.id}-quality-label`}
          className="mt-2 grid gap-2 rounded-xl border border-[#2A0818]/14 bg-[#FAF7F2] p-1.5 sm:grid-cols-3"
        >
          {QUALITY_REQUIREMENT_OPTIONS.map((opt) => {
            const selected = line.qualityRequirement === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() =>
                  onChange({
                    ...line,
                    qualityRequirement: opt.value as QualityRequirement,
                  })
                }
                className={`cursor-pointer rounded-lg px-3.5 py-2.5 text-center text-sm transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] ${
                  selected
                    ? "bg-[#2A0818] font-medium text-[#FAF7F2] shadow-sm"
                    : "text-[#53434A] hover:bg-[#FFFFFF] hover:text-[#1C1216]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Collapsible Advanced Settings */}
      <div className="mt-6 border-t border-[#2A0818]/10 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-sm text-[#53434A]">
            <span className="font-medium text-[#2A0818]">Advanced options</span>
            {!isAdvancedVisible && (
              <span className="font-mono text-xs text-[#706067] tabular-nums">
                {line.repeatedInputPercent}% repeated input ·{" "}
                {line.batchEligiblePercent}% batch eligible
                {line.providerLocked ? " · provider locked" : ""}
              </span>
            )}
          </div>

          <button
            type="button"
            aria-expanded={isAdvancedVisible}
            aria-controls={`workload-${line.id}-advanced`}
            onClick={() => setAdvancedOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#2A0818]/16 bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-medium text-[#2A0818] transition-colors hover:border-[#2A0818]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
          >
            <span>{isAdvancedVisible ? "Hide" : "Adjust"}</span>
            <ChevronDownIcon
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isAdvancedVisible ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {isAdvancedVisible && (
          <div
            id={`workload-${line.id}-advanced`}
            className="mt-4 grid gap-6 rounded-xl border border-[#2A0818]/12 bg-[#FAF7F2] p-5 sm:grid-cols-2"
          >
            {/* Repeated Input % */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor={`workload-${line.id}-repeated-range`}
                    className="text-sm font-medium text-[#2A0818]"
                  >
                    Repeated input %
                  </label>
                  <button
                    type="button"
                    aria-expanded={openTip === "caching"}
                    aria-label="Explain repeated input percentage"
                    onClick={() => toggleTip("caching")}
                    className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#706067] hover:bg-[#2A0818]/10 hover:text-[#2A0818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
                  >
                    <InfoIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="font-mono text-sm font-semibold text-[#156E6C] tabular-nums">
                  {line.repeatedInputPercent}%
                </span>
              </div>

              {openTip === "caching" && (
                <p className="mt-2 rounded-lg border border-[#2A0818]/12 bg-[#FFFFFF] p-2.5 text-[13.5px] leading-relaxed text-[#53434A]">
                  Share of your prompt (like a system prompt or schema) that
                  stays identical across calls and qualifies for prompt caching.
                </p>
              )}

              <div className="mt-3 flex items-center gap-3">
                <input
                  id={`workload-${line.id}-repeated-range`}
                  type="range"
                  min={0}
                  max={100}
                  value={line.repeatedInputPercent}
                  onChange={(e) =>
                    onChange({
                      ...line,
                      repeatedInputPercent: clampPercentage(
                        Number(e.target.value)
                      ),
                    })
                  }
                  className="ft-slider flex-1"
                />
                <input
                  aria-label="Repeated input percentage value"
                  name={`workload-${line.id}-repeated-number`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100}
                  value={line.repeatedInputPercent}
                  onChange={(e) =>
                    onChange({
                      ...line,
                      repeatedInputPercent: clampPercentage(
                        Number(e.target.value)
                      ),
                    })
                  }
                  className="h-9 w-16 rounded-lg border border-[#2A0818]/18 bg-[#FFFFFF] px-2 text-right font-mono text-sm text-[#1C1216] tabular-nums focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50"
                />
              </div>

              {errors.repeatedInputPercent && (
                <p className="mt-1.5 text-sm font-medium text-[#B42334]" role="alert">
                  {errors.repeatedInputPercent}
                </p>
              )}
            </div>

            {/* Batch Eligible % */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <label
                    htmlFor={`workload-${line.id}-batch-range`}
                    className="text-sm font-medium text-[#2A0818]"
                  >
                    Batch-eligible %
                  </label>
                  <button
                    type="button"
                    aria-expanded={openTip === "batch"}
                    aria-label="Explain batch-eligible percentage"
                    onClick={() => toggleTip("batch")}
                    className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#706067] hover:bg-[#2A0818]/10 hover:text-[#2A0818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
                  >
                    <InfoIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="font-mono text-sm font-semibold text-[#684B8C] tabular-nums">
                  {line.batchEligiblePercent}%
                </span>
              </div>

              {openTip === "batch" && (
                <p className="mt-2 rounded-lg border border-[#2A0818]/12 bg-[#FFFFFF] p-2.5 text-[13.5px] leading-relaxed text-[#53434A]">
                  Share of requests that can run asynchronously within 24 hours
                  to capture Batch API discounts.
                </p>
              )}

              <div className="mt-3 flex items-center gap-3">
                <input
                  id={`workload-${line.id}-batch-range`}
                  type="range"
                  min={0}
                  max={100}
                  value={line.batchEligiblePercent}
                  onChange={(e) =>
                    onChange({
                      ...line,
                      batchEligiblePercent: clampPercentage(
                        Number(e.target.value)
                      ),
                    })
                  }
                  className="ft-slider flex-1"
                />
                <input
                  aria-label="Batch eligible percentage value"
                  name={`workload-${line.id}-batch-number`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100}
                  value={line.batchEligiblePercent}
                  onChange={(e) =>
                    onChange({
                      ...line,
                      batchEligiblePercent: clampPercentage(
                        Number(e.target.value)
                      ),
                    })
                  }
                  className="h-9 w-16 rounded-lg border border-[#2A0818]/18 bg-[#FFFFFF] px-2 text-right font-mono text-sm text-[#1C1216] tabular-nums focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50"
                />
              </div>

              {errors.batchEligiblePercent && (
                <p className="mt-1.5 text-sm font-medium text-[#B42334]" role="alert">
                  {errors.batchEligiblePercent}
                </p>
              )}
            </div>

            {/* Provider lock */}
            <div className="border-t border-[#2A0818]/10 pt-4 sm:col-span-2">
              <label
                htmlFor={`workload-${line.id}-provider-lock`}
                className="inline-flex cursor-pointer items-center gap-3 text-sm text-[#2A0818]"
              >
                <input
                  id={`workload-${line.id}-provider-lock`}
                  type="checkbox"
                  checked={line.providerLocked === true}
                  onChange={(e) =>
                    onChange({ ...line, providerLocked: e.target.checked })
                  }
                  className="h-4 w-4 cursor-pointer rounded border-[#2A0818]/30 bg-[#FFFFFF] accent-[#2A0818] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
                />
                <span>
                  Keep recommendations within{" "}
                  {PROVIDER_DISPLAY_NAMES[line.providerId] ?? line.providerId}
                </span>
              </label>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
