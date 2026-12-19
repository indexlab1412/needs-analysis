"use client";

import React from "react";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

interface GuidedStepFooterProps {
  backLabel?: string;
  onBack?: () => void;
  nextLabel: string;
  onNext: () => void;
  isFinish?: boolean;
  helperText?: string;
}

export const GuidedStepFooter: React.FC<GuidedStepFooterProps> = ({
  backLabel,
  onBack,
  nextLabel,
  onNext,
  isFinish = false,
  helperText,
}) => {
  return (
    <div className="pt-4 mt-2 border-t border-fna-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div className="flex items-center gap-3 min-w-0">
        {onBack && backLabel ? (
          <button
            type="button"
            onClick={onBack}
            className="btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-fna-subtext" />
            <span>{backLabel}</span>
          </button>
        ) : helperText ? (
          <span className="text-[11px] text-fna-muted truncate">{helperText}</span>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onNext}
        className="btn-primary px-4 py-2.5 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap w-full sm:w-auto"
      >
        {isFinish && <CheckCircle2 className="w-3.5 h-3.5 text-[#16A47B] dark:text-white" />}
        <span>{nextLabel}</span>
        {!isFinish && <ArrowRight className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
};
