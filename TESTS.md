# Automated Test Suite & Verification Guide

FriendlyToken's test suite verifies catalog consistency, independent financial calculations for Cost Optimisation Engine Version 1.2 (COE v1.2), scenario competition without double-counting, Meterline committed-capacity arithmetic, conditional pricing rule metadata, Gemini intake & strict validation, Supabase snapshot persistence, and mathematical invariants across generated workloads.

Execute the entire automated test suite via:

```bash
npm test
```

Which runs:

1. `vitest run` across all 10 Vitest suites under `tests/` (`58` tests total)
2. `node tests/validate-catalogue.mjs` (18-point model and pricing catalog integrity check)

All external APIs (Gemini, Resend, and Supabase) are mocked in automated tests so CI runs deterministically without live secrets or real email sends.

---

## Test Files & Purpose

### 1. [`tests/catalogue.test.ts`](tests/catalogue.test.ts) (5 tests)
- Verifies all 27 active models map across all 7 providers with consistent Google IDs.
- Confirms every `MODEL_REGISTRY` entry aligns with `MODEL_PRICES` (`checkedAt: 2026-12-17`).
- Checks missing-tier provider gaps, task-specific tier separation, `batchCache` pricing presence, and the server-env error guard on `getSupabaseAdmin`.

### 2. [`tests/optimizer/golden-and-levers.test.ts`](tests/optimizer/golden-and-levers.test.ts) (6 tests)
- **Golden Test Case A (Single Workload Baseline)**:
  - Inputs: `openai` / `gpt-6.2-sol` (`$2.00` input, `$10.00` output per 1M), `80,000` requests, `6,000` avg input tokens, `1,200` avg output tokens, `code_generation`, `MUST_STAY_FRONTIER`, `0%` repeated input, `0%` batch eligible.
  - Expected output verified independently: `80,000 × 6,000 × $2 / 1e6 + 80,000 × 1,200 × $10 / 1e6 = $960 + $960 = $1,920/month`.
- **Golden Test Case B (Three-Workload Portfolio Baseline)**:
  - Workload 1 (`gpt-6.2-sol`, `120k`, `3,000` in, `500` out): `120,000 × (3,000 × 2 + 500 × 10) / 1e6 = $1,320.00`.
  - Workload 2 (`claude-haiku-5-5`, `500k`, `800` in, `100` out, `$0.10/$0.50`): `500,000 × (800 × 0.1 + 100 × 0.5) / 1e6 = $65.00`.
  - Workload 3 (`gemini-4-hydrogen`, `25k`, `8,000` in, `1,500` out, `$1.50/$7.50`): `25,000 × (8,000 × 1.5 + 1,500 × 7.5) / 1e6 = $581.25`.
  - Expected portfolio total verified independently: `$1,320 + $65 + $581.25 = $1,966.25/month` (invariant across optimisation constraints).
- **Model Downgrade Eligibility**: Verifies task-specific `taskTiers[taskType]` lookup, separation from `providerTier`, `MUST_STAY_FRONTIER` / `GOOD_ENOUGH` / `CHEAPEST_THAT_WORKS` rules, and exclusion of missing task evidence, `maxOutputTokens === null`, exceeding `contextWindow`, and `availability === "deprecated"`.
- **Routing Cohort & Boundaries**: Verifies small-tier + `routingEligibleTaskTypes` gates, `MUST_STAY_FRONTIER` routing lock, exact cohort reconciliation (`$1,800 + $22.50 = $1,822.50`), and `0%` / `100%` routing share boundaries.
- **Prompt Caching Formula & Hit Rates**: Verifies `R * (T_nonrepeat * Pi + T_repeat * h * P_read + T_repeat * (1-h) * P_write) / 1e6 + outputCost` at `h = 0.85`, `h = 1.0`, and `h = 0.0` (refusing caching when 0% hit increases cost), plus `0%` repeat, unsupported caching, below-minimum gates, and `minCacheTokens === null`.
- **Batch Processing & Batch+Cache Matrix**: Verifies `0%` / `35%` / `100%` batch cohorts, 0%-discount Together Batch API producing `$0` fake savings, unsupported DeepSeek Batch API, and all 4 stacking states (`VERIFIED`, `PROHIBITED`, `UNVERIFIED`, `NOT_APPLICABLE`).

