/**
 * GKV-Beitragsberechnung: KV + PV
 *
 * Berechnet den monatlichen GKV-Beitrag aufgeteilt in AN- und AG-Anteile
 * für Krankenversicherung und Pflegeversicherung.
 */
import { GKV_PARAMS } from '../../config/gkv-params';
import type { YearlyGKV } from '../../types/calculation';

export interface GKVMonthlyParams {
  /** Monatliches Bruttoeinkommen */
  monthlyGrossIncome: number;
  /** Alter der versicherten Person */
  age: number;
  /** Anzahl Kinder unter 25 */
  kinderUnter25: number;
  /** Bundesland (für Sachsen-Sonderregel PV) */
  bundesland: string;
  /** Arbeitgeber zahlt AG-Anteil (false bei Selbstständigen) */
  employerContributes: boolean;
  /** Ist die Person freiwillig versichert (Selbstständige) */
  isFreiwillig?: boolean;
  /** Zusatzbeitragssatz (default: Durchschnitt); wächst mit gkvSteigerung */
  zusatzbeitrag?: number;
  /** Anzahl familienversicherter Personen (für Ersparnis-Berechnung) */
  familienversichertePersonen?: number;
  /** Geschätzte Ersparnis durch Familienversicherung (monatlich) */
  familienversicherungErsparnis?: number;
  /** Ist Rentner (KVdR-Sonderberechnung) */
  isRentner?: boolean;
  /** Jahre seit Renteneintritt (für KVdR-Steigerung) */
  jahreSeitRente?: number;
  /** KVdR-Voraussetzung (9/10-Regel) erfüllt; wenn false → freiwillig versichert */
  erfuelltKVdR?: boolean;
  /** Sonstige monatliche Einkünfte im Rentenalter (Miete, Kapital) */
  sonstigeEinkuenfteRente?: number;
  /** Dynamische BBG: wächst jährlich mit Gehaltsentwicklung (default: GKV_PARAMS.BBG_MONAT) */
  dynamischeBBG?: number;
}

/**
 * Berechnet den monatlichen GKV-Beitrag (KV + PV).
 *
 * Aufteilung:
 * - KV: allgemeiner Satz (14,6%) + Zusatzbeitrag, jeweils 50% AN/AG
 * - PV: Basisbeitrag 3,6%, Kinderlosenzuschlag +0,6% (ab 23, ohne Kinder),
 *   Rabatt -0,25% pro Kind unter 25 (2. bis 5. Kind)
 * - Sachsen: AG-Anteil PV nur 1,3% statt 1,8%
 * - Selbstständige zahlen den vollen Beitrag selbst
 */
export function calculateGKVMonthly(params: GKVMonthlyParams): YearlyGKV {
  const {
    monthlyGrossIncome,
    age,
    kinderUnter25,
    bundesland,
    employerContributes,
    isFreiwillig = false,
    zusatzbeitrag = GKV_PARAMS.ZUSATZBEITRAG_DURCHSCHNITT,
    familienversichertePersonen = 0,
    familienversicherungErsparnis = 0,
    isRentner = false,
    jahreSeitRente = 0,
    erfuelltKVdR = true,
    sonstigeEinkuenfteRente = 0,
    dynamischeBBG = GKV_PARAMS.BBG_MONAT,
  } = params;

  // KVdR-Sonderberechnung für Rentner (nur wenn 9/10-Regel erfüllt)
  if (isRentner && erfuelltKVdR) {
    return calculateKVdR(params, jahreSeitRente);
  }

  // Für freiwillig versicherte Rentner: Rente + sonstige Einkünfte als Bemessungsgrundlage
  const effectiveIncome = isRentner && !erfuelltKVdR
    ? monthlyGrossIncome + sonstigeEinkuenfteRente
    : monthlyGrossIncome;

  const effectiveIsFreiwillig = isFreiwillig || (isRentner && !erfuelltKVdR);

  // Beitragsbemessungsgrenze anwenden (dynamisch, wächst mit Gehaltsentwicklung)
  const beitragspflichtigesEinkommen = Math.min(
    effectiveIncome,
    dynamischeBBG
  );

  // Mindestbemessungsgrundlage für freiwillig Versicherte
  const bemessungsgrundlage = effectiveIsFreiwillig
    ? Math.max(beitragspflichtigesEinkommen, GKV_PARAMS.MINDEST_BEMESSUNGSGRUNDLAGE)
    : beitragspflichtigesEinkommen;

  // --- KV-Beitrag ---
  const kvGesamtSatz = GKV_PARAMS.ALLGEMEINER_SATZ + zusatzbeitrag;
  const kvHalfSatz = kvGesamtSatz / 2;

  let kvBeitragAN: number;
  let kvBeitragAG: number;

  // Freiwillig versicherte Rentner ohne KVdR zahlen den vollen Beitrag selbst
  const effectiveEmployerContributes = employerContributes && !(isRentner && !erfuelltKVdR);

  if (effectiveEmployerContributes) {
    kvBeitragAN = bemessungsgrundlage * kvHalfSatz;
    kvBeitragAG = bemessungsgrundlage * kvHalfSatz;
  } else {
    // Selbstständige / freiwillig Versicherte zahlen alles selbst
    kvBeitragAN = bemessungsgrundlage * kvGesamtSatz;
    kvBeitragAG = 0;
  }

  // --- PV-Beitrag ---
  const pvSatz = calculatePVRate(age, kinderUnter25);
  const isSachsen = bundesland.toLowerCase() === 'sachsen';

  let pvBeitragAN: number;
  let pvBeitragAG: number;

  if (effectiveEmployerContributes) {
    const pvAgSatz = isSachsen
      ? GKV_PARAMS.PV_AG_ANTEIL_SACHSEN
      : GKV_PARAMS.PV_AG_ANTEIL;
    const pvAnSatz = pvSatz - pvAgSatz;

    pvBeitragAN = bemessungsgrundlage * pvAnSatz;
    pvBeitragAG = bemessungsgrundlage * pvAgSatz;
  } else {
    pvBeitragAN = bemessungsgrundlage * pvSatz;
    pvBeitragAG = 0;
  }

  // Sicherstellen, dass keine negativen Werte entstehen
  pvBeitragAN = Math.max(0, pvBeitragAN);
  pvBeitragAG = Math.max(0, pvBeitragAG);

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
    familienversichertePersonen,
    familienversicherungErsparnis: round2(familienversicherungErsparnis),
  };
}

