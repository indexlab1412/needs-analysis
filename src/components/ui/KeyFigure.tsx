"use client";

import React, { useEffect, useRef, useState } from "react";

export type KeyFigureTone = "default" | "success" | "warning" | "error" | "indigo";
export type KeyFigureSize = "hero" | "lg" | "inline";

interface KeyFigureProps {
  value: number;
  formatFn: (val: number) => string;
  size?: KeyFigureSize;
  tone?: KeyFigureTone;
  isMasked?: boolean;
  prefix?: string;
  suffix?: string;
  className?: string;
  title?: string;
}

const TONE_CLASS: Record<KeyFigureTone, string> = {
  default: "text-fna-text",
  success: "text-[#16A47B]",
  warning: "text-[#C77E20] dark:text-[#F0A44B]",
  error: "text-[#D9534F]",
  indigo: "text-[#5148D8] dark:text-[#9892F2]",
};

function getAdaptiveSizeClass(size: KeyFigureSize, charLength: number): string {
  if (size === "hero") {
    if (charLength >= 15) return "text-sm sm:text-base lg:text-lg";
    if (charLength >= 12) return "text-base sm:text-lg lg:text-xl";
    if (charLength >= 10) return "text-lg sm:text-xl lg:text-2xl";
    return "text-xl sm:text-2xl lg:text-[26px]";
  }
  if (size === "lg") {
    if (charLength >= 15) return "text-xs sm:text-sm";
    if (charLength >= 12) return "text-sm sm:text-base";
    return "text-base sm:text-lg lg:text-xl";
  }
  // inline
  return "text-[13px] sm:text-sm";
}

/**
 * Displays a prominent financial figure with:
 * - Instant rendering on initial mount / tab switch (no annoying count-up from 0)
 * - Delta-only 280ms cubic ease-out micro-glide when value actually changes after mount
 * - Length-adaptive font scaling so million-dollar amounts never clip with "..."
 * - Full Privacy Mode and prefers-reduced-motion support
 */
export const KeyFigure: React.FC<KeyFigureProps> = ({
  value,
  formatFn,
  size = "hero",
  tone = "default",
  isMasked = false,
  prefix = "",
  suffix = "",
  className = "",
  title,
}) => {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const [flashKey, setFlashKey] = useState<number>(0);
  const prevValueRef = useRef<number>(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const prev = prevValueRef.current;
    if (prev === value) return;

    prevValueRef.current = value;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (isMasked || prefersReduced || !Number.isFinite(value) || !Number.isFinite(prev)) {
      setDisplayValue(value);
      return;
    }

    // Subtle recalculation highlight
    setFlashKey((k) => k + 1);

    const startTime = performance.now();
    const duration = 280;
    const delta = value - prev;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(prev + delta * eased);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
        rafRef.current = null;
      }
    };

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [value, isMasked]);

  const formattedFinal = `${prefix}${formatFn(value)}${suffix}`;
  const formattedCurrent = isMasked
    ? formattedFinal
    : `${prefix}${formatFn(displayValue)}${suffix}`;

  const adaptiveClass = getAdaptiveSizeClass(size, formattedFinal.length);

  return (
    <span
      key={flashKey > 0 ? `f-${flashKey}` : "static"}
      title={title || (isMasked ? undefined : formattedFinal)}
      className={`inline-block font-bold tracking-tight tabular-nums leading-tight whitespace-nowrap max-w-full ${
        flashKey > 0 ? "value-flash" : ""
      } ${adaptiveClass} ${TONE_CLASS[tone]} ${className}`}
    >
      {formattedCurrent}
    </span>
  );
};

interface CriticalBadgeProps {
  label: string;
  tone?: "error" | "warning" | "success";
  className?: string;
}

/**
 * Semantic status badge with a gentle 2-cycle entry halo beacon for critical/warning states.
 * Draws the user's eye once, then rests calmly without endless blinking.
 */
export const CriticalBadge: React.FC<CriticalBadgeProps> = ({
  label,
  tone = "error",
  className = "",
}) => {
  const styles =
    tone === "error"
      ? {
          pill: "status-pill-error font-semibold",
          dot: "text-[#D9534F] bg-[#D9534F]",
          halo: "critical-halo",
        }
      : tone === "warning"
      ? {
          pill: "status-pill-warning font-semibold",
          dot: "text-[#F0A44B] bg-[#F0A44B]",
          halo: "critical-halo",
        }
      : {
          pill: "status-pill-success font-semibold",
          dot: "text-[#16A47B] bg-[#16A47B]",
          halo: "",
        };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] leading-snug shrink-0 ${styles.pill} ${className}`}
    >
      <span className={`relative w-1.5 h-1.5 rounded-full shrink-0 ${styles.dot} ${styles.halo}`} />
      <span>{label}</span>
    </span>
  );
};
