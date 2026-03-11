/**
 * PKV vs. GKV Vergleichsrechner - Engine API
 *
 * Einziger Einstiegspunkt für die gesamte Berechnung.
 * Framework-agnostisch, keine React-Abhängigkeiten.
 */
import type { CalculationResult } from '../types/calculation';
import type { AllFormData } from '../types/personal';
import { runAllScenarios } from './scenarios/presets';
import { calculateRecommendation } from './comparison/scoring';

/**
 * Führt die vollständige Berechnung durch.
 *
 * Orchestriert:
 * 1. Alle Szenarien durchrechnen (optimistisch, realistisch, konservativ, worstCase)
 * 2. Empfehlung mit Scoring berechnen
 * 3. Familienversicherungs-Ersparnis aggregieren
 * 4. Elternzeit-Mehrkosten berechnen
 * 5. Kinder-Gesamtkosten vergleichen
 *
 * @param formData Alle Formulardaten des Nutzers
 * @returns Vollständiges Berechnungsergebnis
 */
export function calculateAll(formData: AllFormData): CalculationResult {
  // 1. Alle Szenarien berechnen
  const scenarios = runAllScenarios(formData);

  // 2. Empfehlung berechnen
  const recommendation = calculateRecommendation(scenarios, formData);

  // 3. Aggregierte Werte aus dem realistischen Szenario
  const realistisch = scenarios.realistisch;

  // Familienversicherung: Gesamtersparnis über alle Jahre
  const familienversicherungGesamtErsparnis = realistisch.projections.reduce(
    (sum, year) => sum + year.gkv.familienversicherungErsparnis,
    0
  );

  // Elternzeit-Mehrkosten (PKV): Differenz in Elternzeit-Jahren
  const elternzeitMehrkosten = realistisch.projections
    .filter((y) => y.phase === 'elternzeit')
    .reduce((sum, y) => {
      // PKV-Eigenanteil minus GKV-Eigenanteil in Elternzeit
      const mehrkosten = y.pkv.eigenanteil - y.gkv.gesamtAN;
      return sum + Math.max(0, mehrkosten);
    }, 0);

  // Kinder-Gesamtkosten
  const kinderGesamtkosten = {
    gkv: 0, // Kinder sind in GKV familienversichert = 0
    pkv: realistisch.projections.reduce(
      (sum, y) => sum + y.pkv.kinderBeitraege,
      0
    ),
  };

  return {
    scenarios,
    recommendation,
    familienversicherungGesamtErsparnis: round2(familienversicherungGesamtErsparnis),
    elternzeitMehrkosten: round2(elternzeitMehrkosten),
    kinderGesamtkosten: {
      gkv: round2(kinderGesamtkosten.gkv),
      pkv: round2(kinderGesamtkosten.pkv),
    },
  };
}

// Re-exports for convenience
export { runAllScenarios, runScenario } from './scenarios/presets';
export { calculateProjection } from './comparison/index';
export { calculateRecommendation } from './comparison/scoring';
export { buildLifePhases } from './life-phases/index';
export { calculateGKVMonthly, calculateGKVYearly } from './gkv/contribution';
export { calculateGKVElternzeit } from './gkv/elternzeit';
export { checkFamilienversicherung } from './gkv/family-insurance';
export { calculatePKVMonthlyPremium } from './pkv/premium';
export { calculateEmployerSubsidy } from './pkv/employer-subsidy';
export { calculatePKVChildren } from './pkv/children';
export { SCENARIO_PRESETS, SCENARIO_LABELS } from './scenarios/presets';

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
