"use client";

import React from "react";
import { useFinancialStore } from "@/context/financial-store";
import { formatCurrency, formatCompactCurrency } from "@/lib/utils";
import { FinancialMetricCard } from "./FinancialMetricCard";
import { KeyFigureGroup } from "../ui/KeyFigure";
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
    <KeyFigureGroup>
    <section
      aria-label="Financial Snapshot"
      className="grid grid-cols-2 gap-2.5 sm:gap-3.5"
    >
      <FinancialMetricCard
        label="Monthly Cashflow"
        numericValue={Math.abs(cashFlow.monthlyNetSavings)}
        formatFn={(val) => formatCurrency(val, currency, 0, isPrivacyMode)}
        prefix={isSurplus ? "+" : "-"}
        isMasked={isPrivacyMode}
        description={`${cashFlow.savingsRatePercentage}% savings rate`}
        icon={ArrowLeftRight}
        tone={cashflowTone}
        onClick={() => goToArea("cashflow")}
      />

      <FinancialMetricCard
        label="Net Worth"
        numericValue={netWorth.netWorth}
        formatFn={(val) => formatCurrency(val, currency, 0, isPrivacyMode)}
        isMasked={isPrivacyMode}
        description={`Assets ${formatCompactCurrency(netWorth.totalAssets, currency, isPrivacyMode)} · Debts ${formatCompactCurrency(netWorth.totalLiabilities, currency, isPrivacyMode)}`}
        descriptionTitle={
          isPrivacyMode
            ? undefined
            : `Assets ${formatCurrency(netWorth.totalAssets, currency, 0)} · Debts ${formatCurrency(netWorth.totalLiabilities, currency, 0)}`
        }
        icon={Wallet}
        tone={netWorth.netWorth >= 0 ? "success" : "error"}
        onClick={() => goToArea("net_worth")}
      />

      <FinancialMetricCard
        label="Investments"
        numericValue={cashFlow.totalMonthlyDCAInvestments}
        formatFn={(val) => formatCurrency(val, currency, 0, isPrivacyMode)}
        suffix="/mo"
        isMasked={isPrivacyMode}
        description={cashFlow.totalMonthlyDCAInvestments > 0 ? "Monthly DCA active" : "No active DCA"}
        icon={TrendingUp}
        tone={cashFlow.totalMonthlyDCAInvestments > 0 ? "indigo" : "warning"}
        onClick={() => goToArea("invest")}
      />

      <FinancialMetricCard
        label="Life Goals"
        numericValue={computedGoals.length}
        formatFn={(val) => `${Math.round(val)}`}
        suffix={computedGoals.length === 1 ? " Goal" : " Goals"}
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
    </KeyFigureGroup>
  );
};
