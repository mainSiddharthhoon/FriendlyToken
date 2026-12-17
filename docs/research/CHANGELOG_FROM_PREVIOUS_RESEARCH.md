## Deliverable F — CHANGELOG_FROM_PREVIOUS_RESEARCH.md

### Baseline Comparison Disclosure (`VERIFY` Flag)

The previous research reference URL (`https://sites.google.com/view/friendly-token-model-research/full-page-embed`) was inaccessible during this December 17, 2026 audit, and no prior research attachment accompanied the brief. Therefore, the exact 20-model baseline line-item diff carries status **`VERIFY`** pending export of that Google Sites dataset (at which point a deterministic key-diff against Deliverable B's 27 IDs can be executed). Below is the complete, officially verified generation-over-generation lifecycle audit (`KEEP`, `UPDATE`, `REPLACE`, `REMOVE`) across all predecessor API models and candidate research leads as of `2026-12-17`.

### Lifecycle Disposition of Predecessor and Candidate Models

| Provider | Previous / Predecessor Model ID | Status | Replacement / Action | Why the Change Matters |
|---|---|---|---|---|
| `openai` | `gpt-6.2-astra`, `gpt-6-astra` | `REPLACE` | `gpt-6.3-astra` | Released `2026-12-11` at identical `$8/$40` (`gpt-6.2-astra`) and 20% below `gpt-6-astra` (`$10/$50`), adding native audio, `video_read`, 24h persistent reasoning, and 25% faster serving. |
| `openai` | `gpt-6.1-sol`, `gpt-6-sol` | `REPLACE` | `gpt-6.2-sol` | Released `2026-11-17` at identical `$2/$10` (`$0.10` cached), lifting GDPval v2 by +5.3 pts and reaching Pareto optimality at `$1.01/task` on AA v5.0.2. |
| `openai` | `gpt-6.1-terra` | `KEEP` | `gpt-6.1-terra` | Current GA visual/computer-use mid-tier (`$1/$5`, `2026-10-26`); no 6.2 Terra exists. |
| `openai` | `gpt-6-luna` | `KEEP` | `gpt-6-luna` | Current GA volume tier (`$0.10/$0.50`, `2026-09-22`); OpenAI's official replacement for retired GPT-5/4o/4.1 mini/nano. |
| `openai` | `gpt-5.6-*`, `gpt-5.5`, `gpt-5.4*`, `gpt-5*`, `gpt-4.1*`, `gpt-4o*`, `o3*`, `o4-mini` | `REMOVE` | GPT-6 family | `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `o3`, and `o3-pro` **shut down `2026-12-11`**; `gpt-4o*` and `gpt-4.1*` shut down **`2027-01-14`**; GPT-5.6 costs 2x GPT-6 for lower quality. |
| `anthropic` | `claude-fable-5-2` | `KEEP` | `claude-fable-5-2` | Latest GA frontier flagship (`2026-11-09`, `$8/$40`, `0.025x` cache hit). |
| `anthropic` | `claude-fable-5-1`, `claude-fable-5` | `REPLACE` | `claude-fable-5-2` | Superseded at 20% lower base price (`$8/$40` vs. `$10/$50`) and higher benchmark scores. |
| `anthropic` | `claude-opus-5-5` | `KEEP` | `claude-opus-5-5` | Current GA workhorse flagship (`2026-09-22`, `$4/$20`, `0.05x` cache hit, `512`-tok floor). |
| `anthropic` | `claude-opus-5`, `claude-opus-4-*` | `REMOVE` | `claude-opus-5-5` | Legacy/deprecated; higher prices (`$5/$25` to `$15/$75`), `0.1x` cache hits, smaller 200K context on ≤4.5; Opus 4.8 Fast mode removed `2026-11-30`. |
| `anthropic` | `claude-sonnet-5-5` | `KEEP` | `claude-sonnet-5-5` | Current GA mid-tier (`2026-09-28`, `$2/$10`, halved cache read `$0.10`, `512`-tok floor). |
| `anthropic` | `claude-sonnet-5`, `claude-sonnet-4-*` | `REMOVE` | `claude-sonnet-5-5` | Legacy/deprecated (Sonnet 4.5 retired `2026-11-30`); Sonnet 5 charges 2x cache read (`$0.20`). |
| `anthropic` | `claude-haiku-5-5` | `KEEP` | `claude-haiku-5-5` | Current GA small tier (`2026-10-07`, `$0.10/$0.50` ≤100K); requires 100K 5x-cliff rule. |
| `anthropic` | `claude-haiku-4-5`, `claude-3-5-haiku-*` | `REMOVE` | `claude-haiku-5-5` | 10x pricier (`$1/$5`) with 5x smaller context (200K) and lower capabilities. |
| `google` | `gemini-4-argon` | `REMOVE` | `gemini-4-carbon` or `gemini-4-neon` | Deprecated `2026-12-01`; **retired & auto-routed to `gemini-4-carbon` on `2026-12-15`**; blocked for new projects. |
| `google` | `gemini-4-carbon` | `UPDATE` | `gemini-4-carbon` | Introductory `$2/$10` expired `2026-11-30`; **updated to `$4/$20`** (effective `2026-12-01`) plus scheduled `2027-01-12` `1.25x` cache-write rule. |
| `google` | `gemini-4-neon`, `gemini-4-hydrogen` | `KEEP` | `gemini-4-neon`, `gemini-4-hydrogen` | Active GA Gemini 4 models (`$3/$15` and `$1.50/$7.50`); added scheduled `2027-01-12` `1.25x` cache-write rule. |
| `google` | `gemini-3.8-flash` | `UPDATE` | `gemini-3.8-flash` | Active at `$0.75/$3.75` through `2026-12-31`, **scheduled to double to `$1.50/$7.50` on `2027-01-01`** (prefer `gemini-4-hydrogen` after Jan 1). |
| `google` | `gemini-3.5-flash-lite` | `KEEP` | `gemini-3.5-flash-lite` | Google's official low-cost GA model (`$0.30/$2.50`); replacement for deprecated `gemini-2.5-flash`. |
| `google` | `gemini-3.7/3.5-flash`, `gemini-3.1-pro-preview`, `gemini-3.1-flash-lite`, `gemini-2.5-*` | `REMOVE` | Gemini 4 / `3.8-flash` / `3.5-flash-lite` | `3.7-flash`, `3.5-flash`, `2.5-pro`, `2.5-flash` deprecated/auto-routed; `3.1-flash-lite` shuts down `2027-05-07`; `2.5-flash-lite` restricted to legacy users; `3.1-pro-preview` carries >200K 2x cliff. |
| `mistral` | `mistral-large-4-0` | `UPDATE` | `mistral-large-4-0` | Graduated from Preview (`$1.36/$4.18` list) to GA (`$0.70/$2.10`, `$0.07` cached) with open weights on `2026-10-29`. |
| `mistral` | `mistral-large-2512`, `mistral-medium-3-5`, `codestral-2508`, `mistral-small-2506`, `devstral-*`, `pixtral-*` | `REMOVE` | `mistral-large-4-0` / `mistral-small-2603` | Officially deprecated (`codestral-2508` retires `2026-12-31`; Large 3 & Medium 3.5 retire `2027-04-30`). |
| `mistral` | `mistral-small-2603`, `ministral-8b-2512`, `ministral-3b-2512` | `UPDATE` | Same IDs | Active GA, but **prompt caching updated to `false`** because official Mistral pricing displays `—` instead of third-party assumed 10% rates. |
| `deepseek` | `deepseek-flash` | `UPDATE` | `deepseek-flash` (`V4.1-Flash-1214`) | Silently upgraded `2026-12-14` to `DeepSeek-V4.1-Flash-1214` (AA Index rose from 32 on 1017 to **41** on 1214 at unchanged `$0.30/$1.20` Peak, `$0.15/$0.60` Off-Peak). |
| `deepseek` | `deepseek-v4-pro` | `KEEP` | `deepseek-v4-pro` (`V4-Pro-0813`) | DeepSeek reversed its Sept 14 phase-out and continues serving `deepseek-v4-pro` (`$1.32/$3.96` Peak / `$0.66/$1.98` Off-Peak). |
| `deepseek` | `deepseek-chat`, `deepseek-reasoner`, `deepseek-v4-flash`, `deepseek-v4-flash-vision-exp` | `REMOVE` | `deepseek-flash` | Discontinued (`2026-07-24` and `2026-09-10`); legacy V4-Flash aliases only temporarily redirect. |
| `together` | `openai/gpt-oss-120b`, `deepseek-ai/DeepSeek-V4-Pro-0813`, `Qwen/Qwen3.8-2.4T-A95B`, `MiniMaxAI/MiniMax-M3`, `Llama-3.3-70B` | `REMOVE` | `moonshotai/Kimi-K3.1-Pro`, `deepseek-ai/DeepSeek-V4.1-Flash-1214`, `zai-org/GLM-5.3-Flash` | Officially removed from Together AI serverless inference in Nov–Dec 2026. |
| `groq` | `llama-3.3-70b-versatile`, `llama-3.1-8b-instant`, `qwen/qwen3.6-27b`, `qwen/qwen3-32b`, `groq/compound*` | `REMOVE` | `openai/gpt-oss-120b`, `openai/gpt-oss-20b`, `qwen/qwen3.8-27b` | Llama models gated to Enterprise-only (`2026-08-16`); `qwen3.6-27b` & `compound*` decommissioned in Sept 2026. |
| `groq` | `openai/gpt-oss-120b`, `openai/gpt-oss-20b` | `UPDATE` | Same IDs | **Major price hike verified**: 120B rose from `$0.15/$0.60` to **`$0.33/$0.71`** (`$0.17` cached); 20B rose from `$0.075/$0.30` to **`$0.17/$0.36`** (`$0.09` cached); Batch+Cache stacking explicitly `PROHIBITED`. |

### Newly Discovered Models Added to FriendlyToken Registry

1. **`gpt-6.3-astra` (`openai`, `2026-12-11`):** Replaces 6.2 Astra at identical `$8/$40` rates with native audio, `video_read`, 24h persistent reasoning, #1 Arena Text (1,549), and 4.3x lower AA cost/task than Claude Fable 5.2.
2. **`gpt-6.2-sol` (`openai`, `2026-11-17`):** Pareto-optimal mid-tier workhorse (AA Index v5.0.2 score 57 at `$1.01/task`), delivering ~10x lower task cost than Claude Sonnet 5.5 at identical `$2/$10` rates.
3. **`claude-fable-5-2` (`anthropic`, `2026-11-09`):** #1 overall on AA Intelligence Index v5.0.2 (65) and Arena Agent Index (1,431), with a `0.025x` cache-hit multiplier (`$0.20`) and `512`-token cache floor.
4. **`gemini-4-neon` (`google`, `2026-11-18`) and `gemini-4-hydrogen` (`google`, `2026-11-12`):** Flat-priced 1M-context multimodal models leading Zapier AutomationBench 1.5 (`71%` and `44%` `pass^5`) while eliminating OpenAI's 272K cliff.
5. **`zai-glm-5-4` (`mistral`, `2026-12-02`):** First GA pay-per-token API route for Z.ai's Loop Transformer flagship (1M context, vision, `$1.40/$4.40`, EU sovereign hosting, 12% AA-Omniscience hallucination).
6. **`deepseek-ai/DeepSeek-V4.1-Flash-1214` (`together`, `2026-12-14`):** HIPAA-eligible, Western-hosted FP4 endpoint of DeepSeek's December 14 release at `$0.24/$0.96` (`$0.0048` cached)—undercutting DeepSeek's direct Peak rate (`$0.30/$1.20`) without PRC data-residency exposure.
7. **`moonshotai/Kimi-K3.1-Pro` (`together`, `2026-11-07`):** #1 overall on Terminal-Bench 4.0 (67.2%) and #2 independent on AA-LCR (86.3%) at `$2/$10` with 1M context and vision.
8. **`zai-org/GLM-5.3-Flash` (`together`) and `Qwen/Qwen3.5-9B` (`together`):** Verified active mid/small serverless open-weight entries covering the `$0.15–$0.17` input band.
9. **`qwen/qwen3.8-27b` (`groq`, Preview):** Groq's sole active non-OpenAI self-serve text model (`~450+ tok/s`, vision, IFBench 79.5%) replacing decommissioned `qwen3.6-27b`.

---
