import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

interface MockReportRow {
  id: string;
  public_id: string;
  workload_snapshot: unknown[];
  result_snapshot: Record<string, unknown>;
  pricing_snapshot: Record<string, unknown>;
  engine_version: string;
  pricing_catalog_version: string;
  created_at: string;
  deleted?: boolean;
}

interface MockLeadRow {
  id: string;
  report_id: string;
  email: string;
  company_name: string | null;
  role: string | null;
  monthly_llm_spend_band: string | null;
  marketing_opt_in: boolean;
  email_delivery_status: "pending" | "sending" | "sent" | "failed";
  email_provider_id: string | null;
  email_error: string | null;
  email_sent_at: string | null;
  created_at: string;
  updated_at: string;
}

const state = vi.hoisted(() => ({
  reports: [] as MockReportRow[],
  leads: [] as MockLeadRow[],
  selectedReportColumns: [] as string[],
  incrementRateLimit: vi.fn(),
  resendSend: vi.fn(),
  resendInstances: [] as string[],
}));

vi.mock("@/lib/db/rate-limits", () => ({
  incrementApiRateLimitRecord: state.incrementRateLimit,
}));

vi.mock("resend", () => ({
  Resend: class MockResend {
    emails = {
      send: state.resendSend,
    };

    constructor(apiKey: string) {
      state.resendInstances.push(apiKey);
    }
  },
}));

vi.mock("@/lib/db/client", () => ({
  getSupabaseAdmin: () => ({
    from: (table: string) => {
      if (table === "reports") {
        return {
          delete: () => {
            throw new Error("Reports table must never be deleted on email failure.");
          },
          select: (columns: string) => {
            state.selectedReportColumns.push(columns);
            const filters: Record<string, string> = {};
            const builder = {
              eq: (col: string, val: string) => {
                filters[col] = val;
                return builder;
              },
              maybeSingle: async () => {
                const row =
                  state.reports.find((r) => {
                    if (r.deleted) return false;
                    return Object.entries(filters).every(([k, v]) => {
                      if (k === "id") return r.id === v;
                      if (k === "public_id") return r.public_id === v;
                      return false;
                    });
                  }) ?? null;

                if (!row) {
                  return { data: null, error: null };
                }

                // Project only explicitly requested columns so tests detect accidental selection of internal fields.
                const requested = columns
                  .split(",")
                  .map((c) => c.trim())
                  .filter(Boolean);
                const projected: Record<string, unknown> = {};
                for (const col of requested) {
                  projected[col] = (row as unknown as Record<string, unknown>)[
                    col
                  ];
                }
                return { data: projected, error: null };
              },
            };
            return builder;
          },
        };
      }

      if (table === "leads") {
        return {
          select: () => ({
            eq: async (_col: string, reportId: string) => ({
              data: state.leads.filter((l) => l.report_id === reportId),
              error: null,
            }),
          }),
          insert: (payload: Partial<MockLeadRow>) => ({
            select: () => ({
              single: async () => {
                const dup = state.leads.find(
                  (l) =>
                    l.report_id === payload.report_id &&
                    l.email.toLowerCase() ===
                      String(payload.email ?? "").toLowerCase()
                );
                if (dup) {
                  return {
                    data: null,
                    error: {
                      code: "23505",
                      message: "duplicate key value violates unique constraint",
                    },
                  };
                }
                const newRow: MockLeadRow = {
                  id: `lead-${state.leads.length + 1}`,
                  report_id: String(payload.report_id),
                  email: String(payload.email),
                  company_name: payload.company_name ?? null,
                  role: payload.role ?? null,
                  monthly_llm_spend_band: payload.monthly_llm_spend_band ?? null,
                  marketing_opt_in: Boolean(payload.marketing_opt_in),
                  email_delivery_status: payload.email_delivery_status ?? "pending",
                  email_provider_id: null,
                  email_error: null,
                  email_sent_at: null,
                  created_at: "2026-12-19T12:00:00.000Z",
                  updated_at: String(
                    payload.updated_at ?? "2026-12-19T12:00:00.000Z"
                  ),
                };
                state.leads.push(newRow);
                return { data: { id: newRow.id }, error: null };
              },
            }),
          }),
          update: (updates: Partial<MockLeadRow>) => {
            const ctx: { id?: string; allowedStatuses?: string[] } = {};
            const applyMatchingUpdate = (): MockLeadRow | null => {
              const target = state.leads.find(
                (l) =>
                  l.id === ctx.id &&
                  (!ctx.allowedStatuses ||
                    ctx.allowedStatuses.includes(l.email_delivery_status))
              );
              if (!target) return null;
              Object.assign(target, updates);
              return target;
            };
            const chain = {
              eq: (col: string, val: string) => {
                if (col === "id") ctx.id = val;
                return chain;
              },
              in: (col: string, vals: string[]) => {
                if (col === "email_delivery_status") {
                  ctx.allowedStatuses = vals;
                }
                return chain;
              },
              select: () => ({
                maybeSingle: async () => {
                  const updated = applyMatchingUpdate();
                  if (!updated) {
                    return { data: null, error: null };
                  }
                  return { data: { id: updated.id }, error: null };
                },
              }),
              then: (
                resolve: (value: { data: null; error: null }) => void
              ) => {
                applyMatchingUpdate();
                resolve({ data: null, error: null });
              },
            };
            return chain;
          },
        };
      }

      throw new Error(`Unexpected table: ${table}`);
    },
  }),
}));

