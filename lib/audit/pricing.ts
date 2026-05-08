export type ToolId =
  | "cursor"
  | "github_copilot"
  | "claude"
  | "chatgpt"
  | "anthropic_api"
  | "openai_api"
  | "gemini"
  | "windsurf";

export type UseCase =
  | "engineering"
  | "product"
  | "marketing"
  | "design"
  | "research"
  | "support"
  | "sales"
  | "operations";

export type PlanDefinition = {
  id: string;
  label: string;
  monthlyPrice: number | null;
  minSeats?: number;
};

export type ToolDefinition = {
  id: ToolId;
  name: string;
  plans: PlanDefinition[];
  defaultPlanId: string;
};

// Hardcoded from PRICING_DATA.md (Day 1 research).
export const TOOL_PRICING: ToolDefinition[] = [
  {
    id: "cursor",
    name: "Cursor",
    defaultPlanId: "pro",
    plans: [
      { id: "hobby", label: "Hobby", monthlyPrice: 0 },
      { id: "pro", label: "Pro", monthlyPrice: 20 },
      { id: "teams", label: "Teams (Business)", monthlyPrice: 40, minSeats: 2 },
      { id: "enterprise", label: "Enterprise", monthlyPrice: null, minSeats: 5 },
    ],
  },
  {
    id: "github_copilot",
    name: "GitHub Copilot",
    defaultPlanId: "pro",
    plans: [
      { id: "free", label: "Free", monthlyPrice: 0 },
      { id: "pro", label: "Pro", monthlyPrice: 10 },
      { id: "business", label: "Business", monthlyPrice: 19, minSeats: 2 },
      { id: "enterprise", label: "Enterprise", monthlyPrice: 39, minSeats: 2 },
    ],
  },
  {
    id: "claude",
    name: "Claude",
    defaultPlanId: "pro",
    plans: [
      { id: "free", label: "Free", monthlyPrice: 0 },
      { id: "pro", label: "Pro", monthlyPrice: 20 },
      { id: "max", label: "Max", monthlyPrice: 100 },
      { id: "team", label: "Team", monthlyPrice: null, minSeats: 2 },
    ],
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    defaultPlanId: "plus",
    plans: [
      { id: "free", label: "Free", monthlyPrice: 0 },
      { id: "plus", label: "Plus", monthlyPrice: 20 },
      { id: "pro", label: "Pro", monthlyPrice: 100 },
      { id: "business", label: "Business", monthlyPrice: 30, minSeats: 2 },
      { id: "enterprise", label: "Enterprise", monthlyPrice: null, minSeats: 5 },
    ],
  },
  {
    id: "anthropic_api",
    name: "Anthropic API Direct",
    defaultPlanId: "sonnet_4_6",
    plans: [
      { id: "haiku_4_5", label: "Claude Haiku 4.5 ($1/$5 per 1M tokens)", monthlyPrice: 12 },
      { id: "sonnet_4_6", label: "Claude Sonnet 4.6 ($3/$15 per 1M tokens)", monthlyPrice: 36 },
      { id: "opus_4_7", label: "Claude Opus 4.7 ($5/$25 per 1M tokens)", monthlyPrice: 60 },
    ],
  },
  {
    id: "openai_api",
    name: "OpenAI API Direct",
    defaultPlanId: "gpt_5_4",
    plans: [
      { id: "gpt_5_4_mini", label: "GPT-5.4 mini ($0.75/$4.5 per 1M tokens)", monthlyPrice: 10 },
      { id: "gpt_5_4", label: "GPT-5.4 ($2.5/$15 per 1M tokens)", monthlyPrice: 30 },
      { id: "gpt_5_5", label: "GPT-5.5 ($5/$30 per 1M tokens)", monthlyPrice: 60 },
    ],
  },
  {
    id: "gemini",
    name: "Gemini",
    defaultPlanId: "pro",
    plans: [
      { id: "free", label: "Free", monthlyPrice: 0 },
      { id: "pro", label: "Google AI Pro", monthlyPrice: 19.99 },
      { id: "ultra", label: "Google AI Ultra", monthlyPrice: 249.99 },
    ],
  },
  {
    id: "windsurf",
    name: "Windsurf",
    defaultPlanId: "pro",
    plans: [
      { id: "free", label: "Free", monthlyPrice: 0 },
      { id: "pro", label: "Pro", monthlyPrice: 20 },
      { id: "teams", label: "Teams", monthlyPrice: 40, minSeats: 2 },
      { id: "enterprise", label: "Enterprise", monthlyPrice: null, minSeats: 5 },
    ],
  },
];

export const USE_CASES: Array<{ value: UseCase; label: string }> = [
  { value: "engineering", label: "Engineering" },
  { value: "product", label: "Product" },
  { value: "marketing", label: "Marketing" },
  { value: "design", label: "Design" },
  { value: "research", label: "Research" },
  { value: "support", label: "Support" },
  { value: "sales", label: "Sales" },
  { value: "operations", label: "Operations" },
];

export function getToolDefinition(toolId: ToolId): ToolDefinition {
  const tool = TOOL_PRICING.find((item) => item.id === toolId);
  if (!tool) {
    throw new Error(`Unknown tool id: ${toolId}`);
  }
  return tool;
}
