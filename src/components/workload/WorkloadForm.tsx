"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { INPUT_LIMITS } from "@/lib/security/input-limits";
import { EXAMPLE_WORKLOAD_PRESETS } from "@/lib/reports/public-report";
import { validateSingleWorkloadLine } from "@/lib/validation/workload-schema";
import type {
  ExtractedWorkloadLine,
  WorkloadLineInput,
  WorkloadValidationErrors,
} from "@/types/workload";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AlertIcon, ArrowRightIcon, PlusIcon } from "@/components/ui/Icons";
import { ExtractedWorkloadReview } from "./ExtractedWorkloadReview";
import { PlainEnglishInput } from "./PlainEnglishInput";
import { WorkloadLine } from "./WorkloadLine";

const WORKLOAD_STORAGE_KEY = "friendlytoken.workloads.v1";
const WORKLOAD_STORAGE_EVENT = "friendlytoken-workloads-updated";

function subscribeWorkloadStorage(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(WORKLOAD_STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(WORKLOAD_STORAGE_EVENT, callback);
  };
}

function getWorkloadStorageSnapshot(): string | null {
  try {
    return window.localStorage.getItem(WORKLOAD_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getWorkloadStorageServerSnapshot(): string | null {
  return null;
}

function persistWorkloadLines(nextLines: WorkloadLineInput[]): void {
  try {
    window.localStorage.setItem(WORKLOAD_STORAGE_KEY, JSON.stringify(nextLines));
    window.dispatchEvent(new Event(WORKLOAD_STORAGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function createDefaultLine(index: number): WorkloadLineInput {
  return {
    id: `line-${Date.now()}-${index}`,
    label: `Workload ${index}`,
    providerId: "openai",
    modelId: "gpt-6.3-astra",
    monthlyRequests: 100_000,
    avgInputTokens: 1_500,
    avgOutputTokens: 300,
    taskType: "chat",
    qualityRequirement: "GOOD_ENOUGH",
    repeatedInputPercent: 50,
    batchEligiblePercent: 0,
    providerLocked: false,
  };
}

interface WorkloadFormProps {
  isSubmitting: boolean;
  submitError: string | null;
  onOptimize: (lines: WorkloadLineInput[]) => Promise<void> | void;
}

export function WorkloadForm({
  isSubmitting,
  submitError,
  onOptimize,
}: WorkloadFormProps) {
  const rawStored = useSyncExternalStore(
    subscribeWorkloadStorage,
    getWorkloadStorageSnapshot,
    getWorkloadStorageServerSnapshot
  );

  const lines = useMemo<WorkloadLineInput[]>(() => {
    if (rawStored === null) {
      return [...EXAMPLE_WORKLOAD_PRESETS.saas_high.lines];
    }
    try {
      const parsed = JSON.parse(rawStored);
      return Array.isArray(parsed)
        ? (parsed as WorkloadLineInput[])
        : [...EXAMPLE_WORKLOAD_PRESETS.saas_high.lines];
    } catch {
      return [...EXAMPLE_WORKLOAD_PRESETS.saas_high.lines];
    }
  }, [rawStored]);

  const [showValidation, setShowValidation] = useState(false);
  const [activePresetKey, setActivePresetKey] = useState<string>("saas_high");
  const [undoSnapshot, setUndoSnapshot] = useState<WorkloadLineInput[] | null>(
    null
  );
  const [extractionReview, setExtractionReview] = useState<{
    lines: ExtractedWorkloadLine[];
    warnings: string[];
  } | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const updateLines = (
    updater:
      | WorkloadLineInput[]
      | ((prev: WorkloadLineInput[]) => WorkloadLineInput[])
  ) => {
    const next = typeof updater === "function" ? updater(lines) : updater;
    if (next.length > 0) {
      setUndoSnapshot(null);
    }
    persistWorkloadLines(next);
  };

  const errorsByLineId = useMemo(() => {
    const map: Record<string, WorkloadValidationErrors> = {};
    lines.forEach((line, idx) => {
      map[line.id] = validateSingleWorkloadLine(line, idx).errors;
    });
    return map;
  }, [lines]);

  const hasAnyError = useMemo(
    () =>
      lines.length === 0 ||
      lines.some((line) => Object.keys(errorsByLineId[line.id] ?? {}).length > 0),
    [lines, errorsByLineId]
  );

  const animateLastCardIn = () => {
    if (reducedMotion || !listRef.current) return;
    requestAnimationFrame(() => {
      const cards = listRef.current?.querySelectorAll(".workload-line-card");
      const lastCard = cards?.[cards.length - 1];
      if (lastCard) {
        gsap.fromTo(
          lastCard,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.35,
            ease: "power2.out",
            clearProps: "transform,opacity",
          }
        );
      }
    });
  };

  const handleAddLine = () => {
    if (lines.length >= INPUT_LIMITS.MAX_WORKLOAD_LINES) return;
    updateLines((prev) => [...prev, createDefaultLine(prev.length + 1)]);
    setActivePresetKey("custom");
    animateLastCardIn();
  };

  const handleLoadPreset = (
    presetKey: keyof typeof EXAMPLE_WORKLOAD_PRESETS
  ) => {
    const preset = EXAMPLE_WORKLOAD_PRESETS[presetKey];
    updateLines(preset.lines.map((item) => ({ ...item })));
    setActivePresetKey(presetKey);
    setShowValidation(false);
  };

  const handleConfirmAndAnalyse = async (extracted: ExtractedWorkloadLine[]) => {
    const applied: WorkloadLineInput[] = extracted.map(
      ({
        id,
        label,
        providerId,
        modelId,
        monthlyRequests,
        avgInputTokens,
        avgOutputTokens,
        taskType,
        qualityRequirement,
        repeatedInputPercent,
        batchEligiblePercent,
        providerLocked,
      }) => ({
        id,
        label,
        providerId,
        modelId,
        monthlyRequests,
        avgInputTokens,
        avgOutputTokens,
        taskType,
        qualityRequirement,
        repeatedInputPercent,
        batchEligiblePercent,
        providerLocked: providerLocked === true,
      })
    );
    updateLines(applied);
    setExtractionReview(null);
    setActivePresetKey("custom");
    setShowValidation(true);

    const anyInvalid = applied.some(
      (item, idx) =>
        Object.keys(validateSingleWorkloadLine(item, idx).errors).length > 0
    );
    if (!anyInvalid && !isSubmitting) {
      await onOptimize(applied);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setShowValidation(true);
    if (hasAnyError || isSubmitting) return;
    await onOptimize(lines);
  };

  return (
    <div className="space-y-7">
      <PlainEnglishInput
        hasActiveReview={Boolean(extractionReview)}
        onExtractionComplete={({ workloads, warnings }) =>
          setExtractionReview({ lines: workloads, warnings })
        }
      />

      {extractionReview && (
        <ExtractedWorkloadReview
          lines={extractionReview.lines}
          warnings={extractionReview.warnings}
          isSubmitting={isSubmitting}
          onConfirmAndAnalyse={handleConfirmAndAnalyse}
          onDismiss={() => setExtractionReview(null)}
        />
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="flex flex-col justify-between gap-4 border-b border-[#2A0818]/12 pb-4 sm:flex-row sm:items-end">
          <h3 className="font-display text-2xl font-normal text-[#2A0818] sm:text-3xl">
            Workloads
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-[#706067]">Examples:</span>
            <Button
              variant={activePresetKey === "saas_high" ? "primary" : "secondary"}
              size="sm"
              onClick={() => handleLoadPreset("saas_high")}
            >
              SaaS stack
            </Button>
            <Button
              variant={activePresetKey === "startup_mid" ? "primary" : "secondary"}
              size="sm"
              onClick={() => handleLoadPreset("startup_mid")}
            >
              Mid-savings stack
            </Button>
            <Button
              variant={
                activePresetKey === "efficient_low" ? "primary" : "secondary"
              }
              size="sm"
              onClick={() => handleLoadPreset("efficient_low")}
            >
              Lean stack
            </Button>
          </div>
        </div>

        {lines.length === 0 ? (
          <Card
            tone="paper"
            className="flex flex-col items-center justify-center p-10 text-center"
          >
            <p className="font-display text-2xl font-normal text-[#2A0818]">
              No workloads configured
            </p>
            <p className="mt-2 text-[15px] text-[#53434A]">
              Add a workload line or load an example stack to get started.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {undoSnapshot && undoSnapshot.length > 0 && (
                <Button
                  variant="crimson"
                  size="md"
                  onClick={() => {
                    updateLines(undoSnapshot);
                    setUndoSnapshot(null);
                  }}
                >
                  Undo clear ({undoSnapshot.length})
                </Button>
              )}
              <Button variant="primary" size="md" onClick={handleAddLine}>
                <PlusIcon className="h-4 w-4" />
                Add workload
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => handleLoadPreset("saas_high")}
              >
                Load example stack
              </Button>
            </div>
          </Card>
        ) : (
          <div ref={listRef} className="space-y-4">
            {lines.map((line, idx) => (
              <WorkloadLine
                key={line.id}
                index={idx}
                line={line}
                errors={showValidation ? errorsByLineId[line.id] ?? {} : {}}
                canRemove={lines.length > 0}
                onChange={(updated) => {
                  setActivePresetKey("custom");
                  updateLines((prev) =>
                    prev.map((item) => (item.id === line.id ? updated : item))
                  );
                }}
                onRemove={() =>
                  updateLines((prev) =>
                    prev.filter((item) => item.id !== line.id)
                  )
                }
              />
            ))}
          </div>
        )}

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#2A0818]/14 bg-[#FFFFFF] p-5 sm:flex-row sm:items-center sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="md"
              disabled={lines.length >= INPUT_LIMITS.MAX_WORKLOAD_LINES}
              onClick={handleAddLine}
            >
              <PlusIcon className="h-4 w-4" />
              Add workload
            </Button>
            {lines.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setUndoSnapshot([...lines]);
                  updateLines([]);
                }}
              >
                Clear all
              </Button>
            )}
          </div>

          <div className="flex flex-col items-stretch gap-2 sm:items-end">
            <Button
              type="submit"
              variant="crimson"
              size="lg"
              loading={isSubmitting}
            >
              {isSubmitting ? "Calculating…" : "Calculate savings"}
              {!isSubmitting && <ArrowRightIcon className="h-4 w-4" />}
            </Button>
            {showValidation && hasAnyError && (
              <p
                className="text-sm font-medium text-[#B42334]"
                role="alert"
                aria-live="polite"
              >
                Fix the highlighted fields above before calculating.
              </p>
            )}
            {submitError && (
              <div
                className="mt-1 flex items-center gap-2 text-sm font-medium text-[#B42334]"
                role="alert"
                aria-live="polite"
              >
                <AlertIcon className="h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
