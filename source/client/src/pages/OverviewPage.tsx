import { TrendingUp, Users, Network, Shield, AlertTriangle, Info } from "lucide-react";
import type { CompanyData } from "@/lib/types";
import {
  scoreColor, scoreBgColor, scoreBarColor, deltaClass, formatDelta,
  confidenceLabel, dimensionLabel, dimensionWeight, parseJSON, formatTimestamp
} from "@/lib/utils";
import { ScoreBar } from "@/components/ScoreBar";
import { DeltaBadge } from "@/components/DeltaBadge";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { ScorePill } from "@/components/ScorePill";
import { KpiSkeleton, TableSkeleton } from "@/components/LoadingState";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from "recharts";

interface Props {
  data: CompanyData;
  onSelectExecutive: (id: number) => void;
}

const KPI_DEFS = [
  { key: "managementScore", deltaKey: "managementScoreDelta", label: "Management Score", icon: TrendingUp, desc: "Overall composite" },
  { key: "executionScore",  deltaKey: "executionScoreDelta",  label: "Execution",         icon: TrendingUp, desc: "Track record under current mgmt" },
  { key: "cohesionScore",   deltaKey: "cohesionScoreDelta",   label: "Team Cohesion",    icon: Network,    desc: "Team overlap & coordination" },
  { key: "governanceScore", deltaKey: "governanceScoreDelta", label: "Governance",        icon: Shield,     desc: "Board quality & oversight" },
  { key: "keypersonRisk",   deltaKey: "keypersonRiskDelta",   label: "Key-Person Risk",  icon: AlertTriangle, desc: "Higher = more concentrated risk", inverse: true },
] as const;

function Mini({ score, label, desc, delta, inverse }: {
  score: number | null;
  label: string;
  desc: string;
  delta: number | null;
  inverse?: boolean;
}) {
  const displayScore = score;
  const colorScore = inverse && score !== null ? 100 - score : score;

  return (
    <div className="kpi-card flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</div>
          <div className="text-2xs text-muted-foreground/70 mt-0.5">{desc}</div>
        </div>
      </div>
      <div className="flex items-end justify-between gap-2">
        <div className={`kpi-score ${scoreColor(colorScore)}`}>
          {displayScore !== null ? Math.round(displayScore) : "—"}
        </div>
        <DeltaBadge delta={delta} />
      </div>
      <ScoreBar score={colorScore} />
    </div>
  );
}

