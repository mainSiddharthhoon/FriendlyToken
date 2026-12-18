"use client";

import { useState } from "react";
import { DEMO_PLAIN_ENGLISH_PROMPT } from "@/lib/reports/public-report";
import { INPUT_LIMITS } from "@/lib/security/input-limits";
import type { ExtractedWorkloadLine } from "@/types/workload";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AlertIcon, CheckIcon, SparklesIcon } from "@/components/ui/Icons";

interface PlainEnglishInputProps {
  onExtractionComplete: (payload: {
    prompt: string;
    workloads: ExtractedWorkloadLine[];
    warnings: string[];
  }) => void;
  hasActiveReview: boolean;
}

export function PlainEnglishInput({
  onExtractionComplete,
  hasActiveReview,
}: PlainEnglishInputProps) {
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    tone: "info" | "error";
    text: string;
  } | null>(null);

  const handleExtract = async () => {
    const trimmed = description.trim();
    if (trimmed.length < INPUT_LIMITS.MIN_DESCRIPTION_LENGTH) {
      setStatusMessage({
        tone: "error",
        text: `Write at least ${INPUT_LIMITS.MIN_DESCRIPTION_LENGTH} characters describing your workload, or fill in the fields below manually.`,
      });
      return;
    }

    setIsLoading(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: trimmed }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        workloads?: ExtractedWorkloadLine[];
        warnings?: string[];
        error?: string;
      };

      if (!response.ok || !data.ok || !Array.isArray(data.workloads)) {
        setStatusMessage({
          tone: "error",
          text:
            data.error ??
            "Could not extract workloads automatically. Enter your details in the form below instead.",
        });
        return;
      }

      setStatusMessage({
        tone: "info",
        text: `Prefilled ${data.workloads.length} workload${
          data.workloads.length === 1 ? "" : "s"
        }. Check any inferred values below before calculating.`,
      });

      onExtractionComplete({
        prompt: trimmed,
        workloads: data.workloads,
        warnings: Array.isArray(data.warnings) ? data.warnings : [],
      });
    } catch {
      setStatusMessage({
        tone: "error",
        text: "Connection error. Please configure your workloads manually below.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card tone="paper" className="p-6 sm:p-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-2xl font-normal text-[#2A0818]">
            Describe your setup in plain English
          </h3>
          <p className="mt-1 text-[15px] text-[#53434A]">
            Optional shortcut — write a brief summary to prefill your workloads
            below.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={isLoading}
          onClick={() => {
            setDescription(DEMO_PLAIN_ENGLISH_PROMPT);
            setStatusMessage(null);
          }}
          className="shrink-0 self-start sm:self-auto"
        >
          Try example
        </Button>
      </div>

      <div className="mt-4">
        <label
          htmlFor="plain-english-workload"
          className="sr-only"
        >
          Workload description
        </label>
        <textarea
          id="plain-english-workload"
          name="workloadDescription"
          rows={3}
          maxLength={INPUT_LIMITS.MAX_DESCRIPTION_LENGTH}
          value={description}
          disabled={isLoading}
          onChange={(event) => {
            setDescription(event.target.value);
            if (statusMessage?.tone === "error") {
              setStatusMessage(null);
            }
          }}
          placeholder="e.g. “Support assistant using GPT-6 Astra with 200,000 monthly requests, 3,000 input tokens, 500 output tokens, and a shared system prompt…”"
          className="w-full rounded-xl border border-[#2A0818]/18 bg-[#FAF7F2] p-4 text-[15.5px] leading-relaxed text-[#1C1216] placeholder:text-[#8A7A80] transition-[border-color,box-shadow] duration-150 focus-visible:border-[#B5174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]/55 disabled:opacity-70"
        />

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="crimson"
            size="md"
            loading={isLoading}
            onClick={handleExtract}
          >
            {!isLoading && <SparklesIcon className="h-4 w-4" />}
            {isLoading
              ? "Extracting…"
              : hasActiveReview
                ? "Re-extract workloads"
                : "Extract workloads"}
          </Button>

          <span className="font-mono text-xs text-[#706067] tabular-nums">
            {description.length} /{" "}
            {INPUT_LIMITS.MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")}
          </span>
        </div>
      </div>

      {statusMessage && (
        <div
          role={statusMessage.tone === "info" ? "status" : "alert"}
          aria-live="polite"
          className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            statusMessage.tone === "info"
              ? "border-[#156E6C]/30 bg-[#F2F8F7] text-[#115553]"
              : "border-[#C89226]/45 bg-[#FDF5E6] text-[#6E4508]"
          }`}
        >
          {statusMessage.tone === "info" ? (
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#156E6C]" />
          ) : (
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B11]" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}
    </Card>
  );
}
