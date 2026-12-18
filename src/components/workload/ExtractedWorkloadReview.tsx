"use client";

import { useState } from "react";
import { MODEL_REGISTRY, PROVIDER_IDS } from "@/lib/models/model-registry";
import { PROVIDER_DISPLAY_NAMES } from "@/types/configuration";
import type { ProviderId, TaskType } from "@/types/models";
import {
  QUALITY_REQUIREMENT_OPTIONS,
  TASK_TYPE_OPTIONS,
  type ExtractedWorkloadLine,
  type InferredWorkloadField,
  type QualityRequirement,
} from "@/types/workload";
import { clampPercentage } from "@/lib/utils/formatting";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AlertIcon, ArrowRightIcon } from "@/components/ui/Icons";

interface ExtractedWorkloadReviewProps {
  lines: readonly ExtractedWorkloadLine[];
  warnings?: readonly string[];
  isSubmitting?: boolean;
  onConfirmAndAnalyse: (lines: ExtractedWorkloadLine[]) => void;
  onDismiss: () => void;
}

function getFieldMarker(
  line: ExtractedWorkloadLine,
  field: InferredWorkloadField
): "check" | "inferred" | null {
  if (
    line.uncertainFields?.includes(field) ||
    line.missingFields?.includes(field) ||
    (field === "modelId" && line.needsModelReview)
  ) {
    return "check";
  }
  if (line.inferredFields.includes(field)) {
    return "inferred";
  }
  return null;
}

function FieldMarker({ marker }: { marker: "check" | "inferred" | null }) {
  if (marker === "check") {
    return (
      <span className="rounded bg-[#FDF2F4] px-2 py-0.5 text-xs font-medium text-[#B42334]">
        Check
      </span>
    );
  }
  if (marker === "inferred") {
    return (
      <span className="rounded bg-[#FDF5E6] px-2 py-0.5 text-xs font-medium text-[#8C5B0A]">
        Inferred
      </span>
    );
  }
  return null;
}

