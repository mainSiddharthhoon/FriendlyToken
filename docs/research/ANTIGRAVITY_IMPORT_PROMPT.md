# Antigravity Task: Import and Prepare FriendlyToken's Latest Model and Pricing Catalogue

You are working in the existing FriendlyToken Next.js + TypeScript repository.

## Primary research inputs

Use the attached handoff files as the primary dataset:

1. `research/FriendlyToken_Latest_Research_2026-12-17.md` — full audit.
2. `research/model-catalogue.json` — Deliverable B, 27 model definitions.
3. `research/pricing-catalogue.json` — Deliverable C, 27 pricing records and 20 conditional pricing rules.
4. `research/PRICING_SOURCES.md` — Deliverable D.
5. `research/MODEL_TIERS.md` — Deliverable E.
6. `research/CHANGELOG_FROM_PREVIOUS_RESEARCH.md` — Deliverable F.
7. `research/RESEARCH_VALIDATION.md` — Deliverable G.

Published reference:
https://sites.google.com/view/friendlytoken-llm-model-/full-page-embed

Research as-of date: 2026-12-17, Asia/Kolkata.

The attached machine-readable JSON is the source for conversion. The Markdown report is the audit/evidence source. The published site is an additional reference, not a reason to silently override the attached data.

## Objective

Prepare the repository's model registry, task-tier evidence, pricing catalogue, conditional pricing metadata, and required documentation files.

This is a DATA INGESTION AND TYPE PREPARATION task only.

Do not implement the cost optimisation engine yet.

## 1. Inspect before editing

- Inspect the existing repository, current types, and all existing model/pricing files.
- Check Git status.
- Preserve existing Next.js and Supabase connection work.
- Do not overwrite unrelated files.
- Do not change `.env.local`, credentials, Supabase schema, or migrations.

## 2. Files to create or update

Populate these files:

```text
src/types/models.ts
src/types/pricing.ts

src/lib/models/model-registry.ts
src/lib/models/model-tiers.ts

src/lib/pricing/model-prices.ts
src/lib/pricing/pricing-rules.ts
src/lib/pricing/conditional-pricing-rules.ts

PRICING_SOURCES.md
MODEL_TIERS.md
```

Preserve all raw input files in:

```text
docs/research/
```

Keep the exact JSON copies alongside the full Markdown audit.

## 3. Model registry ingestion

Import all 27 records from `model-catalogue.json`.

Preserve exactly:

- `id` (exact API model ID)
- `providerId`
- `displayName`
- `modelCreator`
- `modelFamily`
- `providerTier`
- `availability`
- `releaseDate`
- `retirementDate`
- `taskTiers`
- `routingEligibleTaskTypes`
- `contextWindow`
- `maxInputTokens`
- `maxOutputTokens`
- modalities
- official documentation/pricing URLs
- `checkedAt`

Use `providerId: "google"` consistently because that is the ID used in both supplied JSON catalogues. Do not change it to `google_gemini` in one file only.

Keep model creator separate from API provider. In particular, `zai-glm-5-4` is a Z.ai-created model served through Mistral Cloud; preserve `providerId: "mistral"` and `modelCreator: "Z.ai"`.

Do not invent a third DeepSeek model or a Groq flagship. Preserve the documented catalogue gaps honestly:
- DeepSeek has two active first-party API model entries.
- Groq has no self-serve PAYG flagship in this catalogue.
The additional hosted provider must not be used to falsely claim DeepSeek or Groq has a missing tier.

## 4. TypeScript types and null handling

The research deliberately uses `null` for unpublished fields and omits task tiers when evidence is insufficient.

Types must support this. At minimum:

```ts
export type ProviderTier = "flagship" | "mid" | "small";
export type ModelTier = "frontier" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

export interface ModelDefinition {
  id: string;
  providerId: string;
  displayName: string;
  modelCreator?: string;
  modelFamily?: string;
  providerTier: ProviderTier;
  availability: "GA" | "preview" | "deprecated";
  releaseDate: string | null;
  retirementDate: string | null;
  taskTiers: Partial<Record<TaskType, ModelTier>>;
  routingEligibleTaskTypes: TaskType[];
  contextWindow: number;
  maxInputTokens: number | null;
  maxOutputTokens: number | null;
  inputModalities: string[];
  outputModalities: string[];
  documentationUrl: string;
  apiDocumentationUrl?: string;
  pricingUrl?: string;
  checkedAt: string;
}
```

Important safety rules:

- `null` does not mean zero.
- `null` max output must never be interpreted as unlimited.
- Missing `taskTiers[taskType]` must remain undefined and be rejected for full-workload model eligibility.
- A model with unknown output-token limit must not be recommended as a full-workload alternative until verified.
- The existing current model may still be used to calculate the baseline bill from known prices, with a clear limitation if its limits are unpublished.
- If `maxInputTokens` is provided, preserve it. It is an additional documented limit and should be checked in eligibility when the engine is later implemented. If null, do not invent it.
- Preserve `availability: "preview"`; do not silently treat preview as stable GA.

## 5. Pricing ingestion

Import all 27 records from `pricing-catalogue.json` exactly.

Preserve:

- `providerId`
- `modelId`
- standard input/output prices
- `supportsCaching`
- `supportsBatch`
- `canStackBatchAndCache`
- `batchCacheStackingStatus`
- `batchDiscountPercent`
- cache storage price per 1M tokens/hour
- cache minimum/read/write/TTL/mode
- batch input/output prices
- combined batch-cache read/write prices, if present
- official pricing URL
- checked date

