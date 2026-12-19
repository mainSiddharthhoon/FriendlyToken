import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

interface MockAlertRow {
  id: string;
  email: string;
  stack: string[];
  is_active: boolean;
  consented_at: string;
  unsubscribed_at: string | null;
  unsubscribe_token: string;
  baseline_pricing?: Record<string, unknown>;
  baseline_catalog_version?: string | null;
}

const db = vi.hoisted(() => ({
  rows: [] as MockAlertRow[],
  shouldFail: false,
  incrementRateLimit: vi.fn(),
}));

vi.mock("@/lib/db/rate-limits", () => ({
  incrementApiRateLimitRecord: db.incrementRateLimit,
}));

vi.mock("@/lib/db/client", () => ({
  getSupabaseAdmin: () => ({
    from: (table: string) => {
      if (table !== "price_alert_signups") {
        throw new Error(`Unexpected table: ${table}`);
      }
      return {
        select: () => ({
          ilike: async (_col: string, pattern: string) => {
            if (db.shouldFail) {
              return { data: null, error: { message: "Simulated DB read error" } };
            }
            const normalized = pattern
              .replace(/\\%/g, "%")
              .replace(/\\_/g, "_")
              .replace(/\\\\/g, "\\")
              .toLowerCase();
            return {
              data: db.rows.filter((r) => r.email.toLowerCase() === normalized),
              error: null,
            };
          },
        }),
        insert: (payload: Partial<MockAlertRow>) => ({
          select: () => ({
            single: async () => {
              if (db.shouldFail) {
                return {
                  data: null,
                  error: { message: "Simulated DB write error" },
                };
              }
              const row: MockAlertRow = {
                id: `alert-${db.rows.length + 1}`,
                email: String(payload.email),
                stack: (payload.stack ?? []) as string[],
                is_active: Boolean(payload.is_active),
                consented_at: String(payload.consented_at),
                unsubscribed_at: payload.unsubscribed_at ?? null,
                unsubscribe_token: String(payload.unsubscribe_token),
                baseline_pricing: payload.baseline_pricing,
                baseline_catalog_version: payload.baseline_catalog_version,
              };
              db.rows.push(row);
              return { data: { id: row.id, stack: row.stack }, error: null };
            },
          }),
        }),
        update: (updates: Partial<MockAlertRow>) => {
          const ctx: { id?: string; token?: string } = {};
          const apply = (): MockAlertRow | null => {
            if (db.shouldFail) return null;
            const target = db.rows.find(
              (r) =>
                (ctx.id !== undefined && r.id === ctx.id) ||
                (ctx.token !== undefined && r.unsubscribe_token === ctx.token)
            );
            if (!target) return null;
            Object.assign(target, updates);
            return target;
          };
          const chain = {
            eq: (col: string, val: string) => {
              if (col === "id") ctx.id = val;
              if (col === "unsubscribe_token") ctx.token = val;
              return chain;
            },
            select: () => ({
              maybeSingle: async () => {
                if (db.shouldFail) {
                  return {
                    data: null,
                    error: { message: "Simulated DB update error" },
                  };
                }
                const updated = apply();
                return {
                  data: updated ? { id: updated.id } : null,
                  error: null,
                };
              },
            }),
            then: (
              resolve: (v: {
                data: null;
                error: { message: string } | null;
              }) => void
            ) => {
              if (db.shouldFail) {
                resolve({
                  data: null,
                  error: { message: "Simulated DB update error" },
                });
                return;
              }
              apply();
              resolve({ data: null, error: null });
            },
          };
          return chain;
        },
      };
    },
  }),
}));

import {
  DELETE as priceAlertsDELETE,
  POST as priceAlertsPOST,
} from "@/app/api/price-alerts/route";

function makePost(body: unknown): NextRequest {
  return new NextRequest("http://localhost:3000/api/price-alerts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "192.0.2.44",
    },
    body: JSON.stringify(body),
  });
}