export function ExtractedWorkloadReview({
  lines,
  warnings = [],
  isSubmitting = false,
  onConfirmAndAnalyse,
  onDismiss,
}: ExtractedWorkloadReviewProps) {
  const [draftLines, setDraftLines] = useState<ExtractedWorkloadLine[]>(() =>
    lines.map((item) => ({ ...item }))
  );

  const updateDraftLine = (
    index: number,
    patch: Partial<ExtractedWorkloadLine>
  ) => {
    setDraftLines((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  const handleProviderChange = (index: number, nextProvider: ProviderId) => {
    const models = MODEL_REGISTRY.filter((m) => m.providerId === nextProvider);
    updateDraftLine(index, {
      providerId: nextProvider,
      modelId: models[0]?.id ?? "",
      needsModelReview: false,
    });
  };

  const handleIntChange = (
    index: number,
    field: "monthlyRequests" | "avgInputTokens" | "avgOutputTokens",
    raw: string
  ) => {
    const numeric = Number(raw);
    if (!Number.isFinite(numeric)) return;
    updateDraftLine(index, { [field]: Math.max(1, Math.round(numeric)) });
  };

  const hasMissingOrUncertain =
    warnings.length > 0 ||
    draftLines.some(
      (line) =>
        line.needsModelReview ||
        (line.missingFields?.length ?? 0) > 0 ||
        (line.uncertainFields?.length ?? 0) > 0
    );

  return (
    <Card tone="paper" className="border-l-4 border-l-[#156E6C] p-6 sm:p-7">
      <div className="flex flex-col justify-between gap-4 border-b border-[#2A0818]/10 pb-4 sm:flex-row sm:items-center">
        <div>
          <h4 className="font-display text-2xl font-normal text-[#2A0818]">
            Review extracted workloads
          </h4>
          <p className="mt-1 text-[15px] text-[#53434A]">
            Edit any field below before running your cost calculation.
          </p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          disabled={isSubmitting}
          onClick={onDismiss}
          className="self-start sm:self-auto"
        >
          Discard
        </Button>
      </div>

      {hasMissingOrUncertain && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#C89226]/40 bg-[#FDF5E6] px-4 py-3 text-sm text-[#6E4508]"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B11]" />
          <div>
            {warnings.length > 0 ? (
              <ul className="space-y-0.5">
                {warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            ) : (
              <span>
                Some values were missing or inferred from context. Check fields
                marked <strong className="font-medium">Check</strong> or{" "}
                <strong className="font-medium">Inferred</strong>.
              </span>
            )}
          </div>
        </div>
      )}

      <div className="mt-5 space-y-5">
        {draftLines.map((line, index) => {
          const providerModels = MODEL_REGISTRY.filter(
            (m) => m.providerId === line.providerId
          );
          const modelMarker = getFieldMarker(line, "modelId");

          return (
            <div
              key={line.id}
              className="rounded-xl border border-[#2A0818]/14 bg-[#FAF7F2] p-5"
            >
              <div className="mb-4">
                <label htmlFor={`review-${line.id}-label`} className="sr-only">
                  Workload name
                </label>
                <input
                  id={`review-${line.id}-label`}
                  name={`review-${line.id}-label`}
                  autoComplete="off"
                  type="text"
                  value={line.label}
                  onChange={(e) =>
                    updateDraftLine(index, { label: e.target.value })
                  }
                  className="font-display w-full rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-xl font-medium text-[#2A0818] focus-visible:border-[#B5174D] focus-visible:bg-[#FFFFFF] focus-visible:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Provider */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`review-${line.id}-provider`}
                      className="text-sm font-medium text-[#2A0818]"
                    >
                      Provider
                    </label>
                    <FieldMarker marker={getFieldMarker(line, "providerId")} />
                  </div>
                  <select
                    id={`review-${line.id}-provider`}
                    name={`review-${line.id}-provider`}
                    value={line.providerId}
                    onChange={(e) =>
                      handleProviderChange(index, e.target.value as ProviderId)
                    }
                    style={{ backgroundColor: "#FFFFFF", color: "#1C1216" }}
                    className="h-10 w-full rounded-xl border border-[#2A0818]/18 bg-[#FFFFFF] px-3 text-[15px] text-[#1C1216] focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50"
                  >
                    {PROVIDER_IDS.map((pid) => (
                      <option key={pid} value={pid}>
                        {PROVIDER_DISPLAY_NAMES[pid] ?? pid}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Model */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`review-${line.id}-model`}
                      className="text-sm font-medium text-[#2A0818]"
                    >
                      Model
                    </label>
                    <FieldMarker marker={modelMarker} />
                  </div>
                  <select
                    id={`review-${line.id}-model`}
                    name={`review-${line.id}-model`}
                    value={line.modelId}
                    onChange={(e) =>
                      updateDraftLine(index, {
                        modelId: e.target.value,
                        needsModelReview: false,
                      })
                    }
                    style={{ backgroundColor: "#FFFFFF", color: "#1C1216" }}
                    className={`h-10 w-full rounded-xl border bg-[#FFFFFF] px-3 text-[15px] text-[#1C1216] focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50 ${
                      modelMarker === "check"
                        ? "border-[#B42334]"
                        : "border-[#2A0818]/18"
                    }`}
                  >
                    {providerModels.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Task type */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`review-${line.id}-task`}
                      className="text-sm font-medium text-[#2A0818]"
                    >
                      Task type
                    </label>
                    <FieldMarker marker={getFieldMarker(line, "taskType")} />
                  </div>
                  <select
                    id={`review-${line.id}-task`}
                    name={`review-${line.id}-task`}
                    value={line.taskType}
                    onChange={(e) =>
                      updateDraftLine(index, {
                        taskType: e.target.value as TaskType,
                      })
                    }
                    style={{ backgroundColor: "#FFFFFF", color: "#1C1216" }}
                    className="h-10 w-full rounded-xl border border-[#2A0818]/18 bg-[#FFFFFF] px-3 text-[15px] text-[#1C1216] focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50"
                  >
                    {TASK_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Monthly requests */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`review-${line.id}-requests`}
                      className="text-sm font-medium text-[#2A0818]"
                    >
                      Monthly requests
                    </label>
                    <FieldMarker
                      marker={getFieldMarker(line, "monthlyRequests")}
                    />
                  </div>
                  <input
                    id={`review-${line.id}-requests`}
                    name={`review-${line.id}-requests`}
                    type="number"
                    inputMode="numeric"
                    autoComplete="off"
                    min={1}
                    value={line.monthlyRequests}
                    onChange={(e) =>
                      handleIntChange(index, "monthlyRequests", e.target.value)
                    }
                    className="h-10 w-full rounded-xl border border-[#2A0818]/18 bg-[#FFFFFF] px-3 font-mono text-[15px] text-[#1C1216] tabular-nums focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50"
                  />
                </div>

                {/* Avg input tokens */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`review-${line.id}-input`}
                      className="text-sm font-medium text-[#2A0818]"
                    >
                      Avg input tokens
                    </label>
                    <FieldMarker
                      marker={getFieldMarker(line, "avgInputTokens")}
                    />
                  </div>
                  <input
                    id={`review-${line.id}-input`}
                    name={`review-${line.id}-input`}
                    type="number"
                    inputMode="numeric"
                    autoComplete="off"
                    min={1}
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      handleIntChange(index, "avgInputTokens", e.target.value)
                    }
                    className="h-10 w-full rounded-xl border border-[#2A0818]/18 bg-[#FFFFFF] px-3 font-mono text-[15px] text-[#1C1216] tabular-nums focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50"
                  />
                </div>

                {/* Avg output tokens */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`review-${line.id}-output`}
                      className="text-sm font-medium text-[#2A0818]"
                    >
                      Avg output tokens
                    </label>
                    <FieldMarker
                      marker={getFieldMarker(line, "avgOutputTokens")}
                    />
                  </div>
                  <input
                    id={`review-${line.id}-output`}
                    name={`review-${line.id}-output`}
                    type="number"
                    inputMode="numeric"
                    autoComplete="off"
                    min={1}
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      handleIntChange(index, "avgOutputTokens", e.target.value)
                    }
                    className="h-10 w-full rounded-xl border border-[#2A0818]/18 bg-[#FFFFFF] px-3 font-mono text-[15px] text-[#1C1216] tabular-nums focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50"
                  />
                </div>

                {/* Quality requirement */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`review-${line.id}-quality`}
                      className="text-sm font-medium text-[#2A0818]"
                    >
                      Quality requirement
                    </label>
                    <FieldMarker
                      marker={getFieldMarker(line, "qualityRequirement")}
                    />
                  </div>
                  <select
                    id={`review-${line.id}-quality`}
                    name={`review-${line.id}-quality`}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateDraftLine(index, {
                        qualityRequirement: e.target.value as QualityRequirement,
                      })
                    }
                    style={{ backgroundColor: "#FFFFFF", color: "#1C1216" }}
                    className="h-10 w-full rounded-xl border border-[#2A0818]/18 bg-[#FFFFFF] px-3 text-[15px] text-[#1C1216] focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50"
                  >
                    {QUALITY_REQUIREMENT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Repeated input % */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`review-${line.id}-repeat`}
                      className="text-sm font-medium text-[#2A0818]"
                    >
                      Repeated input %
                    </label>
                    <FieldMarker
                      marker={getFieldMarker(line, "repeatedInputPercent")}
                    />
                  </div>
                  <input
                    id={`review-${line.id}-repeat`}
                    name={`review-${line.id}-repeat`}
                    type="number"
                    inputMode="numeric"
                    autoComplete="off"
                    min={0}
                    max={100}
                    value={line.repeatedInputPercent}
                    onChange={(e) =>
                      updateDraftLine(index, {
                        repeatedInputPercent: clampPercentage(
                          Number(e.target.value)
                        ),
                      })
                    }
                    className="h-10 w-full rounded-xl border border-[#2A0818]/18 bg-[#FFFFFF] px-3 font-mono text-[15px] text-[#1C1216] tabular-nums focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50"
                  />
                </div>

                {/* Batch eligible % */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`review-${line.id}-batch`}
                      className="text-sm font-medium text-[#2A0818]"
                    >
                      Batch eligible %
                    </label>
                    <FieldMarker
                      marker={getFieldMarker(line, "batchEligiblePercent")}
                    />
                  </div>
                  <input
                    id={`review-${line.id}-batch`}
                    name={`review-${line.id}-batch`}
                    type="number"
                    inputMode="numeric"
                    autoComplete="off"
                    min={0}
                    max={100}
                    value={line.batchEligiblePercent}
                    onChange={(e) =>
                      updateDraftLine(index, {
                        batchEligiblePercent: clampPercentage(
                          Number(e.target.value)
                        ),
                      })
                    }
                    className="h-10 w-full rounded-xl border border-[#2A0818]/18 bg-[#FFFFFF] px-3 font-mono text-[15px] text-[#1C1216] tabular-nums focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/50"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex justify-end border-t border-[#2A0818]/10 pt-5">
        <Button
          variant="crimson"
          size="lg"
          loading={isSubmitting}
          onClick={() => onConfirmAndAnalyse(draftLines)}
        >
          {isSubmitting ? "Analysing…" : "Confirm and analyse"}
          {!isSubmitting && <ArrowRightIcon className="h-4 w-4" />}
        </Button>
      </div>
    </Card>
  );
}
