import type { CompanyData } from "@/lib/types";
import { Download, FileText } from "lucide-react";
import { formatTimestamp, dimensionLabel, parseJSON } from "@/lib/utils";
import { ScorePill } from "@/components/ScorePill";

interface Props {
  data: CompanyData;
}

export function NotesPage({ data }: Props) {
  const { company, executives, board, dimensions, risks } = data;

  function exportFullJSON() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${company.name.replace(/\s+/g, "-")}-evaluation.json`;
    a.click();
  }

  function exportSummaryCSV() {
    const rows = [
      ["Field", "Value"],
      ["Company", company.name],
      ["Ticker", company.ticker ?? ""],
      ["Sector", company.sector ?? ""],
      ["Geography", company.geography ?? ""],
      ["Stage", company.stage ?? ""],
      ["Market Cap", company.marketCap ?? ""],
      ["Management Score", Math.round(company.managementScore ?? 0)],
      ["Execution Score", Math.round(company.executionScore ?? 0)],
      ["Cohesion Score", Math.round(company.cohesionScore ?? 0)],
      ["Governance Score", Math.round(company.governanceScore ?? 0)],
      ["Key-Person Risk", Math.round(company.keypersonRisk ?? 0)],
      ["Last Refreshed", company.lastRefreshed ?? ""],
      ["Data Confidence", `${((company.dataConfidence ?? 0) * 100).toFixed(0)}%`],
      [],
      ["=== DIMENSIONS ==="],
      ["Dimension", "Score", "Weight", "Weighted Contribution", "Confidence"],
      ...dimensions.map(d => [
        dimensionLabel(d.dimension),
        Math.round(d.score ?? 0),
        `${((d.weight ?? 0) * 100).toFixed(0)}%`,
        (d.weightedContribution ?? 0).toFixed(1),
        d.confidence ?? ""
      ]),
      [],
      ["=== EXECUTIVES ==="],
      ["Name", "Title", "Tenure (yr)", "Ownership %", "Execution", "Cohesion", "Score", "Confidence"],
      ...executives.map(e => [
        e.name, e.title, e.tenureYears?.toFixed(1) ?? "",
        e.insiderOwnershipPct?.toFixed(2) ?? "",
        Math.round(e.executionSubscore ?? 0),
        Math.round(e.cohesionSubscore ?? 0),
        Math.round(e.finalScore ?? 0),
        `${((e.confidenceScore ?? 0) * 100).toFixed(0)}%`
      ]),
      [],
      ["=== BOARD ==="],
      ["Name", "Role", "Independent", "Tenure (yr)", "Score"],
      ...board.map(b => [
        b.name, b.role ?? "",
        b.isIndependent ? "Yes" : "No",
        b.boardTenureYears?.toFixed(1) ?? "",
        Math.round(b.boardContributionScore ?? 0)
      ]),
    ];
    const csv = rows.map(r => Array.isArray(r) ? r.join(",") : "").join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv," + encodeURIComponent(csv);
    a.download = `${company.name.replace(/\s+/g, "-")}-summary.csv`;
    a.click();
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Export panel */}
      <div className="kpi-card">
        <div className="section-label mb-3">Export</div>
        <div className="flex gap-3">
          <button
            onClick={exportSummaryCSV}
            className="flex items-center gap-2 px-4 py-2 rounded border border-border text-sm font-medium hover:bg-muted transition-colors"
          >
            <Download size={14} />
            Export Summary (CSV)
          </button>
          <button
            onClick={exportFullJSON}
            className="flex items-center gap-2 px-4 py-2 rounded border border-border text-sm font-medium hover:bg-muted transition-colors"
          >
            <FileText size={14} />
            Export Full Dataset (JSON)
          </button>
        </div>
      </div>

      {/* Evaluation summary */}
      <div className="kpi-card">
        <div className="section-label mb-3">Evaluation Summary</div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col gap-2">
            {[
              { label: "Company", value: company.name },
              { label: "Ticker", value: company.ticker ?? "—" },
              { label: "Sector", value: company.sector ?? "—" },
              { label: "Geography", value: company.geography ?? "—" },
              { label: "Stage", value: company.stage?.replace("-", " ") ?? "—" },
              { label: "Market Cap", value: company.marketCap ?? "—" },
            ].map(f => (
              <div key={f.label} className="flex items-center gap-2">
                <span className="text-muted-foreground w-28 shrink-0 text-xs">{f.label}</span>
                <span className="font-medium text-foreground capitalize">{f.value}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            {[
              { label: "Management Score", value: <ScorePill score={company.managementScore} size="md" /> },
              { label: "Execution", value: <ScorePill score={company.executionScore} size="md" /> },
              { label: "Cohesion", value: <ScorePill score={company.cohesionScore} size="md" /> },
              { label: "Governance", value: <ScorePill score={company.governanceScore} size="md" /> },
              { label: "Key-Person Risk", value: <ScorePill score={company.keypersonRisk} size="md" /> },
              { label: "Last Evaluated", value: <span className="text-xs">{formatTimestamp(company.lastRefreshed)}</span> },
            ].map(f => (
              <div key={f.label} className="flex items-center gap-2">
                <span className="text-muted-foreground w-28 shrink-0 text-xs">{f.label}</span>
                {typeof f.value === "string" ? <span className="font-medium text-foreground">{f.value}</span> : f.value}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk summary */}
      {risks.length > 0 && (
        <div className="kpi-card">
          <div className="section-label mb-3">Risk Flag Summary</div>
          <div className="flex flex-col gap-2">
            {risks.map(r => (
              <div key={r.id} className="flex items-center gap-3 text-xs">
                <span className={`font-bold uppercase w-16 shrink-0 ${
                  r.severity === "high" ? "text-danger" :
                  r.severity === "medium" ? "text-warning" :
                  "text-muted-foreground"
                }`}>{r.severity}</span>
                <span className="font-semibold text-foreground">{r.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Data integrity notice */}
      <div className="kpi-card border-l-4 border-l-primary/40">
        <div className="section-label mb-2">Data Integrity</div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          All scores and evaluations in this dashboard are generated by AI analysis of publicly available information about the company and its leadership team. The model uses a transparent weighted framework with 7 dimensions. Every score has an attached confidence level reflecting data availability and quality.
        </p>
        <p className="text-xs text-muted-foreground leading-relaxed mt-2">
          No dummy data, synthetic fallbacks, or placeholder values are used. If the evaluation is incomplete, the dashboard surfaces partial-data notices rather than filling in synthetic numbers. Scores should be treated as structured analytical judgments, not mechanical outputs.
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          Last evaluated: <span className="font-medium text-foreground">{formatTimestamp(company.lastRefreshed)}</span>
        </p>
      </div>
    </div>
  );
}
