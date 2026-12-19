"use client";

import React, { useMemo } from "react";
import { useFinancialStore, CashflowSubTab } from "@/context/financial-store";
import { IncomeItem } from "@/lib/fna/types";
import { formatCurrency, generateId } from "@/lib/utils";
import { ExpenseTrackerView } from "../ExpenseTrackerView";
import { FormulaKey } from "../FormulaModal";
import { NumericInput } from "../ui/NumericInput";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { WorkspaceStepper, StepperItem } from "./WorkspaceStepper";
import { GuidedStepFooter } from "./GuidedStepFooter";
import { AutoSaveBadge } from "./AutoSaveBadge";
import {
  Plus,
  Trash2,
  ChevronRight,
  Zap,
  CheckCircle2,
  History,
  ArrowRight,
  Info,
} from "lucide-react";

interface CashflowWorkspaceProps {
  onOpenFormula: (key: FormulaKey) => void;
  onOpenHistory: () => void;
  onLoggedToast: (msg: string) => void;
}

export const CashflowWorkspace: React.FC<CashflowWorkspaceProps> = ({
  onOpenFormula,
  onOpenHistory,
  onLoggedToast,
}) => {
  const {
    profile,
    updateProfile,
    summary,
    currency,
    isPrivacyMode,
    setDashboardFocusArea,
    goToWizardStep,
    cashflowSubTab,
    setCashflowSubTab,
    setIsQuickCheckinOpen,
    logMonthlyCashflow,
    closeMonthAndRollNext,
  } = useFinancialStore();

  const { cashFlow } = summary;
  const isYearly = profile.planningCadence === "yearly";
  const mult = isYearly ? 12 : 1;
  const periodUnit = isYearly ? "/yr" : "/mo";

  const activeMonthYear = profile.activePlanningMonthYear || "2026-08";
  const { activeMonthLabel, nextMonthLabel, isCurrentMonthLogged } = useMemo(() => {
    const [yStr, mStr] = activeMonthYear.split("-");
    const year = parseInt(yStr || "2026", 10);
    const month = parseInt(mStr || "8", 10);
    const activeDate = new Date(year, month - 1, 1);
    let nextMonthNum = month + 1;
    let nextYearNum = year;
    if (nextMonthNum > 12) {
      nextMonthNum = 1;
      nextYearNum += 1;
    }
    const nextDate = new Date(nextYearNum, nextMonthNum - 1, 1);
    const logged = (profile.monthlyLogs || []).some((l) => l.monthYear === activeMonthYear);
    return {
      activeMonthLabel: activeDate.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      nextMonthLabel: nextDate.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      isCurrentMonthLogged: logged,
    };
  }, [activeMonthYear, profile.monthlyLogs]);

  // Single-pass expense classification (memoized)
  const { needsMonthly, wantsMonthly, needsCount, wantsCount } = useMemo(() => {
    let needs = 0;
    let wants = 0;
    let nCount = 0;
    let wCount = 0;
    for (const exp of profile.expenses) {
      const amt = Number(exp.monthlyAmount) || 0;
      if (exp.isEssential) {
        needs += amt;
        nCount += 1;
      } else {
        wants += amt;
        wCount += 1;
      }
    }
    return {
      needsMonthly: needs,
      wantsMonthly: wants,
      needsCount: nCount,
      wantsCount: wCount,
    };
  }, [profile.expenses]);

  const effectiveNeeds = profile.expenses.some((e) => e.isEssential)
    ? needsMonthly
    : cashFlow.essentialMonthlyExpenses;
  const effectiveWants = Math.max(0, cashFlow.totalMonthlyExpenses - effectiveNeeds);

  // Exact reconciliation against engine.ts (income - expenses = monthlyNetSavings, pre-DCA)
  const totalIncome = cashFlow.totalMonthlyIncome;
  const hasIncome = totalIncome > 0;
  const actualSurplus = cashFlow.monthlyNetSavings;
  const isDeficit = actualSurplus < 0;

  const needsPct = hasIncome ? Math.round((effectiveNeeds / totalIncome) * 100) : 0;
  const wantsPct = hasIncome ? Math.round((effectiveWants / totalIncome) * 100) : 0;
  const savingsPct = hasIncome ? Math.max(0, Math.round((actualSurplus / totalIncome) * 100)) : 0;

  // Target values (50 / 30 / 20)
  const targetNeedsAmt = Math.round(totalIncome * 0.5);
  const targetWantsAmt = Math.round(totalIncome * 0.3);
  const targetSavingsAmt = Math.round(totalIncome * 0.2);

  // DCA deployment inside the available surplus
  const dcaCommitted = cashFlow.totalMonthlyDCAInvestments;
  const unallocatedCash = actualSurplus - dcaCommitted;

  // Income form handlers (auto-save via store)
  const handleAddIncome = () => {
    const newItem: IncomeItem = {
      id: generateId("inc"),
      category: "employment",
      description: "",
      monthlyAmount: 0,
    };
    updateProfile((p) => ({ ...p, incomes: [...p.incomes, newItem] }));
  };

  const handleUpdateIncome = (id: string, updates: Partial<IncomeItem>) => {
    updateProfile((p) => ({
      ...p,
      incomes: p.incomes.map((i) => (i.id === id ? { ...i, ...updates } : i)),
    }));
  };

  const handleRemoveIncome = (id: string) => {
    updateProfile((p) => ({
      ...p,
      incomes: p.incomes.filter((i) => i.id !== id),
    }));
  };

  const incomeRevisionKey = useMemo(
    () => profile.incomes.map((i) => `${i.id}:${i.description}:${i.monthlyAmount}`).join("|"),
    [profile.incomes]
  );

  const steps: StepperItem[] = [
    {
      id: "split",
      stepNumber: 1,
      label: "Paycheck Split & Calculations",
      shortLabel: "Income & Budget",
      isComplete: profile.incomes.length > 0 && hasIncome,
    },
    {
      id: "audit",
      stepNumber: 2,
      label: "Spending Audit & Bills",
      shortLabel: "Expenses",
      count: profile.expenses.length,
      isComplete: profile.expenses.length > 0,
    },
    {
      id: "history",
      stepNumber: 3,
      label: "Check-In & Past Logs",
      shortLabel: "Check-In",
      count: profile.monthlyLogs?.length || 0,
      isComplete: isCurrentMonthLogged,
    },
  ];

  const getVarianceBadge = (
    actualPct: number,
    targetPct: number,
    isSavingsCategory: boolean
  ) => {
    if (!hasIncome) {
      return { text: "No income", cls: "text-fna-muted" };
    }
    const diff = actualPct - targetPct;
    if (isSavingsCategory) {
      if (isDeficit) return { text: "Deficit", cls: "text-[#D9534F]" };
      if (diff >= 0) return { text: `+${diff}% vs target`, cls: "text-[#16A47B]" };
      return { text: `${diff}% below target`, cls: "text-[#C77E20] dark:text-[#F0A44B]" };
    }
    if (diff <= 0) return { text: diff === 0 ? "On target" : `${diff}% within target`, cls: "text-[#16A47B]" };
    return { text: `+${diff}% above target`, cls: diff > 15 ? "text-[#D9534F]" : "text-[#C77E20] dark:text-[#F0A44B]" };
  };

  const needsVar = getVarianceBadge(needsPct, 50, false);
  const wantsVar = getVarianceBadge(wantsPct, 30, false);
  const saveVar = getVarianceBadge(savingsPct, 20, true);

  // Stacked allocation bar widths (safely normalized so bar never overflows 100%)
  const rawTotalSpentAndSaved = Math.max(1, needsPct + wantsPct + savingsPct);
  const barScale = needsPct + wantsPct + savingsPct > 100 ? 100 / rawTotalSpentAndSaved : 1;

  const sortedLogs = useMemo(
    () => (profile.monthlyLogs || []).slice().reverse(),
    [profile.monthlyLogs]
  );

  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-150">
      {/* A. Compact Workspace Header */}
      <WorkspaceHeader
        title="Monthly Cashflow & Spending"
        description="Enter your take-home income, review your calculated surplus, and keep spending balanced."
        periodLabel={isYearly ? `${new Date().getFullYear()} · Annual` : `${activeMonthLabel} · Monthly`}
        onBack={() => setDashboardFocusArea("hub")}
        onOpenFormula={() => onOpenFormula("savings_rate")}
        onOpenWizard={() => goToWizardStep(2, "cashflow")}
        wizardLabel="Wizard Step 2"
      />

      {/* B. Guided 3-Step Workflow Navigation */}
      <WorkspaceStepper
        steps={steps}
        activeStepId={cashflowSubTab}
        onSelectStep={(id) => setCashflowSubTab(id as CashflowSubTab)}
        ariaLabel="Cashflow workflow steps"
      />

      {/* ===================================================================== */}
      {/* STEP 1: INPUT -> CALCULATION -> ANALYSIS -> ACTION                    */}
      {/* ===================================================================== */}
      {cashflowSubTab === "split" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT COLUMN (DOM 1st on Mobile): C. YOUR MONTHLY INCOME (EDITABLE FORM) */}
            <section aria-label="Your Monthly Income" className="lg:col-span-5 form-panel p-4 sm:p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold tracking-tight text-fna-text">
                    Your Monthly Income
                  </h2>
                  <p className="text-xs text-fna-subtext mt-0.5 leading-relaxed">
                    Enter your monthly take-home income to calculate your available spending and savings.
                  </p>
                </div>
                <AutoSaveBadge revisionKey={incomeRevisionKey} />
              </div>

              {profile.incomes.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-fna-border bg-fna-surface/40 text-center space-y-2">
                  <p className="text-xs text-fna-subtext">No income streams added yet.</p>
                  <button
                    type="button"
                    onClick={handleAddIncome}
                    className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Income Stream</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {profile.incomes.map((inc, idx) => (
                    <div
                      key={inc.id}
                      className="space-y-1.5 pb-3 border-b border-fna-border last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={`income-name-${inc.id}`}
                          className="text-[11px] font-medium text-fna-subtext"
                        >
                          {idx === 0 ? "Primary Income Source" : `Income Stream ${idx + 1}`}
                        </label>
                        <button
                          type="button"
                          onClick={() => handleRemoveIncome(inc.id)}
                          className="p-1 rounded-md text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer"
                          title="Remove income stream"
                          aria-label={`Remove ${inc.description || "income stream"}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          id={`income-name-${inc.id}`}
                          type="text"
                          value={inc.description}
                          onChange={(e) => handleUpdateIncome(inc.id, { description: e.target.value })}
                          placeholder="e.g. Monthly Base Salary"
                          className="sm:col-span-7 form-input px-3 py-2 text-xs font-medium min-h-[38px]"
                        />

                        <div className="sm:col-span-5 relative flex items-center">
                          <span className="absolute left-3 text-[11px] font-medium text-fna-muted pointer-events-none select-none">
                            {currency}
                          </span>
                          <NumericInput
                            aria-label={`Monthly amount for ${inc.description || `income stream ${idx + 1}`}`}
                            value={inc.monthlyAmount}
                            onChange={(val) => handleUpdateIncome(inc.id, { monthlyAmount: Math.max(0, val) })}
                            placeholder="0"
                            className="form-input w-full pl-11 pr-3 py-2 text-xs font-semibold tabular-nums text-right min-h-[38px]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-1 flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleAddIncome}
                  className="btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Income Stream</span>
                </button>

                {isYearly && (
                  <span className="text-[11px] text-fna-muted tabular-nums">
                    Annualised: {formatCurrency(totalIncome * 12, currency, 0, isPrivacyMode)}/yr
                  </span>
                )}
              </div>
            </section>

            {/* RIGHT COLUMN: D. CALCULATED SUMMARY -> E. BUDGET ALLOCATION -> F. EXPENSE NAV */}
            <div className="lg:col-span-7 space-y-4">
              {/* D. Monthly Cashflow Summary (FLAT READ-ONLY SURFACE) */}
              <section aria-label="Monthly Cashflow Summary" className="calc-panel p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wider text-fna-subtext">
                    {isYearly ? "Annual Cashflow Summary" : "Monthly Cashflow Summary"}
                  </h2>
                  <span className="text-[10px] font-medium text-fna-muted">
                    Calculated automatically
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-3">
                  <div>
                    <span className="text-[11px] text-fna-subtext block">Income</span>
                    <span className="text-base sm:text-lg font-semibold tabular-nums text-fna-text mt-0.5 block">
                      {formatCurrency(totalIncome * mult, currency, 0, isPrivacyMode)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-fna-subtext block">Expenses</span>
                    <span className="text-base sm:text-lg font-semibold tabular-nums text-[#C77E20] dark:text-[#F0A44B] mt-0.5 block">
                      {formatCurrency(cashFlow.totalMonthlyExpenses * mult, currency, 0, isPrivacyMode)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-fna-subtext block">
                      {isDeficit ? "Deficit" : "Available Surplus"}
                    </span>
                    <span
                      className={`text-base sm:text-lg font-semibold tabular-nums mt-0.5 block ${
                        isDeficit ? "text-[#D9534F]" : "text-[#16A47B]"
                      }`}
                    >
                      {isDeficit ? "-" : ""}
                      {formatCurrency(Math.abs(actualSurplus) * mult, currency, 0, isPrivacyMode)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] text-fna-subtext block">Savings Rate</span>
                    <span
                      className={`text-base sm:text-lg font-semibold tabular-nums mt-0.5 block ${
                        isDeficit
                          ? "text-[#D9534F]"
                          : cashFlow.savingsRatePercentage >= 20
                          ? "text-[#16A47B]"
                          : "text-fna-text"
                      }`}
                    >
                      {cashFlow.savingsRatePercentage}%
                    </span>
                  </div>
                </div>

                {isDeficit && (
                  <p className="text-[11px] text-[#D9534F] pt-2 border-t border-fna-border flex items-start gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      Your expenses exceed income by {formatCurrency(Math.abs(actualSurplus) * mult, currency, 0, isPrivacyMode)}
                      {periodUnit}. Review your expenses in Step 2 to restore a positive surplus.
                    </span>
                  </p>
                )}

                {!hasIncome && !isDeficit && (
                  <p className="text-[11px] text-fna-subtext pt-2 border-t border-fna-border">
                    Add your monthly take-home income on the left to calculate your surplus and savings rate.
                  </p>
                )}
              </section>

              {/* E. Monthly Budget Allocation — 50 / 30 / 20 Target vs Actual */}
              <section aria-label="Monthly Budget Allocation" className="calc-panel p-4 sm:p-5 space-y-4">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <h2 className="text-[11px] font-semibold uppercase tracking-wider text-fna-subtext">
                    {isYearly ? "Annual Budget Allocation (50/30/20)" : "Monthly Budget Allocation (50/30/20)"}
                  </h2>
                  <span className="text-[11px] text-fna-muted tabular-nums">
                    Target: 50% · 30% · 20%
                  </span>
                </div>

                {/* Actual Stacked Bar */}
                <div className="space-y-1.5">
                  <div className="w-full h-2.5 rounded-full bg-fna-card border border-fna-border overflow-hidden flex">
                    {hasIncome ? (
                      <>
                        <div
                          className="h-full bg-[#F0A44B] transition-all duration-300"
                          style={{ width: `${Math.max(0, needsPct * barScale)}%` }}
                          title={`Needs: ${needsPct}%`}
                        />
                        <div
                          className="h-full bg-[#5148D8] transition-all duration-300"
                          style={{ width: `${Math.max(0, wantsPct * barScale)}%` }}
                          title={`Wants: ${wantsPct}%`}
                        />
                        {actualSurplus > 0 && (
                          <div
                            className="h-full bg-[#16A47B] transition-all duration-300"
                            style={{ width: `${Math.max(0, savingsPct * barScale)}%` }}
                            title={`Savings / Investments: ${savingsPct}%`}
                          />
                        )}
                      </>
                    ) : (
                      <div className="h-full w-full bg-fna-border/40" />
                    )}
                  </div>

                  {/* Subtle Target Reference Markers */}
                  <div className="relative h-2 text-[9px] text-fna-muted select-none">
                    <span className="absolute left-[50%] -translate-x-1/2">50%</span>
                    <span className="absolute left-[80%] -translate-x-1/2">80%</span>
                  </div>
                </div>

                {/* Category Comparison Rows */}
                <div className="divide-y divide-fna-border border-t border-fna-border">
                  {/* Needs */}
                  <div className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#F0A44B] shrink-0" />
                      <div className="min-w-0">
                        <span className="font-semibold text-fna-text block">Needs</span>
                        <span className="text-[11px] text-fna-muted tabular-nums">
                          Target 50% ({formatCurrency(targetNeedsAmt * mult, currency, 0, isPrivacyMode)})
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <span className="font-semibold text-fna-text block">
                        {needsPct}% · {formatCurrency(effectiveNeeds * mult, currency, 0, isPrivacyMode)}
                      </span>
                      <span className={`text-[11px] font-medium ${needsVar.cls}`}>{needsVar.text}</span>
                    </div>
                  </div>

                  {/* Wants */}
                  <div className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5148D8] shrink-0" />
                      <div className="min-w-0">
                        <span className="font-semibold text-fna-text block">Wants</span>
                        <span className="text-[11px] text-fna-muted tabular-nums">
                          Target 30% ({formatCurrency(targetWantsAmt * mult, currency, 0, isPrivacyMode)})
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <span className="font-semibold text-fna-text block">
                        {wantsPct}% · {formatCurrency(effectiveWants * mult, currency, 0, isPrivacyMode)}
                      </span>
                      <span className={`text-[11px] font-medium ${wantsVar.cls}`}>{wantsVar.text}</span>
                    </div>
                  </div>

                  {/* Savings / Investments (Pre-DCA Surplus reconciled to 100%) */}
                  <div className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#16A47B] shrink-0" />
                      <div className="min-w-0">
                        <span className="font-semibold text-fna-text block">Savings / Investments</span>
                        <span className="text-[11px] text-fna-muted tabular-nums">
                          Target 20% ({formatCurrency(targetSavingsAmt * mult, currency, 0, isPrivacyMode)})
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <span className={`font-semibold block ${isDeficit ? "text-[#D9534F]" : "text-fna-text"}`}>
                        {savingsPct}% · {isDeficit ? "-" : ""}
                        {formatCurrency(Math.abs(actualSurplus) * mult, currency, 0, isPrivacyMode)}
                      </span>
                      <span className={`text-[11px] font-medium ${saveVar.cls}`}>{saveVar.text}</span>
                    </div>
                  </div>
                </div>

                {/* Transparent DCA Allocation Footnote */}
                {dcaCommitted > 0 && (
                  <div className="pt-2.5 border-t border-fna-border text-[11px] text-fna-subtext flex items-start gap-1.5 leading-relaxed">
                    <Info className="w-3.5 h-3.5 text-fna-muted shrink-0 mt-0.5" />
                    <span className="tabular-nums">
                      {unallocatedCash >= 0 ? (
                        <>
                          Of your {formatCurrency(Math.max(0, actualSurplus) * mult, currency, 0, isPrivacyMode)}
                          {periodUnit} surplus,{" "}
                          <strong className="text-fna-text font-medium">
                            {formatCurrency(dcaCommitted * mult, currency, 0, isPrivacyMode)}
                          </strong>{" "}
                          is planned for monthly DCA and{" "}
                          <strong className="text-fna-text font-medium">
                            {formatCurrency(unallocatedCash * mult, currency, 0, isPrivacyMode)}
                          </strong>{" "}
                          remains unallocated cash.
                        </>
                      ) : (
                        <>
                          Your planned DCA ({formatCurrency(dcaCommitted * mult, currency, 0, isPrivacyMode)}
                          {periodUnit}) exceeds your available surplus by{" "}
                          <strong className="text-[#D9534F] font-medium">
                            {formatCurrency(Math.abs(unallocatedCash) * mult, currency, 0, isPrivacyMode)}
                          </strong>
                          . Adjust DCA in Wealth or review expenses in Step 2.
                        </>
                      )}
                    </span>
                  </div>
                )}
              </section>

              {/* F. Spending Audit & Bills Summary + Explicit Navigation Action */}
              <button
                type="button"
                onClick={() => setCashflowSubTab("audit")}
                className="nav-action-row w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer group"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-semibold text-fna-text">
                    Manage Monthly Expenses
                  </div>
                  <p className="text-[11px] text-fna-subtext tabular-nums truncate">
                    Needs {formatCurrency(effectiveNeeds, currency, 0, isPrivacyMode)} ({needsCount}) · Wants{" "}
                    {formatCurrency(effectiveWants, currency, 0, isPrivacyMode)} ({wantsCount}) ·{" "}
                    {profile.expenses.length} active {profile.expenses.length === 1 ? "item" : "items"}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-[#5148D8] dark:text-[#9892F2] shrink-0">
                  <span className="hidden sm:inline">Audit</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            </div>
          </div>

          <GuidedStepFooter
            helperText="Step 1 of 3 · Income & budget overview"
            nextLabel="Continue to Spending Audit & Bills"
            onNext={() => setCashflowSubTab("audit")}
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* STEP 2: SPENDING AUDIT & BILLS                                        */}
      {/* ===================================================================== */}
      {cashflowSubTab === "audit" && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <ExpenseTrackerView />

          <GuidedStepFooter
            backLabel="Back to Income & Budget"
            onBack={() => setCashflowSubTab("split")}
            nextLabel="Continue to Check-In & Past Logs"
            onNext={() => setCashflowSubTab("history")}
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* STEP 3: CHECK-IN & PAST LOGS                                          */}
      {/* ===================================================================== */}
      {cashflowSubTab === "history" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* Active Month Check-In Status & Primary Action */}
          <div className="form-panel p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-semibold text-fna-text">
                  {activeMonthLabel} Monthly Check-In
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${
                    isCurrentMonthLogged ? "status-pill-success" : "status-pill-warning"
                  }`}
                >
                  {isCurrentMonthLogged ? "Snapshot Logged" : "Pending Check-In"}
                </span>
              </div>
              <p className="text-xs text-fna-subtext leading-relaxed">
                Confirm your actual income, bills, and savings for {activeMonthLabel}, then archive or roll forward to{" "}
                {nextMonthLabel}.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <button
                type="button"
                onClick={() => {
                  logMonthlyCashflow();
                  onLoggedToast(`Recorded ${activeMonthLabel} snapshot.`);
                }}
                className="btn-secondary px-3 py-2 text-xs cursor-pointer"
              >
                Log Snapshot
              </button>

              <button
                type="button"
                onClick={() => {
                  closeMonthAndRollNext();
                  onLoggedToast(`Closed ${activeMonthLabel} & rolled to ${nextMonthLabel}.`);
                }}
                className="btn-secondary px-3 py-2 text-xs cursor-pointer"
              >
                Close &amp; Roll Month
              </button>

              <button
                type="button"
                onClick={() => setIsQuickCheckinOpen(true)}
                className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Complete Check-In</span>
              </button>
            </div>
          </div>

          {/* Read-Only Historical Records */}
          <section aria-label="Archived Monthly Snapshots" className="calc-panel p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-fna-subtext flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                <span>Past Monthly Logs ({sortedLogs.length})</span>
              </h3>
              <button
                type="button"
                onClick={onOpenHistory}
                className="text-xs font-medium text-[#5148D8] dark:text-[#9892F2] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Open Full History</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {sortedLogs.length === 0 ? (
              <div className="p-6 text-center text-xs text-fna-muted border border-dashed border-fna-border rounded-xl bg-fna-card">
                No monthly snapshots archived yet. Click &ldquo;Log Snapshot&rdquo; or &ldquo;Complete Check-In&rdquo; above to save your first record.
              </div>
            ) : (
              <div className="divide-y divide-fna-border border border-fna-border rounded-xl bg-fna-card overflow-hidden">
                {sortedLogs.map((log) => (
                  <div
                    key={log.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16A47B] shrink-0" />
                        <span className="font-semibold text-fna-text truncate">
                          {log.monthLabel || log.monthYear}
                        </span>
                      </div>
                      <p className="text-[11px] text-fna-muted truncate pl-5.5 mt-0.5">
                        {log.keyNotes || "Monthly snapshot"}
                      </p>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <span
                        className={`font-semibold block ${
                          log.netSavings >= 0 ? "text-[#16A47B]" : "text-[#D9534F]"
                        }`}
                      >
                        {log.netSavings >= 0 ? "+" : "-"}
                        {formatCurrency(Math.abs(log.netSavings), currency, 0, isPrivacyMode)}
                      </span>
                      <span className="text-[11px] text-fna-muted">{log.savingsRatePercentage}% saved</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <GuidedStepFooter
            backLabel="Back to Spending Audit"
            onBack={() => setCashflowSubTab("audit")}
            nextLabel="Done · Return to Overview"
            onNext={() => setDashboardFocusArea("hub")}
            isFinish
          />
        </div>
      )}
    </div>
  );
};
