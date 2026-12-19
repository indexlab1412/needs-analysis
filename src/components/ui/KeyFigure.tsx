"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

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

/**
 * Estimates proportional visual width units for tabular numeric/currency strings
 * so CSS container queries provide an accurate zero-CLS initial size before measurement.
 */
function estimateVisualUnits(text: string): number {
  let units = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "," || ch === "." || ch === ":" || ch === " ") {
      units += 0.28;
    } else if (ch === "+" || ch === "-" || ch === "/" || ch === "$") {
      units += 0.5;
    } else if (ch === "%" || ch === "M" || ch === "W" || ch === "B") {
      units += 0.82;
    } else if (ch >= "0" && ch <= "9") {
      units += 0.6;
    } else if (ch >= "A" && ch <= "Z") {
      units += 0.62;
    } else {
      units += 0.52;
    }
  }
  return Math.max(3.6, units);
}

const SIZE_BOUNDS: Record<"hero" | "lg", { minPx: number; maxPx: number; minUnits: number }> = {
  hero: { minPx: 14, maxPx: 50, minUnits: 4.1 },
  lg: { minPx: 13, maxPx: 36, minUnits: 4.6 },
};

/**
 * Displays a prominent financial figure with:
 * - Container-width auto-fit (CSS cqi + exact ResizeObserver fit pass)
 *   so short values (+S$650, S$3,000) stretch across their cell while millions (S$1,850,000+)
 *   automatically scale to fit edge-to-edge with zero "..." truncation.
 * - Instant rendering on initial mount / tab switch
 * - Delta-only 280ms cubic ease-out micro-glide when value changes after mount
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
  const [fittedPx, setFittedPx] = useState<number | null>(null);

  const prevValueRef = useRef<number>(value);
  const rafRef = useRef<number | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLSpanElement | null>(null);

  const formattedFinal = `${prefix}${formatFn(value)}${suffix}`;
  const formattedCurrent = isMasked
    ? formattedFinal
    : `${prefix}${formatFn(displayValue)}${suffix}`;

  const visualUnits = useMemo(() => {
    const raw = estimateVisualUnits(formattedFinal);
    if (size === "inline") return raw;
    return Math.max(SIZE_BOUNDS[size].minUnits, raw);
  }, [formattedFinal, size]);

  // Delta-only 280ms glide (never runs on mount / tab switch)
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

    setFlashKey((k) => k + 1);

    const startTime = performance.now();
    const duration = 280;
    const delta = value - prev;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(prev + delta * eased);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayValue(value);
        rafRef.current = null;
      }
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [value, isMasked]);

  // Exact ResizeObserver fit pass against reference span (never runs per animation frame)
  useLayoutEffect(() => {
    if (size === "inline") return;
    const box = boxRef.current;
    const measure = measureRef.current;
    if (!box || !measure) return;

    const { minPx, maxPx } = SIZE_BOUNDS[size];

    const computeFit = () => {
      const containerW = box.clientWidth;
      if (containerW <= 0) return;

      // Measure at a fixed reference font size (100px) for exact proportional scaling
      const refW = measure.getBoundingClientRect().width;
      if (refW <= 0) return;

      const targetW = containerW * 0.94;
      const exactPx = (targetW / refW) * 100;

      // Cap very short tokens (e.g. "22%", "3") to match visual scale of nearby currency figures
      const shortCap = formattedFinal.length <= 4 ? maxPx * 0.92 : maxPx;
      const clamped = Math.max(minPx, Math.min(shortCap, exactPx));
      setFittedPx(Math.round(clamped * 2) / 2);
    };

    computeFit();

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(computeFit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [formattedFinal, size]);

  if (size === "inline") {
    return (
      <span
        key={flashKey > 0 ? `f-${flashKey}` : "static"}
        title={title || (isMasked ? undefined : formattedFinal)}
        className={`inline-block font-bold tracking-tight tabular-nums leading-tight whitespace-nowrap text-[13px] sm:text-sm ${
          flashKey > 0 ? "value-flash" : ""
        } ${TONE_CLASS[tone]} ${className}`}
      >
        {formattedCurrent}
      </span>
    );
  }

  const { minPx, maxPx } = SIZE_BOUNDS[size];
  const fallbackClamp = `clamp(${minPx}px, calc(92cqi / ${visualUnits.toFixed(2)}), ${maxPx}px)`;

  return (
    <div
      ref={boxRef}
      className={`key-figure-box overflow-hidden ${className}`}
      title={title || (isMasked ? undefined : formattedFinal)}
    >
      {/* Hidden exact-text reference ruler at 100px for crisp proportional auto-fit */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="absolute left-0 top-0 invisible pointer-events-none select-none font-bold tracking-tight tabular-nums whitespace-nowrap leading-none"
        style={{ fontSize: "100px" }}
      >
        {formattedFinal}
      </span>

      <span
        key={flashKey > 0 ? `f-${flashKey}` : "static"}
        style={{ fontSize: fittedPx !== null ? `${fittedPx}px` : fallbackClamp }}
        className={`block w-full font-bold tracking-tight tabular-nums leading-[1.08] whitespace-nowrap ${
          flashKey > 0 ? "value-flash" : ""
        } ${TONE_CLASS[tone]}`}
      >
        {formattedCurrent}
      </span>
    </div>
  );
};

interface CriticalBadgeProps {
  label: string;
  tone?: "error" | "warning" | "success";
  className?: string;
}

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
