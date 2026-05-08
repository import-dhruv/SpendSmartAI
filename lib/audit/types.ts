export type PricingLineItem = {
  tool: string;
  plan: string;
  monthlyCostPerSeat: number;
  seats: number;
};

export type AuditInput = {
  companyName: string;
  lineItems: PricingLineItem[];
};

export type AuditOutput = {
  totalMonthlySpend: number;
  expensiveTools: PricingLineItem[];
  summary: string;
};
