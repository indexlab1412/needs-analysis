"use client";

import React, { useMemo } from "react";
import { useFinancialStore, GoalsSubTab } from "@/context/financial-store";
import { formatCurrency } from "@/lib/utils";
import { GoalPlannerView } from "../GoalPlannerView";
import { EducationPlannerView } from "../EducationPlannerView";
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
import { KeyFigure } from "../ui/KeyFigure";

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
        description="Set your retirement target and milestone sinking funds first, then review monthly savings required."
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
          {/* 1. INPUT FIRST: Retirement Lifestyle Target */}
          <section aria-label="Retirement Target Input" className="form-panel p-4 sm:p-5 space-y-4">
            <EditableSectionHeader
              title="Retirement Lifestyle Target"
              description="Enter your target retirement age and monthly spending in today's purchasing power."
              revisionKey={targetRevisionKey}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <PercentInput
                id="target-retire-age"
                label="Target Retirement Age"
                value={profile.targetRetirementAge}
                onChange={(val) =>
                  updateProfile((p) => ({
                    ...p,
                    targetRetirementAge: Math.max(p.currentAge + 1, Math.min(85, Math.round(val) || 58)),
                  }))
                }
                suffix="yrs"
                placeholder="58"
              />

              <CurrencyInput
                id="target-retire-spend"
                label="Desired Monthly Spend (Today's Value)"
                currency={currency}
                value={profile.desiredMonthlyRetirementSpendToday}
                onChange={(val) =>
                  updateProfile((p) => ({
                    ...p,
                    desiredMonthlyRetirementSpendToday: Math.max(0, val),
                  }))
                }
                placeholder="3000"
              />
            </div>
          </section>

          {/* 2. Existing 3-Bucket Milestone Planner (reordered: Add & Edit Inputs -> Calculated Footer) */}
          <GoalPlannerView />

          {/* 3. CALCULATION SUMMARY */}
          <section aria-label="Goals Summary" className="calc-panel p-4 sm:p-5 space-y-3">
            <CalculatedSectionHeader title="Combined Goals & Retirement Summary" />
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 xl:gap-0 xl:divide-x xl:divide-[#D5DCE8] dark:xl:divide-[#2A3552] text-xs tabular-nums">
              <div className="xl:pr-4 min-w-0">
                <span className="text-[11px] text-fna-subtext block">Active Goals</span>
                <KeyFigure
                  value={computedGoals.length}
                  formatFn={(v) => `${Math.round(v)}`}
                  size="hero"
                  className="mt-1"
                />
              </div>
              <div className="xl:px-4 min-w-0">
                <span className="text-[11px] text-fna-subtext block">On Track</span>
                <KeyFigure
                  value={onTrackCount}
                  formatFn={(v) => `${Math.round(v)}`}
                  suffix={` / ${computedGoals.length}`}
                  size="hero"
                  tone="success"
                  className="mt-1"
                />
              </div>
              <div className="xl:px-4 min-w-0">
                <span className="text-[11px] text-fna-subtext block">Monthly Funding Needed</span>
                <KeyFigure
                  value={totalMonthlyNeeded}
                  formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                  suffix="/mo"
                  isMasked={isPrivacyMode}
                  size="hero"
                  tone="indigo"
                  className="mt-1"
                />
              </div>
              <div className="xl:pl-4 min-w-0">
                <span className="text-[11px] text-fna-subtext block">Private Nest Egg Needed</span>
                <KeyFigure
                  value={retirementDetails.totalNestEggRequired}
                  formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                  isMasked={isPrivacyMode}
                  size="hero"
                  className="mt-1"
                />
              </div>
            </div>
          </section>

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
