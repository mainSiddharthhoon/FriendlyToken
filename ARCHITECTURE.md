# FriendlyToken System Architecture

FriendlyToken is a Next.js App Router application (`Next.js 16.5.2`, `React 19.3.1`, `TypeScript`) implementing deterministic LLM cost analysis (**Engine `v1.3.0`**, based on the frozen COE v1.2 specification plus 4 verified unconditional conditional pricing rules), server-side plain-English extraction via Google Gemini, Supabase PostgreSQL persistence, transactional email via Resend, and dynamic `1200×630` PNG Open Graph previews.

---

## 1. System Architecture Diagram

```mermaid
flowchart TD
    Visitor["Visitor Browser (No Login)"]
    LocalDraft["localStorage Draft Persistence"]

    subgraph NextApp["Next.js 16 App Router (Server + Client)"]
        UI["Landing & Optimizer UI<br/>(HeroSection, PlainEnglishInput,<br/>ExtractedWorkloadReview, WorkloadForm,<br/>ResultsSection, ModelCatalogBrowser)"]
        IntakeAPI["POST /api/intake<br/>(Validate + Rate Limit + Daily Budget)"]
        OptAPI["POST /api/optimize<br/>(Server-Authoritative Calculation)"]
        ReportsAPI["GET/POST /api/reports"]
        LeadsAPI["POST /api/leads<br/>(Save Lead + Claim Email Lock)"]
        AlertsAPI["POST/DELETE /api/price-alerts<br/>+ /price-alerts/unsubscribe"]
        CronAPI["GET/POST /api/cron/price-monitor<br/>(CRON_SECRET Bearer Auth)"]
        PublicPage["/reports/[public_id]<br/>(Privacy-Safe Snapshot View)"]
        OgRoute["/reports/[public_id]/opengraph-image<br/>(next/og ImageResponse 1200×630 PNG)"]
        Engine["Deterministic Cost Engine v1.3.0<br/>(src/lib/optimizer/* + apply-conditional-pricing.ts)"]
        Catalog["Static Verified Catalogue<br/>(27 models, 7 providers, 20 rules)"]
    end

    subgraph External["External Services (Server-Only Secrets)"]
        Gemini["Google Gemini API<br/>(gemini-3.5-flash-lite)"]
        Supabase["Supabase Postgres (RLS, service_role only)<br/>reports · leads · price_alert_signups ·<br/>price_alert_notifications · llm_daily_usage ·<br/>llm_usage_events · api_rate_limits"]
        Resend["Resend Email API<br/>(Custom verified domain; Idempotency-Key)"]
    end

    Visitor --> UI
    UI <--> LocalDraft
    UI -->|"Plain-English text"| IntakeAPI
    IntakeAPI -->|"reserve/settle/release RPC"| Supabase
    IntakeAPI -->|"Structured JSON extraction"| Gemini
    IntakeAPI -->|"Validated draft + provenance"| UI

    UI -->|"Reviewed WorkloadLineInput[]"| OptAPI
    OptAPI --> Engine
    Engine --> Catalog
    OptAPI -->|"Insert snapshot"| Supabase
    OptAPI -->|"Results + reportId + publicId"| UI

    UI -->|"Save & email report"| LeadsAPI
    LeadsAPI -->|"Persist lead + atomic lock"| Supabase
    LeadsAPI -->|"HTML + plain-text report link"| Resend

    UI -->|"Save alert preference"| AlertsAPI
    AlertsAPI --> Supabase

    CronAPI -->|"List active + claim/mark"| Supabase
    CronAPI --> Catalog
    CronAPI -->|"Price-drop alert + unsubscribe URL"| Resend

    Visitor --> PublicPage
    PublicPage -->|"Allowlisted snapshot only"| Supabase
    PublicPage -.-> OgRoute
    OgRoute -->|"result_snapshot only (no PII)"| Supabase
    ReportsAPI --> Supabase
```

---

