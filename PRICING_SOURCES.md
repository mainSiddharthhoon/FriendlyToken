# Pricing Sources

Research audit reference: `docs/research/FriendlyToken_Latest_Research_2026-12-17.md` (as of `2026-12-17`, `Asia/Kolkata`).

## Deliverable D — PRICING_SOURCES.md

All pricing sources and model cards below were checked on **`2026-12-17` (`Asia/Kolkata`)**.

### Provider 1: OpenAI (`openai`)

Official pricing is published at `https://developers.openai.com/api/docs/pricing` (and `https://openai.com/api/pricing/`), supplemented by `https://developers.openai.com/api/docs/guides/prompt-caching`, `https://developers.openai.com/api/docs/guides/batch`, and `https://openai.com/api-reserved-tier/`. Across all four GPT-6 models, automatic prompt caching applies to prefixes of at least `1,024` tokens with a default 30-minute TTL (`1.25x` write), an optional 12-hour TTL in the Responses API (`2.5x` write), and `$0` storage. Prompts exceeding `272,000` total input tokens (including cached tokens) trigger a full-request cliff of `2.0x` input/cache and `1.5x` output. Batch API cuts Standard rates by 50% (24h window, max 50,000 requests / 200 MB) and is **VERIFIED** to stack with caching (`0.5x` reads and writes). Data residency adds `1.1x` (+10%), Fast mode bills `2.0x`, and Responses API background completion beta discounts Standard by 30% (2h) or 40% (8h).

| Model ID (Official Model URL) | Standard ≤272K (In / Out / Read / 30m Write / 12h Write) | Long >272K (In / Out / Read / 30m / 12h) | Batch ≤272K (In / Out / Read / 30m / 12h) | Model-Specific Conditions & Checked Date |
|---|---|---|---|---|
| `gpt-6.3-astra` (`developers.openai.com/api/docs/models/gpt-6.3-astra`) | `$8.00` / `$40.00` / `$0.40` / `$10.00` / `$20.00` | `$16.00` / `$60.00` / `$0.80` / `$20.00` / `$40.00` | `$4.00` / `$20.00` / `$0.20` / `$5.00` / `$10.00` | Audio = 1,200 input tok/min; Flex & Ultrafast unsupported. Checked `2026-12-17`. |
| `gpt-6.2-sol` (`developers.openai.com/api/docs/models/gpt-6.2-sol`) | `$2.00` / `$10.00` / `$0.10` / `$2.50` / `$5.00` | `$4.00` / `$15.00` / `$0.20` / `$5.00` / `$10.00` | `$1.00` / `$5.00` / `$0.05` / `$1.25` / `$2.50` | Flex not documented; Ultrafast `3x` through `2027-02-28`, **`6x` starting `2027-03-01` PT**. Checked `2026-12-17`. |
| `gpt-6.1-terra` (`developers.openai.com/api/docs/models/gpt-6.1-terra`) | `$1.00` / `$5.00` / `$0.05` / `$1.25` / `$2.50` | `$2.00` / `$7.50` / `$0.10` / `$2.50` / `$5.00` | `$0.50` / `$2.50` / `$0.025` / `$0.625` / `$1.25` | Flex supported at 50% off Standard. Checked `2026-12-17`. |
| `gpt-6-luna` (`developers.openai.com/api/docs/models/gpt-6-luna`) | `$0.10` / `$0.50` / `$0.01` / `$0.125` / `$0.25` | `$0.20` / `$0.75` / `$0.02` / `$0.25` / `$0.50` | `$0.05` / `$0.25` / `$0.005` / `$0.0625` / `$0.125`* | Flex supported at 50% off Standard. *12h Batch write = 50% of Standard `$0.25`. Checked `2026-12-17`. |

### Provider 2: Anthropic (`anthropic`)

