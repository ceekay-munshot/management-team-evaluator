import { scoreColor, scoreBgColor } from "@/lib/utils";

interface Props {
  score: number | null;
  size?: "sm" | "md" | "lg";
}

export function ScorePill({ score, size = "sm" }: Props) {
  const color = scoreColor(score);
  const bg = scoreBgColor(score);
  const text = score !== null ? Math.round(score).toString() : "—";

  const sizeClass = size === "lg"
    ? "text-base px-2.5 py-1 min-w-[42px]"
    : size === "md"
    ? "text-sm px-2 py-0.5 min-w-[36px]"
    : "text-xs px-1.5 py-0.5 min-w-[30px]";

  return (
    <span className={`inline-flex items-center justify-center rounded font-bold tabular-nums ${bg} ${color} ${sizeClass}`}>
      {text}
    </span>
  );
}