import { POST as leadsPOST } from "@/app/api/leads/route";
import { GET as reportsGET } from "@/app/api/reports/route";
import { getPublicReportByPublicId } from "@/lib/db/reports";
import * as optimizerModule from "@/lib/optimizer/optimizer";
import {
  buildPublicReportUrl,
  sanitizeForPublicReport,
} from "@/lib/reports/public-report";
import {
  buildNonRepetitiveCalculationNotes,
  formatModelTierBadge,
  getQualitySettingMeta,
  humanizeConfigurationText,
  humanizeSkippedReason,
  humanizeTradeOffText,
} from "@/lib/reports/plain-english";

const INTERNAL_REPORT_ID = "11111111-1111-4111-8111-111111111111";
const PUBLIC_REPORT_ID = "22222222-2222-4222-8222-222222222222";

function seedSampleReport(): MockReportRow {
  return {
    id: INTERNAL_REPORT_ID,
    public_id: PUBLIC_REPORT_ID,
    engine_version: "1.2.0",
    pricing_catalog_version: "2026-12-17",
    created_at: "2026-12-19T08:30:00.000Z",
    workload_snapshot: [
      {
        id: "wl-support",
        label: "Customer <script>alert(1)</script> Assistant",
        providerId: "openai",
        modelId: "gpt-6.2-sol",
        monthlyRequests: 80_000,
        avgInputTokens: 3_000,
        avgOutputTokens: 500,
        taskType: "chat",
        qualityRequirement: "GOOD_ENOUGH",
        repeatedInputPercent: 75,
        batchEligiblePercent: 0,
      },
    ],
    result_snapshot: {
      isDemoFixture: false,
      engineVersion: "1.2.0",
      pricingCatalogCheckedAt: "2026-12-17",
      portfolioCurrentCost: 880,
      portfolioOptimizedCost: 224.5,
      portfolioMeterlineCost: 179.6,
      portfolioPreMeterlineSavings: 655.5,
      portfolioTotalSavingsWithMeterline: 700.4,
      annualSavingsWithMeterline: 8404.8,
      showAlreadyEfficientBanner: false,
      showMeterlineCta: false,
      portfolioWaterfall: {
        downgradeSavings: 520,
        routingSavings: 0,
        cachingSavings: 135.5,
        batchSavings: 0,
        meterlineSavings: 44.9,
      },
      workloadResults: [
        {
          workloadId: "wl-support",
          label: "Customer <script>alert(1)</script> Assistant",
          taskType: "chat",
          currentProviderId: "openai",
          currentModelId: "gpt-6.2-sol",
          currentModelDisplayName: "GPT-6.2 Sol",
          currentMonthlyCost: 880,
          optimizedMonthlyCost: 224.5,
          meterlineMonthlyCost: 179.6,
          monthlySavingsBeforeMeterline: 655.5,
          meterlineAdditionalSavings: 44.9,
          totalMonthlySavings: 700.4,
          annualSavings: 7866,
          selectedPrimaryStrategy: "DOWNGRADE",
          selectedModelIds: ["claude-sonnet-5-5"],
          recommendedSummary: "Switch to Claude Sonnet 5.5 + Prompt Caching",
          explanation: "Saves $655.50/month while meeting Good Enough chat tier.",
          modelGroups: [],
          waterfall: {
            downgradeSavings: 520,
            routingSavings: 0,
            cachingSavings: 135.5,
            batchSavings: 0,
            meterlineSavings: 44.9,
          },
          alternatives: [],
          assumptions: [],
          skippedReasons: [],
          rejectedScenarios: [],
        },
      ],
    },
    pricing_snapshot: {
      catalogCheckedAt: "2026-12-17",
      currency: "USD",
      unit: "1M tokens",
      meterlineDiscountFactor: 0.8,
      modelsUsed: [],
    },
  };
}

function makeLeadRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost:3000/api/leads", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "198.51.100.77",
    },
    body: JSON.stringify(body),
  });
}

describe("Transactional Report Email & Public Report Retrieval", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.reports = [seedSampleReport()];
    state.leads = [];
    state.selectedReportColumns = [];
    state.resendInstances = [];
    state.incrementRateLimit.mockResolvedValue(1);
    state.resendSend.mockResolvedValue({
      data: { id: "email_msg_123" },
      error: null,
    });

    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://friendlytoken.example.com/");
    vi.stubEnv("RESEND_API_KEY", "re_test_mock_key_only");
    vi.stubEnv(
      "RESEND_FROM_EMAIL",
      "FriendlyToken <reports@friendlytoken.example.com>"
    );
    vi.stubEnv("EMAIL_FROM", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("1 & 3. saves lead first, calls mocked Resend with clean HTML/plain-text & canonical link, and marks delivery sent", async () => {
    let leadStatusDuringSend: string | undefined;
    state.resendSend.mockImplementationOnce(async () => {
      leadStatusDuringSend = state.leads[0]?.email_delivery_status;
      return { data: { id: "re_msg_9001" }, error: null };
    });

    const response = await leadsPOST(
      makeLeadRequest({
        reportId: INTERNAL_REPORT_ID,
        email: "  Alice.Smith@Example.COM ",
        companyName: "Acme AI Labs",
        role: "VP Engineering",
        monthlySpendBand: "2500_to_10000",
        marketingOptIn: false,
      })
    );

    const json = await response.json();
    expect(response.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.leadSaved).toBe(true);
    expect(json.reportSaved).toBe(true);
    expect(json.emailSent).toBe(true);
    expect(json.alreadySent).toBe(false);
    expect(json.publicId).toBe(PUBLIC_REPORT_ID);
    expect(json.reportPath).toBe(`/reports/${PUBLIC_REPORT_ID}`);
    expect(json.reportUrl).toBe(
      `https://friendlytoken.example.com/reports/${PUBLIC_REPORT_ID}`
    );

    // Lead row persisted and transitioned to 'sending' BEFORE Resend call ran
    expect(leadStatusDuringSend).toBe("sending");
    expect(state.leads).toHaveLength(1);
    expect(state.leads[0].email).toBe("alice.smith@example.com");
    expect(state.leads[0].company_name).toBe("Acme AI Labs");
    expect(state.leads[0].role).toBe("VP Engineering");
    expect(state.leads[0].monthly_llm_spend_band).toBe("2500_to_10000");
    expect(state.leads[0].marketing_opt_in).toBe(false);
    expect(state.leads[0].email_delivery_status).toBe("sent");
    expect(state.leads[0].email_provider_id).toBe("re_msg_9001");
    expect(state.leads[0].email_sent_at).not.toBeNull();

    // Verify Resend payload & HTML escaping
    expect(state.resendSend).toHaveBeenCalledTimes(1);
    const [payload, sendOpts] = state.resendSend.mock.calls[0];
    expect(payload.from).toBe("FriendlyToken <reports@friendlytoken.example.com>");
    expect(payload.to).toBe("alice.smith@example.com");
    expect(payload.subject).toContain("FriendlyToken");
    expect(payload.html).toContain("FriendlyToken");
    expect(payload.html).toContain(
      `https://friendlytoken.example.com/reports/${PUBLIC_REPORT_ID}`
    );
    expect(payload.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(payload.html).not.toContain("<script>alert(1)</script>");
    expect(payload.text).toContain("FriendlyToken");
    expect(payload.text).toContain(
      `https://friendlytoken.example.com/reports/${PUBLIC_REPORT_ID}`
    );
    expect(sendOpts.idempotencyKey).toBe(
      `friendlytoken-report-${INTERNAL_REPORT_ID}-lead-1`
    );
  });

  it("supports legacy EMAIL_FROM env variable name when RESEND_FROM_EMAIL is unset", async () => {
    vi.stubEnv("RESEND_FROM_EMAIL", "");
    vi.stubEnv("EMAIL_FROM", "reports@legacy-sender.example.com");

    const response = await leadsPOST(
      makeLeadRequest({
        reportId: INTERNAL_REPORT_ID,
        email: "dev@example.com",
        marketingOptIn: false,
      })
    );

    expect(response.status).toBe(200);
    expect(state.resendSend).toHaveBeenCalledTimes(1);
    expect(state.resendSend.mock.calls[0][0].from).toBe(
      "reports@legacy-sender.example.com"
    );
  });

  it("2. rejects invalid emails, header injection attempts, bad spend bands, and malformed UUIDs without hitting Resend", async () => {
    const badPayloads = [
      { reportId: INTERNAL_REPORT_ID, email: "" },
      { reportId: INTERNAL_REPORT_ID, email: "not-an-email" },
      { reportId: INTERNAL_REPORT_ID, email: "user@nodot" },
      { reportId: INTERNAL_REPORT_ID, email: "bad..dots@example.com" },
      { reportId: INTERNAL_REPORT_ID, email: "evil@example.com\r\nBcc:a@b.com" },
      { reportId: "not-a-uuid", email: "ok@example.com" },
      {
        reportId: INTERNAL_REPORT_ID,
        email: "ok@example.com",
        monthlySpendBand: "invalid_band",
      },
    ];

    for (const payload of badPayloads) {
      const res = await leadsPOST(makeLeadRequest(payload));
      const json = await res.json();
      expect(res.status).toBe(400);
      expect(json.ok).toBe(false);
      expect(json.emailSent).toBe(false);
    }

    expect(state.leads).toHaveLength(0);
    expect(state.resendSend).not.toHaveBeenCalled();
  });

  it("4. handles Resend failures honestly without losing the saved report or lead, and allows retry", async () => {
    state.resendSend.mockResolvedValueOnce({
      data: null,
      error: { message: "Domain not verified on Resend", name: "validation_error" },
    });

    const failRes = await leadsPOST(
      makeLeadRequest({
        reportId: INTERNAL_REPORT_ID,
        email: "retry@example.com",
        companyName: "Retry Co",
        marketingOptIn: false,
      })
    );
    const failJson = await failRes.json();

    expect(failRes.status).toBe(502);
    expect(failJson.ok).toBe(false);
    expect(failJson.leadSaved).toBe(true);
    expect(failJson.reportSaved).toBe(true);
    expect(failJson.emailSent).toBe(false);
    expect(failJson.publicId).toBe(PUBLIC_REPORT_ID);
    expect(failJson.reportPath).toBe(`/reports/${PUBLIC_REPORT_ID}`);
    expect(failJson.reportUrl).toBe(
      `https://friendlytoken.example.com/reports/${PUBLIC_REPORT_ID}`
    );
    expect(failJson.providerDetail).toContain("Domain not verified on Resend");

    const firstAttemptKey = state.resendSend.mock.calls[0][1]?.idempotencyKey;

    // Report remains untouched and accessible, lead row recorded as failed
    expect(state.reports[0].deleted).not.toBe(true);
    expect(state.leads).toHaveLength(1);
    expect(state.leads[0].email_delivery_status).toBe("failed");

    const publicReport = await getPublicReportByPublicId(PUBLIC_REPORT_ID);
    expect(publicReport).not.toBeNull();

    // Retry succeeds cleanly on the same lead row without creating duplicate leads
    state.resendSend.mockResolvedValueOnce({
      data: { id: "re_msg_retry_ok" },
      error: null,
    });

    const retryRes = await leadsPOST(
      makeLeadRequest({
        reportId: INTERNAL_REPORT_ID,
        email: "retry@example.com",
        marketingOptIn: false,
      })
    );
    const retryJson = await retryRes.json();
    expect(retryRes.status).toBe(200);
    expect(retryJson.ok).toBe(true);
    expect(retryJson.emailSent).toBe(true);
    expect(state.leads).toHaveLength(1);
    expect(state.leads[0].email_delivery_status).toBe("sent");
    expect(state.leads[0].email_provider_id).toBe("re_msg_retry_ok");

    const retryKey = state.resendSend.mock.calls[1][1]?.idempotencyKey;
    expect(retryKey).not.toBe(firstAttemptKey);
    expect(retryKey).toContain("-retry-");
  });

  it("5. builds canonical report URLs from NEXT_PUBLIC_APP_URL and refuses missing/invalid configuration", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.friendlytoken.ai///");
    expect(buildPublicReportUrl(PUBLIC_REPORT_ID)).toBe(
      `https://app.friendlytoken.ai/reports/${PUBLIC_REPORT_ID}`
    );

    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://sub.example.com/calc/");
    expect(buildPublicReportUrl(PUBLIC_REPORT_ID)).toBe(
      `https://sub.example.com/calc/reports/${PUBLIC_REPORT_ID}`
    );

    // Never falls back to hardcoded localhost or production URLs when unconfigured
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "");
    vi.stubEnv("APP_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.stubEnv("VERCEL_URL", "");
    expect(() => buildPublicReportUrl(PUBLIC_REPORT_ID)).toThrow(
      /NEXT_PUBLIC_APP_URL/
    );
    expect(() =>
      buildPublicReportUrl(PUBLIC_REPORT_ID, "ftp://invalid.example.com")
    ).toThrow(/http or https/);
    expect(() => buildPublicReportUrl("not-a-uuid")).toThrow(/valid UUID/);
  });

  it("6 & 8. retrieves saved public report snapshots without recalculating and strips all lead/internal fields", async () => {
    // Seed private lead PII associated with the same report
    state.leads.push({
      id: "lead-private-1",
      report_id: INTERNAL_REPORT_ID,
      email: "founder@stealthstartup.io",
      company_name: "Stealth Startup Secret Inc",
      role: "Founder & CEO",
      monthly_llm_spend_band: "over_50000",
      marketing_opt_in: true,
      email_delivery_status: "sent",
      email_provider_id: "re_secret_id",
      email_error: null,
      email_sent_at: "2026-12-19T09:00:00.000Z",
      created_at: "2026-12-19T09:00:00.000Z",
      updated_at: "2026-12-19T09:00:00.000Z",
    });

    const optimizeSpy = vi.spyOn(optimizerModule, "optimizePortfolio");

    const apiRes = await reportsGET(
      new NextRequest(
        `http://localhost:3000/api/reports?publicId=${PUBLIC_REPORT_ID}`
      )
    );
    const apiJson = await apiRes.json();

    expect(apiRes.status).toBe(200);
    expect(apiJson.ok).toBe(true);
    expect(apiJson.report.publicId).toBe(PUBLIC_REPORT_ID);
    expect(apiJson.report.results.portfolioCurrentCost).toBe(880);
    expect(apiJson.report.results.portfolioOptimizedCost).toBe(224.5);

    // Saved snapshots rendered verbatim; calculation engine never re-run
    expect(optimizeSpy).not.toHaveBeenCalled();

    // Public query must never even select reports.id or leads fields
    expect(state.selectedReportColumns[0]).not.toMatch(/(?:^|,)\s*id\s*(?:,|$)/);

    const serialized = JSON.stringify(apiJson.report);
    expect(serialized).not.toContain("founder@stealthstartup.io");
    expect(serialized).not.toContain("Stealth Startup Secret Inc");
    expect(serialized).not.toContain("Founder & CEO");
    expect(serialized).not.toContain("over_50000");
    expect(serialized).not.toContain(INTERNAL_REPORT_ID);
    expect(serialized).not.toContain("lead-private-1");

    const sanitized = sanitizeForPublicReport({
      publicId: PUBLIC_REPORT_ID,
      createdAt: "2026-12-19T08:30:00.000Z",
      isDemoFixture: false,
      title: "Report",
      summaryNote: "Summary",
      workloads: [],
      results: apiJson.report.results,
      email: "private@example.com",
      companyName: "Secret Co",
      role: "CTO",
      monthlySpendBand: "over_50000",
    });
    expect("email" in sanitized).toBe(false);
    expect("companyName" in sanitized).toBe(false);
    expect("role" in sanitized).toBe(false);
    expect("monthlySpendBand" in sanitized).toBe(false);
  });

  it("7. handles malformed and unknown public report IDs gracefully", async () => {
    const missingFromService = await getPublicReportByPublicId("not-a-uuid");
    expect(missingFromService).toBeNull();
    // Must short-circuit before hitting Supabase on invalid UUIDs
    expect(state.selectedReportColumns).toHaveLength(0);

    const badQueryRes = await reportsGET(
      new NextRequest("http://localhost:3000/api/reports?publicId=not-a-uuid")
    );
    expect(badQueryRes.status).toBe(400);

    const nonexistentRes = await reportsGET(
      new NextRequest(
        "http://localhost:3000/api/reports?publicId=99999999-9999-4999-8999-999999999999"
      )
    );
    expect(nonexistentRes.status).toBe(404);
  });

  it("9. prevents duplicate Resend emails on repeated or concurrent submissions for the same report and email", async () => {
    const first = await leadsPOST(
      makeLeadRequest({
        reportId: INTERNAL_REPORT_ID,
        email: "dup@example.com",
        marketingOptIn: false,
      })
    );
    expect(first.status).toBe(200);
    expect(state.resendSend).toHaveBeenCalledTimes(1);

    // Repeat submission when already sent returns alreadySent=true without sending a second email
    const second = await leadsPOST(
      makeLeadRequest({
        reportId: INTERNAL_REPORT_ID,
        email: "DUP@example.com",
        marketingOptIn: false,
      })
    );
    const secondJson = await second.json();
    expect(second.status).toBe(200);
    expect(secondJson.ok).toBe(true);
    expect(secondJson.alreadySent).toBe(true);
    expect(secondJson.emailSent).toBe(true);
    expect(state.resendSend).toHaveBeenCalledTimes(1);

    // Concurrent/in-flight submission while another lead is in 'sending' returns 409 without calling Resend
    state.leads.push({
      id: "lead-inflight",
      report_id: INTERNAL_REPORT_ID,
      email: "inflight@example.com",
      company_name: null,
      role: null,
      monthly_llm_spend_band: null,
      marketing_opt_in: false,
      email_delivery_status: "sending",
      email_provider_id: null,
      email_error: null,
      email_sent_at: null,
      created_at: "2026-12-19T12:00:00.000Z",
      updated_at: "2026-12-19T12:00:00.000Z",
    });

    const third = await leadsPOST(
      makeLeadRequest({
        reportId: INTERNAL_REPORT_ID,
        email: "inflight@example.com",
        marketingOptIn: false,
      })
    );
    const thirdJson = await third.json();
    expect(third.status).toBe(409);
    expect(thirdJson.ok).toBe(false);
    expect(thirdJson.inProgress).toBe(true);
    expect(thirdJson.reportSaved).toBe(true);
    expect(thirdJson.publicId).toBe(PUBLIC_REPORT_ID);
    expect(state.resendSend).toHaveBeenCalledTimes(1);
  });

  it("enforces fail-closed rate limiting on POST /api/leads", async () => {
    state.incrementRateLimit.mockResolvedValueOnce(999);
    const limited = await leadsPOST(
      makeLeadRequest({
        reportId: INTERNAL_REPORT_ID,
        email: "ratelimited@example.com",
      })
    );
    expect(limited.status).toBe(429);
    expect(limited.headers.get("Retry-After")).toBeTruthy();
    expect(state.resendSend).not.toHaveBeenCalled();
  });

  it("humanizes internal calculation strings and deduplicates repetitive notes without altering saved figures", () => {
    expect(humanizeConfigurationText("Prompt Caching (64-tok floor)")).toBe(
      "Caching (minimum 64 tokens)"
    );
    expect(
      humanizeTradeOffText(
        "Cross-provider switch to Anthropic; mid-tier quality for code_generation; batch+cache stacking NOT_APPLICABLE."
      )
    ).toBe(
      "Uses Anthropic instead of your current provider. Suitable for workloads requiring a balance of quality and cost. These discounts cannot be combined for this model."
    );
    expect(
      humanizeSkippedReason("CACHE_PREFIX_BELOW_MINIMUM (360 < 1,024 tokens)")
    ).toContain("minimum requirement for caching");
    expect(formatModelTierBadge("mid")).toBe("Balanced quality");
    expect(getQualitySettingMeta("GOOD_ENOUGH").label).toBe("Balanced quality");
    expect(getQualitySettingMeta("CHEAPEST_THAT_WORKS").label).toBe(
      "Lowest-cost suitable option"
    );

    const sample = seedSampleReport();
    const firstWl = (sample.result_snapshot.workloadResults as Array<Record<string, unknown>>)[0];
    firstWl.skippedReasons = [
      "CACHE_PREFIX_BELOW_MINIMUM (360 < 1,024 tokens)",
      "NO_BATCH_ELIGIBLE_TRAFFIC",
    ];
    const notes = buildNonRepetitiveCalculationNotes(
      sample.result_snapshot.workloadResults as unknown as Parameters<
        typeof buildNonRepetitiveCalculationNotes
      >[0],
      sample.workload_snapshot as unknown as Parameters<
        typeof buildNonRepetitiveCalculationNotes
      >[1]
    );
    expect(notes.cachingExceptions).toHaveLength(1);
    expect(notes.cachingExceptions[0]).not.toContain("CACHE_PREFIX_BELOW_MINIMUM");
    expect(notes.cachingExceptions[0]).not.toContain("COE v1.2");
  });
});
