"use client";

import React, { useState } from "react";
import { useFinancialStore } from "@/context/financial-store";
import { formatCurrency } from "@/lib/utils";
import { FinancialHealthScore } from "./FinancialHealthScore";
import { KeyFigure } from "../ui/KeyFigure";
import {
  ChevronDown,
  ChevronUp,
  FileText,
  History,
  Settings2,
  Zap,
  Calendar,
  CheckCircle2,
  BookOpen,
} from "lucide-react";

interface DashboardHeaderProps {
  onOpenSettings: () => void;
  onOpenHistory: () => void;
  onLoggedToast: (msg: string) => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  onOpenSettings,
  onOpenHistory,
  onLoggedToast,
}) => {
  const {
    profile,
    summary,
    currency,
    isPrivacyMode,
    isSamplePreset,
    setPlanningCadence,
    setIsQuickCheckinOpen,
    setIsReportModalOpen,
    setIsGuideModalOpen,
    setActiveTab,
    logMonthlyCashflow,
    closeMonthAndRollNext,
    captureYearlySnapshot,
  } = useFinancialStore();

  const [isPulseExpanded, setIsPulseExpanded] = useState(false);

  const { cashFlow, shortfalls } = summary;
  const criticalCount = shortfalls.filter((s) => s.status === "critical").length;
  const warningCount = shortfalls.filter((s) => s.status === "warning").length;

  const cadence = profile.planningCadence || "monthly";
  const isYearly = cadence === "yearly";

  const activeMonthYear = profile.activePlanningMonthYear || "2026-08";
  const [yStr, mStr] = activeMonthYear.split("-");
  const activeDate = new Date(parseInt(yStr || "2026", 10), parseInt(mStr || "8", 10) - 1, 1);
  const activeMonthLabel = activeDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  let nextMonthNum = parseInt(mStr || "8", 10) + 1;
  let nextYearNum = parseInt(yStr || "2026", 10);
  if (nextMonthNum > 12) {
    nextMonthNum = 1;
    nextYearNum += 1;
  }
  const nextMonthLabel = new Date(nextYearNum, nextMonthNum - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const displayName = profile.name || "My Money Plan";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "MP";

  const isSurplus = cashFlow.monthlyNetSavings >= 0;

  return (
    <section className="surface-card overflow-hidden">
      {/* Section A: Compact Profile & Financial Health Header */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: User Identity & Metadata */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#171D35] dark:bg-[#5148D8] text-white flex items-center justify-center text-sm font-semibold tracking-wide shrink-0 shadow-sm">
            {initials}
          </div>

          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-fna-text truncate">
                {displayName}
              </h1>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-medium shrink-0 ${
                  isSamplePreset ? "status-pill-warning" : "status-pill-neutral"
                }`}
              >
                {isSamplePreset ? "Sample" : "Custom"}
              </span>
            </div>

            <p className="text-xs text-fna-subtext flex items-center gap-1.5 flex-wrap">
              <span>Age {profile.currentAge}</span>
              <span className="text-fna-muted">·</span>
              <span>Retire target {profile.targetRetirementAge}</span>
              {profile.partner?.isEnabled && (
                <>
                  <span className="text-fna-muted">·</span>
                  <span>Joint with {profile.partner.name || "Partner"}</span>
                </>
              )}
            </p>

            {/* Compact action links */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsReportModalOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-fna-subtext hover:text-fna-text transition-colors cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                <span>Report</span>
              </button>
              <button
                type="button"
                onClick={() => setIsGuideModalOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-fna-subtext hover:text-fna-text transition-colors cursor-pointer"
              >
                <BookOpen className="w-3 h-3" />
                <span>Guide</span>
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-fna-subtext hover:text-fna-text transition-colors cursor-pointer"
              >
                <Settings2 className="w-3 h-3" />
                <span>Settings</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Prominent Financial Health Score */}
        <div className="shrink-0 sm:max-w-[260px] w-full sm:w-auto">
          <FinancialHealthScore
            score={summary.overallFinancialHealthScore}
            criticalGapsCount={criticalCount}
            warningGapsCount={warningCount}
            onClick={() => setActiveTab("shortfall")}
          />
        </div>
      </div>

      {/* Section 8: Integrated Monthly Pulse Strip */}
      <div className="bg-fna-surface/75 border-t border-fna-border px-4 sm:px-5 py-2.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          {/* Pulse Summary */}
          <div className="flex items-center gap-2.5 flex-wrap text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-fna-text">
              {isYearly ? (
                <Calendar className="w-3.5 h-3.5 text-[#5148D8]" />
              ) : (
                <Zap className="w-3.5 h-3.5 text-[#D48729]" />
              )}
              <span>{isYearly ? `${new Date().getFullYear()} Annual Review` : `${activeMonthLabel} Pulse`}</span>
            </span>
            <span className="text-fna-muted hidden sm:inline">·</span>
            <span className="text-fna-subtext tabular-nums inline-flex items-baseline gap-1.5 flex-wrap">
              <KeyFigure
                value={Math.abs(cashFlow.monthlyNetSavings)}
                formatFn={(v) => formatCurrency(v, currency, 0, isPrivacyMode)}
                prefix={isSurplus ? "+" : "-"}
                suffix="/mo"
                isMasked={isPrivacyMode}
                size="inline"
                tone={isSurplus ? "success" : "error"}
              />
              <span>({cashFlow.savingsRatePercentage}% saved)</span>
            </span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Monthly / Annual Mode Switcher */}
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

            <button
              type="button"
              onClick={() => setIsQuickCheckinOpen(true)}
              className="btn-primary px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Zap className="w-3 h-3" />
              <span>Monthly Check-In</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPulseExpanded((prev) => !prev)}
              className="btn-secondary px-2 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
              aria-expanded={isPulseExpanded}
              title={isPulseExpanded ? "Hide pulse details" : "Expand pulse details"}
            >
              <span className="hidden sm:inline">Details</span>
              {isPulseExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-fna-subtext" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-fna-subtext" />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Pulse Detail Area */}
        {isPulseExpanded && (
          <div className="mt-3 pt-3 border-t border-fna-border grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-7 grid grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-fna-card border border-fna-border">
                <span className="text-[10px] text-fna-muted block">
                  {isYearly ? "Annual Inflow" : "Monthly Inflow"}
                </span>
                <span className="font-semibold tabular-nums text-fna-text mt-0.5 block">
                  {formatCurrency(
                    isYearly ? cashFlow.totalMonthlyIncome * 12 : cashFlow.totalMonthlyIncome,
                    currency,
                    0,
                    isPrivacyMode
                  )}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-fna-card border border-fna-border">
                <span className="text-[10px] text-fna-muted block">
                  {isYearly ? "Annual Expenses" : "Monthly Expenses"}
                </span>
                <span className="font-semibold tabular-nums text-fna-text mt-0.5 block">
                  {formatCurrency(
                    isYearly ? cashFlow.totalMonthlyExpenses * 12 : cashFlow.totalMonthlyExpenses,
                    currency,
                    0,
                    isPrivacyMode
                  )}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-fna-card border border-fna-border">
                <span className="text-[10px] text-fna-muted block">
                  {isYearly ? "Annual DCA" : "Monthly DCA"}
                </span>
                <span className="font-semibold tabular-nums text-[#5148D8] dark:text-[#9892F2] mt-0.5 block">
                  {formatCurrency(
                    isYearly ? cashFlow.totalMonthlyDCAInvestments * 12 : cashFlow.totalMonthlyDCAInvestments,
                    currency,
                    0,
                    isPrivacyMode
                  )}
                </span>
              </div>
            </div>

            <div className="md:col-span-5 flex flex-wrap items-center md:justify-end gap-2">
              {isYearly ? (
                <button
                  type="button"
                  onClick={() => {
                    captureYearlySnapshot();
                    onLoggedToast(`Captured ${new Date().getFullYear()} annual snapshot!`);
                  }}
                  className="btn-secondary px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A47B]" />
                  <span>Capture {new Date().getFullYear()} Snapshot</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      logMonthlyCashflow();
                      onLoggedToast(`Recorded ${activeMonthLabel} snapshot.`);
                    }}
                    className="btn-secondary px-2.5 py-1.5 text-[11px] cursor-pointer"
                  >
                    Log Snapshot
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeMonthAndRollNext();
                      onLoggedToast(`Closed ${activeMonthLabel} & moved to ${nextMonthLabel}.`);
                    }}
                    className="btn-secondary px-2.5 py-1.5 text-[11px] cursor-pointer"
                  >
                    Close &amp; Roll
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onOpenHistory}
                className="btn-secondary px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                <History className="w-3 h-3 text-fna-subtext" />
                <span>History ({profile.monthlyLogs?.length || 0})</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