All prices are USD per 1 million tokens.

Use `number | null` where appropriate. Do not convert missing rates into zero.

Do not infer combined pricing from separate batch and cache discounts.

Use the explicit stacking status:
- `VERIFIED`
- `PROHIBITED`
- `UNVERIFIED`
- `NOT_APPLICABLE`

For current COE compatibility:
- `canStackBatchAndCache` must be true only when status is `VERIFIED`.
- A false boolean must not erase the distinction between prohibited, unverified and not applicable; retain the status field.
- Together AI text Batch has a 0% discount. Keep `supportsBatch: true` where documented, but preserve the actual 0% rate.
- DeepSeek has no Batch API; preserve `supportsBatch: false`.
- Groq gpt-oss Batch + Cache is explicitly prohibited; do not calculate a combined scenario.
- `batchCache: null` must remain null when no verified combined price exists.

Cache-specific handling:
- If `supportsCaching` is false, preserve `cache: null` where provided.
- If cache minimum tokens are null, the engine must not assume a zero minimum. It must later skip automatic cache-savings recommendations for that model with an explanatory reason until the minimum is verified.
- A null TTL does not itself mean a cache is unsupported. Preserve the documented mode and prices; it means TTL is best-effort or unpublished.
- Do not infer a write price or cache minimum from another model by analogy.

## 6. Conditional pricing rules

Import the 20 `conditionalPricingRules` from the pricing JSON into:

`src/lib/pricing/conditional-pricing-rules.ts`

Create a typed `ConditionalPricingRule` interface that can represent every supplied rule exactly, including:

- prompt-length cliffs
- cache TTL tiers
- regional processing
- speed tiers
- scheduled price changes
- background windows
- tokenizer inflation
- explicit cache-storage fees
- time-of-day schedules
- active vs scheduled-future status
- model IDs
- threshold and metric
- effective dates
- affected price fields
- multipliers
- batch stacking applicability
- official URL

Do not flatten these rules into comments or prose only.

Keep provider pricing capability/stacking metadata in `pricing-rules.ts`; keep dynamic conditions in `conditional-pricing-rules.ts`.

## 7. Keep COE Version 1.2 frozen

This task does not authorize redesigning the COE.

Do not change:
- baseline cost formula
- downgrade vs routing competition
- per-model best-scenario selection
- cache formula
- batch formula
- combined cache+batch formula
- waterfall order or attribution
- Meterline 20% factor
- portfolio thresholds

The research contains useful possible future improvements, including tokenizer multipliers and reasoning-effort cost adjustments. Preserve those in the research documentation or optional metadata only. Do not automatically apply a 1.30 tokenizer multiplier to a user's measured token counts: if the workload tokens are already actual provider usage tokens, multiplying again would double-count tokenization differences.

Likewise, do not implement new conditional pricing execution, reasoning-effort estimation, provider routing, background mode, reserved-capacity pricing, or additional levers as part of this task. Store their researched rules as structured data for later review.

The assignment's fixed 20% Meterline assumption remains unchanged. Preserve `meterlineDiscountFactor: 0.8` as metadata, but label it as an assignment assumption, not a real provider guarantee.

## 8. Documentation files

Generate/update:
- `PRICING_SOURCES.md` from the supplied Deliverable D.
- `MODEL_TIERS.md` from the supplied Deliverable E.

Keep every direct source URL, benchmark attribution, evidence date, confidence and human-judgement flag.

Do not remove low-confidence labels or turn vendor-reported results into independent results.

Preserve unassigned task types. Do not fill them based on providerTier.

## 9. Validation requirements

Add data-integrity validation (unit tests or a validation script; prefer the existing test setup if configured). At minimum check:

1. Model JSON parses.
2. Pricing JSON parses.
3. Exactly 27 model records are imported.
4. Exactly 27 pricing records are imported.
5. Exactly 7 provider IDs are represented.
6. No duplicate `(providerId, id)` pairs.
7. No duplicate `(providerId, modelId)` pricing pairs.
8. Every pricing record references an existing `(providerId, id)` model.
9. Every model has exactly one corresponding pricing record.
10. Every price is finite and non-negative; `null` only where allowed.
11. Missing maximum-output values remain null.
12. Missing task quality tiers remain undefined.
13. `canStackBatchAndCache` is consistent with stacking status.
14. `batchCache` is null unless a verified combined rate exists.
15. The conditional pricing rules count is 20.
16. The research as-of date is preserved as 2026-12-17.
17. Provider ID `google` is used consistently across model and pricing data.
18. DeepSeek and Groq provider-tier gaps are visible in documentation.

If any validation fails, stop and report it. Do not "fix" data by guessing.

## 10. Build and scope restrictions

- Do not modify Supabase tables or migrations.
- Do not store model prices in Supabase.
- Do not change `.env.local` or API keys.
- Do not implement the cost engine yet.
- Do not install unnecessary packages.
- Do not alter existing UI or routes.
- Do not automatically push or commit.

Run existing lint/typecheck/build commands if available and report their results.

## 11. Final report

Return:
- Files created/updated.
- Model count and provider count.
- Pricing count.
- Conditional pricing rule count.
- Unverified/null fields preserved.
- Provider tier gaps.
- Any discrepancies between JSON and Markdown.
- Data validation results.
- Build/lint results.
- Anything that requires human review before engine implementation.

The result should be a typed, auditable data catalogue ready for the COE Version 1.2 implementation.

Do not proceed to `baseline.ts` until this import and validation task is complete and reviewed.
