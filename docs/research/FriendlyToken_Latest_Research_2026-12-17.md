# FriendlyToken — Complete Latest LLM Model and Pricing Research Audit

This audit delivers a verified model registry, traceable pricing catalogue, task-specific quality matrix, and routing specification for FriendlyToken's deterministic TypeScript Cost Optimisation Engine (COE Version 1.2), conducted on **December 17, 2026** (`2026-12-17`, Timezone: `Asia/Kolkata` / IST). Across **7 API providers** spanning all six required provider categories—OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and two hosted open-weight inference providers (Together AI and Groq)—the registry catalogues **27 distinct active text-generation API endpoints** verified directly against live official documentation and rate cards for exact API identifiers, token limits, standard pricing, prompt caching mechanics, Batch API terms, batch-plus-cache stacking eligibility, dynamic pricing cliffs, and task-specific benchmark quality.

Four structural shifts documented in Q4 2026 directly reshape FriendlyToken's cost-optimization logic. First, **list per-token prices no longer predict cost per completed task**: at identical `$2.00/$10.00` standard token rates, `gpt-6.2-sol` (max effort) completes Artificial Analysis Intelligence Index v5.0.2 tasks for `$1.01` per task versus `$10.02` for `claude-sonnet-5-5` (max effort), driven by reasoning-token verbosity and Anthropic's documented ~30% tokenizer expansion on Claude 4.7+ and 5.x models. Second, **retroactive prompt-length cliffs and imminent calendar transitions** create major invoice traps—most sharply `claude-haiku-5-5`'s **5x price jump** above 100,000 input tokens (`$0.10/$0.50` to `$0.50/$2.50` across the entire request), OpenAI GPT-6's **2x input / 1.5x output cliff** above 272,000 input tokens, Google's scheduled **2x doubling** of `gemini-3.8-flash` on January 1, 2027, and Google's scheduled **1.25x paid cache-write fee** on all Gemini 4 models starting January 12, 2027. Third, **hosted open-weight catalogues experienced rapid churn**: Together AI retired serverless `openai/gpt-oss-120b` and `DeepSeek-V4-Pro-0813` while onboarding `deepseek-ai/DeepSeek-V4.1-Flash-1214` and `moonshotai/Kimi-K3.1-Pro`, whereas Groq gated Llama 3.1/3.3 behind Enterprise contracts and more than doubled self-serve `gpt-oss` input rates to `$0.33/$0.71` (120B) and `$0.17/$0.36` (20B). Fourth, **two genuine provider tier gaps exist**—DeepSeek serves only two active first-party API models (`deepseek-v4-pro` and `deepseek-flash`), and Groq offers no self-serve pay-as-you-go flagship tier—both documented explicitly rather than padded with unsuitable or fabricated entries.

**Baseline Comparison Caveat:** The prior research comparison URL (`https://sites.google.com/view/friendly-token-model-research/full-page-embed`) could not be retrieved during this audit due to access restrictions, and no prior research file attachment was supplied. Accordingly, Deliverables B and C were constructed completely from scratch from live December 2026 official provider documentation, while Deliverable F executes a full generation-over-generation lifecycle classification (`KEEP` / `UPDATE` / `REPLACE` / `REMOVE` / `VERIFY`) across all predecessor API models and flags the direct diff against the inaccessible Google Sites baseline as `VERIFY` pending an exported baseline file.

---

## Deliverable A — Fresh Research Report

### 1. Audit Metadata and Provider Verification Log

Every provider catalogue, model card, caching specification, Batch API guide, and pricing schedule was independently verified on **December 17, 2026** (`Asia/Kolkata`, UTC+05:30). Where third-party pricing trackers or older articles conflict with live first-party rate cards, the official provider documentation governs and the discrepancy is explicitly documented in Section 10 and Deliverable D.

