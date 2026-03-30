import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseJSON<T>(val: string | null | undefined, fallback: T): T {
  if (!val) return fallback;
  try { return JSON.parse(val) as T; } catch { return fallback; }
}

export function scoreColor(score: number | null): string {
  if (score === null) return "text-muted-foreground";
  if (score >= 70) return "score-high";
  if (score >= 45) return "score-mid";
  return "score-low";
}

export function scoreBgColor(score: number | null): string {
  if (score === null) return "bg-muted";
  if (score >= 70) return "score-high-bg";
  if (score >= 45) return "score-mid-bg";
  return "score-low-bg";
}

export function scoreBarColor(score: number | null): string {
  if (score === null) return "#aaa";
  if (score >= 70) return "var(--color-score-high)";
  if (score >= 45) return "var(--color-score-mid)";
  return "var(--color-score-low)";
}

export function confidenceLabel(conf: number | null): "high" | "medium" | "low" {
  if (conf === null) return "low";
  if (conf >= 0.75) return "high";
  if (conf >= 0.5) return "medium";
  return "low";
}

export function formatDelta(delta: number | null): string {
  if (delta === null) return "—";
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta.toFixed(1)}`;
}

export function deltaClass(delta: number | null): string {
  if (delta === null) return "delta-flat";
  if (delta > 0) return "delta-up";
  if (delta < 0) return "delta-down";
  return "delta-flat";
}

export function formatTenure(years: number | null): string {
  if (years === null) return "—";
  if (years < 1) return `${Math.round(years * 12)}mo`;
  const y = Math.floor(years);
  const m = Math.round((years - y) * 12);
  if (m === 0) return `${y}yr`;
  return `${y}yr ${m}mo`;
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  } catch { return dateStr; }
}

export function formatTimestamp(dateStr: string | null): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    return d.toLocaleString("en-US", {
      month: "short", day: "numeric", year: "numeric",
      hour: "2-digit", minute: "2-digit"
    });
  } catch { return dateStr; }
}

export function dimensionLabel(dim: string): string {
  const map: Record<string, string> = {
    execution: "Execution Track Record",
    tenure: "Tenure & Stability",
    capital: "Capital Allocation",
    cohesion: "Team Cohesion",
    alignment: "Insider Alignment",
    governance: "Governance & Board",
    bench: "Bench Strength",
  };
  return map[dim] || dim;
}

export function dimensionWeight(dim: string): number {
  const weights: Record<string, number> = {
    execution: 0.30,
    tenure: 0.15,
    capital: 0.15,
    cohesion: 0.15,
    alignment: 0.10,
    governance: 0.10,
    bench: 0.05,
  };
  return weights[dim] || 0;
}

export function riskTypeLabel(type: string): string {
  const map: Record<string, string> = {
    keyperson: "Key-Person Risk",
    founder_dominance: "Founder Dominance",
    board_independence: "Board Independence",
    cohesion_concentration: "Cohesion Concentration",
    high_turnover: "High Turnover",
    low_ownership: "Low Insider Ownership",
    weak_capital_allocation: "Weak Capital Allocation",
    limited_execution: "Limited Execution Evidence",
    governance_concern: "Governance Concern",
  };
  return map[type] || type;
}
