/**
 * Familienversicherung in der GKV
 *
 * Prüft, welche Familienmitglieder beitragsfrei mitversichert werden können.
 */
import { GKV_PARAMS } from '../../config/gkv-params';
import type { ChildAtYear } from '../../types/calculation';

export interface FamilyInsuranceInput {
  /** Hat der Hauptversicherte einen Partner */
  hasPartner: boolean;
  /** Monatseinkommen des Partners */
  partnerMonthlyIncome: number;
  /** Partner ist selbstständig */
  partnerSelfEmployed: boolean;
  /** Partner ist gesetzlich versichert */
  partnerIsGKV: boolean;
  /** Hauptversicherter ist in der PKV */
  mainPersonIsPKV: boolean;
  /** Bruttomonatseinkommen des Hauptversicherten (nur relevant bei PKV) */
  mainPersonMonthlyIncome: number;
  /** Kinder mit Alter und Ausbildungsstatus */
  children: ChildAtYear[];
}

export interface FamilyInsuranceResult {
  /** Anzahl der familienversicherten Personen */
  familienversichertePersonen: number;
  /** Partner ist familienversichert */
  partnerFamilienversichert: boolean;
  /** Welche Kinder-Indizes familienversichert sind */
  familienversicherteKinder: number[];
  /** Geschätzte monatliche Ersparnis durch Familienversicherung */
  monatlicheErsparnis: number;
}

/**
 * Prüft die Berechtigung zur Familienversicherung in der GKV.
 *
 * Partner: Einkommen < 535 EUR/Monat, nicht selbstständig.
 * Kinder: Bis 25 (in Ausbildung) oder 23 (ohne), kein eigenes Einkommen über Grenze.
 *
 * Sonderregel: Wenn der Hauptversicherte PKV-versichert ist und mehr verdient als der
 * GKV-versicherte Partner, können die Kinder NICHT familienversichert werden.
 */
export function checkFamilienversicherung(
  input: FamilyInsuranceInput
): FamilyInsuranceResult {
  let familienversichertePersonen = 0;
  let partnerFamilienversichert = false;
  const familienversicherteKinder: number[] = [];
  let monatlicheErsparnis = 0;

  // Geschätzte Kosten pro Person für Ersparnisberechnung
  const geschaetzterBeitragPartner = 250; // Durchschnittlicher GKV-Mindestbeitrag
  const geschaetzterBeitragKind = 0; // Kinder wären ohnehin beitragsfrei in GKV

  // --- Partner prüfen ---
  if (input.hasPartner) {
    const partnerEligible =
      !input.partnerSelfEmployed &&
      input.partnerMonthlyIncome < GKV_PARAMS.FAMILIENVERSICHERUNG_GRENZE;

    if (partnerEligible) {
      partnerFamilienversichert = true;
      familienversichertePersonen++;
      monatlicheErsparnis += geschaetzterBeitragPartner;
    }
  }

  // --- Kinder prüfen ---
  // Sonderregel: PKV-Hauptversicherter verdient mehr als GKV-Partner
  // -> Kinder NICHT familienversicherbar
  const kinderAusgeschlossen =
    input.mainPersonIsPKV &&
    input.hasPartner &&
    input.partnerIsGKV &&
    input.mainPersonMonthlyIncome > input.partnerMonthlyIncome;

  if (!kinderAusgeschlossen) {
    input.children.forEach((child, index) => {
      if (child.eigeneVersicherung) return;

      const altersgrenze = child.inAusbildung
        ? GKV_PARAMS.FAMILIENVERS_KIND_ALTER_AUSBILDUNG
        : GKV_PARAMS.FAMILIENVERS_KIND_ALTER_STANDARD;

      if (child.age < altersgrenze) {
        familienversicherteKinder.push(index);
        familienversichertePersonen++;
        // Kinder in GKV sind kostenlos mitversichert, d.h. die Ersparnis
        // ist die Differenz zu dem, was eine eigene Versicherung kosten würde
        monatlicheErsparnis += geschaetzterBeitragKind;
      }
    });
  }

  return {
    familienversichertePersonen,
    partnerFamilienversichert,
    familienversicherteKinder,
    monatlicheErsparnis,
  };
}

/**
 * Ermittelt, ob ein Kind in einem bestimmten Alter noch familienversichert sein kann.
 */
export function isChildFamilyInsurable(
  childAge: number,
  inAusbildung: boolean
): boolean {
  const altersgrenze = inAusbildung
    ? GKV_PARAMS.FAMILIENVERS_KIND_ALTER_AUSBILDUNG
    : GKV_PARAMS.FAMILIENVERS_KIND_ALTER_STANDARD;
  return childAge < altersgrenze;
}
