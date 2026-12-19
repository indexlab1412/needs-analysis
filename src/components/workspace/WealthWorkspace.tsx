"use client";

import React, { useMemo } from "react";
import { useFinancialStore, NetWorthSubTab } from "@/context/financial-store";
import { AssetItem, LiabilityItem } from "@/lib/fna/types";
import { formatCurrency, generateId } from "@/lib/utils";
import { NetWorthDonut } from "../Charts/NetWorthDonut";
import { LoanRundownChart } from "../Charts/LoanRundownChart";
import { LoanRefinanceView } from "../LoanRefinanceView";
import { InvestmentGrowthChart } from "../Charts/InvestmentGrowthChart";
import { DividendSnowballView } from "../DividendSnowballView";
import { FormulaKey } from "../FormulaModal";
import { NumericInput } from "../ui/NumericInput";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { WorkspaceStepper, StepperItem } from "./WorkspaceStepper";
import { GuidedStepFooter } from "./GuidedStepFooter";
import { AutoSaveBadge } from "./AutoSaveBadge";
import { Wallet, TrendingUp, Plus, Trash2, Calculator } from "lucide-react";

interface WealthWorkspaceProps {
  onOpenFormula: (key: FormulaKey) => void;
  onOpenInvestCalc: () => void;
}

