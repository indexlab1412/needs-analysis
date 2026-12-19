"use client";

import React, { useEffect, useRef, useState } from "react";
import { useFinancialStore } from "@/context/financial-store";
import { Home, Target, Sliders, FolderLock } from "lucide-react";

export const BottomNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    dashboardFocusArea,
    setDashboardFocusArea,
  } = useFinancialStore();

  const [isCompact, setIsCompact] = useState(false);
  const lastScrollYRef = useRef(0);
  const tickingRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lastScrollYRef.current = window.scrollY;

    const updateOnScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (currentY <= 32) {
        setIsCompact(false);
        lastScrollYRef.current = currentY;
      } else if (delta > 12 && currentY > 40) {
        setIsCompact(true);
        lastScrollYRef.current = currentY;
      } else if (delta < -10) {
        setIsCompact(false);
        lastScrollYRef.current = currentY;
      } else if (Math.abs(delta) > 0 && prefersReduced) {
        // Keep last anchor stable under reduced motion
        lastScrollYRef.current = currentY;
      }

      tickingRef.current = false;
    };

    const handleScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
        setIsCompact(false);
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
        setIsCompact(false);
        setDashboardFocusArea("goals");
        setActiveTab("dashboard");
      },
    },
    {
      id: "what_if" as const,
      label: "What-if",
      icon: Sliders,
      isActive: isWhatIfActive,
      onClick: () => {
        setIsCompact(false);
        setActiveTab("simulator");
      },
    },
    {
      id: "vault" as const,
      label: "Vault",
      icon: FolderLock,
      isActive: isVaultActive,
      onClick: () => {
        setIsCompact(false);
        setActiveTab("vault");
      },
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      style={{
        bottom: "max(0.75rem, calc(env(safe-area-inset-bottom, 0px) + 0.5rem))",
      }}
      className="md:hidden fixed left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-1.5rem)]"
    >
      <div
        className={`flex items-center rounded-full bg-white/90 dark:bg-[#141B30]/90 backdrop-blur-xl border border-[#D5DCE8] dark:border-[#2C3757] shadow-[0_10px_30px_-6px_rgba(23,29,53,0.18)] dark:shadow-[0_10px_30px_-6px_rgba(0,0,0,0.55)] transition-all duration-200 ease-out ${
          isCompact ? "px-1.5 py-1.5 gap-1" : "px-2 py-1.5 gap-1"
        }`}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.onClick}
              aria-label={tab.label}
              aria-current={tab.isActive ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center rounded-full transition-all duration-200 ease-out cursor-pointer min-h-[44px] ${
                isCompact ? "min-w-[46px] px-2.5 py-1.5" : "min-w-[62px] px-3 py-1.5"
              } ${
                tab.isActive
                  ? "bg-[#171D35] dark:bg-[#5148D8] text-white shadow-sm"
                  : "text-fna-subtext hover:text-fna-text active:scale-95"
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span
                className={`text-[10px] leading-none font-semibold overflow-hidden whitespace-nowrap transition-all duration-200 ease-out ${
                  isCompact
                    ? "max-h-0 opacity-0 mt-0"
                    : "max-h-4 opacity-100 mt-1"
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
