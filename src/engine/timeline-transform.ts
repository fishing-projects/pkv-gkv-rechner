/**
 * Transform-Layer: Wandelt Timeline-Events in bestehende Store-Felder um.
 * Die Engine bleibt unverändert — dieser Layer mappt nur.
 */

import { CURRENT_YEAR } from '../config/constants';
import type {
  TimelineEvent,
  SabbaticalDetails,
  KindDetails,
  TeilzeitDetails,
} from '../types/timeline-types';
import type { GeplanteTeilzeit, GeplantesKind } from '../types/personal';

interface TimelineTransformResult {
  // Sabbatical
  sabbaticalGeplant: boolean;
  sabbaticalJahr: number | null;
  sabbaticalDauerMonate: number;
  // Gründung / Selbstständigkeit
  selbststaendigkeitGeplant: boolean;
  selbststaendigkeitJahr: number | null;
  // Teilzeit
  geplanteTeilzeiten: GeplanteTeilzeit[];
  // Kinder
  weitereKinderGeplant: boolean;
  geplanteKinder: GeplantesKind[];
  // Heirat
  heiratGeplant: boolean;
  heiratJahr: number | null;
}

interface PartnerTimelineTransformResult {
  partnerSabbaticalGeplant: boolean;
  partnerSabbaticalJahr: number | null;
  partnerSabbaticalDauerMonate: number;
  partnerGeplanteTeilzeiten: GeplanteTeilzeit[];
}

function ageToYear(age: number, currentAge: number): number {
  return CURRENT_YEAR + (age - currentAge);
}

export function transformTimelineToFormData(
  events: TimelineEvent[],
  currentAge: number,
): TimelineTransformResult {
  const result: TimelineTransformResult = {
    sabbaticalGeplant: false,
    sabbaticalJahr: null,
    sabbaticalDauerMonate: 6,
    selbststaendigkeitGeplant: false,
    selbststaendigkeitJahr: null,
    geplanteTeilzeiten: [],
    weitereKinderGeplant: false,
    geplanteKinder: [],
    heiratGeplant: false,
    heiratJahr: null,
  };

  for (const event of events) {
    const year = ageToYear(event.age, currentAge);

    switch (event.type) {
      case 'sabbatical': {
        result.sabbaticalGeplant = true;
        result.sabbaticalJahr = year;
        const details = event.details as SabbaticalDetails | undefined;
        result.sabbaticalDauerMonate = details?.dauerMonate ?? 6;
        break;
      }

      case 'gruendung': {
        result.selbststaendigkeitGeplant = true;
        result.selbststaendigkeitJahr = year;
        break;
      }

      case 'teilzeit': {
        const details = event.details as TeilzeitDetails | undefined;
        const bisAlter = details?.bisAlter ?? event.age + 2;
        result.geplanteTeilzeiten.push({
          vonJahr: year,
          bisJahr: ageToYear(bisAlter, currentAge),
          bruttoJahresgehalt: details?.bruttoJahresgehalt ?? 30000,
        });
        break;
      }

      case 'kind': {
        result.weitereKinderGeplant = true;
        const details = event.details as KindDetails | undefined;
        result.geplanteKinder.push({
          geplantesJahr: year,
          elternzeitMonate: details?.elternzeitMonate ?? 12,
          elternzeitPartnerMonate: details?.elternzeitPartnerMonate ?? 2,
          teilzeitWaehrendElternzeit: details?.teilzeitWaehrendElternzeit ?? false,
          teilzeitProzent: details?.teilzeitProzent ?? 50,
        });
        break;
      }

      case 'heirat': {
        result.heiratGeplant = true;
        result.heiratJahr = year;
        break;
      }

      case 'immobilie': {
        // Immobilie ist rein informativ — keine Store-Felder
        break;
      }
    }
  }

  return result;
}

/**
 * Partner-Variante: Wandelt Timeline-Events in Partner-Store-Felder um.
 * Selbstständigkeit wird für den Partner ignoriert (nicht im Store).
 */
export function transformTimelineToPartnerFormData(
  events: TimelineEvent[],
  partnerAge: number,
): PartnerTimelineTransformResult {
  const result: PartnerTimelineTransformResult = {
    partnerSabbaticalGeplant: false,
    partnerSabbaticalJahr: null,
    partnerSabbaticalDauerMonate: 6,
    partnerGeplanteTeilzeiten: [],
  };

  for (const event of events) {
    const year = ageToYear(event.age, partnerAge);

    switch (event.type) {
      case 'sabbatical': {
        result.partnerSabbaticalGeplant = true;
        result.partnerSabbaticalJahr = year;
        const details = event.details as SabbaticalDetails | undefined;
        result.partnerSabbaticalDauerMonate = details?.dauerMonate ?? 6;
        break;
      }

      case 'teilzeit': {
        const details = event.details as TeilzeitDetails | undefined;
        const bisAlter = details?.bisAlter ?? event.age + 2;
        result.partnerGeplanteTeilzeiten.push({
          vonJahr: year,
          bisJahr: ageToYear(bisAlter, partnerAge),
          bruttoJahresgehalt: details?.bruttoJahresgehalt ?? 30000,
        });
        break;
      }
    }
  }

  return result;
}