describe("Price-Drop Alert Signup API & Lifecycle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.rows = [];
    db.shouldFail = false;
    db.incrementRateLimit.mockResolvedValue(1);
  });

  it("creates a valid price-alert signup with CSPRNG unsubscribe token and honest monitoring status", async () => {
    const res = await priceAlertsPOST(
      makePost({
        email: "  Alex@Company.COM ",
        stackModelIds: ["gpt-6.2-sol", "claude-haiku-5-5", "gpt-6.2-sol"],
        consent: true,
      })
    );
    const json = await res.json();

    expect(res.status).toBe(201);
    expect(json.ok).toBe(true);
    expect(json.status).toBe("created");
    expect(json.alreadySubscribed).toBe(false);
    expect(json.monitoringActive).toBe(false);
    expect(json.baselineCaptured).toBe(true);
    expect(json.monitoringNotice).toContain("CRON_SECRET");
    expect(json.stack).toEqual(["claude-haiku-5-5", "gpt-6.2-sol"]);
    expect("unsubscribe_token" in json).toBe(false);

    expect(db.rows).toHaveLength(1);
    expect(db.rows[0].email).toBe("alex@company.com");
    expect(db.rows[0].is_active).toBe(true);
    expect(db.rows[0].unsubscribe_token).toMatch(/^[0-9a-f-]{36}$/i);
    expect(Object.keys(db.rows[0].baseline_pricing ?? {})).toEqual([
      "claude-haiku-5-5",
      "gpt-6.2-sol",
    ]);
  });

  it("rejects invalid emails, missing consent, empty stack, and unknown model IDs", async () => {
    const invalidCases = [
      { email: "not-an-email", stackModelIds: ["gpt-6.2-sol"], consent: true },
      { email: "alex@company.com", stackModelIds: ["gpt-6.2-sol"], consent: false },
      { email: "alex@company.com", stackModelIds: ["gpt-6.2-sol"] },
      { email: "alex@company.com", stackModelIds: [], consent: true },
      { email: "alex@company.com", stackModelIds: ["fake-model-99"], consent: true },
    ];

    for (const payload of invalidCases) {
      const res = await priceAlertsPOST(makePost(payload));
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.ok).toBe(false);
    }

    expect(db.rows).toHaveLength(0);
  });

  it("prevents duplicate active signups, merges new stack models, and handles unsubscribe + resubscribe safely", async () => {
    await priceAlertsPOST(
      makePost({
        email: "ops@company.com",
        stackModelIds: ["gpt-6.2-sol"],
        consent: true,
      })
    );
    const originalToken = db.rows[0].unsubscribe_token;

    // Duplicate exact signup
    const dupRes = await priceAlertsPOST(
      makePost({
        email: "OPS@company.com",
        stackModelIds: ["gpt-6.2-sol"],
        consent: true,
      })
    );
    const dupJson = await dupRes.json();
    expect(dupRes.status).toBe(200);
    expect(dupJson.status).toBe("already_subscribed");
    expect(dupJson.alreadySubscribed).toBe(true);
    expect(db.rows).toHaveLength(1);

    // Add a new model to existing stack
    const updateRes = await priceAlertsPOST(
      makePost({
        email: "ops@company.com",
        stackModelIds: ["gemini-4-hydrogen"],
        consent: true,
      })
    );
    const updateJson = await updateRes.json();
    expect(updateRes.status).toBe(200);
    expect(updateJson.status).toBe("updated");
    expect(updateJson.stack).toEqual(["gemini-4-hydrogen", "gpt-6.2-sol"]);

    // Invalid unsubscribe token -> 400 / unknown UUID -> 404
    const badTokenRes = await priceAlertsDELETE(
      new NextRequest("http://localhost:3000/api/price-alerts?token=bad")
    );
    expect(badTokenRes.status).toBe(400);

    const missingTokenRes = await priceAlertsDELETE(
      new NextRequest(
        "http://localhost:3000/api/price-alerts?token=99999999-9999-4999-8999-999999999999"
      )
    );
    expect(missingTokenRes.status).toBe(404);

    // Valid unsubscribe disables row without deleting it
    const unsubRes = await priceAlertsDELETE(
      new NextRequest(
        `http://localhost:3000/api/price-alerts?token=${originalToken}`
      )
    );
    expect(unsubRes.status).toBe(200);
    expect(db.rows[0].is_active).toBe(false);
    expect(db.rows[0].unsubscribed_at).not.toBeNull();

    // Resubscribing with fresh consent reactivates and rotates unsubscribe token
    const resubRes = await priceAlertsPOST(
      makePost({
        email: "ops@company.com",
        stackModelIds: ["gpt-6.2-sol"],
        consent: true,
      })
    );
    const resubJson = await resubRes.json();
    expect(resubRes.status).toBe(200);
    expect(resubJson.status).toBe("resubscribed");
    expect(db.rows[0].is_active).toBe(true);
    expect(db.rows[0].unsubscribed_at).toBeNull();
    expect(db.rows[0].unsubscribe_token).not.toBe(originalToken);
  });

  it("handles database failures and fail-closed rate limiting cleanly", async () => {
    db.shouldFail = true;
    const dbErrRes = await priceAlertsPOST(
      makePost({
        email: "fail@company.com",
        stackModelIds: ["gpt-6.2-sol"],
        consent: true,
      })
    );
    expect(dbErrRes.status).toBe(500);
    const dbErrJson = await dbErrRes.json();
    expect(dbErrJson.ok).toBe(false);

    db.shouldFail = false;
    db.incrementRateLimit.mockResolvedValueOnce(500);
    const limitedRes = await priceAlertsPOST(
      makePost({
        email: "limit@company.com",
        stackModelIds: ["gpt-6.2-sol"],
        consent: true,
      })
    );
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get("Retry-After")).toBeTruthy();
  });
});
