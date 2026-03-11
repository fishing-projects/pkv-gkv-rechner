/**
 * Szenario-Presets und -Runner
 *
 * Definiert die vier Standardszenarien und führt die Projektion
 * für jedes Szenario parallel aus.
 */
import { SCENARIO_DEFAULTS } from '../../config/constants';
import type {
  ScenarioType,
  ScenarioParams,
  ProjectionResult,
} from '../../types/calculation';
import type { AllFormData } from '../../types/personal';
import { calculateProjection } from '../comparison/index';

/**
 * Die vier Szenario-Presets aus der Konfiguration.
 */
export const SCENARIO_PRESETS: Record<ScenarioType, ScenarioParams> = {
  optimistisch: { ...SCENARIO_DEFAULTS.optimistisch },
  realistisch: { ...SCENARIO_DEFAULTS.realistisch },
  konservativ: { ...SCENARIO_DEFAULTS.konservativ },
  worstCase: { ...SCENARIO_DEFAULTS.worstCase },
};

/**
 * Beschreibungen der Szenarien für die Anzeige.
 */
export const SCENARIO_LABELS: Record<ScenarioType, { label: string; description: string }> = {
  optimistisch: {
    label: 'Optimistisch',
    description: 'Niedrige Beitragssteigerungen, starke Gehaltsentwicklung',
  },
  realistisch: {
    label: 'Realistisch',
    description: 'Moderate Entwicklung basierend auf historischen Durchschnittswerten',
  },
  konservativ: {
    label: 'Konservativ',
    description: 'Höhere Beitragssteigerungen, schwächere Gehaltsentwicklung',
  },
  worstCase: {
    label: 'Worst Case',
    description: 'Maximale Beitragssteigerungen, minimale Gehaltsentwicklung',
  },
};

/**
 * Führt die Projektion für alle vier Szenarien durch.
 *
 * @param formData Alle Formulardaten des Nutzers
 * @returns Ergebnisse für jedes Szenario
 */
export function runAllScenarios(
  formData: AllFormData
): Record<ScenarioType, ProjectionResult> {
  const scenarioTypes: ScenarioType[] = [
    'optimistisch',
    'realistisch',
    'konservativ',
    'worstCase',
  ];

  const results = {} as Record<ScenarioType, ProjectionResult>;

  for (const scenarioType of scenarioTypes) {
    const scenarioParams = SCENARIO_PRESETS[scenarioType];

    // Benutzerdefinierte Gehaltsentwicklung überschreibt den Preset
    const params: ScenarioParams = {
      ...scenarioParams,
      gehaltsentwicklung:
        formData.career.gehaltsentwicklung > 0
          ? formData.career.gehaltsentwicklung / 100 // Prozent -> Dezimal
          : scenarioParams.gehaltsentwicklung,
    };

    results[scenarioType] = calculateProjection(formData, params);
  }

  return results;
}

/**
 * Führt die Projektion für ein einzelnes Szenario durch.
 */
export function runScenario(
  formData: AllFormData,
  scenarioType: ScenarioType
): ProjectionResult {
  const scenarioParams = SCENARIO_PRESETS[scenarioType];
  const params: ScenarioParams = {
    ...scenarioParams,
    gehaltsentwicklung:
      formData.career.gehaltsentwicklung > 0
        ? formData.career.gehaltsentwicklung / 100
        : scenarioParams.gehaltsentwicklung,
  };

  return calculateProjection(formData, params);
}
