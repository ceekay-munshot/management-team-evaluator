import { confidenceLabel } from "@/lib/utils";

interface Props {
  confidence: number | string | null;
  size?: "xs" | "sm";
}

export function ConfidenceBadge({ confidence, size = "xs" }: Props) {
  let level: "high" | "medium" | "low";
  if (typeof confidence === "number") {
    level = confidenceLabel(confidence);
  } else if (typeof confidence === "string") {
    level = (confidence as any) || "low";
  } else {
    level = "low";
  }

  const labels = { high: "High", medium: "Medium", low: "Low" };
  const px = size === "xs" ? "px-1.5 py-0.5 text-2xs" : "px-2 py-0.5 text-xs";

  return (
    <span className={`inline-flex items-center rounded-sm font-semibold uppercase tracking-wide confidence-${level} ${px}`}>
      {labels[level]}
    </span>
  );
}
