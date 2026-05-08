import type { ToolId, UseCase } from "@/lib/audit/pricing";

export type PricingLineItem = {
  toolId: ToolId;
  toolName: string;
  planId: string;
  planName: string;
  monthlyCostPerSeat: number | null;
  seats: number;
  monthlySpend: number;
};

export type AuditInput = {
  companyName: string;
  useCase: UseCase;
  lineItems: PricingLineItem[];
};

export type AuditFinding = {
  type:
    | "wrong-plan-detection"
    | "cheaper-plan-same-vendor"
    | "cheaper-alternative-tool"
    | "credits-opportunity";
  title: string;
  detail: string;
  savingsEstimateMonthly: number;
};

export type AuditOutput = {
  totalMonthlySpend: number;
  findings: AuditFinding[];
  optimizedMonthlySpend: number;
  potentialSavingsMonthly: number;
  summary: string;
};
