"use client";

import React from "react";
import { useFinancialStore } from "@/context/financial-store";
import { SyncStatusBadge } from "../SyncStatusBadge";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ShieldCheck,
  Target,
  Sliders,
  FolderLock,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Settings2,
} from "lucide-react";

interface DashboardNavigationProps {
  onOpenSettings: () => void;
}

type NavKey = "overview" | "cashflow" | "wealth" | "protection" | "goals" | "what_if" | "vault";

export const DashboardNavigation: React.FC<DashboardNavigationProps> = ({ onOpenSettings }) => {
  const {
    profile,
    summary,
    activeTab,
    setActiveTab,
    dashboardFocusArea,
    setDashboardFocusArea,
    isPrivacyMode,
    togglePrivacyMode,
    themeMode,
    toggleTheme,
    setIsSyncModalOpen,
  } = useFinancialStore();

  const criticalCount = summary.shortfalls.filter((s) => s.status === "critical").length;

  const isOverview =
    activeTab === "dashboard" && (dashboardFocusArea === "hub" || dashboardFocusArea === "couple");
  const isCashflow = activeTab === "dashboard" && dashboardFocusArea === "cashflow";
  const isWealth =
    activeTab === "dashboard" && (dashboardFocusArea === "net_worth" || dashboardFocusArea === "invest");
  const isProtection =
    activeTab === "shortfall" ||
    activeTab === "priorities" ||
    (activeTab === "dashboard" && dashboardFocusArea === "safety");
  const isGoals = activeTab === "dashboard" && dashboardFocusArea === "goals";
  const isWhatIf = activeTab === "simulator";
  const isVault = activeTab === "vault";

  const handleSelect = (key: NavKey) => {
    switch (key) {
      case "overview":
        setDashboardFocusArea("hub");
        setActiveTab("dashboard");
        break;
      case "cashflow":
        setDashboardFocusArea("cashflow");
        setActiveTab("dashboard");
        break;
      case "wealth":
        if (dashboardFocusArea !== "invest") {
          setDashboardFocusArea("net_worth");
        }
        setActiveTab("dashboard");
        break;
      case "protection":
        setDashboardFocusArea("safety");
        setActiveTab("dashboard");
        break;
      case "goals":
        setDashboardFocusArea("goals");
        setActiveTab("dashboard");
        break;
      case "what_if":
        setActiveTab("simulator");
        break;
      case "vault":
        setActiveTab("vault");
        break;
    }
  };

  const primaryItems: { key: NavKey; label: string; icon: React.ComponentType<{ className?: string }>; active: boolean; badge?: number }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard, active: isOverview },
    { key: "cashflow", label: "Cashflow", icon: ArrowLeftRight, active: isCashflow },
    { key: "wealth", label: "Wealth", icon: Wallet, active: isWealth },
    {
      key: "protection",
      label: "Protection",
      icon: ShieldCheck,
      active: isProtection,
      badge: criticalCount > 0 ? criticalCount : undefined,
    },
  ];

  const secondaryItems: { key: NavKey; label: string; icon: React.ComponentType<{ className?: string }>; active: boolean }[] = [
    { key: "goals", label: "Goals", icon: Target, active: isGoals },
    { key: "what_if", label: "What-If", icon: Sliders, active: isWhatIf },
    { key: "vault", label: "Vault", icon: FolderLock, active: isVault },
  ];

  return (
    <header className="sticky top-0 z-30 bg-fna-card/95 backdrop-blur-md border-b border-fna-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Row */}
        <div className="h-14 flex items-center justify-between gap-3">
          {/* Brand Identity */}
          <button
            type="button"
            onClick={() => handleSelect("overview")}
            className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer group"
            title="Return to Overview"
          >
            <span className="w-8 h-8 rounded-lg bg-[#171D35] dark:bg-[#5148D8] text-white flex items-center justify-center text-xs font-semibold tracking-tight shrink-0">
              FN
            </span>
            <div className="min-w-0 leading-tight">
              <div className="text-sm font-semibold tracking-tight text-fna-text">
                FNA Wealth
              </div>
              <div className="text-[10px] text-fna-muted truncate max-w-[140px] md:hidden">
                {profile.name || "My Money Plan"}
              </div>
            </div>
          </button>

          {/* Desktop Unified Navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 min-w-0">
            <div className="flex items-center gap-0.5">
              {primaryItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelect(item.key)}
                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      item.active
                        ? "bg-fna-surface text-fna-text font-semibold"
                        : "text-fna-subtext hover:text-fna-text hover:bg-fna-surface/60"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${item.active ? "text-[#5148D8] dark:text-[#9892F2]" : ""}`} />
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D9534F] shrink-0" aria-label={`${item.badge} critical gaps`} />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="h-4 w-px bg-fna-border mx-1.5 shrink-0" />

            <div className="flex items-center gap-0.5">
              {secondaryItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelect(item.key)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      item.active
                        ? "bg-fna-surface text-fna-text font-semibold"
                        : "text-fna-subtext hover:text-fna-text hover:bg-fna-surface/60"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${item.active ? "text-[#5148D8] dark:text-[#9892F2]" : ""}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <SyncStatusBadge onOpenModal={() => setIsSyncModalOpen(true)} />

            <button
              type="button"
              onClick={togglePrivacyMode}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                isPrivacyMode
                  ? "bg-[#16A47B] text-white border-[#16A47B]"
                  : "bg-fna-card text-fna-subtext border-fna-border hover:bg-fna-surface hover:text-fna-text"
              }`}
              title={isPrivacyMode ? "Show amounts (Alt+P)" : "Mask sensitive amounts (Alt+P)"}
              aria-label="Toggle privacy mode"
            >
              {isPrivacyMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-fna-border bg-fna-card text-fna-subtext hover:bg-fna-surface hover:text-fna-text transition-colors cursor-pointer"
              title={`Theme: ${themeMode}. Click to toggle.`}
              aria-label="Toggle theme"
            >
              {themeMode === "dark" ? (
                <Moon className="w-3.5 h-3.5" />
              ) : (
                <Sun className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="p-2 rounded-lg border border-fna-border bg-fna-card text-fna-subtext hover:bg-fna-surface hover:text-fna-text transition-colors cursor-pointer"
              title="Settings & Plan Tools"
              aria-label="Open settings"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mobile Primary Domain Switcher (Overview | Cashflow | Wealth | Protection) */}
        <div className="md:hidden pb-2 pt-0.5 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelect(item.key)}
                className={`flex-1 min-w-fit flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  item.active
                    ? "bg-[#171D35] dark:bg-[#5148D8] text-white font-semibold"
                    : "bg-fna-surface text-fna-subtext"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      item.active ? "bg-[#F0A44B]" : "bg-[#D9534F]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
