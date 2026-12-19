import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

const monitorMocks = vi.hoisted(() => ({
  runPriceAlertMonitoring: vi.fn(),
}));

vi.mock("@/lib/price-alerts/monitor", () => ({
  runPriceAlertMonitoring: monitorMocks.runPriceAlertMonitoring,
}));

import {
  GET as cronMonitorGET,
  POST as cronMonitorPOST,
} from "@/app/api/cron/price-monitor/route";
import { MonitoringMigrationMissingError } from "@/lib/db/price-alerts";
import { renderPriceDropAlertEmail } from "@/lib/email/templates/price-drop-email";
import { sendPriceDropAlertEmail } from "@/lib/email/provider";
import { MODEL_PRICES, getPricingByModelId } from "@/lib/pricing/model-prices";
import {
  buildBaselinePricingSnapshot,
  detectPriceDropsForSignup,
  mergeBaselinePricingSnapshots,
} from "@/lib/pricing/price-change-detector";
import {
  getConfiguredAppBaseUrl,
  getMetadataBaseUrl,
} from "@/lib/reports/public-report";
import type { PricingRecord } from "@/types/pricing";

function cloneCatalog(): PricingRecord[] {
  return MODEL_PRICES.map((item) => ({
    ...item,
    cache: item.cache ? { ...item.cache } : null,
    batch: item.batch ? { ...item.batch } : null,
    batchCache: item.batchCache ? { ...item.batchCache } : null,
  }));
}

