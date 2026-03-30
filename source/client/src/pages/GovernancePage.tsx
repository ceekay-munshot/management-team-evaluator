import { useState } from "react";
import { ChevronUp, ChevronDown, X, Shield, AlertTriangle } from "lucide-react";
import type { CompanyData, BoardDirector } from "@/lib/types";
import { parseJSON, scoreColor } from "@/lib/utils";
import { ScorePill } from "@/components/ScorePill";
import { ScoreBar } from "@/components/ScoreBar";

interface Props {
  data: CompanyData;
}

type SortKey = "name" | "role" | "boardTenureYears" | "boardContributionScore" | "crossLinksCount";

function DirectorDrawer({ director, onClose }: { director: BoardDirector; onClose: () => void }) {
  const committees = parseJSON<string[]>(director.committees, []);
  const flags = parseJSON<string[]>(director.governanceFlags, []);
  const overlap = parseJSON<string[]>(director.executiveOverlap, []);
  const crossBoards = parseJSON<string[]>(director.crossDirectorships, []);
  const priorEmployers = parseJSON<string[]>(director.priorEmployers, []);

  return (
    <>
      <div className="drawer-overlay open" onClick={onClose} />
      <div className="profile-drawer open">
        <div className="flex items-start justify-between gap-3 p-5 border-b border-border sticky top-0 bg-card z-10">
          <div>
            <h2 className="text-lg font-bold text-foreground">{director.name}</h2>
            <div className="text-sm text-muted-foreground mt-0.5">{director.role}</div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ScorePill score={director.boardContributionScore} size="lg" />
            <button onClick={onClose} className="p-1.5 rounded hover:bg-muted text-muted-foreground">
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-4">
          {/* Status row */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`text-xs px-2 py-1 rounded font-semibold ${
              director.isIndependent ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
            }`}>
              {director.isIndependent ? "Independent" : "Non-Independent"}
            </span>
            {director.founderLink && (
              <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground font-medium">
                Founder link: {director.founderLink}
              </span>
            )}
            {director.investorLink && (
              <span className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground font-medium">
                Investor: {director.investorLink}
              </span>
            )}
            <span className="text-xs text-muted-foreground">
              {director.boardTenureYears !== null ? `${director.boardTenureYears.toFixed(1)}yr on board` : "Tenure unknown"}
            </span>
          </div>

          {/* Committees */}
          {committees.length > 0 && (
            <div>
              <div className="section-label mb-2">Committees</div>
              <div className="flex flex-wrap gap-1.5">
                {committees.map((c, i) => (
                  <span key={i} className="text-xs px-2 py-1 rounded bg-accent text-accent-foreground font-medium">{c}</span>
                ))}
              </div>
            </div>
          )}

          {/* Management overlap */}
          {overlap.length > 0 && (
            <div>
              <div className="section-label mb-2">Executive Overlap</div>
              <div className="flex flex-col gap-1">
                {overlap.map((name, i) => (
                  <div key={i} className="text-xs text-foreground flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    {name}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cross-board */}
          {crossBoards.length > 0 && (
            <div>
              <div className="section-label mb-2">Cross-Directorships ({crossBoards.length})</div>
              <div className="flex flex-col gap-1">
                {crossBoards.map((b, i) => (
                  <div key={i} className="text-xs text-muted-foreground">{b}</div>
                ))}
              </div>
            </div>
          )}

          {/* Prior employers */}
          {priorEmployers.length > 0 && (
            <div>
              <div className="section-label mb-2">Prior Employers</div>
              <div className="flex flex-wrap gap-1.5">
                {priorEmployers.map((e, i) => (
                  <span key={i} className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground">{e}</span>
                ))}
              </div>
            </div>
          )}

          {/* Governance flags */}
          {flags.length > 0 && (
            <div>
              <div className="section-label mb-2 text-warning">Governance Flags</div>
              <div className="flex flex-col gap-1.5">
                {flags.map((f, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-xs text-warning">
                    <AlertTriangle size={11} className="mt-0.5 shrink-0" />
                    {f}
                  </div>
                ))}
              </div>
            </div>
          )}

          {director.rationale && (
            <div>
              <div className="section-label mb-2">Assessment</div>
              <p className="text-sm text-muted-foreground">{director.rationale}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function GovernancePage({ data }: Props) {
  const { board, company } = data;
  const [sortKey, setSortKey] = useState<SortKey>("boardContributionScore");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedDirector, setSelectedDirector] = useState<BoardDirector | null>(null);

  const independent = board.filter(d => d.isIndependent).length;
  const indepPct = board.length > 0 ? Math.round((independent / board.length) * 100) : 0;
  const avgTenure = board.length > 0
    ? board.reduce((s, d) => s + (d.boardTenureYears ?? 0), 0) / board.length
    : 0;
  const totalFlags = board.reduce((s, d) => s + parseJSON<string[]>(d.governanceFlags, []).length, 0);
  const avgScore = board.length > 0
    ? board.reduce((s, d) => s + (d.boardContributionScore ?? 0), 0) / board.length
    : 0;

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  }

  const sorted = [...board].sort((a, b) => {
    const aVal = (a as any)[sortKey] ?? (sortDir === "asc" ? Infinity : -Infinity);
    const bVal = (b as any)[sortKey] ?? (sortDir === "asc" ? Infinity : -Infinity);
    if (typeof aVal === "string") return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    return sortDir === "asc" ? aVal - bVal : bVal - aVal;
  });

  const SortIcon = ({ k }: { k: SortKey }) => sortKey === k
    ? sortDir === "asc" ? <ChevronUp size={11} /> : <ChevronDown size={11} />
    : null;

  const col = (key: SortKey, label: string) => (
    <th onClick={() => toggleSort(key)}>
      <span className="flex items-center gap-1">{label}<SortIcon k={key} /></span>
    </th>
  );

  return (
    <div className="flex flex-col gap-5">
      {/* KPI row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Board Independence", value: `${indepPct}%`, sub: `${independent} of ${board.length} directors` },
          { label: "Avg Board Tenure", value: `${avgTenure.toFixed(1)}yr`, sub: "Years on this board" },
          { label: "Governance Flags", value: totalFlags, sub: "Across all directors" },
          { label: "Avg Board Score", value: Math.round(avgScore), sub: "Contribution score" },
        ].map(s => (
          <div key={s.label} className="kpi-card">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">{s.label}</div>
            <div className={`text-2xl font-bold tabular-nums ${s.label === "Governance Flags" && totalFlags > 2 ? "text-warning" : "text-foreground"}`}>
              {s.value}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Independence bar */}
      <div className="kpi-card">
        <div className="flex items-center justify-between mb-2">
          <div className="section-label">Board Composition</div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded inline-block" style={{ background: "var(--color-teal)" }} /> Independent</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded inline-block bg-muted-foreground/40" /> Non-independent</span>
          </div>
        </div>
        <div className="h-5 w-full rounded-full overflow-hidden flex" style={{ background: "hsl(var(--muted))" }}>
          <div
            className="h-full transition-all duration-700"
            style={{ width: `${indepPct}%`, background: "var(--color-teal)" }}
          />
        </div>
        <div className="flex items-center justify-between mt-1 text-xs text-muted-foreground">
          <span>{independent} independent ({indepPct}%)</span>
          <span>{board.length - independent} non-independent ({100 - indepPct}%)</span>
        </div>

        {/* Director tiles */}
        <div className="flex flex-wrap gap-2 mt-3">
          {board.map(d => {
            const flags = parseJSON<string[]>(d.governanceFlags, []);
            const committees = parseJSON<string[]>(d.committees, []);
            return (
              <button
                key={d.id}
                onClick={() => setSelectedDirector(d)}
                className={`flex flex-col gap-0.5 p-2 rounded border text-left transition-colors ${
                  d.isIndependent
                    ? "border-primary/30 bg-accent/30 hover:bg-accent"
                    : "border-border bg-card hover:bg-muted"
                }`}
                style={{ minWidth: 130 }}
              >
                <div className="text-xs font-semibold text-foreground">{d.name}</div>
                <div className="text-2xs text-muted-foreground">{d.role}</div>
                <div className="flex items-center gap-1 mt-1 flex-wrap">
                  <span className={`text-2xs font-bold uppercase ${d.isIndependent ? "text-success" : "text-warning"}`}>
                    {d.isIndependent ? "Indep" : "Non-indep"}
                  </span>
                  {flags.length > 0 && (
                    <span className="text-2xs text-warning flex items-center gap-0.5">
                      <AlertTriangle size={9} />{flags.length}
                    </span>
                  )}
                  <ScorePill score={d.boardContributionScore} size="sm" />
                </div>
                {committees.length > 0 && (
                  <div className="text-2xs text-muted-foreground truncate">{committees.join(", ")}</div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Board table */}
      <div className="kpi-card p-0">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="section-label">Board of Directors ({board.length})</div>
          <button
            onClick={() => {
              const csv = [
                ["Name","Role","Committees","Independent","Board Tenure (yr)","Cross-links","Flags","Score"],
                ...sorted.map(d => [
                  d.name, d.role ?? "",
                  parseJSON<string[]>(d.committees, []).join("; "),
                  d.isIndependent ? "Yes" : "No",
                  d.boardTenureYears ?? "",
                  d.crossLinksCount ?? 0,
                  parseJSON<string[]>(d.governanceFlags, []).join("; "),
                  Math.round(d.boardContributionScore ?? 0),
                ])
              ].map(r => r.join(",")).join("\n");
              const a = document.createElement("a");
              a.href = "data:text/csv," + encodeURIComponent(csv);
              a.download = `${company.name}-board.csv`;
              a.click();
            }}
            className="text-xs text-muted-foreground hover:text-foreground border border-border rounded px-2 py-1"
          >
            Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                {col("name", "Name")}
                {col("role", "Role")}
                <th>Committees</th>
                <th>Independence</th>
                {col("boardTenureYears", "Board Tenure")}
                {col("crossLinksCount", "Cross-links")}
                <th>Flags</th>
                {col("boardContributionScore", "Score")}
              </tr>
            </thead>
            <tbody>
              {sorted.map(dir => {
                const committees = parseJSON<string[]>(dir.committees, []);
                const flags = parseJSON<string[]>(dir.governanceFlags, []);
                return (
                  <tr key={dir.id} onClick={() => setSelectedDirector(dir)}>
                    <td>
                      <div className="font-semibold text-foreground">{dir.name}</div>
                      {dir.founderLink && <div className="text-2xs text-muted-foreground mt-0.5">Founder-linked</div>}
                      {dir.investorLink && <div className="text-2xs text-muted-foreground mt-0.5">{dir.investorLink}</div>}
                    </td>
                    <td className="text-xs text-muted-foreground">{dir.role}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {committees.slice(0, 3).map((c, i) => (
                          <span key={i} className="text-2xs px-1.5 py-0.5 rounded bg-accent text-accent-foreground font-medium">{c}</span>
                        ))}
                        {committees.length > 3 && <span className="text-2xs text-muted-foreground">+{committees.length - 3}</span>}
                      </div>
                    </td>
                    <td>
                      <span className={`text-xs font-semibold ${dir.isIndependent ? "text-success" : "text-warning"}`}>
                        {dir.isIndependent ? "Independent" : "Non-independent"}
                      </span>
                    </td>
                    <td className="tabular-nums text-xs">
                      {dir.boardTenureYears !== null ? `${dir.boardTenureYears.toFixed(1)}yr` : "—"}
                    </td>
                    <td className="tabular-nums text-xs">{dir.crossLinksCount ?? 0}</td>
                    <td>
                      {flags.length > 0 ? (
                        <span className="text-xs font-semibold text-warning flex items-center gap-1">
                          <AlertTriangle size={11} />{flags.length}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <ScoreBar score={dir.boardContributionScore} />
                        <span className={`text-xs font-bold tabular-nums ${scoreColor(dir.boardContributionScore)}`}>
                          {dir.boardContributionScore !== null ? Math.round(dir.boardContributionScore) : "—"}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDirector && (
        <DirectorDrawer director={selectedDirector} onClose={() => setSelectedDirector(null)} />
      )}
    </div>
  );
}
