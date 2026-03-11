export type LifePhaseType =
  | 'employment'
  | 'self_employment'
  | 'civil_servant'
  | 'elternzeit'
  | 'sabbatical'
  | 'unemployment'
  | 'retirement';

export type ScenarioType = 'optimistisch' | 'realistisch' | 'konservativ' | 'worstCase';

export interface LifePhase {
  type: LifePhaseType;
  startAge: number;
  endAge: number;
  startYear: number;
  endYear: number;
  annualGrossIncome: number;
  employerContributes: boolean;
  isBeamter: boolean;
  label: string;
}

export interface ChildAtYear {
  age: number;
  inAusbildung: boolean;
  eigeneVersicherung: boolean;
}

export interface YearlyGKV {
  kvBeitragAN: number;
  kvBeitragAG: number;
  pvBeitragAN: number;
  pvBeitragAG: number;
  gesamtAN: number;
  gesamtAG: number;
  gesamt: number;
  familienversichertePersonen: number;
  familienversicherungErsparnis: number;
  kvdRSatz?: number;
}

export interface YearlyPKV {
  basePraemie: number;
  altersrueckstellung: number;
  agZuschuss: number;
  kinderBeitraege: number;
  eigenanteil: number;
  gesamt: number;
  bre: number; // Beitragsrückerstattung
  ktg: number;
  beZahlung: number;
  beEntlastung: number;
  rentenZuschuss: number;
}

export interface YearlyProjection {
  year: number;
  age: number;
  phase: LifePhaseType;
  phaseLabel: string;
  income: number;
  gkv: YearlyGKV;
  pkv: YearlyPKV;
  differenz: number; // positiv = PKV günstiger
  kumulierteDifferenz: number;
  kinderAnzahl: number;
  kinderUnter25: number;
}

export interface ScenarioParams {
  gkvSteigerung: number;
  pkvSteigerung: number;
  gehaltsentwicklung: number;
  inflation: number;
}

export interface ProjectionResult {
  projections: YearlyProjection[];
  totalGKV: number;
  totalPKV: number;
  differenz: number;
  breakEvenAge: number | null;
  breakEvenYear: number | null;
}

export type Recommendation = 'gkv' | 'pkv' | 'neutral';

export interface RecommendationResult {
  recommendation: Recommendation;
  score: number; // -100 (stark GKV) bis +100 (stark PKV)
  topGruende: string[];
  warnungen: string[];
  insights: InsightItem[];
}

export interface InsightItem {
  type: 'info' | 'warning' | 'positive' | 'negative';
  title: string;
  description: string;
  value?: string;
}

export interface CalculationResult {
  scenarios: Record<ScenarioType, ProjectionResult>;
  recommendation: RecommendationResult;
  familienversicherungGesamtErsparnis: number;
  elternzeitMehrkosten: number;
  kinderGesamtkosten: { gkv: number; pkv: number };
}
