import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Router, Switch, Route } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";

import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { FilterBar } from "@/components/FilterBar";
import { AddCompanyDialog } from "@/components/AddCompanyDialog";
import { EvaluationOverlay } from "@/components/EvaluationOverlay";

import { OverviewPage } from "@/pages/OverviewPage";
import { ExecutivesPage } from "@/pages/ExecutivesPage";
import { CohesionPage } from "@/pages/CohesionPage";
import { GovernancePage } from "@/pages/GovernancePage";
import { ScoringPage } from "@/pages/ScoringPage";
import { RisksPage } from "@/pages/RisksPage";
import { OrgChartPage } from "@/pages/OrgChartPage";
import { NotesPage } from "@/pages/NotesPage";

import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Company, CompanyData, Page, Filters } from "@/lib/types";
import { parseJSON } from "@/lib/utils";
import { KpiSkeleton, TableSkeleton } from "@/components/LoadingState";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";

// ─── Theme management ──────────────────────────────────────────────────────────
function useTheme() {
  const [isDark, setIsDark] = useState(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches;
    return system;
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  }, [isDark]);

  return { isDark, toggleTheme: () => setIsDark(d => !d) };
}

// ─── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-5 text-center py-16">
      <svg width="56" height="56" viewBox="0 0 24 24" fill="none" className="text-muted-foreground/30">
        <rect x="2" y="2" width="9" height="9" rx="1.5" fill="currentColor" />
        <rect x="13" y="2" width="9" height="9" rx="1.5" fill="currentColor" opacity="0.3" />
        <rect x="2" y="13" width="9" height="9" rx="1.5" fill="currentColor" opacity="0.3" />
        <rect x="13" y="13" width="9" height="9" rx="1.5" fill="currentColor" />
      </svg>
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-1">Management Team Evaluator</h2>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
          Add a company to evaluate its leadership quality, team cohesion, governance strength, and execution capability.
        </p>
      </div>
      <button
        onClick={onAdd}
        className="px-5 py-2.5 rounded bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
        data-testid="button-add-first"
      >
        Add your first company
      </button>
      <div className="text-xs text-muted-foreground max-w-md leading-relaxed">
        The evaluator will research the top 10 executives, board directors, and governance structure — producing transparent, weighted scores across 7 dimensions.
      </div>
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>("overview");
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | null>(null);
  const [selectedExecId, setSelectedExecId] = useState<number | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEvaluationOverlay, setShowEvaluationOverlay] = useState(false);
  const [evaluatingCompanyId, setEvaluatingCompanyId] = useState<number | null>(null);
  const [filters, setFilters] = useState<Filters>({ function: "all", minConfidence: 0, minScore: 0 });

  // ─── Data fetching ────────────────────────────────────────────────────────
  const { data: companies = [], isLoading: companiesLoading } = useQuery<Company[]>({
    queryKey: ["/api/companies"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/companies");
      return res.json();
    },
    refetchInterval: 5000, // poll for status updates
  });

  const { data: companyData, isLoading: dataLoading } = useQuery<CompanyData>({
    queryKey: ["/api/companies", selectedCompanyId],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/companies/${selectedCompanyId}`);
      return res.json();
    },
    enabled: !!selectedCompanyId,
    refetchInterval: (data) => {
      if (data?.company?.evaluationStatus === "loading") return 3000;
      return false;
    },
  });

  // ─── Auto-select first company ────────────────────────────────────────────
  useEffect(() => {
    if (companies.length > 0 && !selectedCompanyId) {
      setSelectedCompanyId(companies[0].id);
    }
  }, [companies, selectedCompanyId]);

  // ─── Track evaluation completion ──────────────────────────────────────────
  useEffect(() => {
    if (!companyData?.company) return;
    const status = companyData.company.evaluationStatus;
    if (status === "complete" && showEvaluationOverlay) {
      qc.invalidateQueries({ queryKey: ["/api/companies"] });
    }
    if (status === "error" && evaluatingCompanyId === companyData.company.id) {
      // Keep overlay open to show error
    }
  }, [companyData?.company?.evaluationStatus]);

  // ─── Add company ──────────────────────────────────────────────────────────
  async function handleAddCompany(name: string, ticker: string) {
    try {
      const res = await apiRequest("POST", "/api/companies", { name, ticker: ticker || null });
      const { companyId } = await res.json();
      setSelectedCompanyId(companyId);
      setEvaluatingCompanyId(companyId);
      setShowEvaluationOverlay(true);
      qc.invalidateQueries({ queryKey: ["/api/companies"] });
      qc.invalidateQueries({ queryKey: ["/api/companies", companyId] });
    } catch (e: any) {
      toast({ title: "Failed to start evaluation", description: e.message, variant: "destructive" });
    }
  }

  // ─── Refresh company ──────────────────────────────────────────────────────
  async function handleRefresh() {
    if (!selectedCompanyId) return;
    try {
      await apiRequest("POST", `/api/companies/${selectedCompanyId}/refresh`);
      setEvaluatingCompanyId(selectedCompanyId);
      setShowEvaluationOverlay(true);
      qc.invalidateQueries({ queryKey: ["/api/companies", selectedCompanyId] });
    } catch (e: any) {
      toast({ title: "Refresh failed", description: e.message, variant: "destructive" });
    }
  }

  // ─── Delete company ───────────────────────────────────────────────────────
  async function handleDeleteCompany(id: number) {
    try {
      await apiRequest("DELETE", `/api/companies/${id}`);
      qc.invalidateQueries({ queryKey: ["/api/companies"] });
      if (selectedCompanyId === id) {
        const remaining = companies.filter(c => c.id !== id);
        setSelectedCompanyId(remaining.length > 0 ? remaining[0].id : null);
      }
    } catch (e: any) {
      toast({ title: "Delete failed", description: e.message, variant: "destructive" });
    }
  }

  // ─── Export ───────────────────────────────────────────────────────────────
  function handleExport() {
    if (!companyData) return;
    const blob = new Blob([JSON.stringify(companyData, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${companyData.company.name.replace(/\s+/g, "-")}-mte.json`;
    a.click();
  }

  const selectedCompany = companies.find(c => c.id === selectedCompanyId) ?? null;
  const isEvaluating = selectedCompany?.evaluationStatus === "loading";
  const evaluationError = evaluatingCompanyId === selectedCompanyId
    ? (companyData?.company?.evaluationStatus === "error" ? companyData.company.evaluationError : null)
    : null;
  const evaluationComplete = companyData?.company?.evaluationStatus === "complete";

  // Available functions for filter
  const availableFunctions = companyData
    ? [...new Set(companyData.executives.map(e => e.function).filter(Boolean) as string[])]
    : [];

  // Render page content
  function renderPage() {
    if (!selectedCompanyId) return <EmptyState onAdd={() => setShowAddDialog(true)} />;

    if (dataLoading && !companyData) {
      return (
        <div className="flex flex-col gap-5">
          <KpiSkeleton />
          <TableSkeleton rows={8} />
        </div>
      );
    }

    if (!companyData) return (
      <div className="text-center py-12 text-muted-foreground text-sm">No data available</div>
    );

    const { company, executives, board, dimensions, risks, relationships } = companyData;

    if (company.evaluationStatus === "error") {
      return (
        <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
          <div className="text-danger text-lg font-bold">Evaluation Failed</div>
          <p className="text-sm text-muted-foreground max-w-md">{company.evaluationError || "An error occurred during evaluation."}</p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 rounded bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90"
          >
            Retry Evaluation
          </button>
        </div>
      );
    }

    const props = { data: companyData, filters, onSelectExecutive: setSelectedExecId };

    switch (currentPage) {
      case "overview":    return <OverviewPage {...props} onSelectExecutive={setSelectedExecId} />;
      case "orgchart":    return <OrgChartPage data={companyData} onSelectExecutive={setSelectedExecId} />;
      case "executives":  return <ExecutivesPage {...props} selectedExecId={selectedExecId} onSelectExec={setSelectedExecId} />;
      case "cohesion":    return <CohesionPage data={companyData} onSelectExecutive={setSelectedExecId} />;
      case "governance":  return <GovernancePage data={companyData} />;
      case "scoring":     return <ScoringPage data={companyData} />;
      case "risks":       return <RisksPage data={companyData} />;
      case "notes":       return <NotesPage data={companyData} />;
      default:            return null;
    }
  }

  return (
    <Router hook={useHashLocation}>
      <div className="dashboard-shell" data-testid="dashboard-shell">
        {/* Sidebar */}
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(c => !c)}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          companies={companies}
          selectedCompanyId={selectedCompanyId}
          onSelectCompany={id => { setSelectedCompanyId(id); setCurrentPage("overview"); }}
          onAddCompany={() => setShowAddDialog(true)}
          onDeleteCompany={handleDeleteCompany}
          onRefreshCompany={id => { setSelectedCompanyId(id); handleRefresh(); }}
        />

        {/* Header */}
        <Header
          company={selectedCompany}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onRefresh={handleRefresh}
          isRefreshing={isEvaluating}
          onExport={handleExport}
        />

        {/* Filter bar */}
        {selectedCompanyId && (
          <FilterBar
            filters={filters}
            onChange={setFilters}
            functions={availableFunctions}
          />
        )}

        {/* Main content */}
        <main className="main-content">
          {renderPage()}
        </main>
      </div>

      {/* Modals */}
      {showAddDialog && (
        <AddCompanyDialog
          onAdd={handleAddCompany}
          onClose={() => setShowAddDialog(false)}
        />
      )}

      {showEvaluationOverlay && evaluatingCompanyId !== null && (
        <EvaluationOverlay
          companyName={companies.find(c => c.id === evaluatingCompanyId)?.name ?? ""}
          isLoading={isEvaluating}
          error={evaluationError}
          onDismiss={() => {
            setShowEvaluationOverlay(false);
            setEvaluatingCompanyId(null);
            qc.invalidateQueries({ queryKey: ["/api/companies", selectedCompanyId] });
          }}
        />
      )}

      <Toaster />
    </Router>
  );
}
