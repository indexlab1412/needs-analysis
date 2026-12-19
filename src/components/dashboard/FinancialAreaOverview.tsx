"use client";

import React from "react";
import { useFinancialStore, DashboardFocusArea } from "@/context/financial-store";
import { formatCurrency } from "@/lib/utils";
import { FinancialAreaRow, AreaStatusTone } from "./FinancialAreaRow";
import { ArrowLeftRight, Wallet, TrendingUp, ShieldCheck, Target } from "lucide-react";

export const FinancialAreaOverview: React.FC = () => {
  const {
    summary,
    profile,
    currency,
    isPrivacyMode,
    setActiveTab,
    setDashboardFocusArea,
  } = useFinancialStore();

  const { cashFlow, netWorth, shortfalls, computedGoals } = summary;
  const childCount = profile.dependents.filter((d) => d.relationship === "child").length;

  const criticalCount = shortfalls.filter((s) => s.status === "critical").length;
  const warningCount = shortfalls.filter((s) => s.status === "warning").length;
  const retirementShortfall = shortfalls.find((s) => s.category === "retirement");

  const openArea = (area: DashboardFocusArea) => {
    setDashboardFocusArea(area);
    setActiveTab("dashboard");
  };

  // 1. Cashflow & Spending (progress bar backed by savingsRate vs engine.ts 25% benchmark)
  const isSurplus = cashFlow.monthlyNetSavings >= 0;
  const cashflowTone: AreaStatusTone = !isSurplus
    ? "error"
    : cashFlow.savingsRatePercentage >= 20
    ? "success"
    : "warning";
  const cashflowStatus = !isSurplus
    ? "Deficit"
    : cashFlow.savingsRatePercentage >= 20
    ? "Healthy"
    : "Tight Buffer";
  const cashflowProgress = Math.max(0, Math.min(100, Math.round((cashFlow.savingsRatePercentage / 25) * 100)));

  // 2. Net Worth, Assets & Loans (qualitative status only — no invented score %)
  const netWorthTone: AreaStatusTone =
    netWorth.netWorth < 0 ? "error" : cashFlow.debtToIncomeRatio > 35 ? "warning" : "success";
  const netWorthStatus =
    netWorth.netWorth < 0
      ? "Debt Heavy"
      : cashFlow.debtToIncomeRatio > 35
      ? "High DTI"
      : netWorth.totalLiabilities === 0
      ? "Debt-Free"
      : "Positive Equity";

  // 3. Investments & Wealth Engine (progress bar backed strictly by retirement coverageRatio)
  const investCoverage = retirementShortfall ? Math.min(100, retirementShortfall.coverageRatio) : undefined;
  const investTone: AreaStatusTone =
    cashFlow.totalMonthlyDCAInvestments === 0 && retirementShortfall && retirementShortfall.status !== "on_track"
      ? "warning"
      : retirementShortfall?.status === "critical"
      ? "error"
      : retirementShortfall?.status === "warning"
      ? "warning"
      : "success";
  const investStatus =
    retirementShortfall?.status === "on_track"
      ? "On Track"
      : cashFlow.totalMonthlyDCAInvestments > 0
      ? "Compounding"
      : "Needs DCA";

  // 4. Safety Net & Gaps (qualitative indicator from shortfall statuses)
  const safetyTone: AreaStatusTone = criticalCount > 0 ? "error" : warningCount > 0 ? "warning" : "success";
  const safetyStatus =
    criticalCount > 0
      ? `${criticalCount} Critical`
      : warningCount > 0
      ? `${warningCount} To Review`
      : "Protected";

  // 5. Life Goals & Education (qualitative status from computedGoals)
  const fundingNeededGoals = computedGoals.filter((g) => g.status === "funding_needed").length;
  const goalsTone: AreaStatusTone =
    computedGoals.length === 0 ? "neutral" : fundingNeededGoals === 0 ? "success" : "warning";
  const goalsStatus =
    computedGoals.length === 0
      ? "Not Set"
      : fundingNeededGoals === 0
      ? "On Track"
      : `${fundingNeededGoals} Need Funding`;

  return (
    <section aria-label="Financial Health Breakdown" className="surface-card overflow-hidden">
      <div className="px-4 py-3.5 border-b border-fna-border flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-fna-text">
            Financial Health Breakdown
          </h2>
          <p className="text-[11px] text-fna-subtext mt-0.5">
            Select any category to inspect details and calculations
          </p>
        </div>
      </div>

      <div className="divide-y divide-fna-border">
        <FinancialAreaRow
          icon={ArrowLeftRight}
          title="Monthly Cashflow & Spending"
          description={`${isSurplus ? "+" : "-"}${formatCurrency(
            Math.abs(cashFlow.monthlyNetSavings),
            currency,
            0,
            isPrivacyMode
          )}/mo · ${cashFlow.savingsRatePercentage}% of income saved`}
          statusLabel={cashflowStatus}
          tone={cashflowTone}
          progressPercent={cashflowProgress}
          onClick={() => openArea("cashflow")}
        />

        <FinancialAreaRow
          icon={Wallet}
          title="Net Worth, Assets & Loans"
          description={`${formatCurrency(netWorth.netWorth, currency, 0, isPrivacyMode)} net · ${formatCurrency(
            netWorth.totalAssets,
            currency,
            0,
            isPrivacyMode
          )} assets · ${formatCurrency(netWorth.totalLiabilities, currency, 0, isPrivacyMode)} loans`}
          statusLabel={netWorthStatus}
          tone={netWorthTone}
          onClick={() => openArea("net_worth")}
        />

        <FinancialAreaRow
          icon={TrendingUp}
          title="Investments & Wealth Engine"
          description={`${formatCurrency(
            cashFlow.totalMonthlyDCAInvestments,
            currency,
            0,
            isPrivacyMode
          )}/mo DCA · Retire target age ${profile.targetRetirementAge}`}
          statusLabel={investStatus}
          tone={investTone}
          progressPercent={investCoverage}
          onClick={() => openArea("invest")}
        />

        <FinancialAreaRow
          icon={ShieldCheck}
          title="Safety Net & Gaps"
          description={
            criticalCount > 0
              ? `${criticalCount} critical ${criticalCount === 1 ? "gap" : "gaps"} across emergency, life & illness cover`
              : warningCount > 0
              ? `${warningCount} ${warningCount === 1 ? "area" : "areas"} worth reviewing`
              : "Emergency cash, life & critical illness cover on track"
          }
          statusLabel={safetyStatus}
          tone={safetyTone}
          onClick={() => openArea("safety")}
        />

        <FinancialAreaRow
          icon={Target}
          title="Life Goals & Education"
          description={
            childCount > 0
              ? `${computedGoals.length} active goals · ${childCount} ${childCount === 1 ? "child" : "children"} education fund`
              : `${computedGoals.length} active ${computedGoals.length === 1 ? "milestone" : "milestones"}`
          }
          statusLabel={goalsStatus}
          tone={goalsTone}
          onClick={() => openArea("goals")}
        />
      </div>
    </section>
  );
};