### 3. [`tests/optimizer/scenarios-and-invariants.test.ts`](tests/optimizer/scenarios-and-invariants.test.ts) (7 tests)
- **Scenario Competition & Adversarial Double-Counting**: Confirms Original vs. Downgrade vs. Routing compete independently, Downgrade and Routing never stack together, routing wins cleanly when cheaper than downgrade, and adversarial overlapping levers cannot overcount savings.
- **Meterline & Negative Delta Arithmetic**: Verifies `C_meterline = C_optimized × 0.80`, honest negative primary savings when higher-base-rate + cheap caching wins (`-$200` primary + `+$443.70` caching = `+$243.70` net), and independent `< $50` / `> $1,000` thresholds (including simultaneous triggers).
- **Conditional Pricing Rules**: Verifies Anthropic `claude-haiku-5-5` `100,000`-token and OpenAI `gpt-6.*` `272,000`-token threshold alerts plus Google Gemini `2027-01-12` date-controlled scheduled rule checks (confirming future rates remain inactive prior to `2027-01-12`).
- **Mathematical Invariants Sweep**: Asserts finite numbers, cohort cost sums, exact waterfall reconciliation, mutual exclusion, `0.80` Meterline factor, `12×` annual multiplication, and valid stacking across 48 diverse generated workloads and mixed portfolios.

### 4. [`tests/optimizer/coe-v1-2.test.ts`](tests/optimizer/coe-v1-2.test.ts) (8 tests)
- Core COE v1.2 regression suite covering baseline calculation, `taskTiers`/`null` limits, `MUST_STAY_FRONTIER` & `providerLocked`, routing competition, caching floor & null minimum checks, batch cohorts & stacking flags, multi-workload waterfall reconciliation, and long-context warnings.

### 5. [`tests/intake/intake-and-api.test.ts`](tests/intake/intake-and-api.test.ts) (8 tests)
- Verifies structured Gemini extraction with user confirmation gate, shorthand model review flagging, rejection of malformed JSON / unknown models / unknown providers / negative counts / missing required numeric fields (no silent `0` defaults) / fractional or oversize tokens, timeout budget release, `$5.00` daily budget cap isolation (`POST /api/optimize` continues uninterrupted), HMAC-SHA256 rate limiting, and immunity to client-tampered prices/savings.

### 6. [`tests/api/reports-persistence.test.ts`](tests/api/reports-persistence.test.ts) (2 tests)
- Verifies exact Supabase `reports` insert payload (`pricing_snapshot`, `engine_version: "1.2.0"`, `pricing_catalog_version: "2026-12-17"`, `workload_snapshot`) and honest failure handling (`persisted: false`, `reportId: null`, warning on `/api/optimize`; HTTP `500` on `/api/reports` `POST`) without fabricated success states.

### 7. [`tests/leads/transactional-email-and-public-reports.test.ts`](tests/leads/transactional-email-and-public-reports.test.ts) (10 tests)
- Covers valid lead submission ordering (lead saved & claimed `'sending'` before Resend call), legacy `EMAIL_FROM` + `RESEND_FROM_EMAIL` support, email/header-injection/UUID/spend-band validation, HTML escaping & plain-text email templates via mocked Resend client, Resend failure recovery & retry without deleting saved `reports`, canonical `NEXT_PUBLIC_APP_URL` URL generation without hardcoded defaults, public report snapshot retrieval without re-running `optimizePortfolio`, invalid/missing `public_id` handling, strict PII/internal-ID stripping verification, duplicate/concurrent email send protection, fail-closed rate limiting, and plain-English presentation/deduplication helpers.

