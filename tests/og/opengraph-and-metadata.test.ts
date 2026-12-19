import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  getPublicReportByPublicId: vi.fn(),
  imageResponseCalls: [] as Array<{
    element: unknown;
    options: Record<string, unknown>;
  }>,
}));

vi.mock("@/lib/db/reports", () => ({
  getPublicReportByPublicId: mocks.getPublicReportByPublicId,
}));

vi.mock("next/og", () => ({
  ImageResponse: class MockImageResponse extends Response {
    constructor(element: unknown, options: Record<string, unknown>) {
      mocks.imageResponseCalls.push({ element, options });
      super("mock-png-bytes", {
        status: 200,
        headers: { "Content-Type": "image/png" },
      });
    }
  },
}));

import { generateMetadata } from "@/app/reports/[public_id]/page";
import OgImage, {
  alt,
  contentType,
  size,
} from "@/app/reports/[public_id]/opengraph-image";
import { buildReportOgViewModel } from "@/lib/reports/og-summary";
import type { PublicReportData } from "@/types/results";

const VALID_PUBLIC_ID = "33333333-3333-4333-8333-333333333333";

function assertSatoriDivFlexInvariant(node: unknown, path = "root"): void {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((child, idx) =>
      assertSatoriDivFlexInvariant(child, `${path}[${idx}]`)
    );
    return;
  }

  const el = node as {
    type?: unknown;
    props?: { children?: unknown; style?: { display?: string } };
  };
  const rawChildren = el.props?.children;
  const childList = Array.isArray(rawChildren)
    ? rawChildren.filter(
        (c) => c !== null && c !== undefined && c !== false && c !== true
      )
    : rawChildren !== null &&
        rawChildren !== undefined &&
        rawChildren !== false &&
        rawChildren !== true
      ? [rawChildren]
      : [];

  if (el.type === "div" && childList.length > 1) {
    const display = el.props?.style?.display;
    expect(
      display === "flex" || display === "contents" || display === "none",
      `Satori requires explicit flex/contents/none display on <div> with ${childList.length} children at ${path}`
    ).toBe(true);
  }

  childList.forEach((child, idx) =>
    assertSatoriDivFlexInvariant(child, `${path}.${String(el.type ?? "node")}[${idx}]`)
  );
}

function makePublicReportFixture(): PublicReportData {
  return {
    publicId: VALID_PUBLIC_ID,
    createdAt: "2026-12-19T10:00:00.000Z",
    isDemoFixture: false,
    title: "LLM Cost Optimisation Report (2 Workloads)",
    summaryNote:
      "Saved December 19, 2026 using published rates checked December 17, 2026.",
    workloads: [],
    results: {
      isDemoFixture: false,
      engineVersion: "1.3.0",
      pricingCatalogCheckedAt: "2026-12-17",
      portfolioCurrentCost: 2000,
      portfolioOptimizedCost: 500,
      portfolioMeterlineCost: 400,
      portfolioPreMeterlineSavings: 1500,
      portfolioTotalSavingsWithMeterline: 1600,
      annualSavingsWithMeterline: 19200,
      showAlreadyEfficientBanner: false,
      showMeterlineCta: true,
      portfolioWaterfall: {
        downgradeSavings: 1200,
        routingSavings: 0,
        cachingSavings: 200,
        batchSavings: 100,
        meterlineSavings: 100,
      },
      workloadResults: [
        {
          workloadId: "w1",
          label: "Support Chat",
          taskType: "chat",
          currentProviderId: "openai",
          currentModelId: "gpt-6.2-sol",
          currentModelDisplayName: "GPT-6.2 Sol",
          currentMonthlyCost: 1200,
          optimizedMonthlyCost: 300,
          meterlineMonthlyCost: 240,
          monthlySavingsBeforeMeterline: 900,
          meterlineAdditionalSavings: 60,
          totalMonthlySavings: 960,
          annualSavings: 11520,
          selectedPrimaryStrategy: "DOWNGRADE",
          selectedModelIds: ["claude-sonnet-5-5"],
          recommendedSummary: "Switch to Claude Sonnet 5.5",
          explanation: "Lower spend",
          modelGroups: [],
          waterfall: {
            downgradeSavings: 900,
            routingSavings: 0,
            cachingSavings: 0,
            batchSavings: 0,
            meterlineSavings: 60,
          },
          alternatives: [],
          assumptions: [],
          skippedReasons: [],
          rejectedScenarios: [],
        },
        {
          workloadId: "w2",
          label: "Ticket Tagging",
          taskType: "classification_extraction",
          currentProviderId: "openai",
          currentModelId: "gpt-6.2-sol",
          currentModelDisplayName: "GPT-6.2 Sol",
          currentMonthlyCost: 800,
          optimizedMonthlyCost: 200,
          meterlineMonthlyCost: 160,
          monthlySavingsBeforeMeterline: 600,
          meterlineAdditionalSavings: 40,
          totalMonthlySavings: 640,
          annualSavings: 7680,
          selectedPrimaryStrategy: "DOWNGRADE",
          selectedModelIds: ["gpt-6-luna"],
          recommendedSummary: "Switch to GPT-6 Luna",
          explanation: "Lower spend",
          modelGroups: [],
          waterfall: {
            downgradeSavings: 300,
            routingSavings: 0,
            cachingSavings: 200,
            batchSavings: 100,
            meterlineSavings: 40,
          },
          alternatives: [],
          assumptions: [],
          skippedReasons: [],
          rejectedScenarios: [],
        },
      ],
    },
  };
}

