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
import { WorkspaceHeader } from "./WorkspaceHeader";
import { WorkspaceStepper, StepperItem } from "./WorkspaceStepper";
import { GuidedStepFooter } from "./GuidedStepFooter";
import {
  EditableSectionHeader,
  CalculatedSectionHeader,
  CurrencyInput,
  PercentInput,
} from "./FormField";
import { KeyFigure, CriticalBadge } from "../ui/KeyFigure";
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
      <WorkspaceHeader
        title={isInvestMode ? "Investments & Wealth Engine" : "Net Worth, Assets & Loans"}
        description={
          isInvestMode
            ? "Manage your investment accounts, monthly DCA contributions, and long-term compounding."
            : "Update your assets and loans first to calculate net worth, debt-to-income ratio, and payoff milestones."
        }
        onBack={() => setDashboardFocusArea("hub")}
        onOpenFormula={() => onOpenFormula(isInvestMode ? "retirement_nest_egg" : "net_worth")}
        onOpenWizard={() => goToWizardStep(3, isInvestMode ? "invest" : "net_worth")}
        wizardLabel="Wizard Step 3"
      />

      {/* Domain Switcher */}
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

      {/* NET WORTH & LOANS */}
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
              {/* 1. INPUT FIRST: Assets Form */}
              <section aria-label="Your Assets" className="form-panel p-4 sm:p-5 space-y-4">
                <EditableSectionHeader
                  title={`Your Assets (${profile.assets.length})`}
                  description="Bank cash, CPF, investments, and property balances."
                  revisionKey={balanceRevisionKey}
                  rightSlot={
                    <button
                      type="button"
                      onClick={addAsset}
                      className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Asset</span>
                    </button>
                  }
                />

                {profile.assets.length === 0 ? (
                  <p className="text-xs text-fna-muted py-4 text-center border border-dashed border-[#9AA6BC] dark:border-[#47567A] rounded-xl">
                    No assets added yet.
                  </p>
                ) : (
                  <div className="divide-y divide-fna-border">
                    {profile.assets.map((ast) => (
                      <div key={ast.id} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                        <div className="sm:col-span-5">
                          <label className="field-label">Asset Name</label>
                          <input
                            type="text"
                            value={ast.description}
                            onChange={(e) => updateAsset(ast.id, { description: e.target.value })}
                            placeholder="e.g. High-Yield Bank Account"
                            className="form-input w-full px-3 py-2 text-[13px] font-medium min-h-[40px]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="field-label">Type</label>
                          <select
                            value={ast.isLiquid ? "liquid" : "invested"}
                            onChange={(e) => updateAsset(ast.id, { isLiquid: e.target.value === "liquid" })}
                            className="form-input w-full px-2.5 py-2 text-[13px] font-medium min-h-[40px] cursor-pointer"
                          >
                            <option value="liquid">Cash</option>
                            <option value="invested">Invested</option>
                          </select>
                        </div>
                        <CurrencyInput
                          label="Current Balance"
                          currency={currency}
                          value={ast.currentValue}
                          onChange={(val) => updateAsset(ast.id, { currentValue: Math.max(0, val) })}
                          placeholder="0"
                          className="sm:col-span-4"
                        />
                        <div className="sm:col-span-1 flex justify-end pb-1">
                          <button
                            type="button"
                            onClick={() => removeAsset(ast.id)}
                            className="p-2 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer"
                            aria-label="Remove asset"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 1b. INPUT: Liabilities Form */}
              <section aria-label="Your Loans and Liabilities" className="form-panel p-4 sm:p-5 space-y-4">
                <EditableSectionHeader
                  title={`Your Loans & Liabilities (${profile.liabilities.length})`}
                  description="Outstanding balances, interest rates, and monthly repayments."
                  revisionKey={balanceRevisionKey}
                  rightSlot={
                    <button
                      type="button"
                      onClick={addLiability}
                      className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Loan</span>
                    </button>
                  }
                />

                {profile.liabilities.length === 0 ? (
                  <p className="text-xs text-fna-muted py-4 text-center border border-dashed border-[#9AA6BC] dark:border-[#47567A] rounded-xl">
                    Zero loans recorded — you are debt-free.
                  </p>
                ) : (
                  <div className="divide-y divide-fna-border">
                    {profile.liabilities.map((lia) => (
                      <div key={lia.id} className="py-3 space-y-2.5">
                        <div className="flex items-end gap-2">
                          <div className="flex-1">
                            <label className="field-label">Loan Name</label>
                            <input
                              type="text"
                              value={lia.description}
                              onChange={(e) => updateLiability(lia.id, { description: e.target.value })}
                              placeholder="e.g. Tuition Loan / Mortgage"
                              className="form-input w-full px-3 py-2 text-[13px] font-medium min-h-[40px]"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => removeLiability(lia.id)}
                            className="p-2.5 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer mb-0.5"
                            aria-label="Remove loan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <CurrencyInput
                            label="Outstanding Balance"
                            currency={currency}
                            value={lia.outstandingBalance}
                            onChange={(val) => updateLiability(lia.id, { outstandingBalance: Math.max(0, val) })}
                            placeholder="0"
                          />
                          <PercentInput
                            label="Interest Rate (p.a.)"
                            value={lia.interestRate}
                            onChange={(val) => updateLiability(lia.id, { interestRate: Math.max(0, val) })}
                            placeholder="3.5"
                          />
                          <CurrencyInput
                            label="Monthly Repayment"
                            currency={currency}
                            value={lia.monthlyRepayment}
                            onChange={(val) => updateLiability(lia.id, { monthlyRepayment: Math.max(0, val) })}
                            placeholder="0"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 2. CALCULATION SECOND: Flat Balance Sheet Summary */}
              <section aria-label="Balance Sheet Summary" className="calc-panel p-4 sm:p-5 space-y-3">
                <CalculatedSectionHeader title="Balance Sheet Summary" />

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 xl:gap-0 xl:divide-x xl:divide-[#D5DCE8] dark:xl:divide-[#2A3552] text-xs tabular-nums">
                  <div className="xl:pr-4 min-w-0">
                    <span className="text-[11px] text-fna-subtext block">Total Assets</span>
                    <KeyFigure
                      value={netWorth.totalAssets}
                      formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                      isMasked={isPrivacyMode}
                      size="hero"
                      className="mt-1"
                    />
                  </div>
                  <div className="xl:px-4 min-w-0">
                    <span className="text-[11px] text-fna-subtext block">Total Loans</span>
                    <KeyFigure
                      value={netWorth.totalLiabilities}
                      formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                      isMasked={isPrivacyMode}
                      size="hero"
                      tone={netWorth.totalLiabilities > 0 ? "error" : "default"}
                      className="mt-1"
                    />
                  </div>
                  <div className="xl:px-4 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] text-fna-subtext">Net Worth</span>
                      {netWorth.netWorth < 0 && <CriticalBadge label="Negative" tone="error" />}
                    </div>
                    <KeyFigure
                      value={netWorth.netWorth}
                      formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                      isMasked={isPrivacyMode}
                      size="hero"
                      tone={netWorth.netWorth >= 0 ? "success" : "error"}
                      className="mt-1"
                    />
                  </div>
                  <div className="xl:pl-4 min-w-0">
                    <span className="text-[11px] text-fna-subtext block">Debt-to-Income</span>
                    <KeyFigure
                      value={cashFlow.debtToIncomeRatio}
                      formatFn={(v) => `${Math.round(v)}`}
                      suffix="%"
                      size="hero"
                      tone={cashFlow.debtToIncomeRatio > 35 ? "warning" : "default"}
                      className="mt-1"
                    />
                  </div>
                </div>
              </section>

              {/* 3. ANALYSIS THIRD */}
              <section className="surface-card p-4 sm:p-5 space-y-3">
                <CalculatedSectionHeader title="Asset Allocation" subtitle="Distribution across accounts" />
                <NetWorthDonut
                  assets={profile.assets}
                  insurancePolicies={profile.insurancePolicies}
                  currency={currency}
                />
              </section>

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

      {/* INVESTMENTS & WEALTH ENGINE */}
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
              {/* 1. INPUT FIRST: Portfolio & Monthly DCA Editor */}
              <section aria-label="Portfolio and Monthly DCA" className="form-panel p-4 sm:p-5 space-y-4">
                <EditableSectionHeader
                  title={`Your Portfolios & Monthly DCA (${profile.assets.length})`}
                  description="Adjust monthly auto-invest amounts and expected annual returns to update your compounding curve."
                  revisionKey={dcaRevisionKey}
                  rightSlot={
                    <button
                      type="button"
                      onClick={onOpenInvestCalc}
                      className="btn-secondary px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Calculator className="w-3 h-3 text-[#5148D8] dark:text-[#9892F2]" />
                      <span>IRR Calc</span>
                    </button>
                  }
                />

                <div className="divide-y divide-fna-border">
                  {profile.assets.map((ast) => (
                    <div key={ast.id} className="py-3.5 space-y-2.5">
                      <div className="flex items-end gap-2">
                        <div className="flex-1">
                          <label className="field-label">Account Name</label>
                          <input
                            type="text"
                            value={ast.description}
                            onChange={(e) => updateAsset(ast.id, { description: e.target.value })}
                            placeholder="e.g. Global ETF Portfolio"
                            className="form-input w-full px-3 py-2 text-[13px] font-medium min-h-[40px]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAsset(ast.id)}
                          className="p-2.5 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer mb-0.5"
                          aria-label="Remove account"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <CurrencyInput
                          label="Current Balance"
                          currency={currency}
                          value={ast.currentValue}
                          onChange={(val) => updateAsset(ast.id, { currentValue: Math.max(0, val) })}
                          placeholder="0"
                        />
                        <CurrencyInput
                          label="Monthly DCA"
                          currency={currency}
                          value={ast.monthlyContribution}
                          onChange={(val) => updateAsset(ast.id, { monthlyContribution: Math.max(0, val) })}
                          placeholder="0"
                        />
                        <PercentInput
                          label="Expected Return (p.a.)"
                          value={ast.expectedReturnRate}
                          onChange={(val) => updateAsset(ast.id, { expectedReturnRate: Math.max(0, val) })}
                          placeholder="6.5"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={addAsset}
                  className="btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Portfolio</span>
                </button>
              </section>

              {/* 2. CALCULATION SECOND */}
              <section aria-label="Retirement Projection Summary" className="calc-panel p-4 sm:p-5 space-y-3">
                <CalculatedSectionHeader title="Retirement Projection Summary" />
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 xl:gap-0 xl:divide-x xl:divide-[#D5DCE8] dark:xl:divide-[#2A3552] text-xs tabular-nums">
                  <div className="xl:pr-4 min-w-0">
                    <span className="text-[11px] text-fna-subtext block">Monthly DCA</span>
                    <KeyFigure
                      value={cashFlow.totalMonthlyDCAInvestments}
                      formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                      suffix="/mo"
                      isMasked={isPrivacyMode}
                      size="hero"
                      tone="indigo"
                      className="mt-1"
                    />
                  </div>
                  <div className="xl:px-4 min-w-0">
                    <span className="text-[11px] text-fna-subtext block">Projected at Age {profile.targetRetirementAge}</span>
                    <KeyFigure
                      value={retirementDetails.projectedAccumulation}
                      formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                      isMasked={isPrivacyMode}
                      size="hero"
                      className="mt-1"
                    />
                  </div>
                  <div className="xl:px-4 min-w-0">
                    <span className="text-[11px] text-fna-subtext block">Nest Egg Needed</span>
                    <KeyFigure
                      value={retirementDetails.totalNestEggRequired}
                      formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                      isMasked={isPrivacyMode}
                      size="hero"
                      className="mt-1"
                    />
                  </div>
                  <div className="xl:pl-4 min-w-0">
                    <span className="text-[11px] text-fna-subtext block">Coverage Ratio</span>
                    <KeyFigure
                      value={retirementShortfall?.coverageRatio ?? 0}
                      formatFn={(v) => `${Math.round(v)}`}
                      suffix="%"
                      size="hero"
                      tone={(retirementShortfall?.coverageRatio || 0) >= 100 ? "success" : "warning"}
                      className="mt-1"
                    />
                  </div>
                </div>
              </section>

              {/* 3. ANALYSIS THIRD */}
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
