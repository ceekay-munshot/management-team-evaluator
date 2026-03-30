import type { CompanyData } from "@/lib/types";
import { dimensionLabel, dimensionWeight, parseJSON, scoreBarColor, scoreColor } from "@/lib/utils";
import { ScoreBar } from "@/components/ScoreBar";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { Info } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer, LabelList
} from "recharts";

interface Props {
  data: CompanyData;
}

const DIMENSION_DESCRIPTIONS: Record<string, string> = {
  execution: "Revenue growth, margin improvement, organic growth, FCF conversion, and delivery against stated strategic goals — all measured during management's actual tenure period, not generic company history.",
  tenure: "Average and median time in current roles, CEO/CFO tenure, executive turnover in the last 3-5 years, and number of interim or recently replaced senior positions. Rewards accountability continuity without penalizing thoughtful refreshment.",
  capital: "M&A track record and strategic fit, ROIC trend, buyback discipline, share dilution history, debt usage and leverage prudence, and reinvestment vs. payout balance. Focused on discipline and logic, not activity.",
  cohesion: "Years the top 10 have worked together, number of prior shared employers, reporting-line continuity, and network concentration. Balanced cohesion (neither fragmented nor insular) scores highest.",
  alignment: "CEO ownership %, aggregate top 10 and board ownership, change in insider ownership over time, founder ownership share, and presence of meaningful vs. token holdings.",
  governance: "Independent director ratio, chair/CEO separation, committee composition and quality, related-party flags, cross-directorships and interlocks, and founder/family/investor concentration.",
  bench: "Internal successor depth, frequency of internal promotions, leadership depth below the top 10, reliance on one or two individuals, and emergency succession readiness.",
};

