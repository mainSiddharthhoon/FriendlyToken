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
