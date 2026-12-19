"use client";

import React from "react";
import { ArrowRight, AlertCircle, CheckCircle2, Info } from "lucide-react";
import { FNAReportSummary } from "@/lib/fna/types";
import { DashboardFocusArea } from "@/context/financial-store";

export interface FinancialInsightPayload {
  headline: string;
  explanation: string;
  observation: string;
  concernOrOpportunity: string;
  suggestedActionLabel: string;
  targetArea: DashboardFocusArea | "shortfall";
  tone: "positive" | "attention" | "critical";
}

/**
 * Deterministic interpretation derived strictly from existing FNAReportSummary calculations.
 * Can be replaced by an external insight provider without changing the UI component contract.
 */
export function deriveContextualInsight(
  summary: FNAReportSummary,
  formatMoney: (amount: number) => string
): FinancialInsightPayload {
  const { cashFlow, shortfalls, netWorth, computedGoals } = summary;
  const emergency = shortfalls.find((s) => s.category === "emergency_fund");
  const life = shortfalls.find((s) => s.category === "life_protection");
  const ci = shortfalls.find((s) => s.category === "critical_illness");
  const retirement = shortfalls.find((s) => s.category === "retirement");

  const protectionGaps = [emergency, life, ci].filter(
    (s): s is NonNullable<typeof s> => Boolean(s && (s.status === "critical" || s.status === "warning"))
  );
  const criticalProtection = protectionGaps.filter((s) => s.status === "critical");

  if (cashFlow.monthlyNetSavings < 0) {
    return {
      headline: "Monthly spending exceeds income.",
      explanation: `Your current cashflow shows a shortfall of ${formatMoney(Math.abs(cashFlow.monthlyNetSavings))}/mo. Reviewing recurring bills first will stabilize your plan.`,
      observation: `Income ${formatMoney(cashFlow.totalMonthlyIncome)}/mo vs expenses ${formatMoney(cashFlow.totalMonthlyExpenses)}/mo`,
      concernOrOpportunity: "Negative monthly cashflow limits emergency savings and debt payoff.",
      suggestedActionLabel: "Review Cashflow & Bills",
      targetArea: "cashflow",
      tone: "critical",
    };
  }

  if (cashFlow.savingsRatePercentage >= 20 && criticalProtection.length > 0) {
    const gapNames = criticalProtection
      .slice(0, 2)
      .map((g) =>
        g.category === "emergency_fund"
          ? "emergency fund"
          : g.category === "critical_illness"
          ? "critical illness cover"
          : "life protection"
      )
      .join(" and ");

    return {
      headline: "Your savings are healthy, but your protection needs attention.",
      explanation: `Your monthly savings rate is ${cashFlow.savingsRatePercentage}%. However, your ${gapNames} ${criticalProtection.length === 1 ? "is" : "are"} worth reviewing next.`,
      observation: `Retaining ${formatMoney(cashFlow.monthlyNetSavings)}/mo (${cashFlow.savingsRatePercentage}% of income)`,
      concernOrOpportunity: `${criticalProtection.length} critical safety ${criticalProtection.length === 1 ? "gap" : "gaps"} identified`,
      suggestedActionLabel: "Review Protection Gaps",
      targetArea: "safety",
      tone: "attention",
    };
  }

  if (criticalProtection.length > 0) {
    return {
      headline: "Strengthening your safety net is the top priority.",
      explanation: `You currently have ${criticalProtection.length} critical protection ${criticalProtection.length === 1 ? "gap" : "gaps"}. Addressing your foundation first protects your long-term goals.`,
      observation: `Savings rate is ${cashFlow.savingsRatePercentage}% (${formatMoney(cashFlow.monthlyNetSavings)}/mo surplus)`,
      concernOrOpportunity: `${criticalProtection[0].title}: ${formatMoney(criticalProtection[0].shortfallAmount)} gap`,
      suggestedActionLabel: "Inspect Safety Gaps",
      targetArea: "safety",
      tone: "critical",
    };
  }

  if (cashFlow.debtToIncomeRatio > 35) {
    return {
      headline: "Debt repayments are taking a large share of income.",
      explanation: `Your debt-to-income ratio is ${cashFlow.debtToIncomeRatio}%, above the 35% benchmark used in your health score.`,
      observation: `Total liabilities stand at ${formatMoney(netWorth.totalLiabilities)}`,
      concernOrOpportunity: "Refinancing or accelerating high-interest debt frees up monthly cashflow.",
      suggestedActionLabel: "Review Loans & Net Worth",
      targetArea: "net_worth",
      tone: "attention",
    };
  }

  if (retirement && retirement.status !== "on_track" && cashFlow.totalMonthlyDCAInvestments === 0) {
    return {
      headline: "Your surplus is ready to start compounding.",
      explanation: `You retain ${formatMoney(cashFlow.monthlyNetSavings)}/mo with no regular DCA contribution configured yet.`,
      observation: `Retirement coverage ratio is ${retirement.coverageRatio}%`,
      concernOrOpportunity: "Directing part of your monthly surplus into regular investing closes the retirement gap.",
      suggestedActionLabel: "Open Wealth Engine",
      targetArea: "invest",
      tone: "attention",
    };
  }

  if (protectionGaps.length > 0) {
    return {
      headline: "Your core finances are steady with minor areas to refine.",
      explanation: `There are no critical gaps, though ${protectionGaps.length} protection ${protectionGaps.length === 1 ? "area sits" : "areas sit"} below full target.`,
      observation: `Health score ${summary.overallFinancialHealthScore}/100 · ${cashFlow.savingsRatePercentage}% savings rate`,
      concernOrOpportunity: `${protectionGaps[0].title} is at ${protectionGaps[0].coverageRatio}% coverage`,
      suggestedActionLabel: "Review Protection",
      targetArea: "safety",
      tone: "attention",
    };
  }

  const fundingGoals = computedGoals.filter((g) => g.status === "funding_needed").length;
  if (fundingGoals > 0) {
    return {
      headline: "Core protection is solid — focus on upcoming goals.",
      explanation: `Your safety net is on track. ${fundingGoals} active life ${fundingGoals === 1 ? "goal still needs" : "goals still need"} monthly funding.`,
      observation: `Net worth ${formatMoney(netWorth.netWorth)} · ${cashFlow.savingsRatePercentage}% savings rate`,
      concernOrOpportunity: "Channeling surplus toward target milestones keeps timelines on schedule.",
      suggestedActionLabel: "View Life Goals",
      targetArea: "goals",
      tone: "positive",
    };
  }

  return {
    headline: "Your financial foundation is well balanced.",
    explanation: `You are saving ${cashFlow.savingsRatePercentage}% of your monthly income with core protection and milestones covered.`,
    observation: `Net worth ${formatMoney(netWorth.netWorth)} · Health score ${summary.overallFinancialHealthScore}/100`,
    concernOrOpportunity: "Maintain regular DCA contributions and review periodically.",
    suggestedActionLabel: "Explore Wealth Engine",
    targetArea: "invest",
    tone: "positive",
  };
}