describe("Price-Monitoring Pipeline, Cron Auth & Metadata Base", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.CRON_SECRET;
    delete process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.APP_URL;
    delete process.env.VERCEL_ENV;
    delete process.env.VERCEL_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.PORT;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("captures baseline snapshots and preserves pending baselines when merging stack updates", () => {
    const baseline = buildBaselinePricingSnapshot([
      "gpt-6.2-sol",
      "claude-haiku-5-5",
    ]);
    expect(baseline["gpt-6.2-sol"].inputPricePer1M).toBe(2);
    expect(baseline["gpt-6.2-sol"].outputPricePer1M).toBe(10);
    expect(baseline["claude-haiku-5-5"].cacheReadPricePer1M).toBe(0.01);

    const modifiedBaseline = {
      ...baseline,
      "gpt-6.2-sol": { ...baseline["gpt-6.2-sol"], inputPricePer1M: 3 },
    };
    const merged = mergeBaselinePricingSnapshots(modifiedBaseline, [
      "gpt-6.2-sol",
      "gemini-4-hydrogen",
    ]);
    // Existing baseline MUST stay intact (not overwritten by current catalogue).
    expect(merged["gpt-6.2-sol"].inputPricePer1M).toBe(3);
    // Newly added model receives current baseline pricing.
    expect(merged["gemini-4-hydrogen"].inputPricePer1M).toBe(1.5);
  });

  it("detects genuine price reductions across supported components and ignores increases, noise, and null-to-number additions", () => {
    const baseline = buildBaselinePricingSnapshot([
      "gpt-6.2-sol",
      "deepseek-flash",
      "mistral-small-2603",
    ]);
    const catalog = cloneCatalog();

    const sol = catalog.find((r) => r.modelId === "gpt-6.2-sol")!;
    sol.inputPricePer1M = 1.5; // -25%
    sol.outputPricePer1M = 12; // price INCREASE -> ignored
    sol.cache!.readPricePer1M = 0.08; // -20%
    sol.batch!.inputPricePer1M = 0.75; // -25%
    sol.batchCache!.writePricePer1M = 1.0; // -20%

    const ds = catalog.find((r) => r.modelId === "deepseek-flash")!;
    ds.inputPricePer1M = ds.inputPricePer1M - 1e-12; // float noise -> ignored

    const small = catalog.find((r) => r.modelId === "mistral-small-2603")!;
    small.cache = {
      minCacheTokens: 64,
      readPricePer1M: 0.01,
      writePricePer1M: 0.15,
      ttlSeconds: null,
      mode: "explicit",
    }; // null -> number is NOT a reduction

    const batch = detectPriceDropsForSignup({
      trackedModelIds: ["gpt-6.2-sol", "deepseek-flash", "mistral-small-2603"],
      baselinePricing: baseline,
      catalog,
      catalogVersion: "2027-01-15",
    });

    expect(batch).not.toBeNull();
    expect(batch!.affectedModels).toHaveLength(1);
    const drop = batch!.affectedModels[0];
    expect(drop.modelId).toBe("gpt-6.2-sol");
    expect(drop.drops.map((d) => d.component)).toEqual([
      "inputPricePer1M",
      "cacheReadPricePer1M",
      "batchInputPricePer1M",
      "batchCacheWritePricePer1M",
    ]);
    expect(drop.drops[0].dropPercent).toBe(25);
    expect(batch!.changeKey).toMatch(/^drop:2027-01-15:[0-9a-f]{32}$/);
    expect(batch!.nextBaseline["gpt-6.2-sol"].inputPricePer1M).toBe(1.5);

    // Deterministic change key across repeated calls
    const batchAgain = detectPriceDropsForSignup({
      trackedModelIds: ["gpt-6.2-sol", "deepseek-flash", "mistral-small-2603"],
      baselinePricing: baseline,
      catalog,
      catalogVersion: "2027-01-15",
    });
    expect(batchAgain?.changeKey).toBe(batch?.changeKey);

    // Unaffected user tracking another model gets null
    const unaffected = detectPriceDropsForSignup({
      trackedModelIds: ["claude-sonnet-5-5"],
      baselinePricing: buildBaselinePricingSnapshot(["claude-sonnet-5-5"]),
      catalog,
      catalogVersion: "2027-01-15",
    });
    expect(unaffected).toBeNull();
  });

  it("runs monitoring orchestration honestly: notifies only affected, deduplicates, retains baseline on failure, and supports dryRun", async () => {
    const catalog = cloneCatalog();
    const sol = catalog.find((r) => r.modelId === "gpt-6.2-sol")!;
    sol.inputPricePer1M = 1.6; // genuine reduction

    const signups = [
      {
        id: "s-affected",
        email: "dev1@example.com",
        stack: ["gpt-6.2-sol"],
        unsubscribeToken: "11111111-1111-4111-8111-111111111111",
        baselinePricing: buildBaselinePricingSnapshot(["gpt-6.2-sol"]),
        baselineCatalogVersion: "2026-12-17",
      },
      {
        id: "s-unaffected",
        email: "dev2@example.com",
        stack: ["claude-sonnet-5-5"],
        unsubscribeToken: "22222222-2222-4222-8222-222222222222",
        baselinePricing: buildBaselinePricingSnapshot(["claude-sonnet-5-5"]),
        baselineCatalogVersion: "2026-12-17",
      },
      {
        id: "s-dup",
        email: "dev3@example.com",
        stack: ["gpt-6.2-sol"],
        unsubscribeToken: "33333333-3333-4333-8333-333333333333",
        baselinePricing: buildBaselinePricingSnapshot(["gpt-6.2-sol"]),
        baselineCatalogVersion: "2026-12-17",
      },
      {
        id: "s-fail",
        email: "dev4@example.com",
        stack: ["gpt-6.2-sol"],
        unsubscribeToken: "44444444-4444-4444-8444-444444444444",
        baselinePricing: buildBaselinePricingSnapshot(["gpt-6.2-sol"]),
        baselineCatalogVersion: "2026-12-17",
      },
    ];

    const { runPriceAlertMonitoring } = await vi.importActual<
      typeof import("@/lib/price-alerts/monitor")
    >("@/lib/price-alerts/monitor");

    // Dry run never sends or writes
    const drySend = vi.fn();
    const dryClaim = vi.fn();
    const dryUpdate = vi.fn();
    const drySummary = await runPriceAlertMonitoring({
      dryRun: true,
      deps: {
        listActiveSignups: async () => signups,
        claimNotification: dryClaim,
        sendEmail: drySend,
        updateAfterCheck: dryUpdate,
        catalog,
        catalogVersion: "2027-01-15",
        baseUrl: "https://friendlytoken.example",
      },
    });
    expect(drySummary.dryRun).toBe(true);
    expect(drySummary.signupsWithDrops).toBe(3);
    expect(drySummary.noChangeCount).toBe(1);
    expect(drySend).not.toHaveBeenCalled();
    expect(dryClaim).not.toHaveBeenCalled();
    expect(dryUpdate).not.toHaveBeenCalled();

    // Real run with mocked delivery
    const markSent = vi.fn().mockResolvedValue(undefined);
    const markFailed = vi.fn().mockResolvedValue(undefined);
    const updateAfterCheck = vi.fn().mockResolvedValue(undefined);
    const sentPayloads: Array<{ to: string; unsubscribeUrl: string | null }> = [];

    const summary = await runPriceAlertMonitoring({
      dryRun: false,
      deps: {
        listActiveSignups: async () => signups,
        claimNotification: async ({ signupId }) => {
          if (signupId === "s-dup") return { status: "already_sent" };
          return {
            status: "claimed",
            notificationId: `notif-${signupId}`,
            isRetry: false,
          };
        },
        markSent,
        markFailed,
        updateAfterCheck,
        sendEmail: async (params) => {
          sentPayloads.push({
            to: params.toEmail,
            unsubscribeUrl: params.unsubscribeUrl,
          });
          if (params.toEmail === "dev4@example.com") {
            throw new Error("Mocked Resend failure");
          }
          return { providerMessageId: "re_msg_123" };
        },
        catalog,
        catalogVersion: "2027-01-15",
        baseUrl: "https://friendlytoken.example/",
      },
    });

    expect(summary).toEqual({
      ok: true,
      source: "verified_pricing_catalogue",
      catalogVersion: "2027-01-15",
      dryRun: false,
      checkedSignups: 4,
      signupsWithDrops: 3,
      sentCount: 1,
      failedCount: 1,
      skippedDuplicateCount: 1,
      noChangeCount: 1,
    });
    expect(sentPayloads.map((p) => p.to)).toEqual([
      "dev1@example.com",
      "dev4@example.com",
    ]);
    expect(sentPayloads[0].unsubscribeUrl).toBe(
      "https://friendlytoken.example/price-alerts/unsubscribe?token=11111111-1111-4111-8111-111111111111"
    );
    expect(markSent).toHaveBeenCalledWith("notif-s-affected", "re_msg_123");
    expect(markFailed).toHaveBeenCalledWith(
      "notif-s-fail",
      "Mocked Resend failure"
    );
    // Baseline advanced ONLY for s-affected, NOT for s-fail
    const affectedUpdate = updateAfterCheck.mock.calls.find(
      (c) => c[0].signupId === "s-affected"
    )?.[0];
    expect(affectedUpdate?.notified).toBe(true);
    expect(affectedUpdate?.baselinePricing?.["gpt-6.2-sol"].inputPricePer1M).toBe(
      1.6
    );
    const failedUpdate = updateAfterCheck.mock.calls.find(
      (c) => c[0].signupId === "s-fail"
    )?.[0];
    expect(failedUpdate?.baselinePricing).toBeUndefined();
    expect(failedUpdate?.notified).toBeUndefined();
  });

  it("renders escaped HTML + plain-text price-drop emails and sends List-Unsubscribe via Resend client", async () => {
    process.env.RESEND_API_KEY = "re_test_mock_key_12345";
    process.env.RESEND_FROM_EMAIL = "alerts@friendlytoken.example";

    const sol = getPricingByModelId("gpt-6.2-sol")!;
    const drop = {
      modelId: "gpt-6.2-sol",
      displayName: "<script>GPT-6.2 Sol</script>",
      providerId: "openai",
      officialPricingUrl: sol.officialPricingUrl,
      drops: [
        {
          component: "inputPricePer1M" as const,
          label: "Standard input",
          previousPricePer1M: 2,
          newPricePer1M: 1.5,
          dropPercent: 25,
        },
      ],
      updatedSnapshot: buildBaselinePricingSnapshot(["gpt-6.2-sol"])[
        "gpt-6.2-sol"
      ],
    };

    const rendered = renderPriceDropAlertEmail({
      catalogVersion: "2027-01-15",
      affectedModels: [drop],
      unsubscribeUrl:
        "https://friendlytoken.example/price-alerts/unsubscribe?token=11111111-1111-4111-8111-111111111111",
    });
    expect(rendered.html).not.toContain("<script>");
    expect(rendered.html).toContain("&lt;script&gt;GPT-6.2 Sol&lt;/script&gt;");
    expect(rendered.html).toContain("verified pricing catalogue");
    expect(rendered.text).toContain("Unsubscribe:");

    const mockSend = vi.fn().mockResolvedValue({
      data: { id: "msg_abc" },
      error: null,
    });
    const res = await sendPriceDropAlertEmail({
      toEmail: "user@example.com",
      catalogVersion: "2027-01-15",
      affectedModels: [drop],
      unsubscribeUrl:
        "https://friendlytoken.example/price-alerts/unsubscribe?token=11111111-1111-4111-8111-111111111111",
      idempotencyKey: "idem-key-1",
      client: { send: mockSend },
    });
    expect(res.providerMessageId).toBe("msg_abc");
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend.mock.calls[0][0].headers).toEqual({
      "List-Unsubscribe":
        "<https://friendlytoken.example/price-alerts/unsubscribe?token=11111111-1111-4111-8111-111111111111>",
    });
    expect(mockSend.mock.calls[0][1]).toEqual({ idempotencyKey: "idem-key-1" });
  });

  it("secures /api/cron/price-monitor with strict CRON_SECRET bearer auth and handles migration/partial failure statuses", async () => {
    // Missing secret -> 503 fail closed
    const unsetRes = await cronMonitorGET(
      new NextRequest("http://localhost:3000/api/cron/price-monitor")
    );
    expect(unsetRes.status).toBe(503);

    // Too short secret -> 503 fail closed
    process.env.CRON_SECRET = "too-short";
    const shortRes = await cronMonitorPOST(
      new NextRequest("http://localhost:3000/api/cron/price-monitor", {
        method: "POST",
        headers: { authorization: "Bearer too-short" },
      })
    );
    expect(shortRes.status).toBe(503);

    process.env.CRON_SECRET = "super-secret-cron-token-2026";
    // Missing header -> 401
    const noAuthRes = await cronMonitorGET(
      new NextRequest("http://localhost:3000/api/cron/price-monitor")
    );
    expect(noAuthRes.status).toBe(401);

    // Wrong token -> 401
    const wrongAuthRes = await cronMonitorGET(
      new NextRequest("http://localhost:3000/api/cron/price-monitor", {
        headers: { authorization: "Bearer wrong-token-value-000000" },
      })
    );
    expect(wrongAuthRes.status).toBe(401);

    // Valid token -> 200 dryRun passed through
    monitorMocks.runPriceAlertMonitoring.mockResolvedValueOnce({
      ok: true,
      source: "verified_pricing_catalogue",
      catalogVersion: "2026-12-17",
      dryRun: true,
      checkedSignups: 0,
      signupsWithDrops: 0,
      sentCount: 0,
      failedCount: 0,
      skippedDuplicateCount: 0,
      noChangeCount: 0,
    });
    const okRes = await cronMonitorGET(
      new NextRequest("http://localhost:3000/api/cron/price-monitor?dryRun=1", {
        headers: { authorization: "Bearer super-secret-cron-token-2026" },
      })
    );
    expect(okRes.status).toBe(200);
    expect(monitorMocks.runPriceAlertMonitoring).toHaveBeenCalledWith({
      dryRun: true,
    });

    // Missing migration -> 503 MIGRATION_REQUIRED
    monitorMocks.runPriceAlertMonitoring.mockRejectedValueOnce(
      new MonitoringMigrationMissingError("Migration 0004 required")
    );
    const migRes = await cronMonitorPOST(
      new NextRequest("http://localhost:3000/api/cron/price-monitor", {
        method: "POST",
        headers: { authorization: "Bearer super-secret-cron-token-2026" },
      })
    );
    expect(migRes.status).toBe(503);
    expect((await migRes.json()).code).toBe("MIGRATION_REQUIRED");
  });

  it("resolves metadataBase and canonical URLs cleanly across local, preview, and production envs", () => {
    // Local fallback when unset
    expect(getConfiguredAppBaseUrl()).toBeNull();
    expect(getMetadataBaseUrl().toString()).toBe("http://localhost:3000/");

    // Preview prefers VERCEL_URL over VERCEL_PROJECT_PRODUCTION_URL
    process.env.VERCEL_ENV = "preview";
    process.env.VERCEL_URL = "friendlytoken-git-pr.vercel.app";
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "friendlytoken.vercel.app";
    expect(getMetadataBaseUrl().toString()).toBe(
      "https://friendlytoken-git-pr.vercel.app/"
    );

    // Production prefers VERCEL_PROJECT_PRODUCTION_URL
    process.env.VERCEL_ENV = "production";
    expect(getMetadataBaseUrl().toString()).toBe(
      "https://friendlytoken.vercel.app/"
    );

    // Explicit NEXT_PUBLIC_APP_URL always wins
    process.env.NEXT_PUBLIC_APP_URL = "https://app.friendlytoken.example/";
    expect(getMetadataBaseUrl().toString()).toBe(
      "https://app.friendlytoken.example/"
    );

    // Malformed NEXT_PUBLIC_APP_URL falls back safely to localhost without throwing
    process.env.NEXT_PUBLIC_APP_URL = "not-a-valid-url";
    expect(getMetadataBaseUrl().toString()).toBe("http://localhost:3000/");
  });
});
