import { getToolDefinition, TOOL_PRICING } from "@/lib/audit/pricing";
import type { AuditFinding, AuditInput, AuditOutput, PricingLineItem } from "@/lib/audit/types";

function getCurrentPlanPrice(item: PricingLineItem): number {
  return item.monthlyCostPerSeat ?? (item.seats > 0 ? item.monthlySpend / item.seats : 0);
}

function detectWrongPlan(item: PricingLineItem): AuditFinding[] {
  const planName = item.planName.toLowerCase();
  if (item.seats < 2 && (planName.includes("team") || planName.includes("business"))) {
    return [
      {
        type: "wrong-plan-detection",
        title: `${item.toolName}: team plan likely overkill`,
        detail: `Current seat count is ${item.seats}, but ${item.planName} is usually intended for 2+ seats.`,
        savingsEstimateMonthly: item.monthlySpend * 0.25,
      },
    ];
  }
  return [];
}

function detectCheaperSameVendor(item: PricingLineItem): AuditFinding[] {
  const tool = getToolDefinition(item.toolId);
  const currentPrice = getCurrentPlanPrice(item);
  const cheaper = tool.plans
    .filter((plan) => plan.monthlyPrice !== null && (plan.minSeats ?? 1) <= item.seats)
    .filter((plan) => (plan.monthlyPrice as number) < currentPrice)
    .sort((a, b) => (a.monthlyPrice as number) - (b.monthlyPrice as number))[0];

  if (!cheaper || cheaper.id === item.planId) {
    return [];
  }

  const newMonthlySpend = (cheaper.monthlyPrice as number) * item.seats;
  return [
    {
      type: "cheaper-plan-same-vendor",
      title: `${item.toolName}: cheaper in-plan downgrade available`,
      detail: `Switch from ${item.planName} to ${cheaper.label}.`,
      savingsEstimateMonthly: Math.max(0, item.monthlySpend - newMonthlySpend),
    },
  ];
}

function detectCheaperAlternative(item: PricingLineItem): AuditFinding[] {
  const currentPrice = getCurrentPlanPrice(item);
  const cheapestAlternative = TOOL_PRICING.filter((tool) => tool.id !== item.toolId)
    .flatMap((tool) =>
      tool.plans
        .filter((plan) => plan.monthlyPrice !== null)
        .map((plan) => ({
          toolName: tool.name,
          planName: plan.label,
          planPrice: plan.monthlyPrice as number,
        })),
    )
    .sort((a, b) => a.planPrice - b.planPrice)[0];

  if (!cheapestAlternative || cheapestAlternative.planPrice >= currentPrice) {
    return [];
  }

  const alternativeMonthlySpend = cheapestAlternative.planPrice * item.seats;
  return [
    {
      type: "cheaper-alternative-tool",
      title: `${item.toolName}: cheaper cross-vendor option exists`,
      detail: `Consider ${cheapestAlternative.toolName} (${cheapestAlternative.planName}).`,
      savingsEstimateMonthly: Math.max(0, item.monthlySpend - alternativeMonthlySpend),
    },
  ];
}

function detectCreditsOpportunity(input: AuditInput): AuditFinding[] {
  const hasCursorTeams = input.lineItems.some(
    (item) => item.toolId === "cursor" && item.planId === "teams",
  );
  if (!hasCursorTeams) {
    return [];
  }

  return [
    {
      type: "credits-opportunity",
      title: "Cursor Teams included usage credits",
      detail:
        "Cursor Teams includes usage credits per seat. Use these before expanding to extra paid API volume.",
      savingsEstimateMonthly: 20,
    },
  ];
}

export function runAuditRules(input: AuditInput): AuditOutput {
  const totalMonthlySpend = input.lineItems.reduce((sum, item) => sum + item.monthlySpend, 0);
  const findings = input.lineItems.flatMap((item) => [
    ...detectWrongPlan(item),
    ...detectCheaperSameVendor(item),
    ...detectCheaperAlternative(item),
  ]);

  const allFindings = [...findings, ...detectCreditsOpportunity(input)];
  const potentialSavingsMonthly = allFindings.reduce(
    (sum, finding) => sum + finding.savingsEstimateMonthly,
    0,
  );
  const optimizedMonthlySpend = Math.max(0, totalMonthlySpend - potentialSavingsMonthly);

  const summary =
    allFindings.length > 0
      ? `${input.companyName} (${input.useCase}) has ${allFindings.length} optimization opportunities.`
      : `${input.companyName} (${input.useCase}) has no immediate pricing optimization opportunities.`;

  return {
    totalMonthlySpend,
    findings: allFindings,
    optimizedMonthlySpend,
    potentialSavingsMonthly,
    summary,
  };
}