export function OverviewPage({ data, onSelectExecutive }: Props) {
  const { company, executives, dimensions, risks, board } = data;

  const isLoading = company.evaluationStatus === "loading";

  // Radar data
  const radarData = dimensions.map(d => ({
    dimension: dimensionLabel(d.dimension).split(" ")[0],
    score: d.score ?? 0,
    fullLabel: dimensionLabel(d.dimension),
    weight: ((d.weight ?? 0) * 100).toFixed(0),
  }));

  // Executive score distribution
  const scored = executives.filter(e => e.finalScore !== null);
  const scoreDistData = [
    { range: "80–100", count: scored.filter(e => (e.finalScore ?? 0) >= 80).length },
    { range: "60–79",  count: scored.filter(e => (e.finalScore ?? 0) >= 60 && (e.finalScore ?? 0) < 80).length },
    { range: "40–59",  count: scored.filter(e => (e.finalScore ?? 0) >= 40 && (e.finalScore ?? 0) < 60).length },
    { range: "0–39",   count: scored.filter(e => (e.finalScore ?? 0) < 40).length },
  ];

  const highRisks = risks.filter(r => r.severity === "high");
  const allRisks = [...risks].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return (order[a.severity as keyof typeof order] ?? 2) - (order[b.severity as keyof typeof order] ?? 2);
  });

  const avgTenure = executives.length > 0
    ? executives.reduce((sum, e) => sum + (e.tenureYears ?? 0), 0) / executives.length
    : null;

  const indepCount = board.filter(b => b.isIndependent).length;
  const indepPct = board.length > 0 ? Math.round((indepCount / board.length) * 100) : null;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <KpiSkeleton />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="kpi-card h-64 skeleton" />
          ))}
        </div>
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* KPI Row */}
      <div className="grid grid-cols-5 gap-3">
        {KPI_DEFS.map(kpi => (
          <Mini
            key={kpi.key}
            score={(company as any)[kpi.key] as number | null}
            delta={(company as any)[kpi.deltaKey] as number | null}
            label={kpi.label}
            desc={kpi.desc}
            inverse={(kpi as any).inverse}
          />
        ))}
      </div>

      {/* Metadata strip */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground bg-card border border-border rounded-lg px-4 py-2.5">
        <span><span className="font-semibold text-foreground">{executives.length}</span> executives</span>
        <span className="text-border">|</span>
        <span><span className="font-semibold text-foreground">{board.length}</span> board directors</span>
        <span className="text-border">|</span>
        <span>Avg tenure <span className="font-semibold text-foreground">{avgTenure !== null ? `${avgTenure.toFixed(1)}yr` : "—"}</span></span>
        <span className="text-border">|</span>
        <span>Board independence <span className="font-semibold text-foreground">{indepPct !== null ? `${indepPct}%` : "—"}</span></span>
        <span className="text-border">|</span>
        {company.stage && <span>Stage: <span className="font-semibold text-foreground capitalize">{company.stage.replace("-", " ")}</span></span>}
        <span className="text-border">|</span>
        <ConfidenceBadge confidence={company.dataConfidence} size="xs" />
        {highRisks.length > 0 && (
          <>
            <span className="text-border">|</span>
            <span className="text-danger font-semibold">{highRisks.length} high-severity risk{highRisks.length > 1 ? "s" : ""}</span>
          </>
        )}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-3 gap-4">
        {/* Radar chart */}
        <div className="kpi-card col-span-1">
          <div className="section-label mb-3">Score Breakdown</div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis
                dataKey="dimension"
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              />
              <Radar
                dataKey="score"
                stroke="var(--color-teal)"
                fill="var(--color-teal)"
                fillOpacity={0.2}
                strokeWidth={1.5}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Score distribution */}
        <div className="kpi-card col-span-1">
          <div className="section-label mb-3">Executive Score Distribution</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={scoreDistData} barSize={28}>
              <XAxis dataKey="range" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
                  borderRadius: 5, fontSize: 12
                }}
                cursor={{ fill: "hsl(var(--muted))" }}
              />
              <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                {scoreDistData.map((d, i) => {
                  const fake = [90, 70, 50, 20];
                  return <Cell key={i} fill={scoreBarColor(fake[i])} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Risks snapshot */}
        <div className="kpi-card col-span-1">
          <div className="section-label mb-3">Risk Flags ({risks.length})</div>
          <div className="flex flex-col gap-2 overflow-y-auto" style={{ maxHeight: 200 }}>
            {allRisks.slice(0, 6).map(risk => (
              <div key={risk.id} className={`risk-card ${risk.severity}`}>
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-xs font-semibold text-foreground">{risk.title}</span>
                  <span className={`text-2xs font-bold uppercase ${
                    risk.severity === "high" ? "text-danger" :
                    risk.severity === "medium" ? "text-warning" :
                    "text-muted-foreground"
                  }`}>{risk.severity}</span>
                </div>
                <div className="text-2xs text-muted-foreground line-clamp-1">{risk.description}</div>
              </div>
            ))}
            {risks.length === 0 && <div className="text-xs text-muted-foreground py-4 text-center">No risk flags identified</div>}
          </div>
        </div>
      </div>

      {/* Top executives summary */}
      <div className="kpi-card">
        <div className="flex items-center justify-between mb-3">
          <div className="section-label">Top Executives</div>
          <span className="text-xs text-muted-foreground">{executives.length} evaluated</span>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Title</th>
                <th>Tenure</th>
                <th>Ownership %</th>
                <th>Execution</th>
                <th>Cohesion</th>
                <th>Score</th>
                <th>Confidence</th>
              </tr>
            </thead>
            <tbody>
              {executives.slice(0, 8).map(exec => (
                <tr key={exec.id} onClick={() => onSelectExecutive(exec.id)} data-testid={`row-exec-${exec.id}`}>
                  <td>
                    <div className="font-semibold text-foreground flex items-center gap-1.5">
                      {exec.name}
                      {exec.isFounder === 1 && <span className="text-2xs px-1 py-0.5 rounded bg-accent text-accent-foreground font-semibold">Founder</span>}
                      {exec.isInterim === 1 && <span className="text-2xs px-1 py-0.5 rounded bg-muted text-muted-foreground font-semibold">Interim</span>}
                    </div>
                  </td>
                  <td className="text-muted-foreground">{exec.title}</td>
                  <td className="tabular-nums">{exec.tenureYears !== null ? `${exec.tenureYears.toFixed(1)}yr` : "—"}</td>
                  <td className="tabular-nums">
                    {exec.insiderOwnershipPct !== null
                      ? `${exec.insiderOwnershipPct.toFixed(2)}%`
                      : "—"}
                  </td>
                  <td><ScorePill score={exec.executionSubscore} /></td>
                  <td><ScorePill score={exec.cohesionSubscore} /></td>
                  <td><ScorePill score={exec.finalScore} size="md" /></td>
                  <td><ConfidenceBadge confidence={exec.confidenceScore} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Strengths & concerns */}
      <div className="grid grid-cols-2 gap-4">
        <div className="kpi-card">
          <div className="section-label mb-3" style={{ color: "var(--color-success)" }}>Top Strengths</div>
          <div className="flex flex-col gap-2">
            {dimensions
              .filter(d => (d.score ?? 0) >= 65)
              .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
              .slice(0, 5)
              .map(d => (
                <div key={d.id} className="flex items-start gap-2">
                  <div className="mt-1 w-2 h-2 rounded-full shrink-0" style={{ background: "var(--color-success)" }} />
                  <div>
                    <div className="text-xs font-semibold text-foreground">{dimensionLabel(d.dimension)}</div>
                    <div className="text-2xs text-muted-foreground">{d.explanation}</div>
                  </div>
                  <ScorePill score={d.score} size="sm" />
                </div>
              ))}
            {dimensions.filter(d => (d.score ?? 0) >= 65).length === 0 && (
              <div className="text-xs text-muted-foreground">No strong dimensions identified yet.</div>
            )}
          </div>
        </div>
        <div className="kpi-card">
          <div className="section-label mb-3" style={{ color: "var(--color-danger)" }}>Areas of Concern</div>
          <div className="flex flex-col gap-2">
            {dimensions
              .filter(d => (d.score ?? 100) < 55)
              .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
              .slice(0, 5)
              .map(d => (
                <div key={d.id} className="flex items-start gap-2">
                  <div className="mt-1 w-2 h-2 rounded-full shrink-0" style={{ background: "var(--color-danger)" }} />
                  <div>
                    <div className="text-xs font-semibold text-foreground">{dimensionLabel(d.dimension)}</div>
                    <div className="text-2xs text-muted-foreground">{d.explanation}</div>
                  </div>
                  <ScorePill score={d.score} size="sm" />
                </div>
              ))}
            {dimensions.filter(d => (d.score ?? 100) < 55).length === 0 && (
              <div className="text-xs text-muted-foreground">No significant weaknesses identified.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
