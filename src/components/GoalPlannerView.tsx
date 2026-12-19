"use client";

import React, { useMemo, useState } from "react";
import { useFinancialStore } from "@/context/financial-store";
import { FinancialGoal, GoalCategory, GoalHorizonBucket } from "@/lib/fna/types";
import { formatCurrency, generateId } from "@/lib/utils";
import {
  Sparkles,
  Plus,
  Trash2,
  TrendingUp,
  Heart,
  Home,
  Plane,
  Car,
  GraduationCap,
} from "lucide-react";
import { RiskProfilerModal, RISK_PROFILES_META } from "./RiskProfilerModal";
import { InvestmentReturnCalculatorModal } from "./InvestmentReturnCalculatorModal";
import {
  EditableSectionHeader,
  CalculatedSectionHeader,
  CurrencyInput,
  PercentInput,
} from "./workspace/FormField";

const GOAL_TEMPLATES: {
  name: string;
  category: GoalCategory;
  horizonBucket: GoalHorizonBucket;
  targetYears: number;
  defaultAmount: number;
  icon: React.ComponentType<{ className?: string }>;
  recommendedVehicle: string;
}[] = [
  {
    name: "Wedding & Honeymoon",
    category: "wedding",
    horizonBucket: "short_term",
    targetYears: 2,
    defaultAmount: 25000,
    icon: Heart,
    recommendedVehicle: "High-Yield Bank Cash (3.2%)",
  },
  {
    name: "BTO / Home Downpayment",
    category: "property",
    horizonBucket: "mid_term",
    targetYears: 4,
    defaultAmount: 50000,
    icon: Home,
    recommendedVehicle: "Balanced Robo-Advisor (4.5%)",
  },
  {
    name: "Home Renovation & Furnishing",
    category: "renovation",
    horizonBucket: "short_term",
    targetYears: 3,
    defaultAmount: 30000,
    icon: Sparkles,
    recommendedVehicle: "High-Yield Bank Cash (3.2%)",
  },
  {
    name: "Dream Vacation / Sabbatical",
    category: "travel",
    horizonBucket: "short_term",
    targetYears: 1.5,
    defaultAmount: 8000,
    icon: Plane,
    recommendedVehicle: "High-Yield Bank Cash (3.2%)",
  },
  {
    name: "Car Downpayment",
    category: "car",
    horizonBucket: "mid_term",
    targetYears: 3,
    defaultAmount: 20000,
    icon: Car,
    recommendedVehicle: "Balanced Portfolio / T-Bills (4.0%)",
  },
  {
    name: "Children University Tuition",
    category: "education",
    horizonBucket: "long_term",
    targetYears: 15,
    defaultAmount: 90000,
    icon: GraduationCap,
    recommendedVehicle: "Global Equity ETFs (7.0%)",
  },
];

