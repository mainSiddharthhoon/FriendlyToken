import type {
  ModelDefinition,
  ProviderCatalogueGap,
  ProviderId,
} from "../../types/models";

export const RESEARCH_AS_OF_DATE = "2026-12-17" as const;

export const PROVIDER_IDS: readonly ProviderId[] = [
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "together",
  "groq",
] as const;

export const PROVIDER_CATALOGUE_GAPS: readonly ProviderCatalogueGap[] = [
  {
    providerId: "deepseek",
    presentTiers: ["flagship", "small"],
    missingTiers: ["mid"],
    activeModelCount: 2,
    note: "DeepSeek offers two active first-party API models (deepseek-v4-pro and deepseek-flash). No mid-tier model is invented.",
  },
  {
    providerId: "groq",
    presentTiers: ["mid", "small"],
    missingTiers: ["flagship"],
    activeModelCount: 3,
    note: "Groq has no self-serve PAYG flagship model; Llama models were gated to Enterprise-only on 2026-08-16. No flagship is invented.",
  },
];

export const MODEL_REGISTRY: readonly ModelDefinition[] = [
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
    "inputModalities": [
      "text",
      "image",
      "audio"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image",
      "audio",
      "video",
      "documents"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image",
      "audio",
      "video",
      "documents"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image",
      "audio",
      "video",
      "documents"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image",
      "audio",
      "video",
      "pdf"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image",
      "audio",
      "video",
      "pdf"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text",
      "image"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text"
    ],
    "outputModalities": [
      "text"
    ],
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
    "inputModalities": [
      "text"
    ],
    "outputModalities": [
      "text"
    ],
    "documentationUrl": "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    "apiDocumentationUrl": "https://console.groq.com/docs/models",
    "pricingUrl": "https://console.groq.com/docs/models",
    "checkedAt": "2026-12-17"
  }
];

export function getModelById(
  modelId: string,
  providerId?: ProviderId
): ModelDefinition | undefined {
  return MODEL_REGISTRY.find(
    (model) =>
      model.id === modelId &&
      (providerId === undefined || model.providerId === providerId)
  );
}

export function getModelsByProvider(
  providerId: ProviderId
): ModelDefinition[] {
  return MODEL_REGISTRY.filter((model) => model.providerId === providerId);
}
