export type OptimizationScenario =
  | "NONE"
  | "CACHING"
  | "BATCH"
  | "CACHING_BATCH";

export type PrimaryStrategy = "NONE" | "DOWNGRADE" | "ROUTING";

export type MonthlySpendBand =
  | "under_500"
  | "500_to_2500"
  | "2500_to_10000"
  | "10000_to_50000"
  | "over_50000";

export interface LeadCaptureFormInput {
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: MonthlySpendBand | "";
  marketingOptIn: boolean;
}

export interface PriceAlertFormInput {
  email: string;
  stackModelIds: string[];
  marketingOptIn: boolean;
}

export const MONTHLY_SPEND_BAND_OPTIONS: readonly {
  value: MonthlySpendBand;
  label: string;
}[] = [
  { value: "under_500", label: "Under $500 / month" },
  { value: "500_to_2500", label: "$500 – $2,500 / month" },
  { value: "2500_to_10000", label: "$2,500 – $10,000 / month" },
  { value: "10000_to_50000", label: "$10,000 – $50,000 / month" },
  { value: "over_50000", label: "$50,000+ / month" },
];

export const PROVIDER_DISPLAY_NAMES: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google Gemini",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  together: "Together AI",
  groq: "Groq",
};