| Provider Category | Provider ID | Active Models Selected | Official Model Catalogue Checked | Official Pricing Source Checked | Checked Date (IST) | Documented Tier Gaps |
|---|---|---|---|---|---|---|
| OpenAI | `openai` | 4 (`flagship`: 1, `mid`: 2, `small`: 1) | `developers.openai.com/api/docs/models` | `developers.openai.com/api/docs/pricing` | `2026-12-17` | None (all 3 tiers covered) |
| Anthropic | `anthropic` | 4 (`flagship`: 2, `mid`: 1, `small`: 1) | `platform.claude.com/docs/en/models/overview` | `platform.claude.com/docs/en/about-claude/pricing` | `2026-12-17` | None (all 3 tiers covered) |
| Google Gemini | `google` | 5 (`flagship`: 2, `mid`: 2, `small`: 1) | `aistudio.google.com/docs/models` | `aistudio.google.com/docs/pricing` | `2026-12-17` | None (all 3 tiers covered) |
| Mistral | `mistral` | 5 (`flagship`: 2, `mid`: 1, `small`: 2) | `docs.mistral.ai/models` | `docs.mistral.ai/inference/pricing` | `2026-12-17` | None (4 native + 1 hosted Z.ai flagship) |
| DeepSeek | `deepseek` | 2 (`flagship`: 1, `mid`: 0, `small`: 1) | `api-docs.deepseek.com/quick_start/pricing/` | `api-docs.deepseek.com/quick_start/pricing/` | `2026-12-17` | **Mid-tier gap**: only 2 active API endpoints exist after V3/R1/V4-Flash retirements |
| Hosted Open-Weight (#1) | `together` | 4 (`flagship`: 1, `mid`: 2, `small`: 1) | `docs.together.ai/docs/serverless/models` | `docs.together.ai/docs/serverless/models` | `2026-12-17` | None (all 3 tiers covered across Moonshot, DeepSeek, Z.ai, Qwen) |
| Hosted Open-Weight (#2) | `groq` | 3 (`flagship`: 0, `mid`: 2, `small`: 1) | `console.groq.com/docs/models` | `console.groq.com/docs/models` | `2026-12-17` | **PAYG flagship gap**: Llama 3.3/3.1, Muse Spark Open, and MiniMax M2.7 are Enterprise-only |

### 2. Fresh Model Discovery and H2 2026 Catalogue Evolution

Reviewing official provider model catalogues and release changelogs through December 17, 2026 reveals major generational replacements across every required ecosystem.

**OpenAI (`openai`):** OpenAI shut down `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `o3`, and `o3-pro` on December 11, 2026, and formally deprecated `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, and `gpt-4.1-mini` for shutdown on January 14, 2027. Its active production lineup comprises four GPT-6 generation text models, all sharing a `1,050,000`-token context window (`922,000` max input, `128,000` max output): `gpt-6.3-astra` (released December 11, 2026 at GPT-6.2 Astra's `$8/$40` rate, adding native audio input, the `video_read` tool, 24-hour persistent reasoning, and 25% faster serving), `gpt-6.2-sol` (released November 17, 2026 at `$2/$10`, replacing `gpt-6.1-sol`), `gpt-6.1-terra` (released October 26, 2026 at `$1/$5`, halving `gpt-5.6-terra`'s price), and `gpt-6-luna` (released September 22, 2026 at `$0.10/$0.50`, OpenAI's official migration target for retired mini/nano models).

**Anthropic (`anthropic`):** Anthropic moved Claude 4.x and Claude 5.0 models into legacy or deprecated tiers and consolidated around four GA 1M-context, 128K-output models featuring adaptive thinking and a lowered `512`-token minimum cacheable prefix. The lineup includes `claude-fable-5-2` (released November 9, 2026 at `$8/$40`, cutting Fable 5.1's `$10/$50` rate by 20% with a `0.025x` cache-read multiplier), `claude-opus-5-5` (released September 22, 2026 at `$4/$20`, down from Opus 5's `$5/$25` with a `0.05x` cache-read multiplier), `claude-sonnet-5-5` (released September 28, 2026 at `$2/$10`, halving Sonnet 5's cache-read rate to `$0.10`), and `claude-haiku-5-5` (released October 7, 2026 at `$0.10/$0.50` up to 100K prompt tokens—a 90% input reduction versus Haiku 4.5's `$1/$5`, offset by a 5x surcharge above 100K). `claude-mythos-5-2` shares identical specifications and pricing with Fable 5.2 but is gated to verified security-program organizations and therefore excluded from FriendlyToken's general-purpose registry.

**Google Gemini (`google`):** Google transitioned its flagship and daily-driver naming to element labels under the Gemini 4 family, all supporting a unified `1,048,576`-token context window, `65,536` default synchronous output tokens (up to `1,048,576` with background long decode), native text, image, audio, video, and document inputs, and implicit-only caching at a 95% read discount. Notably, `gemini-4-argon` (launched October 13, 2026) was deprecated December 1 and retired/auto-routed to `gemini-4-carbon` on **December 15, 2026**, while `gemini-4-carbon`'s introductory `$2/$10` rate ended November 30 and moved to `$4/$20` on December 1. Google's five active catalogued models are `gemini-4-carbon` (`$4/$20`), `gemini-4-neon` (released November 18 at flat `$3/$15`), `gemini-4-hydrogen` (released November 12 at flat `$1.50/$7.50`, including a Free tier), `gemini-3.8-flash` (released September 2 at `$0.75/$3.75` promotional pricing through December 31, scheduled to double to `$1.50/$7.50` on January 1, 2027), and `gemini-3.5-flash-lite` (released July 2026 at `$0.30/$2.50`, Google's official low-cost recommendation now that `gemini-2.5-flash-lite` is restricted to legacy active users and `gemini-2.5-flash` auto-routes to `gemini-3.5-flash-lite`).

**Mistral (`mistral`):** Mistral deprecated `mistral-large-2512` (Large 3) and `mistral-medium-3-5` on October 31, 2026 (retirement April 30, 2027) and deprecated `codestral-2508` on November 30, 2026 (retirement December 31, 2026). Its active flagship is `mistral-large-4-0` (1.05T total / 52B active MoE, 1M context; API public preview October 6, open weights and GA `$0.70/$2.10` pricing released October 29, 2026, roughly halving the `$1.36/$4.18` preview list rate, with `$0.07` cached input). Mistral Cloud also hosts third-party models on sovereign EU infrastructure, launching Z.ai's Loop Transformer flagship **`zai-glm-5-4`** on Day Zero (December 2, 2026) at `$1.40/$4.40` (`$0.14` cached input, 1M context, image input)—a critical API entry because Z.ai has not opened a general direct Model API for GLM-5.4. Mistral's mid-tier and small native lineup comprises `mistral-small-2603` (Mistral Small 4, Apache 2.0 hybrid instruct/reasoning MoE, `$0.15/$0.60`, 256K context) and the vision-capable Ministral 3 family (`ministral-8b-2512` at `$0.15/$0.15` and `ministral-3b-2512` at `$0.10/$0.10`).

**DeepSeek (`deepseek`):** DeepSeek discontinued legacy `deepseek-chat` and `deepseek-reasoner` on July 24, 2026 and retired `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp` on September 10, 2026 (temporarily redirecting them to `deepseek-flash`). Only two active first-party API models remain: `deepseek-v4-pro` (version `DeepSeek-V4-Pro-0813`, 1.6T total / 49B active MoE, 1M context, 384K max output, text-only, Peak `$1.32/$3.96`, Off-Peak `$0.66/$1.98`) and `deepseek-flash` (silently upgraded on **December 14, 2026** to `DeepSeek-V4.1-Flash-1214`, a 552B MoE Causal Encoder-Decoder activating 8B input / 16B output parameters with native vision, 1M context, 384K max output, Peak `$0.30/$1.20`, Off-Peak `$0.15/$0.60`, and a 98% cache-hit discount down to `$0.003` off-peak). Strikingly, `deepseek-flash` (`V4.1-Flash-1214`) now outperforms `deepseek-v4-pro` on independent Artificial Analysis Intelligence Index v5.0.2 benchmarks (41 vs. 23) at roughly one-quarter the input rate, less than one-third the output rate, and half the measured cost per task (`$0.86` vs. `$1.77`). Because DeepSeek's direct API enforces peak/off-peak schedules and stores data in the PRC, Western-hosted open-weight endpoints remain essential for compliance-sensitive workloads.

### 3. Hosted Open-Weight Provider Comparison: Together AI vs. Groq

Evaluating Together AI and Groq side by side clarifies why FriendlyToken benefits from retaining both providers while explicitly separating model creator from API host. Together AI serves as the primary breadth-and-frontier open-weight host across all three tiers, whereas Groq operates as a specialized ultra-low-latency LPU provider limited to mid and small self-serve models.

| Dimension | Together AI (`together`) | Groq (`groq`) | Engineering Verdict for FriendlyToken |
|---|---|---|---|
| **Active PAYG Text Catalogue** | Broad: 21 serverless chat models spanning Moonshot, DeepSeek, Z.ai, Meta, MiniMax, Qwen, NVIDIA, Tencent, and StepFun | Narrow: Only 3 general PAYG text models (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`, Preview `qwen/qwen3.8-27b`) plus safety classifiers | Together AI covers flagship, mid, and small open-weight tiers; Groq has a documented PAYG flagship gap. |
| **Recent Deprecations & Gating** | Removed `openai/gpt-oss-120b`, `DeepSeek-V4-Pro-0813`, `Qwen3.8-2.4T-A95B`, `MiniMax-M3`, and `Llama-3.3-70B` from serverless | Moved `llama-3.3-70b-versatile` and `llama-3.1-8b-instant` to Enterprise-only (Aug 16, 2026); retired `qwen3.6-27b`, `qwen3-32b`, `kimi-k2`, and `compound` | Both providers rotate serverless models aggressively; FriendlyToken must pin provider-scoped IDs and track deprecation notices. |
| **Pricing Competitiveness** | Competitive: `DeepSeek-V4.1-Flash-1214` at `$0.24/$0.96` undercuts DeepSeek direct Peak (`$0.30/$1.20`); `GLM-5.3-Flash` at `$0.15/$0.50`; `Kimi-K3.1-Pro` at `$2.00/$10.00` | Raised `gpt-oss` PAYG rates to `$0.33/$0.71` (120B) and `$0.17/$0.36` (20B); `qwen/qwen3.8-27b` at `$0.80/$4.00` is 2–5x costlier than GPU hosts | Together AI leads on dollar-per-intelligence; Groq's price premium pays off specifically when sub-second LPU decode speed is mandatory. |
| **Throughput & Latency** | GPU-based (H100/B200, NVFP4/FP8); ~33–233 tok/s depending on model size | Custom LPU SRAM hardware: `~1,000 tok/s` (`gpt-oss-20b`), `~500 tok/s` (`gpt-oss-120b`), `~450+ tok/s` (`qwen3.8-27b`) | Groq excels for real-time interactive UX and low-latency routing loops (3–11x faster output decode than proprietary mid/small tiers). |
| **Prompt Caching** | Automatic fleet-shared cache on models listing cached rates (up to 98% off DeepSeek V4.1 Flash, 90% Kimi K3.1 Pro, 80% GLM-5.3 Flash); unsupported on `Qwen3.5-9B` | Automatic 50% discount (`7200s` idle TTL) strictly on `gpt-oss-120b`, `gpt-oss-20b`, and `gpt-oss-safeguard-20b`; unsupported on `qwen3.8-27b` | Together AI provides far deeper cache-read savings (80–98% vs. Groq's 50%). |
| **Batch API & Stacking** | Supported on most serverless chat models (24h max window) at **0% discount** (real-time rates; 50% off only for Whisper/Parakeet audio). Stacking: `UNVERIFIED` | Supported on `gpt-oss-120b/20b` at **50% off** (24h–7d window); unsupported on `qwen3.8-27b`. Stacking: **EXPLICITLY PROHIBITED** | Groq delivers genuine 50% async batch savings on `gpt-oss`; Together AI text Batch provides rate-limit isolation without a price cut. |
| **Compliance & Onboarding** | US-only endpoint (`us-api.together.ai`) at `1.25x` on select models; HIPAA-eligible serverless on DeepSeek V4.1 Flash 1017/1214; `$15` min credit entry (no free tier) | Free dev tier (tightened Dec 14, 2026 to 8K TPM / 100 RPD on `gpt-oss`); progressive PAYG invoicing; Enterprise LPU racks | Together AI supports HIPAA/US-pinned open-weight production; Groq offers lower-friction developer prototyping. |

### 4. Complete Model Specifications (27 Active Text-Generation Models)

All API model identifiers below are copied verbatim from official provider documentation checked on `2026-12-17`. Unpublished output limits remain `null` in Deliverable B (displayed as `Not published` below) rather than inferred.

| Provider ID | Exact API Model ID | Display Name | Model Creator | Provider Tier | Availability | Release / Update Date | Context Window | Max Output Tokens | Input Modalities | Output Modalities | Retirement Date |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `openai` | `gpt-6.3-astra` | GPT-6.3 Astra | OpenAI | `flagship` | `GA` | `2026-12-11` | 1,050,000 | 128,000 | text, image, audio | text | Not announced |
| `openai` | `gpt-6.2-sol` | GPT-6.2 Sol | OpenAI | `mid` | `GA` | `2026-11-17` | 1,050,000 | 128,000 | text, image | text | Not announced |
| `openai` | `gpt-6.1-terra` | GPT-6.1 Terra | OpenAI | `mid` | `GA` | `2026-10-26` | 1,050,000 | 128,000 | text, image | text | Not announced |
| `openai` | `gpt-6-luna` | GPT-6 Luna | OpenAI | `small` | `GA` | `2026-09-22` | 1,050,000 | 128,000 | text, image | text | Not announced |
| `anthropic` | `claude-fable-5-2` | Claude Fable 5.2 | Anthropic | `flagship` | `GA` | `2026-11-09` | 1,000,000 | 128,000 | text, image | text | ≥ `2027-11-09` |
| `anthropic` | `claude-opus-5-5` | Claude Opus 5.5 | Anthropic | `flagship` | `GA` | `2026-09-22` | 1,000,000 | 128,000* | text, image | text | ≥ `2027-09-22` |
| `anthropic` | `claude-sonnet-5-5` | Claude Sonnet 5.5 | Anthropic | `mid` | `GA` | `2026-09-28` | 1,000,000 | 128,000* | text, image | text | ≥ `2027-09-28` |
| `anthropic` | `claude-haiku-5-5` | Claude Haiku 5.5 | Anthropic | `small` | `GA` | `2026-10-07` | 1,000,000 | 128,000* | text, image | text | ≥ `2027-10-07` |
| `google` | `gemini-4-carbon` | Gemini 4 Carbon | Google DeepMind | `flagship` | `GA` | `2026-11-18`† | 1,048,576 | 65,536‡ | text, image, audio, video, docs | text | Not announced |
| `google` | `gemini-4-neon` | Gemini 4 Neon | Google DeepMind | `flagship` | `GA` | `2026-11-18` | 1,048,576 | 65,536‡ | text, image, audio, video, docs | text | Not announced |
| `google` | `gemini-4-hydrogen` | Gemini 4 Hydrogen | Google DeepMind | `mid` | `GA` | `2026-11-12` | 1,048,576 | 65,536‡ | text, image, audio, video, docs | text | Not announced |
| `google` | `gemini-3.8-flash` | Gemini 3.8 Flash | Google DeepMind | `mid` | `GA` | `2026-09-02` | 1,048,576 | 65,536 | text, image, audio, video, pdf | text | Not announced |
| `google` | `gemini-3.5-flash-lite` | Gemini 3.5 Flash-Lite | Google DeepMind | `small` | `GA` | `2026-07` | 1,048,576 | 65,536 | text, image, audio, video, pdf | text | Not announced |
| `mistral` | `mistral-large-4-0` | Mistral Large 4 | Mistral AI | `flagship` | `GA` | `2026-10-29`§ | 1,000,000 | Not published | text, image | text | Not announced |
| `mistral` | `zai-glm-5-4` | GLM-5.4 (Mistral Cloud) | Z.ai | `flagship` | `GA` | `2026-12-02` | 1,000,000 | Not published¶ | text, image | text | Not announced |
| `mistral` | `mistral-small-2603` | Mistral Small 4 | Mistral AI | `mid` | `GA` | `2026-03-16` | 262,144 | Not published | text, image | text | Not announced |
| `mistral` | `ministral-8b-2512` | Ministral 3 (8B) | Mistral AI | `small` | `GA` | `2025-12-02` | 262,144 | Not published | text, image | text | Not announced |
| `mistral` | `ministral-3b-2512` | Ministral 3 (3B) | Mistral AI | `small` | `GA` | `2025-12-02` | 262,144 | Not published | text, image | text | Not announced |
| `deepseek` | `deepseek-v4-pro` | DeepSeek V4 Pro (0813) | DeepSeek | `flagship` | `GA` | `2026-08-13` | 1,000,000 | 384,000 | text | text | Not announced |
| `deepseek` | `deepseek-flash` | DeepSeek V4.1 Flash (1214) | DeepSeek | `small` | `GA` | `2026-12-14` | 1,000,000 | 384,000 | text, image | text | Not announced |
| `together` | `moonshotai/Kimi-K3.1-Pro` | Kimi K3.1 Pro (Together AI) | Moonshot AI | `flagship` | `GA` | `2026-11-07`# | 1,048,576 | Not published | text, image | text | Not announced |
| `together` | `deepseek-ai/DeepSeek-V4.1-Flash-1214` | DeepSeek V4.1 Flash 1214 (Together AI) | DeepSeek | `mid` | `GA` | `2026-12-14`# | 1,000,000 | Not published | text, image | text | Not announced |
| `together` | `zai-org/GLM-5.3-Flash` | GLM-5.3 Flash (Together AI) | Z.ai | `mid` | `GA` | `2026-08-26`# | 1,048,575 | Not published | text, image | text | Not announced |
| `together` | `Qwen/Qwen3.5-9B` | Qwen3.5 9B (Together AI) | Alibaba Cloud (Qwen) | `small` | `GA` | `2026-03-02`# | 262,144 | Not published | text, image | text | Not announced |
| `groq` | `qwen/qwen3.8-27b` | Qwen3.8 27B (Groq Preview) | Alibaba Cloud (Qwen) | `mid` | `preview` | `2026-08-14` | 131,072 | 16,384 | text, image | text | Not announced |
| `groq` | `openai/gpt-oss-120b` | GPT-OSS 120B (Groq) | OpenAI (Open-Weight) | `mid` | `GA` | `2025-08-05` | 131,072 | 65,536 | text | text | Not announced |
| `groq` | `openai/gpt-oss-20b` | GPT-OSS 20B (Groq) | OpenAI (Open-Weight) | `small` | `GA` | `2025-08-05` | 131,072 | 65,536 | text | text | Not announced |

*\*Anthropic Opus 5.5, Sonnet 5.5, and Haiku 5.5 support up to 300,000 output tokens on the Message Batches API via the `output-300k-2026-03-24` beta header. †Google's official AI Studio changelog dates `gemini-4-carbon` GA to November 18, 2026, whereas secondary launch reports cite November 10 following initial gated cyber-defender access. ‡Gemini 4 models support 65,536 synchronous output tokens by default and up to 1,048,576 tokens via background long decode sharing the unified 1M budget. §Mistral Large 4 shipped in API public preview on `2026-10-06` and dropped open weights plus GA `$0.70/$2.10` pricing on `2026-10-29`. ¶Creator Z.ai documents a 128,000-token output cap for GLM-5.4, though Mistral Cloud's official endpoint card does not publish a separate cap. #For Together AI entries, `moonshotai/Kimi-K3.1-Pro` reflects its Together serverless launch date (`2026-11-07`; Moonshot launched `2026-10-23`), while the remaining three reflect upstream model release dates verified live on Together serverless as of `2026-12-17`.*

### 5. Pricing, Caching, Batch, and Stacking Comparison

To measure how FriendlyToken's COE Version 1.2 transforms published list rates into realized monthly spend, all 27 active endpoints are modeled on a standardized short-context workload (prompts ≤100K tokens) of **10M input tokens**—composed of 8M cache-read hits (80%), 0.5M cache writes (5%), and 1.5M uncached fresh input (15%) wherever caching is supported—plus **2M output tokens**. Where Batch + Caching stacking is `VERIFIED`, the engine evaluates the combined rate; where `UNVERIFIED`, `PROHIBITED`, or `NOT_APPLICABLE`, it picks the strictly cheaper of Standard+Cache or Batch-Uncached without extrapolating stacked multipliers. Finally, the frozen COE v1.2 Meterline committed-capacity factor (`C_meterline = C_optimized * 0.80`) is applied to the best verified route.



Two structural mechanisms drive the wide cost dispersion across the catalogue. First, **output tokens dominate cached bills**: because prompt caching only discounts input prefixes (by 50%–98%), once a 5:1 input-to-output workload achieves an 80% cache hit rate on Standard tier, output tokens represent 65% to 88% of remaining spend—making the **50% Batch output discount** (and its verified stacking with prompt caching across OpenAI, Anthropic, and Google) the decisive cost lever. Consequently, `claude-fable-5-2` (`$49.30` optimized) edges below `gpt-6.3-astra` (`$50.10` optimized) on identical nominal short-context token counts purely via Fable 5.2's `0.025x` cache-read multiplier (`$0.10` vs. `$0.20` stacked read), before accounting for Anthropic's ~30% tokenizer expansion. Second, **batch policy heterogeneity invalidates uniform assumptions**: Together AI's serverless Batch API bills text models at a **0% discount** (providing rate-limit isolation without lowering unit cost), so automatic caching alone wins (`$25.60` vs. `$40.00` on `moonshotai/Kimi-K3.1-Pro`), whereas Groq **explicitly prohibits** stacking its 50% Batch discount with its 50% cache discount, making Batch Uncached (`$2.36` on `openai/gpt-oss-120b`) strictly cheaper than Standard 80% Cached (`$3.44`).

The complete verified pricing matrix (USD per 1M tokens, active as of `2026-12-17`) is summarized below:

| Provider | Model ID | Std In / Out | Cache Mode & Min Tok | Cache Read / Write (Default TTL) | Batch In / Out (% Off) | Stacking Status | Stacked Batch+Cache Read / Write |
|---|---|---|---|---|---|---|---|
| `openai` | `gpt-6.3-astra` | `$8.00` / `$40.00` | Auto (`1,024`) | `$0.40` / `$10.00` (`30m`) | `$4.00` / `$20.00` (50%) | `VERIFIED` | `$0.20` / `$5.00` |
| `openai` | `gpt-6.2-sol` | `$2.00` / `$10.00` | Auto (`1,024`) | `$0.10` / `$2.50` (`30m`) | `$1.00` / `$5.00` (50%) | `VERIFIED` | `$0.05` / `$1.25` |
| `openai` | `gpt-6.1-terra` | `$1.00` / `$5.00` | Auto (`1,024`) | `$0.05` / `$1.25` (`30m`) | `$0.50` / `$2.50` (50%) | `VERIFIED` | `$0.025` / `$0.625` |
| `openai` | `gpt-6-luna` | `$0.10` / `$0.50` | Auto (`1,024`) | `$0.01` / `$0.125` (`30m`) | `$0.05` / `$0.25` (50%) | `VERIFIED` | `$0.005` / `$0.0625` |
| `anthropic` | `claude-fable-5-2` | `$8.00` / `$40.00` | Explicit* (`512`) | `$0.20` / `$10.00` (`5m`) | `$4.00` / `$20.00` (50%) | `VERIFIED` | `$0.10` / `$5.00` |
| `anthropic` | `claude-opus-5-5` | `$4.00` / `$20.00` | Explicit* (`512`) | `$0.20` / `$5.00` (`5m`) | `$2.00` / `$10.00` (50%) | `VERIFIED` | `$0.10` / `$2.50` |
| `anthropic` | `claude-sonnet-5-5` | `$2.00` / `$10.00` | Explicit* (`512`) | `$0.10` / `$2.50` (`5m`) | `$1.00` / `$5.00` (50%) | `VERIFIED` | `$0.05` / `$1.25` |
| `anthropic` | `claude-haiku-5-5` | `$0.10` / `$0.50`† | Explicit* (`512`) | `$0.01` / `$0.125` (`5m`) | `$0.05` / `$0.25` (50%) | `VERIFIED` | `$0.005` / `$0.0625` |
| `google` | `gemini-4-carbon` | `$4.00` / `$20.00` | Auto (`4,096`) | `$0.20` / `$4.00`‡ (`best-effort`) | `$2.00` / `$10.00` (50%) | `VERIFIED` | `$0.10` / `$2.00` |
| `google` | `gemini-4-neon` | `$3.00` / `$15.00` | Auto (`4,096`) | `$0.15` / `$3.00`‡ (`best-effort`) | `$1.50` / `$7.50` (50%) | `VERIFIED` | `$0.075` / `$1.50` |
| `google` | `gemini-4-hydrogen` | `$1.50` / `$7.50` | Auto (`4,096`) | `$0.075` / `$1.50`‡ (`best-effort`) | `$0.75` / `$3.75` (50%) | `VERIFIED` | `$0.0375` / `$0.75` |
| `google` | `gemini-3.8-flash` | `$0.75` / `$3.75`§ | Auto/Exp (`4,096`) | `$0.075` / `$0.75` (`best-effort`) | `$0.375` / `$1.875` (50%) | `VERIFIED` | `$0.0375` / `$0.375` |
| `google` | `gemini-3.5-flash-lite` | `$0.30` / `$2.50` | Auto/Exp (`null`) | `$0.03` / `$0.30` (`best-effort`) | `$0.15` / `$1.25` (50%) | `VERIFIED` | `$0.015` / `$0.15` |
| `mistral` | `mistral-large-4-0` | `$0.70` / `$2.10` | Explicit (`64`) | `$0.07` / `$0.70` (`null`) | `$0.35` / `$1.05` (50%) | `UNVERIFIED` | `null` |
| `mistral` | `zai-glm-5-4` | `$1.40` / `$4.40` | Explicit (`64`) | `$0.14` / `$1.40` (`null`) | `$0.70` / `$2.20` (50%) | `UNVERIFIED` | `null` |
| `mistral` | `mistral-small-2603` | `$0.15` / `$0.60` | Not listed | `null` | `$0.075` / `$0.30` (50%) | `NOT_APPLICABLE` | `null` |
| `mistral` | `ministral-8b-2512` | `$0.15` / `$0.15` | Not listed | `null` | `$0.075` / `$0.075` (50%) | `NOT_APPLICABLE` | `null` |
| `mistral` | `ministral-3b-2512` | `$0.10` / `$0.10` | Not listed | `null` | `$0.05` / `$0.05` (50%) | `NOT_APPLICABLE` | `null` |
| `deepseek` | `deepseek-v4-pro` | `$1.32` / `$3.96`¶ | Auto (`64`) | `$0.044` / `$1.32`¶ (`null`) | Unsupported | `NOT_APPLICABLE` | `null` |
| `deepseek` | `deepseek-flash` | `$0.30` / `$1.20`¶ | Auto (`64`) | `$0.006` / `$0.30`¶ (`null`) | Unsupported | `NOT_APPLICABLE` | `null` |
| `together` | `moonshotai/Kimi-K3.1-Pro` | `$2.00` / `$10.00` | Auto (`null`) | `$0.20` / `$2.00` (`null`) | `$2.00` / `$10.00` (0%) | `UNVERIFIED` | `null` |
| `together` | `deepseek-ai/DeepSeek-V4.1-Flash-1214` | `$0.24` / `$0.96` | Auto (`null`) | `$0.0048` / `$0.24` (`null`) | `$0.24` / `$0.96` (0%) | `UNVERIFIED` | `null` |
| `together` | `zai-org/GLM-5.3-Flash` | `$0.15` / `$0.50` | Auto (`null`) | `$0.03` / `$0.15` (`null`) | `$0.15` / `$0.50` (0%) | `UNVERIFIED` | `null` |
| `together` | `Qwen/Qwen3.5-9B` | `$0.17` / `$0.25` | Unsupported | `null` | `$0.17` / `$0.25` (0%) | `NOT_APPLICABLE` | `null` |
| `groq` | `qwen/qwen3.8-27b` | `$0.80` / `$4.00` | Unsupported | `null` | Unsupported | `NOT_APPLICABLE` | `null` |
| `groq` | `openai/gpt-oss-120b` | `$0.33` / `$0.71` | Auto (`null`) | `$0.17` / `$0.33` (`2h`) | `$0.165` / `$0.355` (50%) | `PROHIBITED` | `null` |
| `groq` | `openai/gpt-oss-20b` | `$0.17` / `$0.36` | Auto (`null`) | `$0.09` / `$0.17` (`2h`) | `$0.085` / `$0.18` (50%) | `PROHIBITED` | `null` |

*\*Anthropic requires opting in via `cache_control` (either top-level automatic breakpoint advancement or block-level explicit breakpoints); 1-hour TTL writes cost `2.0x` base input. †`claude-haiku-5-5` applies a 5x surcharge above 100,000 prompt tokens. ‡Gemini 4 implicit cache writes transition from `1.0x` to `1.25x` base input on `2027-01-12` (Batch API exempt). §`gemini-3.8-flash` doubles on `2027-01-01` to `$1.50/$7.50` (`$0.15` cached; `$1.00/M/hr` explicit storage). ¶DeepSeek rates shown are Peak (`1.0x` conservative standard baseline); Off-Peak (`0.5x`) halves every rate outside Mon–Fri `01:00–04:00` and `06:00–10:00` UTC.*

### 6. Pricing Cliffs, Scheduled Transitions, and Dynamic Conditions

Flat rate tables misprice real-world workloads by 2x to 5x whenever requests cross retroactive prompt-length cliffs, cross scheduled calendar hikes, use regional residency endpoints, or trigger tokenizer inflation. Both OpenAI (>272K tokens on all GPT-6 models) and Anthropic (>100K tokens on `claude-haiku-5-5`) reprice the **entire request**—including cached input tokens and output tokens—the moment total input exceeds the threshold by a single token, causing cost curves to invert sharply against flat-priced 1M-context competitors.



Every verified active modifier and announced future pricing transition is codified in machine-readable JSON in Deliverable C (`conditionalPricingRules`) and summarized below:

| Rule Category | Provider & Models | Trigger / Applicability Rule | Active vs. Scheduled Status | Pricing Impact | Official Evidence |
|---|---|---|---|---|---|
| **Prompt-Length Cliff** | OpenAI: all 4 GPT-6 models | Total input tokens (including cached) `> 272,000` | **ACTIVE** (since launch; verified `2026-12-17`) | `2.0x` input, cache read & write; `1.5x` output across **entire request**; Batch applies 50% off Standard long rates | `developers.openai.com/api/docs/pricing` |
| **Prompt-Length Cliff** | Anthropic: `claude-haiku-5-5` only | Total input tokens (including cached) `> 100,000` | **ACTIVE** (since `2026-10-07`) | **5.0x** input (`$0.50`), output (`$2.50`), cache read (`$0.05`), 5m/1h writes (`$0.625/$1.00`) across **entire request**; stacks with Batch | `platform.claude.com/docs/en/about-claude/pricing` |
| **Scheduled Price Doubling** | Google: `gemini-3.8-flash` (also `3.6-flash`) | Calendar rollover UTC | **SCHEDULED**: `2027-01-01` (15 days away) | **2.0x** across all tiers: Standard `$0.75/$3.75` → `$1.50/$7.50`, Cached `$0.075` → `$0.15`, Explicit storage `$0.50/hr` → `$1.00/hr` | `aistudio.google.com/docs/models/gemini-3.8-flash` |
| **Scheduled Cache-Write Fee** | Google: `gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen` | Implicit cache write (≥4,096 tok) unless opted out via `cache_control={"mode":"off"}` | **SCHEDULED**: `2027-01-12` (26 days away) | Cache writes shift from `1.0x` to **`1.25x`** tier base input (`$5.00` Carbon, `$3.75` Neon, `$1.875` Hydrogen) with default 5m min TTL; **Batch API exempt** | `ai.google.dev/gemini-api/docs/caching` |
| **Explicit Cache Storage** | Google: `gemini-3.8-flash`, `gemini-3.5-flash-lite` | Opt-in explicit context caching (beta) | **ACTIVE** (verified `2026-12-17`) | Hourly storage charge: `$0.50/1M tok/hr` on `3.8-flash` through `2026-12-31` (`$1.00/hr` starting `2027-01-01`); `$1.00/1M tok/hr` on `3.5-flash-lite` | `aistudio.google.com/docs/models/gemini-3.5-flash-lite` |
| **Scheduled Speed-Tier Hike** | OpenAI: `gpt-6.2-sol` | `service_tier: "ultrafast"` | **SCHEDULED**: `2027-03-01` (PT) | Ultrafast doubles from `3.0x` Standard (`$6/$30`) through `2027-02-28` to **`6.0x`** Standard (`$12/$60`) | `developers.openai.com/api/docs/models/gpt-6.2-sol` |
| **Peak / Off-Peak Schedule** | DeepSeek: `deepseek-v4-pro`, `deepseek-flash` | Outside Mon–Fri `01:00–04:00` & `06:00–10:00` UTC (excl. Chinese public holidays) | **ACTIVE** (since `2026-08-16 16:00 UTC`) | **`0.5x`** (50% discount) on input, cached input, and output (133 of 168 hours = 79.2% of every non-holiday week) | `api-docs.deepseek.com/quick_start/pricing/` |
| **Tokenizer Inflation** | Anthropic: all Claude 4.7+ and 5.x models | Built-in tokenizer change vs. Claude 4.6 / Haiku 4.5 | **ACTIVE** (since `2026-04-13`) | **~1.30x** more text tokens (and ~2.5x visual tokens on 2000×1500 images) for identical input, raising equivalent cost by ~30% | `platform.claude.com/docs/en/about-claude/pricing` |
| **Regional Processing** | OpenAI GPT-6, Anthropic US, Google Cloud regional, Mistral EU/US, Together AI US-only | Regional/residency endpoint selection | **ACTIVE** | **`1.1x`** (+10%) on OpenAI (models ≥`2026-03-05`), Anthropic (`inference_geo:"us"`), Google Cloud regional (since `2026-07-01`), and Mistral (`api.eu`/`api.us`, no Batch); **`1.25x`** (+25%) on Together AI (`us-api.together.ai`) | Provider pricing docs |
| **Priority / Fast Tiers** | OpenAI Fast, Anthropic Fast (Fable 5.2, Opus 5.5), Google Priority, Mistral Priority | Low-latency / priority queue selection | **ACTIVE** | **`2.0x`** OpenAI Fast (renamed `2026-07-30`) & Anthropic Fast; **`1.8x`** Google Priority; **`1.75x`** Mistral Priority (after cache discount) | Provider pricing docs |
| **Background Windows (Beta)** | OpenAI: all 4 GPT-6 models | Responses API background mode (`2h` or `8h` window) | **ACTIVE_BETA** (verified `2026-12-17`) | **`0.7x`** (-30%) for 2h completion window; **`0.6x`** (-40%) for 8h completion window | `developers.openai.com/api/docs/pricing` |

### 7. Task-Specific Quality Benchmarks and the Cost-Per-Task Frontier

Mapping quality tiers blindly from provider catalogue tiers (`flagship`/`mid`/`small`) produces costly routing errors in late 2026. Independent evaluations from Artificial Analysis (Intelligence Index v5.0.2, AA-LCR v1.1, AA-Omniscience v1.1), Arena (Text, WebDev, and Agent leaderboards updated December 15, 2026), LiveBench 2.0, Zapier AutomationBench 1.5, Epoch AI, Vals AI, and Vectara HHEM-2.3 (updated November 30, 2026) establish three critical empirical patterns.



First, **provider flagship labels do not guarantee frontier task quality**. `mistral-large-4-0` (AA Intelligence Index v5.0.2 score 26, Arena Text 1,414) and `deepseek-v4-pro` (AA Index 23, Terminal-Bench 4.1 14.1%) are priced as provider flagships, yet both trail mid-tier proprietary workhorses (`gpt-6.2-sol`, `claude-sonnet-5-5`, `gemini-4-hydrogen`) and even `deepseek-flash` (`V4.1-Flash-1214`, AA Index 41) on general reasoning and agentic benchmarks. Conversely, `mistral-large-4-0` excels in specialized defensive cybersecurity (`CyberGym-E2E-AA` 79.0%), while `moonshotai/Kimi-K3.1-Pro` earns genuine `frontier` status on agentic coding (`Terminal-Bench 4.0` #1 overall at 67.2%, `Terminal-Bench 4.1` 68.2%) and long-context RAG (`AA-LCR` 86.3%, #2 independent) despite ranking `mid` on everyday chat (`Arena Text` 1,459).

Second, **summarisation faithfulness frequently inverts the flagship hierarchy**. On Vectara's HHEM-2.3 grounded summarisation leaderboard (November 30, 2026), concise or less-reasoning-heavy models outperform premium reasoning flagships: `deepseek-flash` (`DeepSeek-V4.1-Flash`) posts a **4.2%** hallucination rate (95.8% factual consistency) and `gpt-6-sol` scores **6.5%**, whereas `gpt-6-astra` records **8.7%**, `claude-opus-5-5` records **9.9%**, and `gemini-4-argon` records **12.1%**. At the low end, Mistral's ultra-compact edge models exhibit severe summarisation hallucinations (`ministral-8b-2512` at **21.7%** and `ministral-3b-2512` at **24.2%** with only a 74.3% answer rate), disqualifying them from FriendlyToken's summarisation routing.

Third, **repeated-run agentic reliability separates true frontier orchestrators from budget tiers**. On Zapier's AutomationBench 1.5 (`pass^5`, requiring 5/5 clean autonomous executions across 47 simulated SaaS apps), `gemini-4-neon` (XHigh) leads decisively at **71%**, followed by a four-way tie at **45%** (`gpt-6.3-astra`, `gemini-4-carbon`, `claude-fable-5-2`, and open-weight `Kimi K3.1 Pro`) and `gemini-4-hydrogen` at **44%**, while small models collapse to single digits (`claude-haiku-5-5` 6%, `gpt-6-luna` 5%).



### 8. Routing Recommendations for Small Models (`routingEligibleTaskTypes`)

FriendlyToken routes **only the easy-request share** of a workload to `providerTier: "small"` models; complex requests remain on higher-tier models. Every small model in the catalogue (8 total) was audited independently for task eligibility versus explicit exclusion:

| Small Model (`providerId`) | Allowed `routingEligibleTaskTypes` | Supporting Evidence for Allowed Tasks | Excluded Tasks & Evidence-Backed Reasons |
|---|---|---|---|
| `gpt-6-luna` (`openai`) | `chat`, `classification_extraction`, `summarisation`, `rag_qa` | Supports `reasoning.effort: "none"` (eliminating reasoning-token bills); AA-LCR **83.3%** (#15 independent); flat `$0.10/$0.50` pricing up to 272K tokens; matched Haiku 5.5 on structured invoice extraction in a DataCamp evaluation at roughly half the cost. | **`code_generation`**: AA Coding Agent Index 41 (Sept 2026 release benchmark; regressed 2 pts vs. GPT-5.6 Luna), Terminal-Bench 4.0 only 13%–16.4%. **`agentic`**: AutomationBench 1.5 `pass^5` **5%**, LiveBench 2.0 Agentic **24.7**. |
| `claude-haiku-5-5` (`anthropic`) | `chat`, `classification_extraction`, `summarisation`, `code_generation`, `rag_qa`, `agentic` *(hard ≤100K prompt guard required)* | Highest intelligence among small models (AA Index v5.0.2 **37** max / **25** medium); Epoch Capabilities Index **160.1** (#17 of 51); Terminal-Bench 4.0 **39.2%**; Arena WebDev **1,593**; AA-AnalystAgent **53.8%**; BenchOne 12-task business battery **92.4**. | **No task hard-excluded for *easy* ≤100K requests**, but **two mandatory guardrails apply**: prompts >100K trigger a 5x cost cliff (`$0.50/$2.50`), and multi-step autonomous agent loops must escalate (AutomationBench 1.5 `pass^5` is only **6%**). |
| `gemini-3.5-flash-lite` (`google`) | `chat`, `classification_extraction`, `summarisation` | Fastest decode among small proprietary models (**329 tok/s**, 1.5 min/AA task); Arena Text Expert **1,469**; strong conversational consistency (`Tau2 pass^4` **63.9%** in Sarvam's comparative eval); flat pricing across 1M context with native audio/video/PDF. | **`code_generation`**: AA Index v5.0.2 **12**, lacks independent SWE/Terminal-Bench pass rates. **`rag_qa`**: No independent AA-LCR or Vectara faithfulness score verified. **`agentic`**: Low AA Index (12), and a third-party review aggregator (`rfp.wiki`) flags agentic error-concealment risks. |
| `ministral-8b-2512` (`mistral`) | `chat`, `classification_extraction` | Fast 8B Apache 2.0 vision-capable model (`85 tok/s`, `$0.15/$0.15`, 256K context) suited for short classification, triage, and simple turn-based chat. | **`summarisation`** & **`rag_qa`**: **Disqualified** by Vectara HHEM-2.3 Hallucination Rate of **21.7%** (78.3% factual consistency). **`code_generation`** & **`agentic`**: AA-Briefcase Elo **88**; no verified coding pass rates. |
| `ministral-3b-2512` (`mistral`) | `classification_extraction` | Ultra-low-latency (`1.39s` TTFT) and lowest output rate in catalogue (`$0.10/$0.10`, `$0.05/$0.05` batch) suitable strictly for simple taxonomy/triage classification. | **`summarisation`** & **`rag_qa`**: **Disqualified**—worst of 109 models on Vectara HHEM-2.3 (**24.2%** hallucination rate, 74.3% answer rate). **`chat`**, **`code_generation`**, **`agentic`**: 3B capacity inadequate for multi-turn dialogue, coding, or tool use. |
| `deepseek-flash` (`deepseek`) | `chat`, `classification_extraction`, `summarisation`, `code_generation`, `rag_qa` *(subject to PRC data-residency policy)* | Strongest economy-tier breadth: AA Index v5.0.2 **41**, Vectara Hallucination Rate **4.2%** (elite grounded summarisation), Arena Text **1,463** / WebDev **1,657–1,710**, AA-LCR **82.7%–84.0%**, Command Code Terminal-Bench **53**. | **`agentic`**: AutomationBench 1.5 `pass^5` **14%**, AA-Omniscience hallucination rate surges to **96.5%** at max reasoning, and high output verbosity (208K tok/AA task) creates runaway latency unless capped. Enterprise ZDR workloads must use Together AI's `DeepSeek-V4.1-Flash-1214` instead of DeepSeek's PRC-hosted API. |
| `Qwen/Qwen3.5-9B` (`together`) | `chat`, `classification_extraction` | Strong instruction following (IFEval **0.92**, IFBench **64.5%**), MMLU-Pro **82.5%** (`[Vendor-reported]`), leading sub-15B multimodal score (`MMMU-Pro` **69.2%**), narrowest output spread (`$0.17/$0.25`). | **`summarisation`** & **`rag_qa`**: AA-Omniscience **82% hallucination**, AA-Briefcase Elo **353**. **`code_generation`**: Default thinking mode inflates decode latency (`79–92 tok/s`) without verified repo benchmarks. **`agentic`**: AutomationBench-AA **1%**. |
| `openai/gpt-oss-20b` (`groq`) | `chat`, `classification_extraction` | Ultra-fast LPU throughput (`~1,000 tok/s` Groq spec; `962 tok/s` AA measured), IFBench **65.1%**, MMLU **85.3%** (`[Vendor-reported]`)—effective for sub-second triage and routing. | **`summarisation`** & **`rag_qa`**: AA-Omniscience **94.1% hallucination** (#241 of 264), AA-Briefcase Elo **0**. **`code_generation`**: Low intelligence (score 9 on earlier AA revision), >3x output verbosity on hard LiveCodeBench. **`agentic`**: No parallel tool calls on Groq; AA-Briefcase Elo **0**. |

### 9. Meterline Committed-Capacity Pricing vs. Real-World Provider Terms

FriendlyToken's frozen COE Version 1.2 mandates a flat 20% committed-capacity assumption:

C_meterline = C_optimized * 0.80

This formula **remains unaltered** in COE Version 1.2. However, live procurement terms verified on December 17, 2026 confirm that **no major provider publishes a guaranteed flat 20% discount off optimized pay-as-you-go token rates**. Instead, commercial capacity reservations prioritize guaranteed throughput and uptime SLAs, with discounts privately negotiated on annual spend commits:

| Provider | Published Committed / Reserved Capacity Products | Published Commercial Terms (Verified `2026-12-17`) | Guarantees Flat 20% Off PAYG? |
|---|---|---|---|
| **OpenAI** | **Reserved Tier** (GPT-5.6 & GPT-6+); legacy Scale Tier (GPT-5.4 & earlier) | Pre-purchased dollar-per-minute (`$/min`) capacity per model covering Standard, Fast, regional, and long-context traffic (Batch and Flex excluded); overage bills at PAYG. Negotiated enterprise discounts apply upfront to the `$/min` purchase (OpenAI's official FAQ illustrates a 5% contract discount); Reserved traffic receives peak-load priority. | **No** — discounts are negotiated privately; unused `$/min` capacity does not roll over. |
| **Anthropic** | **Claude Consumption Units (CCU)** on AWS/GCP/Azure Marketplaces; Enterprise contracts; Priority Tier discontinued | CCUs convert USD list rates at `$0.01/CCU`, with negotiated enterprise discounts applied at token-to-CCU conversion. First-party **Priority Tier commitments are no longer sold**. Amazon Bedrock separately offers 1-month+ Reserved TPM tiers (min 100K input / 10K output TPM). | **No** — requires private enterprise or cloud-marketplace commit negotiation. |
| **Google Gemini** | **Provisioned Throughput (GSUs)** & Google Cloud Enterprise Commits / CUDs (Vertex AI / Agent Platform) | Generative AI Scale Units (GSUs) reserve throughput on global endpoints at published list rates of **~$1,200/GSU/week**, **$2,400/GSU/month** (1-month/3-month), or **$2,000/GSU/month** (1-year commit). Eligible Vertex spend draws down broader Google Cloud commits; private SKU discounts are negotiated per contract. | **No** — 1-year GSU saves ~17% vs. 1-month GSU, not 20% vs. PAYG; idle GSUs erode unit economics. |
| **Mistral** | **Enterprise APIs**, **Committed Usage**, **Dedicated Capacity**, and **Priority Tier** | Custom enterprise contracts provide committed usage, dedicated EU/US deployments, and custom Priority Tier quotas (`1.75x` list after cache discounts for priority SLA). No public committed-discount rate card is published. | **No** — custom sales quotes only. |
| **DeepSeek** | None publicly documented for first-party API | Prepaid pay-as-you-go token balance only; no published reserved capacity, SLA tier, or committed-spend discount on `api-docs.deepseek.com`. Off-peak scheduling (-50%) serves as DeepSeek's demand-shaping lever. | **No** — no committed-capacity product documented. |
| **Together AI** | **Provisioned Throughput (PTUs)**, **Dedicated Model Inference (DMI)**, and **Reserved GPU Clusters** | PTUs reserve model-family TPM capacity with a **99% monthly reliability SLA** at published rates around `$0.05/PTU-minute` (covering Kimi K3/K3.1 Pro, DeepSeek V4.1 Flash 1017, MiniMax M3.1 Flash, etc.). Dedicated endpoints bill per GPU-hour (`$5.49/hr` H100, `$9.29/hr` B200 on-demand; reserved DMI via sales); Reserved H100 GPU clusters drop from `$3.99/hr` on-demand to `$3.45/hr` (31–90 days, ~13.5% off). | **No** — break-even vs. serverless occurs only at very high steady volume (~660M–15B tokens/month depending on model). |
| **Groq** | **Enterprise Committed-Spend Contracts** & **Performance Tier** (256-LPU racks) | Enterprise contracts unlock gated models (Llama 3.3 70B, Llama 3.1 8B, Muse Spark Open, MiniMax M2.7), custom TPM/RPM limits, and `service_tier: "performance"` dedicated LPU racks (256 LPUs/rack). No public percentage discount schedule is published. | **No** — custom enterprise quotes only. |

**Product Labeling Recommendation:** FriendlyToken's UI and export reports should explicitly label `C_meterline` as *"Modeled Committed-Capacity Estimate (Flat 20% Assumption — COE v1.2)"* so enterprise buyers do not mistake the model assumption for a guaranteed vendor rate-card discount.

### 10. Official Source Discrepancies and Missing/Unverified Fields

Primary-source verification identified six material discrepancies and unpublished-field gaps that are handled conservatively across Deliverables B and C:

1. **Mistral Small 4 & Ministral 3 Prompt Caching Discrepancy:** Mistral's general prompt-caching guide states that cached tokens cost 10% of standard input "for most models" and instructs developers to check the pricing page for per-model cached rates. On Mistral's live pricing page (`docs.mistral.ai/inference/pricing`), `mistral-large-4-0` (`$0.07`) and `zai-glm-5-4` (`$0.14`) display cached rates, whereas `mistral-small-2603` and all `ministral-3` entries display a dash (`—`). Although third-party trackers extrapolate a 10% cached price for Small 4 and Ministral 3, FriendlyToken sets `supportsCaching: false` for those three models until Mistral publishes official cached rates.
2. **Google Gemini Batch + Context Caching Documentation Conflict:** Google's general Batch API overview (`ai.google.dev/gemini-api/docs/batch-api`) states that batch cache hits bill at standard context caching rates rather than the batch discount. However, Google's Context Caching guide (`ai.google.dev/gemini-api/docs/caching`) and live pricing tables (`aistudio.google.com/docs/pricing`, `gemini-3.8-flash`, `gemini-3.5-flash-lite`) establish that standard-rate billing applies only to older models (Gemini 3.1 Pro Preview, 2.5 Pro/Flash), while **Gemini 4, Gemini 3.8 Flash, Gemini 3.6 Flash, and Gemini 3.5 Flash-Lite apply the full 50% Batch discount on top of cached read rates** (e.g., `$0.10` Batch cached vs. `$0.20` Standard cached on Carbon). Deliverable C follows the model-specific live pricing tables (`VERIFIED`).
3. **Groq `gpt-oss` Legacy Rates vs. Live December 2026 Pricing:** Numerous September–November 2026 third-party guides and Groq's 2025 changelog entries still quote `$0.15/$0.60` for `openai/gpt-oss-120b` and `$0.075/$0.30` for `openai/gpt-oss-20b`. Groq's live official model directory (`console.groq.com/docs/models`) and individual model pages checked December 17, 2026 list **`$0.33/$0.71`** (cached `$0.17`) for 120B and **`$0.17/$0.36`** (cached `$0.09`) for 20B—more than double the older input prices. Note also that Groq's published `$0.17` / `$0.09` cached-read figures round up by `$0.005` from exact 50% (`$0.165` / `$0.085`).
4. **Together AI `Qwen/Qwen4-Max` Serverless Listing Gap:** Although Together AI's November 2026 changelog announced `Qwen/Qwen4-Max` at `$1.425/$4.275` (`$0.07125` cached), the live Serverless Chat Models table (`docs.together.ai/docs/serverless/models`) does not currently list `Qwen/Qwen4-Max`. It was therefore excluded rather than assumed active.
5. **Unpublished Maximum Output Limits (`maxOutputTokens: null`):** Neither Mistral's official model cards (`mistral-large-4-0`, `zai-glm-5-4`, `mistral-small-2603`, `ministral-8b-2512`, `ministral-3b-2512`) nor Together AI's serverless catalog table (`Kimi-K3.1-Pro`, `DeepSeek-V4.1-Flash-1214`, `GLM-5.3-Flash`, `Qwen3.5-9B`) publish explicit API maximum output ceilings. All nine remain `null` in Deliverable B.
6. **Unpublished Cache Minimums, TTLs, and Rule Start Dates (`null`):** Official documentation omits exact minimum cacheable token floors for `gemini-3.5-flash-lite`, Together AI serverless models, and per-model Groq `gpt-oss` endpoints (Groq cites a generic `128–1024` range), omits exact fixed TTLs for Google implicit caches ("best-effort up to 24h"), Mistral `prompt_cache_key`, DeepSeek disk cache ("hours to days"), and Together AI fleet cache, and omits official start dates for five active conditional pricing rules. All unknown values remain `null`.

### 11. Engineering Implications and Non-Breaking COE Version 1.2 Schema Extensions

Deliverables B and C maintain strict backward compatibility with FriendlyToken's frozen COE Version 1.2 `ModelDefinition` and `PricingRecord` TypeScript interfaces. To eliminate billing drift in COE Version 1.3+ without altering the frozen v1.2 calculation core, we recommend five additive, optional schema extensions:

1. **`batchCacheStackingStatus: "VERIFIED" | "PROHIBITED" | "UNVERIFIED" | "NOT_APPLICABLE"`** on `PricingRecord`: Prevents the engine and UI from conflating Groq's explicit prohibition with Mistral/Together's unverified status or DeepSeek's absent Batch API when `canStackBatchAndCache` is `false`.
2. **`conditionalPricingRules: ConditionalPricingRule[]`** (provided as a top-level sibling array in Deliverable C): Supplies deterministic, machine-readable rules for prompt-length cliffs, calendar rollovers, UTC schedules, regional multipliers, speed tiers, explicit cache storage, and tokenizer inflation. Engineering should ship an automated **date-activation check** for `2027-01-01` (`gemini-3.8-flash` 2x hike) and `2027-01-12` (Gemini 4 `1.25x` cache write), plus **pre-flight prompt-token guards** at `100,000` tokens (`claude-haiku-5-5`) and `272,000` tokens (OpenAI GPT-6).
3. **`tokenizerMultiplierVsBaseline?: number`** on `ModelDefinition`: Encoding Anthropic's documented ~1.30x token expansion on Claude 4.7+ and 5.x prevents the cost engine from underestimating Claude spend by ~23%–30% when comparing identical English or code payloads across OpenAI, Google, and Anthropic.
4. **`optionalCacheTtlTiers?: Array<{ ttlSeconds: number; writePricePer1M: number; batchWritePricePer1M: number | null }>`** on `PricingRecord.cache`: Captures OpenAI's 12-hour cache write (`2.5x`) and Anthropic's 1-hour cache write (`2.0x`), which outperform default 5–30 minute caches whenever inter-turn pauses exceed 5–30 minutes.
5. **`reasoningOutputMultiplierByEffort?: Partial<Record<"none" | "low" | "medium" | "high" | "xhigh" | "max", number>>`**: Because modern reasoning models bill internal thinking tokens at full output rates—and measured output tokens per task vary by >6x across labs (`claude-fable-5-2` vs. `gpt-6.3-astra`)—capturing empirical reasoning-token expansion per effort level is the single highest-impact accuracy upgrade for COE v1.3+.

---

## Deliverable B — Model Catalogue JSON

Valid JSON array containing all **27 active text-generation API model entries**, fully compliant with `ModelDefinition` plus all required Section 6 metadata fields. Unpublished `maxOutputTokens` remain `null`, tasks without adequate independent evidence are omitted (`undefined`) from `taskTiers`, and only `providerTier: "small"` models carry non-empty `routingEligibleTaskTypes`.

```json
[
  {
    "id": "gpt-6.3-astra",
    "providerId": "openai",
    "displayName": "GPT-6.3 Astra",
    "modelCreator": "OpenAI",
    "modelFamily": "GPT-6",
    "providerTier": "flagship",
    "availability": "GA",
    "releaseDate": "2026-12-11",
    "retirementDate": null,
    "taskTiers": {
      "chat": "frontier",
      "classification_extraction": "frontier",
      "summarisation": "frontier",
      "code_generation": "frontier",
      "rag_qa": "frontier",
      "agentic": "frontier"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1050000,
    "maxInputTokens": 922000,
    "maxOutputTokens": 128000,
    "inputModalities": ["text", "image", "audio"],
    "outputModalities": ["text"],
    "documentationUrl": "https://developers.openai.com/api/docs/models/gpt-6.3-astra",
    "apiDocumentationUrl": "https://developers.openai.com/api/docs/models",
    "pricingUrl": "https://developers.openai.com/api/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "gpt-6.2-sol",
    "providerId": "openai",
    "displayName": "GPT-6.2 Sol",
    "modelCreator": "OpenAI",
    "modelFamily": "GPT-6",
    "providerTier": "mid",
    "availability": "GA",
    "releaseDate": "2026-11-17",
    "retirementDate": null,
    "taskTiers": {
      "chat": "mid",
      "classification_extraction": "frontier",
      "summarisation": "mid",
      "code_generation": "frontier",
      "rag_qa": "mid",
      "agentic": "frontier"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1050000,
    "maxInputTokens": 922000,
    "maxOutputTokens": 128000,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol",
    "apiDocumentationUrl": "https://developers.openai.com/api/docs/models",
    "pricingUrl": "https://developers.openai.com/api/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "gpt-6.1-terra",
    "providerId": "openai",
    "displayName": "GPT-6.1 Terra",
    "modelCreator": "OpenAI",
    "modelFamily": "GPT-6",
    "providerTier": "mid",
    "availability": "GA",
    "releaseDate": "2026-10-26",
    "retirementDate": null,
    "taskTiers": {
      "chat": "mid",
      "classification_extraction": "frontier",
      "summarisation": "mid",
      "code_generation": "mid",
      "rag_qa": "mid",
      "agentic": "mid"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1050000,
    "maxInputTokens": 922000,
    "maxOutputTokens": 128000,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://developers.openai.com/api/docs/models/gpt-6.1-terra",
    "apiDocumentationUrl": "https://developers.openai.com/api/docs/models",
    "pricingUrl": "https://developers.openai.com/api/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "gpt-6-luna",
    "providerId": "openai",
    "displayName": "GPT-6 Luna",
    "modelCreator": "OpenAI",
    "modelFamily": "GPT-6",
    "providerTier": "small",
    "availability": "GA",
    "releaseDate": "2026-09-22",
    "retirementDate": null,
    "taskTiers": {
      "chat": "small",
      "classification_extraction": "mid",
      "summarisation": "small",
      "code_generation": "small",
      "rag_qa": "mid",
      "agentic": "small"
    },
    "routingEligibleTaskTypes": [
      "chat",
      "classification_extraction",
      "summarisation",
      "rag_qa"
    ],
    "contextWindow": 1050000,
    "maxInputTokens": 922000,
    "maxOutputTokens": 128000,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://developers.openai.com/api/docs/models/gpt-6-luna",
    "apiDocumentationUrl": "https://developers.openai.com/api/docs/models",
    "pricingUrl": "https://developers.openai.com/api/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "claude-fable-5-2",
    "providerId": "anthropic",
    "displayName": "Claude Fable 5.2",
    "modelCreator": "Anthropic",
    "modelFamily": "Claude 5 (Fable)",
    "providerTier": "flagship",
    "availability": "GA",
    "releaseDate": "2026-11-09",
    "retirementDate": "Not sooner than 2027-11-09",
    "taskTiers": {
      "chat": "frontier",
      "classification_extraction": "frontier",
      "summarisation": "frontier",
      "code_generation": "frontier",
      "rag_qa": "frontier",
      "agentic": "frontier"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1000000,
    "maxInputTokens": null,
    "maxOutputTokens": 128000,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://platform.claude.com/docs/en/models/fable-5-2/overview",
    "apiDocumentationUrl": "https://platform.claude.com/docs/en/models/overview",
    "pricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "claude-opus-5-5",
    "providerId": "anthropic",
    "displayName": "Claude Opus 5.5",
    "modelCreator": "Anthropic",
    "modelFamily": "Claude 5.5",
    "providerTier": "flagship",
    "availability": "GA",
    "releaseDate": "2026-09-22",
    "retirementDate": "Not sooner than 2027-09-22",
    "taskTiers": {
      "chat": "frontier",
      "classification_extraction": "frontier",
      "summarisation": "mid",
      "code_generation": "frontier",
      "rag_qa": "frontier",
      "agentic": "frontier"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1000000,
    "maxInputTokens": null,
    "maxOutputTokens": 128000,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://platform.claude.com/docs/en/models/opus-5-5/overview",
    "apiDocumentationUrl": "https://platform.claude.com/docs/en/models/overview",
    "pricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "claude-sonnet-5-5",
    "providerId": "anthropic",
    "displayName": "Claude Sonnet 5.5",
    "modelCreator": "Anthropic",
    "modelFamily": "Claude 5.5",
    "providerTier": "mid",
    "availability": "GA",
    "releaseDate": "2026-09-28",
    "retirementDate": "Not sooner than 2027-09-28",
    "taskTiers": {
      "chat": "mid",
      "classification_extraction": "frontier",
      "summarisation": "mid",
      "code_generation": "frontier",
      "rag_qa": "mid",
      "agentic": "frontier"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1000000,
    "maxInputTokens": null,
    "maxOutputTokens": 128000,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://platform.claude.com/docs/en/models/sonnet-5-5/overview",
    "apiDocumentationUrl": "https://platform.claude.com/docs/en/models/overview",
    "pricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "claude-haiku-5-5",
    "providerId": "anthropic",
    "displayName": "Claude Haiku 5.5",
    "modelCreator": "Anthropic",
    "modelFamily": "Claude 5.5",
    "providerTier": "small",
    "availability": "GA",
    "releaseDate": "2026-10-07",
    "retirementDate": "Not sooner than 2027-10-07",
    "taskTiers": {
      "chat": "small",
      "classification_extraction": "mid",
      "summarisation": "mid",
      "code_generation": "mid",
      "rag_qa": "small",
      "agentic": "mid"
    },
    "routingEligibleTaskTypes": [
      "chat",
      "classification_extraction",
      "summarisation",
      "code_generation",
      "rag_qa",
      "agentic"
    ],
    "contextWindow": 1000000,
    "maxInputTokens": null,
    "maxOutputTokens": 128000,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://platform.claude.com/docs/en/models/haiku-5-5/overview",
    "apiDocumentationUrl": "https://platform.claude.com/docs/en/models/overview",
    "pricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "gemini-4-carbon",
    "providerId": "google",
    "displayName": "Gemini 4 Carbon",
    "modelCreator": "Google DeepMind",
    "modelFamily": "Gemini 4",
    "providerTier": "flagship",
    "availability": "GA",
    "releaseDate": "2026-11-18",
    "retirementDate": null,
    "taskTiers": {
      "chat": "frontier",
      "classification_extraction": "frontier",
      "summarisation": "frontier",
      "code_generation": "frontier",
      "rag_qa": "frontier",
      "agentic": "frontier"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1048576,
    "maxInputTokens": null,
    "maxOutputTokens": 65536,
    "inputModalities": ["text", "image", "audio", "video", "documents"],
    "outputModalities": ["text"],
    "documentationUrl": "https://aistudio.google.com/docs/models/gemini-4-carbon",
    "apiDocumentationUrl": "https://aistudio.google.com/docs/models",
    "pricingUrl": "https://aistudio.google.com/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "gemini-4-neon",
    "providerId": "google",
    "displayName": "Gemini 4 Neon",
    "modelCreator": "Google DeepMind",
    "modelFamily": "Gemini 4",
    "providerTier": "flagship",
    "availability": "GA",
    "releaseDate": "2026-11-18",
    "retirementDate": null,
    "taskTiers": {
      "chat": "frontier",
      "classification_extraction": "frontier",
      "summarisation": "frontier",
      "code_generation": "frontier",
      "rag_qa": "frontier",
      "agentic": "frontier"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1048576,
    "maxInputTokens": null,
    "maxOutputTokens": 65536,
    "inputModalities": ["text", "image", "audio", "video", "documents"],
    "outputModalities": ["text"],
    "documentationUrl": "https://aistudio.google.com/docs/models/gemini-4-neon",
    "apiDocumentationUrl": "https://aistudio.google.com/docs/models",
    "pricingUrl": "https://aistudio.google.com/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "gemini-4-hydrogen",
    "providerId": "google",
    "displayName": "Gemini 4 Hydrogen",
    "modelCreator": "Google DeepMind",
    "modelFamily": "Gemini 4",
    "providerTier": "mid",
    "availability": "GA",
    "releaseDate": "2026-11-12",
    "retirementDate": null,
    "taskTiers": {
      "chat": "frontier",
      "classification_extraction": "frontier",
      "summarisation": "mid",
      "code_generation": "mid",
      "rag_qa": "frontier",
      "agentic": "frontier"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1048576,
    "maxInputTokens": null,
    "maxOutputTokens": 65536,
    "inputModalities": ["text", "image", "audio", "video", "documents"],
    "outputModalities": ["text"],
    "documentationUrl": "https://aistudio.google.com/docs/models/gemini-4-hydrogen",
    "apiDocumentationUrl": "https://aistudio.google.com/docs/models",
    "pricingUrl": "https://aistudio.google.com/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "gemini-3.8-flash",
    "providerId": "google",
    "displayName": "Gemini 3.8 Flash",
    "modelCreator": "Google DeepMind",
    "modelFamily": "Gemini 3",
    "providerTier": "mid",
    "availability": "GA",
    "releaseDate": "2026-09-02",
    "retirementDate": null,
    "taskTiers": {
      "chat": "frontier",
      "classification_extraction": "mid",
      "summarisation": "mid",
      "code_generation": "mid",
      "rag_qa": "mid",
      "agentic": "mid"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1048576,
    "maxInputTokens": 1048576,
    "maxOutputTokens": 65536,
    "inputModalities": ["text", "image", "audio", "video", "pdf"],
    "outputModalities": ["text"],
    "documentationUrl": "https://aistudio.google.com/docs/models/gemini-3.8-flash",
    "apiDocumentationUrl": "https://aistudio.google.com/docs/models",
    "pricingUrl": "https://aistudio.google.com/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "gemini-3.5-flash-lite",
    "providerId": "google",
    "displayName": "Gemini 3.5 Flash-Lite",
    "modelCreator": "Google DeepMind",
    "modelFamily": "Gemini 3",
    "providerTier": "small",
    "availability": "GA",
    "releaseDate": "2026-07",
    "retirementDate": null,
    "taskTiers": {
      "chat": "small",
      "classification_extraction": "small",
      "code_generation": "small",
      "agentic": "small"
    },
    "routingEligibleTaskTypes": [
      "chat",
      "classification_extraction",
      "summarisation"
    ],
    "contextWindow": 1048576,
    "maxInputTokens": 1048576,
    "maxOutputTokens": 65536,
    "inputModalities": ["text", "image", "audio", "video", "pdf"],
    "outputModalities": ["text"],
    "documentationUrl": "https://aistudio.google.com/docs/models/gemini-3.5-flash-lite",
    "apiDocumentationUrl": "https://aistudio.google.com/docs/models",
    "pricingUrl": "https://aistudio.google.com/docs/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "mistral-large-4-0",
    "providerId": "mistral",
    "displayName": "Mistral Large 4",
    "modelCreator": "Mistral AI",
    "modelFamily": "Mistral Large 4",
    "providerTier": "flagship",
    "availability": "GA",
    "releaseDate": "2026-10-29",
    "retirementDate": null,
    "taskTiers": {
      "chat": "small",
      "classification_extraction": "mid",
      "code_generation": "mid",
      "rag_qa": "small",
      "agentic": "mid"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1000000,
    "maxInputTokens": null,
    "maxOutputTokens": null,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://docs.mistral.ai/models/mistral-large-4-0",
    "apiDocumentationUrl": "https://docs.mistral.ai/models",
    "pricingUrl": "https://docs.mistral.ai/inference/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "zai-glm-5-4",
    "providerId": "mistral",
    "displayName": "GLM-5.4 (Mistral Cloud)",
    "modelCreator": "Z.ai",
    "modelFamily": "GLM-5",
    "providerTier": "flagship",
    "availability": "GA",
    "releaseDate": "2026-12-02",
    "retirementDate": null,
    "taskTiers": {
      "code_generation": "mid",
      "rag_qa": "mid",
      "agentic": "mid"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1000000,
    "maxInputTokens": null,
    "maxOutputTokens": null,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://docs.mistral.ai/models/zai-glm-5-4",
    "apiDocumentationUrl": "https://docs.mistral.ai/models",
    "pricingUrl": "https://docs.mistral.ai/inference/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "mistral-small-2603",
    "providerId": "mistral",
    "displayName": "Mistral Small 4",
    "modelCreator": "Mistral AI",
    "modelFamily": "Mistral Small 4",
    "providerTier": "mid",
    "availability": "GA",
    "releaseDate": "2026-03-16",
    "retirementDate": null,
    "taskTiers": {
      "classification_extraction": "small",
      "summarisation": "mid",
      "code_generation": "small",
      "rag_qa": "small",
      "agentic": "small"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 262144,
    "maxInputTokens": null,
    "maxOutputTokens": null,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://docs.mistral.ai/models/mistral-small-4-0-26-03",
    "apiDocumentationUrl": "https://docs.mistral.ai/models",
    "pricingUrl": "https://docs.mistral.ai/inference/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "ministral-8b-2512",
    "providerId": "mistral",
    "displayName": "Ministral 3 (8B)",
    "modelCreator": "Mistral AI",
    "modelFamily": "Ministral 3",
    "providerTier": "small",
    "availability": "GA",
    "releaseDate": "2025-12-02",
    "retirementDate": null,
    "taskTiers": {
      "summarisation": "small",
      "agentic": "small"
    },
    "routingEligibleTaskTypes": [
      "chat",
      "classification_extraction"
    ],
    "contextWindow": 262144,
    "maxInputTokens": null,
    "maxOutputTokens": null,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://docs.mistral.ai/models/ministral-3-8b-25-12",
    "apiDocumentationUrl": "https://docs.mistral.ai/models",
    "pricingUrl": "https://docs.mistral.ai/inference/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "ministral-3b-2512",
    "providerId": "mistral",
    "displayName": "Ministral 3 (3B)",
    "modelCreator": "Mistral AI",
    "modelFamily": "Ministral 3",
    "providerTier": "small",
    "availability": "GA",
    "releaseDate": "2025-12-02",
    "retirementDate": null,
    "taskTiers": {
      "summarisation": "small"
    },
    "routingEligibleTaskTypes": [
      "classification_extraction"
    ],
    "contextWindow": 262144,
    "maxInputTokens": null,
    "maxOutputTokens": null,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://docs.mistral.ai/models/ministral-3-3b-25-12",
    "apiDocumentationUrl": "https://docs.mistral.ai/models",
    "pricingUrl": "https://docs.mistral.ai/inference/pricing",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "deepseek-v4-pro",
    "providerId": "deepseek",
    "displayName": "DeepSeek V4 Pro (0813)",
    "modelCreator": "DeepSeek",
    "modelFamily": "DeepSeek V4",
    "providerTier": "flagship",
    "availability": "GA",
    "releaseDate": "2026-08-13",
    "retirementDate": null,
    "taskTiers": {
      "classification_extraction": "mid",
      "summarisation": "mid",
      "code_generation": "mid",
      "rag_qa": "mid",
      "agentic": "mid"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1000000,
    "maxInputTokens": null,
    "maxOutputTokens": 384000,
    "inputModalities": ["text"],
    "outputModalities": ["text"],
    "documentationUrl": "https://api-docs.deepseek.com/quick_start/pricing/",
    "apiDocumentationUrl": "https://api-docs.deepseek.com/updates/",
    "pricingUrl": "https://api-docs.deepseek.com/quick_start/pricing/",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "deepseek-flash",
    "providerId": "deepseek",
    "displayName": "DeepSeek V4.1 Flash (1214)",
    "modelCreator": "DeepSeek",
    "modelFamily": "DeepSeek V4.1",
    "providerTier": "small",
    "availability": "GA",
    "releaseDate": "2026-12-14",
    "retirementDate": null,
    "taskTiers": {
      "chat": "mid",
      "classification_extraction": "mid",
      "summarisation": "frontier",
      "code_generation": "mid",
      "rag_qa": "mid",
      "agentic": "mid"
    },
    "routingEligibleTaskTypes": [
      "chat",
      "classification_extraction",
      "summarisation",
      "code_generation",
      "rag_qa"
    ],
    "contextWindow": 1000000,
    "maxInputTokens": null,
    "maxOutputTokens": 384000,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://api-docs.deepseek.com/quick_start/pricing/",
    "apiDocumentationUrl": "https://api-docs.deepseek.com/updates/",
    "pricingUrl": "https://api-docs.deepseek.com/quick_start/pricing/",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "moonshotai/Kimi-K3.1-Pro",
    "providerId": "together",
    "displayName": "Kimi K3.1 Pro (Together AI)",
    "modelCreator": "Moonshot AI",
    "modelFamily": "Kimi K3.1",
    "providerTier": "flagship",
    "availability": "GA",
    "releaseDate": "2026-11-07",
    "retirementDate": null,
    "taskTiers": {
      "chat": "mid",
      "classification_extraction": "mid",
      "code_generation": "frontier",
      "rag_qa": "frontier",
      "agentic": "frontier"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1048576,
    "maxInputTokens": null,
    "maxOutputTokens": null,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://docs.together.ai/docs/serverless/models",
    "apiDocumentationUrl": "https://docs.together.ai/docs/serverless/overview",
    "pricingUrl": "https://docs.together.ai/docs/serverless/models",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "providerId": "together",
    "displayName": "DeepSeek V4.1 Flash 1214 (Together AI)",
    "modelCreator": "DeepSeek",
    "modelFamily": "DeepSeek V4.1",
    "providerTier": "mid",
    "availability": "GA",
    "releaseDate": "2026-12-14",
    "retirementDate": null,
    "taskTiers": {
      "chat": "mid",
      "classification_extraction": "mid",
      "summarisation": "frontier",
      "code_generation": "mid",
      "rag_qa": "mid",
      "agentic": "mid"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1000000,
    "maxInputTokens": null,
    "maxOutputTokens": null,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://docs.together.ai/docs/serverless/models",
    "apiDocumentationUrl": "https://docs.together.ai/docs/serverless/overview",
    "pricingUrl": "https://docs.together.ai/docs/serverless/models",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "zai-org/GLM-5.3-Flash",
    "providerId": "together",
    "displayName": "GLM-5.3 Flash (Together AI)",
    "modelCreator": "Z.ai",
    "modelFamily": "GLM-5.3",
    "providerTier": "mid",
    "availability": "GA",
    "releaseDate": "2026-08-26",
    "retirementDate": null,
    "taskTiers": {
      "chat": "mid",
      "code_generation": "mid",
      "agentic": "small"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 1048575,
    "maxInputTokens": null,
    "maxOutputTokens": null,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://docs.together.ai/docs/serverless/models",
    "apiDocumentationUrl": "https://docs.together.ai/docs/serverless/overview",
    "pricingUrl": "https://docs.together.ai/docs/serverless/models",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "Qwen/Qwen3.5-9B",
    "providerId": "together",
    "displayName": "Qwen3.5 9B (Together AI)",
    "modelCreator": "Alibaba Cloud (Qwen)",
    "modelFamily": "Qwen3.5",
    "providerTier": "small",
    "availability": "GA",
    "releaseDate": "2026-03-02",
    "retirementDate": null,
    "taskTiers": {
      "classification_extraction": "small",
      "code_generation": "small",
      "rag_qa": "small",
      "agentic": "small"
    },
    "routingEligibleTaskTypes": [
      "chat",
      "classification_extraction"
    ],
    "contextWindow": 262144,
    "maxInputTokens": null,
    "maxOutputTokens": null,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://docs.together.ai/docs/serverless/models",
    "apiDocumentationUrl": "https://docs.together.ai/docs/serverless/overview",
    "pricingUrl": "https://docs.together.ai/docs/serverless/models",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "qwen/qwen3.8-27b",
    "providerId": "groq",
    "displayName": "Qwen3.8 27B (Groq Preview)",
    "modelCreator": "Alibaba Cloud (Qwen)",
    "modelFamily": "Qwen3.8",
    "providerTier": "mid",
    "availability": "preview",
    "releaseDate": "2026-08-14",
    "retirementDate": null,
    "taskTiers": {
      "classification_extraction": "mid",
      "code_generation": "mid",
      "agentic": "small"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 131072,
    "maxInputTokens": null,
    "maxOutputTokens": 16384,
    "inputModalities": ["text", "image"],
    "outputModalities": ["text"],
    "documentationUrl": "https://console.groq.com/docs/model/qwen/qwen3.8-27b",
    "apiDocumentationUrl": "https://console.groq.com/docs/models",
    "pricingUrl": "https://console.groq.com/docs/models",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "openai/gpt-oss-120b",
    "providerId": "groq",
    "displayName": "GPT-OSS 120B (Groq)",
    "modelCreator": "OpenAI (Open-Weight)",
    "modelFamily": "GPT-OSS",
    "providerTier": "mid",
    "availability": "GA",
    "releaseDate": "2025-08-05",
    "retirementDate": null,
    "taskTiers": {
      "classification_extraction": "mid",
      "code_generation": "small",
      "rag_qa": "small",
      "agentic": "small"
    },
    "routingEligibleTaskTypes": [],
    "contextWindow": 131072,
    "maxInputTokens": null,
    "maxOutputTokens": 65536,
    "inputModalities": ["text"],
    "outputModalities": ["text"],
    "documentationUrl": "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    "apiDocumentationUrl": "https://console.groq.com/docs/models",
    "pricingUrl": "https://console.groq.com/docs/models",
    "checkedAt": "2026-12-17"
  },
  {
    "id": "openai/gpt-oss-20b",
    "providerId": "groq",
    "displayName": "GPT-OSS 20B (Groq)",
    "modelCreator": "OpenAI (Open-Weight)",
    "modelFamily": "GPT-OSS",
    "providerTier": "small",
    "availability": "GA",
    "releaseDate": "2025-08-05",
    "retirementDate": null,
    "taskTiers": {
      "classification_extraction": "small",
      "code_generation": "small",
      "rag_qa": "small",
      "agentic": "small"
    },
    "routingEligibleTaskTypes": [
      "chat",
      "classification_extraction"
    ],
    "contextWindow": 131072,
    "maxInputTokens": null,
    "maxOutputTokens": 65536,
    "inputModalities": ["text"],
    "outputModalities": ["text"],
    "documentationUrl": "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    "apiDocumentationUrl": "https://console.groq.com/docs/models",
    "pricingUrl": "https://console.groq.com/docs/models",
    "checkedAt": "2026-12-17"
  }
]
```

---

## Deliverable C — Pricing Catalogue JSON

Valid JSON document providing 1-to-1 `PricingRecord` entries for all 27 models in Deliverable B (active rates as of `2026-12-17`), followed by **20 structured `conditionalPricingRules`** separating active cliffs/modifiers from announced future transitions. All monetary figures are in USD per 1,000,000 tokens; all unpublished minimums, TTLs, and rule effective start dates are strictly `null`.

```json
{
  "metadata": {
    "checkedAt": "2026-12-17",
    "timezone": "Asia/Kolkata",
    "currency": "USD",
    "unit": "per_1m_tokens",
    "coeVersionCompatibility": "1.2",
    "meterlineDiscountFactor": 0.80
  },
  "pricingRecords": [
    {
      "providerId": "openai",
      "modelId": "gpt-6.3-astra",
      "inputPricePer1M": 8.0,
      "outputPricePer1M": 40.0,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 1024,
        "readPricePer1M": 0.4,
        "writePricePer1M": 10.0,
        "ttlSeconds": 1800,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 4.0,
        "outputPricePer1M": 20.0
      },
      "batchCache": {
        "readPricePer1M": 0.2,
        "writePricePer1M": 5.0
      },
      "officialPricingUrl": "https://developers.openai.com/api/docs/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "openai",
      "modelId": "gpt-6.2-sol",
      "inputPricePer1M": 2.0,
      "outputPricePer1M": 10.0,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 1024,
        "readPricePer1M": 0.1,
        "writePricePer1M": 2.5,
        "ttlSeconds": 1800,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 1.0,
        "outputPricePer1M": 5.0
      },
      "batchCache": {
        "readPricePer1M": 0.05,
        "writePricePer1M": 1.25
      },
      "officialPricingUrl": "https://developers.openai.com/api/docs/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "openai",
      "modelId": "gpt-6.1-terra",
      "inputPricePer1M": 1.0,
      "outputPricePer1M": 5.0,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 1024,
        "readPricePer1M": 0.05,
        "writePricePer1M": 1.25,
        "ttlSeconds": 1800,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 0.5,
        "outputPricePer1M": 2.5
      },
      "batchCache": {
        "readPricePer1M": 0.025,
        "writePricePer1M": 0.625
      },
      "officialPricingUrl": "https://developers.openai.com/api/docs/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "openai",
      "modelId": "gpt-6-luna",
      "inputPricePer1M": 0.1,
      "outputPricePer1M": 0.5,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 1024,
        "readPricePer1M": 0.01,
        "writePricePer1M": 0.125,
        "ttlSeconds": 1800,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 0.05,
        "outputPricePer1M": 0.25
      },
      "batchCache": {
        "readPricePer1M": 0.005,
        "writePricePer1M": 0.0625
      },
      "officialPricingUrl": "https://developers.openai.com/api/docs/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "anthropic",
      "modelId": "claude-fable-5-2",
      "inputPricePer1M": 8.0,
      "outputPricePer1M": 40.0,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 512,
        "readPricePer1M": 0.2,
        "writePricePer1M": 10.0,
        "ttlSeconds": 300,
        "mode": "explicit"
      },
      "batch": {
        "inputPricePer1M": 4.0,
        "outputPricePer1M": 20.0
      },
      "batchCache": {
        "readPricePer1M": 0.1,
        "writePricePer1M": 5.0
      },
      "officialPricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "anthropic",
      "modelId": "claude-opus-5-5",
      "inputPricePer1M": 4.0,
      "outputPricePer1M": 20.0,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 512,
        "readPricePer1M": 0.2,
        "writePricePer1M": 5.0,
        "ttlSeconds": 300,
        "mode": "explicit"
      },
      "batch": {
        "inputPricePer1M": 2.0,
        "outputPricePer1M": 10.0
      },
      "batchCache": {
        "readPricePer1M": 0.1,
        "writePricePer1M": 2.5
      },
      "officialPricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "anthropic",
      "modelId": "claude-sonnet-5-5",
      "inputPricePer1M": 2.0,
      "outputPricePer1M": 10.0,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 512,
        "readPricePer1M": 0.1,
        "writePricePer1M": 2.5,
        "ttlSeconds": 300,
        "mode": "explicit"
      },
      "batch": {
        "inputPricePer1M": 1.0,
        "outputPricePer1M": 5.0
      },
      "batchCache": {
        "readPricePer1M": 0.05,
        "writePricePer1M": 1.25
      },
      "officialPricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "anthropic",
      "modelId": "claude-haiku-5-5",
      "inputPricePer1M": 0.1,
      "outputPricePer1M": 0.5,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 512,
        "readPricePer1M": 0.01,
        "writePricePer1M": 0.125,
        "ttlSeconds": 300,
        "mode": "explicit"
      },
      "batch": {
        "inputPricePer1M": 0.05,
        "outputPricePer1M": 0.25
      },
      "batchCache": {
        "readPricePer1M": 0.005,
        "writePricePer1M": 0.0625
      },
      "officialPricingUrl": "https://platform.claude.com/docs/en/about-claude/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "google",
      "modelId": "gemini-4-carbon",
      "inputPricePer1M": 4.0,
      "outputPricePer1M": 20.0,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 4096,
        "readPricePer1M": 0.2,
        "writePricePer1M": 4.0,
        "ttlSeconds": null,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 2.0,
        "outputPricePer1M": 10.0
      },
      "batchCache": {
        "readPricePer1M": 0.1,
        "writePricePer1M": 2.0
      },
      "officialPricingUrl": "https://aistudio.google.com/docs/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "google",
      "modelId": "gemini-4-neon",
      "inputPricePer1M": 3.0,
      "outputPricePer1M": 15.0,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 4096,
        "readPricePer1M": 0.15,
        "writePricePer1M": 3.0,
        "ttlSeconds": null,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 1.5,
        "outputPricePer1M": 7.5
      },
      "batchCache": {
        "readPricePer1M": 0.075,
        "writePricePer1M": 1.5
      },
      "officialPricingUrl": "https://aistudio.google.com/docs/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "google",
      "modelId": "gemini-4-hydrogen",
      "inputPricePer1M": 1.5,
      "outputPricePer1M": 7.5,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 4096,
        "readPricePer1M": 0.075,
        "writePricePer1M": 1.5,
        "ttlSeconds": null,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 0.75,
        "outputPricePer1M": 3.75
      },
      "batchCache": {
        "readPricePer1M": 0.0375,
        "writePricePer1M": 0.75
      },
      "officialPricingUrl": "https://aistudio.google.com/docs/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "google",
      "modelId": "gemini-3.8-flash",
      "inputPricePer1M": 0.75,
      "outputPricePer1M": 3.75,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 4096,
        "readPricePer1M": 0.075,
        "writePricePer1M": 0.75,
        "ttlSeconds": null,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 0.375,
        "outputPricePer1M": 1.875
      },
      "batchCache": {
        "readPricePer1M": 0.0375,
        "writePricePer1M": 0.375
      },
      "officialPricingUrl": "https://aistudio.google.com/docs/models/gemini-3.8-flash",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "google",
      "modelId": "gemini-3.5-flash-lite",
      "inputPricePer1M": 0.3,
      "outputPricePer1M": 2.5,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": true,
      "batchCacheStackingStatus": "VERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": null,
        "readPricePer1M": 0.03,
        "writePricePer1M": 0.3,
        "ttlSeconds": null,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 0.15,
        "outputPricePer1M": 1.25
      },
      "batchCache": {
        "readPricePer1M": 0.015,
        "writePricePer1M": 0.15
      },
      "officialPricingUrl": "https://aistudio.google.com/docs/models/gemini-3.5-flash-lite",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "mistral",
      "modelId": "mistral-large-4-0",
      "inputPricePer1M": 0.7,
      "outputPricePer1M": 2.1,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "UNVERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 64,
        "readPricePer1M": 0.07,
        "writePricePer1M": 0.7,
        "ttlSeconds": null,
        "mode": "explicit"
      },
      "batch": {
        "inputPricePer1M": 0.35,
        "outputPricePer1M": 1.05
      },
      "batchCache": null,
      "officialPricingUrl": "https://docs.mistral.ai/inference/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "mistral",
      "modelId": "zai-glm-5-4",
      "inputPricePer1M": 1.4,
      "outputPricePer1M": 4.4,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "UNVERIFIED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 64,
        "readPricePer1M": 0.14,
        "writePricePer1M": 1.4,
        "ttlSeconds": null,
        "mode": "explicit"
      },
      "batch": {
        "inputPricePer1M": 0.7,
        "outputPricePer1M": 2.2
      },
      "batchCache": null,
      "officialPricingUrl": "https://docs.mistral.ai/inference/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "mistral",
      "modelId": "mistral-small-2603",
      "inputPricePer1M": 0.15,
      "outputPricePer1M": 0.6,
      "supportsCaching": false,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "NOT_APPLICABLE",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": null,
      "cache": null,
      "batch": {
        "inputPricePer1M": 0.075,
        "outputPricePer1M": 0.3
      },
      "batchCache": null,
      "officialPricingUrl": "https://docs.mistral.ai/inference/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "mistral",
      "modelId": "ministral-8b-2512",
      "inputPricePer1M": 0.15,
      "outputPricePer1M": 0.15,
      "supportsCaching": false,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "NOT_APPLICABLE",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": null,
      "cache": null,
      "batch": {
        "inputPricePer1M": 0.075,
        "outputPricePer1M": 0.075
      },
      "batchCache": null,
      "officialPricingUrl": "https://docs.mistral.ai/inference/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "mistral",
      "modelId": "ministral-3b-2512",
      "inputPricePer1M": 0.1,
      "outputPricePer1M": 0.1,
      "supportsCaching": false,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "NOT_APPLICABLE",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": null,
      "cache": null,
      "batch": {
        "inputPricePer1M": 0.05,
        "outputPricePer1M": 0.05
      },
      "batchCache": null,
      "officialPricingUrl": "https://docs.mistral.ai/inference/pricing",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "deepseek",
      "modelId": "deepseek-v4-pro",
      "inputPricePer1M": 1.32,
      "outputPricePer1M": 3.96,
      "supportsCaching": true,
      "supportsBatch": false,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "NOT_APPLICABLE",
      "batchDiscountPercent": null,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 64,
        "readPricePer1M": 0.044,
        "writePricePer1M": 1.32,
        "ttlSeconds": null,
        "mode": "automatic"
      },
      "batch": null,
      "batchCache": null,
      "officialPricingUrl": "https://api-docs.deepseek.com/quick_start/pricing/",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "deepseek",
      "modelId": "deepseek-flash",
      "inputPricePer1M": 0.3,
      "outputPricePer1M": 1.2,
      "supportsCaching": true,
      "supportsBatch": false,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "NOT_APPLICABLE",
      "batchDiscountPercent": null,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": 64,
        "readPricePer1M": 0.006,
        "writePricePer1M": 0.3,
        "ttlSeconds": null,
        "mode": "automatic"
      },
      "batch": null,
      "batchCache": null,
      "officialPricingUrl": "https://api-docs.deepseek.com/quick_start/pricing/",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "together",
      "modelId": "moonshotai/Kimi-K3.1-Pro",
      "inputPricePer1M": 2.0,
      "outputPricePer1M": 10.0,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "UNVERIFIED",
      "batchDiscountPercent": 0,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": null,
        "readPricePer1M": 0.2,
        "writePricePer1M": 2.0,
        "ttlSeconds": null,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 2.0,
        "outputPricePer1M": 10.0
      },
      "batchCache": null,
      "officialPricingUrl": "https://docs.together.ai/docs/serverless/models",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "together",
      "modelId": "deepseek-ai/DeepSeek-V4.1-Flash-1214",
      "inputPricePer1M": 0.24,
      "outputPricePer1M": 0.96,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "UNVERIFIED",
      "batchDiscountPercent": 0,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": null,
        "readPricePer1M": 0.0048,
        "writePricePer1M": 0.24,
        "ttlSeconds": null,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 0.24,
        "outputPricePer1M": 0.96
      },
      "batchCache": null,
      "officialPricingUrl": "https://docs.together.ai/docs/serverless/models",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "together",
      "modelId": "zai-org/GLM-5.3-Flash",
      "inputPricePer1M": 0.15,
      "outputPricePer1M": 0.5,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "UNVERIFIED",
      "batchDiscountPercent": 0,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": null,
        "readPricePer1M": 0.03,
        "writePricePer1M": 0.15,
        "ttlSeconds": null,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 0.15,
        "outputPricePer1M": 0.5
      },
      "batchCache": null,
      "officialPricingUrl": "https://docs.together.ai/docs/serverless/models",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "together",
      "modelId": "Qwen/Qwen3.5-9B",
      "inputPricePer1M": 0.17,
      "outputPricePer1M": 0.25,
      "supportsCaching": false,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "NOT_APPLICABLE",
      "batchDiscountPercent": 0,
      "cacheStoragePricePer1MPerHour": null,
      "cache": null,
      "batch": {
        "inputPricePer1M": 0.17,
        "outputPricePer1M": 0.25
      },
      "batchCache": null,
      "officialPricingUrl": "https://docs.together.ai/docs/serverless/models",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "groq",
      "modelId": "qwen/qwen3.8-27b",
      "inputPricePer1M": 0.8,
      "outputPricePer1M": 4.0,
      "supportsCaching": false,
      "supportsBatch": false,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "NOT_APPLICABLE",
      "batchDiscountPercent": null,
      "cacheStoragePricePer1MPerHour": null,
      "cache": null,
      "batch": null,
      "batchCache": null,
      "officialPricingUrl": "https://console.groq.com/docs/models",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "groq",
      "modelId": "openai/gpt-oss-120b",
      "inputPricePer1M": 0.33,
      "outputPricePer1M": 0.71,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "PROHIBITED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": null,
        "readPricePer1M": 0.17,
        "writePricePer1M": 0.33,
        "ttlSeconds": 7200,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 0.165,
        "outputPricePer1M": 0.355
      },
      "batchCache": null,
      "officialPricingUrl": "https://console.groq.com/docs/model/openai/gpt-oss-120b",
      "checkedAt": "2026-12-17"
    },
    {
      "providerId": "groq",
      "modelId": "openai/gpt-oss-20b",
      "inputPricePer1M": 0.17,
      "outputPricePer1M": 0.36,
      "supportsCaching": true,
      "supportsBatch": true,
      "canStackBatchAndCache": false,
      "batchCacheStackingStatus": "PROHIBITED",
      "batchDiscountPercent": 50,
      "cacheStoragePricePer1MPerHour": 0.0,
      "cache": {
        "minCacheTokens": null,
        "readPricePer1M": 0.09,
        "writePricePer1M": 0.17,
        "ttlSeconds": 7200,
        "mode": "automatic"
      },
      "batch": {
        "inputPricePer1M": 0.085,
        "outputPricePer1M": 0.18
      },
      "batchCache": null,
      "officialPricingUrl": "https://console.groq.com/docs/model/openai/gpt-oss-20b",
      "checkedAt": "2026-12-17"
    }
  ],
  "conditionalPricingRules": [
    {
      "ruleId": "openai-gpt6-long-context-272k",
      "providerId": "openai",
      "modelIds": ["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-terra", "gpt-6-luna"],
      "conditionType": "prompt_length_cliff",
      "status": "ACTIVE",
      "thresholdTokens": 272000,
      "thresholdMetric": "total_input_tokens_including_cached",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2026-09-22",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "cacheWrite", "output"],
      "multipliers": {
        "input": 2.0,
        "cachedRead": 2.0,
        "cacheWrite": 2.0,
        "output": 1.5
      },
      "stacksWithBatch": true,
      "officialUrl": "https://developers.openai.com/api/docs/pricing"
    },
    {
      "ruleId": "openai-gpt6-cache-write-12h",
      "providerId": "openai",
      "modelIds": ["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-terra", "gpt-6-luna"],
      "conditionType": "cache_ttl_tier",
      "status": "ACTIVE",
      "thresholdTokens": 1024,
      "thresholdMetric": "prompt_cache_retention_12h_responses_api",
      "appliesToEntireRequest": false,
      "effectiveStartDate": "2026-09-22",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["cacheWrite"],
      "multipliers": {
        "cacheWrite": 2.5
      },
      "stacksWithBatch": true,
      "officialUrl": "https://developers.openai.com/api/docs/pricing"
    },
    {
      "ruleId": "openai-gpt6-regional-residency",
      "providerId": "openai",
      "modelIds": ["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-terra", "gpt-6-luna"],
      "conditionType": "regional_processing",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "data_residency_endpoint_enabled",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2026-03-05",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "cacheWrite", "output"],
      "multipliers": {
        "input": 1.1,
        "cachedRead": 1.1,
        "cacheWrite": 1.1,
        "output": 1.1
      },
      "stacksWithBatch": true,
      "officialUrl": "https://developers.openai.com/api/docs/pricing"
    },
    {
      "ruleId": "openai-gpt6-fast-mode",
      "providerId": "openai",
      "modelIds": ["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-terra", "gpt-6-luna"],
      "conditionType": "speed_tier",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "service_tier_fast",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2026-07-30",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "cacheWrite", "output"],
      "multipliers": {
        "input": 2.0,
        "cachedRead": 2.0,
        "cacheWrite": 2.0,
        "output": 2.0
      },
      "stacksWithBatch": false,
      "officialUrl": "https://developers.openai.com/api/docs/pricing"
    },
    {
      "ruleId": "openai-gpt62-sol-ultrafast-transition",
      "providerId": "openai",
      "modelIds": ["gpt-6.2-sol"],
      "conditionType": "scheduled_price_change",
      "status": "SCHEDULED_FUTURE",
      "thresholdTokens": null,
      "thresholdMetric": "service_tier_ultrafast",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2027-03-01",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "cacheWrite", "output"],
      "multipliers": {
        "input": 6.0,
        "cachedRead": 6.0,
        "cacheWrite": 6.0,
        "output": 6.0
      },
      "activePreTransitionMultipliers": {
        "input": 3.0,
        "cachedRead": 3.0,
        "cacheWrite": 3.0,
        "output": 3.0
      },
      "stacksWithBatch": false,
      "officialUrl": "https://developers.openai.com/api/docs/models/gpt-6.2-sol"
    },
    {
      "ruleId": "openai-gpt6-background-2h-8h",
      "providerId": "openai",
      "modelIds": ["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-terra", "gpt-6-luna"],
      "conditionType": "async_background_window",
      "status": "ACTIVE_BETA",
      "thresholdTokens": null,
      "thresholdMetric": "responses_api_background_2h_or_8h",
      "appliesToEntireRequest": true,
      "effectiveStartDate": null,
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "output"],
      "multipliers": {
        "window_2h": 0.7,
        "window_8h": 0.6
      },
      "stacksWithBatch": false,
      "officialUrl": "https://developers.openai.com/api/docs/pricing"
    },
    {
      "ruleId": "anthropic-haiku-5-5-100k-cliff",
      "providerId": "anthropic",
      "modelIds": ["claude-haiku-5-5"],
      "conditionType": "prompt_length_cliff",
      "status": "ACTIVE",
      "thresholdTokens": 100000,
      "thresholdMetric": "total_input_tokens_including_cached",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2026-10-07",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "cacheWrite5m", "cacheWrite1h", "output"],
      "multipliers": {
        "input": 5.0,
        "cachedRead": 5.0,
        "cacheWrite5m": 5.0,
        "cacheWrite1h": 5.0,
        "output": 5.0
      },
      "stacksWithBatch": true,
      "officialUrl": "https://platform.claude.com/docs/en/about-claude/pricing"
    },
    {
      "ruleId": "anthropic-claude-5-1h-cache-write",
      "providerId": "anthropic",
      "modelIds": ["claude-fable-5-2", "claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"],
      "conditionType": "cache_ttl_tier",
      "status": "ACTIVE",
      "thresholdTokens": 512,
      "thresholdMetric": "ephemeral_ttl_3600s",
      "appliesToEntireRequest": false,
      "effectiveStartDate": "2026-09-22",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["cacheWrite"],
      "multipliers": {
        "cacheWrite": 2.0
      },
      "stacksWithBatch": true,
      "officialUrl": "https://platform.claude.com/docs/en/about-claude/pricing"
    },
    {
      "ruleId": "anthropic-claude-5-us-residency",
      "providerId": "anthropic",
      "modelIds": ["claude-fable-5-2", "claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"],
      "conditionType": "regional_processing",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "inference_geo_us",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2026-02-11",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "cacheWrite", "output"],
      "multipliers": {
        "input": 1.1,
        "cachedRead": 1.1,
        "cacheWrite": 1.1,
        "output": 1.1
      },
      "stacksWithBatch": true,
      "officialUrl": "https://platform.claude.com/docs/en/about-claude/pricing"
    },
    {
      "ruleId": "anthropic-claude-5-fast-mode",
      "providerId": "anthropic",
      "modelIds": ["claude-fable-5-2", "claude-opus-5-5"],
      "conditionType": "speed_tier",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "fast_mode_enabled",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2026-09-22",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "cacheWrite", "output"],
      "multipliers": {
        "input": 2.0,
        "cachedRead": 2.0,
        "cacheWrite": 2.0,
        "output": 2.0
      },
      "stacksWithBatch": false,
      "officialUrl": "https://platform.claude.com/docs/en/about-claude/pricing"
    },
    {
      "ruleId": "anthropic-tokenizer-expansion-4-7-plus",
      "providerId": "anthropic",
      "modelIds": ["claude-fable-5-2", "claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"],
      "conditionType": "tokenizer_inflation",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "approximate_token_count_vs_pre_4_7",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2026-04-13",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "cacheWrite", "output"],
      "multipliers": {
        "tokenCountApprox": 1.3
      },
      "stacksWithBatch": true,
      "officialUrl": "https://platform.claude.com/docs/en/about-claude/pricing"
    },
    {
      "ruleId": "google-gemini-4-scheduled-cache-write-2027-01-12",
      "providerId": "google",
      "modelIds": ["gemini-4-carbon", "gemini-4-neon", "gemini-4-hydrogen"],
      "conditionType": "scheduled_cache_write_change",
      "status": "SCHEDULED_FUTURE",
      "thresholdTokens": 4096,
      "thresholdMetric": "implicit_cache_write_unless_opted_out",
      "appliesToEntireRequest": false,
      "effectiveStartDate": "2027-01-12",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["cacheWrite"],
      "multipliers": {
        "cacheWrite": 1.25
      },
      "stacksWithBatch": false,
      "officialUrl": "https://ai.google.dev/gemini-api/docs/caching"
    },
    {
      "ruleId": "google-gemini-3-8-flash-scheduled-doubling-2027-01-01",
      "providerId": "google",
      "modelIds": ["gemini-3.8-flash"],
      "conditionType": "scheduled_price_change",
      "status": "SCHEDULED_FUTURE",
      "thresholdTokens": null,
      "thresholdMetric": "calendar_date_utc",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2027-01-01",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "output", "cachedRead", "storagePerHour"],
      "multipliers": {
        "input": 2.0,
        "output": 2.0,
        "cachedRead": 2.0,
        "storagePerHour": 2.0
      },
      "stacksWithBatch": true,
      "officialUrl": "https://aistudio.google.com/docs/models/gemini-3.8-flash"
    },
    {
      "ruleId": "google-gemini-3-explicit-cache-storage",
      "providerId": "google",
      "modelIds": ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
      "conditionType": "explicit_cache_storage_fee",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "explicit_cached_content_resource_storage_usd_per_1m_per_hour",
      "appliesToEntireRequest": false,
      "effectiveStartDate": null,
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["cacheStoragePer1MPerHour"],
      "storageUsdPer1MPerHour": {
        "gemini-3.8-flash_through_2026_12_31": 0.5,
        "gemini-3.8-flash_from_2027_01_01": 1.0,
        "gemini-3.5-flash-lite": 1.0
      },
      "stacksWithBatch": true,
      "officialUrl": "https://aistudio.google.com/docs/models/gemini-3.5-flash-lite"
    },
    {
      "ruleId": "google-gemini-priority-tier",
      "providerId": "google",
      "modelIds": ["gemini-4-carbon", "gemini-4-neon", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
      "conditionType": "speed_tier",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "priority_inference_tier",
      "appliesToEntireRequest": true,
      "effectiveStartDate": null,
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "output", "cachedRead"],
      "multipliers": {
        "input": 1.8,
        "output": 1.8,
        "cachedRead": 1.8
      },
      "stacksWithBatch": false,
      "officialUrl": "https://aistudio.google.com/docs/pricing"
    },
    {
      "ruleId": "google-vertex-regional-endpoint-uplift",
      "providerId": "google",
      "modelIds": ["gemini-4-carbon", "gemini-4-neon", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"],
      "conditionType": "regional_processing",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "non_global_regional_endpoint_google_cloud",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2026-07-01",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "output", "cachedRead"],
      "multipliers": {
        "input": 1.1,
        "output": 1.1,
        "cachedRead": 1.1
      },
      "stacksWithBatch": true,
      "officialUrl": "https://cloud.google.com/model-garden/pricing"
    },
    {
      "ruleId": "mistral-regional-inference-1-1x",
      "providerId": "mistral",
      "modelIds": ["mistral-large-4-0", "zai-glm-5-4", "mistral-small-2603", "ministral-8b-2512", "ministral-3b-2512"],
      "conditionType": "regional_processing",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "regional_endpoint_eu_or_us",
      "appliesToEntireRequest": true,
      "effectiveStartDate": null,
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "cacheWrite", "output"],
      "multipliers": {
        "input": 1.1,
        "cachedRead": 1.1,
        "cacheWrite": 1.1,
        "output": 1.1
      },
      "stacksWithBatch": false,
      "officialUrl": "https://docs.mistral.ai/inference/regional-inference"
    },
    {
      "ruleId": "mistral-priority-tier-1-75x",
      "providerId": "mistral",
      "modelIds": ["mistral-large-4-0", "zai-glm-5-4", "mistral-small-2603", "ministral-8b-2512", "ministral-3b-2512"],
      "conditionType": "speed_tier",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "service_tier_priority_enterprise",
      "appliesToEntireRequest": true,
      "effectiveStartDate": null,
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "output"],
      "multipliers": {
        "input": 1.75,
        "cachedRead": 1.75,
        "output": 1.75
      },
      "stacksWithBatch": false,
      "officialUrl": "https://docs.mistral.ai/inference/priority-tier"
    },
    {
      "ruleId": "deepseek-off-peak-50-pct-discount",
      "providerId": "deepseek",
      "modelIds": ["deepseek-v4-pro", "deepseek-flash"],
      "conditionType": "time_of_day_schedule",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "outside_mon_fri_0100_0400_and_0600_1000_utc_plus_cn_holidays",
      "appliesToEntireRequest": true,
      "effectiveStartDate": "2026-08-16T16:00:00Z",
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "output"],
      "multipliers": {
        "input": 0.5,
        "cachedRead": 0.5,
        "output": 0.5
      },
      "stacksWithBatch": false,
      "officialUrl": "https://api-docs.deepseek.com/quick_start/pricing/"
    },
    {
      "ruleId": "together-us-only-geo-1-25x",
      "providerId": "together",
      "modelIds": ["moonshotai/Kimi-K3.1-Pro", "zai-org/GLM-5.3-Flash"],
      "conditionType": "regional_processing",
      "status": "ACTIVE",
      "thresholdTokens": null,
      "thresholdMetric": "us_api_together_ai_endpoint",
      "appliesToEntireRequest": true,
      "effectiveStartDate": null,
      "effectiveEndDate": null,
      "verifiedActiveAt": "2026-12-17",
      "affectedPriceFields": ["input", "cachedRead", "output"],
      "multipliers": {
        "input": 1.25,
        "cachedRead": 1.25,
        "output": 1.25
      },
      "stacksWithBatch": false,
      "officialUrl": "https://docs.together.ai/docs/serverless/overview"
    }
  ]
}
```

---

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

## Deliverable E — MODEL_TIERS.md

Quality tiers below evaluate each model independently per `TaskType` (`frontier` / `mid` / `small`) using primary independent leaderboards wherever available. Models lacking adequate benchmark evidence for a given task are left **`undefined`** rather than assigned by provider tier. Vendor-reported scores are explicitly marked `[Vendor-reported]`.

### 1. TaskType: `chat`

Primary independent benchmarks: **Arena Text Leaderboard** (blind human pairwise Elo, `arena.ai/leaderboard/chat/text`, updated `2026-12-15` / `2026-11-22`) and **compar:IA** (`2026-11-24`).

| Model ID | Assigned Tier | Primary Benchmark & Score | Direct Benchmark URL | Evidence Date | Eval Config | Confidence | Human Judgement Required? | Key Limitations |
|---|---|---|---|---|---|---|---|---|
| `gpt-6.3-astra` | `frontier` | Arena Text **#1 (1,549 Elo)** (+21 over #2) | `https://arena.ai/leaderboard/chat/text` | `2026-12-15` | Max effort | High | No | Max-effort TTFT slow for live chat; lower effort recommended interactively |
| `gemini-4-carbon` | `frontier` | Arena Text **#2 (1,528 Elo)** | `https://arena.ai/leaderboard/chat/text` | `2026-12-15` | High effort | High | No | High verbosity and deliberate TTFT (`67.5s` at high on AA) |
| `gemini-4-neon` | `frontier` | Arena Text **#5 (1,511 Elo)** (Nov 22: 1,512–1,523) | `https://arena.ai/leaderboard/chat/text` | `2026-12-15` | xHigh effort | High | No | Fast streaming (~105–119 tok/s), but verbose reasoning at xHigh |
| `claude-fable-5-2` | `frontier` | Arena Text **#6 (1,507 Elo)**; Work Index **#1 (1,422)** | `https://arena.ai/leaderboard/chat/text` | `2026-12-15` | Max effort | High | No | Always-on thinking inflates latency and cost on casual chat |
| `claude-opus-5-5` | `frontier` | Arena Text **#7 (1,504 Elo)**; compar:IA **#1** | `https://arena.ai/leaderboard/chat/text` | `2026-12-15` | High effort | High | No | Always-on thinking; expensive for trivial dialogue |
| `gemini-4-hydrogen` | `frontier` | Arena Text **1,502 Elo** (Multi-Turn 1,489) | `https://arena.ai/leaderboard/chat/text` | `2026-11-22` | High/xHigh | High | No | High default thinking level can introduce latency variance |
| `gemini-3.8-flash` | `frontier` | Arena Text **#14 (1,496 Elo)**; Arena Daily Driver | `https://arena.ai/leaderboard/chat/text` | `2026-12-15` | High effort | High | No | Price doubles `2027-01-01` to match newer `gemini-4-hydrogen` |
| `zai-org/GLM-5.3-Flash` | `mid` | Arena Text **#15 of 58 (1,472–1,476 Elo)** | `https://arena.ai/leaderboard/chat/text` | `2026-11-22` | Max effort | High | No | Slow TTFT (`104s` at max) unless effort lowered |
| `claude-sonnet-5-5` | `mid` | Arena Text **1,469–1,473 Elo** | `https://arena.ai/leaderboard/chat/text` | `2026-11-22` | High effort | High | No | Trails Opus 5.5 and Gemini 4 Hydrogen in blind chat preference |
| `deepseek-flash` & `together:DeepSeek-V4.1-Flash-1214` | `mid` | Arena Text **#20 of 58 (1,463 Elo)** | `https://arena.ai/leaderboard/chat/text` | `2026-11-22` | V4.1 Flash | High | No | Use non-thinking mode for low-latency conversational UX |
| `moonshotai/Kimi-K3.1-Pro` | `mid` | Arena Text **#21 of 58 (1,459 Elo)** | `https://arena.ai/leaderboard/chat/text` | `2026-11-22` | Max (always-on) | High | No | Always-on thinking and slow decode (`33 tok/s`) hurt interactive chat |
| `gpt-6.2-sol` | `mid` | Arena Text **1,414 Elo** | `https://arena.ai/leaderboard/chat/text` | `2026-11-22` | Standard | Medium | Yes | Trails GPT-6.1 Sol (1,446) on Arena style preference despite stronger task scores |
| `gpt-6.1-terra` | `mid` | Arena Agent Daily Driver; strong writing/low latency | `https://huggingface.co/spaces/lmarena-ai/arena-leaderboard` | `2026-12-15` | Medium/Max | Medium | Yes | Standalone Arena Text overall Elo not isolated in retrieved snapshots |
| `mistral-large-4-0` | `small` | Arena Text **#38 of 57 (1,414 Elo)** (Entertainment #162: 1,374) | `https://arena.ai/leaderboard/chat/text` | `2026-11-22` | GA default | High | No | Lags cheaper rivals significantly on everyday chat quality |
| `claude-haiku-5-5` | `small` | Arena Text **#44 of 58 (1,398 Elo)**; Fast (`161–242 tok/s`) | `https://arena.ai/leaderboard/chat/text` | `2026-11-22` | Default | High | No | Suited for fast, bounded conversational turns rather than deep chat |
| `gpt-6-luna` | `small` | Arena Text Style-Control Business **1,439**; AA Index v5.0.2 **28** | `https://artificialanalysis.ai/models/gpt-6-luna` | `2026-11-22` | High/Max | Medium | Yes | Overall Arena Text Elo not isolated; strong high-volume chat economics |
| `gemini-3.5-flash-lite` | `small` | Arena Text Expert **#101 of 377 (1,469)**; `329 tok/s`; Tau2 `63.9%` | `https://arena.ai/leaderboard/chat/text/expert/models/gemini-3.5-flash-lite-4n6d` | `2026-11-22` | Default | Medium | Yes | Ultra-fast lightweight dialogue; limited depth on complex open-ended chat |

