import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ─── Companies ─────────────────────────────────────────────────────────────────
export const companies = sqliteTable("companies", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  ticker: text("ticker"),
  sector: text("sector"),
  geography: text("geography"),
  stage: text("stage"), // "founder-led" | "mature-public" | "turnaround" | "scale-up" | "pe-backed"
  marketCap: text("market_cap"),
  lastRefreshed: text("last_refreshed"),
  dataConfidence: real("data_confidence"), // 0–1
  // Composite scores (cached from last AI evaluation)
  managementScore: real("management_score"),
  executionScore: real("execution_score"),
  cohesionScore: real("cohesion_score"),
  governanceScore: real("governance_score"),
  keypersonRisk: real("keyperson_risk"),
  // Score deltas vs prior period
  managementScoreDelta: real("management_score_delta"),
  executionScoreDelta: real("execution_score_delta"),
  cohesionScoreDelta: real("cohesion_score_delta"),
  governanceScoreDelta: real("governance_score_delta"),
  keypersonRiskDelta: real("keyperson_risk_delta"),
  // Evaluation status
  evaluationStatus: text("evaluation_status").default("pending"), // "pending" | "loading" | "complete" | "error"
  evaluationError: text("evaluation_error"),
});

export const insertCompanySchema = createInsertSchema(companies).omit({ id: true });
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type Company = typeof companies.$inferSelect;

// ─── Executives ─────────────────────────────────────────────────────────────────
export const executives = sqliteTable("executives", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  companyId: integer("company_id").notNull(),
  name: text("name").notNull(),
  title: text("title").notNull(),
  function: text("function"), // "CEO" | "CFO" | "COO" | "CTO" | "CMO" | "CHRO" | "General Counsel" | "Division Head" | ...
  reportingTo: text("reporting_to"), // name of direct manager
  startDate: text("start_date"), // ISO date string
  tenureYears: real("tenure_years"),
  tenureAtCompanyYears: real("tenure_at_company_years"),
  priorRoles: text("prior_roles"), // JSON array of {title, company, years}
  priorEmployers: text("prior_employers"), // JSON array of strings
  education: text("education"), // JSON array of {degree, institution, year}
  functionalExpertise: text("functional_expertise"), // JSON array of strings
  leadershipScope: text("leadership_scope"),
  plExperience: text("pl_experience"),
  capitalAllocationExperience: text("capital_allocation_experience"),
  insiderOwnershipPct: real("insider_ownership_pct"),
  insiderOwnershipValue: text("insider_ownership_value"),
  ownershipChangeTrend: text("ownership_change_trend"), // "increasing" | "decreasing" | "stable"
  sharedHistoryWith: text("shared_history_with"), // JSON array of {name, sharedEmployers, overlapYears}
  governanceFlags: text("governance_flags"), // JSON array of flag strings
  isFounder: integer("is_founder").default(0), // 0 | 1
  isInterim: integer("is_interim").default(0),
  // Sub-scores
  executionSubscore: real("execution_subscore"),
  tenureSubscore: real("tenure_subscore"),
  capitalAllocationSubscore: real("capital_allocation_subscore"),
  cohesionSubscore: real("cohesion_subscore"),
  alignmentSubscore: real("alignment_subscore"),
  governanceSubscore: real("governance_subscore"),
  benchStrengthSubscore: real("bench_strength_subscore"),
  finalScore: real("final_score"),
  confidenceScore: real("confidence_score"),
  // Narrative
  rationale: text("rationale"),
  topStrengths: text("top_strengths"), // JSON array
  topConcerns: text("top_concerns"), // JSON array
  careerSummary: text("career_summary"),
  executionEvidence: text("execution_evidence"),
});

export const insertExecutiveSchema = createInsertSchema(executives).omit({ id: true });
export type InsertExecutive = z.infer<typeof insertExecutiveSchema>;
export type Executive = typeof executives.$inferSelect;

