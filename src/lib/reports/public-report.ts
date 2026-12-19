import { isValidUuid } from "@/lib/utils/formatting";
import type {
  PortfolioOptimizationResult,
  PublicReportData,
} from "@/types/results";
import type { WorkloadLineInput } from "@/types/workload";

export const DEMO_PLAIN_ENGLISH_PROMPT =
  "We run a customer-support assistant on Claude Fable 5.2 handling 200,000 chats a month with a long system prompt, plus a nightly batch job on GPT-6.3 Astra that tags 300,000 support tickets.";

export const EXAMPLE_WORKLOAD_PRESETS: Record<
  "saas_high" | "startup_mid" | "efficient_low",
  {
    id: string;
    name: string;
    description: string;
    lines: WorkloadLineInput[];
  }
> = {
  saas_high: {
    id: "demo-saas-support",
    name: "B2B SaaS Stack (High Savings > $1,000/mo)",
    description:
      "Support bot on Claude Fable 5.2 + nightly tagging on GPT-6.3 Astra + code review on Claude Opus 5.5.",
    lines: [
      {
        id: "line-support",
        label: "Customer Support Assistant",
        providerId: "anthropic",
        modelId: "claude-fable-5-2",
        monthlyRequests: 200_000,
        avgInputTokens: 2_400,
        avgOutputTokens: 450,
        taskType: "chat",
        qualityRequirement: "GOOD_ENOUGH",
        repeatedInputPercent: 75,
        batchEligiblePercent: 0,
      },
      {
        id: "line-tagging",
        label: "Nightly Ticket Tagging",
        providerId: "openai",
        modelId: "gpt-6.3-astra",
        monthlyRequests: 300_000,
        avgInputTokens: 1_600,
        avgOutputTokens: 120,
        taskType: "classification_extraction",
        qualityRequirement: "CHEAPEST_THAT_WORKS",
        repeatedInputPercent: 70,
        batchEligiblePercent: 100,
      },
      {
        id: "line-code",
        label: "PR & Code Review Copilot",
        providerId: "anthropic",
        modelId: "claude-opus-5-5",
        monthlyRequests: 25_000,
        avgInputTokens: 4_000,
        avgOutputTokens: 900,
        taskType: "code_generation",
        qualityRequirement: "GOOD_ENOUGH",
        repeatedInputPercent: 50,
        batchEligiblePercent: 20,
      },
    ],
  },
  startup_mid: {
    id: "demo-mid-savings",
    name: "Seed DevTools App ($431/mo Savings)",
    description:
      "Frontier-locked code generation on GPT-6.2 Sol unlocking prompt caching and batch discounts.",
    lines: [
      {
        id: "line-codegen",
        label: "Automated Code Patch Pipeline",
        providerId: "openai",
        modelId: "gpt-6.2-sol",
        monthlyRequests: 150_000,
        avgInputTokens: 1_800,
        avgOutputTokens: 300,
        taskType: "code_generation",
        qualityRequirement: "MUST_STAY_FRONTIER",
        repeatedInputPercent: 80,
        batchEligiblePercent: 30,
      },
    ],
  },
  efficient_low: {
    id: "demo-efficient-stack",
    name: "Already-Optimised Stack (< $50/mo)",
    description:
      "High-volume classifier already running GPT-6 Luna; triggers the honest already-optimised state.",
    lines: [
      {
        id: "line-efficient",
        label: "Production Classifier",
        providerId: "openai",
        modelId: "gpt-6-luna",
        monthlyRequests: 250_000,
        avgInputTokens: 900,
        avgOutputTokens: 100,
        taskType: "classification_extraction",
        qualityRequirement: "CHEAPEST_THAT_WORKS",
        repeatedInputPercent: 40,
        batchEligiblePercent: 10,
      },
    ],
  },
};

