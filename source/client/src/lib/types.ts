export interface Company {
  id: number;
  name: string;
  ticker: string | null;
  sector: string | null;
  geography: string | null;
  stage: string | null;
  marketCap: string | null;
  lastRefreshed: string | null;
  dataConfidence: number | null;
  managementScore: number | null;
  executionScore: number | null;
  cohesionScore: number | null;
  governanceScore: number | null;
  keypersonRisk: number | null;
  managementScoreDelta: number | null;
  executionScoreDelta: number | null;
  cohesionScoreDelta: number | null;
  governanceScoreDelta: number | null;
  keypersonRiskDelta: number | null;
  evaluationStatus: string | null;
  evaluationError: string | null;
}

export interface Executive {
  id: number;
  companyId: number;
  name: string;
  title: string;
  function: string | null;
  reportingTo: string | null;
  startDate: string | null;
  tenureYears: number | null;
  tenureAtCompanyYears: number | null;
  priorRoles: string | null; // JSON
  priorEmployers: string | null; // JSON
  education: string | null; // JSON
  functionalExpertise: string | null; // JSON
  leadershipScope: string | null;
  plExperience: string | null;
  capitalAllocationExperience: string | null;
  insiderOwnershipPct: number | null;
  insiderOwnershipValue: string | null;
  ownershipChangeTrend: string | null;
  sharedHistoryWith: string | null; // JSON
  governanceFlags: string | null; // JSON
  isFounder: number | null;
  isInterim: number | null;
  executionSubscore: number | null;
  tenureSubscore: number | null;
  capitalAllocationSubscore: number | null;
  cohesionSubscore: number | null;
  alignmentSubscore: number | null;
  governanceSubscore: number | null;
  benchStrengthSubscore: number | null;
  finalScore: number | null;
  confidenceScore: number | null;
  rationale: string | null;
  topStrengths: string | null; // JSON
  topConcerns: string | null; // JSON
  careerSummary: string | null;
  executionEvidence: string | null;
}

export interface BoardDirector {
  id: number;
  companyId: number;
  name: string;
  role: string | null;
  committees: string | null; // JSON
  isIndependent: number | null;
  boardTenureYears: number | null;
  founderLink: string | null;
  investorLink: string | null;
  executiveOverlap: string | null; // JSON
  priorEmployers: string | null; // JSON
  crossDirectorships: string | null; // JSON
  governanceFlags: string | null; // JSON
  boardContributionScore: number | null;
  crossLinksCount: number | null;
  rationale: string | null;
}

export interface DimensionScore {
  id: number;
  companyId: number;
  dimension: string;
  rawInputs: string | null; // JSON
  score: number | null;
  weight: number | null;
  weightedContribution: number | null;
  confidence: string | null;
  explanation: string | null;
  isObserved: number | null;
}

export interface RiskFlag {
  id: number;
  companyId: number;
  type: string;
  severity: string;
  title: string;
  description: string | null;
  affectedExecutives: string | null; // JSON
  mitigants: string | null; // JSON
}

export interface RelationshipEdge {
  id: number;
  companyId: number;
  sourceId: string;
  targetId: string;
  sourceType: string | null;
  targetType: string | null;
  overlapYears: number | null;
  sharedEmployers: string | null; // JSON
  relationshipType: string | null;
  strength: number | null;
}

export interface CompanyData {
  company: Company;
  executives: Executive[];
  board: BoardDirector[];
  dimensions: DimensionScore[];
  risks: RiskFlag[];
  relationships: RelationshipEdge[];
}

export type Page = "overview" | "orgchart" | "executives" | "cohesion" | "governance" | "scoring" | "risks" | "notes";

export interface Filters {
  minConfidence: number;
  function: string;
  minScore: number;
}