Official pricing is published at `https://platform.claude.com/docs/en/about-claude/pricing`, with caching, batch, and residency rules at `https://platform.claude.com/docs/en/build-with-claude/prompt-caching`, `https://platform.claude.com/docs/en/build-with-claude/batch-processing`, and `https://platform.claude.com/docs/en/manage-claude/data-residency`. All four latest models opt into caching via `cache_control` (top-level automatic or block-level explicit) with a `512`-token minimum prefix, `1.25x` 5-minute TTL write (`300s`), `2.0x` 1-hour TTL write (`3600s`), and `$0` storage. Batch API provides 50% off (24h window, max 100,000 requests / 256 MB) and is **VERIFIED** to stack with caching (`0.5x` on reads and writes). `inference_geo: "us"` adds `1.1x`, and Claude 4.7+/5.x models use a newer tokenizer generating ~30% more tokens for identical text.

| Model ID (Official Model URL) | Standard Flat (In / Out / Read / 5m Write / 1h Write) | Batch (In / Out / Stacked Read / Stacked 5m / Stacked 1h) | Model-Specific Conditions & Checked Date |
|---|---|---|---|
| `claude-fable-5-2` (`platform.claude.com/docs/en/models/fable-5-2/overview`) | `$8.00` / `$40.00` / `$0.20` (`0.025x`) / `$10.00` / `$16.00` | `$4.00` / `$20.00` / `$0.10` / `$5.00` / `$8.00` | Flat across 1M context; Fast mode `2.0x` (`$16/$80`); 30-day data retention required. Checked `2026-12-17`. |
| `claude-opus-5-5` (`platform.claude.com/docs/en/models/opus-5-5/overview`) | `$4.00` / `$20.00` / `$0.20` (`0.05x`) / `$5.00` / `$8.00` | `$2.00` / `$10.00` / `$0.10` / `$2.50` / `$4.00` | Flat across 1M context; Fast mode `2.0x` (`$8/$40`); Batch beta 300K max output. Checked `2026-12-17`. |
| `claude-sonnet-5-5` (`platform.claude.com/docs/en/models/sonnet-5-5/overview`) | `$2.00` / `$10.00` / `$0.10` (`0.05x`) / `$2.50` / `$4.00` | `$1.00` / `$5.00` / `$0.05` / `$1.25` / `$2.00` | Flat across 1M context; Batch beta 300K max output. Checked `2026-12-17`. |
| `claude-haiku-5-5` (`platform.claude.com/docs/en/models/haiku-5-5/overview`) | ≤100K: `$0.10` / `$0.50` / `$0.01` (`0.10x`) / `$0.125` / `$0.20` | ≤100K: `$0.05` / `$0.25` / `$0.005` / `$0.0625` / `$0.10` | **>100,000 prompt tokens = 5.0x cliff** (`$0.50/$2.50/$0.05/$0.625/$1.00`; Batch `$0.25/$1.25`). Checked `2026-12-17`. |

### Provider 3: Google Gemini (`google`)

Official pricing is published at `https://aistudio.google.com/docs/pricing` and `https://cloud.google.com/model-garden/pricing`, with caching and batch documentation at `https://ai.google.dev/gemini-api/docs/caching` and `https://ai.google.dev/gemini-api/docs/batch-api`. Output pricing includes thinking tokens; Search and Maps grounding share 5,000 free monthly queries, then `$14/1,000`. Batch (24h SLO / 48h expiry) and Flex run at 50% off Standard, Priority runs at `1.8x`, and Google Cloud regional endpoints add `1.1x`. All five selected models have **VERIFIED** Batch + Caching stacking on live pricing cards.

