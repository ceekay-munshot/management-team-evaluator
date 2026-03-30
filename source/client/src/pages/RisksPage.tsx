import type { CompanyData } from "@/lib/types";
import { parseJSON, riskTypeLabel } from "@/lib/utils";
import { AlertTriangle, AlertCircle, Info, Shield } from "lucide-react";

interface Props {
  data: CompanyData;
}

const SEVERITY_ORDER = { high: 0, medium: 1, low: 2 };

export function RisksPage({ data }: Props) {
  const { risks, company } = data;

  const sorted = [...risks].sort((a, b) =>
    (SEVERITY_ORDER[a.severity as keyof typeof SEVERITY_ORDER] ?? 2) -
    (SEVERITY_ORDER[b.severity as keyof typeof SEVERITY_ORDER] ?? 2)
  );

  const high = sorted.filter(r => r.severity === "high");
  const medium = sorted.filter(r => r.severity === "medium");
  const low = sorted.filter(r => r.severity === "low");

  function RiskCard({ risk }: { risk: typeof risks[0] }) {
    const affected = parseJSON<string[]>(risk.affectedExecutives, []);
    const mitigants = parseJSON<string[]>(risk.mitigants, []);

    const Icon = risk.severity === "high" ? AlertTriangle :
                 risk.severity === "medium" ? AlertCircle : Info;

    const headerColor = risk.severity === "high" ? "text-danger" :
                        risk.severity === "medium" ? "text-warning" :
                        "text-muted-foreground";

    return (
      <div className={`risk-card ${risk.severity}`}>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-start gap-2">
            <Icon size={14} className={`mt-0.5 shrink-0 ${headerColor}`} />
            <div>
              <div className={`text-sm font-semibold ${headerColor}`}>{risk.title}</div>
              <div className="text-2xs text-muted-foreground uppercase tracking-wide font-medium mt-0.5">
                {riskTypeLabel(risk.type)}
              </div>
            </div>
          </div>
          <span className={`text-2xs font-bold uppercase px-2 py-1 rounded shrink-0 ${
            risk.severity === "high" ? "bg-danger/10 text-danger" :
            risk.severity === "medium" ? "bg-warning/10 text-warning" :
            "bg-muted text-muted-foreground"
          }`}>
            {risk.severity}
          </span>
        </div>

        {risk.description && (
          <p className="text-xs text-muted-foreground leading-relaxed mb-2">{risk.description}</p>
        )}

        <div className="flex flex-col gap-2">
          {affected.length > 0 && (
            <div className="flex items-start gap-2">
              <span className="text-2xs font-semibold text-muted-foreground uppercase tracking-wide w-20 shrink-0 mt-0.5">Affects</span>
              <div className="flex flex-wrap gap-1">
                {affected.map((name, i) => (
                  <span key={i} className="text-2xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium">{name}</span>
                ))}
              </div>
            </div>
          )}
          {mitigants.length > 0 && (
            <div className="flex items-start gap-2">
              <span className="text-2xs font-semibold text-muted-foreground uppercase tracking-wide w-20 shrink-0 mt-0.5">Mitigants</span>
              <div className="flex flex-col gap-0.5">
                {mitigants.map((m, i) => (
                  <div key={i} className="flex items-start gap-1 text-2xs text-muted-foreground">
                    <span className="mt-1 w-1 h-1 rounded-full bg-muted-foreground shrink-0" />
                    {m}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Summary row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "High Severity", count: high.length, color: "text-danger", bg: "bg-danger/10" },
          { label: "Medium Severity", count: medium.length, color: "text-warning", bg: "bg-warning/10" },
          { label: "Low Severity", count: low.length, color: "text-muted-foreground", bg: "bg-muted" },
        ].map(s => (
          <div key={s.label} className={`kpi-card border-l-4 ${
            s.color === "text-danger" ? "border-l-red-500" :
            s.color === "text-warning" ? "border-l-amber-500" :
            "border-l-border"
          }`}>
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">{s.label}</div>
            <div className={`text-3xl font-bold tabular-nums ${s.color}`}>{s.count}</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {s.count === 0 ? "No flags" : `${s.count} flag${s.count > 1 ? "s" : ""} identified`}
            </div>
          </div>
        ))}
      </div>

      {/* All risks */}
      {risks.length === 0 ? (
        <div className="kpi-card flex flex-col items-center justify-center py-12 gap-3">
          <Shield size={36} className="text-success/60" />
          <div className="text-sm font-semibold text-foreground">No risk flags identified</div>
          <div className="text-xs text-muted-foreground">The evaluation did not surface material management quality risks for this company.</div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {high.length > 0 && (
            <>
              <div className="section-label" style={{ color: "var(--color-danger)" }}>High Severity ({high.length})</div>
              {high.map(r => <RiskCard key={r.id} risk={r} />)}
            </>
          )}
          {medium.length > 0 && (
            <>
              <div className="section-label" style={{ color: "var(--color-warning)" }}>Medium Severity ({medium.length})</div>
              {medium.map(r => <RiskCard key={r.id} risk={r} />)}
            </>
          )}
          {low.length > 0 && (
            <>
              <div className="section-label">Low Severity ({low.length})</div>
              {low.map(r => <RiskCard key={r.id} risk={r} />)}
            </>
          )}
        </div>
      )}

      {/* Risk legend */}
      <div className="kpi-card">
        <div className="section-label mb-3">Risk Framework</div>
        <div className="grid grid-cols-3 gap-3 text-xs text-muted-foreground">
          {[
            { type: "keyperson", desc: "Excessive dependence on one or two individuals for company continuity" },
            { type: "founder_dominance", desc: "Founder exercises disproportionate control with weak structural oversight" },
            { type: "board_independence", desc: "Insufficient independent board oversight or conflicted directors" },
            { type: "cohesion_concentration", desc: "Team overlap creates insularity, groupthink risk, or single-network dependency" },
            { type: "high_turnover", desc: "Unstable senior leadership over the past 3-5 years" },
            { type: "low_ownership", desc: "Executives have minimal economic alignment with shareholders" },
            { type: "weak_capital_allocation", desc: "History of poor M&A, value-destructive buybacks, or undisciplined leverage" },
            { type: "limited_execution", desc: "Insufficient track record under current management's tenure" },
            { type: "governance_concern", desc: "Related-party transactions, interlocks, or structural governance weaknesses" },
          ].map(item => (
            <div key={item.type} className="flex items-start gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 mt-1 shrink-0" />
              <div>
                <div className="font-semibold text-foreground text-2xs">{riskTypeLabel(item.type)}</div>
                <div className="mt-0.5 leading-relaxed">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
