import type { AuditInput, AuditOutput } from "@/lib/audit/types";

export function runAudit(input: AuditInput): AuditOutput {
  const totalMonthlySpend = input.lineItems.reduce(
    (sum, item) => sum + item.monthlyCostPerSeat * item.seats,
    0,
  );

  const expensiveTools = input.lineItems.filter(
    (item) => item.monthlyCostPerSeat >= 40,
  );

  const summary =
    expensiveTools.length > 0
      ? `${input.companyName} is spending heavily on ${expensiveTools.length} premium tool(s).`
      : `${input.companyName} has no premium-tier tools in this snapshot.`;

  return {
    totalMonthlySpend,
    expensiveTools,
    summary,
  };
}
