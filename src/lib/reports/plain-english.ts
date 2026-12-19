import type { ModelTier, TaskType } from "@/types/models";
import type { WorkloadOptimizationResult } from "@/types/results";
import type { QualityRequirement, WorkloadLineInput } from "@/types/workload";

const TASK_CATEGORY_META: Record<
  TaskType,
  { label: string; benchmarkExplanation: string }
> = {
  chat: {
    label: "Customer or team chat",
    benchmarkExplanation:
      "Compares how naturally and accurately models respond in back-and-forth conversations.",
  },
  classification_extraction: {
    label: "Classification & tagging",
    benchmarkExplanation:
      "Measures how reliably models follow instructions and sort or extract structured details.",
  },
  summarisation: {
    label: "Document summarisation",
    benchmarkExplanation:
      "Checks how well models stick to source facts when condensing longer text.",
  },
  code_generation: {
    label: "Code generation",
    benchmarkExplanation:
      "Tests writing, editing, and debugging realistic software tasks.",
  },
  rag_qa: {
    label: "Document search & Q&A",
    benchmarkExplanation:
      "Tests answering factual questions accurately from longer documents and context.",
  },
  agentic: {
    label: "Multi-step workflows",
    benchmarkExplanation:
      "Assesses planning, tool use, and completing multi-step automated tasks reliably.",
  },
};

const QUALITY_SETTING_META: Record<
  QualityRequirement,
  { label: string; description: string }
> = {
  MUST_STAY_FRONTIER: {
    label: "Top-tier quality only",
    description:
      "Only considers top-performing models for the task and avoids splitting traffic to smaller models.",
  },
  GOOD_ENOUGH: {
    label: "Balanced quality",
    description:
      "Suitable for workloads requiring a balance of quality and cost.",
  },
  CHEAPEST_THAT_WORKS: {
    label: "Lowest-cost suitable option",
    description:
      "Prioritises the lowest verified cost among models proven for the task.",
  },
};

export function getTaskCategoryMeta(taskType: TaskType): {
  label: string;
  benchmarkExplanation: string;
} {
  return TASK_CATEGORY_META[taskType];
}

export function getQualitySettingMeta(requirement: QualityRequirement): {
  label: string;
  description: string;
} {
  return QUALITY_SETTING_META[requirement];
}

export function formatModelTierBadge(tier: ModelTier): string {
  switch (tier) {
    case "frontier":
      return "Highest quality";
    case "mid":
      return "Balanced quality";
    case "small":
      return "Fast & low-cost";
  }
}

