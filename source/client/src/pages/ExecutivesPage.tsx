import { useState } from "react";
import { ChevronUp, ChevronDown, X, ExternalLink, User } from "lucide-react";
import type { CompanyData, Executive, Filters } from "@/lib/types";
import { parseJSON, scoreColor, scoreBgColor, dimensionLabel, formatTenure, confidenceLabel } from "@/lib/utils";
import { ScorePill } from "@/components/ScorePill";
import { ScoreBar } from "@/components/ScoreBar";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { TableSkeleton } from "@/components/LoadingState";

interface Props {
  data: CompanyData;
  filters: Filters;
  selectedExecId: number | null;
  onSelectExec: (id: number | null) => void;
}

type SortKey = "name" | "title" | "tenureYears" | "insiderOwnershipPct" | "executionSubscore" | "cohesionSubscore" | "finalScore";

function ExecDrawer({ exec, onClose }: { exec: Executive; onClose: () => void }) {
  const priorRoles = parseJSON<any[]>(exec.priorRoles, []);
  const education = parseJSON<any[]>(exec.education, []);
  const expertise = parseJSON<string[]>(exec.functionalExpertise, []);
  const strengths = parseJSON<string[]>(exec.topStrengths, []);
  const concerns = parseJSON<string[]>(exec.topConcerns, []);
  const flags = parseJSON<string[]>(exec.governanceFlags, []);
  const sharedHistory = parseJSON<any[]>(exec.sharedHistoryWith, []);

  const subScores = [
    { key: "executionSubscore",         label: "Execution",         weight: 0.30 },
    { key: "tenureSubscore",            label: "Tenure & Stability", weight: 0.15 },
    { key: "capitalAllocationSubscore", label: "Capital Allocation", weight: 0.15 },
    { key: "cohesionSubscore",          label: "Team Cohesion",     weight: 0.15 },
    { key: "alignmentSubscore",         label: "Insider Alignment", weight: 0.10 },
    { key: "governanceSubscore",        label: "Governance",        weight: 0.10 },
    { key: "benchStrengthSubscore",     label: "Bench Strength",    weight: 0.05 },
  ] as const;

  return (
    <>
      <div className="drawer-overlay open" onClick={onClose} />
      <div className="profile-drawer open" data-testid="exec-drawer">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 p-5 border-b border-border sticky top-0 bg-card z-10">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-foreground">{exec.name}</h2>
              {exec.isFounder === 1 && (
                <span className="text-2xs px-1.5 py-0.5 rounded bg-accent text-accent-foreground font-semibold uppercase">Founder</span>
              )}
              {exec.isInterim === 1 && (
                <span className="text-2xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-semibold uppercase">Interim</span>
              )}
            </div>
            <div className="text-sm text-muted-foreground mt-0.5">{exec.title}</div>
            {exec.reportingTo && (
              <div className="text-xs text-muted-foreground mt-0.5">Reports to: {exec.reportingTo}</div>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ScorePill score={exec.finalScore} size="lg" />
            <button onClick={onClose} className="p-1.5 rounded hover:bg-muted text-muted-foreground">
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-5">
          {/* Confidence + summary */}
          <div className="flex items-center gap-2">
            <ConfidenceBadge confidence={exec.confidenceScore} size="sm" />
            <span className="text-xs text-muted-foreground">
              {exec.insiderOwnershipPct !== null ? `${exec.insiderOwnershipPct.toFixed(2)}% ownership` : "Ownership not disclosed"}
            </span>
            {exec.tenureYears !== null && (
              <span className="text-xs text-muted-foreground">{formatTenure(exec.tenureYears)} in role</span>
            )}
          </div>

          {/* Career summary */}
          {exec.careerSummary && (
            <div>
              <div className="section-label mb-2">Career Summary</div>
              <p className="text-sm text-foreground leading-relaxed">{exec.careerSummary}</p>
            </div>
          )}

          {/* Execution evidence */}
          {exec.executionEvidence && (
            <div>
              <div className="section-label mb-2">Execution Evidence</div>
              <p className="text-sm text-foreground leading-relaxed">{exec.executionEvidence}</p>
            </div>
          )}

          {/* Sub-scores */}
          <div>
            <div className="section-label mb-3">Score Decomposition</div>
            <div className="flex flex-col gap-2.5">
              {subScores.map(({ key, label, weight }) => {
                const score = (exec as any)[key] as number | null;
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-foreground">{label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-2xs text-muted-foreground">{(weight * 100).toFixed(0)}% weight</span>
                        <span className={`text-xs font-bold tabular-nums ${scoreColor(score)}`}>
                          {score !== null ? Math.round(score) : "—"}
                        </span>
                      </div>
                    </div>
                    <ScoreBar score={score} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rationale */}
          {exec.rationale && (
            <div>
              <div className="section-label mb-2">Assessment Rationale</div>
              <p className="text-sm text-muted-foreground leading-relaxed">{exec.rationale}</p>
            </div>
          )}

          {/* Strengths & Concerns */}
          <div className="grid grid-cols-2 gap-3">
            {strengths.length > 0 && (
              <div>
                <div className="section-label mb-2" style={{ color: "var(--color-success)" }}>Strengths</div>
                <ul className="flex flex-col gap-1.5">
                  {strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-xs">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--color-success)" }} />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {concerns.length > 0 && (
              <div>
                <div className="section-label mb-2" style={{ color: "var(--color-warning)" }}>Concerns</div>
                <ul className="flex flex-col gap-1.5">
                  {concerns.map((c, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-xs">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--color-warning)" }} />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Prior roles */}
          {priorRoles.length > 0 && (
            <div>
              <div className="section-label mb-2">Prior Roles</div>
              <div className="flex flex-col gap-1.5">
                {priorRoles.map((r: any, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <div className="w-1 h-1 rounded-full bg-border mt-1.5 shrink-0" />
                    <div>
                      <span className="font-medium text-foreground">{r.title}</span>
                      <span className="text-muted-foreground"> · {r.company}</span>
                      {r.years && <span className="text-muted-foreground"> ({r.years}yr)</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div>
              <div className="section-label mb-2">Education</div>
              <div className="flex flex-col gap-1">
                {education.map((e: any, i: number) => (
                  <div key={i} className="text-xs text-foreground">
                    {e.degree} · <span className="text-muted-foreground">{e.institution}</span>
                    {e.year && <span className="text-muted-foreground"> ({e.year})</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Shared history */}
          {sharedHistory.length > 0 && (
            <div>
              <div className="section-label mb-2">Prior Team Overlap</div>
              <div className="flex flex-col gap-1.5">
                {sharedHistory.map((h: any, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <User size={11} className="mt-0.5 text-muted-foreground shrink-0" />
                    <div>
                      <span className="font-medium text-foreground">{h.name}</span>
                      <span className="text-muted-foreground"> · {h.overlapYears?.toFixed(1)}yr overlap</span>
                      {h.sharedEmployers?.length > 0 && (
                        <span className="text-muted-foreground"> via {h.sharedEmployers.join(", ")}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Governance flags */}
          {flags.length > 0 && (
            <div>
              <div className="section-label mb-2" style={{ color: "var(--color-warning)" }}>Governance Flags</div>
              <div className="flex flex-col gap-1">
                {flags.map((f: string, i: number) => (
                  <div key={i} className="flex items-start gap-1.5 text-xs text-warning">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 bg-warning" />
                    {f}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Expertise tags */}
          {expertise.length > 0 && (
            <div>
              <div className="section-label mb-2">Functional Expertise</div>
              <div className="flex flex-wrap gap-1.5">
                {expertise.map((e: string, i: number) => (
                  <span key={i} className="text-2xs px-2 py-1 rounded bg-muted text-muted-foreground font-medium">
                    {e}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function ExecutivesPage({ data, filters, selectedExecId, onSelectExec }: Props) {
  const { executives } = data;
  const [sortKey, setSortKey] = useState<SortKey>("finalScore");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const selectedExec = selectedExecId ? executives.find(e => e.id === selectedExecId) : null;

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  }

  const filtered = executives.filter(e => {
    if (filters.function !== "all" && e.function !== filters.function) return false;
    if (filters.minScore > 0 && (e.finalScore ?? 0) < filters.minScore) return false;
    if (filters.minConfidence > 0 && (e.confidenceScore ?? 0) < filters.minConfidence) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const aVal = (a as any)[sortKey] ?? (sortDir === "asc" ? Infinity : -Infinity);
    const bVal = (b as any)[sortKey] ?? (sortDir === "asc" ? Infinity : -Infinity);
    if (typeof aVal === "string") return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    return sortDir === "asc" ? aVal - bVal : bVal - aVal;
  });

  const SortIcon = ({ k }: { k: SortKey }) => sortKey === k
    ? sortDir === "asc" ? <ChevronUp size={11} /> : <ChevronDown size={11} />
    : null;

  const col = (key: SortKey, label: string) => (
    <th onClick={() => toggleSort(key)} className="cursor-pointer select-none">
      <span className="flex items-center gap-1">{label}<SortIcon k={key} /></span>
    </th>
  );

  if (data.company.evaluationStatus === "loading") return <TableSkeleton rows={10} />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="section-label">Executive Team ({sorted.length})</div>
        <button
          onClick={() => {
            const csv = [
              ["Name","Title","Function","Tenure (yr)","Ownership %","Execution","Cohesion","Governance","Score","Confidence"],
              ...sorted.map(e => [
                e.name, e.title, e.function ?? "",
                e.tenureYears ?? "",
                e.insiderOwnershipPct?.toFixed(2) ?? "",
                Math.round(e.executionSubscore ?? 0),
                Math.round(e.cohesionSubscore ?? 0),
                Math.round(e.governanceSubscore ?? 0),
                Math.round(e.finalScore ?? 0),
                ((e.confidenceScore ?? 0) * 100).toFixed(0) + "%",
              ])
            ].map(r => r.join(",")).join("\n");
            const a = document.createElement("a");
            a.href = "data:text/csv," + encodeURIComponent(csv);
            a.download = `${data.company.name}-executives.csv`;
            a.click();
          }}
          className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 border border-border rounded px-2 py-1"
        >
          Export CSV
        </button>
      </div>

      <div className="kpi-card p-0 overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              {col("name", "Name")}
              {col("title", "Title")}
              <th>Function</th>
              {col("tenureYears", "Tenure")}
              {col("insiderOwnershipPct", "Ownership %")}
              {col("executionSubscore", "Execution")}
              {col("cohesionSubscore", "Cohesion")}
              <th>Flags</th>
              {col("finalScore", "Score")}
              <th>Confidence</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(exec => {
              const flags = parseJSON<string[]>(exec.governanceFlags, []);
              return (
                <tr
                  key={exec.id}
                  onClick={() => onSelectExec(selectedExecId === exec.id ? null : exec.id)}
                  className={selectedExecId === exec.id ? "bg-accent/30" : ""}
                  data-testid={`row-exec-${exec.id}`}
                >
                  <td>
                    <div className="font-semibold text-foreground flex items-center gap-1.5 flex-wrap">
                      {exec.name}
                      {exec.isFounder === 1 && <span className="text-2xs px-1 py-0.5 rounded bg-accent text-accent-foreground font-bold">F</span>}
                      {exec.isInterim === 1 && <span className="text-2xs px-1 py-0.5 rounded bg-muted text-muted-foreground font-bold">I</span>}
                    </div>
                  </td>
                  <td className="text-muted-foreground text-xs">{exec.title}</td>
                  <td className="text-xs">{exec.function}</td>
                  <td className="tabular-nums text-xs">{exec.tenureYears !== null ? `${exec.tenureYears.toFixed(1)}yr` : "—"}</td>
                  <td className="tabular-nums text-xs">
                    {exec.insiderOwnershipPct !== null ? `${exec.insiderOwnershipPct.toFixed(2)}%` : "—"}
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <ScoreBar score={exec.executionSubscore} />
                      <span className={`text-xs tabular-nums font-semibold w-7 text-right ${scoreColor(exec.executionSubscore)}`}>
                        {exec.executionSubscore !== null ? Math.round(exec.executionSubscore) : "—"}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <ScoreBar score={exec.cohesionSubscore} />
                      <span className={`text-xs tabular-nums font-semibold w-7 text-right ${scoreColor(exec.cohesionSubscore)}`}>
                        {exec.cohesionSubscore !== null ? Math.round(exec.cohesionSubscore) : "—"}
                      </span>
                    </div>
                  </td>
                  <td>
                    {flags.length > 0 ? (
                      <span className="text-xs font-semibold text-warning">{flags.length} flag{flags.length > 1 ? "s" : ""}</span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td><ScorePill score={exec.finalScore} size="md" /></td>
                  <td><ConfidenceBadge confidence={exec.confidenceScore} /></td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={10} className="text-center py-8 text-muted-foreground text-sm">
                  No executives match the current filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedExec && <ExecDrawer exec={selectedExec} onClose={() => onSelectExec(null)} />}
    </div>
  );
}