/**
 * Reverse-Transform: Liest bestehende Store-Daten und erzeugt Timeline-Events.
 * Wird bei Zurück-Navigation verwendet, damit die Lebensleiste korrekt initialisiert ist.
 */
export function reverseTransformToTimeline(
  storeData: {
    sabbaticalGeplant: boolean;
    sabbaticalJahr: number | null;
    sabbaticalDauerMonate: number;
    selbststaendigkeitGeplant: boolean;
    selbststaendigkeitJahr: number | null;
    geplanteTeilzeiten: GeplanteTeilzeit[];
    weitereKinderGeplant: boolean;
    geplanteKinder: GeplantesKind[];
    heiratGeplant: boolean;
    heiratJahr: number | null;
  },
  currentAge: number,
): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  let uidCounter = 0;
  const nextUid = () => `restored-${uidCounter++}`;

  function yearToAge(year: number): number {
    return currentAge + (year - CURRENT_YEAR);
  }

  if (storeData.sabbaticalGeplant && storeData.sabbaticalJahr) {
    events.push({
      uid: nextUid(),
      type: 'sabbatical',
      age: yearToAge(storeData.sabbaticalJahr),
      details: { dauerMonate: storeData.sabbaticalDauerMonate } as SabbaticalDetails,
    });
  }

  if (storeData.selbststaendigkeitGeplant && storeData.selbststaendigkeitJahr) {
    events.push({
      uid: nextUid(),
      type: 'gruendung',
      age: yearToAge(storeData.selbststaendigkeitJahr),
    });
  }

  for (const tz of storeData.geplanteTeilzeiten) {
    events.push({
      uid: nextUid(),
      type: 'teilzeit',
      age: yearToAge(tz.vonJahr),
      details: {
        bisAlter: yearToAge(tz.bisJahr),
        bruttoJahresgehalt: tz.bruttoJahresgehalt,
      } as TeilzeitDetails,
    });
  }

  if (storeData.weitereKinderGeplant) {
    for (const kind of storeData.geplanteKinder) {
      events.push({
        uid: nextUid(),
        type: 'kind',
        age: yearToAge(kind.geplantesJahr),
        details: {
          elternzeitMonate: kind.elternzeitMonate,
          elternzeitPartnerMonate: kind.elternzeitPartnerMonate,
          teilzeitWaehrendElternzeit: kind.teilzeitWaehrendElternzeit,
          teilzeitProzent: kind.teilzeitProzent,
        } as KindDetails,
      });
    }
  }

  if (storeData.heiratGeplant && storeData.heiratJahr) {
    events.push({
      uid: nextUid(),
      type: 'heirat',
      age: yearToAge(storeData.heiratJahr),
    });
  }

  return events.sort((a, b) => a.age - b.age);
}

/**
 * Reverse-Transform für Partner: Liest Partner-Store-Daten und erzeugt Timeline-Events.
 */
export function reverseTransformPartnerToTimeline(
  storeData: {
    partnerSabbaticalGeplant: boolean;
    partnerSabbaticalJahr: number | null;
    partnerSabbaticalDauerMonate: number;
    partnerGeplanteTeilzeiten: GeplanteTeilzeit[];
  },
  partnerAge: number,
): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  let uidCounter = 0;
  const nextUid = () => `restored-partner-${uidCounter++}`;

  function yearToAge(year: number): number {
    return partnerAge + (year - CURRENT_YEAR);
  }

  if (storeData.partnerSabbaticalGeplant && storeData.partnerSabbaticalJahr) {
    events.push({
      uid: nextUid(),
      type: 'sabbatical',
      age: yearToAge(storeData.partnerSabbaticalJahr),
      details: { dauerMonate: storeData.partnerSabbaticalDauerMonate } as SabbaticalDetails,
    });
  }

  for (const tz of storeData.partnerGeplanteTeilzeiten) {
    events.push({
      uid: nextUid(),
      type: 'teilzeit',
      age: yearToAge(tz.vonJahr),
      details: {
        bisAlter: yearToAge(tz.bisJahr),
        bruttoJahresgehalt: tz.bruttoJahresgehalt,
      } as TeilzeitDetails,
    });
  }

  return events.sort((a, b) => a.age - b.age);
}
