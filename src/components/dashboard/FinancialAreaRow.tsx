"use client";

import React from "react";
import { LucideIcon, ChevronRight } from "lucide-react";

export type AreaStatusTone = "success" | "warning" | "error" | "neutral";

interface FinancialAreaRowProps {
  icon: LucideIcon;
  title: string;
  description: string;
  statusLabel: string;
  tone: AreaStatusTone;
  /** Only pass when backed by a real application calculation (0–100). */
  progressPercent?: number;
  progressColor?: string;
  onClick: () => void;
}

const PILL_CLASS: Record<AreaStatusTone, string> = {
  success: "status-pill-success",
  warning: "status-pill-warning",
  error: "status-pill-error",
  neutral: "status-pill-neutral",
};

const ICON_TONE: Record<AreaStatusTone, string> = {
  success: "text-[#16A47B] bg-[#16A47B]/10",
  warning: "text-[#C77E20] dark:text-[#F0A44B] bg-[#F0A44B]/14",
  error: "text-[#D9534F] bg-[#D9534F]/10",
  neutral: "text-fna-subtext bg-fna-surface",
};

const BAR_COLOR: Record<AreaStatusTone, string> = {
  success: "#16A47B",
  warning: "#F0A44B",
  error: "#D9534F",
  neutral: "#9AA2B2",
};

export const FinancialAreaRow: React.FC<FinancialAreaRowProps> = ({
  icon: Icon,
  title,
  description,
  statusLabel,
  tone,
  progressPercent,
  progressColor,
  onClick,
}) => {
  const hasProgress = typeof progressPercent === "number" && !Number.isNaN(progressPercent);
  const clamped = hasProgress ? Math.max(0, Math.min(100, Math.round(progressPercent))) : 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full p-3.5 sm:px-4 sm:py-3.5 flex items-center gap-3 text-left hover:bg-fna-surface/60 transition-colors cursor-pointer group"
    >
      <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${ICON_TONE[tone]}`}>
        <Icon className="w-4 h-4" />
      </span>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-fna-text truncate">{title}</span>
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium shrink-0 ${PILL_CLASS[tone]}`}>
            {statusLabel}
          </span>
        </div>

        <p className="text-[11px] text-fna-subtext truncate">{description}</p>

        {hasProgress && (
          <div className="pt-0.5 flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-fna-surface overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${clamped}%`,
                  backgroundColor: progressColor || BAR_COLOR[tone],
                }}
              />
            </div>
          </div>
        )}
      </div>

      <ChevronRight className="w-4 h-4 text-fna-muted group-hover:text-fna-text group-hover:translate-x-0.5 transition-all shrink-0" />
    </button>
  );
};
