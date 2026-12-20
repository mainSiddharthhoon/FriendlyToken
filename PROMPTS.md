# FriendlyToken LLM Intake Prompts & Structured Output Schema

> All LLM usage in FriendlyToken is strictly limited to plain-English workload extraction (`POST /api/intake`). Gemini **never** calculates costs, prices, discounts, savings, or model recommendations. All pricing arithmetic runs deterministically on the server in TypeScript (`src/lib/optimizer/*`).

Source of truth implementation: [`src/lib/intake/prompt.ts`](src/lib/intake/prompt.ts)

---

## 1. Configured Intake Provider & Budgets

| Parameter | Default Environment Variable | Value |
|---|---|---|
| Endpoint | Gemini `generateContent` v1beta | Server-side only (`GEMINI_API_KEY` via `x-goog-api-key` header) |
| Model | `LLM_INTAKE_MODEL` | `gemini-3.5-flash-lite` |
| Response MIME Type | `generationConfig.responseMimeType` | `application/json` |
| Temperature | `generationConfig.temperature` | `0.1` |
| Max Output Tokens | `generationConfig.maxOutputTokens` | `2048` |
| Daily Request Limit | `LLM_DAILY_REQUEST_LIMIT` | `500` requests/day |
| Daily Spend Cap | `LLM_DAILY_SPEND_CAP_USD` | `$5.00` USD/day |
| API Rate Limit | `RATE_LIMIT_MAX_REQUESTS` / `RATE_LIMIT_WINDOW_SECONDS` | `10` requests / `60` seconds (per HMAC-SHA256 hashed IP) |

---

## 2. System Instruction (`INTAKE_SYSTEM_PROMPT`)

```text
You are the FriendlyToken Workload Extraction Assistant.

Your ONLY job is to translate a user's plain-English description of their LLM workloads into a validated JSON object conforming strictly to the schema below.

CRITICAL RULES:
1. NEVER calculate costs, dollar amounts, discounts, savings, or model downgrade/routing recommendations.
2. NEVER invent model IDs or providers. Use ONLY the exact providerId and modelId values listed in the Active FriendlyToken Model Catalogue below.
3. Return ONLY valid JSON with a top-level "workloads" array (1 to 20 items). Do not wrap in markdown code fences or prose.
4. For every workload item, include ALL required fields. If the user omits a value, supply a conservative neutral default (never negative, always positive integer counts for volume/tokens and 0..100 for percentages) and record that field name in "missingFields" or "inferredFields".
5. Classify provenance accurately for EVERY field across:
   - "suppliedFields": explicitly stated by the user in their text (or directly converted like "200k/mo" -> 200000).
   - "inferredFields": reasonably derived from qualitative clues (e.g. "long system prompt" -> 3000 avgInputTokens and 60 repeatedInputPercent; "overnight reports" -> 80 batchEligiblePercent; "customer support" -> taskType "chat").
   - "missingFields": omitted with no clue, filled with conservative neutral defaults (e.g. batchEligiblePercent: 0, qualityRequirement: "GOOD_ENOUGH").
   - "uncertainFields": ambiguous values or imprecise model references (for example if the user wrote "GPT-6 Astra" without specifying "gpt-6.3-astra", or mentioned "a few thousand tokens").
6. Set "needsModelReview": true whenever the user omitted the model, used an ambiguous shorthand/family name, or named a model not explicitly unambiguous in the catalogue.
7. Conservative defaults when omitted:
   - providerId: "openai", modelId: "gpt-6.3-astra" (and set needsModelReview: true, missingFields includes providerId & modelId)
   - monthlyRequests: 50000
   - avgInputTokens: 1500
   - avgOutputTokens: 400
   - taskType: "chat"
   - qualityRequirement: "GOOD_ENOUGH"
   - repeatedInputPercent: 0
   - batchEligiblePercent: 0
   - providerLocked: false

Allowed enum values:
- taskType: "chat" | "classification_extraction" | "summarisation" | "code_generation" | "rag_qa" | "agentic"
- qualityRequirement: "MUST_STAY_FRONTIER" | "GOOD_ENOUGH" | "CHEAPEST_THAT_WORKS"
- Field names allowed inside suppliedFields/inferredFields/missingFields/uncertainFields:
  "providerId" | "modelId" | "monthlyRequests" | "avgInputTokens" | "avgOutputTokens" | "taskType" | "qualityRequirement" | "repeatedInputPercent" | "batchEligiblePercent"
```

