"use client";

import React, { useMemo, useState } from "react";
import { useFinancialStore, DashboardFocusArea, RecommendationActionState } from "@/context/financial-store";
import { formatCurrency } from "@/lib/utils";
import {
  ShieldAlert,
  HeartPulse,
  TrendingUp,
  Target,
  PiggyBank,
  Check,
  Eye,
  X,
  ArrowRight,
  RotateCcw,
  LucideIcon,
} from "lucide-react";

interface RecommendedActionItem {
  id: string;
  priority: "critical" | "attention" | "growth";
  priorityLabel: string;
  title: string;
  explanation: string;
  actionLabel: string;
  targetArea: DashboardFocusArea;
  icon: LucideIcon;
}

export const RecommendedActions: React.FC = () => {
  const {
    summary,
    profile,
    currency,
    isPrivacyMode,
    setActiveTab,
    setDashboardFocusArea,
    setSafetySubTab,
    recommendationStates,
    setRecommendationState,
  } = useFinancialStore();

  const [showResolved, setShowResolved] = useState(false);

  // Derived strictly from existing engine.ts shortfall & goal calculations
  const actions: RecommendedActionItem[] = useMemo(() => {
    const list: RecommendedActionItem[] = [];
    const { shortfalls, computedGoals } = summary;
    const emergency = shortfalls.find((s) => s.category === "emergency_fund");
    const life = shortfalls.find((s) => s.category === "life_protection");
    const ci = shortfalls.find((s) => s.category === "critical_illness");
    const retirement = shortfalls.find((s) => s.category === "retirement");

    if (emergency && emergency.shortfallAmount > 0) {
      const targetMonths = profile.assumptions.emergencyFundMonthsTarget || (profile.employmentType === "self-employed" ? 9 : 6);
      list.push({
        id: "rec-emergency-fund",
        priority: emergency.status === "critical" ? "critical" : "attention",
        priorityLabel: emergency.status === "critical" ? "High Priority" : "Attention",
        title: "Build Emergency Cash Buffer",
        explanation: `Add ${formatCurrency(emergency.shortfallAmount, currency, 0, isPrivacyMode)} in liquid savings to reach your ${targetMonths}-month safety target.`,
        actionLabel: "Review Cash Buffer",
        targetArea: "safety",
        icon: PiggyBank,
      });
    }

    if (life && life.shortfallAmount > 0) {
      list.push({
        id: "rec-life-protection",
        priority: life.status === "critical" ? "critical" : "attention",
        priorityLabel: life.status === "critical" ? "High Priority" : "Attention",
        title: "Close Life Protection Gap",
        explanation: `Consider term life cover for ${formatCurrency(life.shortfallAmount, currency, 0, isPrivacyMode)} to protect outstanding debts and dependents.`,
        actionLabel: "Review Coverage",
        targetArea: "safety",
        icon: ShieldAlert,
      });
    }

    if (ci && ci.shortfallAmount > 0) {
      list.push({
        id: "rec-critical-illness",
        priority: ci.status === "critical" ? "critical" : "attention",
        priorityLabel: ci.status === "critical" ? "High Priority" : "Attention",
        title: "Strengthen Critical Illness Cover",
        explanation: `Gap of ${formatCurrency(ci.shortfallAmount, currency, 0, isPrivacyMode)} to replace income during recovery from major illness.`,
        actionLabel: "View Illness Shield",
        targetArea: "safety",
        icon: HeartPulse,
      });
    }

    if (retirement && retirement.shortfallAmount > 0) {
      const currentAge = profile.currentAge || 24;
      const retirementAge = Math.max(currentAge + 1, profile.targetRetirementAge || 58);
      const yearsToRetirement = Math.max(1, retirementAge - currentAge);
      const suggestedMonthlyBoost = Math.round(retirement.shortfallAmount / (yearsToRetirement * 12 * 1.5));

      list.push({
        id: "rec-retirement-dca",
        priority: retirement.status === "critical" ? "attention" : "growth",
        priorityLabel: retirement.status === "critical" ? "Attention" : "Growth",
        title: "Boost Regular Retirement DCA",
        explanation: `Auto-investing an extra ${formatCurrency(suggestedMonthlyBoost, currency, 0, isPrivacyMode)}/mo helps close your projected retirement gap.`,
        actionLabel: "Open Wealth Engine",
        targetArea: "invest",
        icon: TrendingUp,
      });
    }

    computedGoals
      .filter((cg) => cg.status === "funding_needed" && cg.monthlySavingsNeeded > 0)
      .slice(0, 2)
      .forEach((cg) => {
        list.push({
          id: `rec-goal-${cg.goal.id}`,
          priority: "growth",
          priorityLabel: "Goal",
          title: `Fund ${cg.goal.name}`,
          explanation: `Set aside ${formatCurrency(cg.monthlySavingsNeeded, currency, 0, isPrivacyMode)}/mo into ${
            cg.goal.horizonBucket === "short_term" ? "a high-yield cash fund" : "your investment portfolio"
          }.`,
          actionLabel: "Open Goals",
          targetArea: "goals",
          icon: Target,
        });
      });

    return list;
  }, [summary, profile.assumptions.emergencyFundMonthsTarget, profile.employmentType, profile.currentAge, profile.targetRetirementAge, currency, isPrivacyMode]);

  const activeActions = actions.filter((a) => !recommendationStates[a.id] || recommendationStates[a.id] === "active");
  const resolvedActions = actions.filter((a) => recommendationStates[a.id] && recommendationStates[a.id] !== "active");

  const visibleActions = showResolved ? actions : activeActions;

  const navigateToAction = (item: RecommendedActionItem) => {
    if (item.targetArea === "safety") {
      if (item.id === "rec-critical-illness") {
        setSafetySubTab("illness_shield");
      } else {
        setSafetySubTab("gaps");
      }
    }
    setDashboardFocusArea(item.targetArea);
    setActiveTab("dashboard");
  };

  const getPriorityStyles = (priority: RecommendedActionItem["priority"]) => {
    if (priority === "critical") return "status-pill-error";
    if (priority === "attention") return "status-pill-warning";
    return "bg-[#5148D8]/10 text-[#5148D8] dark:text-[#9892F2]";
  };

  const getStateLabel = (state: RecommendationActionState) => {
    if (state === "completed") return "Completed";
    if (state === "reviewed") return "Reviewed";
    if (state === "dismissed") return "Dismissed";
    return "";
  };

  return (
    <section aria-label="Your Next Best Moves" className="surface-card p-4 sm:p-5 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-fna-text">
            Your Next Best Moves
          </h2>
          <p className="text-[11px] text-fna-subtext mt-0.5">
            {activeActions.length > 0
              ? `${activeActions.length} prioritised ${activeActions.length === 1 ? "action" : "actions"} from your analysis`
              : "All current recommendations addressed"}
          </p>
        </div>

        {resolvedActions.length > 0 && (
          <button
            type="button"
            onClick={() => setShowResolved((prev) => !prev)}
            className="text-[11px] font-medium text-[#5148D8] dark:text-[#9892F2] hover:underline shrink-0 cursor-pointer"
          >
            {showResolved ? "Hide resolved" : `Show resolved (${resolvedActions.length})`}
          </button>
        )}
      </div>

      {actions.length === 0 ? (
        <div className="p-4 rounded-xl bg-fna-surface/70 border border-fna-border text-xs text-fna-subtext text-center">
          No shortfall actions right now. Keep contributing consistently to your plan.
        </div>
      ) : visibleActions.length === 0 ? (
        <div className="p-4 rounded-xl bg-fna-surface/70 border border-fna-border text-xs text-fna-subtext flex items-center justify-between gap-2">
          <span>All {actions.length} recommendations are marked resolved.</span>
          <button
            type="button"
            onClick={() => setShowResolved(true)}
            className="font-semibold text-[#5148D8] dark:text-[#9892F2] hover:underline cursor-pointer shrink-0"
          >
            Review
          </button>
        </div>
      ) : (
        <div className="divide-y divide-fna-border border border-fna-border rounded-xl overflow-hidden">
          {visibleActions.slice(0, showResolved ? visibleActions.length : 4).map((item) => {
            const Icon = item.icon;
            const currentState = recommendationStates[item.id] || "active";
            const isResolved = currentState !== "active";

            return (
              <div
                key={item.id}
                className={`p-3.5 transition-colors space-y-2.5 ${
                  isResolved ? "bg-fna-surface/50 opacity-75" : "bg-fna-card hover:bg-fna-surface/40"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-fna-surface text-fna-text flex items-center justify-center shrink-0 mt-0.5 border border-fna-border">
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h3
                        className={`text-xs font-semibold text-fna-text ${
                          currentState === "completed" ? "line-through text-fna-subtext" : ""
                        }`}
                      >
                        {item.title}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-medium shrink-0 ${
                          isResolved ? "status-pill-neutral" : getPriorityStyles(item.priority)
                        }`}
                      >
                        {isResolved ? getStateLabel(currentState) : item.priorityLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-fna-subtext leading-relaxed">
                      {item.explanation}
                    </p>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="flex items-center justify-between gap-2 pl-9 flex-wrap">
                  <button
                    type="button"
                    onClick={() => navigateToAction(item)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5148D8] dark:text-[#9892F2] hover:underline cursor-pointer"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>

                  {isResolved ? (
                    <button
                      type="button"
                      onClick={() => setRecommendationState(item.id, "active")}
                      className="inline-flex items-center gap-1 text-[10px] font-medium text-fna-subtext hover:text-fna-text cursor-pointer px-1.5 py-0.5 rounded hover:bg-fna-surface"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Restore</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setRecommendationState(item.id, "completed")}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium text-[#16A47B] hover:bg-[#16A47B]/10 transition-colors cursor-pointer"
                        title="Mark as completed"
                      >
                        <Check className="w-3 h-3" />
                        <span>Done</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRecommendationState(item.id, "reviewed")}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium text-fna-subtext hover:bg-fna-surface hover:text-fna-text transition-colors cursor-pointer"
                        title="Mark as reviewed"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Reviewed</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRecommendationState(item.id, "dismissed")}
                        className="p-1 rounded-md text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer"
                        title="Dismiss recommendation"
                        aria-label="Dismiss recommendation"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