*Models left **`undefined`** for `chat` (insufficient independent conversational benchmark evidence):* `zai-glm-5-4`, `mistral-small-2603`, `ministral-8b-2512`, `ministral-3b-2512`, `deepseek-v4-pro`, `Qwen/Qwen3.5-9B`, `qwen/qwen3.8-27b`, `openai/gpt-oss-120b`, `openai/gpt-oss-20b`.

### 2. TaskType: `classification_extraction`

Primary independent benchmarks: **IFBench** / **IFEval** (multi-constraint instruction following, `llmleaderboard.com/benchmarks/ifbench`, `benchlm.ai/benchmarks/ifbench`, `artificialanalysis.ai`), **LiveBench 2.0 / v1 Data Analysis & Instruction Following**, **AA-AnalystAgent**, and structured-output error telemetry.

| Model ID | Assigned Tier | Primary Benchmark & Score | Direct Benchmark URL | Evidence Date | Eval Config | Confidence | Human Judgement Required? | Key Limitations |
|---|---|---|---|---|---|---|---|---|
| `gpt-6.3-astra` | `frontier` | LiveBench Data Analysis **82.9**; BenchAlign **#1 (95.50)** | `https://livebench.ai/` | `2026-12-16` | Max effort | High | No | Uneconomical for routine classification/extraction |
| `gpt-6.2-sol` | `frontier` | LiveBench 2.0 overall **80.0–80.3** | `https://livebench.ai/` | `2026-11-06` | High/Max | High | No | Rejects `reasoning.effort: "none"` |
| `gpt-6.1-terra` | `frontier` | LiveBench 2.0 overall **76.9–78.6**; passed 10/10 structured format pilot | `https://livebench.ai/` | `2026-11-06` | Medium/Max | High | Yes | High-value multimodal document/form extraction option |
| `claude-fable-5-2` | `frontier` | LiveBench 2.0 overall **84.9%**; SpreadsheetBench 2 **70.04%**; Vals Index **#1 (71.31%)** | `https://livebench.ai/` | `2026-12-02` | xHigh/Max | High | No | Always-on thinking adds latency; strict JSON unavailable under CMEK |
| `claude-opus-5-5` | `frontier` | LiveBench v1 Data Analysis **80.3%**, Instruction Following **67.0%** | `https://livebench.ai/` | `2026-06-25` | Max effort | High | No | ~30% tokenizer expansion raises document-extraction token count |
| `claude-sonnet-5-5` | `frontier` | LiveBench v1 Instruction Following **70.5%**, Data **78.6%** (v2.0 Data `59.5%`) | `https://livebench.ai/` | `2026-11-06` | Max/High | High | No | Pricier than Haiku 5.5 or GPT-6 Luna on straightforward extractions |
| `gemini-4-neon` | `frontier` | LiveBench 2.0 **#1 (87.4%)**; Vals Finance/Legal **#1** | `https://livebench.ai/` | `2026-11-06` | High/xHigh | High | No | Native PDF/Office/image extraction across 1M context |
| `gemini-4-carbon` | `frontier` | Vals Index **70.45%**; AA Index v5.0.2 **60**; native PDF/Office extraction | `https://artificialanalysis.ai/models/gemini-4-carbon` | `2026-11-22` | High effort | High | Yes | Slower and costlier than Neon for extraction pipelines |
| `gemini-4-hydrogen` | `frontier` | LiveBench 2.0 overall **75.4–77.0**; Vals Finance **66.1%** | `https://livebench.ai/` | `2026-11-06` | High/xHigh | Medium | Yes | OpenRouter telemetry recorded 15.99% structured-output errors on Vertex route—validate schema |
| `gpt-6-luna` | `mid` | LiveBench 2.0 overall **58.3–60.4**; AA-AnalystAgent **43.8%**; `effort: none` supported | `https://livebench.ai/` | `2026-12-16` | Default/Max | High | No | Strongest high-volume structured extraction value under 272K |
| `claude-haiku-5-5` | `mid` | AA-AnalystAgent **53.8%**; Epoch Capabilities Index **160.1** (#17/51); BenchOne **92.4** | `https://artificialanalysis.ai/models/comparisons/claude-haiku-5-5-vs-gpt-6-luna` | `2026-11-25` | Medium/Max | High | No | Enforce ≤100K prompt limit to prevent 5x surcharge |
| `gemini-3.8-flash` | `mid` | LiveBench 2.0 overall **57.3**; AA-AnalystAgent **46.3%**; GDP.pdf **21.0–22.8%** | `https://livebench.ai/` | `2026-11-26` | High effort | High | No | Rate doubles `2027-01-01` |
| `mistral-large-4-0` | `mid` | LiveBench 2.0 overall **57.0**; OpenRouter structured-output error **0.00–0.09%** | `https://livebench.ai/` | `2026-12-16` | High effort | High | No | Very reliable JSON schema enforcement on Mistral Cloud |
| `deepseek-v4-pro` | `mid` | IFBench **76.46%**; LiveBench global **77.44** | `https://llmleaderboard.com/benchmarks/ifbench` | `2026-11-08` | 0424/0813 | High | No | Text-only (no image/PDF visual extraction) |
| `deepseek-flash` & `together:DeepSeek-V4.1-Flash-1214` | `mid` | Predecessor DeepSeek V4 Flash IFBench **79.18%**; Together structured-output error **0.00%** | `https://llmleaderboard.com/benchmarks/ifbench` | `2026-11-08` | Non-thinking/Max | Medium | Yes | Standalone 1214 IFBench pending; 0.00% schema error rate verified on Together |
| `moonshotai/Kimi-K3.1-Pro` | `mid` | LiveBench 2.0 overall **66.3**; OfficeQA Pro v2 **64.4** `[Vendor-reported]` | `https://livebench.ai/` | `2026-12-16` | Max effort | Medium | Yes | Slow decode & `$2/$10` cost make it uneconomical for simple extraction |
| `qwen/qwen3.8-27b` | `mid` | IFBench **79.5%** (leading open-weight <32B) | `https://aireleasetracker.com/benchmark/ifbench` | `2026-11-08` | Dual-mode | High | No | Preview status + `$0.80/$4.00` Groq pricing limit high-volume deployment |
| `openai/gpt-oss-120b` | `mid` | IFBench **68.98%**; IFEval **88.9%** | `https://llmleaderboard.com/benchmarks/ifbench` | `2026-11-08` | High effort | High | No | Text-only; Groq's `$0.33/$0.71` rate is pricier than GPT-6 Luna |
| `gemini-3.5-flash-lite` | `small` | AA Index v5.0.2 **12**; high-throughput extraction (`329 tok/s`) | `https://artificialanalysis.ai/models/gemini-3-5-flash-lite` | `2026-10-08` | Minimal/Default | Medium | Yes | Fast multimodal extraction; lower ceiling on complex multi-constraint schemas |
| `mistral-small-2603` | `small` | IFBench **48.2%** (reasoning) / **32.8%** (non-reasoning); 18.55% OpenRouter schema errors | `https://artificialanalysis.ai/models/mistral-small-4` | `2026-11-19` | Reasoning | High | No | High schema failure rate requires validation retries |
| `Qwen/Qwen3.5-9B` | `small` | IFEval **92%**, IFBench **64.5%**, MMLU-Pro **82.5%** `[Vendor-reported]` | `https://benchgen.com/models/alibaba/qwen3-5-9b` | `2026-08-03` | Reasoning | Medium | Yes | Bound default thinking tokens for concise extraction |
| `openai/gpt-oss-20b` | `small` | IFBench **65.10%**; `~1,000 tok/s` LPU speed | `https://llmleaderboard.com/benchmarks/ifbench` | `2026-11-08` | High effort | High | No | Optimal for ultra-fast binary/categorical routing, not complex nested extraction |

*Models left **`undefined`** for `classification_extraction`:* `zai-glm-5-4`, `zai-org/GLM-5.3-Flash`, `ministral-8b-2512`, `ministral-3b-2512`.

### 3. TaskType: `summarisation`

Primary independent benchmarks: **Vectara Hallucination Leaderboard (HHEM-2.3 grounded summarisation)** (`github.com/vectara/hallucination-leaderboard`, updated `2026-11-30`) and **AA-Omniscience v1.1 Non-Hallucination / Accuracy** (secondary calibration proxy for newly released models pending Vectara testing).

| Model ID | Assigned Tier | Primary Benchmark & Score | Direct Benchmark URL | Evidence Date | Eval Config | Confidence | Human Judgement Required? | Key Limitations |
|---|---|---|---|---|---|---|---|---|
| `deepseek-flash` & `together:DeepSeek-V4.1-Flash-1214` | `frontier` | Vectara HHEM **4.2% hallucination** (95.8% factual consistency) | `https://github.com/vectara/hallucination-leaderboard` | `2026-11-30` | V4.1-Flash default | High | No | Run in standard/non-thinking mode for summarisation (max reasoning increases closed-book guessing) |
| `gemini-4-carbon` | `frontier` | AA-Omniscience **4.2% hallucination** (med) / **11.4%** (high) — lowest among high-accuracy models | `https://artificialanalysis.ai/evaluations/omniscience` | `2026-11-07` | Medium/High | Medium | Yes | Not yet scored on Vectara HHEM; tier based on leading abstention calibration |
| `gemini-4-neon` | `frontier` | Adapted from Carbon; Vals Legal/Finance **#1** (document synthesis) | `https://www.widelai.com/blog/gemini-4-neon-vs-claude-opus-5-5-gpt-6-2-sol-gpt-6-2-astra` | `2026-11-22` | High/xHigh | Medium | Yes | Not yet scored on Vectara HHEM |
| `claude-fable-5-2` | `frontier` | AA-Omniscience Accuracy **79%** (#1 overall, net score **67**); LiveBench 2.0 **84.9%** | `https://artificialanalysis.ai/evaluations/omniscience` | `2026-12-02` | Max effort | Medium | Yes | Not yet scored on Vectara HHEM; guesses on 59% of unknowns |
| `gpt-6.3-astra` | `frontier` | LiveBench Research **86.8**; predecessor GPT-6 Astra Vectara **8.7%** | `https://livebench.ai/` | `2026-12-16` | Max effort | Medium | Yes | GPT-6.3 Astra itself pending Vectara; AA notes slightly less abstention than 6.2 Astra |
| `gpt-6.2-sol` | `mid` | Predecessor GPT-6 Sol Vectara **6.5%** (100% answer rate); AA-Omniscience **55%** hal. | `https://github.com/vectara/hallucination-leaderboard` | `2026-11-30` | GPT-6 Sol proxy / 6.2 AA | Medium | Yes | 6.2 Sol itself pending Vectara |
| `gpt-6.1-terra` | `mid` | AA-Omniscience **34.5%** hal. (50-pt drop vs. 5.6 Terra); internal error **4.3%** `[Vendor-reported]` | `https://artificialanalysis.ai/articles/gpt-6-1-terra-pushes-the-cost-efficiency-frontier` | `2026-11-07` | Max effort | Medium | Yes | Pending Vectara HHEM evaluation |
| `claude-opus-5-5` | `mid` | Vectara HHEM **9.9% hallucination** (90.1% consistency, 99.7% answer rate, 192w avg) | `https://github.com/vectara/hallucination-leaderboard` | `2026-11-30` | Default | High | No | Longer summary length (192 words) elevates risk of unsupported extrapolation |
| `claude-sonnet-5-5` | `mid` | LiveBench 2.0 Research **88.0%**; AA-Omniscience **43.3%** hal. | `https://livebench.ai/` | `2026-11-06` | Max effort | Medium | Yes | Pending Vectara HHEM evaluation |
| `claude-haiku-5-5` | `mid` | Epoch Capabilities Index **160.1** (#17/51); BenchOne **92.4**; strong uncertainty abstention | `https://vandatateam.com/ai-model-benchmarks/compare/claude-haiku-5-5-vs-claude-sonnet-5` | `2026-12-10` | Default/Med | Low-Med | Yes | Pending Vectara HHEM evaluation; enforce ≤100K prompt limit |
| `gemini-4-hydrogen` | `mid` | AA-Omniscience **8.5%–8.7%** hallucination (`91.3–91.5%` non-hallucination) | `https://artificialanalysis.ai/evaluations/omniscience` | `2026-11-12` | High/xHigh | Medium | Yes | Strong factual restraint; Vectara HHEM evaluation pending |
| `gemini-3.8-flash` | `mid` | AA-Omniscience **44.9–48.5%** non-hallucination (50.5% acc.); LiveBench 2.0 **57.3** | `https://artificialanalysis.ai/models/gemini-3-8-flash` | `2026-11-26` | Med/High | Medium | Yes | Higher hallucination rate than Gemini 4 Hydrogen |
| `mistral-small-2603` | `mid` | Vectara HHEM **9.5% hallucination** (90.5% consistency, 93.8% answer rate) | `https://github.com/vectara/hallucination-leaderboard` | `2026-11-30` | Default | High | No | Marginally edges Opus 5.5 (9.9%) on Vectara at a fraction of token cost |
| `deepseek-v4-pro` | `mid` | Vectara HHEM **8.6% hallucination** (91.4% consistency, 97.2% answer rate) | `https://github.com/vectara/hallucination-leaderboard` | `2026-11-30` | Default | High | No | Outperformed by cheaper `deepseek-flash` (4.2%) on the same leaderboard |
| `gpt-6-luna` | `small` | LiveBench 2.0 **58.3–60.4**; AA-Omniscience **77%** hal. (max) / **84.8%** (low) | `https://artificialanalysis.ai/models/gpt-6-luna` | `2026-11-06` | Low/Max | Medium | Yes | Pending Vectara HHEM; keep strictly to grounded extractive summaries |
| `ministral-8b-2512` | `small` | Vectara HHEM **21.7% hallucination** (78.3% consistency, 99.1% answer rate) | `https://github.com/vectara/hallucination-leaderboard` | `2026-11-30` | Default | High | No | **Excluded from summarisation routing** due to excessive hallucination rate |
| `ministral-3b-2512` | `small` | Vectara HHEM **24.2% hallucination** (#109 of 109 — worst on board; 74.3% answer rate) | `https://github.com/vectara/hallucination-leaderboard` | `2026-11-30` | Default | High | No | **Excluded from summarisation routing** due to worst-in-class faithfulness |

*Models left **`undefined`** for `summarisation`:* `gemini-3.5-flash-lite`, `mistral-large-4-0`, `zai-glm-5-4`, `moonshotai/Kimi-K3.1-Pro`, `zai-org/GLM-5.3-Flash`, `Qwen/Qwen3.5-9B`, `qwen/qwen3.8-27b`, `openai/gpt-oss-120b`, `openai/gpt-oss-20b`.

### 4. TaskType: `code_generation`

Primary independent benchmarks: **Terminal-Bench 4.0 / 4.1** (`artificialanalysis.ai/evaluations/terminalbench-4-0`, `tbench.ai`), **FrontierCode-AA 2.0**, **LiveBench Coding**, **Arena WebDev** (`arena.ai/leaderboard/code/webdev`), and **SWE-bench / SWE-sweep**.

| Model ID | Assigned Tier | Primary Benchmark & Score | Direct Benchmark URL | Evidence Date | Eval Config | Confidence | Human Judgement Required? | Key Limitations |
|---|---|---|---|---|---|---|---|---|
| `claude-fable-5-2` | `frontier` | Arena Coding **#1 (1,461)**; FrontierCode 2.0 **48.8–49%**; Terminal-Bench 4.1 **61.6–65.8%** | `https://huggingface.co/spaces/lmarena-ai/arena-leaderboard` | `2026-12-15` | Max effort | High | No | Extreme per-task cost (`$26.54` AA / `$49.98` TB 4.1 OpenAI est.) |
| `gpt-6.3-astra` | `frontier` | Arena Coding **#2 (1,439)**; Terminal-Bench 4.1 **66.2–67.3%**; FrontierCode 2.0 **48.1–48.4%**; LiveBench Coding **89.1** | `https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence` | `2026-12-16` | Max / Persistent | High | No | 4.3x cheaper on AA and ~11x cheaper on TB 4.1 (OpenAI est.) than Fable 5.2 |
| `claude-opus-5-5` | `frontier` | Arena WebDev **#1 (1,820)**; Arena Coding **#3 (1,389)**; FrontierCode 2.0 **47.3%**; Terminal-Bench 4.1 **59.1–65.8%** | `https://artificialanalysis.ai/evaluations/terminalbench-4-0` | `2026-12-15` | Max effort | High | No | Premier UNIX shell & repository migration engine |
| `gemini-4-neon` | `frontier` | AA Coding Agent Index **#1 (59)**; Terminal-Bench 4.1 **65.2%**; FrontierCode 2.0 **46.2%**; CursorBench 4.1 **65.4%** | `https://artificialanalysis.ai/models/gemini-4-neon` | `2026-12-14` | xHigh (Antigravity) | High | No | Harness-dependent on SWE-sweep (39.0% Antigravity vs. 12.8% Mini-SWE) |
| `gemini-4-carbon` | `frontier` | Terminal-Bench 4.0 **#2 (65.2%)**; AA Index v5.0.2 **60** | `https://artificialanalysis.ai/evaluations/terminalbench-4-0` | `2026-12-14` | High effort | High | No | Slower & costlier than Neon at comparable coding quality |
| `gpt-6.2-sol` | `frontier` | Arena WebDev **#9 (1,755)**; Terminal-Bench 4.1 **60.1–61.5%**; FrontierCode 2.0 **44%** at **$1.01/task** | `https://www.tbench.ai/` | `2026-12-15` | Max effort | High | No | Highest cost-efficiency among frontier coding models |
| `claude-sonnet-5-5` | `frontier` | Terminal-Bench 4.1 **63.9–65.2%**; LiveBench v1 Coding **91.4%** (v2.0 **77.2%**); Arena WebDev **#16 (1,711)** | `https://arena.ai/leaderboard/code/webdev/models/claude-sonnet-5.5-high-8lg2` | `2026-12-15` | High/Max | High | No | Max effort burns ~285K output tokens/task (`$10.02`); use medium/high |
| `moonshotai/Kimi-K3.1-Pro` | `frontier` | Terminal-Bench 4.0 **#1 (67.2%)**; Terminal-Bench 4.1 **68.2%**; Arena WebDev **1,681** | `https://artificialanalysis.ai/evaluations/terminalbench-4-0` | `2026-12-14` | Max effort | High | No | Leading open-weight coding agent; lags on FrontierCode 2.0 (**25.5%**) and slow (`33 tok/s`) |
| `gemini-4-hydrogen` | `mid` | Terminal-Bench 4.1 **56.1–57.0%**; FrontierCode 2.0 **39.0%**; Arena WebDev **#18 (1,701)** | `https://arena.ai/leaderboard/code/webdev/models/claude-sonnet-5.5-high-8lg2` | `2026-12-15` | High/xHigh | High | No | Verbose thinking tokens at default `high` effort |
| `gpt-6.1-terra` | `mid` | Terminal-Bench 4.0 **49.5–53.3%**; AA Coding Agent Index **48**; Arena WebDev **#19 (1,692)** | `https://artificialanalysis.ai/articles/gpt-6-1-terra-pushes-the-cost-efficiency-frontier` | `2026-12-15` | Max effort | High | No | Fast everyday coding; escalate multi-file architecture to Sol/Opus |
| `zai-glm-5-4` | `mid` | Terminal-Bench 4.1 **44.2–46.5%**; FrontierCode 2.0 **28.2%**; Arena WebDev **#18–21 (1,691)** | `https://artificialanalysis.ai/models/glm-5-4` | `2026-12-15` | Max effort | High | No | Loop Transformer takes many reasoning steps (`13.3 min/task`) |
| `deepseek-flash` & `together:DeepSeek-V4.1-Flash-1214` | `mid` | Arena WebDev **#17 (1,710)**; Command Code TB **53** (vendor TB 4.1 **61.1%** `[Vendor-reported]`; 1017 FrontierCode 2.0 **28.2%**) | `https://arena.ai/leaderboard/code/webdev/models/claude-sonnet-5.5-high-8lg2` | `2026-12-15` | Max effort | High | No | Top budget coding value; independent AA TB 4.1 run for 1214 pending |
| `claude-haiku-5-5` | `mid` | Terminal-Bench 4.0 **39.2%**; Arena WebDev **1,593**; LiveBench 2.0 Coding **77.6%** | `https://livebench.ai/` | `2026-11-06` | Max effort | High | No | Strongest small coding subagent; keep prompts ≤100K |
| `gemini-3.8-flash` | `mid` | DeepSWE v1.1 **74%**; FrontierCode 1.1 **36.4%**; Terminal-Bench 4.1 **18.2–19.7%** | `https://artificialanalysis.ai/models/gemini-3-8-flash` | `2026-11-26` | High effort | High | No | Strong single-repo coding, weaker terminal execution; doubles Jan 1 |
| `mistral-large-4-0` | `mid` | Terminal-Bench 4.1 **24.7%** (41% in Vibe harness); SciCode **54.2%**; Arena WebDev **1,573** | `https://artificialanalysis.ai/models/mistral-large-4` | `2026-12-14` | High effort | High | No | Cybersecurity specialist (`CyberGym` 79%); mid-pack on general software engineering |
| `deepseek-v4-pro` | `mid` | Vals SWE-bench Verified **96.4%** (#2); FrontierCode 2.0 **17.1%**; Terminal-Bench 4.1 **14.1%** | `https://artificialanalysis.ai/models/deepseek-v4-pro` | `2026-12-14` | 0813 Max | High | No | Strong on patch-shaped SWE-bench, weak on multi-step terminal coding |
| `zai-org/GLM-5.3-Flash` | `mid` | Arena WebDev **1,613**; DeepSWE v1.1 **63.4%** `[Vendor-reported]`; LiveBench 2.0 **59.4** | `https://artificialanalysis.ai/models/glm-5-3-flash` | `2026-11-22` | Max effort | Medium | Yes | Good budget visual/UI coding, slow per task (`36.3 min` AA) |
| `qwen/qwen3.8-27b` | `mid` | Arena WebDev **1,593**; Terminal-Bench 4.0 **#1 <32B**; LiveCodeBench v6 **90.3%** `[Vendor-reported]` | `https://huggingface.co/Qwen/Qwen3.8-27B` | `2026-11-08` | xHigh | Medium | Yes | High reasoning verbosity (`200M` tok on AA) makes Groq `$4.00/M` output costly |
| `gpt-6-luna` | `small` | AA Coding Agent Index **41** (Sept 2026); Terminal-Bench 4.0 **13–16.4%**; IaC-Bench **76.4** (#16/24) | `https://artificialanalysis.ai/models/gpt-6-luna` | `2026-11-22` | Max effort | High | No | Suitable only for trivial scripts/boilerplate |
| `gemini-3.5-flash-lite` | `small` | AA Index v5.0.2 **12** (34th pct on v4.3.2); no verified SWE/TB lead | `https://artificialanalysis.ai/models/gemini-3-5-flash-lite` | `2026-10-08` | Default | Medium | Yes | Not recommended for production code generation |
| `mistral-small-2603` | `small` | FrontierCode 2.0 **0%**; Terminal-Bench 2.0 **16.9%**; LiveCodeBench > gpt-oss-120b `[Vendor-reported]` | `https://artificialanalysis.ai/models/mistral-small-4` | `2026-11-19` | Reasoning | High | No | Compact short snippets only; fails repo-scale benchmarks |
| `Qwen/Qwen3.5-9B` | `small` | LiveCodeBench v6 **82.7%** `[Vendor-reported]`; 9B dense parameter ceiling | `https://huggingface.co/Qwen/Qwen3.5-9B` | `2026-03-02` | Reasoning | Medium | Yes | No independent Terminal-Bench or SWE-bench verification |
| `openai/gpt-oss-120b` | `small` | FrontierCode 2.0 **0%**; Vals LiveCodeBench **83.2%**; Vals SWE-bench **33.6%** | `https://artificialanalysis.ai/models/comparisons/gpt-oss-120b-vs-gpt-oss-20b` | `2026-12-03` | High effort | High | No | Outdated 2025 coding baseline vs. late-2026 models |
| `openai/gpt-oss-20b` | `small` | Vals LiveCodeBench **80.4%**; Collinear LCB v6 **70** (>3x verbose vs. R1) | `https://collinear.ai/blog/gpt-oss-lcb` | `2026-12-03` | High effort | High | No | Severe token verbosity on difficult coding prompts |

*Models left **`undefined`** for `code_generation`:* `ministral-8b-2512`, `ministral-3b-2512`.

### 5. TaskType: `rag_qa`

Primary independent benchmarks: **AA-LCR v1.1** (Long-Context Reasoning over 100K-token multi-document bundles, `artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning`, `benchlm.ai/benchmarks/lcr`), **Kaggle AA-LCR Clean-77 Audit**, **SimpleQA Verified** (Epoch AI), and **GraphWalks** (`256K–1M`).

| Model ID | Assigned Tier | Primary Benchmark & Score | Direct Benchmark URL | Evidence Date | Eval Config | Confidence | Human Judgement Required? | Key Limitations |
|---|---|---|---|---|---|---|---|---|
| `moonshotai/Kimi-K3.1-Pro` | `frontier` | AA-LCR v1.1 **#2 independent (86.3%)**; HLE w/ tools **70.0%** | `https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning` | `2026-12-15` | Default/Max | High | No | Top-ranked open-weight long-document RAG model |
| `gpt-6.3-astra` | `frontier` | Kaggle AA-LCR Clean-77 **#1 (top of 86.6%–98.3% band)**; SimpleQA Verified **76.4%** | `https://www.kaggle.com/blog/aa-lcr-the-difference-in-long-context-reasoning-is-cost/` | `2026-12-16` | Max effort | High | No | Triggers 2x input cliff above 272K RAG bundles |
| `claude-fable-5-2` | `frontier` | AA-LCR v1.1 **top-20 of 597 (83.3%–83.7% band)**; AA-Omniscience **#1 (79% acc., net 67)**; flat 1M pricing | `https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning` | `2026-12-15` | Max effort | High | No | High output spend if uncached or overly verbose |
| `claude-opus-5-5` | `frontier` | AA-LCR v1.1 **84.7%**; SimpleQA Verified **72.2%**; flat 1M pricing | `https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning` | `2026-12-15` | Max effort | High | No | Flat 1M window avoids OpenAI's 272K RAG cliff |
| `gemini-4-neon` | `frontier` | GraphWalks (256K–1M) **95.2%** `[Vendor-reported]`; Vals Legal Research **#1 (56.25%)**; flat 1M pricing | `https://www.widelai.com/blog/gemini-4-neon-vs-claude-opus-5-5-gpt-6-2-sol-gpt-6-2-astra` | `2026-11-22` | High/xHigh | High | No | Optimal choice for >272K multi-document RAG where GPT-6 doubles |
| `gemini-4-carbon` | `frontier` | AA-Omniscience **4.2%–11.4%** hal.; Vals Index **70.45%**; flat 1M context | `https://artificialanalysis.ai/models/gemini-4-carbon` | `2026-11-22` | Med/High | High | Yes | Strongest refusal calibration when retrieved evidence is missing |
| `gemini-4-hydrogen` | `frontier` | AA-Omniscience **91.5%** non-hallucination; flat 1M context at `$1.50/$7.50` | `https://artificialanalysis.ai/evaluations/omniscience` | `2026-11-12` | High/xHigh | Medium | Yes | Direct AA-LCR percentage pending; strong factual restraint |
| `gpt-6.2-sol` | `mid` | Kaggle AA-LCR overall **#1 (85.7%)**; GraphWalks **80.1%**; AA-Omniscience **61.6%** acc. | `https://www.kaggle.com/blog/aa-lcr-the-difference-in-long-context-reasoning-is-cost/` | `2026-12-15` | Max effort | High | No | Trails Neon by 15 pts on 256K–1M GraphWalks and faces 272K cliff |
| `gpt-6-luna` | `mid` | AA-LCR v1.1 **#15 (83.3%)**; SimpleQA Verified **41.4%** | `https://benchlm.ai/benchmarks/lcr` | `2026-12-15` | Max effort | High | No | Outstanding long-context retrieval at `$0.10/$0.50` (keep ≤272K) |
| `gpt-6.1-terra` | `mid` | AA-LCR v1.1 **#24 (82.7%)**; AA-Omniscience **34.5%** hal. | `https://benchlm.ai/benchmarks/lcr` | `2026-12-15` | Max effort | High | No | Solid multimodal document RAG under 272K |
| `deepseek-flash` & `together:DeepSeek-V4.1-Flash-1214` | `mid` | AA-LCR v1.1 **82.7%–84.0%**; SimpleQA **42.5%**; Vectara **4.2%** hal. | `https://benchlm.ai/benchmarks/lcr` | `2026-12-15` | 1017/Flash | High | No | High grounded retrieval across 1M context at lowest cached read price |
| `gemini-3.8-flash` | `mid` | AA-LCR v1.1 **81.3%–84.0%** (high/medium); GDP.pdf **21.0–22.8%** | `https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning` | `2026-11-26` | Med/High | High | No | Economically superseded by Hydrogen on `2027-01-01` |
| `claude-sonnet-5-5` | `mid` | AA-LCR v1.1 top-20 of 597; SimpleQA Verified **44.7–46.5%**; GDP.pdf **25.8%** | `https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning` | `2026-11-07` | Max effort | High | No | Lower parametric knowledge recall than Opus 5.5 (`46.5%` vs. `72.2%`) |
| `zai-glm-5-4` | `mid` | AA-Omniscience hallucination cut to **12%** (vs. 39% on GLM-5.3); 1M context | `https://artificialanalysis.ai/models/glm-5-4` | `2026-12-09` | Max effort | Medium | Yes | Dedicated AA-LCR run pending; sharp hallucination improvement vs. 5.3 |
| `deepseek-v4-pro` | `mid` | AA-LCR v1.1 **80.3%** (#36); SimpleQA **57.9%** `[Vendor-reported]` | `https://benchlm.ai/benchmarks/lcr` | `2026-12-15` | 0813 | High | No | Text-only; outperformed by `deepseek-flash` on AA-LCR |
| `claude-haiku-5-5` | `small` | AA-LCR v1.1 top-25 of 597; SimpleQA Verified **23.8%** | `https://artificialanalysis.ai/evaluations/artificial-analysis-long-context-reasoning` | `2026-12-10` | Max effort | High | No | Viable for short ≤100K RAG chunks; 5x cliff blocks >100K retrieval |
| `mistral-large-4-0` | `small` | SimpleQA Verified **#37 of 40 (22.4%)**; AA-Omniscience **26.0%** acc. | `https://artificialanalysis.ai/models/mistral-large-4` | `2026-11-23` | High effort | High | No | Weak factual recall despite 1M context |
| `mistral-small-2603` | `small` | AA-LCR **49.7%** (#181/293 on AA; 71.2% on LLM-Registry); GDP.pdf **0.0%** | `https://artificialanalysis.ai/models/mistral-small-4` | `2026-11-19` | Reasoning | High | No | Trails 80%+ long-context leaders significantly |
| `Qwen/Qwen3.5-9B` | `small` | AA-Omniscience **82% hallucination** (14.7% acc., net score `-56`) | `https://artificialanalysis.ai/articles/qwen3-5-small-models` | `2026-03-02` | Reasoning | High | No | High fabrication risk; excluded from RAG routing |
| `openai/gpt-oss-120b` | `small` | LongBench v2 **48.2%**; LCR **51**; AA-Omniscience non-hallucination **13%** | `https://artificialanalysis.ai/models/comparisons/mistral-small-4-vs-qwen3-5-9b` | `2026-11-19` | High effort | High | No | 87% hallucination propensity on unknown questions |
| `openai/gpt-oss-20b` | `small` | AA-Omniscience **94.1% hallucination** (#241 of 264) | `https://artificialanalysis.ai/evaluations/omniscience` | `2026-10-20` | High effort | High | No | Disqualified for RAG QA |

*Models left **`undefined`** for `rag_qa`:* `gemini-3.5-flash-lite`, `ministral-8b-2512`, `ministral-3b-2512`, `zai-org/GLM-5.3-Flash`, `qwen/qwen3.8-27b`.

### 6. TaskType: `agentic`

Primary independent benchmarks: **Arena Agent Index** (`huggingface.co/spaces/lmarena-ai/arena-leaderboard`, updated `2026-12-15`), **Zapier AutomationBench 1.5 (`pass^5`)** (`zapier.com/benchmarks`), **AutomationBench-AA**, and **AA-Briefcase v1.1**.

| Model ID | Assigned Tier | Primary Benchmark & Score | Direct Benchmark URL | Evidence Date | Eval Config | Confidence | Human Judgement Required? | Key Limitations |
|---|---|---|---|---|---|---|---|---|
| `claude-fable-5-2` | `frontier` | Arena Agent **#1 (1,431)** (+46 pts over #2); AutomationBench 1.5 **45%** `pass^5`; AA-Briefcase **1,776** | `https://huggingface.co/spaces/lmarena-ai/arena-leaderboard` | `2026-12-15` | Max effort | High | No | Highest cost (`$10.99/task` Arena) & longest run time (`24.8 min`) |
| `gpt-6.3-astra` | `frontier` | Arena Agent **#2 (1,385)** at `$4.00/task`; AutomationBench 1.5 **45%** `pass^5` (AA **76%**); Persistent 24h mode | `https://huggingface.co/spaces/lmarena-ai/arena-leaderboard` | `2026-12-15` | Max / xHigh | High | No | Ranked #24 on Bash reliability sub-metric—validate shell-heavy loops |
| `claude-opus-5-5` | `frontier` | Arena Agent **#3 (1,361)**; AA-Briefcase **1,790**; AutomationBench 1.5 **27%** `pass^5` | `https://huggingface.co/spaces/lmarena-ai/arena-leaderboard` | `2026-12-15` | Max effort | High | No | Lower `pass^5` consistency on 47-app SaaS AutomationBench than Gemini 4 |
| `gemini-4-neon` | `frontier` | Zapier AutomationBench 1.5 **#1 (71% `pass^5`)** (AA **79%**); Arena Agent **#4 (1,318)** at `$2.56/task` | `https://zapier.com/benchmarks` | `2026-12-15` | xHigh | High | No | High tool-call volume at xHigh (166 calls/task lowers Mastery vs. Low) |
| `gemini-4-carbon` | `frontier` | Arena Agent **#5 (1,309)** at `$2.23/task`; AutomationBench 1.5 **45%** `pass^5` | `https://huggingface.co/spaces/lmarena-ai/arena-leaderboard` | `2026-12-15` | High effort | High | No | Deliberate reasoning speed; Neon preferred for rapid tool orchestration |
| `claude-sonnet-5-5` | `frontier` | AA-Briefcase **#1 (1,805 Elo)**; Arena Agent **#8 (1,276)**; AutomationBench 1.5 **35%** `pass^5` (AA **71.8%**) | `https://zapier.com/benchmarks` | `2026-12-15` | Max effort | High | No | Max effort is slow/expensive (`32.6 min`, `$10.02`); tune to high/medium |
| `gemini-4-hydrogen` | `frontier` | AutomationBench 1.5 **44%** `pass^5` (#6 overall, `$0.64/task`, AA **76.1%**); Arena Daily Driver | `https://zapier.com/benchmarks` | `2026-12-15` | High/xHigh | High | No | Exceptional SaaS agent cost-efficiency |
| `gpt-6.2-sol` | `frontier` | AutomationBench-AA **71%**; AA Index v5.0.2 **57** at `$1.01/task`; AA-Briefcase **1,608** | `https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index` | `2026-11-22` | Max effort | High | No | Weaker on EnterpriseOps-Gym (**29%**) & Harvey LAB (**11%**) |
| `moonshotai/Kimi-K3.1-Pro` | `frontier` | AutomationBench 1.5 **45%** `pass^5` (#8, `$0.77/task`, AA **73.3%**); Arena Agent **#26 (1,155)** | `https://zapier.com/benchmarks` | `2026-12-15` | Max effort | High | No | Slowest open-weight agent (`37 min/task` AA) |
| `gpt-6.1-terra` | `mid` | AutomationBench 1.5 **24%** `pass^5` (AA **60.2%**); Arena Agent **#27 (1,154)**; OSWorld 2.1 strong | `https://zapier.com/benchmarks` | `2026-12-15` | Med/Max | High | No | OpenAI system card noted **13.75%** cross-agent prompt-injection failure (vs. 1.25% Sol) |
| `gemini-3.8-flash` | `mid` | AutomationBench 1.5 **18%** `pass^5` (AA **59.9%**); Arena Agent **#30 (1,126)**; ITBench-AA **52.5%** | `https://zapier.com/benchmarks` | `2026-12-15` | High effort | High | No | Economically superseded by Hydrogen after Jan 1 doubling |
| `deepseek-flash` & `together:DeepSeek-V4.1-Flash-1214` | `mid` | Arena Agent **#28 (1,152)** at `$0.15/task`; AutomationBench 1.5 **14%** `pass^5` (AA **68.9–73.4%**) | `https://arena.ai/leaderboard/agent/models/deepseek-v4.1-flash-20261214-max-tp2u` | `2026-12-15` | 1214 Max | High | No | High verbosity (`85.3K` tok/Arena task); moderate `pass^5` consistency |
| `zai-glm-5-4` | `mid` | Arena Agent **#34**; AA-Briefcase **1,652**; AA Index v5.0.2 **42** | `https://artificialanalysis.ai/models/glm-5-4` | `2026-12-15` | Max effort | High | No | Z.ai notes risk of overly long thinking loops |
| `mistral-large-4-0` | `mid` | AutomationBench-AA **57.8%**; Arena Agent **#60 (1,015)**; AA-Briefcase **1,344** | `https://artificialanalysis.ai/models/mistral-large-4` | `2026-12-12` | High effort | High | No | Strong cyber/enterprise SaaS workflows, trails top closed agents |
| `deepseek-v4-pro` | `mid` | AutomationBench-AA **56.7%**; LiveBench Agentic Coding **54.95** | `https://artificialanalysis.ai/models/deepseek-v4-pro` | `2026-12-14` | 0813 Max | High | No | Outperformed by cheaper `deepseek-flash` |
| `claude-haiku-5-5` | `mid` | AA-Briefcase **1,568**; AutomationBench-AA **35.4%** (`1.5 pass^5` **6%**); strong OSWorld 2.1 browser subagent | `https://artificialanalysis.ai/models/comparisons/claude-haiku-5-5-vs-gpt-6-luna` | `2026-11-25` | Max/Med | High | No | Viable for bounded subagent steps ≤100K; not autonomous 5-run reliability |
| `zai-org/GLM-5.3-Flash` | `small` | Arena Agent **#53 (1,056)**; AA Index v5.0.2 **28** (`36.3 min/task`) | `https://arena.ai/leaderboard/agent/models/qwen3.8-27b-b2pp` | `2026-12-12` | Max effort | High | No | Slow task completion time despite low per-token rate |
| `gpt-6-luna` | `small` | AutomationBench 1.5 **5%** `pass^5` (AA **53%**); Arena Agent **#52 (1,058 med / 1,009 low)**; LiveBench 2.0 Agentic **24.7** | `https://zapier.com/benchmarks` | `2026-12-15` | Med/Max | High | No | Excluded from autonomous agentic routing |
| `qwen/qwen3.8-27b` | `small` | Arena Agent **#58 of 76 (1,035)**; Bash reliability **#72 of 76 (958)** | `https://arena.ai/leaderboard/agent/models/qwen3.8-27b-b2pp` | `2026-12-12` | Default | High | No | Weak real-world bash reliability on Agent Arena despite vendor TB 2.1 claim |
| `gemini-3.5-flash-lite` | `small` | AA Index v5.0.2 **12**; secondary review aggregator flags agentic error-concealment risk | `https://artificialanalysis.ai/models/gemini-3-5-flash-lite` | `2026-10-08` | Default | Medium | Yes | Excluded from autonomous agentic routing |
| `mistral-small-2603` | `small` | AutomationBench-AA **1.0%** (#129/152); AA-AnalystAgent **1.3%** (#55/55); AA-Briefcase **250** | `https://artificialanalysis.ai/models/mistral-small-4` | `2026-11-19` | Reasoning | High | No | Fails multi-step agentic tool workflows |
| `Qwen/Qwen3.5-9B` | `small` | AutomationBench-AA **1.0%**; AA-Briefcase **353** | `https://artificialanalysis.ai/models/qwen3-5-9b` | `2026-11-19` | Reasoning | High | No | Unsuitable for autonomous agents |
| `ministral-8b-2512` | `small` | AA-Briefcase **88 Elo** (bottom of board) | `https://artificialanalysis.ai/models/ministral-3-8b` | `2026-11-19` | Default | High | No | Unsuitable for agentic workflows |
| `openai/gpt-oss-120b` | `small` | AutomationBench-AA **0%**; AA-Briefcase **0**; no parallel tool calls on Groq | `https://artificialanalysis.ai/models/comparisons/mistral-small-4-vs-qwen3-5-9b` | `2026-11-19` | High effort | High | No | Legacy 2025 agent performance |
| `openai/gpt-oss-20b` | `small` | AA-Briefcase **0**; no parallel tool calls on Groq | `https://artificialanalysis.ai/models/comparisons/qwen4-35b-a3b-vs-mistral-small-4` | `2026-11-19` | High effort | High | No | Unsuitable for agentic workflows |

*Models left **`undefined`** for `agentic`:* `ministral-3b-2512`.

---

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

## Deliverable G — RESEARCH_VALIDATION.md

Final pre-handoff verification checklist executed on **`2026-12-17` (`Asia/Kolkata`)**:

- [x] **Every required provider was researched again:** OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Together AI, and Groq (7 providers across all 6 categories) audited independently.
- [x] **Latest official model catalogue was reviewed:** Checked live `developers.openai.com`, `platform.claude.com`, `aistudio.google.com`, `docs.mistral.ai`, `api-docs.deepseek.com`, `docs.together.ai`, and `console.groq.com`.
- [x] **Recent releases and updates were searched:** Captured `deepseek-flash` (`V4.1-Flash-1214`, Dec 14), `gemini-4-argon` retirement (Dec 15), `gpt-6.3-astra` (Dec 11), `zai-glm-5-4` on Mistral Cloud (Dec 2), `gemini-4-carbon` Dec 1 rate step-up, `gemini-4-neon` (Nov 18), `gpt-6.2-sol` (Nov 17), `gemini-4-hydrogen` (Nov 12), and `claude-fable-5-2` (Nov 9).
- [x] **New small/low-cost models were investigated:** Evaluated `gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.5-flash-lite`, `ministral-8b-2512`, `ministral-3b-2512`, `deepseek-flash`, `Qwen/Qwen3.5-9B`, and `openai/gpt-oss-20b`.
- [x] **Exact API model IDs verified:** Copied verbatim from official API documentation (no consumer names or routing aliases).
- [x] **Model availability verified:** All 27 catalogued models confirmed active (`26 GA`, `1 Preview` explicitly flagged: `qwen/qwen3.8-27b`); retired and Enterprise-only models excluded.
- [x] **Context and maximum output limits checked:** Verified on official model documentation; unpublished max-output limits left `null` (9 models).
- [x] **Standard prices verified:** Verified in USD per 1M tokens against live official rate cards (capturing Groq's live `$0.33/$0.71` and `$0.17/$0.36` hikes and Gemini 4 Carbon's Dec 1 `$4/$20` shift).
- [x] **Cache prices verified:** Verified per-model read, write, TTL, and storage fees (no generic cross-provider multipliers applied).
- [x] **Cache minimums checked:** Verified exact token floors (`1,024` OpenAI, `512` Anthropic, `4,096` Gemini 4 / 3.8 Flash, `64` Mistral & DeepSeek); unpublished floors left `null`.
- [x] **Batch prices verified:** Verified actual batch discounts (`50%` OpenAI/Anthropic/Google/Mistral/Groq `gpt-oss`; **`0%`** Together AI serverless text; unsupported on DeepSeek and Groq `qwen3.8-27b`).
- [x] **Batch/cache compatibility checked:** Every model carries an explicit status (`13 VERIFIED`, `2 PROHIBITED`, `5 UNVERIFIED`, `7 NOT_APPLICABLE`); no unverified stacking calculated by multiplication.
- [x] **Dynamic pricing conditions documented:** 20 structured rules in Deliverable C covering active cliffs (Haiku 100K 5x, OpenAI 272K 2x/1.5x), scheduled future transitions (`2027-01-01` Gemini 3.8 Flash 2x, `2027-01-12` Gemini 4 1.25x cache write, `2027-03-01` GPT-6.2 Sol Ultrafast 6x), Gemini 3 explicit cache storage, DeepSeek UTC off-peak schedule, Anthropic ~1.30x tokenizer inflation, regional uplifts, and speed tiers.
- [x] **Task-specific benchmark evidence checked:** Independent scores from Artificial Analysis v5.0.2, Arena (Dec 15, 2026), LiveBench 2.0/v1, Zapier AutomationBench 1.5, Vectara HHEM-2.3 (Nov 30, 2026), Epoch AI, and Vals AI documented per task in Deliverable E; missing evidence left `undefined`.
- [x] **Routing eligibility reviewed independently:** All 8 small models audited with allowed tasks, excluded tasks, and explicit guardrails (100K cap on Haiku 5.5, Vectara disqualification on Ministral 3, PRC residency caveat on DeepSeek direct).
- [x] **All unknown values remain unverified (`null` / `undefined`):** Zero `0` substitutions for unknown limits, cache minimums, TTLs, or undocumented rule start dates.
- [x] **JSON syntax validated:** Deliverable B (27 models) and Deliverable C (27 pricing records + 20 conditional rules) strictly audited for valid JSON syntax, schema types, and mathematical invariants.
- [x] **No duplicate model IDs:** All 27 `(providerId, id)` keys verified unique.
- [x] **Every pricing record references an existing model:** Exact 1-to-1 referential integrity verified between Deliverable B and Deliverable C (`27 === 27`).
- [x] **No fabricated prices, releases, or benchmark scores:** Every figure traces to verified documentation or labeled independent/vendor benchmarks, with discrepancies and provider tier gaps transparently disclosed.
- [!] **Previous catalogue comparison completed (PARTIAL — `VERIFY` FLAGGED):** Completed full generation-over-generation lifecycle audit across all predecessor API models in Deliverable F; exact line-by-line diff against the inaccessible Google Sites baseline (`https://sites.google.com/view/friendly-token-model-research/full-page-embed`) remains marked `VERIFY` pending provision of an exported baseline file.