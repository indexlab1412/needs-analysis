"use client";

import React from "react";
import { LucideIcon, ChevronRight } from "lucide-react";

interface FinancialMetricCardProps {
  label: string;
  value: string;
  description: string;
  icon: LucideIcon;
  tone?: "default" | "success" | "warning" | "error" | "indigo";
  onClick?: () => void;
}

const TONE_DOT: Record<NonNullable<FinancialMetricCardProps["tone"]>, string> = {
  default: "bg-fna-muted",
  success: "bg-[#16A47B]",
  warning: "bg-[#F0A44B]",
  error: "bg-[#D9534F]",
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
  value,
  description,
  icon: Icon,
  tone = "default",
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="surface-card fin-card-interactive p-3.5 sm:p-4 text-left flex flex-col justify-between gap-2.5 w-full cursor-pointer group"
    >
      <div className="flex items-center justify-between gap-2 w-full">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${TONE_ICON_BG[tone]}`}>
            <Icon className="w-3.5 h-3.5" />
          </span>
          <span className="text-[11px] font-medium text-fna-subtext truncate">{label}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <span className={`w-1.5 h-1.5 rounded-full ${TONE_DOT[tone]}`} />
          <ChevronRight className="w-3.5 h-3.5 text-fna-muted opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>

      <div className="min-w-0">
        <div className="text-lg sm:text-xl font-semibold tracking-tight tabular-nums text-fna-text truncate">
          {value}
        </div>
        <p className="text-[11px] text-fna-subtext mt-0.5 truncate leading-snug">
          {description}
        </p>
      </div>
    </button>
  );
};
