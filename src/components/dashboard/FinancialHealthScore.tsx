"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import { KeyFigure, CriticalBadge } from "../ui/KeyFigure";

interface FinancialHealthScoreProps {
  score: number;
  criticalGapsCount: number;
  warningGapsCount?: number;
  onClick?: () => void;
  variant?: "ring" | "bar";
}

export function getHealthStatusMeta(score: number) {
  if (score >= 80) {
    return {
      label: "Healthy",
      strokeColor: "#16A47B",
      pillClass: "status-pill-success",
      textClass: "text-[#16A47B]",
      dotClass: "bg-[#16A47B]",
    };
  }
  if (score >= 60) {
    return {
      label: "Needs Attention",
      strokeColor: "#F0A44B",
      pillClass: "status-pill-warning",
      textClass: "text-[#D48729] dark:text-[#F0A44B]",
      dotClass: "bg-[#F0A44B]",
    };
  }
  return {
    label: "Action Required",
    strokeColor: "#D9534F",
    pillClass: "status-pill-error",
    textClass: "text-[#D9534F]",
    dotClass: "bg-[#D9534F]",
  };
}

export const FinancialHealthScore: React.FC<FinancialHealthScoreProps> = ({
  score,
  criticalGapsCount,
  warningGapsCount = 0,
  onClick,
  variant = "ring",
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const meta = getHealthStatusMeta(clamped);

  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const gapSummary =
    criticalGapsCount > 0
      ? `${criticalGapsCount} critical ${criticalGapsCount === 1 ? "gap" : "gaps"} to address`
      : warningGapsCount > 0
      ? `${warningGapsCount} ${warningGapsCount === 1 ? "area" : "areas"} to review`
      : "Core pillars on track";

  const Wrapper = onClick ? "button" : "div";

  if (variant === "bar") {
    return (
      <Wrapper
        {...(onClick ? { type: "button" as const, onClick } : {})}
        className={`w-full text-left space-y-2 ${onClick ? "cursor-pointer group" : ""}`}
      >
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-[11px] font-medium text-fna-subtext block">Financial Health</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-fna-text">
                {clamped}
              </span>
              <span className="text-xs font-medium text-fna-muted">/100</span>
            </div>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${meta.pillClass}`}>
            {meta.label}
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-fna-surface overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${clamped}%`, backgroundColor: meta.strokeColor }}
          />
        </div>
        <p className="text-xs text-fna-subtext">{gapSummary}</p>
      </Wrapper>
    );
  }

  return (
    <Wrapper
      {...(onClick ? { type: "button" as const, onClick } : {})}
      className={`flex items-center gap-3.5 text-left px-3.5 py-2.5 rounded-xl bg-fna-surface/70 border border-fna-border transition-all ${
        onClick ? "cursor-pointer hover:border-[#CBD2DF] dark:hover:border-[#364161] hover:bg-fna-surface group" : ""
      }`}
      title={onClick ? "View Protection & Shortfall Details" : undefined}
    >
      {/* Subtle Circular Progress Ring */}
      <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
        <svg className="w-14 h-14 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
            className="text-fna-border"
          />
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke={meta.strokeColor}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums text-fna-text">
          {clamped}
        </span>
      </div>

      {/* Text Summary */}
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-fna-subtext">Financial Health</span>
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
        </div>
        <div className="flex items-baseline gap-1.5 mt-0.5">
          <KeyFigure
            value={clamped}
            formatFn={(v) => `${Math.round(v)}`}
            suffix="/100"
            size="lg"
          />
          <span className={`text-[11px] font-semibold ${meta.textClass}`}>{meta.label}</span>
        </div>
        <div className="mt-1 flex items-center gap-1">
          {criticalGapsCount > 0 ? (
            <CriticalBadge label={gapSummary} tone="error" />
          ) : (
            <p className="text-[11px] text-fna-subtext flex items-center gap-0.5 truncate">
              <span className="truncate">{gapSummary}</span>
              {onClick && (
                <ChevronRight className="w-3 h-3 text-fna-muted group-hover:text-fna-text group-hover:translate-x-0.5 transition-all shrink-0" />
              )}
            </p>
          )}
        </div>
      </div>
    </Wrapper>
  );
};
