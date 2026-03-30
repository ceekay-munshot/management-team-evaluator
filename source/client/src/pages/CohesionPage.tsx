import { useMemo, useRef, useEffect, useState } from "react";
import type { CompanyData, RelationshipEdge } from "@/lib/types";
import { parseJSON, scoreBarColor } from "@/lib/utils";

interface Props {
  data: CompanyData;
  onSelectExecutive: (id: number) => void;
}

function getOverlapColor(years: number, isDark: boolean): string {
  if (years <= 0) return isDark ? "#252836" : "#f0ede8";
  const intensity = Math.min(1, years / 10);
  if (isDark) {
    const g = Math.round(40 + intensity * 120);
    const b = Math.round(60 + intensity * 100);
    return `rgb(20, ${g}, ${b})`;
  } else {
    const g = Math.round(240 - intensity * 140);
    const b = Math.round(240 - intensity * 130);
    return `rgb(${Math.round(240 - intensity * 80)}, ${g}, ${b})`;
  }
}

export function CohesionPage({ data, onSelectExecutive }: Props) {
  const { executives, relationships } = data;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDark, setIsDark] = useState(document.documentElement.getAttribute("data-theme") === "dark");

  useEffect(() => {
    const obs = new MutationObserver(() => {
      setIsDark(document.documentElement.getAttribute("data-theme") === "dark");
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  // Build overlap matrix
  const overlapMatrix = useMemo(() => {
    const matrix: Record<string, Record<string, number>> = {};
    executives.forEach(a => {
      matrix[a.name] = {};
      executives.forEach(b => {
        matrix[a.name][b.name] = a.id === b.id ? -1 : 0;
      });
    });

    relationships.forEach(r => {
      if (matrix[r.sourceId] && matrix[r.targetId] !== undefined) {
        matrix[r.sourceId][r.targetId] = r.overlapYears ?? 0;
        matrix[r.targetId][r.sourceId] = r.overlapYears ?? 0;
      }

      // Also use sharedHistoryWith from executives
    });

    executives.forEach(exec => {
      const history = parseJSON<any[]>(exec.sharedHistoryWith, []);
      history.forEach((h: any) => {
        if (matrix[exec.name] && matrix[h.name]) {
          if (!matrix[exec.name][h.name]) matrix[exec.name][h.name] = h.overlapYears ?? 0;
          if (!matrix[h.name]?.[exec.name]) {
            if (!matrix[h.name]) matrix[h.name] = {};
            matrix[h.name][exec.name] = h.overlapYears ?? 0;
          }
        }
      });
    });

    return matrix;
  }, [executives, relationships]);

  const names = executives.map(e => e.name);

  // Draw network graph
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || names.length === 0) return;
    const ctx = canvas.getContext("2d")!;
    const W = canvas.width, H = canvas.height;

    const nodePositions: { x: number; y: number; name: string; score: number }[] = [];
    const cx = W / 2, cy = H / 2, r = Math.min(W, H) * 0.38;

    names.forEach((name, i) => {
      const angle = (i / names.length) * Math.PI * 2 - Math.PI / 2;
      const exec = executives.find(e => e.name === name);
      nodePositions.push({
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        name,
        score: exec?.finalScore ?? 50,
      });
    });

    ctx.clearRect(0, 0, W, H);

    // Draw edges
    relationships.forEach(rel => {
      const src = nodePositions.find(n => n.name === rel.sourceId);
      const tgt = nodePositions.find(n => n.name === rel.targetId);
      if (!src || !tgt || rel.relationshipType === "reporting") return;
      const strength = rel.strength ?? 0.3;
      const alpha = Math.min(0.7, strength);
      ctx.beginPath();
      ctx.strokeStyle = isDark ? `rgba(79, 184, 196, ${alpha})` : `rgba(1, 105, 111, ${alpha})`;
      ctx.lineWidth = Math.max(0.5, strength * 3);
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(tgt.x, tgt.y);
      ctx.stroke();
    });

    // Draw nodes
    nodePositions.forEach(node => {
      const color = scoreBarColor(node.score);
      const RADIUS = 22;

      ctx.beginPath();
      ctx.arc(node.x, node.y, RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? "#1c1b19" : "#fff";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Name label
      ctx.fillStyle = isDark ? "#cdccca" : "#28251d";
      ctx.font = "bold 9px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const shortName = node.name.split(" ").pop() ?? node.name;
      ctx.fillText(shortName.slice(0, 8), node.x, node.y - 3);

      // Score label
      ctx.fillStyle = color;
      ctx.font = "bold 9px Inter, sans-serif";
      ctx.fillText(Math.round(node.score).toString(), node.x, node.y + 7);
    });
  }, [names, relationships, isDark, executives]);

  // Stats
  const allOverlapYears = relationships
    .filter(r => r.overlapYears !== null && r.overlapYears > 0)
    .map(r => r.overlapYears!);
  const avgOverlap = allOverlapYears.length > 0
    ? allOverlapYears.reduce((a, b) => a + b, 0) / allOverlapYears.length
    : 0;
  const maxOverlap = allOverlapYears.length > 0 ? Math.max(...allOverlapYears) : 0;
  const pairsWithOverlap = allOverlapYears.filter(y => y > 2).length;

  return (
    <div className="flex flex-col gap-5">
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Avg Overlap (yr)", value: avgOverlap.toFixed(1) },
          { label: "Max Overlap (yr)", value: maxOverlap.toFixed(1) },
          { label: "Pairs >2yr", value: pairsWithOverlap },
          { label: "Relationships mapped", value: relationships.length },
        ].map(s => (
          <div key={s.label} className="kpi-card">
            <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mb-1">{s.label}</div>
            <div className="text-2xl font-bold tabular-nums text-foreground">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Network graph */}
        <div className="kpi-card">
          <div className="section-label mb-3">Relationship Network</div>
          <div className="flex items-center justify-center bg-muted rounded-lg overflow-hidden">
            <canvas
              ref={canvasRef}
              width={480}
              height={380}
              className="graph-container"
              style={{ width: "100%", height: "auto" }}
            />
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <span className="w-4 h-0.5 inline-block" style={{ background: "var(--color-teal)" }} />
              Strong overlap
            </span>
            <span className="flex items-center gap-1">
              <span className="w-4 h-0.5 inline-block opacity-30" style={{ background: "var(--color-teal)" }} />
              Weak overlap
            </span>
          </div>
        </div>

        {/* Overlap matrix */}
        <div className="kpi-card">
          <div className="section-label mb-3">Overlap Matrix (years worked together)</div>
          <div className="overflow-auto">
            <table style={{ fontSize: 10, borderCollapse: "separate", borderSpacing: 1 }}>
              <thead>
                <tr>
                  <th style={{ width: 70 }} />
                  {names.map(n => (
                    <th key={n} style={{ width: 32, height: 32, padding: 2 }}>
                      <div style={{
                        transform: "rotate(-45deg)",
                        whiteSpace: "nowrap",
                        fontSize: 9,
                        color: "hsl(var(--muted-foreground))",
                        fontWeight: 600,
                        transformOrigin: "bottom left",
                        marginBottom: 8,
                      }}>
                        {n.split(" ").pop()?.slice(0, 7)}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {names.map(rowName => (
                  <tr key={rowName}>
                    <td style={{
                      fontSize: 9, fontWeight: 600,
                      color: "hsl(var(--muted-foreground))",
                      paddingRight: 6, textAlign: "right",
                      whiteSpace: "nowrap",
                    }}>
                      {rowName.split(" ").pop()?.slice(0, 8)}
                    </td>
                    {names.map(colName => {
                      const val = overlapMatrix[rowName]?.[colName] ?? 0;
                      const isSelf = rowName === colName;
                      const bg = isSelf
                        ? isDark ? "#2a2d3e" : "#e8e4df"
                        : getOverlapColor(val, isDark);
                      return (
                        <td key={colName} title={`${rowName} × ${colName}: ${isSelf ? "—" : `${val.toFixed(1)}yr`}`}>
                          <div className="matrix-cell" style={{
                            width: 32, height: 32, background: bg,
                            borderRadius: 3,
                            fontSize: 9,
                            color: isSelf ? "transparent" : val > 5 ? "#fff" : "hsl(var(--foreground))",
                            fontWeight: 600,
                          }}>
                            {isSelf ? "" : val > 0 ? val.toFixed(0) : ""}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 rounded-sm" style={{ background: getOverlapColor(0, isDark) }} />
              0yr
            </div>
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 rounded-sm" style={{ background: getOverlapColor(5, isDark) }} />
              5yr
            </div>
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 rounded-sm" style={{ background: getOverlapColor(10, isDark) }} />
              10+yr
            </div>
          </div>
        </div>
      </div>

      {/* Relationship detail table */}
      <div className="kpi-card p-0">
        <div className="px-4 py-3 border-b border-border">
          <div className="section-label">All Relationships ({relationships.length})</div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Person A</th>
                <th>Person B</th>
                <th>Relationship</th>
                <th>Overlap Years</th>
                <th>Shared Employers</th>
                <th>Strength</th>
              </tr>
            </thead>
            <tbody>
              {relationships.map(r => {
                const employers = parseJSON<string[]>(r.sharedEmployers, []);
                return (
                  <tr key={r.id}>
                    <td className="font-medium text-foreground">{r.sourceId}</td>
                    <td className="font-medium text-foreground">{r.targetId}</td>
                    <td>
                      <span className="text-2xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium capitalize">
                        {r.relationshipType?.replace("_", " ")}
                      </span>
                    </td>
                    <td className="tabular-nums">{r.overlapYears?.toFixed(1) ?? "—"}yr</td>
                    <td className="text-xs text-muted-foreground">
                      {employers.length > 0 ? employers.join(", ") : "—"}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="score-bar-track w-16">
                          <div className="score-bar-fill" style={{
                            width: `${(r.strength ?? 0) * 100}%`,
                            backgroundColor: "var(--color-teal)"
                          }} />
                        </div>
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {((r.strength ?? 0) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {relationships.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-muted-foreground text-sm">
                    No relationship data available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
