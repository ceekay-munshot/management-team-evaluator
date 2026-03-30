import {
  LayoutDashboard, Network, Users, GitBranch, Shield, BarChart3,
  AlertTriangle, FileText, ChevronLeft, ChevronRight, Plus, Trash2,
  RefreshCw, Building2
} from "lucide-react";
import type { Page, Company } from "@/lib/types";

interface Props {
  collapsed: boolean;
  onToggle: () => void;
  currentPage: Page;
  onPageChange: (page: Page) => void;
  companies: Company[];
  selectedCompanyId: number | null;
  onSelectCompany: (id: number) => void;
  onAddCompany: () => void;
  onDeleteCompany: (id: number) => void;
  onRefreshCompany: (id: number) => void;
}

const NAV_ITEMS: { id: Page; label: string; icon: any; disabled?: boolean }[] = [
  { id: "overview",    label: "Overview",        icon: LayoutDashboard },
  { id: "orgchart",    label: "Org Chart",        icon: GitBranch },
  { id: "executives",  label: "Executives",       icon: Users },
  { id: "cohesion",    label: "Team Cohesion",    icon: Network },
  { id: "governance",  label: "Board & Governance", icon: Shield },
  { id: "scoring",     label: "Scoring Model",   icon: BarChart3 },
  { id: "risks",       label: "Risks & Flags",   icon: AlertTriangle },
  { id: "notes",       label: "Notes / Export",  icon: FileText },
];

export function Sidebar({
  collapsed, onToggle, currentPage, onPageChange,
  companies, selectedCompanyId, onSelectCompany, onAddCompany,
  onDeleteCompany, onRefreshCompany
}: Props) {
  const selected = companies.find(c => c.id === selectedCompanyId);

  return (
    <nav className="sidebar-panel flex flex-col" style={{ width: collapsed ? 52 : 220 }}>
      {/* Logo + collapse toggle */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-border shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-label="MTE Logo">
              <rect x="2" y="2" width="9" height="9" rx="1.5" fill="currentColor" className="text-primary" />
              <rect x="13" y="2" width="9" height="9" rx="1.5" fill="currentColor" style={{ opacity: 0.3 }} className="text-primary" />
              <rect x="2" y="13" width="9" height="9" rx="1.5" fill="currentColor" style={{ opacity: 0.3 }} className="text-primary" />
              <rect x="13" y="13" width="9" height="9" rx="1.5" fill="currentColor" className="text-primary" />
            </svg>
            <span className="text-sm font-bold tracking-tight text-foreground">MTE</span>
          </div>
        )}
        {collapsed && (
          <div className="w-full flex justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="2" width="9" height="9" rx="1.5" fill="currentColor" className="text-primary" />
              <rect x="13" y="13" width="9" height="9" rx="1.5" fill="currentColor" className="text-primary" />
            </svg>
          </div>
        )}
        {!collapsed && (
          <button
            onClick={onToggle}
            className="p-1 rounded hover:bg-muted text-muted-foreground"
            title="Collapse sidebar"
          >
            <ChevronLeft size={14} />
          </button>
        )}
      </div>

      {collapsed && (
        <button
          onClick={onToggle}
          className="flex justify-center items-center py-2 hover:bg-muted text-muted-foreground border-b border-border"
        >
          <ChevronRight size={14} />
        </button>
      )}

      {/* Company selector */}
      {!collapsed && (
        <div className="px-2 py-2 border-b border-border">
          <div className="section-label px-1 mb-1">Companies</div>
          <div className="flex flex-col gap-0.5 max-h-36 overflow-y-auto">
            {companies.map(c => (
              <div
                key={c.id}
                className={`flex items-center gap-1 px-2 py-1.5 rounded cursor-pointer group text-xs font-medium transition-colors ${
                  c.id === selectedCompanyId
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-muted text-muted-foreground"
                }`}
                onClick={() => onSelectCompany(c.id)}
              >
                <Building2 size={12} className="shrink-0" />
                <span className="flex-1 truncate">{c.name}</span>
                {c.evaluationStatus === "loading" && (
                  <RefreshCw size={10} className="animate-spin shrink-0 text-primary" />
                )}
                {c.id === selectedCompanyId && (
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100">
                    <button
                      onClick={e => { e.stopPropagation(); onRefreshCompany(c.id); }}
                      className="p-0.5 rounded hover:bg-muted-foreground/20"
                      title="Re-evaluate"
                    >
                      <RefreshCw size={9} />
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); onDeleteCompany(c.id); }}
                      className="p-0.5 rounded hover:bg-destructive/20 text-destructive"
                      title="Delete"
                    >
                      <Trash2 size={9} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={onAddCompany}
            className="mt-1 w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <Plus size={12} />
            Add company
          </button>
        </div>
      )}

      {collapsed && (
        <div className="flex flex-col items-center py-2 border-b border-border gap-1">
          {companies.map(c => (
            <button
              key={c.id}
              onClick={() => onSelectCompany(c.id)}
              title={c.name}
              className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold transition-colors ${
                c.id === selectedCompanyId ? "bg-accent text-accent-foreground" : "hover:bg-muted text-muted-foreground"
              }`}
            >
              {c.name.slice(0, 2).toUpperCase()}
            </button>
          ))}
          <button
            onClick={onAddCompany}
            className="w-8 h-8 rounded flex items-center justify-center hover:bg-muted text-muted-foreground"
            title="Add company"
          >
            <Plus size={14} />
          </button>
        </div>
      )}

      {/* Navigation */}
      <div className="flex flex-col gap-0.5 px-2 py-2 flex-1">
        {!collapsed && <div className="section-label px-1 mb-1 mt-1">Navigation</div>}
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          const disabled = !selectedCompanyId;
          return (
            <button
              key={item.id}
              onClick={() => !disabled && onPageChange(item.id)}
              className={`nav-item w-full text-left ${active ? "active" : ""} ${disabled ? "opacity-40 cursor-not-allowed" : ""}`}
              title={item.label}
              disabled={disabled}
              data-testid={`nav-${item.id}`}
            >
              <Icon size={15} className="shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </div>

      {/* Version */}
      {!collapsed && (
        <div className="px-3 py-2 border-t border-border">
          <div className="text-2xs text-muted-foreground">Management Team Evaluator</div>
          <div className="text-2xs text-muted-foreground/60">v1.0 · Institutional</div>
        </div>
      )}
    </nav>
  );
}
