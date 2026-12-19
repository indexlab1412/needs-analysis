"use client";

import React from "react";
import { ChevronLeft, Calculator, Wand2 } from "lucide-react";

interface WorkspaceHeaderProps {
  title: string;
  description: string;
  periodLabel?: string;
  onBack: () => void;
  onOpenFormula?: () => void;
  formulaLabel?: string;
  onOpenWizard?: () => void;
  wizardLabel?: string;
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  title,
  description,
  periodLabel,
  onBack,
  onOpenFormula,
  formulaLabel = "How It's Calculated",
  onOpenWizard,
  wizardLabel = "Full Wizard",
}) => {
  return (
    <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-1">
      <div className="flex items-start gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="mt-0.5 p-1.5 rounded-lg border border-fna-border bg-fna-card text-fna-subtext hover:text-fna-text hover:bg-fna-surface transition-colors cursor-pointer shrink-0"
          title="Back to Overview"
          aria-label="Back to Overview"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-fna-text">
              {title}
            </h1>
            {periodLabel && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium status-pill-neutral shrink-0">
                {periodLabel}
              </span>
            )}
          </div>
          <p className="text-xs text-fna-subtext leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      {(onOpenFormula || onOpenWizard) && (
        <div className="flex items-center gap-2 pl-9 sm:pl-0 shrink-0 flex-wrap">
          {onOpenFormula && (
            <button
              type="button"
              onClick={onOpenFormula}
              className="btn-secondary px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5 text-[#5148D8] dark:text-[#9892F2]" />
              <span>{formulaLabel}</span>
            </button>
          )}
          {onOpenWizard && (
            <button
              type="button"
              onClick={onOpenWizard}
              className="px-2 py-1.5 rounded-lg text-[11px] font-medium text-fna-subtext hover:text-fna-text hover:bg-fna-surface transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Wand2 className="w-3 h-3" />
              <span>{wizardLabel}</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
