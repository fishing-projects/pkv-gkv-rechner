import type { RechnerModus } from '../../types/personal';

export interface StepConfig {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
}

const EINZEL_STEPS: StepConfig[] = [
  { id: 'personal', label: 'Persönliche Daten', shortLabel: 'Person', icon: 'user' },
  { id: 'career', label: 'Karriereplanung', shortLabel: 'Karriere', icon: 'briefcase' },
  { id: 'family', label: 'Familienstand', shortLabel: 'Familie', icon: 'heart' },
  { id: 'familyPlanning', label: 'Familienplanung', shortLabel: 'Planung', icon: 'baby' },
  { id: 'health', label: 'Gesundheit', shortLabel: 'Gesundheit', icon: 'activity' },
  { id: 'preferences', label: 'Leistungswünsche', shortLabel: 'Leistungen', icon: 'star' },
  { id: 'scenarios', label: 'Szenarien', shortLabel: 'Szenarien', icon: 'layers' },
];

const PAAR_STEPS: StepConfig[] = [
  { id: 'personal_a', label: 'Person A – Persönliche Daten', shortLabel: 'Person A', icon: 'user' },
  { id: 'career_a', label: 'Person A – Karriere & Rente', shortLabel: 'Karriere A', icon: 'briefcase' },
  // Familienstand vor Person B (beeinflusst Beitragsbemessung ab Step 2 — 2B)
  { id: 'family', label: 'Familienstand & Kinder', shortLabel: 'Familie', icon: 'heart' },
  { id: 'personal_b', label: 'Person B – Persönliche Daten', shortLabel: 'Person B', icon: 'user' },
  { id: 'career_b', label: 'Person B – Karriere & Rente', shortLabel: 'Karriere B', icon: 'briefcase' },
  { id: 'familyPlanning', label: 'Familienplanung & Elternzeit', shortLabel: 'Planung', icon: 'baby' },
  { id: 'health_a', label: 'Person A – Gesundheit & PKV-Präferenzen', shortLabel: 'Gesundh. A', icon: 'activity' },
  { id: 'health_b', label: 'Person B – Gesundheit', shortLabel: 'Gesundh. B', icon: 'activity' },
  { id: 'preferences', label: 'PKV-Tarifwahl', shortLabel: 'PKV-Tarif', icon: 'star' },
  { id: 'scenarios', label: 'Szenarien', shortLabel: 'Szenarien', icon: 'layers' },
];

export function getStepsForModus(modus: RechnerModus): StepConfig[] {
  return modus === 'paar' ? PAAR_STEPS : EINZEL_STEPS;
}

/**
 * Gibt den numerischen Index eines Steps für den gegebenen Modus zurück.
 * Gibt -1 zurück wenn die Step-ID nicht gefunden wird.
 */
export function getStepIndex(stepId: string, modus: RechnerModus): number {
  const steps = getStepsForModus(modus);
  return steps.findIndex((s) => s.id === stepId);
}
