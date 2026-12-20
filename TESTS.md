# Automated Test Suite & Verification Guide

FriendlyToken's automated test suite verifies catalogue integrity, independent golden cost calculations for Cost Optimisation Engine `v1.3.0` (frozen COE v1.2 spec + 4 verified unconditional conditional pricing rules), scenario competition without double-counting, UTC/token boundary cliffs, Meterline arithmetic, Gemini intake schema validation and budget guards, Supabase persistence, transactional email delivery, dynamic Open Graph images, and catalogue-based price-drop monitoring.

## How to Run

Run the entire suite locally (identical to `.github/workflows/ci.yml`):

```bash
npm test
```

Which executes:
1. `npx vitest run` — **11 test files, 64 automated tests**
2. `node tests/validate-catalogue.mjs` — **18 catalogue integrity checks** (27 models, 27 pricing records, 7 providers, 20 conditional rules)

All external APIs (Gemini, Resend, Supabase) are mocked in automated tests so CI runs deterministically without live secrets or real email sends.

## Latest Verified Run (`2026-12-20`)

- `npm test`: **11/11 Vitest files, 64/64 tests passed** (`3.44s`), **18/18 catalogue validation checks passed**.
- Note: GitHub Actions CI on commit `2a9f157` (`main`) completed with status **`success`** (`lint`, `typecheck`, `test`, `build`).

## Assignment Minimum Coverage Check

