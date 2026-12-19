"use client";

import React from "react";
import { LucideIcon, ChevronRight } from "lucide-react";
import { KeyFigure } from "../ui/KeyFigure";

interface FinancialMetricCardProps {
  label: string;
  numericValue?: number;
  formatFn?: (val: number) => string;
  prefix?: string;
  suffix?: string;
  isMasked?: boolean;
  /** Fallback text when not backed by a single numeric figure (e.g., "3 Goals") */
  value?: string;
  description: string;
  descriptionTitle?: string;
  icon: LucideIcon;
  tone?: "default" | "success" | "warning" | "error" | "indigo";
  onClick?: () => void;
}

const TONE_DOT: Record<NonNullable<FinancialMetricCardProps["tone"]>, string> = {
  default: "bg-fna-muted",
  success: "bg-[#16A47B]",
  warning: "bg-[#F0A44B]",
  error: "bg-[#D9534F] text-[#D9534F] critical-halo",
  indigo: "bg-[#5148D8]",
};

const TONE_ICON_BG: Record<NonNullable<FinancialMetricCardProps["tone"]>, string> = {
  default: "bg-fna-surface text-fna-subtext",
  success: "bg-[#16A47B]/10 text-[#16A47B]",
  warning: "bg-[#F0A44B]/15 text-[#C77E20] dark:text-[#F0A44B]",
  error: "bg-[#D9534F]/10 text-[#D9534F]",
  indigo: "bg-[#5148D8]/10 text-[#5148D8] dark:text-[#8E87F0]",
};

export const FinancialMetricCard: React.FC<FinancialMetricCardProps> = ({
  label,
  numericValue,
  formatFn,
  prefix = "",
  suffix = "",
  isMasked = false,
  value,
  description,
  descriptionTitle,
  icon: Icon,
  tone = "default",
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="surface-card fin-card-interactive p-3.5 sm:p-4 text-left flex flex-col justify-between gap-2.5 w-full min-w-0 cursor-pointer group"
    >
      <div className="flex items-center justify-between gap-2 w-full">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${TONE_ICON_BG[tone]}`}>
            <Icon className="w-3.5 h-3.5" />
          </span>
          <span className="text-[11px] font-medium text-fna-subtext truncate">{label}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`relative w-1.5 h-1.5 rounded-full ${TONE_DOT[tone]}`} />
          <ChevronRight className="w-3.5 h-3.5 text-fna-muted opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>

      {/* Full-width key figure block (adaptive sizing prevents truncation on millions) */}
      <div className="w-full min-w-0 space-y-1">
        <div className="w-full overflow-hidden">
          {typeof numericValue === "number" && formatFn ? (
            <KeyFigure
              value={numericValue}
              formatFn={formatFn}
              prefix={prefix}
              suffix={suffix}
              isMasked={isMasked}
              size="hero"
              tone={tone === "error" ? "error" : "default"}
            />
          ) : (
            <div className="text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-fna-text leading-tight">
              {value}
            </div>
          )}
        </div>
        <p
          title={descriptionTitle}
          className="text-[11px] text-fna-subtext leading-snug line-clamp-2"
        >
          {description}
        </p>
      </div>
    </button>
  );
};