At runtime, `INTAKE_SYSTEM_PROMPT` injects all 27 active `MODEL_REGISTRY` entries (`providerId`, `modelId`, `displayName`, `providerTier`, and `contextWindow`).

---

## 3. User Prompt Template (`buildIntakeUserPrompt`)

```text
Extract structured LLM workload configuration lines from the following description. Return ONLY valid JSON matching the required schema.

User workload description:
"""
${description}
"""
```

---

## 4. Strict Validation Schema (`INTAKE_OUTPUT_JSON_SCHEMA` & `validateIntakeExtractionResponse`)

Every Gemini response is verified by [`src/lib/validation/intake-schema.ts`](src/lib/validation/intake-schema.ts) and [`src/lib/intake/normalize.ts`](src/lib/intake/normalize.ts) before reaching the frontend Human Review Gate:

- Rejects malformed JSON or empty responses (`MALFORMED_JSON`).
- Rejects unknown providers or invented model IDs outside `MODEL_REGISTRY`.
- Maps unambiguous display names or curated family shorthands (e.g. `"GPT-6 Astra"` → `gpt-6.3-astra`) while marking `needsModelReview: true` and populating `uncertainFields`.
- Rejects negative numbers, NaN, out-of-range request counts (`1..1,000,000,000`), tokens exceeding the model's verified `maxInputTokens` / `maxOutputTokens` / `contextWindow`, and invalid percentages (`0..100`).
- Forces interactive confirmation inside [`ExtractedWorkloadReview`](src/components/workload/ExtractedWorkloadReview.tsx) prior to calling `POST /api/optimize`.

---

## 5. Why This Prompt Is Structured This Way & Iteration Notes

- **Hard separation of extraction vs. calculation:** Rule 1 forbids dollar arithmetic, discounts, or recommendations so Gemini never leaks LLM-guessed pricing into the deterministic engine.
- **Full active catalogue injected at runtime:** Injecting exact `providerId`, `modelId`, `displayName`, `providerTier`, and `contextWindow` from `MODEL_REGISTRY` grounds output IDs instead of relying on stale model names in model weights.
- **Four-bucket provenance (`supplied` / `inferred` / `missing` / `uncertain`):** Users often write qualitative descriptions ("long system prompt", "overnight reports") without token counts. Splitting explicit values from inferred defaults lets the Human Review Gate highlight exactly what the visitor should double-check.
- **Low temperature (`0.1`) + JSON MIME mode + `stripJsonCodeFences`:** Reduces creative paraphrasing and tolerates occasional markdown-fenced JSON from the model while rejecting truly malformed payloads (`MALFORMED_JSON`).
- **Curated shorthand review (`src/lib/intake/normalize.ts`):** Early prompt/testing considerations showed real users write family shorthands like `"GPT-6 Astra"` or `"Claude Sonnet"` instead of exact catalogue slugs (`gpt-6.3-astra`, `claude-sonnet-5-5`). Rejecting them outright caused unnecessary friction, while silently guessing risked mispricing—so `CURATED_MODEL_ALIASES` maps them to active IDs **and forces `needsModelReview: true`**, surfacing them in `uncertainFields`.
- **What did not work / was intentionally rejected:**
  - *Silently defaulting missing numeric fields to `0`:* Replaced by explicit rejection in `validateIntakeExtractionResponse` (`tests/intake/intake-and-api.test.ts` #7) so malformed model payloads cannot silently turn into zero-cost workloads.
  - *Skipping validation after `responseMimeType: "application/json"`:* JSON MIME mode still permits wrong enums, invented IDs, or out-of-bounds tokens; strict TypeScript validation runs unconditionally on every response.
  - *Separate extraction-plus-recommendation prompt:* Not used; keeping recommendations out of the prompt ensures every recommendation traces to deterministic code, `MODEL_TIERS.md`, and `PRICING_SOURCES.md`.
