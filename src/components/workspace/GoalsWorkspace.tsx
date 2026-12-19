"use client";

import React, { useMemo } from "react";
import { useFinancialStore, GoalsSubTab } from "@/context/financial-store";
import { formatCurrency } from "@/lib/utils";
import { GoalPlannerView } from "../GoalPlannerView";
import { EducationPlannerView } from "../EducationPlannerView";
import { FormulaKey } from "../FormulaModal";
import { NumericInput } from "../ui/NumericInput";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { WorkspaceStepper, StepperItem } from "./WorkspaceStepper";
import { GuidedStepFooter } from "./GuidedStepFooter";
import { AutoSaveBadge } from "./AutoSaveBadge";

interface GoalsWorkspaceProps {
  onOpenFormula: (key: FormulaKey) => void;
}

export const GoalsWorkspace: React.FC<GoalsWorkspaceProps> = ({
  onOpenFormula,
}) => {
  const {
    profile,
    updateProfile,
    summary,
    currency,
    isPrivacyMode,
    setDashboardFocusArea,
    goalsSubTab,
    setGoalsSubTab,
    goToWizardStep,
  } = useFinancialStore();

  const { computedGoals, retirementDetails } = summary;
  const childCount = useMemo(
    () => profile.dependents.filter((d) => d.relationship === "child").length,
    [profile.dependents]
  );

  const totalMonthlyNeeded = useMemo(
    () => computedGoals.reduce((sum, g) => sum + (g.monthlySavingsNeeded || 0), 0),
    [computedGoals]
  );
  const onTrackCount = useMemo(
    () => computedGoals.filter((g) => g.status === "on_track").length,
    [computedGoals]
  );

  const targetRevisionKey = `${profile.targetRetirementAge}:${profile.desiredMonthlyRetirementSpendToday}`;

  const steps: StepperItem[] = [
    {
      id: "milestones",
      stepNumber: 1,
      label: "Life Goals & Milestones",
      shortLabel: "Milestones",
      count: computedGoals.length,
      isComplete: computedGoals.length > 0 && onTrackCount === computedGoals.length,
    },
    {
      id: "education",
      stepNumber: 2,
      label: "Kids' University Fund",
      shortLabel: "Education",
      count: childCount,
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-150">
      <WorkspaceHeader
        title="Life Goals & Education"
        description="Set your retirement target and milestone sinking funds, then review monthly savings required."
        onBack={() => setDashboardFocusArea("hub")}
        onOpenFormula={() => onOpenFormula("goal_sinking_fund")}
        onOpenWizard={() => goToWizardStep(5, "goals")}
        wizardLabel="Wizard Step 5"
      />

      <WorkspaceStepper
        steps={steps}
        activeStepId={goalsSubTab}
        onSelectStep={(id) => setGoalsSubTab(id as GoalsSubTab)}
        ariaLabel="Goals workflow steps"
      />

      {goalsSubTab === "milestones" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* INPUT FIRST: Retirement Lifestyle Target */}
          <section aria-label="Retirement Target Input" className="form-panel p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-fna-text">
                  Retirement Lifestyle Target
                </h2>
                <p className="text-[11px] text-fna-subtext mt-0.5">
                  In today&rsquo;s purchasing power — inflation is adjusted automatically.
                </p>
              </div>
              <AutoSaveBadge revisionKey={targetRevisionKey} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="target-retire-age" className="text-[11px] font-medium text-fna-subtext block mb-1">
                  Target Retirement Age
                </label>
                <NumericInput
                  id="target-retire-age"
                  value={profile.targetRetirementAge}
                  onChange={(val) =>
                    updateProfile((p) => ({
                      ...p,
                      targetRetirementAge: Math.max(p.currentAge + 1, Math.min(85, val || 58)),
                    }))
                  }
                  allowDecimals={false}
                  skipMask
                  placeholder="58"
                  className="form-input w-full px-3 py-2 text-xs font-semibold tabular-nums min-h-[38px]"
                />
              </div>

              <div>
                <label htmlFor="target-retire-spend" className="text-[11px] font-medium text-fna-subtext block mb-1">
                  Desired Monthly Spend ({currency})
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-[11px] font-medium text-fna-muted pointer-events-none">
                    {currency}
                  </span>
                  <NumericInput
                    id="target-retire-spend"
                    value={profile.desiredMonthlyRetirementSpendToday}
                    onChange={(val) =>
                      updateProfile((p) => ({
                        ...p,
                        desiredMonthlyRetirementSpendToday: Math.max(0, val),
                      }))
                    }
                    placeholder="3000"
                    className="form-input w-full pl-11 pr-3 py-2 text-xs font-semibold tabular-nums text-right min-h-[38px]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* CALCULATION SECOND: Flat Goals & Retirement Summary */}
          <section aria-label="Goals Summary" className="calc-panel p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
            <div>
              <span className="text-[11px] text-fna-subtext block">Active Goals</span>
              <span className="text-base font-semibold text-fna-text mt-0.5 block">
                {computedGoals.length}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-fna-subtext block">On Track</span>
              <span className="text-base font-semibold text-[#16A47B] mt-0.5 block">
                {onTrackCount} / {computedGoals.length}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-fna-subtext block">Monthly Funding Needed</span>
              <span className="text-base font-semibold text-[#5148D8] dark:text-[#9892F2] mt-0.5 block">
                {formatCurrency(totalMonthlyNeeded, currency, 0, isPrivacyMode)}/mo
              </span>
            </div>
            <div>
              <span className="text-[11px] text-fna-subtext block">Private Nest Egg Needed</span>
              <span className="text-base font-semibold text-fna-text mt-0.5 block">
                {formatCurrency(retirementDetails.totalNestEggRequired, currency, 0, isPrivacyMode)}
              </span>
            </div>
          </section>

          {/* Existing 3-Bucket Milestone Planner */}
          <GoalPlannerView />

          <GuidedStepFooter
            helperText="Step 1 of 2 · Life goals & milestones"
            nextLabel="Continue to Kids' University Fund"
            onNext={() => setGoalsSubTab("education")}
          />
        </div>
      )}

      {goalsSubTab === "education" && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <EducationPlannerView />

          <GuidedStepFooter
            backLabel="Back to Life Goals & Milestones"
            onBack={() => setGoalsSubTab("milestones")}
            nextLabel="Done · Return to Overview"
            onNext={() => setDashboardFocusArea("hub")}
            isFinish
          />
        </div>
      )}
    </div>
  );
};