| Model ID (Official Model URL) | Active Standard (In / Out / Cache Read / Cache Write) | Active Batch (In / Out / Stacked Cache Read) | Scheduled Future Changes & Special Terms (Checked `2026-12-17`) |
|---|---|---|---|
| `gemini-4-carbon` (`aistudio.google.com/docs/models/gemini-4-carbon`) | `$4.00` / `$20.00` / `$0.20` (95% off, min `4,096`, implicit only) / `$4.00` | `$2.00` / `$10.00` / `$0.10` | `$2/$10` intro ended `2026-11-30`. **Starting `2027-01-12`**, implicit cache writes cost `1.25x` (`$5.00`; Batch exempt; opt-out supported). No Free tier. |
| `gemini-4-neon` (`aistudio.google.com/docs/models/gemini-4-neon`) | `$3.00` / `$15.00` / `$0.15` (95% off, min `4,096`, implicit only) / `$3.00` | `$1.50` / `$7.50` / `$0.075` | **Starting `2027-01-12`**, implicit cache writes cost `1.25x` (`$3.75`; Batch exempt). Priority `$5.40/$27.00/$0.27`. No Free tier. |
| `gemini-4-hydrogen` (`aistudio.google.com/docs/models/gemini-4-hydrogen`) | `$1.50` / `$7.50` / `$0.075` (95% off, min `4,096`, implicit only) / `$1.50` | `$0.75` / `$3.75` / `$0.0375` | **Starting `2027-01-12`**, implicit cache writes cost `1.25x` (`$1.875`; Batch exempt). Priority `$2.70/$13.50/$0.135`. Free tier available. |
| `gemini-3.8-flash` (`aistudio.google.com/docs/models/gemini-3.8-flash`) | `$0.75` / `$3.75` / `$0.075` (90% off, min `4,096`) / `$0.75` | `$0.375` / `$1.875` / `$0.0375` | **Doubles on `2027-01-01`** to `$1.50/$7.50/$0.15` (Batch `$0.75/$3.75/$0.075`); explicit cache storage `$0.50/M/hr` → `$1.00/M/hr`. |
| `gemini-3.5-flash-lite` (`aistudio.google.com/docs/models/gemini-3.5-flash-lite`) | `$0.30` / `$2.50` / `$0.03` (min tok `null`) / `$0.30` | `$0.15` / `$1.25` / `$0.015` | Explicit cache storage `$1.00/M/hr`; Flex `$0.15/$1.25/$0.02`; Priority `$0.54/$4.50/$0.05`. Free tier available. |

### Provider 4: Mistral (`mistral`)

Official pricing is published at `https://docs.mistral.ai/inference/pricing` (`https://docs.mistral.ai/llms/inference/pricing/llms.txt`), alongside `https://docs.mistral.ai/inference/conversations/advanced/prompt-caching`, `https://docs.mistral.ai/inference/batch-processing`, `https://docs.mistral.ai/inference/regional-inference`, and `https://docs.mistral.ai/inference/priority-tier`. Prompt caching uses explicit `prompt_cache_key` with `64`-token blocks, no write surcharge, unpublished TTL (`null`), and `$0` storage. Batch API provides 50% off (default 24h timeout, configurable 1h–168h, max 1M pending requests/workspace). Batch + Caching stacking is **UNVERIFIED**. Regional EU/US endpoints add `1.1x` and exclude Batch, while Enterprise Priority Tier adds `1.75x` after cache discounts.

| Model ID (Official Model URL) | Standard (In / Out / Cached Read) | Batch (50% Off In / Out) | Stacking Status & Notes (Checked `2026-12-17`) |
|---|---|---|---|
| `mistral-large-4-0` (`docs.mistral.ai/models/mistral-large-4-0`) | `$0.70` / `$2.10` / `$0.07` (`10%`) | `$0.35` / `$1.05` | `UNVERIFIED`. GA pricing active since `2026-10-29`. |
| `zai-glm-5-4` (`docs.mistral.ai/models/zai-glm-5-4`) | `$1.40` / `$4.40` / `$0.14` (`10%`)* | `$0.70` / `$2.20` | `UNVERIFIED`. Third-party Z.ai model on Mistral Cloud; `Batching` confirmed. *EUR table shows `0.221€` anomaly vs USD `$0.14`. |
| `mistral-small-2603` (`docs.mistral.ai/models/mistral-small-4-0-26-03`) | `$0.15` / `$0.60` / Not listed (`—`) | `$0.075` / `$0.30` | `NOT_APPLICABLE`. Official pricing page omits cached input rate. |
| `ministral-8b-2512` (`docs.mistral.ai/models/ministral-3-8b-25-12`) | `$0.15` / `$0.15` / Not listed (`—`) | `$0.075` / `$0.075` | `NOT_APPLICABLE`. Official pricing page omits cached input rate. |
| `ministral-3b-2512` (`docs.mistral.ai/models/ministral-3-3b-25-12`) | `$0.10` / `$0.10` / Not listed (`—`) | `$0.05` / `$0.05` | `NOT_APPLICABLE`. Official pricing page omits cached input rate. |