// ─── Board Directors ────────────────────────────────────────────────────────────
export const boardDirectors = sqliteTable("board_directors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  companyId: integer("company_id").notNull(),
  name: text("name").notNull(),
  role: text("role"), // "Chair" | "Lead Independent" | "Director"
  committees: text("committees"), // JSON array
  isIndependent: integer("is_independent").default(1),
  boardTenureYears: real("board_tenure_years"),
  founderLink: text("founder_link"), // null | "family" | "co-founder" | "investor"
  investorLink: text("investor_link"), // PE / VC firm name if applicable
  executiveOverlap: text("executive_overlap"), // JSON array of exec names they share history with
  priorEmployers: text("prior_employers"), // JSON array
  crossDirectorships: text("cross_directorships"), // JSON array of other boards
  governanceFlags: text("governance_flags"), // JSON array
  boardContributionScore: real("board_contribution_score"),
  crossLinksCount: integer("cross_links_count").default(0),
  rationale: text("rationale"),
});

export const insertBoardDirectorSchema = createInsertSchema(boardDirectors).omit({ id: true });
export type InsertBoardDirector = z.infer<typeof insertBoardDirectorSchema>;
export type BoardDirector = typeof boardDirectors.$inferSelect;

// ─── Dimension Scores ──────────────────────────────────────────────────────────
export const dimensionScores = sqliteTable("dimension_scores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  companyId: integer("company_id").notNull(),
  dimension: text("dimension").notNull(), // "execution" | "tenure" | "capital" | "cohesion" | "alignment" | "governance" | "bench"
  rawInputs: text("raw_inputs"), // JSON object of inputs
  score: real("score"), // 0–100
  weight: real("weight"), // e.g. 0.30 for 30%
  weightedContribution: real("weighted_contribution"),
  confidence: text("confidence"), // "high" | "medium" | "low"
  explanation: text("explanation"),
  isObserved: integer("is_observed").default(1), // 1 = directly measured, 0 = judgmental
});

export const insertDimensionScoreSchema = createInsertSchema(dimensionScores).omit({ id: true });
export type InsertDimensionScore = z.infer<typeof insertDimensionScoreSchema>;
export type DimensionScore = typeof dimensionScores.$inferSelect;

// ─── Risk Flags ────────────────────────────────────────────────────────────────
export const riskFlags = sqliteTable("risk_flags", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  companyId: integer("company_id").notNull(),
  type: text("type").notNull(), // "keyperson" | "founder_dominance" | "board_independence" | "cohesion_concentration" | "high_turnover" | "low_ownership" | "weak_capital_allocation" | "limited_execution" | "governance_concern"
  severity: text("severity").notNull(), // "high" | "medium" | "low"
  title: text("title").notNull(),
  description: text("description"),
  affectedExecutives: text("affected_executives"), // JSON array
  mitigants: text("mitigants"), // JSON array
});

export const insertRiskFlagSchema = createInsertSchema(riskFlags).omit({ id: true });
export type InsertRiskFlag = z.infer<typeof insertRiskFlagSchema>;
export type RiskFlag = typeof riskFlags.$inferSelect;

// ─── Relationship Edges ────────────────────────────────────────────────────────
export const relationshipEdges = sqliteTable("relationship_edges", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  companyId: integer("company_id").notNull(),
  sourceId: text("source_id").notNull(), // exec/director name or id
  targetId: text("target_id").notNull(),
  sourceType: text("source_type"), // "executive" | "director"
  targetType: text("target_type"),
  overlapYears: real("overlap_years"),
  sharedEmployers: text("shared_employers"), // JSON array
  relationshipType: text("relationship_type"), // "reporting" | "prior_employer" | "board_exec" | "cross_board"
  strength: real("strength"), // 0–1
});

export const insertRelationshipEdgeSchema = createInsertSchema(relationshipEdges).omit({ id: true });
export type InsertRelationshipEdge = z.infer<typeof insertRelationshipEdgeSchema>;
export type RelationshipEdge = typeof relationshipEdges.$inferSelect;