### 8. [`tests/og/opengraph-and-metadata.test.ts`](tests/og/opengraph-and-metadata.test.ts) (4 tests)
- Verifies `1200×630` PNG image route exports (`alt`, `size`, `contentType`), `buildReportOgViewModel` formatting and separate Meterline display, invalid/missing/failing DB lookup graceful fallbacks without exposing PII, and `summary_large_image` Twitter metadata without overriding the colocated `opengraph-image`.

### 9. [`tests/leads/price-alerts-and-meterline.test.ts`](tests/leads/price-alerts-and-meterline.test.ts) (4 tests)
- Covers valid price-drop alert creation with CSPRNG unsubscribe tokens, honest `monitoringActive: false` messaging, email/consent/empty-stack/unknown-model validation, duplicate active prevention, stack merging, unsubscribe (`DELETE ?token=`) & resubscribe token rotation, DB failure handling, and fail-closed rate limiting.

### 10. [`tests/optimizer/conditional-pricing.test.ts`](tests/optimizer/conditional-pricing.test.ts) (4 tests)
- Verifies dynamic calculation without mutating `MODEL_PRICES` for `anthropic-haiku-5-5-100k-cliff` (`5×` across baseline/cache/batch strictly above `100,000` input tokens), `openai-gpt6-long-context-272k` (`2×` input/cache, `1.5×` output strictly above `272,000` input tokens), `google-gemini-3-8-flash-scheduled-doubling-2027-01-01` (date-gated `2×` excluding unlisted `cacheWrite`), and `google-gemini-4-scheduled-cache-write-2027-01-12` (date- and token-gated `1.25×` `cacheWrite` leaving `batchCache.writePricePer1M` unadjusted with warning).

---

## Conditional Pricing Rules Status (Engine v1.3.0)

[`src/lib/pricing/conditional-pricing-rules.ts`](src/lib/pricing/conditional-pricing-rules.ts) stores 20 researched provider rules (`CONDITIONAL_PRICING_RULES`).

**Dynamically applied in `src/lib/pricing/apply-conditional-pricing.ts` (`engineVersion: "1.3.0"`):**
- `anthropic-haiku-5-5-100k-cliff` (`> 100,000` input tokens, `5×` across input/output/cache/batch/batchCache)
- `openai-gpt6-long-context-272k` (`> 272,000` input tokens, `2×` input/cache, `1.5×` output, stacks with batch)
- `google-gemini-3-8-flash-scheduled-doubling-2027-01-01` (UTC date `>= 2027-01-01`, `2×` input/output/cachedRead/storage; `cacheWrite` unchanged)
- `google-gemini-4-scheduled-cache-write-2027-01-12` (UTC date `>= 2027-01-12` and `>= 4,096` input tokens, `1.25×` `cacheWrite`; batch-cache write left unadjusted with warning)

**Left intentionally unapplied (optional user-elected tiers or missing runtime inputs not captured in `WorkloadLineInput`):**
- Remaining 16 rules: optional latency tiers (`openai-gpt6-fast-mode`, `openai-gpt62-sol-ultrafast-transition`, `openai-gpt6-background-2h-8h`, `anthropic-claude-5-fast-mode`, `google-gemini-priority-tier`, `mistral-priority-tier-1-75x`); optional residency uplifts (`openai-gpt6-regional-residency`, `anthropic-claude-5-us-residency`, `google-vertex-regional-endpoint-uplift`, `mistral-regional-inference-1-1x`, `together-us-only-geo-1-25x`); optional longer-TTL write tiers (`openai-gpt6-cache-write-12h`, `anthropic-claude-5-1h-cache-write`); approximate tokenizer inflation metadata (`anthropic-tokenizer-expansion-4-7-plus`); DeepSeek UTC off-peak window (`deepseek-off-peak-50-pct-discount`); and explicit storage-hour fee metadata (`google-gemini-3-explicit-cache-storage`).