export const DEMO_RESULTS_BY_ID: Record<string, PortfolioOptimizationResult> = {
  "demo-saas-support": {
    isDemoFixture: true,
    fixtureId: "demo-saas-support",
    fixtureTitle: "B2B SaaS Stack (Illustrative Demo Fixture)",
    engineVersion: "1.2-demo-fixture",
    pricingCatalogCheckedAt: "2026-12-17",
    portfolioCurrentCost: 13_570,
    portfolioOptimizedCost: 1_708.5585,
    portfolioMeterlineCost: 1_366.8468,
    portfolioPreMeterlineSavings: 11_861.4415,
    portfolioTotalSavingsWithMeterline: 12_203.1532,
    annualSavingsWithMeterline: 146_437.8384,
    showAlreadyEfficientBanner: false,
    showMeterlineCta: true,
    portfolioWaterfall: {
      downgradeSavings: 10_794,
      routingSavings: 331.5,
      cachingSavings: 672.699,
      batchSavings: 63.2425,
      meterlineSavings: 341.7117,
    },
    workloadResults: [
      {
        workloadId: "line-support",
        label: "Customer Support Assistant",
        taskType: "chat",
        currentProviderId: "anthropic",
        currentModelId: "claude-fable-5-2",
        currentModelDisplayName: "Claude Fable 5.2",
        currentMonthlyCost: 7_440,
        optimizedMonthlyCost: 1_305.6,
        meterlineMonthlyCost: 1_044.48,
        monthlySavingsBeforeMeterline: 6_134.4,
        meterlineAdditionalSavings: 261.12,
        totalMonthlySavings: 6_395.52,
        annualSavings: 76_746.24,
        selectedPrimaryStrategy: "DOWNGRADE",
        selectedModelIds: ["claude-sonnet-5-5"],
        recommendedSummary: "Switch to Claude Sonnet 5.5 + Prompt Caching",
        explanation:
          "Downgrades from Claude Fable 5.2 to mid-tier Claude Sonnet 5.5 and caches the 1,800-token repeated prefix (passing Anthropic's 512-token floor; same-provider tie-breaker beats GPT-6.2 Sol).",
        modelGroups: [
          {
            modelId: "claude-sonnet-5-5",
            modelDisplayName: "Claude Sonnet 5.5",
            providerId: "anthropic",
            requestShare: 1,
            monthlyRequests: 200_000,
            monthlyCost: 1_305.6,
            cachingEnabled: true,
            batchEnabled: false,
            selectedScenario: "CACHING",
          },
        ],
        waterfall: {
          downgradeSavings: 5_580,
          routingSavings: 0,
          cachingSavings: 554.4,
          batchSavings: 0,
          meterlineSavings: 261.12,
        },
        alternatives: [
          {
            modelId: "claude-sonnet-5-5",
            displayName: "Claude Sonnet 5.5",
            providerId: "anthropic",
            estimatedMonthlyCost: 1_305.6,
            configurationLabel: "Prompt Caching (512-tok floor)",
            taskTier: "mid",
            inputPricePer1M: 2.0,
            outputPricePer1M: 10.0,
            mainTradeOff:
              "Same-provider migration; lower Arena chat Elo (1,469–1,473) than Fable 5.2.",
          },
          {
            modelId: "gpt-6.2-sol",
            displayName: "GPT-6.2 Sol",
            providerId: "openai",
            estimatedMonthlyCost: 1_305.6,
            configurationLabel: "Prompt Caching (1,024-tok floor)",
            taskTier: "mid",
            inputPricePer1M: 2.0,
            outputPricePer1M: 10.0,
            mainTradeOff:
              "Cross-provider shift; identical $1,305.60 total but triggers 2x cliff above 272K tokens.",
          },
          {
            modelId: "gemini-4-hydrogen",
            displayName: "Gemini 4 Hydrogen",
            providerId: "google",
            estimatedMonthlyCost: 1_395,
            configurationLabel: "No Caching (1,800 < 4,096 min)",
            taskTier: "frontier",
            inputPricePer1M: 1.5,
            outputPricePer1M: 7.5,
            mainTradeOff:
              "Maintains frontier chat tier, but 1,800-token prefix falls below Google's 4,096-token cache minimum.",
          },
        ],
        assumptions: [
          "Assumed 85% cache hit rate on repeated prefix tokens above provider minimum.",
          "Meterline committed capacity modeled at flat 20% assignment discount.",
        ],
        skippedReasons: [],
        rejectedScenarios: [],
      },
      {
        workloadId: "line-tagging",
        label: "Nightly Ticket Tagging",
        taskType: "classification_extraction",
        currentProviderId: "openai",
        currentModelId: "gpt-6.3-astra",
        currentModelDisplayName: "GPT-6.3 Astra",
        currentMonthlyCost: 5_280,
        optimizedMonthlyCost: 20.778,
        meterlineMonthlyCost: 16.6224,
        monthlySavingsBeforeMeterline: 5_259.222,
        meterlineAdditionalSavings: 4.1556,
        totalMonthlySavings: 5_263.3776,
        annualSavings: 63_160.5312,
        selectedPrimaryStrategy: "DOWNGRADE",
        selectedModelIds: ["gpt-6-luna"],
        recommendedSummary:
          "Switch to GPT-6 Luna + Prompt Caching + Batch API",
        explanation:
          "Moves nightly classification off GPT-6.3 Astra to GPT-6 Luna and applies verified Batch + Caching stacking across 100% batch-eligible traffic.",
        modelGroups: [
          {
            modelId: "gpt-6-luna",
            modelDisplayName: "GPT-6 Luna",
            providerId: "openai",
            requestShare: 1,
            monthlyRequests: 300_000,
            monthlyCost: 20.778,
            cachingEnabled: true,
            batchEnabled: true,
            selectedScenario: "CACHING_BATCH",
          },
        ],
        waterfall: {
          downgradeSavings: 5_214,
          routingSavings: 0,
          cachingSavings: 24.444,
          batchSavings: 20.778,
          meterlineSavings: 4.1556,
        },
        alternatives: [
          {
            modelId: "gpt-6-luna",
            displayName: "GPT-6 Luna",
            providerId: "openai",
            estimatedMonthlyCost: 20.778,
            configurationLabel: "Caching + 100% Batch (VERIFIED)",
            taskTier: "mid",
            inputPricePer1M: 0.1,
            outputPricePer1M: 0.5,
            mainTradeOff:
              "Same-provider switch; mid-tier extraction ceiling (LiveBench 2.0 58.3–60.4) vs frontier.",
          },
          {
            modelId: "claude-haiku-5-5",
            displayName: "Claude Haiku 5.5",
            providerId: "anthropic",
            estimatedMonthlyCost: 20.778,
            configurationLabel: "Caching + 100% Batch (VERIFIED)",
            taskTier: "mid",
            inputPricePer1M: 0.1,
            outputPricePer1M: 0.5,
            mainTradeOff:
              "Strict 5x price cliff above 100K prompt tokens and ~30% tokenizer expansion on Claude 5.",
          },
          {
            modelId: "openai/gpt-oss-20b",
            displayName: "GPT-OSS 20B (Groq)",
            providerId: "groq",
            estimatedMonthlyCost: 47.28,
            configurationLabel: "Batch Only (Stacking PROHIBITED)",
            taskTier: "small",
            inputPricePer1M: 0.17,
            outputPricePer1M: 0.36,
            mainTradeOff:
              "Ultra-fast LPU throughput, but Groq prohibits Batch + Cache stacking and limits complex schemas.",
          },
        ],
        assumptions: [
          "Assumed 85% cache hit rate on 1,120 repeated prefix tokens (>= 1,024 OpenAI minimum).",
          "100% of nightly tagging requests queued within 24-hour Batch API window.",
        ],
        skippedReasons: [],
        rejectedScenarios: [],
      },
      {
        workloadId: "line-code",
        label: "PR & Code Review Copilot",
        taskType: "code_generation",
        currentProviderId: "anthropic",
        currentModelId: "claude-opus-5-5",
        currentModelDisplayName: "Claude Opus 5.5",
        currentMonthlyCost: 850,
        optimizedMonthlyCost: 382.1805,
        meterlineMonthlyCost: 305.7444,
        monthlySavingsBeforeMeterline: 467.8195,
        meterlineAdditionalSavings: 76.4361,
        totalMonthlySavings: 544.2556,
        annualSavings: 6_531.0672,
        selectedPrimaryStrategy: "ROUTING",
        selectedModelIds: ["claude-opus-5-5", "claude-haiku-5-5"],
        recommendedSummary:
          "Route 40% easy requests to Claude Haiku 5.5 + Caching & Batch",
        explanation:
          "Keeps 60% of complex repository diffs on Claude Opus 5.5 while routing 40% of routine checks to Claude Haiku 5.5, with verified caching and 20% batching on both cohorts.",
        modelGroups: [
          {
            modelId: "claude-opus-5-5",
            modelDisplayName: "Claude Opus 5.5",
            providerId: "anthropic",
            requestShare: 0.6,
            monthlyRequests: 15_000,
            monthlyCost: 373.851,
            cachingEnabled: true,
            batchEnabled: true,
            selectedScenario: "CACHING_BATCH",
          },
          {
            modelId: "claude-haiku-5-5",
            modelDisplayName: "Claude Haiku 5.5",
            providerId: "anthropic",
            requestShare: 0.4,
            monthlyRequests: 10_000,
            monthlyCost: 8.3295,
            cachingEnabled: true,
            batchEnabled: true,
            selectedScenario: "CACHING_BATCH",
          },
        ],
        waterfall: {
          downgradeSavings: 0,
          routingSavings: 331.5,
          cachingSavings: 93.855,
          batchSavings: 42.4645,
          meterlineSavings: 76.4361,
        },
        alternatives: [
          {
            modelId: "claude-sonnet-5-5",
            displayName: "Claude Sonnet 5.5",
            providerId: "anthropic",
            estimatedMonthlyCost: 221.4,
            configurationLabel: "Caching + 20% Batch (Full Downgrade Demo Alt)",
            taskTier: "frontier",
            inputPricePer1M: 2.0,
            outputPricePer1M: 10.0,
            mainTradeOff:
              "Lower cost at medium/high effort; max reasoning effort can inflate output tokens.",
          },
          {
            modelId: "gpt-6.2-sol",
            displayName: "GPT-6.2 Sol",
            providerId: "openai",
            estimatedMonthlyCost: 221.4,
            configurationLabel: "Caching + 20% Batch",
            taskTier: "frontier",
            inputPricePer1M: 2.0,
            outputPricePer1M: 10.0,
            mainTradeOff:
              "Strong Terminal-Bench 4.1 efficiency ($1.01/task), cross-provider switch.",
          },
          {
            modelId: "gemini-4-hydrogen",
            displayName: "Gemini 4 Hydrogen",
            providerId: "google",
            estimatedMonthlyCost: 286.88,
            configurationLabel: "20% Batch (2,000 < 4,096 cache min)",
            taskTier: "mid",
            inputPricePer1M: 1.5,
            outputPricePer1M: 7.5,
            mainTradeOff:
              "Prefix below Google 4,096-token cache floor; mid-tier coding rather than frontier.",
          },
        ],
        assumptions: [
          "Assumed 40% easy-request routing split for code_generation when qualityRequirement is GOOD_ENOUGH.",
          "Routing keeps complex 60% cohort on Claude Opus 5.5.",
        ],
        skippedReasons: [],
        rejectedScenarios: [],
      },
    ],
  },
  "demo-mid-savings": {
    isDemoFixture: true,
    fixtureId: "demo-mid-savings",
    fixtureTitle: "Seed DevTools App (Illustrative Demo Fixture)",
    engineVersion: "1.2-demo-fixture",
    pricingCatalogCheckedAt: "2026-12-17",
    portfolioCurrentCost: 990,
    portfolioOptimizedCost: 558.756,
    portfolioMeterlineCost: 447.0048,
    portfolioPreMeterlineSavings: 431.244,
    portfolioTotalSavingsWithMeterline: 542.9952,
    annualSavingsWithMeterline: 6_515.9424,
    showAlreadyEfficientBanner: false,
    showMeterlineCta: false,
    portfolioWaterfall: {
      downgradeSavings: 0,
      routingSavings: 0,
      cachingSavings: 332.64,
      batchSavings: 98.604,
      meterlineSavings: 111.7512,
    },
    workloadResults: [
      {
        workloadId: "line-codegen",
        label: "Automated Code Patch Pipeline",
        taskType: "code_generation",
        currentProviderId: "openai",
        currentModelId: "gpt-6.2-sol",
        currentModelDisplayName: "GPT-6.2 Sol",
        currentMonthlyCost: 990,
        optimizedMonthlyCost: 558.756,
        meterlineMonthlyCost: 447.0048,
        monthlySavingsBeforeMeterline: 431.244,
        meterlineAdditionalSavings: 111.7512,
        totalMonthlySavings: 542.9952,
        annualSavings: 6_515.9424,
        selectedPrimaryStrategy: "NONE",
        selectedModelIds: ["gpt-6.2-sol"],
        recommendedSummary: "Keep GPT-6.2 Sol + Enable Caching & Batch API",
        explanation:
          "Quality requirement MUST_STAY_FRONTIER disables routing, and GPT-6.2 Sol is already the lowest-cost frontier code_generation model; savings come purely from caching (1,440 >= 1,024) and 30% batching.",
        modelGroups: [
          {
            modelId: "gpt-6.2-sol",
            modelDisplayName: "GPT-6.2 Sol",
            providerId: "openai",
            requestShare: 1,
            monthlyRequests: 150_000,
            monthlyCost: 558.756,
            cachingEnabled: true,
            batchEnabled: true,
            selectedScenario: "CACHING_BATCH",
          },
        ],
        waterfall: {
          downgradeSavings: 0,
          routingSavings: 0,
          cachingSavings: 332.64,
          batchSavings: 98.604,
          meterlineSavings: 111.7512,
        },
        alternatives: [
          {
            modelId: "gpt-6.2-sol",
            displayName: "GPT-6.2 Sol",
            providerId: "openai",
            estimatedMonthlyCost: 558.756,
            configurationLabel: "Caching + 30% Batch (Current Optimal)",
            taskTier: "frontier",
            inputPricePer1M: 2.0,
            outputPricePer1M: 10.0,
            mainTradeOff:
              "Already lowest-cost verified frontier coding option under current parameters.",
          },
          {
            modelId: "claude-sonnet-5-5",
            displayName: "Claude Sonnet 5.5",
            providerId: "anthropic",
            estimatedMonthlyCost: 558.756,
            configurationLabel: "Caching + 30% Batch",
            taskTier: "frontier",
            inputPricePer1M: 2.0,
            outputPricePer1M: 10.0,
            mainTradeOff:
              "Matches token rate, but Anthropic's ~1.30x tokenizer density can raise actual token bill on identical text.",
          },
          {
            modelId: "moonshotai/Kimi-K3.1-Pro",
            displayName: "Kimi K3.1 Pro (Together AI)",
            providerId: "together",
            estimatedMonthlyCost: 904.68,
            configurationLabel: "Prompt Caching (min tokens unverified)",
            taskTier: "frontier",
            inputPricePer1M: 2.0,
            outputPricePer1M: 10.0,
            mainTradeOff:
              "Together AI serverless Batch has 0% discount and unknown maxOutputTokens (null).",
          },
        ],
        assumptions: [
          "MUST_STAY_FRONTIER keeps routing disabled per COE v1.2.",
          "Assumed 85% cache hit rate on 1,440 repeated prefix tokens.",
        ],
        skippedReasons: [],
        rejectedScenarios: ["ROUTING_DISABLED_BY_QUALITY_REQUIREMENT"],
      },
    ],
  },
  "demo-efficient-stack": {
    isDemoFixture: true,
    fixtureId: "demo-efficient-stack",
    fixtureTitle: "Already-Optimised Stack (Illustrative Demo Fixture)",
    engineVersion: "1.2-demo-fixture",
    pricingCatalogCheckedAt: "2026-12-17",
    portfolioCurrentCost: 35,
    portfolioOptimizedCost: 33.25,
    portfolioMeterlineCost: 26.6,
    portfolioPreMeterlineSavings: 1.75,
    portfolioTotalSavingsWithMeterline: 8.4,
    annualSavingsWithMeterline: 100.8,
    showAlreadyEfficientBanner: true,
    showMeterlineCta: false,
    portfolioWaterfall: {
      downgradeSavings: 0,
      routingSavings: 0,
      cachingSavings: 0,
      batchSavings: 1.75,
      meterlineSavings: 6.65,
    },
    workloadResults: [
      {
        workloadId: "line-efficient",
        label: "Production Classifier",
        taskType: "classification_extraction",
        currentProviderId: "openai",
        currentModelId: "gpt-6-luna",
        currentModelDisplayName: "GPT-6 Luna",
        currentMonthlyCost: 35,
        optimizedMonthlyCost: 33.25,
        meterlineMonthlyCost: 26.6,
        monthlySavingsBeforeMeterline: 1.75,
        meterlineAdditionalSavings: 6.65,
        totalMonthlySavings: 8.4,
        annualSavings: 100.8,
        selectedPrimaryStrategy: "NONE",
        selectedModelIds: ["gpt-6-luna"],
        recommendedSummary: "Keep GPT-6 Luna + 10% Batch API",
        explanation:
          "Already running one of the lowest-cost verified classifiers. Caching is skipped because 360 repeated prefix tokens sit below OpenAI's 1,024-token floor; only $1.75/mo comes from 10% batching.",
        modelGroups: [
          {
            modelId: "gpt-6-luna",
            modelDisplayName: "GPT-6 Luna",
            providerId: "openai",
            requestShare: 1,
            monthlyRequests: 250_000,
            monthlyCost: 33.25,
            cachingEnabled: false,
            batchEnabled: true,
            selectedScenario: "BATCH",
          },
        ],
        waterfall: {
          downgradeSavings: 0,
          routingSavings: 0,
          cachingSavings: 0,
          batchSavings: 1.75,
          meterlineSavings: 6.65,
        },
        alternatives: [
          {
            modelId: "gpt-6-luna",
            displayName: "GPT-6 Luna",
            providerId: "openai",
            estimatedMonthlyCost: 33.25,
            configurationLabel: "10% Batch Only",
            taskTier: "mid",
            inputPricePer1M: 0.1,
            outputPricePer1M: 0.5,
            mainTradeOff:
              "Already optimal for classification_extraction under 1,024-token prefix.",
          },
          {
            modelId: "openai/gpt-oss-20b",
            displayName: "GPT-OSS 20B (Groq)",
            providerId: "groq",
            estimatedMonthlyCost: 44.89,
            configurationLabel: "10% Batch Only",
            taskTier: "small",
            inputPricePer1M: 0.17,
            outputPricePer1M: 0.36,
            mainTradeOff:
              "Groq input rate ($0.17/1M) is higher than GPT-6 Luna ($0.10/1M) after December 2026 rate hike.",
          },
          {
            modelId: "gemini-3.5-flash-lite",
            displayName: "Gemini 3.5 Flash-Lite",
            providerId: "google",
            estimatedMonthlyCost: 123.5,
            configurationLabel: "10% Batch Only",
            taskTier: "small",
            inputPricePer1M: 0.3,
            outputPricePer1M: 2.5,
            mainTradeOff:
              "3x higher input and 5x higher output price per 1M tokens than GPT-6 Luna.",
          },
        ],
        assumptions: [
          "Pre-Meterline savings ($1.75/mo) is below the $50/mo threshold.",
        ],
        skippedReasons: ["CACHE_PREFIX_BELOW_MINIMUM (360 < 1,024 tokens)"],
        rejectedScenarios: [],
      },
    ],
  },
};

