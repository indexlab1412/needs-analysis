"use client";

import React from "react";
import { useFinancialStore } from "@/context/financial-store";
import {
  Wand2,
  Heart,
  ChevronRight,
  SlidersHorizontal,
  QrCode,
  FileText,
} from "lucide-react";

interface PlanningConfigurationProps {
  onOpenSettings: () => void;
}

export const PlanningConfiguration: React.FC<PlanningConfigurationProps> = ({
  onOpenSettings,
}) => {
  const {
    profile,
    currency,
    setPlanningCadence,
    setPlanningScope,
    goToWizardStep,
    setDashboardFocusArea,
    setActiveTab,
    setIsReportModalOpen,
    setIsSyncModalOpen,
  } = useFinancialStore();

  const cadence = profile.planningCadence || "monthly";
  const isJoint = profile.planningScope === "joint" || Boolean(profile.partner?.isEnabled);

  const openCoupleWorkspace = () => {
    if (!isJoint) {
      setPlanningScope("joint");
    }
    setDashboardFocusArea("couple");
    setActiveTab("dashboard");
  };

  return (
    <section aria-label="Planning and Configuration" className="surface-card overflow-hidden">
      <div className="px-4 py-3 border-b border-fna-border flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight text-fna-text">
          Planning &amp; Configuration
        </h2>
        <button
          type="button"
          onClick={() => setIsReportModalOpen(true)}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-fna-subtext hover:text-fna-text transition-colors cursor-pointer"
        >
          <FileText className="w-3 h-3" />
          <span>Proposal Report</span>
        </button>
      </div>

      <div className="divide-y divide-fna-border">
        {/* Holistic Setup Wizard */}
        <button
          type="button"
          onClick={() => goToWizardStep(1, "hub")}
          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-fna-surface/60 transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-[#5148D8]/10 text-[#5148D8] dark:text-[#9892F2] flex items-center justify-center shrink-0">
              <Wand2 className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-fna-text">Holistic Setup Wizard</div>
              <div className="text-[11px] text-fna-subtext truncate">
                Update baseline details, policies &amp; retirement targets
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-fna-muted group-hover:text-fna-text group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>

        {/* Couple & Joint Planning (Optional) */}
        <button
          type="button"
          onClick={openCoupleWorkspace}
          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-fna-surface/60 transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-fna-surface text-fna-subtext flex items-center justify-center shrink-0">
              <Heart className={`w-4 h-4 ${isJoint ? "text-[#D9534F] fill-[#D9534F]/20" : ""}`} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-fna-text">Couple &amp; Joint Planning</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium status-pill-neutral">
                  {isJoint ? "Active" : "Optional"}
                </span>
              </div>
              <div className="text-[11px] text-fna-subtext truncate">
                {isJoint
                  ? `Joint household with ${profile.partner?.name || "Partner"}`
                  : "Simulate dual income & single-salary runway"}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-fna-muted group-hover:text-fna-text group-hover:translate-x-0.5 transition-all shrink-0" />
        </button>

        {/* Inline Mode Switches: Monthly/Annual & Solo/Couple */}
        <div className="px-4 py-3 space-y-2.5 bg-fna-surface/40">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-fna-subtext font-medium">Planning Mode</span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-fna-card border border-fna-border">
              <button
                type="button"
                onClick={() => setPlanningCadence("monthly")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  cadence === "monthly"
                    ? "bg-[#171D35] dark:bg-[#5148D8] text-white"
                    : "text-fna-subtext hover:text-fna-text"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setPlanningCadence("yearly")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  cadence === "yearly"
                    ? "bg-[#171D35] dark:bg-[#5148D8] text-white"
                    : "text-fna-subtext hover:text-fna-text"
                }`}
              >
                Annual
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-fna-subtext font-medium">Planning Scope</span>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-fna-card border border-fna-border">
              <button
                type="button"
                onClick={() => setPlanningScope("individual")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  !isJoint
                    ? "bg-[#171D35] dark:bg-[#5148D8] text-white"
                    : "text-fna-subtext hover:text-fna-text"
                }`}
              >
                Solo
              </button>
              <button
                type="button"
                onClick={() => setPlanningScope("joint")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  isJoint
                    ? "bg-[#171D35] dark:bg-[#5148D8] text-white"
                    : "text-fna-subtext hover:text-fna-text"
                }`}
              >
                Couple
              </button>
            </div>
          </div>
        </div>

        {/* Sync & Other Preferences */}
        <div className="px-4 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIsSyncModalOpen(true)}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-fna-subtext hover:text-fna-text transition-colors cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Device Sync</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-fna-subtext hover:text-fna-text transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Preferences ({currency})</span>
          </button>
        </div>
      </div>
    </section>
  );
};
