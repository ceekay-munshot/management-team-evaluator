export function KpiSkeleton() {
  return (
    <div className="grid grid-cols-5 gap-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="kpi-card flex flex-col gap-2">
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton h-8 w-16 rounded" />
          <div className="skeleton h-3 w-20 rounded" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="skeleton h-8 w-full rounded" />
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="skeleton rounded" style={{ height: 36, opacity: 1 - i * 0.08 }} />
      ))}
    </div>
  );
}

export function CardSkeleton({ height = 240 }: { height?: number }) {
  return <div className="skeleton rounded-lg w-full" style={{ height }} />;
}

export function SpinnerDots() {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}
