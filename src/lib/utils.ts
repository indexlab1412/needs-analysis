import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amount: number,
  currency: string = "SGD",
  decimals: number = 0,
  isMasked: boolean = false
): string {
  const symbolMap: { [key: string]: string } = {
    SGD: "S$",
    USD: "$",
    MYR: "RM",
    AUD: "A$",
    EUR: "€",
    GBP: "£",
    HKD: "HK$",
    JPY: "¥",
  };

  const symbol = symbolMap[currency] || `${currency} `;
  if (isMasked) {
    return `${symbol}••••••`;
  }
  const fixed = decimals > 0 ? amount.toFixed(decimals) : Math.round(amount).toLocaleString();
  return `${symbol}${fixed}`;
}

/**
 * Compact currency formatter strictly for tight secondary captions (e.g., "S$1.85M", "S$420k").
 * Primary headline numbers and inputs should continue using exact formatCurrency().
 */
export function formatCompactCurrency(
  amount: number,
  currency: string = "SGD",
  isMasked: boolean = false
): string {
  const symbolMap: { [key: string]: string } = {
    SGD: "S$",
    USD: "$",
    MYR: "RM",
    AUD: "A$",
    EUR: "€",
    GBP: "£",
    HKD: "HK$",
    JPY: "¥",
  };

  const symbol = symbolMap[currency] || `${currency} `;
  if (isMasked) {
    return `${symbol}••••`;
  }

  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);

  if (abs >= 1_000_000_000) {
    const val = (abs / 1_000_000_000).toFixed(2).replace(/\.?0+$/, "");
    return `${sign}${symbol}${val}B`;
  }
  if (abs >= 1_000_000) {
    const val = (abs / 1_000_000).toFixed(2).replace(/\.?0+$/, "");
    return `${sign}${symbol}${val}M`;
  }
  if (abs >= 100_000) {
    const val = (abs / 1_000).toFixed(abs >= 100_000 ? 0 : 1).replace(/\.0$/, "");
    return `${sign}${symbol}${val}k`;
  }
  return `${sign}${symbol}${Math.round(abs).toLocaleString()}`;
}

export function maskSensitive(val: string | number, isMasked: boolean = false): string {
  if (isMasked) return "••••••";
  return typeof val === "number" ? Math.round(val).toLocaleString() : String(val);
}

export function formatNumber(amount: number): string {
  return Math.round(amount).toLocaleString();
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function generateId(prefix: string = "id"): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
}

export function parseNumberInput(val: string): number {
  if (val === "" || val === undefined || val === null) return 0;
  const num = Number(val);
  return isNaN(num) ? 0 : num;
}
