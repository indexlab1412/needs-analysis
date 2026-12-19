"use client";

import React, { useState, useMemo, useCallback } from "react";
import { useFinancialStore, DashboardFocusArea } from "@/context/financial-store";
import { formatCurrency } from "@/lib/utils";
import { CouplePlannerView } from "./CouplePlannerView";
import { MonthlyHistoryModal } from "./MonthlyHistoryModal";
import { QuickMonthlyCheckinModal } from "./QuickMonthlyCheckinModal";
import { FormulaModal, FormulaKey } from "./FormulaModal";
import { InvestmentReturnCalculatorModal } from "./InvestmentReturnCalculatorModal";
import { GettingStartedBanner } from "./GettingStartedBanner";
import { BackupReminderBanner } from "./BackupReminderBanner";
import { DashboardHeader } from "./dashboard/DashboardHeader";
import { FinancialSnapshot } from "./dashboard/FinancialSnapshot";
import { FinancialInsights, deriveContextualInsight } from "./dashboard/FinancialInsights";
import { RecommendedActions } from "./dashboard/RecommendedActions";
import { FinancialAreaOverview } from "./dashboard/FinancialAreaOverview";
import { PlanningConfiguration } from "./dashboard/PlanningConfiguration";
import { CashflowWorkspace } from "./workspace/CashflowWorkspace";
import { WealthWorkspace } from "./workspace/WealthWorkspace";
import { ProtectionWorkspace } from "./workspace/ProtectionWorkspace";
import { GoalsWorkspace } from "./workspace/GoalsWorkspace";
import { WorkspaceHeader } from "./workspace/WorkspaceHeader";
import { CheckCircle2, EyeOff } from "lucide-react";