export function formatCatalogDatePlain(isoDate: string): string {
  const parsed = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function humanizeConfigurationText(rawText: string): string {
  let out = rawText.trim();
  if (!out) return "";

  out = out
    .replace(/Standard on-demand \(No optimisation\)/gi, "Standard pricing")
    .replace(/\(already optimal\)/gi, "(already lowest cost)")
    .replace(
      /Prompt Caching \((\d[\d,]*)-tok floor\)/gi,
      "Caching (minimum $1 tokens)"
    )
    .replace(/\((\d[\d,]*)-tok floor\)/gi, "(minimum $1 tokens)")
    .replace(
      /Prompt Caching \(min tokens unverified\)/gi,
      "Caching (minimum token requirement unverified)"
    )
    .replace(/Prompt Caching/gi, "Caching")
    .replace(
      /\(Stacking PROHIBITED\)/gi,
      "(discounts cannot be combined)"
    )
    .replace(/\(VERIFIED\)/gi, "(combined rate verified)")
    .replace(/\(PROHIBITED\)/gi, "(discounts cannot be combined)")
    .replace(/\(UNVERIFIED\)/gi, "(combined rate unverified)")
    .replace(/\(NOT_APPLICABLE\)/gi, "(combined rate not applicable)")
    .replace(/Batch Only/gi, "Batch processing only")
    .replace(/Caching \+ (\d+%) Batch/gi, "Caching + $1 batch processing");

  return out;
}

export function humanizeSkippedReason(reason: string): string | null {
  const trimmed = reason.trim();
  if (!trimmed) return null;

  const belowMinMatch = trimmed.match(
    /^CACHE_PREFIX_BELOW_MINIMUM\s*\(([\d,]+)\s*<\s*([\d,]+)\s*tokens\)$/i
  );
  if (belowMinMatch) {
    return `Repeated prompt text (${belowMinMatch[1]} tokens) is below this model's ${belowMinMatch[2]}-token minimum requirement for caching.`;
  }

  switch (trimmed) {
    case "CACHING_UNSUPPORTED":
    case "COMBINED_REJECTED_CACHING_UNSUPPORTED":
      return "Prompt caching discounts are not offered on this model.";
    case "CACHE_MINIMUM_UNVERIFIED":
      return "Minimum token requirement for caching is not published for this model.";
    case "BATCH_UNSUPPORTED":
    case "COMBINED_REJECTED_BATCH_UNSUPPORTED":
      return "Batch processing discounts are not offered on this model.";
    case "NO_BATCH_ELIGIBLE_TRAFFIC":
      return null;
    case "COMBINED_STACKING_NOT_APPLICABLE":
      return "These discounts cannot be combined for this model.";
    case "COMBINED_STACKING_PROHIBITED":
      return "This provider does not allow combining caching and batch discounts.";
    case "COMBINED_STACKING_UNVERIFIED":
      return "Combined caching and batch pricing is not verified for this model.";
    case "MODEL_DEPRECATED":
      return "Excluded because this model is being retired.";
    case "TASK_TYPE_UNSUPPORTED":
      return "Excluded because this model does not support this task.";
    case "QUALITY_REQUIREMENT_NOT_MET":
      return "Excluded because it does not meet your quality setting.";
    case "CONTEXT_WINDOW_EXCEEDED":
      return "Excluded because your prompt and reply exceed this model's input limit.";
    case "MAX_OUTPUT_TOKENS_UNVERIFIED":
    case "MAX_OUTPUT_TOKENS_EXCEEDED":
      return "Excluded because maximum reply length limits are insufficient or unverified.";
    case "PROVIDER_LOCK_RESTRICTED":
      return "Excluded to keep workloads on your selected provider.";
    default:
      return humanizeTechnicalEnums(trimmed);
  }
}

function humanizeTechnicalEnums(text: string): string {
  return text
    .replace(/\bMUST_STAY_FRONTIER\b/g, "Top-tier quality only")
    .replace(/\bGOOD_ENOUGH\b/g, "Balanced quality")
    .replace(/\bCHEAPEST_THAT_WORKS\b/g, "Lowest-cost suitable option")
    .replace(/\bclassification_extraction\b/g, "classification & tagging")
    .replace(/\bcode_generation\b/g, "code generation")
    .replace(/\brag_qa\b/g, "document search & Q&A")
    .replace(/\bclassification extraction\b/gi, "classification & tagging")
    .replace(/\bcode generation\b/gi, "code generation")
    .replace(/\brag qa\b/gi, "document search & Q&A")
    .replace(/\bCOE v1\.2\b/gi, "our pricing model")
    .replace(/\s+per our pricing model\.?$/i, ".");
}

export function humanizeTradeOffText(rawText: string): string {
  const rawParts = rawText
    .replace(/\.$/, "")
    .split(";")
    .map((p) => p.trim())
    .filter(Boolean);

  const humanizedParts: string[] = [];

  for (const part of rawParts) {
    if (part === "Same-provider migration") {
      humanizedParts.push("Stays with your current provider");
      continue;
    }

    const crossMatch = part.match(/^Cross-provider switch to (.+)$/i);
    if (crossMatch) {
      humanizedParts.push(`Uses ${crossMatch[1]} instead of your current provider`);
      continue;
    }

    if (/^mid-tier quality/i.test(part)) {
      humanizedParts.push(
        "Suitable for workloads requiring a balance of quality and cost"
      );
      continue;
    }
    if (/^(flagship|frontier)-tier quality/i.test(part)) {
      humanizedParts.push("Highest-quality tier for demanding tasks");
      continue;
    }
    if (/^small-tier quality/i.test(part)) {
      humanizedParts.push(
        "Fast, lower-cost tier suited for straightforward tasks"
      );
      continue;
    }

    if (/batch\+cache stacking NOT_APPLICABLE/i.test(part)) {
      humanizedParts.push("These discounts cannot be combined for this model");
      continue;
    }
    if (/batch\+cache stacking PROHIBITED/i.test(part)) {
      humanizedParts.push(
        "Caching and batch discounts cannot be combined for this model"
      );
      continue;
    }
    if (/batch\+cache stacking UNVERIFIED/i.test(part)) {
      humanizedParts.push(
        "Combined caching and batch pricing is not verified for this model"
      );
      continue;
    }

    if (/triggers 5x price cliff above 100K/i.test(part)) {
      humanizedParts.push(
        "Higher rates apply if prompts exceed 100,000 tokens"
      );
      continue;
    }
    if (/triggers 2x input \/ 1\.5x output cliff above 272K/i.test(part)) {
      humanizedParts.push(
        "Higher rates apply if prompts exceed 272,000 tokens"
      );
      continue;
    }

    if (/Prefix below Google ([\d,]+)-token cache floor/i.test(part)) {
      const m = part.match(/([\d,]+)-token/);
      humanizedParts.push(
        `Repeated prompt is under the ${m?.[1] ?? "4,096"}-token minimum for caching`
      );
      continue;
    }

    const mappedReason = humanizeSkippedReason(part);
    if (mappedReason) {
      humanizedParts.push(mappedReason.replace(/\.$/, ""));
      continue;
    }

    humanizedParts.push(humanizeTechnicalEnums(part));
  }

  return humanizedParts.length > 0 ? `${humanizedParts.join(". ")}.` : rawText;
}

export function buildWorkloadSelectionRationale(
  wr: WorkloadOptimizationResult
): string {
  if (wr.monthlySavingsBeforeMeterline <= 0) {
    return `${wr.label}: Kept on ${wr.currentModelDisplayName} because no lower-cost model met your quality setting and prompt requirements.`;
  }

  if (wr.selectedPrimaryStrategy === "ROUTING") {
    const easyGroup = wr.modelGroups.find(
      (g) => g.modelId !== wr.currentModelId
    );
    const easyPct = Math.round((easyGroup?.requestShare ?? 0) * 100);
    const easyName = easyGroup?.modelDisplayName ?? "a smaller model";
    return `${wr.label}: Sent ${easyPct}% of simpler requests to ${easyName} while keeping complex prompts on ${wr.currentModelDisplayName} to lower cost without risking harder tasks.`;
  }

  if (wr.selectedPrimaryStrategy === "DOWNGRADE") {
    const targetName =
      wr.modelGroups[0]?.modelDisplayName ?? "the recommended model";
    return `${wr.label}: Switched from ${wr.currentModelDisplayName} to ${targetName} because benchmark quality meets your requirement at a lower per-token price.`;
  }

  return `${wr.label}: Kept on ${wr.currentModelDisplayName} and applied eligible caching or batch discounts to lower monthly spend.`;
}

export function buildNonRepetitiveCalculationNotes(
  results: readonly WorkloadOptimizationResult[],
  workloads: readonly WorkloadLineInput[]
): {
  routingNotes: string[];
  cachingExceptions: string[];
  pricingThresholdAlerts: string[];
} {
  const routingNotes: string[] = [];
  const seenRouting = new Set<string>();

  const cachingExceptions: string[] = [];
  const seenCaching = new Set<string>();

  const pricingThresholdAlerts: string[] = [];
  const seenThresholds = new Set<string>();

  for (const wr of results) {
    const matchingInput = workloads.find((w) => w.id === wr.workloadId);
    const isFrontierLocked =
      matchingInput?.qualityRequirement === "MUST_STAY_FRONTIER";

    if (wr.selectedPrimaryStrategy === "ROUTING") {
      const easyGroup = wr.modelGroups.find(
        (g) => g.modelId !== wr.currentModelId
      );
      if (easyGroup) {
        const easyPct = Math.round(easyGroup.requestShare * 100);
        const note = `${wr.label} routes an estimated ${easyPct}% of simpler requests to ${easyGroup.modelDisplayName} and keeps ${100 - easyPct}% on ${wr.currentModelDisplayName}.`;
        if (!seenRouting.has(note)) {
          seenRouting.add(note);
          routingNotes.push(note);
        }
      }
    } else if (isFrontierLocked) {
      const note = `${wr.label} keeps traffic splitting off to honour your "Top-tier quality only" setting.`;
      if (!seenRouting.has(note)) {
        seenRouting.add(note);
        routingNotes.push(note);
      }
    }

    for (const reason of wr.skippedReasons) {
      if (
        reason.startsWith("CACHE_") ||
        reason === "CACHING_UNSUPPORTED"
      ) {
        const readable = humanizeSkippedReason(reason);
        if (readable) {
          const item = `${wr.label}: ${readable}`;
          if (!seenCaching.has(item)) {
            seenCaching.add(item);
            cachingExceptions.push(item);
          }
        }
      }
    }

    for (const rule of wr.appliedConditionalRules ?? []) {
      const item = `${wr.label}: ${rule.description}`;
      if (!seenThresholds.has(item)) {
        seenThresholds.add(item);
        pricingThresholdAlerts.push(item);
      }
    }

    for (const assumption of wr.assumptions) {
      if (
        (assumption.includes("100K") ||
          assumption.includes("272K") ||
          assumption.includes("Scheduled cache-write adjustment")) &&
        !(wr.appliedConditionalRules ?? []).some((r) =>
          assumption.includes(r.description.slice(0, 24))
        )
      ) {
        const clean = humanizeTechnicalEnums(
          assumption.replace(/claude-haiku-5-5/gi, "Claude Haiku 5.5")
        );
        const item = `${wr.label}: ${clean}`;
        if (!seenThresholds.has(item)) {
          seenThresholds.add(item);
          pricingThresholdAlerts.push(item);
        }
      }
    }
  }

  return {
    routingNotes,
    cachingExceptions,
    pricingThresholdAlerts,
  };
}