export function ScoringPage({ data }: Props) {
  const { company, dimensions } = data;

  const finalScore = company.managementScore;

  // Sort by contribution
  const sorted = [...dimensions].sort((a, b) => (b.weightedContribution ?? 0) - (a.weightedContribution ?? 0));

  const barData = dimensions.map(d => ({
    name: dimensionLabel(d.dimension).split(" ").slice(0, 2).join(" "),
    score: Math.round(d.score ?? 0),
    weighted: parseFloat((d.weightedContribution ?? 0).toFixed(1)),
    weight: ((d.weight ?? dimensionWeight(d.dimension)) * 100).toFixed(0),
    dim: d.dimension,
  }));

  return (
    <div className="flex flex-col gap-5">
      {/* Final score hero */}
      <div className="kpi-card flex items-center gap-6">
        <div>
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Final Management Score</div>
          <div className={`text-5xl font-bold tabular-nums ${scoreColor(finalScore)}`}>
            {finalScore !== null ? Math.round(finalScore) : "—"}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Out of 100</div>
        </div>
        <div className="flex-1">
          <ScoreBar score={finalScore} height={8} />
          <div className="flex items-center gap-2 mt-2">
            <ConfidenceBadge confidence={company.dataConfidence} size="sm" />
            <span className="text-xs text-muted-foreground">
              {company.dataConfidence !== null ? `${(company.dataConfidence * 100).toFixed(0)}% data confidence` : "Confidence unknown"}
            </span>
          </div>
        </div>
        <div className="text-xs text-muted-foreground max-w-xs leading-relaxed">
          Weighted composite across 7 transparent dimensions. Each dimension has visible raw inputs, a sub-score, weight, and confidence level. No black-box logic.
        </div>
      </div>

      {/* Contribution chart */}
      <div className="grid grid-cols-2 gap-4">
        <div className="kpi-card">
          <div className="section-label mb-3">Sub-Scores by Dimension</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} layout="vertical" barSize={14}>
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={80} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
                  borderRadius: 5, fontSize: 11
                }}
                formatter={(v: any) => [`${v}`, "Score"]}
              />
              <Bar dataKey="score" radius={[0, 3, 3, 0]}>
                {barData.map((d, i) => (
                  <Cell key={i} fill={scoreBarColor(d.score)} />
                ))}
                <LabelList dataKey="score" position="right" style={{ fontSize: 10, fontWeight: 700, fill: "hsl(var(--foreground))" }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="kpi-card">
          <div className="section-label mb-3">Weighted Contribution to Final Score</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} layout="vertical" barSize={14}>
              <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={80} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
                  borderRadius: 5, fontSize: 11
                }}
                formatter={(v: any) => [`${v}`, "Weighted points"]}
              />
              <Bar dataKey="weighted" radius={[0, 3, 3, 0]}>
                {barData.map((d, i) => (
                  <Cell key={i} fill={scoreBarColor(d.score)} />
                ))}
                <LabelList dataKey="weighted" position="right" style={{ fontSize: 10, fontWeight: 700, fill: "hsl(var(--foreground))" }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dimension cards */}
      <div className="section-label">Dimension Breakdown</div>
      <div className="grid grid-cols-1 gap-3">
        {sorted.map(dim => {
          const rawInputs = parseJSON<Record<string, any>>(dim.rawInputs, {});
          const inputKeys = Object.keys(rawInputs);
          const def = DIMENSION_DESCRIPTIONS[dim.dimension] ?? "";

          return (
            <div key={dim.id} className="kpi-card">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="text-sm font-semibold text-foreground">{dimensionLabel(dim.dimension)}</h3>
                    <span className="text-2xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-bold">
                      {((dim.weight ?? dimensionWeight(dim.dimension)) * 100).toFixed(0)}% weight
                    </span>
                    <span className={`text-2xs px-1.5 py-0.5 rounded font-bold ${
                      dim.isObserved ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400" : "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400"
                    }`}>
                      {dim.isObserved ? "Observed" : "Judgmental"}
                    </span>
                    <ConfidenceBadge confidence={dim.confidence} />
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{dim.explanation}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className={`text-2xl font-bold tabular-nums ${scoreColor(dim.score)}`}>
                    {dim.score !== null ? Math.round(dim.score) : "—"}
                  </div>
                  <div className="text-xs text-muted-foreground">→ {(dim.weightedContribution ?? 0).toFixed(1)} pts</div>
                </div>
              </div>

              <div className="mt-2 mb-3">
                <ScoreBar score={dim.score} height={5} />
              </div>

              {/* Raw inputs */}
              {inputKeys.length > 0 && (
                <div>
                  <div className="text-2xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">
                    Raw Inputs
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-1">
                    {inputKeys.map(k => (
                      <div key={k} className="flex items-center gap-1.5 text-xs">
                        <span className="text-muted-foreground">{k.replace(/_/g, " ")}:</span>
                        <span className="font-medium text-foreground tabular-nums">
                          {String(rawInputs[k]) === "null" || rawInputs[k] === null ? "—" : String(rawInputs[k])}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Methodology */}
              <div className="mt-2 pt-2 border-t border-border">
                <div className="flex items-start gap-1.5">
                  <Info size={11} className="mt-0.5 text-muted-foreground shrink-0" />
                  <p className="text-2xs text-muted-foreground leading-relaxed">{def}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Model notes */}
      <div className="kpi-card">
        <div className="section-label mb-3">Methodology Notes</div>
        <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground leading-relaxed">
          <div className="flex flex-col gap-2">
            <div className="font-semibold text-foreground">Scoring Philosophy</div>
            <p>Evidence over pedigree. Performance is measured during the executive's actual tenure, not generic company history. Balanced cohesion (neither fragmented nor insular) scores higher than extremes.</p>
            <p>Observed metrics (directly measured) are weighted more heavily than judgmental metrics (interpretive). Each dimension shows which type it is.</p>
          </div>
          <div className="flex flex-col gap-2">
            <div className="font-semibold text-foreground">Confidence Framework</div>
            <p>High confidence: well-known public company with extensive disclosure and analyst coverage. Medium: adequate public information. Low: limited disclosure, recent appointment, or private company.</p>
            <p>No precision is claimed without confidence context. Scores are presented as point estimates with explicit confidence bands — not false decimal-precision.</p>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Info size={11} className="mt-0.5 shrink-0" />
            <span>Governance quality is assessed independently from insider alignment and cohesion. Stage adjustment applies: founder-led, mature public, turnaround, and scale-up companies are evaluated on stage-appropriate benchmarks.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
