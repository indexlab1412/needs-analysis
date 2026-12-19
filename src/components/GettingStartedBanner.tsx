"use client";

import React, { useState } from "react";
import { useFinancialStore } from "@/context/financial-store";
import { SAMPLE_PROFILES } from "@/lib/fna/sample-data";
import {
  Wand2,
  Users,
  X,
  RotateCcw,
  ArrowRight,
  Info,
} from "lucide-react";

export const GettingStartedBanner: React.FC = () => {
  const {
    profile,
    isSamplePreset,
    goToWizardStep,
    loadPreset,
    resetProfile,
    isWelcomeGuideDismissed,
    setWelcomeGuideDismissed,
    setIsGuideModalOpen,
  } = useFinancialStore();

  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  if (isWelcomeGuideDismissed) {
    return null;
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-fna-card border border-fna-border text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-[#5148D8]/10 text-[#5148D8] dark:text-[#9892F2] flex items-center justify-center shrink-0">
            <Info className="w-3.5 h-3.5" />
          </span>
          <p className="text-[11px] sm:text-xs text-fna-subtext truncate">
            {isSamplePreset ? (
              <>
                Viewing sample data for <strong className="text-fna-text font-semibold">{profile.name}</strong>. Personalise your plan anytime.
              </>
            ) : (
              <>
                Use the Setup Wizard to refresh your baseline details anytime.
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pl-9 sm:pl-0 flex-wrap">
          <button
            type="button"
            onClick={() => goToWizardStep(1, "hub")}
            className="btn-primary px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
          >
            <Wand2 className="w-3 h-3" />
            <span>Setup Wizard</span>
          </button>

          {isSamplePreset && (
            <button
              type="button"
              onClick={() => setIsTemplateModalOpen(true)}
              className="btn-secondary px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
            >
              <Users className="w-3 h-3 text-fna-subtext" />
              <span>Presets</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsGuideModalOpen(true)}
            className="px-2 py-1.5 text-[11px] font-medium text-fna-subtext hover:text-fna-text transition-colors cursor-pointer"
          >
            Guide
          </button>

          <button
            type="button"
            onClick={() => setWelcomeGuideDismissed(true)}
            className="p-1.5 rounded-lg text-fna-muted hover:text-fna-text hover:bg-fna-surface transition-colors cursor-pointer"
            title="Dismiss notice"
            aria-label="Dismiss onboarding notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Template Selection Modal */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C101E]/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-fna-card border border-fna-border rounded-2xl max-w-md w-full p-5 shadow-xl text-fna-text space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-fna-border">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#5148D8]/10 text-[#5148D8] flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-fna-text">Choose Starting Template</h3>
                  <p className="text-[11px] text-fna-subtext">Pick a life-stage baseline or start fresh</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTemplateModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-fna-surface text-fna-muted hover:text-fna-text transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {Object.entries(SAMPLE_PROFILES).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    loadPreset(key);
                    setIsTemplateModalOpen(false);
                  }}
                  className="w-full text-left p-3 rounded-xl border border-fna-border hover:border-[#5148D8]/50 hover:bg-fna-surface/60 transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-fna-text group-hover:text-[#5148D8]">
                      {item.label}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-fna-muted group-hover:text-[#5148D8] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-[11px] text-fna-subtext mt-1 leading-snug">{item.description}</p>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-fna-border flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  resetProfile();
                  setIsTemplateModalOpen(false);
                }}
                className="py-2 px-3 rounded-lg text-xs font-semibold text-[#D9534F] hover:bg-[#D9534F]/10 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Start Clean (Blank)
              </button>
              <button
                type="button"
                onClick={() => setIsTemplateModalOpen(false)}
                className="btn-secondary text-xs px-3 py-2 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
