"use client";

import React, { useEffect, useState, useRef } from "react";
import { Check } from "lucide-react";

interface AutoSaveBadgeProps {
  /** Changes whenever the underlying edited data changes, triggering a subtle Saved pulse. */
  revisionKey: string | number;
  label?: string;
}

export const AutoSaveBadge: React.FC<AutoSaveBadgeProps> = ({
  revisionKey,
  label = "Auto-saved",
}) => {
  const [justSaved, setJustSaved] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setJustSaved(true);
    const timer = setTimeout(() => setJustSaved(false), 1800);
    return () => clearTimeout(timer);
  }, [revisionKey]);

  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md transition-colors shrink-0 ${
        justSaved
          ? "status-pill-success"
          : "text-fna-muted bg-fna-surface"
      }`}
    >
      <Check className="w-3 h-3" />
      <span>{justSaved ? "Saved" : label}</span>
    </span>
  );
};
