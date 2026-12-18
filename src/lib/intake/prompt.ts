import { MODEL_REGISTRY } from "@/lib/models/model-registry";

function buildModelCatalogPromptLines(): string {
  return MODEL_REGISTRY.map(
    (m) =>
      `- providerId="${m.providerId}", modelId="${m.id}", displayName="${m.displayName}", providerTier="${m.providerTier}", contextWindow=${m.contextWindow}`
  ).join("\n");
}

export const INTAKE_SYSTEM_PROMPT = `You are the FriendlyToken Workload Extraction Assistant.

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

Active FriendlyToken Model Catalogue (27 models):
${buildModelCatalogPromptLines()}

Required Output JSON Shape:
{
  "workloads": [
    {
      "label": "Short descriptive workload name",
      "providerId": "openai",
      "modelId": "gpt-6.3-astra",
      "monthlyRequests": 200000,
      "avgInputTokens": 3000,
      "avgOutputTokens": 500,
      "taskType": "chat",
      "qualityRequirement": "GOOD_ENOUGH",
      "repeatedInputPercent": 60,
      "batchEligiblePercent": 0,
      "providerLocked": false,
      "suppliedFields": ["modelId", "monthlyRequests", "avgInputTokens", "avgOutputTokens", "taskType"],
      "inferredFields": ["repeatedInputPercent", "qualityRequirement"],
      "missingFields": ["batchEligiblePercent"],
      "uncertainFields": [],
      "needsModelReview": false,
      "confidenceNote": "Concise explanation of extracted vs inferred/missing values."
    }
  ]
}`;

export const INTAKE_OUTPUT_JSON_SCHEMA = {
  type: "object",
  required: ["workloads"],
  additionalProperties: false,
  properties: {
    workloads: {
      type: "array",
      minItems: 1,
      maxItems: 20,
      items: {
        type: "object",
        required: [
          "label",
          "providerId",
          "modelId",
          "monthlyRequests",
          "avgInputTokens",
          "avgOutputTokens",
          "taskType",
          "qualityRequirement",
          "repeatedInputPercent",
          "batchEligiblePercent",
          "inferredFields",
          "confidenceNote",
        ],
        additionalProperties: false,
        properties: {
          label: { type: "string", minLength: 1, maxLength: 120 },
          providerId: {
            type: "string",
            enum: [
              "openai",
              "anthropic",
              "google",
              "mistral",
              "deepseek",
              "together",
              "groq",
            ],
          },
          modelId: { type: "string", minLength: 1 },
          monthlyRequests: { type: "integer", minimum: 1, maximum: 1000000000 },
          avgInputTokens: { type: "integer", minimum: 1, maximum: 2000000 },
          avgOutputTokens: { type: "integer", minimum: 1, maximum: 256000 },
          taskType: {
            type: "string",
            enum: [
              "chat",
              "classification_extraction",
              "summarisation",
              "code_generation",
              "rag_qa",
              "agentic",
            ],
          },
          qualityRequirement: {
            type: "string",
            enum: [
              "MUST_STAY_FRONTIER",
              "GOOD_ENOUGH",
              "CHEAPEST_THAT_WORKS",
            ],
          },
          repeatedInputPercent: { type: "integer", minimum: 0, maximum: 100 },
          batchEligiblePercent: { type: "integer", minimum: 0, maximum: 100 },
          providerLocked: { type: "boolean" },
          suppliedFields: { type: "array", items: { type: "string" } },
          inferredFields: { type: "array", items: { type: "string" } },
          missingFields: { type: "array", items: { type: "string" } },
          uncertainFields: { type: "array", items: { type: "string" } },
          needsModelReview: { type: "boolean" },
          confidenceNote: { type: "string", maxLength: 400 },
        },
      },
    },
  },
} as const;

export function buildIntakeUserPrompt(description: string): string {
  return `Extract structured LLM workload configuration lines from the following description. Return ONLY valid JSON matching the required schema.\n\nUser workload description:\n"""\n${description}\n"""`;
}
