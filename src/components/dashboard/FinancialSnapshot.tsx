"use client";

import React from "react";
import { useFinancialStore } from "@/context/financial-store";
import { formatCurrency } from "@/lib/utils";
import { FinancialMetricCard } from "./FinancialMetricCard";
import { Wallet, TrendingUp, Target, ArrowLeftRight } from "lucide-react";

export const FinancialSnapshot: React.FC = () => {
  const {
    summary,
    currency,
    isPrivacyMode,
    setActiveTab,
    setDashboardFocusArea,
  } = useFinancialStore();

  const { cashFlow, netWorth, computedGoals } = summary;

  const isSurplus = cashFlow.monthlyNetSavings >= 0;
  const cashflowValue = `${isSurplus ? "+" : "-"}${formatCurrency(
    Math.abs(cashFlow.monthlyNetSavings),
    currency,
    0,
    isPrivacyMode
  )}`;
  const cashflowTone = !isSurplus
    ? "error"
    : cashFlow.savingsRatePercentage >= 20
    ? "success"
    : "warning";

  const onTrackGoals = computedGoals.filter((g) => g.status === "on_track").length;
  const fundingNeededGoals = computedGoals.length - onTrackGoals;

  const goalsDescription =
    computedGoals.length === 0
      ? "Set target milestones"
      : fundingNeededGoals === 0
      ? "All goals on track"
      : onTrackGoals > 0
      ? `${onTrackGoals} on track · ${fundingNeededGoals} need funding`
      : `${fundingNeededGoals} ${fundingNeededGoals === 1 ? "goal" : "goals"} need funding`;

  const goToArea = (area: "cashflow" | "net_worth" | "invest" | "goals") => {
    setDashboardFocusArea(area);
    setActiveTab("dashboard");
  };

  return (
    <section aria-label="Financial Snapshot" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
      <FinancialMetricCard
        label="Monthly Cashflow"
        value={cashflowValue}
        description={`${cashFlow.savingsRatePercentage}% savings rate`}
        icon={ArrowLeftRight}
        tone={cashflowTone}
        onClick={() => goToArea("cashflow")}
      />

      <FinancialMetricCard
        label="Net Worth"
        value={formatCurrency(netWorth.netWorth, currency, 0, isPrivacyMode)}
        description={`Assets ${formatCurrency(netWorth.totalAssets, currency, 0, isPrivacyMode)} · Debts ${formatCurrency(netWorth.totalLiabilities, currency, 0, isPrivacyMode)}`}
        icon={Wallet}
        tone={netWorth.netWorth >= 0 ? "success" : "error"}
        onClick={() => goToArea("net_worth")}
      />

      <FinancialMetricCard
        label="Investments"
        value={`${formatCurrency(cashFlow.totalMonthlyDCAInvestments, currency, 0, isPrivacyMode)}/mo`}
        description={cashFlow.totalMonthlyDCAInvestments > 0 ? "Monthly DCA active" : "No active DCA"}
        icon={TrendingUp}
        tone={cashFlow.totalMonthlyDCAInvestments > 0 ? "indigo" : "warning"}
        onClick={() => goToArea("invest")}
      />

      <FinancialMetricCard
        label="Life Goals"
        value={`${computedGoals.length} ${computedGoals.length === 1 ? "Goal" : "Goals"}`}
        description={goalsDescription}
        icon={Target}
        tone={
          computedGoals.length === 0
            ? "default"
            : fundingNeededGoals === 0
            ? "success"
            : "warning"
        }
        onClick={() => goToArea("goals")}
      />
    </section>
  );
};