export const DashboardView: React.FC = () => {
  const {
    summary,
    profile,
    currency,
    isPrivacyMode,
    togglePrivacyMode,
    setActiveTab,
    isQuickCheckinOpen,
    setIsQuickCheckinOpen,
    dashboardFocusArea,
    setDashboardFocusArea,
  } = useFinancialStore();

  const [loggedToast, setLoggedToast] = useState<string | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isFormulaModalOpen, setIsFormulaModalOpen] = useState(false);
  const [isInvestCalcOpen, setIsInvestCalcOpen] = useState(false);
  const [selectedFormulaKey, setSelectedFormulaKey] = useState<FormulaKey>("savings_rate");

  const openFormula = useCallback((key: FormulaKey) => {
    setSelectedFormulaKey(key);
    setIsFormulaModalOpen(true);
  }, []);

  const openSettingsSheet = useCallback(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("fna:open-settings"));
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setLoggedToast(msg);
    setTimeout(() => setLoggedToast(null), 3500);
  }, []);

  const contextualInsight = useMemo(
    () =>
      deriveContextualInsight(summary, (amount) =>
        formatCurrency(amount, currency, 0, isPrivacyMode)
      ),
    [summary, currency, isPrivacyMode]
  );

  const handleInsightNavigate = useCallback(
    (target: DashboardFocusArea | "shortfall") => {
      if (target === "shortfall") {
        setActiveTab("shortfall");
        return;
      }
      setDashboardFocusArea(target);
      setActiveTab("dashboard");
    },
    [setActiveTab, setDashboardFocusArea]
  );

  return (
    <div className="w-full space-y-4 sm:space-y-5 pb-28 md:pb-12 animate-in fade-in duration-200">
      {/* Face-to-Face Privacy Shield Notice Banner (When Active) */}
      {isPrivacyMode && (
        <div className="px-3.5 py-2.5 bg-[#16A47B]/[0.08] border border-[#16A47B]/30 rounded-xl flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-fna-text min-w-0">
            <span className="p-1 rounded-md bg-[#16A47B] text-white shrink-0">
              <EyeOff className="w-3.5 h-3.5" />
            </span>
            <p className="truncate">
              <strong className="font-semibold">Privacy Mode Active:</strong>{" "}
              <span className="text-fna-subtext">Sensitive balances are masked.</span>
            </p>
          </div>
          <button
            type="button"
            onClick={togglePrivacyMode}
            className="px-2.5 py-1 rounded-lg bg-[#16A47B] hover:bg-[#138F6B] text-white font-semibold text-[11px] shrink-0 cursor-pointer transition-colors"
          >
            Show
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {loggedToast && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-3 bg-[#171D35] dark:bg-[#5148D8] text-white rounded-xl text-xs font-medium flex items-center justify-between shadow-md"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#16A47B] dark:text-white shrink-0" /> {loggedToast}
          </span>
          <button
            type="button"
            onClick={() => setLoggedToast(null)}
            className="text-white/70 hover:text-white text-xs font-semibold ml-2 cursor-pointer"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* OVERVIEW COMMAND CENTRE */}
      {dashboardFocusArea === "hub" && (
        <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-200">
          <BackupReminderBanner />
          <GettingStartedBanner />

          <DashboardHeader
            onOpenSettings={openSettingsSheet}
            onOpenHistory={() => setIsHistoryModalOpen(true)}
            onLoggedToast={showToast}
          />

          <FinancialSnapshot />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            <div className="lg:col-span-7 space-y-4 sm:space-y-5 order-1">
              <FinancialInsights
                insight={contextualInsight}
                onNavigate={handleInsightNavigate}
              />
              <div className="hidden lg:block">
                <FinancialAreaOverview />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4 sm:space-y-5 order-2">
              <RecommendedActions />
              <div className="lg:hidden">
                <FinancialAreaOverview />
              </div>
              <PlanningConfiguration onOpenSettings={openSettingsSheet} />
            </div>
          </div>
        </div>
      )}

      {/* GUIDED WORKSPACE: CASHFLOW */}
      {dashboardFocusArea === "cashflow" && (
        <CashflowWorkspace
          onOpenFormula={openFormula}
          onOpenHistory={() => setIsHistoryModalOpen(true)}
          onLoggedToast={showToast}
        />
      )}

      {/* GUIDED WORKSPACE: WEALTH (NET WORTH & LOANS + INVESTMENTS & DCA) */}
      {(dashboardFocusArea === "net_worth" || dashboardFocusArea === "invest") && (
        <WealthWorkspace
          onOpenFormula={openFormula}
          onOpenInvestCalc={() => setIsInvestCalcOpen(true)}
        />
      )}

      {/* GUIDED WORKSPACE: PROTECTION */}
      {dashboardFocusArea === "safety" && (
        <ProtectionWorkspace onOpenFormula={openFormula} />
      )}

      {/* GUIDED WORKSPACE: GOALS & EDUCATION */}
      {dashboardFocusArea === "goals" && (
        <GoalsWorkspace onOpenFormula={openFormula} />
      )}

      {/* COUPLE & JOINT HOUSEHOLD WORKSPACE */}
      {dashboardFocusArea === "couple" && (
        <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-150">
          <WorkspaceHeader
            title="Couple & Joint Household"
            description={`Combined cashflow, dual CPF LIFE floors, and single-salary runway with ${profile.partner?.name || "Partner"}.`}
            onBack={() => setDashboardFocusArea("hub")}
            onOpenFormula={() => openFormula("couple_burn_rate")}
            formulaLabel="How Runway is Calculated"
          />
          <CouplePlannerView />
        </div>
      )}

      {/* Shared Modals */}
      <MonthlyHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
      />

      <QuickMonthlyCheckinModal
        isOpen={isQuickCheckinOpen}
        onClose={() => setIsQuickCheckinOpen(false)}
        onSuccessToast={showToast}
      />

      <FormulaModal
        isOpen={isFormulaModalOpen}
        onClose={() => setIsFormulaModalOpen(false)}
        initialKey={selectedFormulaKey}
      />

      <InvestmentReturnCalculatorModal
        isOpen={isInvestCalcOpen}
        onClose={() => setIsInvestCalcOpen(false)}
      />
    </div>
  );
};