interface FinancialInsightsProps {
  insight: FinancialInsightPayload;
  onNavigate: (target: DashboardFocusArea | "shortfall") => void;
}

export const FinancialInsights: React.FC<FinancialInsightsProps> = ({ insight, onNavigate }) => {
  const accentBorder =
    insight.tone === "critical"
      ? "border-l-[#D9534F]"
      : insight.tone === "attention"
      ? "border-l-[#F0A44B]"
      : "border-l-[#16A47B]";

  const iconClass =
    insight.tone === "critical"
      ? "text-[#D9534F] bg-[#D9534F]/10"
      : insight.tone === "attention"
      ? "text-[#C77E20] dark:text-[#F0A44B] bg-[#F0A44B]/15"
      : "text-[#16A47B] bg-[#16A47B]/10";

  const StatusIcon =
    insight.tone === "critical"
      ? AlertCircle
      : insight.tone === "attention"
      ? Info
      : CheckCircle2;

  return (
    <section
      aria-label="Your Financial Insights"
      className={`surface-card border-l-[3px] ${accentBorder} p-4 sm:p-5 space-y-3`}
    >
      <div className="flex items-start gap-3">
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${iconClass}`}>
          <StatusIcon className="w-4 h-4" />
        </span>
        <div className="min-w-0 space-y-1 flex-1">
          <span className="text-[11px] font-medium text-fna-muted uppercase tracking-wide block">
            Your Financial Insights
          </span>
          <h2 className="text-sm sm:text-[15px] font-semibold tracking-tight text-fna-text leading-snug">
            {insight.headline}
          </h2>
          <p className="text-xs text-fna-subtext leading-relaxed">
            {insight.explanation}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
        <div className="px-3 py-2 rounded-lg bg-fna-surface/80 border border-fna-border">
          <span className="text-[10px] font-medium text-fna-muted block">Key Observation</span>
          <span className="text-xs font-medium text-fna-text mt-0.5 block leading-snug">
            {insight.observation}
          </span>
        </div>
        <div className="px-3 py-2 rounded-lg bg-fna-surface/80 border border-fna-border">
          <span className="text-[10px] font-medium text-fna-muted block">
            {insight.tone === "positive" ? "Opportunity" : "Focus Area"}
          </span>
          <span className="text-xs font-medium text-fna-text mt-0.5 block leading-snug">
            {insight.concernOrOpportunity}
          </span>
        </div>
      </div>

      <div className="pt-1 flex justify-end">
        <button
          type="button"
          onClick={() => onNavigate(insight.targetArea)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5148D8] dark:text-[#9892F2] hover:underline cursor-pointer"
        >
          <span>{insight.suggestedActionLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};