export function getPublicReportPath(publicId: string): string {
  const cleanId = publicId.trim();
  if (!cleanId) {
    throw new Error("A non-empty public report ID is required.");
  }
  return `/reports/${encodeURIComponent(cleanId)}`;
}

export function normalizeAppBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/^["']|["']$/g, "");
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("Application canonical base URL is not a valid URL.");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Application canonical base URL must use http or https.");
  }
  if (parsed.username || parsed.password) {
    throw new Error("Application canonical base URL must not contain credentials.");
  }

  const normalizedPath = parsed.pathname.replace(/\/+$/, "");
  return `${parsed.origin}${normalizedPath}`;
}

export function getConfiguredAppBaseUrl(): string | null {
  const isPreview = process.env.VERCEL_ENV === "preview";
  const vercelHost = isPreview
    ? process.env.VERCEL_URL?.trim() ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
    : process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
      process.env.VERCEL_URL?.trim();

  const candidates = [
    process.env.NEXT_PUBLIC_APP_URL?.trim(),
    process.env.APP_URL?.trim(),
    vercelHost ? `https://${vercelHost.replace(/^https?:\/\//i, "")}` : "",
  ];

  for (const candidate of candidates) {
    if (candidate) {
      return candidate;
    }
  }

  return null;
}

export function getMetadataBaseUrl(): URL {
  const configured = getConfiguredAppBaseUrl();
  if (configured) {
    try {
      return new URL(normalizeAppBaseUrl(configured));
    } catch {
      // Fall through to local origin fallback if env var is malformed.
    }
  }

  const port = process.env.PORT?.trim();
  const safePort = port && /^\d+$/.test(port) ? port : "3000";
  return new URL(`http://localhost:${safePort}`);
}

