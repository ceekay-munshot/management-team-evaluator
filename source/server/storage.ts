import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { eq } from "drizzle-orm";
import {
  companies, executives, boardDirectors, dimensionScores, riskFlags, relationshipEdges,
  type Company, type InsertCompany,
  type Executive, type InsertExecutive,
  type BoardDirector, type InsertBoardDirector,
  type DimensionScore, type InsertDimensionScore,
  type RiskFlag, type InsertRiskFlag,
  type RelationshipEdge, type InsertRelationshipEdge,
} from "@shared/schema";

const sqlite = new Database("mte.db");
const db = drizzle(sqlite);

// Create tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    ticker TEXT,
    sector TEXT,
    geography TEXT,
    stage TEXT,
    market_cap TEXT,
    last_refreshed TEXT,
    data_confidence REAL,
    management_score REAL,
    execution_score REAL,
    cohesion_score REAL,
    governance_score REAL,
    keyperson_risk REAL,
    management_score_delta REAL,
    execution_score_delta REAL,
    cohesion_score_delta REAL,
    governance_score_delta REAL,
    keyperson_risk_delta REAL,
    evaluation_status TEXT DEFAULT 'pending',
    evaluation_error TEXT
  );

  CREATE TABLE IF NOT EXISTS executives (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    title TEXT NOT NULL,
    function TEXT,
    reporting_to TEXT,
    start_date TEXT,
    tenure_years REAL,
    tenure_at_company_years REAL,
    prior_roles TEXT,
    prior_employers TEXT,
    education TEXT,
    functional_expertise TEXT,
    leadership_scope TEXT,
    pl_experience TEXT,
    capital_allocation_experience TEXT,
    insider_ownership_pct REAL,
    insider_ownership_value TEXT,
    ownership_change_trend TEXT,
    shared_history_with TEXT,
    governance_flags TEXT,
    is_founder INTEGER DEFAULT 0,
    is_interim INTEGER DEFAULT 0,
    execution_subscore REAL,
    tenure_subscore REAL,
    capital_allocation_subscore REAL,
    cohesion_subscore REAL,
    alignment_subscore REAL,
    governance_subscore REAL,
    bench_strength_subscore REAL,
    final_score REAL,
    confidence_score REAL,
    rationale TEXT,
    top_strengths TEXT,
    top_concerns TEXT,
    career_summary TEXT,
    execution_evidence TEXT
  );

  CREATE TABLE IF NOT EXISTS board_directors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    role TEXT,
    committees TEXT,
    is_independent INTEGER DEFAULT 1,
    board_tenure_years REAL,
    founder_link TEXT,
    investor_link TEXT,
    executive_overlap TEXT,
    prior_employers TEXT,
    cross_directorships TEXT,
    governance_flags TEXT,
    board_contribution_score REAL,
    cross_links_count INTEGER DEFAULT 0,
    rationale TEXT
  );

  CREATE TABLE IF NOT EXISTS dimension_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    dimension TEXT NOT NULL,
    raw_inputs TEXT,
    score REAL,
    weight REAL,
    weighted_contribution REAL,
    confidence TEXT,
    explanation TEXT,
    is_observed INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS risk_flags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    severity TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    affected_executives TEXT,
    mitigants TEXT
  );

  CREATE TABLE IF NOT EXISTS relationship_edges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER NOT NULL,
    source_id TEXT NOT NULL,
    target_id TEXT NOT NULL,
    source_type TEXT,
    target_type TEXT,
    overlap_years REAL,
    shared_employers TEXT,
    relationship_type TEXT,
    strength REAL
  );
