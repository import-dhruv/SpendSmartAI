"use client";

import { useEffect, useMemo, useState } from "react";

import { runAuditRules } from "@/lib/audit/engines";
import { TOOL_PRICING, USE_CASES, type ToolId, type UseCase } from "@/lib/audit/pricing";
import type { AuditOutput, PricingLineItem } from "@/lib/audit/types";

const STORAGE_KEY = "spendsmart-day2-spend-form";

type ToolState = {
  enabled: boolean;
  planId: string;
  seats: number;
  manualMonthlySpend: number;
};

type SpendFormState = {
  companyName: string;
  useCase: UseCase;
  tools: Record<ToolId, ToolState>;
};

function buildInitialState(): SpendFormState {
  const tools = TOOL_PRICING.reduce(
    (acc, tool) => {
      acc[tool.id] = {
        enabled: true,
        planId: tool.defaultPlanId,
        seats: 1,
        manualMonthlySpend: 0,
      };
      return acc;
    },
    {} as Record<ToolId, ToolState>,
  );

  return {
    companyName: "SpendSmart Pilot Co.",
    useCase: "engineering",
    tools,
  };
}

function toLineItems(state: SpendFormState): PricingLineItem[] {
  return TOOL_PRICING.filter((tool) => state.tools[tool.id].enabled).map((tool) => {
    const selectedTool = state.tools[tool.id];
    const selectedPlan = tool.plans.find((plan) => plan.id === selectedTool.planId) ?? tool.plans[0];
    const monthlyCostPerSeat = selectedPlan.monthlyPrice;
    const monthlySpend =
      monthlyCostPerSeat !== null
        ? monthlyCostPerSeat * selectedTool.seats
        : selectedTool.manualMonthlySpend;

    return {
      toolId: tool.id,
      toolName: tool.name,
      planId: selectedPlan.id,
      planName: selectedPlan.label,
      monthlyCostPerSeat,
      seats: selectedTool.seats,
      monthlySpend,
    };
  });
}

export function SpendForm() {
  const [state, setState] = useState<SpendFormState>(() => buildInitialState());
  const [audit, setAudit] = useState<AuditOutput | null>(null);

  useEffect(() => {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (!cached) {
      return;
    }
    try {
      const parsed = JSON.parse(cached) as SpendFormState;
      setState(parsed);
    } catch {
      setState(buildInitialState());
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const lineItems = useMemo(() => toLineItems(state), [state]);
  const totalMonthlySpend = useMemo(
    () => lineItems.reduce((sum, item) => sum + item.monthlySpend, 0),
    [lineItems],
  );

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-xl font-semibold">Spend input form</h2>
        <p className="mt-2 text-sm text-slate-300">
          Configure tool plans, seats, and spend assumptions for all 8 required tools.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm">
            Company name
            <input
              className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
              value={state.companyName}
              onChange={(event) =>
                setState((prev) => ({ ...prev, companyName: event.target.value }))
              }
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Primary use case
            <select
              className="rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
              value={state.useCase}
              onChange={(event) =>
                setState((prev) => ({ ...prev, useCase: event.target.value as UseCase }))
              }
            >
              {USE_CASES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Tools and plans</h3>
          <p className="text-sm text-slate-300">Estimated total: ${totalMonthlySpend.toFixed(2)}/month</p>
        </div>

        <div className="space-y-4">
          {TOOL_PRICING.map((tool) => {
            const value = state.tools[tool.id];
            const selectedPlan = tool.plans.find((plan) => plan.id === value.planId) ?? tool.plans[0];
            const computedSpend =
              selectedPlan.monthlyPrice !== null
                ? selectedPlan.monthlyPrice * value.seats
                : value.manualMonthlySpend;

            return (
              <div key={tool.id} className="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={value.enabled}
                      onChange={(event) =>
                        setState((prev) => ({
                          ...prev,
                          tools: {
                            ...prev.tools,
                            [tool.id]: { ...prev.tools[tool.id], enabled: event.target.checked },
                          },
                        }))
                      }
                    />
                    {tool.name}
                  </label>
                  <span className="text-sm text-slate-300">${computedSpend.toFixed(2)}/month</span>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="flex flex-col gap-2 text-sm">
                    Plan
                    <select
                      className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2"
                      value={value.planId}
                      disabled={!value.enabled}
                      onChange={(event) =>
                        setState((prev) => ({
                          ...prev,
                          tools: {
                            ...prev.tools,
                            [tool.id]: { ...prev.tools[tool.id], planId: event.target.value },
                          },
                        }))
                      }
                    >
                      {tool.plans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                          {plan.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-2 text-sm">
                    Seats
                    <input
                      type="number"
                      min={0}
                      className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2"
                      value={value.seats}
                      disabled={!value.enabled}
                      onChange={(event) =>
                        setState((prev) => ({
                          ...prev,
                          tools: {
                            ...prev.tools,
                            [tool.id]: {
                              ...prev.tools[tool.id],
                              seats: Number(event.target.value || 0),
                            },
                          },
                        }))
                      }
                    />
                  </label>

                  <label className="flex flex-col gap-2 text-sm">
                    Manual monthly spend
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2"
                      value={value.manualMonthlySpend}
                      disabled={!value.enabled || selectedPlan.monthlyPrice !== null}
                      onChange={(event) =>
                        setState((prev) => ({
                          ...prev,
                          tools: {
                            ...prev.tools,
                            [tool.id]: {
                              ...prev.tools[tool.id],
                              manualMonthlySpend: Number(event.target.value || 0),
                            },
                          },
                        }))
                      }
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="mt-5 rounded-md bg-emerald-500 px-4 py-2 font-medium text-slate-950 hover:bg-emerald-400"
          onClick={() =>
            setAudit(
              runAuditRules({
                companyName: state.companyName,
                useCase: state.useCase,
                lineItems,
              }),
            )
          }
        >
          Run audit engine
        </button>
      </section>

      {audit && (
        <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <h3 className="text-lg font-semibold">Audit output</h3>
          <p className="mt-2 text-sm text-slate-300">{audit.summary}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-700 p-3 text-sm">
              <p className="text-slate-400">Current monthly spend</p>
              <p className="mt-1 text-xl font-semibold">${audit.totalMonthlySpend.toFixed(2)}</p>
            </div>
            <div className="rounded-lg border border-slate-700 p-3 text-sm">
              <p className="text-slate-400">Potential savings</p>
              <p className="mt-1 text-xl font-semibold text-emerald-300">
                ${audit.potentialSavingsMonthly.toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-700 p-3 text-sm">
              <p className="text-slate-400">Optimized monthly spend</p>
              <p className="mt-1 text-xl font-semibold">${audit.optimizedMonthlySpend.toFixed(2)}</p>
            </div>
          </div>

          <ul className="mt-4 space-y-2">
            {audit.findings.map((finding, index) => (
              <li key={`${finding.type}-${index}`} className="rounded-md border border-slate-700 p-3 text-sm">
                <p className="font-medium">{finding.title}</p>
                <p className="mt-1 text-slate-300">{finding.detail}</p>
                <p className="mt-1 text-emerald-300">
                  Est. savings: ${finding.savingsEstimateMonthly.toFixed(2)}/month
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
