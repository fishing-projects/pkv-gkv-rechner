/**
 * LifePhaseBuilder
 *
 * Erzeugt aus den AllFormData eine chronologische Liste von Lebensphasen
 * vom aktuellen Alter bis Alter 90. Jede Phase enthält Informationen über
 * Einkommen, Beschäftigungsstatus und relevante Parameter.
 */
import { CURRENT_YEAR, PROJECTION_END_AGE } from '../../config/constants';
import type { LifePhase, LifePhaseType } from '../../types/calculation';
import type { AllFormData } from '../../types/personal';

/**
 * Baut die Lebensphasen-Zeitachse aus den Formulardaten.
 *
 * Berücksichtigt:
 * - Aktuelle Beschäftigung und Karriereplanung
 * - Elternzeit-Phasen (bestehende + geplante Kinder)
 * - Sabbatical-Phasen
 * - Übergang in Selbstständigkeit
 * - Teilzeit-Phasen
 * - Ruhestand
 */
export function buildLifePhases(formData: AllFormData): LifePhase[] {
  const { personal, career, familyPlanning } = formData;
  const currentAge = personal.alter;
  const currentYear = CURRENT_YEAR;

  // Alle "Ereignisse" sammeln, dann in Phasen zusammensetzen
  const events: PhaseEvent[] = [];

  // 1. Basis-Beschäftigung von jetzt bis Rente
  const basePhaseType = mapBerufsstatus(personal.berufsstatus);
  const isBeamter = false; // Beamten-Funktionalität entfernt
  const retirementAge = career.renteneintrittsalter;

  events.push({
    startAge: currentAge,
    endAge: retirementAge,
    type: basePhaseType,
    incomeOverride: null,
    isBeamter,
    label: getLabelForStatus(personal.berufsstatus),
    priority: 0,
  });

  // 2. Geplante Selbstständigkeit
  if (career.selbststaendigkeitGeplant && career.selbststaendigkeitJahr) {
    const selfEmployAge = currentAge + (career.selbststaendigkeitJahr - currentYear);
    if (selfEmployAge > currentAge && selfEmployAge < retirementAge) {
      events.push({
        startAge: selfEmployAge,
        endAge: retirementAge,
        type: 'self_employment',
        incomeOverride: null,
        isBeamter: false,
        label: 'Selbstständigkeit',
        priority: 1,
      });
    }
  }

  // 3. Sabbatical
  if (career.sabbaticalGeplant && career.sabbaticalJahr) {
    const sabbaticalAge = currentAge + (career.sabbaticalJahr - currentYear);
    const sabbaticalEndAge = sabbaticalAge + career.sabbaticalDauerMonate / 12;
    if (sabbaticalAge > currentAge) {
      events.push({
        startAge: sabbaticalAge,
        endAge: Math.ceil(sabbaticalEndAge * 10) / 10, // Auf 0.1 runden
        type: 'sabbatical',
        incomeOverride: 0,
        isBeamter: false,
        label: 'Sabbatical',
        priority: 5,
      });
    }
  }

  // 4. Teilzeiten
  for (const teilzeit of career.geplanteTeilzeiten) {
    const teilzeitStartAge = currentAge + (teilzeit.vonJahr - currentYear);
    const teilzeitEndAge = currentAge + (teilzeit.bisJahr - currentYear);
    if (teilzeitStartAge > currentAge && teilzeitEndAge > teilzeitStartAge) {
      events.push({
        startAge: teilzeitStartAge,
        endAge: teilzeitEndAge,
        type: 'employment',
        incomeOverride: teilzeit.bruttoJahresgehalt,
        isBeamter,
        label: `Teilzeit (${teilzeit.vonJahr}–${teilzeit.bisJahr})`,
        priority: 3,
      });
    }
  }

  // 5. Elternzeit für geplante Kinder
  if (familyPlanning.weitereKinderGeplant) {
    for (const kind of familyPlanning.geplanteKinder) {
      const childAge = currentAge + (kind.geplantesJahr - currentYear);
      const elternzeitEndAge = childAge + kind.elternzeitMonate / 12;

      if (childAge >= currentAge) {
        const teilzeitIncome = kind.teilzeitWaehrendElternzeit
          ? personal.bruttoJahreseinkommen * (kind.teilzeitProzent / 100)
          : 0;

        events.push({
          startAge: childAge,
          endAge: Math.ceil(elternzeitEndAge * 10) / 10,
          type: 'elternzeit',
          incomeOverride: teilzeitIncome,
          isBeamter,
          label: `Elternzeit (Kind ${kind.geplantesJahr})`,
          priority: 10, // Höchste Priorität
        });
      }
    }
  }

  // 5. Ruhestand
  events.push({
    startAge: retirementAge,
    endAge: PROJECTION_END_AGE,
    type: 'retirement',
    incomeOverride: formData.finance.erwarteteRente * 12, // Monatsrente -> Jahreswert
    isBeamter,
    label: isBeamter ? 'Pension' : 'Ruhestand',
    priority: 0,
  });

  // Events in Phasen auflösen (höhere Priorität überschreibt niedrigere)
  return resolvePhases(events, currentAge, personal.bruttoJahreseinkommen, currentYear);
}