export function buildPublicReportUrl(
  publicId: string,
  baseUrlOverride?: string
): string {
  const cleanId = publicId.trim();
  if (!isValidUuid(cleanId)) {
    throw new Error("Public report ID must be a valid UUID.");
  }

  const rawBaseUrl = baseUrlOverride?.trim() || getConfiguredAppBaseUrl();
  if (!rawBaseUrl) {
    throw new Error(
      "Canonical application URL (NEXT_PUBLIC_APP_URL) is not configured."
    );
  }

  const normalizedBase = normalizeAppBaseUrl(rawBaseUrl);
  return `${normalizedBase}${getPublicReportPath(cleanId)}`;
}

export function sanitizeForPublicReport(data: {
  publicId: string;
  createdAt: string;
  isDemoFixture: boolean;
  title: string;
  summaryNote: string;
  workloads: WorkloadLineInput[];
  results: PortfolioOptimizationResult;
  email?: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: string;
}): PublicReportData {
  // Explicitly construct a minimal allowlisted shape so private lead fields and
  // internal report primary keys are never exposed in public report responses.
  return {
    publicId: data.publicId,
    createdAt: data.createdAt,
    isDemoFixture: Boolean(data.isDemoFixture),
    title: data.title,
    summaryNote: data.summaryNote,
    workloads: data.workloads,
    results: data.results,
  };
}

export function getPublicDemoReport(reportId: string): PublicReportData {
  const normalized = reportId.trim();
  const presetMatch = Object.values(EXAMPLE_WORKLOAD_PRESETS).find(
    (preset) => preset.id === normalized
  );
  const selectedPreset = presetMatch ?? EXAMPLE_WORKLOAD_PRESETS.saas_high;
  const selectedResult =
    DEMO_RESULTS_BY_ID[selectedPreset.id] ??
    DEMO_RESULTS_BY_ID["demo-saas-support"];

  return sanitizeForPublicReport({
    publicId: normalized || selectedPreset.id,
    createdAt: "2026-12-17",
    isDemoFixture: true,
    title: presetMatch
      ? selectedPreset.name
      : `Shared Report Preview (${normalized})`,
    summaryNote:
      "Illustrative public report view. Email addresses and company names are always stripped from public URLs.",
    workloads: selectedPreset.lines,
    results: selectedResult,
  });
}
