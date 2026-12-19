"use client";

import React, { useMemo } from "react";
import { useFinancialStore, SafetySubTab } from "@/context/financial-store";
import { InsurancePolicy } from "@/lib/fna/types";
import { formatCurrency, generateId } from "@/lib/utils";
import { ShortfallRadar } from "../Charts/ShortfallRadar";
import { IllnessShieldCard } from "../IllnessShieldCard";
import { PriorityPlannerView } from "../PriorityPlannerView";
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
import { KeyFigure, KeyFigureGroup, CriticalBadge } from "../ui/KeyFigure";
import { Plus, Trash2 } from "lucide-react";

interface ProtectionWorkspaceProps {
  onOpenFormula: (key: FormulaKey) => void;
}

export const ProtectionWorkspace: React.FC<ProtectionWorkspaceProps> = ({
  onOpenFormula,
}) => {
  const {
    profile,
    updateProfile,
    summary,
    currency,
    isPrivacyMode,
    setDashboardFocusArea,
    safetySubTab,
    setSafetySubTab,
    goToWizardStep,
  } = useFinancialStore();

  const { shortfalls, netWorth } = summary;
  const criticalCount = shortfalls.filter((s) => s.status === "critical").length;

  const { totalLifeCover, totalCiCover } = useMemo(() => {
    let life = 0;
    let ci = 0;
    for (const pol of profile.insurancePolicies) {
      life += Number(pol.deathBenefit) || 0;
      ci += Math.max(Number(pol.majorCiBenefit) || 0, Number(pol.earlyCiBenefit) || 0);
    }
    return { totalLifeCover: life, totalCiCover: ci };
  }, [profile.insurancePolicies]);

  const addPolicy = () => {
    const newPol: InsurancePolicy = {
      id: generateId("pol"),
      policyName: "",
      insurer: "",
      policyType: "term_life",
      deathBenefit: 0,
      tpdBenefit: 0,
      earlyCiBenefit: 0,
      majorCiBenefit: 0,
      disabilityIncomeMonthly: 0,
      annualPremium: 0,
    };
    updateProfile((p) => ({ ...p, insurancePolicies: [...p.insurancePolicies, newPol] }));
  };

  const updatePolicy = (id: string, updates: Partial<InsurancePolicy>) => {
    updateProfile((p) => ({
      ...p,
      insurancePolicies: p.insurancePolicies.map((pol) =>
        pol.id === id ? { ...pol, ...updates } : pol
      ),
    }));
  };

  const removePolicy = (id: string) => {
    updateProfile((p) => ({
      ...p,
      insurancePolicies: p.insurancePolicies.filter((pol) => pol.id !== id),
    }));
  };

  const revisionKey = useMemo(
    () =>
      [
        profile.assumptions.emergencyFundMonthsTarget,
        ...profile.insurancePolicies.map(
          (p) => `${p.id}:${p.deathBenefit}:${p.majorCiBenefit}:${p.earlyCiBenefit}:${p.policyType}`
        ),
      ].join("|"),
    [profile.assumptions.emergencyFundMonthsTarget, profile.insurancePolicies]
  );

  const steps: StepperItem[] = [
    {
      id: "gaps",
      stepNumber: 1,
      label: "Policies & Gap Analysis",
      shortLabel: "Policies & Gaps",
      count: profile.insurancePolicies.length,
      isComplete: profile.insurancePolicies.length > 0 && criticalCount === 0,
    },
    {
      id: "illness_shield",
      stepNumber: 2,
      label: "Illness & Income Shield",
      shortLabel: "Illness Shield",
    },
    {
      id: "priorities",
      stepNumber: 3,
      label: "Priority Sequencer",
      shortLabel: "Priorities",
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-150">
      <WorkspaceHeader
        title="Safety Net & Protection"
        description="Update your emergency target and insurance policies first to check coverage gaps and priority order."
        onBack={() => setDashboardFocusArea("hub")}
        onOpenFormula={() => onOpenFormula("critical_illness")}
        onOpenWizard={() => goToWizardStep(4, "safety")}
        wizardLabel="Wizard Step 4"
      />

      <WorkspaceStepper
        steps={steps}
        activeStepId={safetySubTab}
        onSelectStep={(id) => setSafetySubTab(id as SafetySubTab)}
        ariaLabel="Protection workflow steps"
      />

      {safetySubTab === "gaps" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* 1. INPUT FIRST */}
          <section aria-label="Protection Inputs" className="form-panel p-4 sm:p-5 space-y-4">
            <EditableSectionHeader
              title={`Emergency Target & Insurance Policies (${profile.insurancePolicies.length})`}
              description="Changes immediately recalculate your coverage shortfalls and health score."
              revisionKey={revisionKey}
              rightSlot={
                <button
                  type="button"
                  onClick={addPolicy}
                  className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Policy</span>
                </button>
              }
            />

            <div className="pb-3 border-b border-fna-border flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-fna-text block">Emergency Fund Target</span>
                <span className="text-[11px] text-fna-subtext">
                  Recommended: 6 months (salaried) or 9 months (self-employed)
                </span>
              </div>
              <PercentInput
                id="emergency-target-months"
                value={profile.assumptions.emergencyFundMonthsTarget}
                onChange={(val) =>
                  updateProfile((p) => ({
                    ...p,
                    assumptions: {
                      ...p.assumptions,
                      emergencyFundMonthsTarget: Math.max(1, Math.min(24, Math.round(val) || 6)),
                    },
                  }))
                }
                suffix="mos"
                placeholder="6"
                ariaLabel="Emergency fund target months"
                className="w-36 shrink-0"
              />
            </div>

            {profile.insurancePolicies.length === 0 ? (
              <p className="text-xs text-fna-muted py-4 text-center border border-dashed border-[#9AA6BC] dark:border-[#47567A] rounded-xl">
                No insurance policies added yet.
              </p>
            ) : (
              <div className="divide-y divide-fna-border">
                {profile.insurancePolicies.map((pol) => (
                  <div key={pol.id} className="py-3.5 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                      <div className="sm:col-span-6">
                        <label className="field-label">Policy Name</label>
                        <input
                          type="text"
                          value={pol.policyName}
                          onChange={(e) => updatePolicy(pol.id, { policyName: e.target.value })}
                          placeholder="e.g. Term Life Shield"
                          className="form-input w-full px-3 py-2 text-[13px] font-medium min-h-[40px]"
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <label className="field-label">Policy Type</label>
                        <select
                          value={pol.policyType}
                          onChange={(e) =>
                            updatePolicy(pol.id, { policyType: e.target.value as InsurancePolicy["policyType"] })
                          }
                          className="form-input w-full px-2.5 py-2 text-[13px] font-medium min-h-[40px] cursor-pointer"
                        >
                          <option value="term_life">Term Life</option>
                          <option value="whole_life">Whole Life</option>
                          <option value="endowment">Endowment</option>
                          <option value="ilp">Investment-Linked (ILP)</option>
                          <option value="critical_illness">Critical Illness</option>
                          <option value="disability">Disability Income</option>
                          <option value="hospital_surgical">Hospital &amp; Shield</option>
                          <option value="personal_accident">Personal Accident</option>
                        </select>
                      </div>
                      <div className="sm:col-span-1 flex justify-end pb-1">
                        <button
                          type="button"
                          onClick={() => removePolicy(pol.id)}
                          className="p-2 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer"
                          aria-label="Remove policy"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      <CurrencyInput
                        label="Life / TPD Benefit"
                        currency={currency}
                        value={pol.deathBenefit}
                        onChange={(val) =>
                          updatePolicy(pol.id, { deathBenefit: Math.max(0, val), tpdBenefit: Math.max(0, val) })
                        }
                      />
                      <CurrencyInput
                        label="Major CI Benefit"
                        currency={currency}
                        value={pol.majorCiBenefit}
                        onChange={(val) => updatePolicy(pol.id, { majorCiBenefit: Math.max(0, val) })}
                      />
                      <CurrencyInput
                        label="Early CI Benefit"
                        currency={currency}
                        value={pol.earlyCiBenefit}
                        onChange={(val) => updatePolicy(pol.id, { earlyCiBenefit: Math.max(0, val) })}
                      />
                      <CurrencyInput
                        label="Annual Premium"
                        currency={currency}
                        value={pol.annualPremium}
                        onChange={(val) => updatePolicy(pol.id, { annualPremium: Math.max(0, val) })}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 2. CALCULATION SECOND */}
          <section aria-label="Coverage Summary" className="calc-panel p-4 sm:p-5 space-y-3">
            <CalculatedSectionHeader title="Calculated Coverage Summary" />
            <KeyFigureGroup>
            <div className="bento-2x2">
              <div className="bento-cell">
                <span className="text-[11px] font-medium text-fna-subtext block">Liquid Cash Ready</span>
                <KeyFigure
                  value={netWorth.liquidAssets}
                  formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                  isMasked={isPrivacyMode}
                  size="hero"
                />
              </div>
              <div className="bento-cell">
                <span className="text-[11px] font-medium text-fna-subtext block">Total Life Cover</span>
                <KeyFigure
                  value={totalLifeCover}
                  formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                  isMasked={isPrivacyMode}
                  size="hero"
                />
              </div>
              <div className="bento-cell">
                <span className="text-[11px] font-medium text-fna-subtext block">Total CI Cover</span>
                <KeyFigure
                  value={totalCiCover}
                  formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                  isMasked={isPrivacyMode}
                  size="hero"
                />
              </div>
              <div className="bento-cell">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-medium text-fna-subtext">Critical Gaps</span>
                  <CriticalBadge
                    label={criticalCount === 0 ? "Protected" : "Critical"}
                    tone={criticalCount === 0 ? "success" : "error"}
                  />
                </div>
                <KeyFigure
                  value={criticalCount}
                  formatFn={(v) => `${Math.round(v)}`}
                  suffix={criticalCount === 1 ? " Gap" : " Gaps"}
                  size="hero"
                  tone={criticalCount === 0 ? "success" : "error"}
                />
              </div>
            </div>
            </KeyFigureGroup>
          </section>

          {/* 3. ANALYSIS THIRD */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-5 surface-card p-4 sm:p-5 space-y-3">
              <CalculatedSectionHeader
                title="Safety Radar"
                subtitle={`Health Score ${summary.overallFinancialHealthScore}/100`}
              />
              <ShortfallRadar
                shortfalls={shortfalls}
                currency={currency}
                onSelectCategory={() => {}}
              />
            </section>

            <section className="lg:col-span-7 calc-panel overflow-hidden">
              <div className="px-4 py-3 border-b border-[#D5DCE8] dark:border-[#2A3552]">
                <CalculatedSectionHeader title="Pillar Gap Assessment" />
              </div>
              <div className="divide-y divide-[#D5DCE8] dark:divide-[#2A3552]">
                {shortfalls.map((item) => {
                  const statusClass =
                    item.status === "critical"
                      ? "status-pill-error"
                      : item.status === "warning"
                      ? "status-pill-warning"
                      : "status-pill-success";
                  return (
                    <div key={item.category} className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-fna-text">{item.title}</span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium shrink-0 ${statusClass}`}>
                          {item.coverageRatio}% Covered
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
                        <div className="min-w-0">
                          <span className="text-[10px] text-fna-muted block">Required</span>
                          <KeyFigure
                            value={item.requiredAmount}
                            formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                            isMasked={isPrivacyMode}
                            size="lg"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] text-fna-muted block">Existing</span>
                          <KeyFigure
                            value={item.existingAmount}
                            formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                            isMasked={isPrivacyMode}
                            size="lg"
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-1 min-w-0">
                          <span className="text-[10px] text-fna-muted block">Shortfall</span>
                          {item.shortfallAmount > 0 ? (
                            <KeyFigure
                              value={item.shortfallAmount}
                              formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                              prefix="-"
                              isMasked={isPrivacyMode}
                              size="lg"
                              tone="error"
                            />
                          ) : (
                            <span className="text-base sm:text-lg font-bold text-[#16A47B] block leading-tight">
                              Covered
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-fna-subtext leading-relaxed">
                        {item.recommendation}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <GuidedStepFooter
            helperText="Step 1 of 3 · Policies & gaps"
            nextLabel="Continue to Illness & Income Shield"
            onNext={() => setSafetySubTab("illness_shield")}
          />
        </div>
      )}

      {safetySubTab === "illness_shield" && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <IllnessShieldCard />

          <GuidedStepFooter
            backLabel="Back to Policies & Gaps"
            onBack={() => setSafetySubTab("gaps")}
            nextLabel="Continue to Priority Sequencer"
            onNext={() => setSafetySubTab("priorities")}
          />
        </div>
      )}

      {safetySubTab === "priorities" && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <PriorityPlannerView />

          <GuidedStepFooter
            backLabel="Back to Illness Shield"
            onBack={() => setSafetySubTab("illness_shield")}
            nextLabel="Done · Return to Overview"
            onNext={() => setDashboardFocusArea("hub")}
            isFinish
          />
        </div>
      )}
    </div>
  );
};