## 2. Data Flow: Plain-English Input to Final Report

1. **Input capture:** A visitor enters plain-English workload text in `PlainEnglishInput` (or uses `WorkloadForm` directly, persisted in `localStorage`).
2. **Intake guardrails (`POST /api/intake`):**
   - Rejects payloads exceeding `64 KB` (`413`), invalid JSON (`400`), or descriptions outside `10–2,000` characters (`400`).
   - Enforces fail-closed per-IP HMAC-SHA256 rate limiting (`increment_api_rate_limit` RPC).
   - Reserves worst-case token cost atomically via `reserve_llm_budget` against Postgres (`$5.00`/day cap, `500` requests/day ceiling).
3. **Structured LLM extraction (`src/lib/intake/`):**
   - Calls Gemini `generateContent` (`temperature: 0.1`, `responseMimeType: "application/json"`, `maxOutputTokens: 2048`, `15s` timeout, max 1 retry on HTTP `503`).
   - Settles actual token cost via `settle_llm_budget` (or releases reservation via `release_llm_budget` on timeout/error).
   - `validateIntakeExtractionResponse` parses JSON, normalizes provider/model references against `MODEL_REGISTRY`, rejects unknown IDs/providers, missing required fields, and out-of-range counts, and tags provenance (`supplied`, `inferred`, `missing`, `uncertain`, `needsModelReview`).
   - On failure, returns a structured error with `fallbackToManual: true` so the manual form stays fully usable.
4. **Mandatory Human Review Gate:** `ExtractedWorkloadReview` displays extracted lines for editing and explicit confirmation (`Confirm and analyse`) before calculation.
5. **Server-authoritative deterministic calculation (`POST /api/optimize`):**
   - Validates `WorkloadLineInput[]` (ignoring any client-supplied prices or savings).
   - `apply-conditional-pricing.ts` resolves 4 verified unconditional rules (Haiku `> 100K`, GPT-6 `> 272K`, UTC date-gated Gemini 3.8 Flash `2027-01-01`, Gemini 4 cache-write `2027-01-12` / `>= 4,096`) without mutating catalogue constants.
   - `optimizer.ts` computes baseline spend, independently competes full-model Downgrade (`downgrade.ts`) against small-model Routing (`routing.ts`) across valid caching/batching Scenarios A–D (`scenarios.ts`, `caching.ts`, `batching.ts`), reconciles sequential waterfalls without double-counting, applies the flat 20% Meterline assumption downstream (`meterline.ts`), and triggers `< $50` / `> $1,000` thresholds.
6. **Persistence (`reports` table):** Stores `workload_snapshot`, `result_snapshot` (`engine_version: "1.3.0"`), `pricing_snapshot`, and `pricing_catalog_version` (`2026-12-17`). Historical `1.2.0` snapshots are never overwritten or recalculated.
7. **Lead capture & transactional email (`POST /api/leads`):** Persists the lead and claims `pending -> sending` atomically **before** calling Resend with an `Idempotency-Key`. Failed sends record `failed`, preserve the report link, and allow retry without duplicate sends.
8. **Public sharing & OG preview (`/reports/[public_id]` & `/reports/[public_id]/opengraph-image`):** Loads allowlisted snapshot columns only (stripping `reports.id`, email, company, role, and spend band) and generates a `1200×630` PNG card via `next/og` `ImageResponse`. `metadataBase` resolves dynamically from `NEXT_PUBLIC_APP_URL`, `APP_URL`, or Vercel preview/production env vars.

---

## 3. Why This Stack

