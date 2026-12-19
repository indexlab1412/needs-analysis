"use client";

import React, { useMemo } from "react";
import { useFinancialStore } from "@/context/financial-store";
import { Dependent, EducationDestinationPreset } from "@/lib/fna/types";
import { formatCurrency, generateId } from "@/lib/utils";
import { Plus, Trash2, GraduationCap } from "lucide-react";
import {
  EditableSectionHeader,
  CalculatedSectionHeader,
  CurrencyInput,
  PercentInput,
} from "./workspace/FormField";
import { KeyFigure, KeyFigureGroup } from "./ui/KeyFigure";

const UNI_PRESETS: Record<EducationDestinationPreset, { label: string; todayCost: number }> = {
  local_public: { label: "Local Public Uni (NUS/NTU/SMU)", todayCost: 45000 },
  local_medicine: { label: "Local Medicine / Dentistry", todayCost: 160000 },
  overseas_aus_uk: { label: "Australia / UK University", todayCost: 220000 },
  overseas_us: { label: "US Private University", todayCost: 400000 },
  custom: { label: "Custom Amount", todayCost: 50000 },
};

export const EducationPlannerView: React.FC = () => {
  const { profile, updateProfile, currency, isPrivacyMode } = useFinancialStore();
  const { assumptions } = profile;

  const children = useMemo(
    () => profile.dependents.filter((d) => d.relationship === "child"),
    [profile.dependents]
  );
  const eduInflationRate = (assumptions.educationInflationRate || 5.0) / 100;
  const investmentReturnRate = (assumptions.investmentReturnRate || 6.5) / 100;

  const handleAddChild = () => {
    const newChild: Dependent = {
      id: generateId("child"),
      name: `Child ${children.length + 1}`,
      relationship: "child",
      age: 2,
      yearsOfSupportNeeded: 18,
      monthlySupportAmount: 600,
      tertiaryEducationTarget: 45000,
      yearsToTertiary: 16,
      educationDestinationPreset: "local_public",
      currentEducationSavingsAssigned: 0,
      monthlyEducationSavings: 0,
    };
    updateProfile((p) => ({ ...p, dependents: [newChild, ...p.dependents] }));
  };

  const removeChild = (id: string) => {
    updateProfile((p) => ({ ...p, dependents: p.dependents.filter((d) => d.id !== id) }));
  };

  const updateChild = (id: string, updates: Partial<Dependent>) => {
    updateProfile((p) => ({
      ...p,
      dependents: p.dependents.map((d) => (d.id === id ? { ...d, ...updates } : d)),
    }));
  };

  const calculateChildFutureEduCost = (child: Dependent) => {
    const todayCost = Number(child.tertiaryEducationTarget) || 45000;
    const years = Math.max(1, Number(child.yearsToTertiary) || Math.max(1, 18 - (child.age || 0)));
    return Math.round(todayCost * Math.pow(1 + eduInflationRate, years));
  };

  const calculateMonthlyDcaNeeded = (futureCost: number, savedSoFar: number, years: number) => {
    if (years <= 0) return 0;
    const remaining = Math.max(0, futureCost - savedSoFar * Math.pow(1 + investmentReturnRate, years));
    if (remaining <= 0) return 0;
    const r = investmentReturnRate / 12;
    const n = years * 12;
    return Math.round((remaining * r) / (Math.pow(1 + r, n) - 1));
  };

  const { totalFutureCost, totalSaved, totalMonthlyDca } = useMemo(() => {
    let fTotal = 0;
    let sTotal = 0;
    let dTotal = 0;
    for (const c of children) {
      const fCost = calculateChildFutureEduCost(c);
      const saved = Number(c.currentEducationSavingsAssigned) || 0;
      const yrs = Math.max(1, Number(c.yearsToTertiary) || Math.max(1, 18 - (c.age || 0)));
      fTotal += fCost;
      sTotal += saved;
      dTotal += calculateMonthlyDcaNeeded(fCost, saved, yrs);
    }
    return { totalFutureCost: fTotal, totalSaved: sTotal, totalMonthlyDca: dTotal };
  }, [children, eduInflationRate, investmentReturnRate]);

  const revisionKey = useMemo(
    () =>
      children
        .map((c) => `${c.id}:${c.name}:${c.age}:${c.tertiaryEducationTarget}:${c.currentEducationSavingsAssigned}`)
        .join("|"),
    [children]
  );

  return (
    <div className="space-y-5">
      {/* 1. INPUT FIRST: Child Profiles & Education Targets */}
      <section aria-label="Children Education Inputs" className="form-panel p-4 sm:p-5 space-y-4">
        <EditableSectionHeader
          title={`Children's Education Profiles (${children.length})`}
          description={`Enter age, target university cost, and earmarked savings. Tuition is inflated at ${assumptions.educationInflationRate}% p.a.`}
          revisionKey={revisionKey}
          rightSlot={
            <button
              type="button"
              onClick={handleAddChild}
              className="btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Child</span>
            </button>
          }
        />

        {children.length === 0 ? (
          <div className="p-6 text-center space-y-2.5 border border-dashed border-[#9AA6BC] dark:border-[#47567A] rounded-xl">
            <GraduationCap className="w-8 h-8 text-fna-muted mx-auto" />
            <p className="text-xs text-fna-subtext">No children added yet.</p>
            <button
              type="button"
              onClick={handleAddChild}
              className="btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Child Profile</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {children.map((child) => {
              const yearsLeft = Math.max(1, Number(child.yearsToTertiary) || Math.max(1, 18 - (child.age || 0)));
              const futureCost = calculateChildFutureEduCost(child);
              const saved = Number(child.currentEducationSavingsAssigned) || 0;
              const monthlyDca = calculateMonthlyDcaNeeded(futureCost, saved, yearsLeft);
              const progressPct = futureCost > 0 ? Math.min(100, Math.round((saved / futureCost) * 100)) : 0;

              return (
                <div key={child.id} className="rounded-xl border border-fna-border overflow-hidden">
                  <div className="p-3.5 sm:p-4 bg-fna-card space-y-3">
                    <div className="flex items-end gap-2.5 flex-wrap sm:flex-nowrap">
                      <div className="flex-1 min-w-[160px]">
                        <label className="field-label">Child Name</label>
                        <input
                          type="text"
                          value={child.name}
                          onChange={(e) => updateChild(child.id, { name: e.target.value })}
                          className="form-input w-full px-3 py-2 text-[13px] font-medium min-h-[40px]"
                        />
                      </div>
                      <PercentInput
                        label="Current Age"
                        value={child.age}
                        onChange={(val) =>
                          updateChild(child.id, {
                            age: Math.max(0, Math.min(25, Math.round(val))),
                            yearsToTertiary: Math.max(1, 18 - Math.round(val)),
                          })
                        }
                        suffix="yrs"
                        className="w-28 shrink-0"
                      />
                      <button
                        type="button"
                        onClick={() => removeChild(child.id)}
                        className="p-2.5 rounded-lg text-fna-muted hover:text-[#D9534F] hover:bg-[#D9534F]/10 transition-colors cursor-pointer mb-0.5 shrink-0"
                        aria-label="Remove child"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="field-label">University Destination</label>
                        <select
                          value={child.educationDestinationPreset || "local_public"}
                          onChange={(e) => {
                            const key = e.target.value as EducationDestinationPreset;
                            updateChild(child.id, {
                              educationDestinationPreset: key,
                              tertiaryEducationTarget: UNI_PRESETS[key].todayCost,
                            });
                          }}
                          className="form-input w-full px-2.5 py-2 text-[13px] font-medium min-h-[40px] cursor-pointer"
                        >
                          {(Object.keys(UNI_PRESETS) as EducationDestinationPreset[]).map((key) => (
                            <option key={key} value={key}>
                              {UNI_PRESETS[key].label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <CurrencyInput
                        label="Cost in Today's Value"
                        currency={currency}
                        value={child.tertiaryEducationTarget}
                        onChange={(val) =>
                          updateChild(child.id, {
                            tertiaryEducationTarget: Math.max(0, val),
                            educationDestinationPreset: "custom",
                          })
                        }
                      />
                      <CurrencyInput
                        label="Funds Earmarked"
                        currency={currency}
                        value={child.currentEducationSavingsAssigned}
                        onChange={(val) => updateChild(child.id, { currentEducationSavingsAssigned: Math.max(0, val) })}
                      />
                    </div>
                  </div>

                  {/* Flat Read-Only Calculated Output Strip */}
                  <div className="px-3.5 sm:px-4 py-3 bg-[#EEF1F6] dark:bg-[#101524] border-t border-[#DFE4EC] dark:border-[#222B43] space-y-2">
                    <CalculatedSectionHeader
                      title={`Projected University Fund (${yearsLeft} yrs away)`}
                      subtitle={`${progressPct}% Funded`}
                    />
                    <div className="w-full h-1.5 rounded-full bg-[#DCE2EC] dark:bg-[#1E263D] overflow-hidden">
                      <div className="h-full rounded-full bg-[#5148D8]" style={{ width: `${progressPct}%` }} />
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                      <div>
                        <span className="text-[10px] text-fna-muted block">Future Cost</span>
                        <span className="font-semibold text-fna-text">
                          {formatCurrency(futureCost, currency, 0, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-fna-muted block">Earmarked</span>
                        <span className="font-semibold text-fna-text">
                          {formatCurrency(saved, currency, 0, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-fna-muted block">Monthly DCA Needed</span>
                        <span className="font-semibold text-[#16A47B]">
                          {formatCurrency(monthlyDca, currency, 0, isPrivacyMode)}/mo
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

      {/* 2. CALCULATION SECOND: Total University Summary */}
      {children.length > 0 && (
        <section aria-label="Total Education Summary" className="calc-panel p-4 sm:p-5 space-y-3">
          <CalculatedSectionHeader title="Combined University Funding Summary" />
          <KeyFigureGroup>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
            <div className="min-w-0">
              <span className="text-[11px] text-fna-subtext block">Total Future Cost</span>
              <KeyFigure
                value={totalFutureCost}
                formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                isMasked={isPrivacyMode}
                size="lg"
                className="mt-0.5"
              />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] text-fna-subtext block">Total Earmarked</span>
              <KeyFigure
                value={totalSaved}
                formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                isMasked={isPrivacyMode}
                size="lg"
                className="mt-0.5"
              />
            </div>
            <div className="col-span-2 sm:col-span-1 min-w-0">
              <span className="text-[11px] text-fna-subtext block">Combined Monthly DCA</span>
              <KeyFigure
                value={totalMonthlyDca}
                formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                suffix="/mo"
                isMasked={isPrivacyMode}
                size="lg"
                tone="success"
                className="mt-0.5"
              />
            </div>
          </div>
          </KeyFigureGroup>
        </section>
      )}
    </div>
  );
};
