/**
 * Paar-Berechnungslogik
 *
 * Berechnet alle 4 Konstellationen fuer ein Paar:
 * - beide GKV
 * - A PKV / B GKV
 * - A GKV / B PKV
 * - beide PKV
 *
 * Pro Konstellation wird calculateAll() fuer jede Person aufgerufen
 * mit angepassten aktuelleVersicherung und partnerVersicherung Feldern.
 */
import type { AllFormData, VersicherungsStatus } from '../../types/personal';
import type { ProjectionResult } from '../../types/calculation';
import type {
  ConstellationType,
  HouseholdConstellationResult,
  CoupleCalculationResult,
} from '../../types/couple';
import { calculateAll } from '../index';

interface ConstellationConfig {
  type: ConstellationType;
  label: string;
  versicherungA: VersicherungsStatus;
  versicherungB: VersicherungsStatus;
}

const CONSTELLATIONS: ConstellationConfig[] = [
  { type: 'beide_gkv', label: 'Beide GKV', versicherungA: 'gkv', versicherungB: 'gkv' },
  { type: 'a_pkv_b_gkv', label: 'Person A: PKV / Person B: GKV', versicherungA: 'pkv', versicherungB: 'gkv' },
  { type: 'a_gkv_b_pkv', label: 'Person A: GKV / Person B: PKV', versicherungA: 'gkv', versicherungB: 'pkv' },
  { type: 'beide_pkv', label: 'Beide PKV', versicherungA: 'pkv', versicherungB: 'pkv' },
];

/**
 * Baut AllFormData fuer eine Person in einer bestimmten Konstellation.
 * Setzt aktuelleVersicherung und partnerVersicherung + partnerEinkommen.
 */
function buildFormDataForConstellation(
  baseData: AllFormData,
  eigeneVersicherung: VersicherungsStatus,
  partnerVersicherung: VersicherungsStatus,
  partnerEinkommen: number,
): AllFormData {
  return {
    ...baseData,
    personal: {
      ...baseData.personal,
      aktuelleVersicherung: eigeneVersicherung,
    },
    family: {
      ...baseData.family,
      partnerVersicherung,
      partnerEinkommen,
      partnerErwerbstaetig: partnerEinkommen > 0,
    },
  };
}

/**
 * Extrahiert die Gesamtkosten (Eigenanteil) basierend auf der Versicherungsart.
 * Bei GKV: totalGKV (AN-Anteil), bei PKV: totalPKV (Eigenanteil).
 */
function getRelevantCosts(projection: ProjectionResult, versicherung: VersicherungsStatus): number {
  if (versicherung === 'gkv') {
    // AN-Anteil der GKV
    return projection.projections.reduce((sum, y) => sum + y.gkv.gesamtAN, 0);
  }
  // PKV-Eigenanteil
  return projection.projections.reduce((sum, y) => sum + y.pkv.eigenanteil, 0);
}

/**
 * Berechnet alle 4 Konstellationen fuer ein Paar.
 */
export function calculateCoupleAll(
  personAData: AllFormData,
  personBData: AllFormData,
): CoupleCalculationResult {
  const results: Partial<Record<ConstellationType, HouseholdConstellationResult>> = {};

  for (const config of CONSTELLATIONS) {
    // FormData fuer Person A in dieser Konstellation
    const dataA = buildFormDataForConstellation(
      personAData,
      config.versicherungA,
      config.versicherungB,
      personBData.personal.bruttoJahreseinkommen,
    );

    // FormData fuer Person B in dieser Konstellation (gespiegelt)
    const dataB = buildFormDataForConstellation(
      personBData,
      config.versicherungB,
      config.versicherungA,
      personAData.personal.bruttoJahreseinkommen,
    );

    // Engine fuer beide Personen aufrufen
    const resultA = calculateAll(dataA);
    const resultB = calculateAll(dataB);

    const realistischA = resultA.scenarios.realistisch;
    const realistischB = resultB.scenarios.realistisch;

    // Relevante Kosten je nach Versicherungsart
    const kostenA = getRelevantCosts(realistischA, config.versicherungA);
    const kostenB = getRelevantCosts(realistischB, config.versicherungB);

    // Kinderkosten: Bei PKV fallen Kinderbeitraege an, bei GKV sind Kinder familienversichert
    const kinderKostenA = config.versicherungA === 'pkv'
      ? realistischA.projections.reduce((sum, y) => sum + y.pkv.kinderBeitraege, 0)
      : 0;
    const kinderKostenB = config.versicherungB === 'pkv'
      ? realistischB.projections.reduce((sum, y) => sum + y.pkv.kinderBeitraege, 0)
      : 0;

    results[config.type] = {
      constellation: config.type,
      label: config.label,
      personA: realistischA,
      personB: realistischB,
      gesamtKostenHaushalt: kostenA + kostenB,
      kinderKostenGesamt: kinderKostenA + kinderKostenB,
    };
  }

  const constellations = results as Record<ConstellationType, HouseholdConstellationResult>;

  // Optimale Konstellation = niedrigste Gesamtkosten
  const sorted = Object.values(constellations).sort(
    (a, b) => a.gesamtKostenHaushalt - b.gesamtKostenHaushalt,
  );
  const optimalConstellation = sorted[0].constellation;
  const differenzBestVsWorst =
    sorted[sorted.length - 1].gesamtKostenHaushalt - sorted[0].gesamtKostenHaushalt;

  return {
    constellations,
    optimalConstellation,
    differenzBestVsWorst,
  };
}
