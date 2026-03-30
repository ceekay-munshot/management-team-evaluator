import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

interface Props {
  companyName: string;
  isLoading: boolean;
  error: string | null;
  onDismiss: () => void;
}

const STAGES = [
  "Identifying top 10 executives",
  "Researching career histories and prior roles",
  "Analyzing execution track record",
  "Mapping team cohesion and overlap",
  "Evaluating governance structure",
  "Scoring capital allocation discipline",
  "Assessing insider alignment",
  "Building relationship network",
  "Generating board composition analysis",
  "Computing weighted dimension scores",
  "Synthesizing final management score",
  "Identifying risk flags",
];

export function EvaluationOverlay({ companyName, isLoading, error, onDismiss }: Props) {
  const [stageIdx, setStageIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isLoading) return;
    const timer = setInterval(() => {
      setElapsed(e => e + 1);
      setStageIdx(i => Math.min(i + Math.floor(Math.random() * 2), STAGES.length - 2));
    }, 2400);
    return () => clearInterval(timer);
  }, [isLoading]);

  useEffect(() => {
    if (!isLoading && !error) {
      // Auto-dismiss after 2s on success
      const t = setTimeout(onDismiss, 2000);
      return () => clearTimeout(t);
    }
  }, [isLoading, error]);

  const pct = isLoading
    ? Math.min(88, Math.round((stageIdx / (STAGES.length - 1)) * 85) + 5)
    : error ? 100 : 100;

  return (
    <div className="progress-overlay">
      <div className="progress-card">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mb-0.5">
              {isLoading ? "Evaluating" : error ? "Evaluation Failed" : "Evaluation Complete"}
            </div>
            <h3 className="text-md font-bold text-foreground">{companyName}</h3>
          </div>
          {!isLoading && (
            error
              ? <XCircle size={22} className="text-danger" />
              : <CheckCircle size={22} className="text-success" />
          )}
          {isLoading && <Loader2 size={22} className="animate-spin text-primary" />}
        </div>

        {/* Progress bar */}
        <div className="score-bar-track mb-3" style={{ height: 6 }}>
          <div
            className="score-bar-fill transition-all duration-[2000ms]"
            style={{
              width: `${pct}%`,
              backgroundColor: error ? "var(--color-danger)" : "var(--color-teal)"
            }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground mb-5">
          <span>{pct}% complete</span>
          {isLoading && <span>{elapsed}s elapsed</span>}
        </div>

        {/* Stages */}
        {isLoading && (
          <div className="flex flex-col gap-2">
            <div className="text-xs font-semibold text-muted-foreground mb-1">Current step</div>
            {STAGES.slice(Math.max(0, stageIdx - 1), stageIdx + 3).map((stage, i) => {
              const relIdx = i + Math.max(0, stageIdx - 1);
              const isDone = relIdx < stageIdx;
              const isCurrent = relIdx === stageIdx;
              return (
                <div key={stage} className={`flex items-center gap-2 text-xs transition-opacity ${
                  isDone ? "opacity-40" : isCurrent ? "opacity-100" : "opacity-25"
                }`}>
                  {isDone ? (
                    <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--color-success-bg)" }}>
                      <div className="w-2 h-2 rounded-full" style={{ background: "var(--color-success)" }} />
                    </div>
                  ) : isCurrent ? (
                    <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0" style={{ borderColor: "var(--color-teal)" }}>
                      <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "var(--color-teal)" }} />
                    </div>
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-border shrink-0" />
                  )}
                  <span className={isCurrent ? "font-semibold text-foreground" : "text-muted-foreground"}>
                    {stage}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {error && (
          <div className="mt-2">
            <div className="text-xs font-semibold text-danger mb-1">Error</div>
            <div className="text-xs text-muted-foreground bg-muted rounded p-2">{error}</div>
            <button
              onClick={onDismiss}
              className="mt-3 w-full py-2 rounded border border-border text-sm font-medium hover:bg-muted transition-colors"
            >
              Dismiss
            </button>
          </div>
        )}

        {!isLoading && !error && (
          <div className="mt-2 text-center">
            <div className="text-sm font-semibold text-success mb-1">Evaluation complete</div>
            <div className="text-xs text-muted-foreground">Dashboard updated with fresh data</div>
          </div>
        )}

        {isLoading && (
          <div className="mt-4 pt-3 border-t border-border text-2xs text-muted-foreground/60 text-center">
            Do not close this tab while the evaluation is running
          </div>
        )}
      </div>
    </div>
  );
}
