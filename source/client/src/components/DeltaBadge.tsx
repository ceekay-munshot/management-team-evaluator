import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { formatDelta, deltaClass } from "@/lib/utils";

interface Props {
  delta: number | null;
  suffix?: string;
}

export function DeltaBadge({ delta, suffix = "" }: Props) {
  const cls = deltaClass(delta);
  const text = formatDelta(delta) + suffix;

  const Icon = delta === null ? Minus : delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;

  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums ${cls}`}>
      <Icon size={11} />
      {text}
    </span>
  );
}
