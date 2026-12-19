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
      className="surface-card fin-card-interactive p-3 sm:p-4 lg:p-5 text-left flex flex-col justify-between gap-2 w-full min-w-0 cursor-pointer group"
    >
      <div className="flex items-center justify-between gap-1.5 w-full">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 ${TONE_ICON_BG[tone]}`}>
            <Icon className="w-3.5 h-3.5" />
          </span>
          <span className="text-[11px] sm:text-xs font-medium text-fna-subtext truncate">{label}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <span className={`relative w-1.5 h-1.5 rounded-full ${TONE_DOT[tone]}`} />
          <ChevronRight className="w-3.5 h-3.5 text-fna-muted opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>

      {/* Full-width auto-fitted key figure */}
      <div className="w-full min-w-0 space-y-1 pt-0.5">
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
          <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-fna-text leading-tight">
            {value}
          </div>
        )}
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
