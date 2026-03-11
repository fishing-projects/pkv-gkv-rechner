/**
 * GKV-Beiträge während der Elternzeit
 *
 * - Pflichtversicherte: beitragsfrei (0 EUR)
 * - Freiwillig Versicherte: Mindestbeitrag basierend auf Mindestbemessungsgrundlage
 * - Bei Teilzeit während Elternzeit: Beiträge auf das Teilzeiteinkommen
 */
import { GKV_PARAMS } from '../../config/gkv-params';
import type { YearlyGKV } from '../../types/calculation';

export interface ElternzeitGKVParams {
  /** Ist pflichtversichert (Angestellte) vs. freiwillig versichert */
  isPflichtversichert: boolean;
  /** Monatliches Teilzeiteinkommen während Elternzeit (0 wenn keine Teilzeit) */
  teilzeitEinkommen: number;
  /** Alter */
  age: number;
  /** Kinder unter 25 */
  kinderUnter25: number;
  /** Bundesland */
  bundesland: string;
  /** Zusatzbeitrag */
  zusatzbeitrag?: number;
}

/**
 * Berechnet den monatlichen GKV-Beitrag während der Elternzeit.
 *
 * Pflichtversicherte in Elternzeit zahlen keinen Beitrag.
 * Freiwillig Versicherte zahlen den Mindestbeitrag, es sei denn,
 * sie haben Teilzeiteinkommen, das über der Mindestbemessungsgrundlage liegt.
 */
export function calculateGKVElternzeit(params: ElternzeitGKVParams): YearlyGKV {
  const {
    isPflichtversichert,
    teilzeitEinkommen,
    age,
    kinderUnter25,
    bundesland,
    zusatzbeitrag = GKV_PARAMS.ZUSATZBEITRAG_DURCHSCHNITT,
  } = params;

  // Pflichtversicherte sind beitragsfrei
  if (isPflichtversichert && teilzeitEinkommen === 0) {
    return createZeroGKV();
  }

  // Bemessungsgrundlage bestimmen
  let bemessungsgrundlage: number;

  if (teilzeitEinkommen > 0) {
    // Teilzeiteinkommen: min. Mindestbemessungsgrundlage, max. BBG
    bemessungsgrundlage = Math.min(
      Math.max(teilzeitEinkommen, GKV_PARAMS.MINDEST_BEMESSUNGSGRUNDLAGE),
      GKV_PARAMS.BBG_MONAT
    );
  } else {
    // Freiwillig versichert ohne Einkommen: Mindestbemessungsgrundlage
    bemessungsgrundlage = GKV_PARAMS.MINDEST_BEMESSUNGSGRUNDLAGE;
  }

  // KV-Beitrag (voll vom AN getragen, kein AG-Zuschuss in Elternzeit)
  const kvGesamtSatz = GKV_PARAMS.ALLGEMEINER_SATZ + zusatzbeitrag;

  // Wenn Pflichtversichert mit Teilzeit: AN + AG Anteil normal aufgeteilt
  // Wenn freiwillig: alles AN
  const hasEmployerInTeilzeit = isPflichtversichert && teilzeitEinkommen > 0;

  let kvBeitragAN: number;
  let kvBeitragAG: number;

  if (hasEmployerInTeilzeit) {
    kvBeitragAN = bemessungsgrundlage * (kvGesamtSatz / 2);
    kvBeitragAG = bemessungsgrundlage * (kvGesamtSatz / 2);
  } else {
    kvBeitragAN = bemessungsgrundlage * kvGesamtSatz;
    kvBeitragAG = 0;
  }

  // PV-Beitrag
  let pvSatz = GKV_PARAMS.PV_SATZ;
  if (kinderUnter25 === 0 && age >= 23) {
    pvSatz += GKV_PARAMS.PV_KINDERLOS_ZUSCHLAG;
  } else if (kinderUnter25 >= 2) {
    const rabattKinder = Math.min(kinderUnter25 - 1, GKV_PARAMS.PV_MAX_RABATT_KINDER);
    pvSatz -= rabattKinder * GKV_PARAMS.PV_KIND_RABATT;
  }

  const isSachsen = bundesland.toLowerCase() === 'sachsen';
  let pvBeitragAN: number;
  let pvBeitragAG: number;

  if (hasEmployerInTeilzeit) {
    const pvAgSatz = isSachsen
      ? GKV_PARAMS.PV_AG_ANTEIL_SACHSEN
      : GKV_PARAMS.PV_AG_ANTEIL;
    pvBeitragAN = bemessungsgrundlage * (pvSatz - pvAgSatz);
    pvBeitragAG = bemessungsgrundlage * pvAgSatz;
  } else {
    pvBeitragAN = bemessungsgrundlage * pvSatz;
    pvBeitragAG = 0;
  }

  pvBeitragAN = Math.max(0, pvBeitragAN);

  const gesamtAN = kvBeitragAN + pvBeitragAN;
  const gesamtAG = kvBeitragAG + pvBeitragAG;

  return {
    kvBeitragAN: round2(kvBeitragAN),
    kvBeitragAG: round2(kvBeitragAG),
    pvBeitragAN: round2(pvBeitragAN),
    pvBeitragAG: round2(pvBeitragAG),
    gesamtAN: round2(gesamtAN),
    gesamtAG: round2(gesamtAG),
    gesamt: round2(gesamtAN + gesamtAG),
    familienversichertePersonen: 0,
    familienversicherungErsparnis: 0,
  };
}

function createZeroGKV(): YearlyGKV {
  return {
    kvBeitragAN: 0,
    kvBeitragAG: 0,
    pvBeitragAN: 0,
    pvBeitragAG: 0,
    gesamtAN: 0,
    gesamtAG: 0,
    gesamt: 0,
    familienversichertePersonen: 0,
    familienversicherungErsparnis: 0,
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
