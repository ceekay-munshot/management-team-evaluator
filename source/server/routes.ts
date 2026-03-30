import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";

// Genspark AI API helper — server-side only, key never exposed to client
async function callGensparkAI(prompt: string): Promise<string> {
  const apiKey = process.env.GENSPARK_API_KEY;
  if (!apiKey) {
    throw new Error("Genspark API key not configured");
  }

  const response = await fetch("https://api.genspark.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "genspark-mini",
      messages: [
        {
          role: "system",
          content: `You are a senior investment research analyst specializing in management quality evaluation for institutional investors. You produce structured, evidence-based assessments. Output ONLY valid JSON — no markdown fences, no explanatory text, no chain-of-thought.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 8000,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Genspark API error ${response.status}: ${err}`);
  }

  const data = await response.json() as any;
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Empty response from Genspark API");
  return content;
}

// Build a comprehensive evaluation prompt
function buildEvaluationPrompt(companyName: string, ticker?: string | null): string {
  return `Research and evaluate the management team of ${companyName}${ticker ? ` (${ticker})` : ""}. 

Use your knowledge of publicly available information about this company's leadership. Identify the top 10 executives (CEO, CFO, COO, CTO, CMO, and key division heads), their board of directors (6-10 directors), and produce a comprehensive management quality evaluation.

Return a SINGLE JSON object matching this EXACT schema (no markdown, no explanation, pure JSON):

{
  "company": {
    "name": string,
    "ticker": string | null,
    "sector": string,
    "geography": string,
    "stage": "mature-public" | "founder-led" | "turnaround" | "scale-up" | "pe-backed",
    "marketCap": string,
    "dataConfidence": number (0-1),
    "managementScore": number (0-100),
    "executionScore": number (0-100),
    "cohesionScore": number (0-100),
    "governanceScore": number (0-100),
    "keypersonRisk": number (0-100, higher = more risk),
    "managementScoreDelta": number (positive or negative, vs typical peer benchmark),
    "executionScoreDelta": number,
    "cohesionScoreDelta": number,
    "governanceScoreDelta": number,
    "keypersonRiskDelta": number
  },
  "executives": [
    {
      "name": string,
      "title": string,
      "function": string,
      "reportingTo": string | null,
      "startDate": string (YYYY-MM-DD approximate),
      "tenureYears": number,
      "tenureAtCompanyYears": number,
      "priorRoles": [{"title": string, "company": string, "years": number}],
      "priorEmployers": [string],
      "education": [{"degree": string, "institution": string, "year": number | null}],
      "functionalExpertise": [string],
      "leadershipScope": string,
      "plExperience": string,
      "capitalAllocationExperience": string,
      "insiderOwnershipPct": number | null,
      "insiderOwnershipValue": string | null,
      "ownershipChangeTrend": "increasing" | "decreasing" | "stable" | null,
      "sharedHistoryWith": [{"name": string, "sharedEmployers": [string], "overlapYears": number}],
      "governanceFlags": [string],
      "isFounder": 0 | 1,
      "isInterim": 0 | 1,
      "executionSubscore": number (0-100),
      "tenureSubscore": number (0-100),
      "capitalAllocationSubscore": number (0-100),
      "cohesionSubscore": number (0-100),
      "alignmentSubscore": number (0-100),
      "governanceSubscore": number (0-100),
      "benchStrengthSubscore": number (0-100),
      "finalScore": number (0-100),
      "confidenceScore": number (0-1),
      "rationale": string (2-3 sentences),
      "topStrengths": [string] (3 items),
      "topConcerns": [string] (2-3 items),
      "careerSummary": string (3-4 sentences),
      "executionEvidence": string (2-3 sentences of specific delivery evidence)
    }
  ],
  "boardDirectors": [
    {
      "name": string,
      "role": string,
      "committees": [string],
      "isIndependent": 0 | 1,
      "boardTenureYears": number,
      "founderLink": string | null,
      "investorLink": string | null,
      "executiveOverlap": [string],
      "priorEmployers": [string],
      "crossDirectorships": [string],
      "governanceFlags": [string],
      "boardContributionScore": number (0-100),
      "crossLinksCount": number,
      "rationale": string
    }
  ],
  "dimensionScores": [
    {
      "dimension": "execution" | "tenure" | "capital" | "cohesion" | "alignment" | "governance" | "bench",
      "rawInputs": {key: value object of inputs},
      "score": number (0-100),
      "weight": number (e.g. 0.30),
      "weightedContribution": number,
      "confidence": "high" | "medium" | "low",
      "explanation": string (1-2 sentences),
      "isObserved": 0 | 1
    }
  ],
  "riskFlags": [
    {
      "type": "keyperson" | "founder_dominance" | "board_independence" | "cohesion_concentration" | "high_turnover" | "low_ownership" | "weak_capital_allocation" | "limited_execution" | "governance_concern",
      "severity": "high" | "medium" | "low",
      "title": string (concise label),
      "description": string (2-3 sentences),
      "affectedExecutives": [string],
      "mitigants": [string]
    }
  ],
  "relationshipEdges": [
    {
      "sourceId": string (person name),
      "targetId": string (person name),
      "sourceType": "executive" | "director",
      "targetType": "executive" | "director",
      "overlapYears": number,
      "sharedEmployers": [string],
      "relationshipType": "reporting" | "prior_employer" | "board_exec" | "cross_board",
      "strength": number (0-1)
    }
  ]
}

Scoring philosophy:
- Use weights: execution=0.30, tenure=0.15, capital=0.15, cohesion=0.15, alignment=0.10, governance=0.10, bench=0.05
- Reward evidence over pedigree
- Balanced cohesion (neither fragmented nor insular) = higher score
- Governance quality assessed independently from ownership
- Adjust for company stage (founder-led vs mature vs turnaround)
- Be accurate and specific — use actual known facts about this company's leaders
- dataConfidence: 1.0 for well-known public companies, 0.6-0.8 for less covered companies`;
}

export function registerRoutes(httpServer: Server, app: Express) {
  // ─── GET all companies ─────────────────────────────────────────────────────
  app.get("/api/companies", (req, res) => {
    const list = storage.getCompanies();
    res.json(list);
  });

  // ─── GET single company with full data ────────────────────────────────────
  app.get("/api/companies/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const company = storage.getCompany(id);
    if (!company) return res.status(404).json({ error: "Company not found" });

    const executives = storage.getExecutives(id);
    const board = storage.getBoardDirectors(id);
    const dimensions = storage.getDimensionScores(id);
    const risks = storage.getRiskFlags(id);
    const relationships = storage.getRelationshipEdges(id);

    res.json({ company, executives, board, dimensions, risks, relationships });
  });

  // ─── POST add company (triggers evaluation) ───────────────────────────────
  app.post("/api/companies", async (req, res) => {
    const { name, ticker } = req.body;
    if (!name) return res.status(400).json({ error: "Company name required" });

    // Create company in pending state
    const company = storage.createCompany({
      name,
      ticker: ticker || null,
      evaluationStatus: "loading",
      lastRefreshed: new Date().toISOString(),
    });

    // Return immediately, run evaluation async
    res.json({ companyId: company.id, status: "loading" });

    // Background evaluation
    runEvaluation(company.id, name, ticker).catch(err => {
      console.error("Evaluation failed:", err);
      storage.updateCompany(company.id, {
        evaluationStatus: "error",
        evaluationError: err.message,
      });
    });
  });

  // ─── POST refresh/re-evaluate existing company ────────────────────────────
  app.post("/api/companies/:id/refresh", async (req, res) => {
    const id = parseInt(req.params.id);
    const company = storage.getCompany(id);
    if (!company) return res.status(404).json({ error: "Company not found" });

    storage.updateCompany(id, { evaluationStatus: "loading", evaluationError: null });
    res.json({ status: "loading" });

    runEvaluation(id, company.name, company.ticker).catch(err => {
      console.error("Re-evaluation failed:", err);
      storage.updateCompany(id, {
        evaluationStatus: "error",
        evaluationError: err.message,
      });
    });
  });

  // ─── DELETE company ───────────────────────────────────────────────────────
  app.delete("/api/companies/:id", (req, res) => {
    const id = parseInt(req.params.id);
    storage.deleteExecutivesByCompany(id);
    storage.deleteBoardDirectorsByCompany(id);
    storage.deleteDimensionScoresByCompany(id);
    storage.deleteRiskFlagsByCompany(id);
    storage.deleteRelationshipEdgesByCompany(id);
    storage.deleteCompany(id);
    res.json({ success: true });
  });

  // ─── GET evaluation status (polling endpoint) ─────────────────────────────
  app.get("/api/companies/:id/status", (req, res) => {
    const id = parseInt(req.params.id);
    const company = storage.getCompany(id);
    if (!company) return res.status(404).json({ error: "Not found" });
    res.json({
      status: company.evaluationStatus,
      error: company.evaluationError,
      lastRefreshed: company.lastRefreshed,
    });
  });

  // ─── Health check ─────────────────────────────────────────────────────────
  app.get("/api/health", (req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });
}