export const WealthWorkspace: React.FC<WealthWorkspaceProps> = ({
  onOpenFormula,
  onOpenInvestCalc,
}) => {
  const {
    profile,
    updateProfile,
    summary,
    currency,
    isPrivacyMode,
    dashboardFocusArea,
    setDashboardFocusArea,
    netWorthSubTab,
    setNetWorthSubTab,
    dashboardInvestSubTab,
    setDashboardInvestSubTab,
    goToWizardStep,
  } = useFinancialStore();

  const {
    netWorth,
    cashFlow,
    investmentGrowthTrajectory,
    loanPayoffTrajectory,
    totalLoanInterestLifetime,
    retirementDetails,
  } = summary;

  const isInvestMode = dashboardFocusArea === "invest";

  // Asset & Liability inline CRUD (auto-save via store)
  const addAsset = () => {
    const item: AssetItem = {
      id: generateId("ast"),
      category: "stocks_funds",
      description: "",
      currentValue: 0,
      isLiquid: false,
      expectedReturnRate: 6.5,
      monthlyContribution: 0,
    };
    updateProfile((p) => ({ ...p, assets: [...p.assets, item] }));
  };

  const updateAsset = (id: string, updates: Partial<AssetItem>) => {
    updateProfile((p) => ({
      ...p,
      assets: p.assets.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    }));
  };

  const removeAsset = (id: string) => {
    updateProfile((p) => ({ ...p, assets: p.assets.filter((a) => a.id !== id) }));
  };

  const addLiability = () => {
    const item: LiabilityItem = {
      id: generateId("lia"),
      category: "personal_loan",
      description: "",
      outstandingBalance: 0,
      monthlyRepayment: 0,
      interestRate: 3.5,
      tenureYearsRemaining: 5,
    };
    updateProfile((p) => ({ ...p, liabilities: [...p.liabilities, item] }));
  };

  const updateLiability = (id: string, updates: Partial<LiabilityItem>) => {
    updateProfile((p) => ({
      ...p,
      liabilities: p.liabilities.map((l) => (l.id === id ? { ...l, ...updates } : l)),
    }));
  };

  const removeLiability = (id: string) => {
    updateProfile((p) => ({ ...p, liabilities: p.liabilities.filter((l) => l.id !== id) }));
  };

  const balanceRevisionKey = useMemo(
    () =>
      [
        ...profile.assets.map((a) => `${a.id}:${a.currentValue}:${a.monthlyContribution}:${a.isLiquid}`),
        ...profile.liabilities.map((l) => `${l.id}:${l.outstandingBalance}:${l.interestRate}:${l.monthlyRepayment}`),
      ].join("|"),
    [profile.assets, profile.liabilities]
  );

  const dcaRevisionKey = useMemo(
    () =>
      profile.assets
        .map((a) => `${a.id}:${a.currentValue}:${a.monthlyContribution}:${a.expectedReturnRate}`)
        .join("|"),
    [profile.assets]
  );

  const netWorthSteps: StepperItem[] = [
    {
      id: "balance_sheet",
      stepNumber: 1,
      label: "Balance Sheet & Allocation",
      shortLabel: "Balance Sheet",
      count: profile.assets.length + profile.liabilities.length,
      isComplete: profile.assets.length > 0,
    },
    {
      id: "rundown",
      stepNumber: 2,
      label: "Loan Run-Down Schedule",
      shortLabel: "Loan Payoff",
      count: profile.liabilities.length,
      isComplete: profile.liabilities.length === 0,
    },
    {
      id: "refinance",
      stepNumber: 3,
      label: "Refinance & Early Payoff",
      shortLabel: "Refinance",
    },
  ];

  const investSteps: StepperItem[] = [
    {
      id: "dca_growth",
      stepNumber: 1,
      label: "Portfolio & DCA Growth",
      shortLabel: "DCA Growth",
      count: profile.assets.length,
      isComplete: cashFlow.totalMonthlyDCAInvestments > 0,
    },
    {
      id: "dividends",
      stepNumber: 2,
      label: "Dividend Snowball",
      shortLabel: "Dividends",
      count: profile.stockHoldings?.length || 0,
      isComplete: (profile.stockHoldings?.length || 0) > 0,
    },
    {
      id: "irr_calc",
      stepNumber: 3,
      label: "Return Calculator (IRR)",
      shortLabel: "IRR Calc",
    },
  ];

  const retirementShortfall = summary.shortfalls.find((s) => s.category === "retirement");

  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-150">
      {/* Compact Header */}
      <WorkspaceHeader
        title={isInvestMode ? "Investments & Wealth Engine" : "Net Worth, Assets & Loans"}
        description={
          isInvestMode
            ? "Manage your investment accounts, monthly DCA contributions, and long-term compounding."
            : "Update your assets and loans to track net worth, debt-to-income ratio, and payoff milestones."
        }
        onBack={() => setDashboardFocusArea("hub")}
        onOpenFormula={() => onOpenFormula(isInvestMode ? "retirement_nest_egg" : "net_worth")}
        onOpenWizard={() => goToWizardStep(3, isInvestMode ? "invest" : "net_worth")}
        wizardLabel="Wizard Step 3"
      />

      {/* Domain Switcher (Net Worth & Loans | Investments & Wealth Engine) */}
      <div className="inline-flex items-center p-1 rounded-xl bg-fna-surface border border-fna-border gap-1">
        <button
          type="button"
          onClick={() => setDashboardFocusArea("net_worth")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
            !isInvestMode
              ? "bg-fna-card text-fna-text shadow-sm"
              : "text-fna-subtext hover:text-fna-text"
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>Net Worth &amp; Loans</span>
        </button>
        <button
          type="button"
          onClick={() => setDashboardFocusArea("invest")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
            isInvestMode
              ? "bg-fna-card text-fna-text shadow-sm"
              : "text-fna-subtext hover:text-fna-text"
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Investments &amp; DCA</span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* NET WORTH & LOANS WORKFLOW                                            */}
      {/* ===================================================================== */}
      {!isInvestMode && (
        <>
          <WorkspaceStepper
            steps={netWorthSteps}
            activeStepId={netWorthSubTab}
            onSelectStep={(id) => setNetWorthSubTab(id as NetWorthSubTab)}
            ariaLabel="Net worth workflow steps"
          />

          {netWorthSubTab === "balance_sheet" && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* INPUT FIRST: Assets & Liabilities Inline Forms */}
                <div className="lg:col-span-6 space-y-4">
                  {/* Assets Form */}
                  <section aria-label="Your Assets" className="form-panel p-4 sm:p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-semibold text-fna-text">
                          Your Assets ({profile.assets.length})
                        </h2>
                        <p className="text-[11px] text-fna-subtext mt-0.5">
                          Bank cash, CPF, investments, and property balances
                        </p>
                      </div>
                      <AutoSaveBadge revisionKey={balanceRevisionKey} />
                    </div>

                    {profile.assets.length === 0 ? (
                      <p className="text-xs text-fna-muted py-4 text-center border border-dashed border-fna-border rounded-xl">
                        No assets added yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-fna-border border-t border-fna-border">
                        {profile.assets.map((ast) => (
                          <div key={ast.id} className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                            <input
                              type="text"
                              value={ast.description}
                              onChange={(e) => updateAsset(ast.id, { description: e.target.value })}
                              placeholder="e.g. High-Yield Bank Account"
                              aria-label="Asset name"
                              className="sm:col-span-5 form-input px-2.5 py-1.5 text-xs font-medium min-h-[36px]"
                            />
                            <select
                              value={ast.isLiquid ? "liquid" : "invested"}
                              onChange={(e) => updateAsset(ast.id, { isLiquid: e.target.value === "liquid" })}
                              aria-label="Asset liquidity"
                              className="sm:col-span-2 form-input px-2 py-1.5 text-[11px] font-medium min-h-[36px] cursor-pointer"
                            >
                              <option value="liquid">Cash</option>
                              <option value="invested">Invested</option>
                            </select>
                            <div className="sm:col-span-4 relative flex items-center">
                              <span className="absolute left-2.5 text-[10px] font-medium text-fna-muted pointer-events-none">
                                {currency}
                              </span>
                              <NumericInput
                                value={ast.currentValue}
                                onChange={(val) => updateAsset(ast.id, { currentValue: Math.max(0, val) })}
                                placeholder="0"
                                aria-label={`Balance for ${ast.description || "asset"}`}
                                className="form-input w-full pl-10 pr-2.5 py-1.5 text-xs font-semibold tabular-nums text-right min-h-[36px]"
                              />
                            </div>
                            <div className="sm:col-span-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() => removeAsset(ast.id)}
                                className="p-1.5 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer"
                                aria-label="Remove asset"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={addAsset}
                      className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Asset</span>
                    </button>
                  </section>

                  {/* Liabilities Form */}
                  <section aria-label="Your Loans and Liabilities" className="form-panel p-4 sm:p-5 space-y-3">
                    <div>
                      <h2 className="text-sm font-semibold text-fna-text">
                        Your Loans &amp; Liabilities ({profile.liabilities.length})
                      </h2>
                      <p className="text-[11px] text-fna-subtext mt-0.5">
                        Outstanding balances, interest rates, and monthly repayments
                      </p>
                    </div>

                    {profile.liabilities.length === 0 ? (
                      <p className="text-xs text-fna-muted py-4 text-center border border-dashed border-fna-border rounded-xl">
                        Zero loans recorded — you are debt-free.
                      </p>
                    ) : (
                      <div className="divide-y divide-fna-border border-t border-fna-border">
                        {profile.liabilities.map((lia) => (
                          <div key={lia.id} className="py-3 space-y-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={lia.description}
                                onChange={(e) => updateLiability(lia.id, { description: e.target.value })}
                                placeholder="e.g. Tuition Loan / Mortgage"
                                aria-label="Loan name"
                                className="flex-1 form-input px-2.5 py-1.5 text-xs font-medium min-h-[36px]"
                              />
                              <button
                                type="button"
                                onClick={() => removeLiability(lia.id)}
                                className="p-1.5 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer"
                                aria-label="Remove loan"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <label className="text-[10px] text-fna-muted block mb-0.5">Balance ({currency})</label>
                                <NumericInput
                                  value={lia.outstandingBalance}
                                  onChange={(val) => updateLiability(lia.id, { outstandingBalance: Math.max(0, val) })}
                                  placeholder="0"
                                  className="form-input w-full px-2 py-1.5 text-xs font-semibold tabular-nums text-right"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-fna-muted block mb-0.5">Rate (% p.a.)</label>
                                <NumericInput
                                  value={lia.interestRate}
                                  onChange={(val) => updateLiability(lia.id, { interestRate: Math.max(0, val) })}
                                  allowDecimals
                                  placeholder="3.5"
                                  className="form-input w-full px-2 py-1.5 text-xs font-semibold tabular-nums text-right"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] text-fna-muted block mb-0.5">Monthly ({currency})</label>
                                <NumericInput
                                  value={lia.monthlyRepayment}
                                  onChange={(val) => updateLiability(lia.id, { monthlyRepayment: Math.max(0, val) })}
                                  placeholder="0"
                                  className="form-input w-full px-2 py-1.5 text-xs font-semibold tabular-nums text-right"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={addLiability}
                      className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Loan</span>
                    </button>
                  </section>
                </div>

                {/* CALCULATION -> ANALYSIS RIGHT COLUMN */}
                <div className="lg:col-span-6 space-y-4">
                  <section aria-label="Balance Sheet Summary" className="calc-panel p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-fna-subtext">
                        Balance Sheet Summary
                      </h2>
                      <span className="text-[10px] text-fna-muted">Calculated automatically</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                      <div>
                        <span className="text-[11px] text-fna-subtext block">Total Assets</span>
                        <span className="text-base font-semibold text-fna-text mt-0.5 block">
                          {formatCurrency(netWorth.totalAssets, currency, 0, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-fna-subtext block">Total Loans</span>
                        <span className="text-base font-semibold text-[#D9534F] mt-0.5 block">
                          {formatCurrency(netWorth.totalLiabilities, currency, 0, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-fna-subtext block">Net Worth</span>
                        <span
                          className={`text-base font-semibold mt-0.5 block ${
                            netWorth.netWorth >= 0 ? "text-[#16A47B]" : "text-[#D9534F]"
                          }`}
                        >
                          {formatCurrency(netWorth.netWorth, currency, 0, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] text-fna-subtext block">Debt-to-Income</span>
                        <span
                          className={`text-base font-semibold mt-0.5 block ${
                            cashFlow.debtToIncomeRatio > 35 ? "text-[#C77E20] dark:text-[#F0A44B]" : "text-fna-text"
                          }`}
                        >
                          {cashFlow.debtToIncomeRatio}%
                        </span>
                      </div>
                    </div>
                  </section>

                  <section className="surface-card p-4 sm:p-5 space-y-3">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-fna-subtext">
                      Asset Allocation
                    </h3>
                    <NetWorthDonut
                      assets={profile.assets}
                      insurancePolicies={profile.insurancePolicies}
                      currency={currency}
                    />
                  </section>
                </div>
              </div>

              <GuidedStepFooter
                helperText="Step 1 of 3 · Balance sheet"
                nextLabel="Continue to Loan Run-Down Schedule"
                onNext={() => setNetWorthSubTab("rundown")}
              />
            </div>
          )}

          {netWorthSubTab === "rundown" && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <LoanRundownChart
                trajectory={loanPayoffTrajectory}
                liabilities={profile.liabilities}
                currency={currency}
                totalLifetimeInterest={totalLoanInterestLifetime}
              />

              <GuidedStepFooter
                backLabel="Back to Balance Sheet"
                onBack={() => setNetWorthSubTab("balance_sheet")}
                nextLabel="Continue to Refinance & Early Payoff"
                onNext={() => setNetWorthSubTab("refinance")}
              />
            </div>
          )}

          {netWorthSubTab === "refinance" && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <LoanRefinanceView />

              <GuidedStepFooter
                backLabel="Back to Loan Run-Down"
                onBack={() => setNetWorthSubTab("rundown")}
                nextLabel="Continue to Investments & DCA"
                onNext={() => setDashboardFocusArea("invest")}
              />
            </div>
          )}
        </>
      )}

      {/* ===================================================================== */}
      {/* INVESTMENTS & WEALTH ENGINE WORKFLOW                                  */}
      {/* ===================================================================== */}
      {isInvestMode && (
        <>
          <WorkspaceStepper
            steps={investSteps}
            activeStepId={dashboardInvestSubTab === "expense_audit" ? "dca_growth" : dashboardInvestSubTab}
            onSelectStep={(id) => {
              if (id === "irr_calc") {
                onOpenInvestCalc();
              } else {
                setDashboardInvestSubTab(id as "dca_growth" | "dividends");
              }
            }}
            ariaLabel="Investments workflow steps"
          />

          {dashboardInvestSubTab !== "dividends" && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* INPUT FIRST: Portfolio & Monthly DCA Editor */}
              <section aria-label="Portfolio and Monthly DCA" className="form-panel p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <h2 className="text-sm font-semibold text-fna-text">
                      Your Portfolios &amp; Monthly DCA ({profile.assets.length})
                    </h2>
                    <p className="text-[11px] text-fna-subtext mt-0.5">
                      Adjust monthly auto-invest amounts and expected annual returns to update your compounding curve.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <AutoSaveBadge revisionKey={dcaRevisionKey} />
                    <button
                      type="button"
                      onClick={onOpenInvestCalc}
                      className="btn-secondary px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Calculator className="w-3 h-3 text-[#5148D8] dark:text-[#9892F2]" />
                      <span>IRR Calc</span>
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-fna-border border-t border-fna-border">
                  {profile.assets.map((ast) => (
                    <div key={ast.id} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                      <div className="sm:col-span-5">
                        <label className="text-[10px] text-fna-muted block mb-0.5">Account</label>
                        <input
                          type="text"
                          value={ast.description}
                          onChange={(e) => updateAsset(ast.id, { description: e.target.value })}
                          placeholder="e.g. Global ETF Portfolio"
                          className="form-input w-full px-2.5 py-1.5 text-xs font-medium min-h-[36px]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[10px] text-fna-muted block mb-0.5">Balance ({currency})</label>
                        <NumericInput
                          value={ast.currentValue}
                          onChange={(val) => updateAsset(ast.id, { currentValue: Math.max(0, val) })}
                          placeholder="0"
                          className="form-input w-full px-2 py-1.5 text-xs font-semibold tabular-nums text-right min-h-[36px]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[10px] text-[#5148D8] dark:text-[#9892F2] font-medium block mb-0.5">
                          Monthly DCA
                        </label>
                        <NumericInput
                          value={ast.monthlyContribution}
                          onChange={(val) => updateAsset(ast.id, { monthlyContribution: Math.max(0, val) })}
                          placeholder="0"
                          className="form-input w-full px-2 py-1.5 text-xs font-semibold tabular-nums text-right min-h-[36px]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[10px] text-fna-muted block mb-0.5">Return (% p.a.)</label>
                        <NumericInput
                          value={ast.expectedReturnRate}
                          onChange={(val) => updateAsset(ast.id, { expectedReturnRate: Math.max(0, val) })}
                          allowDecimals
                          placeholder="6.5"
                          className="form-input w-full px-2 py-1.5 text-xs font-semibold tabular-nums text-right min-h-[36px]"
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end pb-0.5">
                        <button
                          type="button"
                          onClick={() => removeAsset(ast.id)}
                          className="p-2 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer"
                          aria-label="Remove account"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addAsset}
                  className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Portfolio</span>
                </button>
              </section>

              {/* CALCULATION SECOND: Flat Retirement Projection Strip */}
              <section aria-label="Retirement Projection Summary" className="calc-panel p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                <div>
                  <span className="text-[11px] text-fna-subtext block">Monthly DCA</span>
                  <span className="text-base font-semibold text-[#5148D8] dark:text-[#9892F2] mt-0.5 block">
                    {formatCurrency(cashFlow.totalMonthlyDCAInvestments, currency, 0, isPrivacyMode)}/mo
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-fna-subtext block">Projected at Age {profile.targetRetirementAge}</span>
                  <span className="text-base font-semibold text-fna-text mt-0.5 block">
                    {formatCurrency(retirementDetails.projectedAccumulation, currency, 0, isPrivacyMode)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-fna-subtext block">Nest Egg Needed</span>
                  <span className="text-base font-semibold text-fna-text mt-0.5 block">
                    {formatCurrency(retirementDetails.totalNestEggRequired, currency, 0, isPrivacyMode)}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-fna-subtext block">Coverage Ratio</span>
                  <span
                    className={`text-base font-semibold mt-0.5 block ${
                      (retirementShortfall?.coverageRatio || 0) >= 100
                        ? "text-[#16A47B]"
                        : "text-[#C77E20] dark:text-[#F0A44B]"
                    }`}
                  >
                    {retirementShortfall?.coverageRatio ?? 0}%
                  </span>
                </div>
              </section>

              {/* ANALYSIS THIRD: Growth Chart */}
              <InvestmentGrowthChart
                trajectory={investmentGrowthTrajectory}
                assets={profile.assets}
                insurancePolicies={profile.insurancePolicies}
                currency={currency}
                retirementAge={profile.targetRetirementAge}
              />

              <GuidedStepFooter
                backLabel="Back to Net Worth & Loans"
                onBack={() => setDashboardFocusArea("net_worth")}
                nextLabel="Continue to Dividend Snowball"
                onNext={() => setDashboardInvestSubTab("dividends")}
              />
            </div>
          )}

          {dashboardInvestSubTab === "dividends" && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <DividendSnowballView />

              <GuidedStepFooter
                backLabel="Back to Portfolio & DCA Growth"
                onBack={() => setDashboardInvestSubTab("dca_growth")}
                nextLabel="Done · Return to Overview"
                onNext={() => setDashboardFocusArea("hub")}
                isFinish
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};
