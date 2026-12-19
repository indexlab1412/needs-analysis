"use client";

import React from "react";
import { PencilLine, Calculator } from "lucide-react";
import { NumericInput } from "../ui/NumericInput";
import { AutoSaveBadge } from "./AutoSaveBadge";

interface EditableSectionHeaderProps {
  title: string;
  description?: string;
  revisionKey: string | number;
  rightSlot?: React.ReactNode;
}

export const EditableSectionHeader: React.FC<EditableSectionHeaderProps> = ({
  title,
  description,
  revisionKey,
  rightSlot,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-3 border-b border-fna-border/80">
      <div className="min-w-0 space-y-0.5">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-sm font-semibold tracking-tight text-fna-text">{title}</h2>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#5148D8]/10 text-[#5148D8] dark:bg-[#7C75EC]/15 dark:text-[#A9A4F5] shrink-0">
            <PencilLine className="w-2.5 h-2.5" />
            <span>Editable Inputs</span>
          </span>
        </div>
        {description && (
          <p className="text-xs text-fna-subtext leading-relaxed">{description}</p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <AutoSaveBadge revisionKey={revisionKey} />
        {rightSlot}
      </div>
    </div>
  );
};

interface CalculatedSectionHeaderProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

export const CalculatedSectionHeader: React.FC<CalculatedSectionHeaderProps> = ({
  title,
  subtitle = "Calculated · Read-Only",
  rightSlot,
}) => {
  return (
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <div className="flex items-center gap-1.5 min-w-0">
        <Calculator className="w-3.5 h-3.5 text-fna-muted shrink-0" />
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-fna-subtext truncate">
          {title}
        </h2>
      </div>
      {rightSlot || (
        <span className="text-[10px] font-medium text-fna-muted shrink-0">
          {subtitle}
        </span>
      )}
    </div>
  );
};

interface CurrencyInputProps {
  id?: string;
  label?: string;
  currency: string;
  value: number | undefined | null;
  onChange: (val: number) => void;
  placeholder?: string;
  ariaLabel?: string;
  allowDecimals?: boolean;
  skipMask?: boolean;
  className?: string;
}

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  id,
  label,
  currency,
  value,
  onChange,
  placeholder = "0",
  ariaLabel,
  allowDecimals = true,
  skipMask = false,
  className = "",
}) => {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      )}
      <div className="input-prefix-shell min-h-[40px]">
        <span className="input-addon">{currency}</span>
        <NumericInput
          id={id}
          value={value}
          onChange={onChange}
          allowDecimals={allowDecimals}
          skipMask={skipMask}
          placeholder={placeholder}
          aria-label={ariaLabel || label}
          className="input-shell-field px-3 py-2 text-[13px] font-semibold tabular-nums text-right"
        />
      </div>
    </div>
  );
};

interface PercentInputProps {
  id?: string;
  label?: string;
  value: number | undefined | null;
  onChange: (val: number) => void;
  placeholder?: string;
  ariaLabel?: string;
  suffix?: string;
  className?: string;
}

export const PercentInput: React.FC<PercentInputProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder = "0",
  ariaLabel,
  suffix = "%",
  className = "",
}) => {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      )}
      <div className="input-prefix-shell min-h-[40px]">
        <NumericInput
          id={id}
          value={value}
          onChange={onChange}
          allowDecimals
          skipMask
          placeholder={placeholder}
          aria-label={ariaLabel || label}
          className="input-shell-field px-3 py-2 text-[13px] font-semibold tabular-nums text-right"
        />
        <span className="input-addon input-addon-right">{suffix}</span>
      </div>
    </div>
  );
};