// ─── Core evaluation logic ─────────────────────────────────────────────────────
async function runEvaluation(companyId: number, name: string, ticker?: string | null) {
  const prompt = buildEvaluationPrompt(name, ticker);
  const rawResponse = await callGensparkAI(prompt);

  // Strict JSON parse — no silent fallbacks
  let data: any;
  try {
    // Strip markdown code fences if model still includes them despite instructions
    const cleaned = rawResponse.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
    data = JSON.parse(cleaned);
  } catch (e: any) {
    throw new Error(`AI response was not valid JSON: ${e.message}. Raw: ${rawResponse.slice(0, 200)}`);
  }

  // Validate required fields
  if (!data.company || !data.executives || !data.boardDirectors || !data.dimensionScores) {
    throw new Error("AI response missing required fields (company, executives, boardDirectors, dimensionScores)");
  }

  // Clear old data
  storage.deleteExecutivesByCompany(companyId);
  storage.deleteBoardDirectorsByCompany(companyId);
  storage.deleteDimensionScoresByCompany(companyId);
  storage.deleteRiskFlagsByCompany(companyId);
  storage.deleteRelationshipEdgesByCompany(companyId);

  // Update company record
  const c = data.company;
  storage.updateCompany(companyId, {
    sector: c.sector,
    geography: c.geography,
    stage: c.stage,
    marketCap: c.marketCap,
    dataConfidence: c.dataConfidence,
    managementScore: c.managementScore,
    executionScore: c.executionScore,
    cohesionScore: c.cohesionScore,
    governanceScore: c.governanceScore,
    keypersonRisk: c.keypersonRisk,
    managementScoreDelta: c.managementScoreDelta,
    executionScoreDelta: c.executionScoreDelta,
    cohesionScoreDelta: c.cohesionScoreDelta,
    governanceScoreDelta: c.governanceScoreDelta,
    keypersonRiskDelta: c.keypersonRiskDelta,
    ticker: c.ticker || null,
    lastRefreshed: new Date().toISOString(),
    evaluationStatus: "complete",
    evaluationError: null,
  });

  // Store executives
  for (const exec of (data.executives || [])) {
    storage.createExecutive({
      companyId,
      name: exec.name,
      title: exec.title,
      function: exec.function,
      reportingTo: exec.reportingTo,
      startDate: exec.startDate,
      tenureYears: exec.tenureYears,
      tenureAtCompanyYears: exec.tenureAtCompanyYears,
      priorRoles: JSON.stringify(exec.priorRoles || []),
      priorEmployers: JSON.stringify(exec.priorEmployers || []),
      education: JSON.stringify(exec.education || []),
      functionalExpertise: JSON.stringify(exec.functionalExpertise || []),
      leadershipScope: exec.leadershipScope,
      plExperience: exec.plExperience,
      capitalAllocationExperience: exec.capitalAllocationExperience,
      insiderOwnershipPct: exec.insiderOwnershipPct,
      insiderOwnershipValue: exec.insiderOwnershipValue,
      ownershipChangeTrend: exec.ownershipChangeTrend,
      sharedHistoryWith: JSON.stringify(exec.sharedHistoryWith || []),
      governanceFlags: JSON.stringify(exec.governanceFlags || []),
      isFounder: exec.isFounder || 0,
      isInterim: exec.isInterim || 0,
      executionSubscore: exec.executionSubscore,
      tenureSubscore: exec.tenureSubscore,
      capitalAllocationSubscore: exec.capitalAllocationSubscore,
      cohesionSubscore: exec.cohesionSubscore,
      alignmentSubscore: exec.alignmentSubscore,
      governanceSubscore: exec.governanceSubscore,
      benchStrengthSubscore: exec.benchStrengthSubscore,
      finalScore: exec.finalScore,
      confidenceScore: exec.confidenceScore,
      rationale: exec.rationale,
      topStrengths: JSON.stringify(exec.topStrengths || []),
      topConcerns: JSON.stringify(exec.topConcerns || []),
      careerSummary: exec.careerSummary,
      executionEvidence: exec.executionEvidence,
    });
  }

  // Store board directors
  for (const dir of (data.boardDirectors || [])) {
    storage.createBoardDirector({
      companyId,
      name: dir.name,
      role: dir.role,
      committees: JSON.stringify(dir.committees || []),
      isIndependent: dir.isIndependent ?? 1,
      boardTenureYears: dir.boardTenureYears,
      founderLink: dir.founderLink,
      investorLink: dir.investorLink,
      executiveOverlap: JSON.stringify(dir.executiveOverlap || []),
      priorEmployers: JSON.stringify(dir.priorEmployers || []),
      crossDirectorships: JSON.stringify(dir.crossDirectorships || []),
      governanceFlags: JSON.stringify(dir.governanceFlags || []),
      boardContributionScore: dir.boardContributionScore,
      crossLinksCount: dir.crossLinksCount || 0,
      rationale: dir.rationale,
    });
  }

  // Store dimension scores
  for (const dim of (data.dimensionScores || [])) {
    storage.createDimensionScore({
      companyId,
      dimension: dim.dimension,
      rawInputs: JSON.stringify(dim.rawInputs || {}),
      score: dim.score,
      weight: dim.weight,
      weightedContribution: dim.weightedContribution,
      confidence: dim.confidence,
      explanation: dim.explanation,
      isObserved: dim.isObserved ?? 1,
    });
  }

  // Store risk flags
  for (const risk of (data.riskFlags || [])) {
    storage.createRiskFlag({
      companyId,
      type: risk.type,
      severity: risk.severity,
      title: risk.title,
      description: risk.description,
      affectedExecutives: JSON.stringify(risk.affectedExecutives || []),
      mitigants: JSON.stringify(risk.mitigants || []),
    });
  }

  // Store relationships
  for (const edge of (data.relationshipEdges || [])) {
    storage.createRelationshipEdge({
      companyId,
      sourceId: edge.sourceId,
      targetId: edge.targetId,
      sourceType: edge.sourceType,
      targetType: edge.targetType,
      overlapYears: edge.overlapYears,
      sharedEmployers: JSON.stringify(edge.sharedEmployers || []),
      relationshipType: edge.relationshipType,
      strength: edge.strength,
    });
  }
}