describe("Dynamic Open Graph Report Image & Metadata", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.imageResponseCalls = [];
  });

  it("exports 1200x630 PNG image config and alt text", () => {
    expect(size).toEqual({ width: 1200, height: 630 });
    expect(contentType).toBe("image/png");
    expect(alt).toContain("FriendlyToken");
  });

  it("projects non-PII savings, baseline, optimised spend, and separates Meterline savings", () => {
    const fixture = makePublicReportFixture();
    const vm = buildReportOgViewModel(fixture);

    expect(vm.available).toBe(true);
    expect(vm.currentMonthlyText).toBe("$2,000/mo");
    expect(vm.optimizedMonthlyText).toBe("$500/mo");
    expect(vm.monthlySavingsText).toBe("$1,500/mo");
    expect(vm.annualSavingsText).toBe("$18,000/yr");
    expect(vm.savingsPercentText).toBe("75% lower");
    expect(vm.meterlineAdditionalText).toBe("+$100/mo");
    expect(vm.sublabel).toContain("2 saved workloads");

    const missingVm = buildReportOgViewModel(null);
    expect(missingVm.available).toBe(false);
    expect(missingVm.monthlySavingsText).toBe("—");
    expect(missingVm.meterlineAdditionalText).toBeNull();
  });

  it("generates Open Graph image responses cleanly for valid, missing, and failing lookups without exposing PII", async () => {
    const fixture = makePublicReportFixture();
    mocks.getPublicReportByPublicId.mockResolvedValueOnce(fixture);

    const validRes = await OgImage({
      params: Promise.resolve({ public_id: VALID_PUBLIC_ID }),
    });
    expect(validRes.status).toBe(200);
    expect(validRes.headers.get("Content-Type")).toBe("image/png");
    expect(mocks.imageResponseCalls).toHaveLength(1);
    expect(mocks.imageResponseCalls[0].options).toMatchObject({
      width: 1200,
      height: 630,
    });
    assertSatoriDivFlexInvariant(mocks.imageResponseCalls[0].element);
    const renderedValid = JSON.stringify(mocks.imageResponseCalls[0].element);
    expect(renderedValid).toContain("FriendlyToken");
    expect(renderedValid).toContain("$1,500/mo");
    expect(renderedValid).toContain("$2,000/mo");
    expect(renderedValid).toContain("$500/mo");
    expect(renderedValid).toContain("+$100/mo");
    expect(renderedValid).not.toContain("@");

    // Missing report returns clean branded fallback image instead of throwing 500
    mocks.getPublicReportByPublicId.mockResolvedValueOnce(null);
    const missingRes = await OgImage({
      params: Promise.resolve({ public_id: "invalid-id" }),
    });
    expect(missingRes.status).toBe(200);
    assertSatoriDivFlexInvariant(mocks.imageResponseCalls[1].element);
    expect(
      JSON.stringify(mocks.imageResponseCalls[1].element)
    ).toContain("invalid or no longer available");

    // DB failure also degrades cleanly to branded fallback card
    mocks.getPublicReportByPublicId.mockRejectedValueOnce(new Error("DB down"));
    const errorRes = await OgImage({
      params: Promise.resolve({ public_id: VALID_PUBLIC_ID }),
    });
    expect(errorRes.status).toBe(200);
  });

  it("sets summary_large_image Twitter metadata without overriding colocated opengraph-image", async () => {
    mocks.getPublicReportByPublicId.mockResolvedValueOnce(
      makePublicReportFixture()
    );
    const meta = await generateMetadata({
      params: Promise.resolve({ public_id: VALID_PUBLIC_ID }),
      searchParams: Promise.resolve({}),
    });

    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
    expect(meta.title).toContain("$1,500/mo");
    expect(
      meta.openGraph && "images" in meta.openGraph
        ? meta.openGraph.images
        : undefined
    ).toBeUndefined();
    expect(
      meta.twitter && "images" in meta.twitter ? meta.twitter.images : undefined
    ).toBeUndefined();
  });
});