| Choice | Reason |
|---|---|
| **Next.js 16.5 (App Router) + React 19** | Co-locates server-only API routes, SSR/PPR public reports, and dynamic `opengraph-image.tsx` PNG generation in one deployable repo with zero separate backend service. |
| **TypeScript (`^5`)** | Enforces strict model, pricing, stacking-status, and result-shape contracts across the deterministic optimizer, API validators, and UI. |
| **Tailwind CSS `4.3` + GSAP (`@gsap/react`)** | Custom editorial design system without bloated prebuilt dashboard templates; purposeful reduced-motion-safe transitions. |
| **Supabase (PostgreSQL)** | Relational JSONB snapshots, atomic `FOR UPDATE` SQL RPCs for the `$5/day` budget cap and rate limits, and locked-down RLS (`service_role` only). |
| **Google Gemini (`gemini-3.5-flash-lite`)** | Low-cost, fast JSON-mode extraction strictly confined to plain-English intake; never touches math or recommendations. |
| **Resend (`resend` SDK)** | Simple server-side transactional email API with `Idempotency-Key` support and custom domain verification (SPF/DKIM). |
| **Vitest `4` + `validate-catalogue.mjs`** | Fast TypeScript unit/integration tests with mocked external services plus zero-dependency catalogue integrity checks in CI. |

---

## 4. Bounding LLM Cost and Latency

- **Input & output ceilings:** `64 KB` max body, `2,000`-character description limit, `2,048` max output tokens, `temperature: 0.1`, JSON MIME mode.
- **Latency guard:** `AbortSignal.timeout(15_000)` per request with at most one retry on HTTP `503` (`650ms` backoff), returning `504` / `502` with `fallbackToManual: true`.
- **Rate limiting:** Fail-closed per-IP HMAC-SHA256 bucket (`10` req / `60s` default) on `/api/intake`, `/api/leads`, and `/api/price-alerts` via Postgres `increment_api_rate_limit`.
- **Hard `$5.00`/day spend cap:** `reserve_llm_budget` reserves a `1.25×` upper-bound estimate under a Postgres row lock before calling Gemini, enforces `500` requests/day, performs a post-reserve double check, settles actual usage via `settle_llm_budget`, and releases reservations via `release_llm_budget` on failure. Deterministic `/api/optimize` continues working even when the daily LLM budget is exhausted.

---

## 5. Evolving to 10,000 Reports / Day *(Planned — Not Currently Deployed)*

The current implementation is sized for early launch traffic (`~100–500` reports/day) on single-region serverless + Supabase Postgres. To handle `10,000` reports/day reliably (~`0.12` avg req/s, bursts ~`10–30` req/s), these changes would be introduced:

1. **Edge/CDN caching for immutable public artifacts:** Add `Cache-Control: public, max-age=31536000, immutable` on `/reports/[public_id]` snapshots and generated `/opengraph-image` PNGs (or cache rendered PNGs in object storage) so viral social shares avoid regenerating Satori images and hitting Postgres.
2. **In-memory / Redis rate limiting:** Move `increment_api_rate_limit` hot-path writes from Postgres to Upstash Redis / Cloudflare KV to cut DB write IOPS and latency.
3. **Database connection pooling & retention:** Enable Supavisor transaction pooling, index cleanup, and periodic archival/TTL pruning of `api_rate_limits` and `llm_usage_events`.
4. **Queued transactional email & monitoring batches:** Decouple Resend calls behind a background queue (e.g., QStash / SQS) with retry backoff, webhook bounce tracking, and chunked cursor pagination inside `listActivePriceAlertSignups`.
5. **Observability & synthetic checks:** Add structured request logging (without PII), error tracking, latency histograms, and scheduled external pricing-drift alerts feeding manual catalogue verification.

---

## 6. Operational Status Boundaries

- **Implemented & tested locally:** Engine `v1.3.0`, Gemini intake + review gate, Supabase persistence, Resend report emails (custom domain configured; tested to 2 inboxes), `/reports/[public_id]` + dynamic OG PNG, Meterline CTA, price-alert signup/unsubscribe, and catalogue-change monitoring pipeline (`/api/cron/price-monitor`).
- **Pending live configuration:** Public hosting deployment (no deployed URL yet), Supabase migrations `0003` and `0004`, `CRON_SECRET` + cron scheduler attachment, and broader production email deliverability monitoring.
