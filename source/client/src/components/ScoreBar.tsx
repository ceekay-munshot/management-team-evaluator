import { scoreBarColor } from "@/lib/utils";

interface Props {
  score: number | null;
  max?: number;
  height?: number;
  showLabel?: boolean;
}

export function ScoreBar({ score, max = 100, height = 5, showLabel = false }: Props) {
  const pct = score !== null ? Math.min(100, Math.max(0, (score / max) * 100)) : 0;
  const color = scoreBarColor(score);

  return (
    <div className="flex items-center gap-2">
      {showLabel && (
        <span className="text-xs tabular-nums font-semibold w-7 text-right" style={{ color }}>
          {score !== null ? Math.round(score) : "—"}
        </span>
      )}
      <div className="score-bar-track flex-1" style={{ height }}>
        <div
          className="score-bar-fill"
          style={{ width: `${pct}%`, backgroundColor: color, height }}
        />
      </div>
    </div>
  );
}
