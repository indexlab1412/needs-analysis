"use client";

import React, { useState } from "react";
import { useFinancialStore, DashboardFocusArea, CashflowSubTab, NetWorthSubTab, SafetySubTab, GoalsSubTab } from "@/context/financial-store";
import { formatCurrency, generateId } from "@/lib/utils";
import { IncomeItem } from "@/lib/fna/types";
import { NetWorthDonut } from "./Charts/NetWorthDonut";
import { CashflowBreakdown } from "./Charts/CashflowBreakdown";
import { ShortfallRadar } from "./Charts/ShortfallRadar";
import { InvestmentGrowthChart } from "./Charts/InvestmentGrowthChart";
import { LoanRundownChart } from "./Charts/LoanRundownChart";
import { GoalPlannerView } from "./GoalPlannerView";
import { ExpenseTrackerView } from "./ExpenseTrackerView";
import { LoanRefinanceView } from "./LoanRefinanceView";
import { CouplePlannerView } from "./CouplePlannerView";
import { EducationPlannerView } from "./EducationPlannerView";
import { PriorityPlannerView } from "./PriorityPlannerView";
import { IllnessShieldCard } from "./IllnessShieldCard";
import { MonthlyHistoryModal } from "./MonthlyHistoryModal";
import { QuickMonthlyCheckinModal } from "./QuickMonthlyCheckinModal";
import { FormulaModal, FormulaKey } from "./FormulaModal";
import { InvestmentReturnCalculatorModal } from "./InvestmentReturnCalculatorModal";
import { DividendSnowballView } from "./DividendSnowballView";
import { GettingStartedBanner } from "./GettingStartedBanner";
import { BackupReminderBanner } from "./BackupReminderBanner";
import { DashboardHeader } from "./dashboard/DashboardHeader";
import { FinancialSnapshot } from "./dashboard/FinancialSnapshot";
import { FinancialInsights, deriveContextualInsight } from "./dashboard/FinancialInsights";
import { RecommendedActions } from "./dashboard/RecommendedActions";
import { FinancialAreaOverview } from "./dashboard/FinancialAreaOverview";
import { PlanningConfiguration } from "./dashboard/PlanningConfiguration";
import { CollapsibleSection } from "./ui/CollapsibleSection";
import { NumericInput } from "./ui/NumericInput";
import {
  Sparkles,
  ArrowRight,
  Sliders,
  Wallet,
  ShieldCheck,
  Lightbulb,
  TrendingUp,
  CreditCard,
  PieChart,
  Target,
  Percent,
  Receipt,
  Users,
  Heart,
  GraduationCap,
  Layers,
  ChevronRight,
  ChevronLeft,
  ArrowUpRight,
  Calendar,
  Zap,
  CheckCircle2,
  History,
  Clock,
  Calculator,
  ListOrdered,
  Wand2,
  Edit3,
  Info,
  ChevronsUpDown,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  ExternalLink,
  LayoutGrid,
} from "lucide-react";

