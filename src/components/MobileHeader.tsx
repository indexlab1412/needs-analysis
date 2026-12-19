"use client";

import React, { useState, useEffect } from "react";
import { useFinancialStore } from "@/context/financial-store";
import { SAMPLE_PROFILES } from "@/lib/fna/sample-data";
import { DashboardNavigation } from "./dashboard/DashboardNavigation";
import {
  FileText,
  RotateCcw,
  X,
  QrCode,
  Globe,
  HelpCircle,
  ArrowRight,
  BookOpen,
  Sun,
  Moon,
  Monitor,
  Eye,
  EyeOff,
  Settings2,
} from "lucide-react";

export const MobileHeader: React.FC = () => {
  const {
    resetProfile,
    loadPreset,
    currency,
    setCurrency,
    setIsReportModalOpen,
    setWelcomeGuideDismissed,
    setIsSyncModalOpen,
    setIsGuideModalOpen,
    themeMode,
    setThemeMode,
    isPrivacyMode,
    togglePrivacyMode,
  } = useFinancialStore();

  const [isOptionsOpen, setIsOptionsOpen] = useState(false);

  // Allow dashboard sections to open the unified settings sheet cleanly
  useEffect(() => {
    const handleOpen = () => setIsOptionsOpen(true);
    window.addEventListener("fna:open-settings", handleOpen);
    return () => window.removeEventListener("fna:open-settings", handleOpen);
  }, []);

  return (
    <>
      <DashboardNavigation onOpenSettings={() => setIsOptionsOpen(true)} />

      {/* Unified Settings & Plan Tools Modal */}
      {isOptionsOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-[#0C101E]/60 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setIsOptionsOpen(false)}
          />

          <div className="fixed left-3 right-3 sm:left-auto sm:right-6 top-16 sm:w-[400px] mx-auto bg-fna-card border border-fna-border rounded-2xl shadow-xl p-5 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-4 max-h-[82vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-fna-border">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#171D35] dark:bg-[#5148D8] text-white flex items-center justify-center">
                  <Settings2 className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-fna-text">Plan Settings &amp; Tools</h3>
                  <p className="text-[11px] text-fna-subtext">Preferences, exports, sync, and presets</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOptionsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-fna-surface text-fna-muted hover:text-fna-text transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Preferences */}
            <div className="space-y-2">
              <div className="text-[10px] font-semibold text-fna-muted uppercase tracking-wider px-0.5">
                Preferences
              </div>

              {/* Currency */}
              <div className="p-2.5 rounded-xl bg-fna-surface/70 border border-fna-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-fna-subtext" />
                  <span className="text-xs font-medium text-fna-text">Currency</span>
                </div>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="text-xs font-semibold bg-fna-card text-fna-text rounded-lg px-2.5 py-1.5 border border-fna-border outline-none cursor-pointer"
                >
                  <option value="SGD">S$ (SGD)</option>
                  <option value="USD">$ (USD)</option>
                  <option value="MYR">RM (MYR)</option>
                  <option value="AUD">A$ (AUD)</option>
                  <option value="EUR">€ (EUR)</option>
                  <option value="GBP">£ (GBP)</option>
                </select>
              </div>

              {/* Privacy Shield */}
              <div className="p-2.5 rounded-xl bg-fna-surface/70 border border-fna-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {isPrivacyMode ? (
                    <EyeOff className="w-4 h-4 text-[#16A47B] shrink-0" />
                  ) : (
                    <Eye className="w-4 h-4 text-fna-subtext shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-fna-text">Privacy Mask (Alt+P)</div>
                    <p className="text-[10px] text-fna-subtext truncate">
                      Hide income, net worth &amp; balances
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={togglePrivacyMode}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                    isPrivacyMode ? "bg-[#16A47B]" : "bg-[#CBD2DF] dark:bg-[#364161]"
                  }`}
                  role="switch"
                  aria-checked={isPrivacyMode}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                      isPrivacyMode ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Appearance */}
              <div className="p-2.5 rounded-xl bg-fna-surface/70 border border-fna-border flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 shrink-0">
                  <Sun className="w-4 h-4 text-fna-subtext" />
                  <span className="text-xs font-medium text-fna-text">Appearance</span>
                </div>
                <div className="inline-flex items-center gap-0.5 bg-fna-card p-0.5 rounded-lg border border-fna-border">
                  <button
                    type="button"
                    onClick={() => setThemeMode("light")}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                      themeMode === "light"
                        ? "bg-[#171D35] text-white"
                        : "text-fna-subtext hover:text-fna-text"
                    }`}
                  >
                    <Sun className="w-3 h-3" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setThemeMode("dark")}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                      themeMode === "dark"
                        ? "bg-[#5148D8] text-white"
                        : "text-fna-subtext hover:text-fna-text"
                    }`}
                  >
                    <Moon className="w-3 h-3" />
                    <span>Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setThemeMode("system")}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                      themeMode === "system"
                        ? "bg-[#171D35] dark:bg-[#5148D8] text-white"
                        : "text-fna-subtext hover:text-fna-text"
                    }`}
                  >
                    <Monitor className="w-3 h-3" />
                    <span>Auto</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Tools */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold text-fna-muted uppercase tracking-wider px-0.5">
                Tools &amp; Reports
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsOptionsOpen(false);
                  setIsReportModalOpen(true);
                }}
                className="w-full p-2.5 rounded-xl bg-fna-surface/50 hover:bg-fna-surface border border-fna-border flex items-center justify-between text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#5148D8] dark:text-[#9892F2]" />
                  <div>
                    <div className="text-xs font-semibold text-fna-text">Download Proposal Report</div>
                    <div className="text-[10px] text-fna-subtext">Printable financial needs summary</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-fna-muted group-hover:text-fna-text transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOptionsOpen(false);
                  setIsSyncModalOpen(true);
                }}
                className="w-full p-2.5 rounded-xl bg-fna-surface/50 hover:bg-fna-surface border border-fna-border flex items-center justify-between text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <QrCode className="w-4 h-4 text-[#16A47B]" />
                  <div>
                    <div className="text-xs font-semibold text-fna-text">Multi-Device Sync &amp; QR</div>
                    <div className="text-[10px] text-fna-subtext">End-to-end encrypted device pairing</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-fna-muted group-hover:text-fna-text transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOptionsOpen(false);
                  setIsGuideModalOpen(true);
                }}
                className="w-full p-2.5 rounded-xl bg-fna-surface/50 hover:bg-fna-surface border border-fna-border flex items-center justify-between text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-fna-subtext" />
                  <div>
                    <div className="text-xs font-semibold text-fna-text">Platform Guide &amp; Formulas</div>
                    <div className="text-[10px] text-fna-subtext">Step-by-step walkthrough</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-fna-muted group-hover:text-fna-text transition-colors" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setWelcomeGuideDismissed(false);
                  setIsOptionsOpen(false);
                }}
                className="w-full p-2.5 rounded-xl bg-fna-surface/50 hover:bg-fna-surface border border-fna-border flex items-center justify-between text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-fna-subtext" />
                  <div>
                    <div className="text-xs font-semibold text-fna-text">Show Getting Started Notice</div>
                    <div className="text-[10px] text-fna-subtext">Reopen the dashboard onboarding bar</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-fna-muted group-hover:text-fna-text transition-colors" />
              </button>
            </div>

            {/* Life Stage Templates */}
            <div className="pt-2 border-t border-fna-border space-y-1.5">
              <div className="text-[10px] font-semibold text-fna-muted uppercase tracking-wider px-0.5">
                Load Life Stage Preset
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {Object.entries(SAMPLE_PROFILES).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      loadPreset(key);
                      setIsOptionsOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-fna-surface/50 hover:bg-fna-surface border border-fna-border transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-fna-text">{item.label}</div>
                    <div className="text-[10px] text-fna-subtext line-clamp-1">{item.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-fna-border flex justify-between items-center">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Start with a clean blank slate?")) {
                    resetProfile();
                    setIsOptionsOpen(false);
                  }
                }}
                className="text-xs font-semibold text-[#D9534F] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Start Clean (Blank)
              </button>
              <button
                type="button"
                onClick={() => setIsOptionsOpen(false)}
                className="btn-secondary text-xs px-3 py-1.5 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};