interface PhaseEvent {
  startAge: number;
  endAge: number;
  type: LifePhaseType;
  incomeOverride: number | null;
  isBeamter: boolean;
  label: string;
  priority: number;
}

/**
 * Löst überlappende Events in eine flache Liste von Phasen auf.
 * Höhere Priorität gewinnt bei Überlappungen.
 */
function resolvePhases(
  events: PhaseEvent[],
  currentAge: number,
  baseIncome: number,
  currentYear: number
): LifePhase[] {
  // Sortiere Events nach Priorität (höchste zuerst für Override)
  const sorted = [...events].sort((a, b) => b.priority - a.priority);

  // Für jedes Alter das Event mit höchster Priorität finden
  const phases: LifePhase[] = [];
  let age = currentAge;

  while (age < PROJECTION_END_AGE) {
    // Finde das Event mit höchster Priorität für dieses Alter
    const activeEvent = sorted.find(
      (e) => age >= e.startAge && age < e.endAge
    );

    if (!activeEvent) {
      age++;
      continue;
    }

    // Finde wie weit diese Phase ohne Unterbrechung geht
    let endAge = Math.min(activeEvent.endAge, PROJECTION_END_AGE);

    // Prüfe ob ein höher-priorisiertes Event dazwischenkommt
    for (const event of sorted) {
      if (event === activeEvent) continue;
      if (event.priority > activeEvent.priority && event.startAge > age && event.startAge < endAge) {
        endAge = event.startAge;
      }
    }

    // Einkommensberechnung
    let income: number;
    if (activeEvent.incomeOverride !== null) {
      income = activeEvent.incomeOverride;
    } else {
      income = baseIncome;
    }

    const employerContributes =
      activeEvent.type === 'employment' || activeEvent.type === 'civil_servant';

    const startAgeInt = Math.floor(age);
    const endAgeInt = Math.ceil(endAge);
    const startYear = currentYear + (startAgeInt - currentAge);
    const endYear = currentYear + (endAgeInt - currentAge);

    phases.push({
      type: activeEvent.type,
      startAge: startAgeInt,
      endAge: endAgeInt,
      startYear,
      endYear,
      annualGrossIncome: income,
      employerContributes,
      isBeamter: activeEvent.isBeamter,
      label: activeEvent.label,
    });

    age = endAge;

    // Sicherheit gegen Endlosschleifen bei Rundung
    if (endAge <= age) age = Math.ceil(age) + 1;
  }

  // Zusammenhängende gleiche Phasen zusammenfassen
  return mergeConsecutivePhases(phases);
}

/**
 * Fasst aufeinanderfolgende identische Phasen zusammen.
 */
function mergeConsecutivePhases(phases: LifePhase[]): LifePhase[] {
  if (phases.length === 0) return [];

  const merged: LifePhase[] = [phases[0]];

  for (let i = 1; i < phases.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = phases[i];

    if (
      prev.type === curr.type &&
      prev.isBeamter === curr.isBeamter &&
      prev.endAge === curr.startAge
    ) {
      // Zusammenfassen
      prev.endAge = curr.endAge;
      prev.endYear = curr.endYear;
    } else {
      merged.push(curr);
    }
  }

  return merged;
}

function mapBerufsstatus(status: string): LifePhaseType {
  switch (status) {
    case 'angestellt':
      return 'employment';
    case 'selbststaendig':
    case 'freiberufler':
      return 'self_employment';
    default:
      return 'employment';
  }
}

function getLabelForStatus(status: string): string {
  switch (status) {
    case 'angestellt':
      return 'Angestellt';
    case 'selbststaendig':
      return 'Selbstständig';
    case 'freiberufler':
      return 'Freiberufler';
    default:
      return 'Beschäftigt';
  }
}

/**
 * Findet die aktive Lebensphase für ein gegebenes Alter.
 */
export function getPhaseAtAge(phases: LifePhase[], age: number): LifePhase | undefined {
  return phases.find((p) => age >= p.startAge && age < p.endAge);
}