export const DashboardView: React.FC = () => {
  const {
    summary,
    profile,
    updateProfile,
    currency,
    isPrivacyMode,
    togglePrivacyMode,
    setActiveTab,
    goToWizardStep,
    isQuickCheckinOpen,
    setIsQuickCheckinOpen,
    setIsReportModalOpen,
    logMonthlyCashflow,
    closeMonthAndRollNext,
    captureYearlySnapshot,
    dashboardFocusArea,
    setDashboardFocusArea,
    cashflowSubTab,
    setCashflowSubTab,
    netWorthSubTab,
    setNetWorthSubTab,
    safetySubTab,
    setSafetySubTab,
    goalsSubTab,
    setGoalsSubTab,
    dashboardInvestSubTab,
    setDashboardInvestSubTab,
  } = useFinancialStore();

  const [loggedToast, setLoggedToast] = useState<string | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isFormulaModalOpen, setIsFormulaModalOpen] = useState(false);
  const [isInvestCalcOpen, setIsInvestCalcOpen] = useState(false);
  const [selectedFormulaKey, setSelectedFormulaKey] = useState<FormulaKey>("savings_rate");

  // Inner collapsible states for overview widgets
  const [isPaycheckOpen, setIsPaycheckOpen] = useState<boolean>(true);
  const [isAssetsOpen, setIsAssetsOpen] = useState<boolean>(true);
  const [isRadarOpen, setIsRadarOpen] = useState<boolean>(false);
  const [isActionsOpen, setIsActionsOpen] = useState<boolean>(true);
  const [isToolsOpen, setIsToolsOpen] = useState<boolean>(false);

  const areAllExpanded = isPaycheckOpen && isAssetsOpen && isRadarOpen && isActionsOpen && isToolsOpen;
  const toggleExpandAll = () => {
    const nextState = !areAllExpanded;
    setIsPaycheckOpen(nextState);
    setIsAssetsOpen(nextState);
    setIsRadarOpen(nextState);
    setIsActionsOpen(nextState);
    setIsToolsOpen(nextState);
  };

  const {
    netWorth,
    cashFlow,
    shortfalls,
    keyActionItems,
    investmentGrowthTrajectory,
    loanPayoffTrajectory,
    totalLoanInterestLifetime,
    computedGoals,
  } = summary;

  const discretionaryExpenses = Math.max(0, cashFlow.totalMonthlyExpenses - cashFlow.essentialMonthlyExpenses);

  const criticalCount = shortfalls.filter((s) => s.status === "critical").length;
  const childCount = profile.dependents.filter((d) => d.relationship === "child").length;
  const isCoupleEnabled = profile.partner?.isEnabled;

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
  const nextDate = new Date(nextYearNum, nextMonthNum - 1, 1);
  const nextMonthLabel = nextDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  // Inline income editing helpers for Monthly Cashflow
  const handleAddIncome = () => {
    const newItem: IncomeItem = {
      id: generateId("inc"),
      category: "employment",
      description: "Additional Income",
      monthlyAmount: 500,
    };
    updateProfile((p) => ({ ...p, incomes: [newItem, ...p.incomes] }));
  };

  const handleUpdateIncome = (id: string, updates: Partial<IncomeItem>) => {
    updateProfile((p) => ({
      ...p,
      incomes: p.incomes.map((i) => (i.id === id ? { ...i, ...updates } : i)),
    }));
  };

  const handleRemoveIncome = (id: string) => {
    updateProfile((p) => ({
      ...p,
      incomes: p.incomes.filter((i) => i.id !== id),
    }));
  };

  const openFormula = (key: FormulaKey) => {
    setSelectedFormulaKey(key);
    setIsFormulaModalOpen(true);
  };

  const openSettingsSheet = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("fna:open-settings"));
    }
  };

  const showToast = (msg: string) => {
    setLoggedToast(msg);
    setTimeout(() => setLoggedToast(null), 3500);
  };

  const contextualInsight = deriveContextualInsight(summary, (amount) =>
    formatCurrency(amount, currency, 0, isPrivacyMode)
  );

  const handleInsightNavigate = (target: DashboardFocusArea | "shortfall") => {
    if (target === "shortfall") {
      setActiveTab("shortfall");
      return;
    }
    setDashboardFocusArea(target);
    setActiveTab("dashboard");
  };

  return (
    <div className="w-full space-y-4 sm:space-y-5 pb-24 md:pb-12 animate-in fade-in duration-200">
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
        <div className="px-4 py-3 bg-[#171D35] dark:bg-[#5148D8] text-white rounded-xl text-xs font-medium flex items-center justify-between shadow-md">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#16A47B] dark:text-white shrink-0" /> {loggedToast}
          </span>
          <button
            type="button"
            onClick={() => setLoggedToast(null)}
            className="text-white/70 hover:text-white text-xs font-semibold ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* OVERVIEW COMMAND CENTRE (5-Section Premium Wealth Architecture)           */}
      {/* ========================================================================= */}
      {dashboardFocusArea === "hub" && (
        <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-200">
          {/* Compact Dismissible Notification Strips */}
          <BackupReminderBanner />
          <GettingStartedBanner />

          {/* Section A: Compact Profile, Financial Health Score & Integrated Monthly Pulse */}
          <DashboardHeader
            onOpenSettings={openSettingsSheet}
            onOpenHistory={() => setIsHistoryModalOpen(true)}
            onLoggedToast={showToast}
          />

          {/* Section B: Compact 4-Metric Financial Snapshot */}
          <FinancialSnapshot />

          {/* Responsive Main Content + Insights / Action Grid
              Mobile order: Insights -> Next Best Moves -> Health Breakdown -> Planning & Configuration
              Desktop grid: Left (Insights, Health Breakdown) | Right (Next Best Moves, Planning & Configuration) */}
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

      {/* Unified Wealth Sub-domain Switcher (when inside Net Worth or Investments) */}
      {(dashboardFocusArea === "net_worth" || dashboardFocusArea === "invest") && (
        <div className="inline-flex items-center p-1 rounded-xl bg-fna-surface border border-fna-border gap-1">
          <button
            type="button"
            onClick={() => setDashboardFocusArea("net_worth")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              dashboardFocusArea === "net_worth"
                ? "bg-fna-card text-fna-text shadow-sm"
                : "text-fna-subtext hover:text-fna-text"
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Net Worth &amp; Loans</span>
          </button>
          <button
            type="button"
            onClick={() => setDashboardFocusArea("invest")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              dashboardFocusArea === "invest"
                ? "bg-fna-card text-fna-text shadow-sm"
                : "text-fna-subtext hover:text-fna-text"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Investments &amp; Wealth Engine</span>
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: FOCUSED AREA WORKSPACE: MONTHLY CASHFLOW */}
      {/* ========================================================================= */}
      {dashboardFocusArea === "cashflow" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Workspace Sticky Header */}
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDashboardFocusArea("hub")}
                  className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  title="Return to Command Hub"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="w-7 h-7 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                  <Zap className="w-4 h-4" />
                </span>
                <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Monthly Cashflow &amp; Spending Workspace
                </h1>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 pl-9">
                Focus strictly on monthly paycheck retention, 50/30/20 budget allocations, and spending audit.
              </p>
            </div>

            <div className="flex items-center gap-2 pl-9 md:pl-0">
              <button
                type="button"
                onClick={() => openFormula("savings_rate")}
                className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-indigo-500" />
                <span>How It's Calculated</span>
              </button>

              <button
                type="button"
                onClick={() => goToWizardStep(2, "cashflow")}
                className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Wizard Step 2</span>
              </button>
            </div>
          </div>

          {/* Subpages Segmented Bar */}
          <div className="p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl flex gap-1 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setCashflowSubTab("split")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                cashflowSubTab === "split"
                  ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>1. Paycheck Split &amp; Calculations</span>
            </button>

            <button
              type="button"
              onClick={() => setCashflowSubTab("audit")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                cashflowSubTab === "audit"
                  ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <PieChart className="w-4 h-4" />
              <span>2. Spending Audit &amp; Bills ({profile.expenses.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setCashflowSubTab("history")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                cashflowSubTab === "history"
                  ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <History className="w-4 h-4" />
              <span>3. Check-In &amp; Past Logs ({profile.monthlyLogs?.length || 0})</span>
            </button>
          </div>

          {/* Subpage 1: Paycheck Split & Interactive Calculation Trace */}
          {cashflowSubTab === "split" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in duration-150">
              {/* Left Column: Visual Split Chart & Key Metrics */}
              <div className="lg:col-span-6 space-y-6">
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white">
                        Monthly Paycheck Flow
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Inflow vs Living Expenses vs Free Retained Savings
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                      {cashFlow.savingsRatePercentage}% Retained
                    </span>
                  </div>

                  <CashflowBreakdown
                    income={cashFlow.totalMonthlyIncome}
                    expenses={cashFlow.totalMonthlyExpenses}
                    savings={cashFlow.monthlyNetSavings}
                    savingsRate={cashFlow.savingsRatePercentage}
                    currency={currency}
                  />
                </div>

                {/* 50 / 30 / 20 Rule Card */}
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                      50 / 30 / 20 Budget Health
                    </span>
                    <button
                      type="button"
                      onClick={() => setCashflowSubTab("audit")}
                      className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Audit Bills &rarr;
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900">
                      <span className="text-[10px] text-amber-700 dark:text-amber-300 font-bold block">
                        Needs (Target 50%)
                      </span>
                      <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white mt-0.5 block">
                        {formatCurrency(cashFlow.essentialMonthlyExpenses, currency, 0, isPrivacyMode)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {cashFlow.totalMonthlyIncome > 0 ? Math.round((cashFlow.essentialMonthlyExpenses / cashFlow.totalMonthlyIncome) * 100) : 0}% of pay
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
                      <span className="text-[10px] text-rose-700 dark:text-rose-300 font-bold block">
                        Wants (Target 30%)
                      </span>
                      <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white mt-0.5 block">
                        {formatCurrency(discretionaryExpenses, currency, 0, isPrivacyMode)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {cashFlow.totalMonthlyIncome > 0 ? Math.round((discretionaryExpenses / cashFlow.totalMonthlyIncome) * 100) : 0}% of pay
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold block">
                        Save/Invest (20%)
                      </span>
                      <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white mt-0.5 block">
                        {formatCurrency(cashFlow.monthlyNetSavings + cashFlow.totalMonthlyDCAInvestments, currency, 0, isPrivacyMode)}
                      </span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                        {cashFlow.savingsRatePercentage}% achieved
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Calculation Lineage Trace + Inline Income Editor */}
              <div className="lg:col-span-6 space-y-6">
                {/* Mathematical Lineage Card */}
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                      <Calculator className="w-4 h-4" /> How These Numbers Are Calculated
                    </span>
                    <button
                      type="button"
                      onClick={() => openFormula("savings_rate")}
                      className="text-[11px] font-bold text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      Formula Details &rarr;
                    </button>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">1. Total Monthly Income</span>
                        <span className="text-[10px] text-slate-400">Sum of {profile.incomes.length} active income stream(s)</span>
                      </div>
                      <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">
                        +{formatCurrency(cashFlow.totalMonthlyIncome, currency, 0, isPrivacyMode)}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">2. Total Living Expenses</span>
                        <span className="text-[10px] text-slate-400">Needs ({formatCurrency(cashFlow.essentialMonthlyExpenses, currency, 0, isPrivacyMode)}) + Wants ({formatCurrency(discretionaryExpenses, currency, 0, isPrivacyMode)})</span>
                      </div>
                      <span className="font-black text-rose-600 dark:text-rose-400 text-sm">
                        -{formatCurrency(cashFlow.totalMonthlyExpenses, currency, 0, isPrivacyMode)}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between">
                      <div>
                        <span className="font-black text-indigo-950 dark:text-indigo-200 block">3. Monthly Net Savings (1 - 2)</span>
                        <span className="text-[10px] text-indigo-700/80 dark:text-indigo-300">Free surplus cash retained before DCA</span>
                      </div>
                      <span className="font-black text-indigo-600 dark:text-indigo-400 text-base">
                        +{formatCurrency(cashFlow.monthlyNetSavings, currency, 0, isPrivacyMode)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Inline Income Stream Quick-Editor */}
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Wallet className="w-4 h-4 text-emerald-500" />
                        Inline Monthly Income Editor
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Edit take-home numbers directly without leaving this workspace
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddIncome}
                      className="py-1 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Stream</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {profile.incomes.map((inc) => (
                      <div
                        key={inc.id}
                        className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs"
                      >
                        <input
                          type="text"
                          value={inc.description}
                          onChange={(e) => handleUpdateIncome(inc.id, { description: e.target.value })}
                          className="flex-1 bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none"
                          placeholder="e.g. Salary / Freelance"
                        />

                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-[10px] text-slate-400 font-bold">{currency}</span>
                          <NumericInput
                            value={inc.monthlyAmount}
                            onChange={(val) => handleUpdateIncome(inc.id, { monthlyAmount: val })}
                            placeholder="0"
                            className="w-24 bg-white dark:bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-black text-right text-emerald-600 dark:text-emerald-400"
                          />
                        </div>

                        {profile.incomes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveIncome(inc.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                            title="Remove income stream"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Subpage 2: Spending Audit & Itemized Bills */}
          {cashflowSubTab === "audit" && (
            <div className="animate-in fade-in duration-150">
              <ExpenseTrackerView />
            </div>
          )}

          {/* Subpage 3: Monthly Check-In, Close & History */}
          {cashflowSubTab === "history" && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-white dark:bg-slate-900 border-2 border-amber-500/40 rounded-3xl shadow-xs space-y-3">
                  <div className="flex items-center gap-2 text-xs font-black text-amber-700 dark:text-amber-300">
                    <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <span>Quick Check-In for {activeMonthLabel}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Update current month's take-home pay, bills, or irregular expenses in under 30 seconds.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsQuickCheckinOpen(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-4 h-4 fill-current text-slate-950" />
                    <span>Open 1-Click Monthly Check-In</span>
                  </button>
                </div>

                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                      <CheckCircle2 className="w-4 h-4 text-indigo-500" />
                      <span>Close Month &amp; Advance</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Archive {activeMonthLabel} numbers into your permanent financial history and roll forward to {nextMonthLabel}.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        logMonthlyCashflow();
                        setLoggedToast(`Recorded ${activeMonthLabel} milestone snapshot!`);
                        setTimeout(() => setLoggedToast(null), 3000);
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors cursor-pointer"
                    >
                      Log Snapshot
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        closeMonthAndRollNext();
                        setLoggedToast(`Archived ${activeMonthLabel} snapshot & advanced to ${nextMonthLabel}!`);
                        setTimeout(() => setLoggedToast(null), 4000);
                      }}
                      className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-sm transition-colors cursor-pointer"
                    >
                      Close &amp; Roll
                    </button>
                  </div>
                </div>
              </div>

              {/* Monthly Historical Logs Table */}
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                    <History className="w-4 h-4 text-indigo-500" />
                    Archived Monthly Snapshots ({profile.monthlyLogs?.length || 0})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsHistoryModalOpen(true)}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    View Full History Modal &rarr;
                  </button>
                </div>

                {(!profile.monthlyLogs || profile.monthlyLogs.length === 0) ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    No monthly snapshots archived yet. Complete a check-in or click "Log Snapshot" to start tracking.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {profile.monthlyLogs.slice().reverse().map((log) => (
                      <div
                        key={log.id}
                        className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white block">
                            {log.monthLabel || log.monthYear}
                          </span>
                          <span className="text-[10px] text-slate-400">{log.keyNotes || "Monthly Snapshot"}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-black text-emerald-600 dark:text-emerald-400 block">
                            +{formatCurrency(log.netSavings, currency, 0, isPrivacyMode)}
                          </span>
                          <span className="text-[10px] text-slate-400">{log.savingsRatePercentage}% saved</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: FOCUSED AREA WORKSPACE: NET WORTH, ASSETS & LOANS */}
      {/* ========================================================================= */}
      {dashboardFocusArea === "net_worth" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Header */}
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDashboardFocusArea("hub")}
                  className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  title="Return to Command Hub"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="w-7 h-7 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                  <Wallet className="w-4 h-4" />
                </span>
                <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Net Worth, Assets &amp; Loans Workspace
                </h1>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 pl-9">
                Manage your balance sheet, asset allocation, loan amortization, and refinancing savings.
              </p>
            </div>

            <div className="flex items-center gap-2 pl-9 md:pl-0">
              <button
                type="button"
                onClick={() => openFormula("net_worth")}
                className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-indigo-500" />
                <span>How It's Calculated</span>
              </button>

              <button
                type="button"
                onClick={() => goToWizardStep(3, "net_worth")}
                className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Wizard Step 3</span>
              </button>
            </div>
          </div>

          {/* Subpages Segmented Bar */}
          <div className="p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl flex gap-1 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setNetWorthSubTab("balance_sheet")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                netWorthSubTab === "balance_sheet"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <PieChart className="w-4 h-4" />
              <span>1. Balance Sheet &amp; Asset Allocation</span>
            </button>

            <button
              type="button"
              onClick={() => setNetWorthSubTab("rundown")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                netWorthSubTab === "rundown"
                  ? "bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>2. Loan Run-Down Schedule</span>
            </button>

            <button
              type="button"
              onClick={() => setNetWorthSubTab("refinance")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                netWorthSubTab === "refinance"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Percent className="w-4 h-4" />
              <span>3. Refinance &amp; Early Payoff</span>
            </button>
          </div>

          {netWorthSubTab === "balance_sheet" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in duration-150">
              <div className="lg:col-span-6 space-y-4">
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white">
                        Where Your Wealth Lives
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Total Assets: {formatCurrency(netWorth.totalAssets, currency, 0, isPrivacyMode)}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                      {profile.assets.length} Assets
                    </span>
                  </div>

                  <NetWorthDonut
                    assets={profile.assets}
                    insurancePolicies={profile.insurancePolicies}
                    currency={currency}
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                {/* Balance Sheet Calculation Lineage */}
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                    <Calculator className="w-4 h-4" /> Balance Sheet Math
                  </h3>

                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">Total Assets</span>
                        <span className="text-[10px] text-slate-400">Liquid Cash + Investments + CPF + Real Estate</span>
                      </div>
                      <span className="font-black text-emerald-600 dark:text-emerald-400 text-sm">
                        +{formatCurrency(netWorth.totalAssets, currency, 0, isPrivacyMode)}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">Total Liabilities</span>
                        <span className="text-[10px] text-slate-400">Mortgages, personal &amp; study loans ({profile.liabilities.length})</span>
                      </div>
                      <span className="font-black text-rose-600 dark:text-rose-400 text-sm">
                        -{formatCurrency(netWorth.totalLiabilities, currency, 0, isPrivacyMode)}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
                      <div>
                        <span className="font-black text-emerald-950 dark:text-emerald-200 block">Current Net Worth</span>
                        <span className="text-[10px] text-emerald-700/80 dark:text-emerald-300">Equity free of debt</span>
                      </div>
                      <span className="font-black text-emerald-600 dark:text-emerald-400 text-base">
                        {formatCurrency(netWorth.netWorth, currency, 0, isPrivacyMode)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => goToWizardStep(3, "net_worth")}
                      className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Assets &amp; Liabilities in Wizard &rarr;</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {netWorthSubTab === "rundown" && (
            <div className="animate-in fade-in duration-150">
              <LoanRundownChart
                trajectory={loanPayoffTrajectory}
                liabilities={profile.liabilities}
                currency={currency}
                totalLifetimeInterest={totalLoanInterestLifetime}
              />
            </div>
          )}

          {netWorthSubTab === "refinance" && (
            <div className="animate-in fade-in duration-150">
              <LoanRefinanceView />
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: FOCUSED AREA WORKSPACE: INVESTMENTS & WEALTH ENGINE */}
      {/* ========================================================================= */}
      {dashboardFocusArea === "invest" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDashboardFocusArea("hub")}
                  className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  title="Return to Command Hub"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="w-7 h-7 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  <TrendingUp className="w-4 h-4" />
                </span>
                <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Investments &amp; Wealth Engine Workspace
                </h1>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 pl-9">
                Robo-advisor regular DCA compounding, dividend snowball passive income, and return calculators.
              </p>
            </div>

            <div className="flex items-center gap-2 pl-9 md:pl-0">
              <button
                type="button"
                onClick={() => openFormula("retirement_nest_egg")}
                className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-indigo-500" />
                <span>How Nest Egg is Calculated</span>
              </button>

              <button
                type="button"
                onClick={() => setIsInvestCalcOpen(true)}
                className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Percent className="w-3.5 h-3.5" />
                <span>Calculate IRR / CAGR</span>
              </button>
            </div>
          </div>

          <div className="p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl flex gap-1 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setDashboardInvestSubTab("dca_growth")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                dashboardInvestSubTab === "dca_growth"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>1. Robos &amp; DCA Growth</span>
            </button>

            <button
              type="button"
              onClick={() => setDashboardInvestSubTab("dividends")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                dashboardInvestSubTab === "dividends"
                  ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span>❄️</span>
              <span>2. Dividend Snowball ({profile.stockHoldings?.length || 0})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsInvestCalcOpen(true)}
              className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40"
            >
              <Calculator className="w-4 h-4" />
              <span>3. Return Calculator (IRR)</span>
            </button>
          </div>

          {dashboardInvestSubTab === "dca_growth" && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <InvestmentGrowthChart
                trajectory={investmentGrowthTrajectory}
                assets={profile.assets}
                insurancePolicies={profile.insurancePolicies}
                currency={currency}
                retirementAge={profile.targetRetirementAge}
              />
            </div>
          )}

          {dashboardInvestSubTab === "dividends" && (
            <div className="animate-in fade-in duration-150">
              <DividendSnowballView />
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: FOCUSED AREA WORKSPACE: SAFETY NET & GAPS */}
      {/* ========================================================================= */}
      {dashboardFocusArea === "safety" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDashboardFocusArea("hub")}
                  className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  title="Return to Command Hub"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="w-7 h-7 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Safety Net &amp; Priority Protection Workspace
                </h1>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 pl-9">
                Audit insurance coverage gaps, Critical Illness salary replacement, and step-by-step priority sequencing.
              </p>
            </div>

            <div className="flex items-center gap-2 pl-9 md:pl-0">
              <button
                type="button"
                onClick={() => openFormula("critical_illness")}
                className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-indigo-500" />
                <span>How Gap is Calculated</span>
              </button>

              <button
                type="button"
                onClick={() => goToWizardStep(4, "safety")}
                className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Policies</span>
              </button>
            </div>
          </div>

          <div className="p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl flex gap-1 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setSafetySubTab("gaps")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                safetySubTab === "gaps"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>1. Radar Gaps &amp; Health</span>
            </button>

            <button
              type="button"
              onClick={() => setSafetySubTab("illness_shield")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                safetySubTab === "illness_shield"
                  ? "bg-white dark:bg-slate-900 text-pink-600 dark:text-pink-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>2. Illness &amp; Income Shield</span>
            </button>

            <button
              type="button"
              onClick={() => setSafetySubTab("priorities")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                safetySubTab === "priorities"
                  ? "bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <ListOrdered className="w-4 h-4" />
              <span>3. Priority Sequencer</span>
            </button>
          </div>

          {safetySubTab === "gaps" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in duration-150">
              <div className="lg:col-span-5 space-y-4">
                <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white">
                        Safety Radar
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Coverage across 5 financial pillars
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                      Score: {summary.overallFinancialHealthScore}/100
                    </span>
                  </div>

                  <ShortfallRadar
                    shortfalls={shortfalls}
                    currency={currency}
                    onSelectCategory={() => {}}
                  />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                {shortfalls.map((item) => (
                  <div
                    key={item.category}
                    className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        {item.title}
                      </span>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        item.status === "critical"
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400"
                          : item.status === "warning"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                      }`}>
                        {item.coverageRatio}% Covered
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">Required</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {formatCurrency(item.requiredAmount, currency, 0, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">Existing</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {formatCurrency(item.existingAmount, currency, 0, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">Shortfall</span>
                        <span className={`font-black ${item.shortfallAmount > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                          {item.shortfallAmount > 0 ? `-${formatCurrency(item.shortfallAmount, currency, 0, isPrivacyMode)}` : "None 🎉"}
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl mt-1">
                      {item.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {safetySubTab === "illness_shield" && (
            <div className="animate-in fade-in duration-150">
              <IllnessShieldCard />
            </div>
          )}

          {safetySubTab === "priorities" && (
            <div className="animate-in fade-in duration-150">
              <PriorityPlannerView />
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: FOCUSED AREA WORKSPACE: LIFE GOALS & KIDS */}
      {/* ========================================================================= */}
      {dashboardFocusArea === "goals" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDashboardFocusArea("hub")}
                  className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  title="Return to Command Hub"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="w-7 h-7 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                  <Target className="w-4 h-4" />
                </span>
                <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Life Goals &amp; Kids' Education Workspace
                </h1>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 pl-9">
                Time-horizon bucketed sinking funds, inflation compounding, and children's university funds.
              </p>
            </div>

            <div className="flex items-center gap-2 pl-9 md:pl-0">
              <button
                type="button"
                onClick={() => openFormula("goal_sinking_fund")}
                className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-indigo-500" />
                <span>How Sinking Fund is Calculated</span>
              </button>

              <button
                type="button"
                onClick={() => goToWizardStep(5, "goals")}
                className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Add Goal</span>
              </button>
            </div>
          </div>

          <div className="p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl flex gap-1 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setGoalsSubTab("milestones")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                goalsSubTab === "milestones"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Target className="w-4 h-4" />
              <span>1. 3-Bucket Milestones ({computedGoals.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setGoalsSubTab("education")}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                goalsSubTab === "education"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>2. Kids' University Fund ({childCount})</span>
            </button>
          </div>

          {goalsSubTab === "milestones" ? <GoalPlannerView /> : <EducationPlannerView />}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: FOCUSED AREA WORKSPACE: COUPLE PLAN */}
      {/* ========================================================================= */}
      {dashboardFocusArea === "couple" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDashboardFocusArea("hub")}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                title="Return to Command Hub"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="w-7 h-7 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
                <Heart className="w-4 h-4 fill-current" />
              </span>
              <div>
                <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Couple &amp; Joint Household Workspace
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Retiring together with {profile.partner?.name || "Partner"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openFormula("couple_burn_rate")}
              className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5 text-indigo-500" />
              <span>How Runway is Calculated</span>
            </button>
          </div>

          <CouplePlannerView />
        </div>
      )}

      {/* Historical Monthly Snapshots Modal */}
      <MonthlyHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
      />

      {/* 1-Click Monthly Check-In Modal */}
      <QuickMonthlyCheckinModal
        isOpen={isQuickCheckinOpen}
        onClose={() => setIsQuickCheckinOpen(false)}
        onSuccessToast={(msg) => {
          setLoggedToast(msg);
          setTimeout(() => setLoggedToast(null), 4000);
        }}
      />

      {/* Formula & Derivation Guide Modal */}
      <FormulaModal
        isOpen={isFormulaModalOpen}
        onClose={() => setIsFormulaModalOpen(false)}
        initialKey={selectedFormulaKey}
      />

      {/* Actual % Investment Return (CAGR / IRR) Modal */}
      <InvestmentReturnCalculatorModal
        isOpen={isInvestCalcOpen}
        onClose={() => setIsInvestCalcOpen(false)}
      />
    </div>
  );
};
