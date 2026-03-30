import { useMemo } from "react";
import type { CompanyData } from "@/lib/types";
import { scoreBarColor, scoreColor } from "@/lib/utils";
import { ScorePill } from "@/components/ScorePill";
import { AlertTriangle, Star } from "lucide-react";

interface Props {
  data: CompanyData;
  onSelectExecutive: (id: number) => void;
}

interface TreeNode {
  exec: CompanyData["executives"][0];
  children: TreeNode[];
}

function buildTree(executives: CompanyData["executives"]): TreeNode[] {
  const ceo = executives.find(e =>
    e.function === "CEO" || e.title?.toLowerCase().includes("chief executive")
  );

  function getChildren(managerName: string | null): TreeNode[] {
    if (!managerName) return [];
    return executives
      .filter(e => e.reportingTo === managerName)
      .map(e => ({ exec: e, children: getChildren(e.name) }));
  }

  if (ceo) {
    return [{ exec: ceo, children: getChildren(ceo.name) }];
  }

  // Fallback: show as flat list if no clear hierarchy
  const named = executives.filter(e => !e.reportingTo);
  const rest = executives.filter(e => e.reportingTo);

  return named.map(e => ({
    exec: e,
    children: rest.filter(r => r.reportingTo === e.name).map(r => ({ exec: r, children: [] }))
  }));
}

function OrgNode({ node, onSelect, level = 0 }: {
  node: TreeNode;
  onSelect: (id: number) => void;
  level?: number;
}) {
  const { exec } = node;
  const score = exec.finalScore;
  const borderColor = scoreBarColor(score);

  return (
    <div className="flex flex-col items-center gap-0">
      {/* Node */}
      <div
        className="org-node cursor-pointer"
        style={{ borderColor }}
        onClick={() => onSelect(exec.id)}
        data-testid={`org-node-${exec.id}`}
      >
        <div className="flex items-start justify-between gap-1.5 mb-1">
          <div className="flex items-center gap-1">
            {exec.isFounder === 1 && <Star size={10} style={{ color: "var(--color-teal)" }} />}
            {exec.isInterim === 1 && <AlertTriangle size={10} className="text-warning" />}
          </div>
          <ScorePill score={score} size="sm" />
        </div>
        <div className="text-xs font-bold text-foreground leading-tight">{exec.name}</div>
        <div className="text-2xs text-muted-foreground mt-0.5 leading-tight">{exec.title}</div>
        <div className="text-2xs text-muted-foreground mt-1">
          {exec.tenureYears !== null ? `${exec.tenureYears.toFixed(1)}yr` : ""}
        </div>
      </div>

      {/* Children */}
      {node.children.length > 0 && (
        <div className="flex flex-col items-center">
          {/* Vertical line down */}
          <div className="w-px bg-border" style={{ height: 24 }} />
          {/* Horizontal line */}
          {node.children.length > 1 && (
            <div className="relative flex items-start justify-center w-full">
              <div
                className="absolute top-0 bg-border"
                style={{
                  height: 1,
                  left: `calc(50% - ${(node.children.length - 1) * 110}px)`,
                  right: `calc(50% - ${(node.children.length - 1) * 110}px)`,
                }}
              />
            </div>
          )}
          <div className="flex items-start gap-4">
            {node.children.map(child => (
              <div key={child.exec.id} className="flex flex-col items-center">
                <div className="w-px bg-border" style={{ height: 20 }} />
                <OrgNode node={child} onSelect={onSelect} level={level + 1} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function OrgChartPage({ data, onSelectExecutive }: Props) {
  const { executives } = data;
  const tree = useMemo(() => buildTree(executives), [executives]);

  const interim = executives.filter(e => e.isInterim === 1);
  const founders = executives.filter(e => e.isFounder === 1);
  const noDirectReports = executives.filter(e =>
    !executives.some(other => other.reportingTo === e.name)
  ).length;

  return (
    <div className="flex flex-col gap-5">
      {/* Summary */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground bg-card border border-border rounded-lg px-4 py-2.5 flex-wrap">
        <span><span className="font-semibold text-foreground">{executives.length}</span> executives mapped</span>
        {founders.length > 0 && (
          <span className="flex items-center gap-1">
            <Star size={11} style={{ color: "var(--color-teal)" }} />
            <span className="font-semibold text-foreground">{founders.length}</span> founder{founders.length > 1 ? "s" : ""}
          </span>
        )}
        {interim.length > 0 && (
          <span className="flex items-center gap-1 text-warning">
            <AlertTriangle size={11} />
            <span className="font-semibold">{interim.length}</span> interim role{interim.length > 1 ? "s" : ""}
          </span>
        )}
        <span>
          Span of control: {executives.length > 0 && tree.length > 0
            ? `${tree[0]?.children?.length ?? 0} direct reports to CEO`
            : "—"}
        </span>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <div className="w-4 h-3 rounded" style={{ background: "var(--color-score-high)" }} />
          Score 70+
        </span>
        <span className="flex items-center gap-1">
          <div className="w-4 h-3 rounded" style={{ background: "var(--color-score-mid)" }} />
          Score 45–69
        </span>
        <span className="flex items-center gap-1">
          <div className="w-4 h-3 rounded" style={{ background: "var(--color-score-low)" }} />
          Score &lt;45
        </span>
        <span className="flex items-center gap-1">
          <Star size={11} style={{ color: "var(--color-teal)" }} />
          Founder
        </span>
        <span className="flex items-center gap-1">
          <AlertTriangle size={11} className="text-warning" />
          Interim
        </span>
      </div>

      {/* Chart */}
      <div className="kpi-card overflow-x-auto">
        <div className="min-w-max pb-4 pt-2 px-4">
          {tree.map(node => (
            <OrgNode key={node.exec.id} node={node} onSelect={onSelectExecutive} />
          ))}
          {executives.length === 0 && (
            <div className="text-sm text-muted-foreground text-center py-12">
              No executive data available. Run an evaluation to see the org chart.
            </div>
          )}
        </div>
      </div>

      {/* Flat list for executives not in tree */}
      {executives.length > 0 && (
        <div className="kpi-card p-0">
          <div className="px-4 py-3 border-b border-border">
            <div className="section-label">Reporting Lines Summary</div>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Executive</th>
                  <th>Title</th>
                  <th>Reports To</th>
                  <th>Direct Reports</th>
                  <th>Score</th>
                  <th>Flags</th>
                </tr>
              </thead>
              <tbody>
                {executives.map(exec => {
                  const directReports = executives.filter(e => e.reportingTo === exec.name);
                  return (
                    <tr key={exec.id} onClick={() => onSelectExecutive(exec.id)}>
                      <td>
                        <div className="font-semibold text-foreground flex items-center gap-1.5">
                          {exec.name}
                          {exec.isFounder === 1 && <Star size={11} style={{ color: "var(--color-teal)" }} />}
                          {exec.isInterim === 1 && <AlertTriangle size={11} className="text-warning" />}
                        </div>
                      </td>
                      <td className="text-xs text-muted-foreground">{exec.title}</td>
                      <td className="text-xs">{exec.reportingTo ?? <span className="text-muted-foreground">—</span>}</td>
                      <td className="text-xs tabular-nums">
                        {directReports.length > 0 ? (
                          <span>{directReports.length} ({directReports.map(r => r.name.split(" ")[0]).join(", ")})</span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td><ScorePill score={exec.finalScore} size="sm" /></td>
                      <td>
                        {exec.isInterim === 1 ? (
                          <span className="text-xs text-warning font-semibold">Interim</span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