`);

export interface IStorage {
  // Companies
  getCompanies(): Company[];
  getCompany(id: number): Company | undefined;
  createCompany(data: InsertCompany): Company;
  updateCompany(id: number, data: Partial<InsertCompany>): Company | undefined;
  deleteCompany(id: number): void;

  // Executives
  getExecutives(companyId: number): Executive[];
  getExecutive(id: number): Executive | undefined;
  createExecutive(data: InsertExecutive): Executive;
  updateExecutive(id: number, data: Partial<InsertExecutive>): Executive | undefined;
  deleteExecutivesByCompany(companyId: number): void;

  // Board
  getBoardDirectors(companyId: number): BoardDirector[];
  createBoardDirector(data: InsertBoardDirector): BoardDirector;
  deleteBoardDirectorsByCompany(companyId: number): void;

  // Dimensions
  getDimensionScores(companyId: number): DimensionScore[];
  createDimensionScore(data: InsertDimensionScore): DimensionScore;
  deleteDimensionScoresByCompany(companyId: number): void;

  // Risks
  getRiskFlags(companyId: number): RiskFlag[];
  createRiskFlag(data: InsertRiskFlag): RiskFlag;
  deleteRiskFlagsByCompany(companyId: number): void;

  // Relationships
  getRelationshipEdges(companyId: number): RelationshipEdge[];
  createRelationshipEdge(data: InsertRelationshipEdge): RelationshipEdge;
  deleteRelationshipEdgesByCompany(companyId: number): void;
}

export class SQLiteStorage implements IStorage {
  getCompanies(): Company[] {
    return db.select().from(companies).all();
  }

  getCompany(id: number): Company | undefined {
    return db.select().from(companies).where(eq(companies.id, id)).get();
  }

  createCompany(data: InsertCompany): Company {
    return db.insert(companies).values(data).returning().get();
  }

  updateCompany(id: number, data: Partial<InsertCompany>): Company | undefined {
    return db.update(companies).set(data).where(eq(companies.id, id)).returning().get();
  }

  deleteCompany(id: number): void {
    db.delete(companies).where(eq(companies.id, id)).run();
  }

  getExecutives(companyId: number): Executive[] {
    return db.select().from(executives).where(eq(executives.companyId, companyId)).all();
  }

  getExecutive(id: number): Executive | undefined {
    return db.select().from(executives).where(eq(executives.id, id)).get();
  }

  createExecutive(data: InsertExecutive): Executive {
    return db.insert(executives).values(data).returning().get();
  }

  updateExecutive(id: number, data: Partial<InsertExecutive>): Executive | undefined {
    return db.update(executives).set(data).where(eq(executives.id, id)).returning().get();
  }

  deleteExecutivesByCompany(companyId: number): void {
    db.delete(executives).where(eq(executives.companyId, companyId)).run();
  }

  getBoardDirectors(companyId: number): BoardDirector[] {
    return db.select().from(boardDirectors).where(eq(boardDirectors.companyId, companyId)).all();
  }

  createBoardDirector(data: InsertBoardDirector): BoardDirector {
    return db.insert(boardDirectors).values(data).returning().get();
  }

  deleteBoardDirectorsByCompany(companyId: number): void {
    db.delete(boardDirectors).where(eq(boardDirectors.companyId, companyId)).run();
  }

  getDimensionScores(companyId: number): DimensionScore[] {
    return db.select().from(dimensionScores).where(eq(dimensionScores.companyId, companyId)).all();
  }

  createDimensionScore(data: InsertDimensionScore): DimensionScore {
    return db.insert(dimensionScores).values(data).returning().get();
  }

  deleteDimensionScoresByCompany(companyId: number): void {
    db.delete(dimensionScores).where(eq(dimensionScores.companyId, companyId)).run();
  }

  getRiskFlags(companyId: number): RiskFlag[] {
    return db.select().from(riskFlags).where(eq(riskFlags.companyId, companyId)).all();
  }

  createRiskFlag(data: InsertRiskFlag): RiskFlag {
    return db.insert(riskFlags).values(data).returning().get();
  }

  deleteRiskFlagsByCompany(companyId: number): void {
    db.delete(riskFlags).where(eq(riskFlags.companyId, companyId)).run();
  }

  getRelationshipEdges(companyId: number): RelationshipEdge[] {
    return db.select().from(relationshipEdges).where(eq(relationshipEdges.companyId, companyId)).all();
  }

  createRelationshipEdge(data: InsertRelationshipEdge): RelationshipEdge {
    return db.insert(relationshipEdges).values(data).returning().get();
  }

  deleteRelationshipEdgesByCompany(companyId: number): void {
    db.delete(relationshipEdges).where(eq(relationshipEdges.companyId, companyId)).run();
  }
}

export const storage = new SQLiteStorage();
