import type { AuditInput, AuditOutput } from "@/lib/audit/types";

export function runAudit(input: AuditInput): AuditOutput {
  const totalMonthlySpend = input.lineItems.reduce((sum, item) => sum + item.monthlySpend, 0);
  return { totalMonthlySpend, findings: [], optimizedMonthlySpend: totalMonthlySpend, potentialSavingsMonthly: 0, summary: "" };
}
