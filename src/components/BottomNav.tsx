"use client";

import React from "react";
import { useFinancialStore } from "@/context/financial-store";
import { Home, Target, Sliders, FolderLock } from "lucide-react";

export const BottomNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    dashboardFocusArea,
    setDashboardFocusArea,
  } = useFinancialStore();

  const isHomeActive = activeTab === "dashboard" && dashboardFocusArea !== "goals";
  const isGoalsActive = activeTab === "dashboard" && dashboardFocusArea === "goals";
  const isWhatIfActive = activeTab === "simulator";
  const isVaultActive = activeTab === "vault";

  const tabs = [
    {
      id: "home" as const,
      label: "Home",
      icon: Home,
      isActive: isHomeActive,
      onClick: () => {
        setDashboardFocusArea("hub");
        setActiveTab("dashboard");
      },
    },
    {
      id: "goals" as const,
      label: "Goals",
      icon: Target,
      isActive: isGoalsActive,
      onClick: () => {
        setDashboardFocusArea("goals");
        setActiveTab("dashboard");
      },
    },
    {
      id: "what_if" as const,
      label: "What-if",
      icon: Sliders,
      isActive: isWhatIfActive,
      onClick: () => setActiveTab("simulator"),
    },
    {
      id: "vault" as const,
      label: "Vault",
      icon: FolderLock,
      isActive: isVaultActive,
      onClick: () => setActiveTab("vault"),
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-fna-card/95 backdrop-blur-lg border-t border-fna-border pb-safe"
    >
      <div className="max-w-md mx-auto px-2 h-15 flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.onClick}
              className={`relative flex flex-col items-center justify-center min-w-[68px] min-h-[56px] px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                tab.isActive
                  ? "text-[#5148D8] dark:text-[#9892F2]"
                  : "text-fna-subtext hover:text-fna-text"
              }`}
            >
              {tab.isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-[#5148D8] dark:bg-[#9892F2]" />
              )}
              <Icon className="w-[19px] h-[19px]" />
              <span className={`text-[11px] mt-1 leading-none ${tab.isActive ? "font-semibold" : "font-medium"}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
