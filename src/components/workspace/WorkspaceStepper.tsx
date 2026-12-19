"use client";

import React from "react";
import { Check } from "lucide-react";

export interface StepperItem {
  id: string;
  stepNumber: number;
  label: string;
  shortLabel?: string;
  count?: number;
  isComplete?: boolean;
}

interface WorkspaceStepperProps {
  steps: StepperItem[];
  activeStepId: string;
  onSelectStep: (id: string) => void;
  ariaLabel?: string;
}

export const WorkspaceStepper: React.FC<WorkspaceStepperProps> = ({
  steps,
  activeStepId,
  onSelectStep,
  ariaLabel = "Workspace workflow steps",
}) => {
  return (
    <nav
      aria-label={ariaLabel}
      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 border-b border-fna-border"
    >
      {steps.map((step, index) => {
        const isActive = step.id === activeStepId;
        const isDone = Boolean(step.isComplete) && !isActive;

        return (
          <React.Fragment key={step.id}>
            <button
              type="button"
              onClick={() => onSelectStep(step.id)}
              aria-current={isActive ? "step" : undefined}
              className={`relative flex items-center gap-2 px-3 py-2 rounded-t-lg text-xs whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                isActive
                  ? "text-fna-text font-semibold"
                  : "text-fna-subtext hover:text-fna-text font-medium"
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 transition-colors ${
                  isActive
                    ? "bg-[#171D35] dark:bg-[#5148D8] text-white"
                    : isDone
                    ? "bg-[#16A47B]/15 text-[#16A47B]"
                    : "bg-fna-surface text-fna-subtext border border-fna-border"
                }`}
              >
                {isDone ? <Check className="w-3 h-3 stroke-[2.5]" /> : step.stepNumber}
              </span>

              <span className="hidden sm:inline">{step.label}</span>
              <span className="sm:hidden">{step.shortLabel || step.label}</span>

              {typeof step.count === "number" && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-fna-surface text-fna-subtext tabular-nums">
                  {step.count}
                </span>
              )}

              {isActive && (
                <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-[#5148D8] dark:bg-[#7C75EC]" />
              )}
            </button>

            {index < steps.length - 1 && (
              <span className="w-3 h-px bg-fna-border shrink-0 hidden sm:block" aria-hidden="true" />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
