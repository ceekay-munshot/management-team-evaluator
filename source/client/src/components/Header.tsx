import { Sun, Moon, Download, RefreshCw, Search, Clock } from "lucide-react";
import type { Company } from "@/lib/types";
import { formatTimestamp } from "@/lib/utils";

interface Props {
  company: Company | null;
  isDark: boolean;
  onToggleTheme: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onExport: () => void;
}

export function Header({ company, isDark, onToggleTheme, onRefresh, isRefreshing, onExport }: Props) {
  return (
    <header className="main-header flex items-center justify-between px-5 gap-4">
      {/* Left: company info */}
      <div className="flex items-center gap-3 min-w-0">
        {company ? (
          <>
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="text-md font-semibold text-foreground truncate">
                {company.name}
              </h1>
              {company.ticker && (
                <span className="text-xs font-mono font-semibold px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                  {company.ticker}
                </span>
              )}
              {company.sector && (
                <span className="text-xs text-muted-foreground hidden sm:inline shrink-0">
                  {company.sector}
                </span>
              )}
            </div>
          </>
        ) : (
          <span className="text-sm text-muted-foreground">No company selected</span>
        )}
      </div>

      {/* Right: controls */}
      <div className="flex items-center gap-2 shrink-0">
        {company?.lastRefreshed && (
          <div className="hidden md:flex items-center gap-1 text-xs text-muted-foreground">
            <Clock size={11} />
            <span>{formatTimestamp(company.lastRefreshed)}</span>
          </div>
        )}

        {company && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            data-testid="button-refresh"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors"
          >
            <RefreshCw size={12} className={isRefreshing ? "animate-spin" : ""} />
            {isRefreshing ? "Evaluating…" : "Re-evaluate"}
          </button>
        )}

        <button
          onClick={onExport}
          disabled={!company}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 transition-colors border border-border"
          title="Export"
        >
          <Download size={12} />
          Export
        </button>

        <button
          onClick={onToggleTheme}
          data-testid="button-theme-toggle"
          className="p-1.5 rounded text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}