### Provider 5: DeepSeek (`deepseek`)

Official pricing and caching rules are published at `https://api-docs.deepseek.com/quick_start/pricing/`, `https://api-docs.deepseek.com/guides/kv_cache/`, and `https://api-docs.deepseek.com/updates/`. DeepSeek provides automatic disk-based prefix caching (`64`-token minimum unit, no write surcharge, `$0` storage, best-effort hours-to-days TTL -> `null`) and offers **no first-party Batch API** (`NOT_APPLICABLE`). Peak rates (`1.0x` conservative baseline) run Mon–Fri `01:00–04:00` and `06:00–10:00` UTC excluding Chinese public holidays; all other hours bill at **Off-Peak (`0.5x`)**.

| Model ID (Active Version) | Peak Standard (Cache Miss In / Out / Cache Hit) | Off-Peak 0.5x (Cache Miss In / Out / Cache Hit) | Concurrency Limit & Checked Date |
|---|---|---|---|
| `deepseek-v4-pro` (`DeepSeek-V4-Pro-0813`) | `$1.32` / `$3.96` / `$0.044` (`3.33%`) | `$0.66` / `$1.98` / `$0.022` | Concurrency `500`; text-only. Checked `2026-12-17`. |
| `deepseek-flash` (`DeepSeek-V4.1-Flash-1214`) | `$0.30` / `$1.20` / `$0.006` (`2.0%`) | `$0.15` / `$0.60` / `$0.003` | Concurrency `2,500`; native vision. Checked `2026-12-17`. |

### Provider 6: Together AI (`together`)

Official serverless pricing, caching, and batch rules are published at `https://docs.together.ai/docs/serverless/models`, `https://docs.together.ai/docs/serverless/overview`, and `https://docs.together.ai/docs/inference/batch/overview`. Fleet-shared automatic caching applies only to models with a listed cached price (min tokens and TTL unpublished -> `null`, no write surcharge, `$0` storage). Serverless Batch API runs via `/v1/chat/completions` (24h max window, separate rate-limit pool) at **0% discount** (real-time rates; 50% off covers audio models only). Batch + Caching stacking is `UNVERIFIED`. US-only inference (`us-api.together.ai`) applies `1.25x` (+25%) on supported models.

| Exact Together AI Model ID (Creator) | Standard Serverless (In / Out / Cached Read) | Batch API (0% Discount In / Out) | US-Only 1.25x & Notes (Checked `2026-12-17`) |
|---|---|---|---|
| `moonshotai/Kimi-K3.1-Pro` (Moonshot AI) | `$2.00` / `$10.00` / `$0.20` (`10%`) | `$2.00` / `$10.00` | US-only: `$2.50/$12.50/$0.25`. NVFP4. Stacking `UNVERIFIED`. |
| `deepseek-ai/DeepSeek-V4.1-Flash-1214` (DeepSeek) | `$0.24` / `$0.96` / `$0.0048` (`2%`) | `$0.24` / `$0.96` | HIPAA-eligible serverless supported; not on US-only table yet. FP4. Stacking `UNVERIFIED`. |
| `zai-org/GLM-5.3-Flash` (Z.ai) | `$0.15` / `$0.50` / `$0.03` (`20%`) | `$0.15` / `$0.50` | US-only: `$0.1875/$0.625/$0.0375`. FP4. Stacking `UNVERIFIED`. |
| `Qwen/Qwen3.5-9B` (Alibaba Cloud) | `$0.17` / `$0.25` / Unsupported (`-`) | `$0.17` / `$0.25` | FP8. Caching unsupported -> Stacking `NOT_APPLICABLE`. |

### Provider 7: Groq (`groq`)

Official model pricing, caching, batch, and tier rules are published at `https://console.groq.com/docs/models`, `https://console.groq.com/docs/prompt-caching`, `https://console.groq.com/docs/batch`, and `https://console.groq.com/docs/service-tiers`. Automatic prompt caching (50% off cached input, `7200s` idle TTL, no write fee, per-model min floor undisclosed inside `128–1024` range -> `null`) applies strictly to `gpt-oss-120b`, `gpt-oss-20b`, and `gpt-oss-safeguard-20b`. Batch API delivers 50% off (24h–7d window, max 50,000 lines / 200 MB) on `gpt-oss-120b/20b` (plus Enterprise Llama and Whisper), and **explicitly prohibits** stacking with prompt caching (`PROHIBITED`). Flex tier (`service_tier: "flex"`) provides 10x limits at identical per-token pricing.