- **Minimum 8 automated tests:** **64 Vitest tests + 18 catalogue checks** (exceeds minimum).
- **At least 5 cost-engine tests:** 25 cost-engine tests across 4 optimizer suites (`golden-and-levers.test.ts` [6], `coe-v1-2.test.ts` [8], `scenarios-and-invariants.test.ts` [7], `conditional-pricing.test.ts` [4]), including dedicated non-double-counting tests (`coe-v1-2.test.ts` #7 and `scenarios-and-invariants.test.ts` adversarial fixture).
- **At least 2 LLM output-validation tests:** Covered in `intake-and-api.test.ts` (#1, #2, #7 — structured extraction, malformed JSON/unknown model/negative count rejection, missing numeric field rejection with no silent `0` defaults).

---

## Complete Automated Test Inventory

### 1. [`tests/catalogue.test.ts`](tests/catalogue.test.ts) (5 tests)
Run individually: `npx vitest run tests/catalogue.test.ts`
- `exposes 27 models across 7 providers with consistent google IDs`
- `preserves provider catalogue gaps without inventing missing tiers`
- `separates task-specific tiers and easy-request routing eligibility`
- `preserves 27 pricing records, stacking statuses, and 20 conditional rules`
- `throws a generic error when required server env vars are missing`

### 2. [`tests/optimizer/golden-and-levers.test.ts`](tests/optimizer/golden-and-levers.test.ts) (6 tests)
Run individually: `npx vitest run tests/optimizer/golden-and-levers.test.ts`
- `Golden Test Case A: Single Workload Baseline — gpt-6.2-sol must equal $1,920/month` (independent arithmetic)
- `Golden Test Case B: Three-Workload Portfolio — baseline must remain $1,966.25/month` (`$1,320 + $65 + $581.25`)
- `filters by taskTiers[taskType], separates providerTier from taskTier, and excludes missing/null/deprecated models`
- `enforces small-tier + routingEligibleTaskTypes, reconciles cohorts, and verifies 0% and 100% routing boundaries`
- `matches exact COE v1.2 formula across thresholds, cache hit rates (0%, 85%, 100%), null floors, and unsupported providers`
- `calculates batch cohorts separately, refuses 0% discount hype, and tests VERIFIED / PROHIBITED / UNVERIFIED / NOT_APPLICABLE`

### 3. [`tests/optimizer/coe-v1-2.test.ts`](tests/optimizer/coe-v1-2.test.ts) (8 tests)
Run individually: `npx vitest run tests/optimizer/coe-v1-2.test.ts`
- `1. computes baseline monthly expenditure accurately from catalog pricing`
- `2. enforces task-specific tiers, null output limits, and context ceilings in downgrade eligibility`
- `3. selects valid downgrade targets using C_best(model) while respecting MUST_STAY_FRONTIER & providerLocked`
- `4. disables routing on MUST_STAY_FRONTIER and competes routing vs downgrade cleanly otherwise`
- `5. applies exact COE v1.2 caching formula and enforces minimum token floors & null handling`
- `6. respects batch processing cohorts, 0% discounts, and VERIFIED vs PROHIBITED stacking`
- `7. never double-counts levers and reconciles every waterfall and portfolio total exactly`
- `8. enforces $50 / $1,000 portfolio thresholds and surfaces long-context cliff notices`

### 4. [`tests/optimizer/scenarios-and-invariants.test.ts`](tests/optimizer/scenarios-and-invariants.test.ts) (7 tests)
Run individually: `npx vitest run tests/optimizer/scenarios-and-invariants.test.ts`
- `adversarial fixture catches naive additive lever summing and prevents double counting`
- `picks Routing over Downgrade when Routing produces the lowest total monthly cost`
- `preserves negative primary savings honestly when caching makes a higher-base model win overall`
- `evaluates <$50 pre-Meterline and >$1,000 Meterline thresholds independently (including simultaneous trigger)`
- `flags Anthropic Haiku 100K and OpenAI GPT-6 272K thresholds in assumptions and verifies documented rule metadata`
- `verifies Google Gemini scheduled cache-write rule respects controlled UTC transition date without using real clock`
- `enforces all financial reconciliation invariants across 48 diverse generated workloads and mixed portfolios`

### 5. [`tests/optimizer/conditional-pricing.test.ts`](tests/optimizer/conditional-pricing.test.ts) (4 tests)
Run individually: `npx vitest run tests/optimizer/conditional-pricing.test.ts`
- `applies Anthropic claude-haiku-5-5 5x cliff strictly above 100,000 input tokens across baseline, cache, and batch without mutating catalog` (boundaries `99,999` / `100,000` / `100,001`, non-300s TTL guard, end-to-end `CACHING_BATCH` at `120,000`)
- `applies OpenAI GPT-6 2x input/cache and 1.5x output cliff strictly above 272,000 input tokens across all four GPT-6 models` (boundaries `271,999` / `272,000` / `272,001`, end-to-end `CACHING_BATCH`)
- `gates Google Gemini 3.8 Flash doubling strictly on UTC date >= 2027-01-01 without touching unlisted cacheWrite` (incl. `2027-01-01T00:30:00+05:30` UTC check, non-zero `storagePerHour`, end-to-end `optimizeWorkload`)
- `gates Google Gemini 4 cache-write 1.25x rule strictly on UTC >= 2027-01-12 and >= 4,096 input tokens across all Gemini 4 models` (incl. `4,095` / `4,096` / `4,097`, `2027-01-12T00:30:00+05:30`, warning emitted, end-to-end caching delta `+$2.304`)

### 6. [`tests/intake/intake-and-api.test.ts`](tests/intake/intake-and-api.test.ts) (8 tests)
Run individually: `npx vitest run tests/intake/intake-and-api.test.ts`
- `1. validates and returns structured Gemini extraction with user confirmation gate`
- `2. rejects malformed Gemini JSON, unknown models, negative counts, and out-of-range inputs with manual fallback`
- `3. releases reserved LLM budget on provider timeout and exercises Gemini fetch client safely`
- `4. halts AI intake when daily $5/request budget is exhausted while deterministic optimise continues working`
- `5. hashes client IPs with HMAC and enforces rate limits safely`
- `6. persists authoritative COE v1.2 reports via Supabase adapter and rejects tampered or invalid workloads` (asserts `engineVersion: "1.3.0"`)
- `7. rejects missing numeric fields without defaulting to 0 and rejects fractional/excessive tokens and unknown providers`
- `8. ignores client-supplied pricing/savings overrides and aggregates multi-workload API portfolios accurately`

### 7. [`tests/api/reports-persistence.test.ts`](tests/api/reports-persistence.test.ts) (2 tests)
Run individually: `npx vitest run tests/api/reports-persistence.test.ts`
- `writes matching pricing_snapshot, engine_version, and catalogue version to Supabase reports table` (`engine_version: "1.3.0"`, `pricing_catalog_version: "2026-12-17"`)
- `handles Supabase persistence failures honestly without returning fabricated saved state`

### 8. [`tests/leads/transactional-email-and-public-reports.test.ts`](tests/leads/transactional-email-and-public-reports.test.ts) (10 tests)
Run individually: `npx vitest run tests/leads/transactional-email-and-public-reports.test.ts`
- `1 & 3. saves lead first, calls mocked Resend with clean HTML/plain-text & canonical link, and marks delivery sent`
- `supports legacy EMAIL_FROM env variable name when RESEND_FROM_EMAIL is unset`
- `2. rejects invalid emails, header injection attempts, bad spend bands, and malformed UUIDs without hitting Resend`
- `4. handles Resend failures honestly without losing the saved report or lead, and allows retry`
- `5. builds canonical report URLs from NEXT_PUBLIC_APP_URL and refuses missing/invalid configuration`
- `6 & 8. retrieves saved public report snapshots without recalculating and strips all lead/internal fields`
- `7. handles malformed and unknown public report IDs gracefully`
- `9. prevents duplicate Resend emails on repeated or concurrent submissions for the same report and email`
- `enforces fail-closed rate limiting on POST /api/leads`
- `humanizes internal calculation strings and deduplicates repetitive notes without altering saved figures`

### 9. [`tests/og/opengraph-and-metadata.test.ts`](tests/og/opengraph-and-metadata.test.ts) (4 tests)
Run individually: `npx vitest run tests/og/opengraph-and-metadata.test.ts`
- `exports 1200x630 PNG image config and alt text`
- `projects non-PII savings, baseline, optimised spend, and separates Meterline savings`
- `generates Open Graph image responses cleanly for valid, missing, and failing lookups without exposing PII` (includes recursive `assertSatoriDivFlexInvariant` check)
- `sets summary_large_image Twitter metadata without overriding colocated opengraph-image`

### 10. [`tests/leads/price-alerts-and-meterline.test.ts`](tests/leads/price-alerts-and-meterline.test.ts) (4 tests)
Run individually: `npx vitest run tests/leads/price-alerts-and-meterline.test.ts`
- `creates a valid price-alert signup with CSPRNG unsubscribe token and honest monitoring status`
- `rejects invalid emails, missing consent, empty stack, and unknown model IDs`
- `prevents duplicate active signups, merges new stack models, and handles unsubscribe + resubscribe safely`
- `handles database failures and fail-closed rate limiting cleanly`

### 11. [`tests/leads/price-monitoring.test.ts`](tests/leads/price-monitoring.test.ts) (6 tests)
Run individually: `npx vitest run tests/leads/price-monitoring.test.ts`
- `captures baseline snapshots and preserves pending baselines when merging stack updates`
- `detects genuine price reductions across supported components and ignores increases, noise, and null-to-number additions`
- `runs monitoring orchestration honestly: notifies only affected, deduplicates, retains baseline on failure, and supports dryRun`
- `renders escaped HTML + plain-text price-drop emails and sends List-Unsubscribe via Resend client`
- `secures /api/cron/price-monitor with strict CRON_SECRET bearer auth and handles migration/partial failure statuses`
- `resolves metadataBase and canonical URLs cleanly across local, preview, and production envs`

### 12. [`tests/validate-catalogue.mjs`](tests/validate-catalogue.mjs) (18 checks)
Run individually: `node tests/validate-catalogue.mjs`
- Validates 27 models, 27 pricing records, 7 providers, 20 conditional pricing rules, schema alignment, URL integrity, stacking flags, and task-tier completeness.

---

## Conditional Pricing Rules Status (`engineVersion: "1.3.0"`)

**Dynamically applied (4 unconditional verified rules in `src/lib/pricing/apply-conditional-pricing.ts`):**
- `anthropic-haiku-5-5-100k-cliff` (`> 100,000` input tokens, `5×`)
- `openai-gpt6-long-context-272k` (`> 272,000` input tokens, `2×` input/cache, `1.5×` output)
- `google-gemini-3-8-flash-scheduled-doubling-2027-01-01` (UTC `>= 2027-01-01`, `2×` excluding unlisted `cacheWrite`)
- `google-gemini-4-scheduled-cache-write-2027-01-12` (UTC `>= 2027-01-12` and `>= 4,096` tokens, `1.25×` `cacheWrite`)

**Intentionally left unapplied (16 optional/unmodeled runtime tiers):** Latency/speed tiers, data-residency uplifts, optional longer-TTL write tiers, approximate tokenizer expansion, DeepSeek UTC off-peak schedule, and explicit cache storage-hour metadata.