/**
 * Berechnet den individuellen PV-Gesamtsatz basierend auf Alter und Kinderzahl.
 *
 * - Basis: 3,6%
 * - Kinderlosenzuschlag: +0,6% ab Alter 23, wenn keine Kinder
 * - Rabatt: -0,25% pro Kind unter 25 (ab dem 2. Kind, max. 4 Rabatte)
 */
export function calculatePVRate(age: number, kinderUnter25: number): number {
  let pvSatz = GKV_PARAMS.PV_SATZ;

  if (kinderUnter25 === 0 && age >= 23) {
    // Kinderlosenzuschlag
    pvSatz += GKV_PARAMS.PV_KINDERLOS_ZUSCHLAG;
  } else if (kinderUnter25 >= 2) {
    // Rabatt für Kinder 2 bis 5 (max. 4 Rabatte)
    const rabattKinder = Math.min(
      kinderUnter25 - 1,
      GKV_PARAMS.PV_MAX_RABATT_KINDER
    );
    pvSatz -= rabattKinder * GKV_PARAMS.PV_KIND_RABATT;
  }

  return pvSatz;
}

/**
 * Berechnet den GKV-Jahresbeitrag (12x Monatsbeitrag).
 */
export function calculateGKVYearly(params: GKVMonthlyParams): YearlyGKV {
  const monthly = calculateGKVMonthly(params);
  return {
    kvBeitragAN: round2(monthly.kvBeitragAN * 12),
    kvBeitragAG: round2(monthly.kvBeitragAG * 12),
    pvBeitragAN: round2(monthly.pvBeitragAN * 12),
    pvBeitragAG: round2(monthly.pvBeitragAG * 12),
    gesamtAN: round2(monthly.gesamtAN * 12),
    gesamtAG: round2(monthly.gesamtAG * 12),
    gesamt: round2(monthly.gesamt * 12),
    familienversichertePersonen: monthly.familienversichertePersonen,
    familienversicherungErsparnis: round2(monthly.familienversicherungErsparnis * 12),
  };
}

/**
 * Berechnet den GKV-Beitrag für Rentner (KVdR).
 * Gesamtsatz (KV + PV): 12,5% × (1,01 ^ Jahre seit Rente) auf die monatliche Rente.
 * Beamte werden NICHT über KVdR versichert und sind hier ausgeschlossen.
 */
function calculateKVdR(params: GKVMonthlyParams, jahreSeitRente: number): YearlyGKV {
  const {
    monthlyGrossIncome, // = monatliche Rente
    familienversichertePersonen = 0,
    familienversicherungErsparnis = 0,
    dynamischeBBG = GKV_PARAMS.BBG_MONAT,
  } = params;

  // BBG-Kappung explizit einhalten (Rente kann im Extremfall die BBG überschreiten)
  const bemessungsgrundlage = Math.min(monthlyGrossIncome, dynamischeBBG);

  // KVdR-Gesamtsatz: 12,5% (inkl. KV + PV) mit jährlicher Steigerung von 1%
  const kvdRGesamtSatz = 0.125 * Math.pow(1.01, jahreSeitRente);
  const gesamtAN = bemessungsgrundlage * kvdRGesamtSatz;

  // Aufteilung in KV/PV ist bei KVdR nicht explizit, wir zeigen es als Gesamtbeitrag
  // Für die Anzeige setzen wir alles auf KV, PV = 0 (da im Gesamtsatz enthalten)
  const kvBeitragAN = gesamtAN;
  const pvBeitragAN = 0;

  return {
    kvBeitragAN: round2(kvBeitragAN),
    kvBeitragAG: 0,
    pvBeitragAN: round2(pvBeitragAN),
    pvBeitragAG: 0,
    gesamtAN: round2(gesamtAN),
    gesamtAG: 0,
    gesamt: round2(gesamtAN),
    familienversichertePersonen,
    familienversicherungErsparnis: round2(familienversicherungErsparnis),
    kvdRSatz: round2(kvdRGesamtSatz * 100) / 100,
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