| Exact Groq Model ID (Official Model URL) | Standard On-Demand (In / Out / Cached Read) | Batch API (50% Off In / Out) | Stacking Status & Notes (Checked `2026-12-17`) |
|---|---|---|---|
| `qwen/qwen3.8-27b` (`console.groq.com/docs/model/qwen/qwen3.8-27b`) | `$0.80` / `$4.00` / Unsupported | Unsupported | `NOT_APPLICABLE`. Preview status; max output `16,384` tokens. |
| `openai/gpt-oss-120b` (`console.groq.com/docs/model/openai/gpt-oss-120b`) | `$0.33` / `$0.71` / `$0.17` (rounded; exact 50% `$0.165`) | `$0.165` / `$0.355` | **`PROHIBITED`**. Live rate doubled from historical `$0.15/$0.60`. |
| `openai/gpt-oss-20b` (`console.groq.com/docs/model/openai/gpt-oss-20b`) | `$0.17` / `$0.36` / `$0.09` (rounded; exact 50% `$0.085`) | `$0.085` / `$0.18` | **`PROHIBITED`**. Live rate doubled from historical `$0.075/$0.30`. |

---

### Provider Catalogue Gaps (Preserved Without Invention)

- **DeepSeek (`deepseek`):** 2 active first-party API models (`flagship`: 1 [`deepseek-v4-pro`], `mid`: 0, `small`: 1 [`deepseek-flash`]). No `mid` tier model is fabricated.
- **Groq (`groq`):** 3 active self-serve PAYG text models (`flagship`: 0, `mid`: 2 [`qwen/qwen3.8-27b` Preview, `openai/gpt-oss-120b`], `small`: 1 [`openai/gpt-oss-20b`]). Llama models are gated to Enterprise-only; no self-serve `flagship` is fabricated.
- **Mistral Cloud (`mistral`):** Serves third-party model `zai-glm-5-4` (`modelCreator: "Z.ai"`, `providerId: "mistral"`) alongside Mistral first-party models.

### Documented Official Source Discrepancies & Unpublished Fields

1. **Mistral Small 4 & Ministral 3 Caching:** General caching guide states 10% for most models, but live `docs.mistral.ai/inference/pricing` displays `—` for `mistral-small-2603`, `ministral-8b-2512`, and `ministral-3b-2512`. Treated conservatively as `supportsCaching: false`.
2. **Mistral `zai-glm-5-4` EUR vs USD Caching Rate:** EUR pricing table lists `0.221€` vs USD `$0.14` (`10%`); USD card is used for the USD engine catalogue.
3. **Google Gemini Batch + Cache Stacking:** General Batch API overview contradicts live model pricing tables; live model pricing tables (`VERIFIED` 50% Batch discount on cached reads for Gemini 4, 3.8 Flash, 3.5 Flash-Lite) take precedence.
4. **Groq `gpt-oss` Pricing & Rounding:** Live `2026-12-17` pricing is `$0.33/$0.71` (120B) and `$0.17/$0.36` (20B) rather than legacy `$0.15/$0.60` / `$0.075/$0.30`; published cached-read prices (`$0.17` / `$0.09`) round up by `$0.005` from exact 50% (`$0.165` / `$0.085`), and Batch + Cache stacking is explicitly `PROHIBITED`.
5. **Together AI `Qwen/Qwen4-Max`:** Announced in November 2026 changelog but absent from live Serverless Chat Models table; excluded rather than assumed active.
6. **Unpublished Fields Preserved as `null`:** `maxOutputTokens` is `null` for 9 models (Mistral + Together AI); `minCacheTokens` is `null` for `gemini-3.5-flash-lite`, Together AI cached models, and Groq `gpt-oss`; `ttlSeconds` is `null` for Google, Mistral, DeepSeek, and Together AI cached models.