export const GoalPlannerView: React.FC = () => {
  const { profile, updateProfile, summary, currency, isPrivacyMode } = useFinancialStore();
  const { computedGoals } = summary;

  const [activeBucketFilter, setActiveBucketFilter] = useState<"all" | "short_term" | "mid_term" | "long_term">("all");
  const [isRiskModalOpen, setIsRiskModalOpen] = useState<boolean>(false);
  const [isInvestCalcOpen, setIsInvestCalcOpen] = useState<boolean>(false);

  const currentRiskMeta = RISK_PROFILES_META[profile.riskProfile || "balanced"] || RISK_PROFILES_META.balanced;

  const addGoalFromTemplate = (tmpl: (typeof GOAL_TEMPLATES)[0]) => {
    const newGoal: FinancialGoal = {
      id: generateId("goal"),
      name: tmpl.name,
      category: tmpl.category,
      horizonBucket: tmpl.horizonBucket,
      targetYearsFromNow: tmpl.targetYears,
      targetAmount: tmpl.defaultAmount,
      currentSavingsAssigned: 0,
      recommendedVehicle: tmpl.recommendedVehicle,
    };
    updateProfile((p) => ({ ...p, goals: [newGoal, ...p.goals] }));
  };

  const addCustomGoal = () => {
    const newGoal: FinancialGoal = {
      id: generateId("goal"),
      name: "",
      category: "custom",
      horizonBucket: "mid_term",
      targetYearsFromNow: 5,
      targetAmount: 10000,
      currentSavingsAssigned: 0,
    };
    updateProfile((p) => ({ ...p, goals: [newGoal, ...p.goals] }));
  };

  const removeGoal = (id: string) => {
    updateProfile((p) => ({ ...p, goals: p.goals.filter((g) => g.id !== id) }));
  };

  const updateGoal = (id: string, updates: Partial<FinancialGoal>) => {
    updateProfile((p) => ({
      ...p,
      goals: p.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
  };

  const filteredGoals = useMemo(
    () =>
      computedGoals.filter((cg) =>
        activeBucketFilter === "all" ? true : cg.goal.horizonBucket === activeBucketFilter
      ),
    [computedGoals, activeBucketFilter]
  );

  const revisionKey = useMemo(
    () =>
      profile.goals
        .map((g) => `${g.id}:${g.name}:${g.targetAmount}:${g.targetYearsFromNow}:${g.currentSavingsAssigned}`)
        .join("|"),
    [profile.goals]
  );

  return (
    <div className="space-y-5">
      {/* 1. INPUT FIRST: Add & Manage Life Goals */}
      <section aria-label="Life Goals Form" className="form-panel p-4 sm:p-5 space-y-4">
        <EditableSectionHeader
          title={`Your Milestone Goals (${computedGoals.length})`}
          description="Add a goal below or edit target amounts, timelines, and savings assigned."
          revisionKey={revisionKey}
          rightSlot={
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setIsInvestCalcOpen(true)}
                className="btn-secondary px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                <TrendingUp className="w-3 h-3 text-[#16A47B]" />
                <span>IRR Calc</span>
              </button>
              <button
                type="button"
                onClick={() => setIsRiskModalOpen(true)}
                className="btn-secondary px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-[#5148D8] dark:text-[#9892F2]" />
                <span>Risk: {currentRiskMeta.expectedReturn}%</span>
              </button>
              <button
                type="button"
                onClick={addCustomGoal}
                className="btn-secondary px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Custom Goal</span>
              </button>
            </div>
          }
        />

        {/* Quick-Add Templates AT TOP */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-medium text-fna-muted mr-1">Quick add:</span>
          {GOAL_TEMPLATES.map((tmpl) => {
            const Icon = tmpl.icon;
            return (
              <button
                key={tmpl.name}
                type="button"
                onClick={() => addGoalFromTemplate(tmpl)}
                className="px-2.5 py-1 rounded-lg bg-fna-surface hover:bg-fna-border/70 text-fna-subtext hover:text-fna-text text-[11px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Icon className="w-3 h-3" />
                <span>+ {tmpl.name}</span>
              </button>
            );
          })}
        </div>

        {/* Bucket Filter */}
        <div className="inline-flex items-center p-1 rounded-xl bg-fna-surface border border-fna-border gap-1 flex-wrap">
          {[
            { id: "all" as const, label: `All (${computedGoals.length})` },
            { id: "short_term" as const, label: "Short (0-3y)" },
            { id: "mid_term" as const, label: "Mid (3-7y)" },
            { id: "long_term" as const, label: "Long (7y+)" },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveBucketFilter(b.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                activeBucketFilter === b.id
                  ? "bg-fna-card text-fna-text shadow-sm"
                  : "text-fna-subtext hover:text-fna-text"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        {/* Editable Goal Rows with Flat Calculated Strip Beneath */}
        {filteredGoals.length === 0 ? (
          <div className="p-6 text-center text-xs text-fna-muted border border-dashed border-[#9AA6BC] dark:border-[#47567A] rounded-xl">
            No goals in this bucket yet. Click a quick-add button or &ldquo;Custom Goal&rdquo; above.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredGoals.map((cg) => {
              const { goal, monthlySavingsNeeded, progressPercentage, targetAmountFuture } = cg;
              const isShort = goal.horizonBucket === "short_term";
              const isMid = goal.horizonBucket === "mid_term";

              return (
                <div key={goal.id} className="rounded-xl border border-fna-border overflow-hidden">
                  {/* Editable Input Section */}
                  <div className="p-3.5 sm:p-4 bg-fna-card space-y-3">
                    <div className="flex items-end gap-2.5 flex-wrap sm:flex-nowrap">
                      <div className="flex-1 min-w-[180px]">
                        <label className="field-label">Goal Name</label>
                        <input
                          type="text"
                          value={goal.name}
                          onChange={(e) => updateGoal(goal.id, { name: e.target.value })}
                          placeholder="e.g. BTO Downpayment"
                          className="form-input w-full px-3 py-2 text-[13px] font-medium min-h-[40px]"
                        />
                      </div>
                      <div className="w-36 shrink-0">
                        <label className="field-label">Horizon</label>
                        <select
                          value={goal.horizonBucket}
                          onChange={(e) => updateGoal(goal.id, { horizonBucket: e.target.value as GoalHorizonBucket })}
                          className="form-input w-full px-2.5 py-2 text-[13px] font-medium min-h-[40px] cursor-pointer"
                        >
                          <option value="short_term">Short (0-3y)</option>
                          <option value="mid_term">Mid (3-7y)</option>
                          <option value="long_term">Long (7y+)</option>
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeGoal(goal.id)}
                        className="p-2.5 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer mb-0.5 shrink-0"
                        aria-label="Remove goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <CurrencyInput
                        label="Target Amount (Today)"
                        currency={currency}
                        value={goal.targetAmount}
                        onChange={(val) => updateGoal(goal.id, { targetAmount: Math.max(0, val) })}
                        placeholder="0"
                      />
                      <PercentInput
                        label="Time to Target"
                        value={goal.targetYearsFromNow}
                        onChange={(val) => updateGoal(goal.id, { targetYearsFromNow: Math.max(0.5, val) })}
                        suffix="yrs"
                        placeholder="5"
                      />
                      <CurrencyInput
                        label="Saved So Far"
                        currency={currency}
                        value={goal.currentSavingsAssigned}
                        onChange={(val) => updateGoal(goal.id, { currentSavingsAssigned: Math.max(0, val) })}
                        placeholder="0"
                      />
                    </div>
                  </div>

                  {/* Flat Read-Only Calculated Output Strip */}
                  <div className="px-3.5 sm:px-4 py-3 bg-[#EEF1F6] dark:bg-[#101524] border-t border-[#DFE4EC] dark:border-[#222B43] space-y-2">
                    <CalculatedSectionHeader
                      title={isShort ? "Short-Term Sinking Fund" : isMid ? "Mid-Term Goal Plan" : "Long-Term Compounding Plan"}
                      subtitle={`${progressPercentage}% Funded`}
                    />
                    <div className="w-full h-1.5 rounded-full bg-[#DCE2EC] dark:bg-[#1E263D] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, progressPercentage)}%`,
                          backgroundColor: progressPercentage >= 100 ? "#16A47B" : isShort ? "#F0A44B" : "#5148D8",
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                      <div>
                        <span className="text-[10px] text-fna-muted block">Future Target</span>
                        <span className="font-semibold text-fna-text">
                          {formatCurrency(targetAmountFuture, currency, 0, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-fna-muted block">Assigned</span>
                        <span className="font-semibold text-fna-text">
                          {formatCurrency(goal.currentSavingsAssigned, currency, 0, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-fna-muted block">Monthly Needed</span>
                        <span
                          className={`font-semibold ${
                            monthlySavingsNeeded > 0 ? "text-[#5148D8] dark:text-[#9892F2]" : "text-[#16A47B]"
                          }`}
                        >
                          {monthlySavingsNeeded > 0
                            ? `${formatCurrency(monthlySavingsNeeded, currency, 0, isPrivacyMode)}/mo`
                            : "Funded"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <RiskProfilerModal isOpen={isRiskModalOpen} onClose={() => setIsRiskModalOpen(false)} />
      <InvestmentReturnCalculatorModal isOpen={isInvestCalcOpen} onClose={() => setIsInvestCalcOpen(false)} />
    </div>
  );
};
