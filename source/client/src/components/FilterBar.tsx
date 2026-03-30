import { Filter, X } from "lucide-react";
import type { Filters } from "@/lib/types";

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  functions: string[];
}

export function FilterBar({ filters, onChange, functions }: Props) {
  const activeCount = [
    filters.function !== "all",
    filters.minConfidence > 0,
    filters.minScore > 0,
  ].filter(Boolean).length;

  function reset() {
    onChange({ function: "all", minConfidence: 0, minScore: 0 });
  }

  return (
    <div className="filter-bar flex items-center gap-3 px-5 py-2 border-b border-border">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground shrink-0">
        <Filter size={12} />
        Filters
        {activeCount > 0 && (
          <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-primary text-primary-foreground text-2xs font-bold">
            {activeCount}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {/* Function filter */}
        <select
          value={filters.function}
          onChange={e => onChange({ ...filters, function: e.target.value })}
          className="text-xs border border-border rounded px-2 py-1 bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          data-testid="filter-function"
        >
          <option value="all">All functions</option>
          {functions.map(f => <option key={f} value={f}>{f}</option>)}
        </select>

        {/* Min score */}
        <select
          value={filters.minScore}
          onChange={e => onChange({ ...filters, minScore: Number(e.target.value) })}
          className="text-xs border border-border rounded px-2 py-1 bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          data-testid="filter-min-score"
        >
          <option value={0}>All scores</option>
          <option value={70}>70+ High</option>
          <option value={50}>50+ Mid+</option>
          <option value={40}>40+ Low+</option>
        </select>

        {/* Confidence threshold */}
        <select
          value={filters.minConfidence}
          onChange={e => onChange({ ...filters, minConfidence: Number(e.target.value) })}
          className="text-xs border border-border rounded px-2 py-1 bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          data-testid="filter-confidence"
        >
          <option value={0}>Any confidence</option>
          <option value={0.75}>High confidence only</option>
          <option value={0.5}>Medium+ confidence</option>
        </select>

        {/* Active filter chips */}
        {filters.function !== "all" && (
          <span className="filter-chip">
            {filters.function}
            <button onClick={() => onChange({ ...filters, function: "all" })} className="hover:opacity-70">
              <X size={10} />
            </button>
          </span>
        )}
        {filters.minScore > 0 && (
          <span className="filter-chip">
            Score ≥ {filters.minScore}
            <button onClick={() => onChange({ ...filters, minScore: 0 })} className="hover:opacity-70">
              <X size={10} />
            </button>
          </span>
        )}
        {filters.minConfidence > 0 && (
          <span className="filter-chip">
            Conf ≥ {(filters.minConfidence * 100).toFixed(0)}%
            <button onClick={() => onChange({ ...filters, minConfidence: 0 })} className="hover:opacity-70">
              <X size={10} />
            </button>
          </span>
        )}
      </div>

      {activeCount > 0 && (
        <button
          onClick={reset}
          className="ml-auto text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 shrink-0"
        >
          <X size={11} />
          Clear
        </button>
      )}
    </div>
  );
}
