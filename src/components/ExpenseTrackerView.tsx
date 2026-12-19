"use client";

import React, { useMemo, useState } from "react";
import { useFinancialStore } from "@/context/financial-store";
import { ExpenseCategory, ExpenseItem } from "@/lib/fna/types";
import { formatCurrency, generateId } from "@/lib/utils";
import {
  EditableSectionHeader,
  CalculatedSectionHeader,
  CurrencyInput,
} from "./workspace/FormField";
import { KeyFigure, KeyFigureGroup } from "./ui/KeyFigure";
import { Plus, Trash2, Scissors } from "lucide-react";
import {
  PieChart as RechartsPie,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const CATEGORY_META: Record<ExpenseCategory, { label: string; color: string }> = {
  housing: { label: "Rent / Housing", color: "#F0A44B" },
  food: { label: "Groceries & Food", color: "#16A47B" },
  dining_out: { label: "Dining Out & Cafes", color: "#E06D96" },
  transport: { label: "Transport & Commute", color: "#4C8BF5" },
  utilities: { label: "Phone & Utilities", color: "#5148D8" },
  subscriptions: { label: "Subscriptions", color: "#8B5CF6" },
  shopping: { label: "Shopping", color: "#D9534F" },
  entertainment: { label: "Social & Fun", color: "#A855F7" },
  insurance: { label: "Insurance Premiums", color: "#0891B2" },
  loans: { label: "Loan Repayments", color: "#E11D48" },
  lifestyle: { label: "General Lifestyle", color: "#778096" },
  other: { label: "Other Bills", color: "#9AA2B2" },
};

export const ExpenseTrackerView: React.FC = () => {
  const { profile, updateProfile, summary, currency, isPrivacyMode } = useFinancialStore();
  const { cashFlow } = summary;

  const [selectedCutbackId, setSelectedCutbackId] = useState<string | null>(null);

  const addQuickExpense = (
    desc: string,
    amount: number,
    cat: ExpenseCategory,
    isEssential: boolean
  ) => {
    const newItem: ExpenseItem = {
      id: generateId("exp"),
      description: desc,
      monthlyAmount: amount,
      category: cat,
      isEssential,
    };
    updateProfile((p) => ({ ...p, expenses: [newItem, ...p.expenses] }));
  };

  const removeExpense = (id: string) => {
    if (selectedCutbackId === id) setSelectedCutbackId(null);
    updateProfile((p) => ({ ...p, expenses: p.expenses.filter((e) => e.id !== id) }));
  };

  const updateExpense = (id: string, updates: Partial<ExpenseItem>) => {
    updateProfile((p) => ({
      ...p,
      expenses: p.expenses.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    }));
  };

  // Single-pass aggregations (memoized to prevent redundant work)
  const { categoryData, needsSpend, wantsSpend } = useMemo(() => {
    const map: Record<string, number> = {};
    let needs = 0;
    let wants = 0;
    for (const e of profile.expenses) {
      const val = Number(e.monthlyAmount) || 0;
      const cat = e.category || "other";
      map[cat] = (map[cat] || 0) + val;
      if (e.isEssential) needs += val;
      else wants += val;
    }
    const sorted = Object.entries(map)
      .filter(([, val]) => val > 0)
      .map(([cat, val]) => {
        const meta = CATEGORY_META[cat as ExpenseCategory] || CATEGORY_META.other;
        return { name: meta.label, category: cat, value: val, color: meta.color };
      })
      .sort((a, b) => b.value - a.value);
    return { categoryData: sorted, needsSpend: needs, wantsSpend: wants };
  }, [profile.expenses]);

  const totalIncome = cashFlow.totalMonthlyIncome;
  const hasIncome = totalIncome > 0;
  const surplus = cashFlow.monthlyNetSavings;
  const isDeficit = surplus < 0;

  const needsPct = hasIncome ? Math.round((needsSpend / totalIncome) * 100) : 0;
  const wantsPct = hasIncome ? Math.round((wantsSpend / totalIncome) * 100) : 0;
  const savingsPct = hasIncome ? Math.max(0, Math.round((surplus / totalIncome) * 100)) : 0;

  const selectedExpense = useMemo(
    () => profile.expenses.find((e) => e.id === selectedCutbackId) || null,
    [profile.expenses, selectedCutbackId]
  );

  const cutbackAmount = selectedExpense ? Number(selectedExpense.monthlyAmount) || 0 : 100;
  const growthRate = Math.max(0.001, (profile.assumptions.investmentReturnRate || 6.5) / 100);
  const calculateFV = (pmt: number, years: number) =>
    Math.round((pmt * 12 * (Math.pow(1 + growthRate, years) - 1)) / growthRate);

  const revisionKey = useMemo(
    () => profile.expenses.map((e) => `${e.id}:${e.description}:${e.monthlyAmount}:${e.isEssential}`).join("|"),
    [profile.expenses]
  );

  return (
    <div className="space-y-5">
      {/* 1. INPUT FIRST: Monthly Expenses Editor */}
      <section aria-label="Monthly Expenses Form" className="form-panel p-4 sm:p-5 space-y-4">
        <EditableSectionHeader
          title={`Your Monthly Expenses (${profile.expenses.length})`}
          description="Classify each bill as a Need or Want so your 50/30/20 allocation updates accurately."
          revisionKey={revisionKey}
          rightSlot={
            <button
              type="button"
              onClick={() => addQuickExpense("", 0, "other", true)}
              className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Expense</span>
            </button>
          }
        />

        {/* 1-Tap Quick Add Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-medium text-fna-muted mr-1">Quick add:</span>
          {[
            { label: "Coffee / Boba", amount: 100, cat: "dining_out" as ExpenseCategory, essential: false },
            { label: "Subscriptions", amount: 35, cat: "subscriptions" as ExpenseCategory, essential: false },
            { label: "Gym Pass", amount: 120, cat: "subscriptions" as ExpenseCategory, essential: false },
            { label: "Food Delivery", amount: 180, cat: "dining_out" as ExpenseCategory, essential: false },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => addQuickExpense(chip.label, chip.amount, chip.cat, chip.essential)}
              className="px-2.5 py-1 rounded-lg bg-fna-surface hover:bg-fna-border/70 text-fna-subtext hover:text-fna-text text-[11px] font-medium transition-colors cursor-pointer"
            >
              + {chip.label} ({currency} {chip.amount})
            </button>
          ))}
        </div>

        {profile.expenses.length === 0 ? (
          <div className="p-5 text-center text-xs text-fna-muted border border-dashed border-fna-border rounded-xl">
            No expenses tracked yet. Click &ldquo;Add Expense&rdquo; or use a quick-add button above.
          </div>
        ) : (
          <div className="divide-y divide-fna-border border-t border-fna-border">
            {profile.expenses.map((exp) => {
              const isSelectedForCutback = selectedCutbackId === exp.id;
              return (
                <div key={exp.id} className="py-3 space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={exp.description}
                      onChange={(e) => updateExpense(exp.id, { description: e.target.value })}
                      placeholder="e.g. Rent, Groceries, Transit"
                      aria-label="Expense description"
                      className="sm:col-span-6 form-input px-3 py-2 text-[13px] font-medium min-h-[40px]"
                    />

                    <select
                      value={exp.isEssential ? "need" : "want"}
                      onChange={(e) => updateExpense(exp.id, { isEssential: e.target.value === "need" })}
                      aria-label={`Classification for ${exp.description || "expense"}`}
                      className="sm:col-span-2 form-input px-2.5 py-2 text-[13px] font-medium min-h-[40px] cursor-pointer"
                    >
                      <option value="need">Need</option>
                      <option value="want">Want</option>
                    </select>

                    <CurrencyInput
                      currency={currency}
                      value={exp.monthlyAmount}
                      onChange={(val) => updateExpense(exp.id, { monthlyAmount: Math.max(0, val) })}
                      placeholder="0"
                      ariaLabel={`Monthly amount for ${exp.description || "expense"}`}
                      className="sm:col-span-3"
                    />

                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeExpense(exp.id)}
                        className="p-2 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer"
                        title="Remove expense"
                        aria-label={`Remove ${exp.description || "expense"}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] px-0.5">
                    <span className="text-fna-muted">
                      {CATEGORY_META[exp.category]?.label || "Other Bills"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedCutbackId(isSelectedForCutback ? null : exp.id)}
                      className={`inline-flex items-center gap-1 font-medium cursor-pointer transition-colors ${
                        isSelectedForCutback
                          ? "text-[#5148D8] dark:text-[#9892F2]"
                          : "text-fna-subtext hover:text-fna-text"
                      }`}
                    >
                      <Scissors className="w-3 h-3" />
                      <span>{isSelectedForCutback ? "Showing cutback impact" : "Test cutback impact"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. CALCULATION SECOND: Flat Read-Only Summary */}
      <section aria-label="Expense Summary" className="calc-panel p-4 sm:p-5 space-y-3">
        <CalculatedSectionHeader
          title="Calculated Spending Summary"
          subtitle={`${needsPct}% Needs · ${wantsPct}% Wants · ${savingsPct}% Surplus`}
        />

        <KeyFigureGroup>
        <div className="bento-2x2">
          <div className="bento-cell">
            <span className="text-[11px] font-medium text-fna-subtext block">Total Needs</span>
            <KeyFigure
              value={needsSpend}
              formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
              isMasked={isPrivacyMode}
              size="hero"
            />
          </div>
          <div className="bento-cell">
            <span className="text-[11px] font-medium text-fna-subtext block">Total Wants</span>
            <KeyFigure
              value={wantsSpend}
              formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
              isMasked={isPrivacyMode}
              size="hero"
            />
          </div>
          <div className="bento-cell">
            <span className="text-[11px] font-medium text-fna-subtext block">Total Expenses</span>
            <KeyFigure
              value={cashFlow.totalMonthlyExpenses}
              formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
              isMasked={isPrivacyMode}
              size="hero"
              tone="warning"
            />
          </div>
          <div className="bento-cell">
            <span className="text-[11px] font-medium text-fna-subtext block">
              {isDeficit ? "Monthly Deficit" : "Remaining Surplus"}
            </span>
            <KeyFigure
              value={Math.abs(surplus)}
              formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
              prefix={isDeficit ? "-" : ""}
              isMasked={isPrivacyMode}
              size="hero"
              tone={isDeficit ? "error" : "success"}
            />
          </div>
        </div>
        </KeyFigureGroup>
      </section>

      {/* 3. ANALYSIS THIRD: Category Breakdown & Cutback Compounding Impact */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section className="lg:col-span-7 surface-card p-4 sm:p-5 space-y-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-fna-subtext">
            Category Breakdown
          </h3>
          {categoryData.length === 0 ? (
            <p className="text-xs text-fna-muted py-6 text-center">Add expenses above to see your category split.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-44 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPie>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={66}
                      paddingAngle={2}
                    >
                      {categoryData.map((entry) => (
                        <Cell key={entry.category} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0];
                          return (
                            <div className="bg-[#171D35] text-white px-2.5 py-1.5 rounded-lg text-xs shadow-lg">
                              <span className="font-medium">{data.name}: </span>
                              <span className="tabular-nums font-semibold">
                                {formatCurrency(Number(data.value), currency, 0, isPrivacyMode)}/mo
                              </span>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>

              <div className="divide-y divide-fna-border max-h-44 overflow-y-auto pr-1">
                {categoryData.map((cat) => (
                  <div key={cat.category} className="flex items-center justify-between text-xs py-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <span className="text-fna-subtext truncate">{cat.name}</span>
                    </div>
                    <span className="font-semibold tabular-nums text-fna-text shrink-0 ml-2">
                      {formatCurrency(cat.value, currency, 0, isPrivacyMode)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 calc-panel p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-fna-subtext flex items-center gap-1.5">
              <Scissors className="w-3.5 h-3.5 text-[#5148D8] dark:text-[#9892F2]" />
              <span>Reinvestment Opportunity</span>
            </h3>
            <p className="text-xs text-fna-subtext leading-relaxed">
              Redirecting{" "}
              <strong className="text-fna-text font-semibold tabular-nums">
                {formatCurrency(cutbackAmount, currency, 0, isPrivacyMode)}/mo
              </strong>
              {selectedExpense?.description ? ` (${selectedExpense.description})` : ""} at{" "}
              {profile.assumptions.investmentReturnRate}% p.a.:
            </p>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[#D5DCE8] dark:divide-[#2A3552] pt-2 border-t border-[#D5DCE8] dark:border-[#2A3552] text-center tabular-nums">
            <div className="px-2">
              <span className="text-[10px] text-fna-muted block">5 Years</span>
              <span className="text-sm font-semibold text-fna-text mt-0.5 block">
                {formatCurrency(calculateFV(cutbackAmount, 5), currency, 0, isPrivacyMode)}
              </span>
            </div>
            <div className="px-2">
              <span className="text-[10px] text-fna-muted block">10 Years</span>
              <span className="text-sm font-semibold text-[#16A47B] mt-0.5 block">
                {formatCurrency(calculateFV(cutbackAmount, 10), currency, 0, isPrivacyMode)}
              </span>
            </div>
            <div className="px-2">
              <span className="text-[10px] text-fna-muted block">20 Years</span>
              <span className="text-sm font-semibold text-[#5148D8] dark:text-[#9892F2] mt-0.5 block">
                {formatCurrency(calculateFV(cutbackAmount, 20), currency, 0, isPrivacyMode)}
              </span>
            </div>
          </div>

          <p className="text-[10px] text-fna-muted">
            Select &ldquo;Test cutback impact&rdquo; on any expense above to model it.
          </p>
        </section>
      </div>
    </div>
  );
};
