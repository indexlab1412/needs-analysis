"use client";

import React, { useMemo } from "react";
import { useFinancialStore, SafetySubTab } from "@/context/financial-store";
import { InsurancePolicy } from "@/lib/fna/types";
import { formatCurrency, generateId } from "@/lib/utils";
import { ShortfallRadar } from "../Charts/ShortfallRadar";
import { IllnessShieldCard } from "../IllnessShieldCard";
import { PriorityPlannerView } from "../PriorityPlannerView";
import { FormulaKey } from "../FormulaModal";
import { NumericInput } from "../ui/NumericInput";
import { WorkspaceHeader } from "./WorkspaceHeader";
import { WorkspaceStepper, StepperItem } from "./WorkspaceStepper";
import { GuidedStepFooter } from "./GuidedStepFooter";
import { AutoSaveBadge } from "./AutoSaveBadge";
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
        description="Update your emergency target and insurance policies to check coverage gaps and priority order."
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

      {/* ===================================================================== */}
      {/* STEP 1: INPUT -> CALCULATION -> ANALYSIS -> ACTION                    */}
      {/* ===================================================================== */}
      {safetySubTab === "gaps" && (
        <div className="space-y-5 animate-in fade-in duration-150">
          {/* INPUT FIRST: Emergency Target & Insurance Policies */}
          <section aria-label="Protection Inputs" className="form-panel p-4 sm:p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <h2 className="text-sm font-semibold text-fna-text">
                  Emergency Target &amp; Insurance Policies ({profile.insurancePolicies.length})
                </h2>
                <p className="text-[11px] text-fna-subtext mt-0.5">
                  Changes immediately recalculate your coverage shortfalls and health score.
                </p>
              </div>
              <AutoSaveBadge revisionKey={revisionKey} />
            </div>

            {/* Emergency Months Target Row */}
            <div className="p-3 rounded-xl bg-fna-surface/60 border border-fna-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <label
                  htmlFor="emergency-target-months"
                  className="text-xs font-semibold text-fna-text block"
                >
                  Emergency Fund Target
                </label>
                <span className="text-[11px] text-fna-subtext">
                  Recommended: 6 months (salaried) or 9 months (self-employed)
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <NumericInput
                  id="emergency-target-months"
                  value={profile.assumptions.emergencyFundMonthsTarget}
                  onChange={(val) =>
                    updateProfile((p) => ({
                      ...p,
                      assumptions: {
                        ...p.assumptions,
                        emergencyFundMonthsTarget: Math.max(1, Math.min(24, val || 6)),
                      },
                    }))
                  }
                  allowDecimals={false}
                  skipMask
                  placeholder="6"
                  className="form-input w-20 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-right"
                />
                <span className="text-xs text-fna-subtext">months</span>
              </div>
            </div>

            {/* Insurance Policies Form */}
            {profile.insurancePolicies.length === 0 ? (
              <p className="text-xs text-fna-muted py-4 text-center border border-dashed border-fna-border rounded-xl">
                No insurance policies added yet.
              </p>
            ) : (
              <div className="divide-y divide-fna-border border-t border-fna-border">
                {profile.insurancePolicies.map((pol) => (
                  <div key={pol.id} className="py-3 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={pol.policyName}
                        onChange={(e) => updatePolicy(pol.id, { policyName: e.target.value })}
                        placeholder="e.g. Term Life Shield"
                        aria-label="Policy name"
                        className="sm:col-span-6 form-input px-2.5 py-1.5 text-xs font-medium min-h-[36px]"
                      />
                      <select
                        value={pol.policyType}
                        onChange={(e) =>
                          updatePolicy(pol.id, { policyType: e.target.value as InsurancePolicy["policyType"] })
                        }
                        aria-label="Policy type"
                        className="sm:col-span-5 form-input px-2.5 py-1.5 text-xs font-medium min-h-[36px] cursor-pointer"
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
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => removePolicy(pol.id)}
                          className="p-1.5 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer"
                          aria-label="Remove policy"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div>
                        <label className="text-[10px] text-fna-muted block mb-0.5">Life / TPD ({currency})</label>
                        <NumericInput
                          value={pol.deathBenefit}
                          onChange={(val) =>
                            updatePolicy(pol.id, { deathBenefit: Math.max(0, val), tpdBenefit: Math.max(0, val) })
                          }
                          placeholder="0"
                          className="form-input w-full px-2 py-1.5 text-xs font-semibold tabular-nums text-right"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-fna-muted block mb-0.5">Major CI ({currency})</label>
                        <NumericInput
                          value={pol.majorCiBenefit}
                          onChange={(val) => updatePolicy(pol.id, { majorCiBenefit: Math.max(0, val) })}
                          placeholder="0"
                          className="form-input w-full px-2 py-1.5 text-xs font-semibold tabular-nums text-right"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-fna-muted block mb-0.5">Early CI ({currency})</label>
                        <NumericInput
                          value={pol.earlyCiBenefit}
                          onChange={(val) => updatePolicy(pol.id, { earlyCiBenefit: Math.max(0, val) })}
                          placeholder="0"
                          className="form-input w-full px-2 py-1.5 text-xs font-semibold tabular-nums text-right"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-fna-muted block mb-0.5">Annual Prem. ({currency})</label>
                        <NumericInput
                          value={pol.annualPremium}
                          onChange={(val) => updatePolicy(pol.id, { annualPremium: Math.max(0, val) })}
                          placeholder="0"
                          className="form-input w-full px-2 py-1.5 text-xs font-semibold tabular-nums text-right"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={addPolicy}
              className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Policy</span>
            </button>
          </section>

          {/* CALCULATION SECOND: Flat Read-Only Coverage Summary */}
          <section aria-label="Coverage Summary" className="calc-panel p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
            <div>
              <span className="text-[11px] text-fna-subtext block">Liquid Cash Ready</span>
              <span className="text-base font-semibold text-fna-text mt-0.5 block">
                {formatCurrency(netWorth.liquidAssets, currency, 0, isPrivacyMode)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-fna-subtext block">Total Life Cover</span>
              <span className="text-base font-semibold text-fna-text mt-0.5 block">
                {formatCurrency(totalLifeCover, currency, 0, isPrivacyMode)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-fna-subtext block">Total CI Cover</span>
              <span className="text-base font-semibold text-fna-text mt-0.5 block">
                {formatCurrency(totalCiCover, currency, 0, isPrivacyMode)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-fna-subtext block">Critical Gaps</span>
              <span
                className={`text-base font-semibold mt-0.5 block ${
                  criticalCount > 0 ? "text-[#D9534F]" : "text-[#16A47B]"
                }`}
              >
                {criticalCount === 0 ? "None" : `${criticalCount} Critical`}
              </span>
            </div>
          </section>

          {/* ANALYSIS THIRD: Radar + Flat Shortfall Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-5 surface-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-fna-subtext">
                  Safety Radar
                </h3>
                <span className="text-xs font-semibold tabular-nums text-fna-text">
                  {summary.overallFinancialHealthScore}/100
                </span>
              </div>
              <ShortfallRadar
                shortfalls={shortfalls}
                currency={currency}
                onSelectCategory={() => {}}
              />
            </section>

            <section className="lg:col-span-7 surface-card overflow-hidden">
              <div className="px-4 py-3 border-b border-fna-border">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-fna-subtext">
                  Pillar Gap Assessment
                </h3>
              </div>
              <div className="divide-y divide-fna-border">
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
                      <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                        <div>
                          <span className="text-[10px] text-fna-muted block">Required</span>
                          <span className="font-medium text-fna-text">
                            {formatCurrency(item.requiredAmount, currency, 0, isPrivacyMode)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-fna-muted block">Existing</span>
                          <span className="font-medium text-fna-text">
                            {formatCurrency(item.existingAmount, currency, 0, isPrivacyMode)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-fna-muted block">Shortfall</span>
                          <span
                            className={`font-semibold ${
                              item.shortfallAmount > 0 ? "text-[#D9534F]" : "text-[#16A47B]"
                            }`}
                          >
                            {item.shortfallAmount > 0
                              ? `-${formatCurrency(item.shortfallAmount, currency, 0, isPrivacyMode)}`
                              : "Covered"}
                          </span>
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

      {/* STEP 2: ILLNESS & INCOME SHIELD */}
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

      {/* STEP 3: PRIORITY SEQUENCER */}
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
