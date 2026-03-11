import type { ProjectionResult } from './calculation';

export type ConstellationType = 'beide_gkv' | 'a_pkv_b_gkv' | 'a_gkv_b_pkv' | 'beide_pkv';

export interface HouseholdConstellationResult {
  constellation: ConstellationType;
  label: string;
  personA: ProjectionResult;
  personB: ProjectionResult;
  gesamtKostenHaushalt: number;
  kinderKostenGesamt: number;
}

export interface CoupleCalculationResult {
  constellations: Record<ConstellationType, HouseholdConstellationResult>;
  optimalConstellation: ConstellationType;
  differenzBestVsWorst: number;
}
