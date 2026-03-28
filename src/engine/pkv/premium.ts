/**
 * PKV-Prämienberechnung
 *
 * Berechnet die monatliche PKV-Prämie basierend auf Eintrittsalter, Tarif,
 * jährlicher Steigerung, gesundheitlicher Risikozuschläge und Altersrückstellungen.
 */
import { PKV_PARAMS, getPKVBasePremium, BE_OPTIONEN } from '../../config/pkv-params';
import type { Gesundheitszustand, BeOption, BreErwartung } from '../../types/personal';

export interface PKVPremiumParams {
  /** Eintrittsalter bei Abschluss der PKV */
  eintrittsalter: number;
  /** Aktuelles Alter */
  currentAge: number;
  /** Tarifstufe (nicht 'individuell' – dafür calculatePKVPremiumIndividuell verwenden) */
  tarif: 'basis' | 'komfort' | 'premium';
  /** Jährliche Beitragssteigerung (default: 3,2%) */
  jaehrlicheSteigerung?: number;
  /** Gesundheitszustand für Risikozuschlag */
  gesundheitszustand: Gesundheitszustand;
  /** Vorerkrankungen vorhanden */
  vorerkrankungen: boolean;
  /** Raucher */
  raucher: boolean;
  /** Beitragsentlastungstarif-Option */
  beOption?: BeOption;
}

/**
 * Berechnet die monatliche PKV-Prämie.
 *
 * Berechnung:
 * 1. Basisprämie aus Tabelle (nach Eintrittsalter und Tarif)
 * 2. Jährliche Steigerung: basis * (1 + steigerung)^Jahre
 * 3. Risikozuschlag basierend auf Gesundheitszustand
 * 4. Altersrückstellung: +10% für Alter 21-60
 */
export function calculatePKVMonthlyPremium(params: PKVPremiumParams): {
  basePraemie: number;
  mitSteigerung: number;
  risikozuschlag: number;
  altersrueckstellung: number;
  gesamtPraemie: number;
  ppv: number;
  ktg: number;
  beZahlung: number;
  beEntlastung: number;
} {
  const {
    eintrittsalter,
    currentAge,
    tarif,
    jaehrlicheSteigerung = PKV_PARAMS.JAEHRLICHE_STEIGERUNG,
    gesundheitszustand,
    vorerkrankungen,
    raucher,
    beOption = 'none',
  } = params;

  // 1. Basisprämie
  const basePraemie = getPKVBasePremium(eintrittsalter, tarif);

  // 2. Jährliche Steigerung (ab 67 Jahren nur noch 1% p.a.)
  const rentenalter = 67;
  const rentnerSteigerung = 0.01; // 1% p.a. im Rentenalter
  const yearsSinceEntry = Math.max(0, currentAge - eintrittsalter);

  let mitSteigerung: number;
  if (currentAge < rentenalter) {
    // Noch nicht im Rentenalter: volle Steigerung
    mitSteigerung = basePraemie * Math.pow(1 + jaehrlicheSteigerung, yearsSinceEntry);
  } else if (eintrittsalter >= rentenalter) {
    // Eintritt bereits im Rentenalter: 1% Steigerung
    mitSteigerung = basePraemie * Math.pow(1 + rentnerSteigerung, yearsSinceEntry);
  } else {
    // Übergang: volle Steigerung bis 67, dann 1% Steigerung
    const yearsUntilRetirement = rentenalter - eintrittsalter;
    const yearsAfterRetirement = currentAge - rentenalter;
    mitSteigerung = basePraemie
      * Math.pow(1 + jaehrlicheSteigerung, yearsUntilRetirement)
      * Math.pow(1 + rentnerSteigerung, yearsAfterRetirement);
  }

  // 3. Risikozuschlag
  const risikoProzent = calculateRiskSurcharge(
    gesundheitszustand,
    vorerkrankungen,
    raucher
  );
  const risikozuschlag = mitSteigerung * risikoProzent;

  // 4. Altersrückstellung (10% Zuschlag für Alter 21-60)
  let altersrueckstellung = 0;
  if (currentAge >= PKV_PARAMS.AR_VON_ALTER && currentAge <= PKV_PARAMS.AR_BIS_ALTER) {
    altersrueckstellung = (mitSteigerung + risikozuschlag) * PKV_PARAMS.AR_ZUSCHLAG;
  }

  // Zwischensumme
  const bruttoGesamt = mitSteigerung + risikozuschlag + altersrueckstellung;

  // 5. Private Pflegepflichtversicherung (PPV) — einkommensunabhängig, fließt NICHT in AR ein
  const ppv = PKV_PARAMS.PPV_DURCHSCHNITT;

  // 6. Krankentagegeld (KTG): bis Alter 66
  const ktg = currentAge <= PKV_PARAMS.KTG_BIS_ALTER ? PKV_PARAMS.KTG_MONATLICH : 0;

  // 7. Beitragsentlastungstarif (BE)
  let beZahlung = 0;
  let beEntlastung = 0;
  if (beOption !== 'none') {
    const beConfig = BE_OPTIONEN[beOption];
    if (currentAge < 67) {
      beZahlung = beConfig.zahlung;
    } else {
      beEntlastung = beConfig.entlastung;
    }
  }

  const gesamtPraemie = Math.max(0, bruttoGesamt + ppv + ktg + beZahlung - beEntlastung);

  return {
    basePraemie: round2(basePraemie),
    mitSteigerung: round2(mitSteigerung),
    risikozuschlag: round2(risikozuschlag),
    altersrueckstellung: round2(altersrueckstellung),
    gesamtPraemie: round2(gesamtPraemie),
    ppv: round2(ppv),
    ktg: round2(ktg),
    beZahlung: round2(beZahlung),
    beEntlastung: round2(beEntlastung),
  };
}

/**
 * Berechnet den prozentualen Risikozuschlag basierend auf Gesundheitsfaktoren.
 *
 * Zuschläge sind kumulativ:
 * - sehr_gut: 0%
 * - gut: 0%
 * - eingeschraenkt: 10-20%
 * - chronisch: 20-40%
 * - Vorerkrankungen: +10-30%
 * - Raucher: +10-20%
 */
export function calculateRiskSurcharge(
  gesundheitszustand: Gesundheitszustand,
  vorerkrankungen: boolean,
  raucher: boolean
): number {
  let zuschlag = 0;

  switch (gesundheitszustand) {
    case 'sehr_gut':
      zuschlag = 0;
      break;
    case 'gut':
      zuschlag = 0;
      break;
    case 'eingeschraenkt':
      zuschlag = 0.15;
      break;
    case 'chronisch':
      zuschlag = 0.30;
      break;
  }

  if (vorerkrankungen) {
    zuschlag += 0.20;
  }

  if (raucher) {
    zuschlag += 0.15;
  }

  return zuschlag;
}

/**
 * Schätzt die PKV-Beitragsrückerstattung (BRE).
 * Basiert auf Erwartung für gesunde/leistungsfreie Jahre (10-100%).
 *
 * @param monthlyPremium Monatliche PKV-Prämie
 * @param breErwartung Erwartung für BRE in Prozent (10-100)
 * @param yearsSinceStart Jahre seit Projektionsstart (für Zyklus)
 * @returns Jährliche BRE (0 oder ~1 Monatsbeitrag)
 */
export function calculateBRE(
  monthlyPremium: number,
  breErwartung: BreErwartung,
  yearsSinceStart: number
): number {
  const yearInCycle = yearsSinceStart % 10;

  // BRE-Erwartung in Prozent: wie viele Jahre von 10 bekommen BRE
  const yearsWithBRE = Math.floor((breErwartung / 100) * 10);
  const shouldGetBRE = yearInCycle < yearsWithBRE;

  if (!shouldGetBRE) return 0;

  // Volle BRE: ca. 1 Monatsbeitrag pro Jahr
  return round2(monthlyPremium * PKV_PARAMS.BRE_ANTEIL * 12);
}

/**
 * Berechnet die monatliche PKV-Prämie für einen individuell eingegebenen Tarif.
 *
 * Altersabhängige Regelungen:
 * - gesetzlicherZuschlag (Altersrückstellung) entfällt ab AR_BIS_ALTER (60)
 * - krankenTagegeld entfällt ab KTG_BIS_ALTER (66)
 * - beitragsentlastungstarif wird bis 67 gezahlt, danach als Entlastung gutgeschrieben
 * - grundbetrag wächst jährlich mit jaehrlicheSteigerung
 */
export interface IndividuellPremiumParams {
  currentAge: number;
  grundbetrag: number;
  pflegepflichtversicherung: number;
  krankenTagegeld: number;
  kurTagegeld: number;
  gesetzlicherZuschlag: number;
  beitragsentlastungstarif: number;
  jaehrlicheSteigerung: number;
  yearsSinceEntry: number;
}

export function calculatePKVPremiumIndividuell(params: IndividuellPremiumParams): {
  basePraemie: number;
  mitSteigerung: number;
  risikozuschlag: number;
  altersrueckstellung: number;
  gesamtPraemie: number;
  ktg: number;
  beZahlung: number;
  beEntlastung: number;
} {
  const {
    currentAge,
    grundbetrag,
    pflegepflichtversicherung,
    krankenTagegeld,
    kurTagegeld,
    gesetzlicherZuschlag,
    beitragsentlastungstarif,
    jaehrlicheSteigerung,
    yearsSinceEntry,
  } = params;

  // Grundbetrag wächst mit jaehrlicheSteigerung (ab Renteneintritt 1% p.a.)
  const rentenalter = 67;
  const rentnerSteigerung = 0.01;
  let mitSteigerung: number;
  if (currentAge < rentenalter) {
    mitSteigerung = grundbetrag * Math.pow(1 + jaehrlicheSteigerung, yearsSinceEntry);
  } else {
    const yearsUntilRetirement = Math.max(0, rentenalter - (currentAge - yearsSinceEntry));
    const yearsAfterRetirement = yearsSinceEntry - yearsUntilRetirement;
    mitSteigerung = grundbetrag
      * Math.pow(1 + jaehrlicheSteigerung, yearsUntilRetirement)
      * Math.pow(1 + rentnerSteigerung, Math.max(0, yearsAfterRetirement));
  }

  // Altersrückstellung (gesetzlicherZuschlag) entfällt ab Alter 60
  const altersrueckstellung =
    currentAge >= PKV_PARAMS.AR_VON_ALTER && currentAge <= PKV_PARAMS.AR_BIS_ALTER
      ? gesetzlicherZuschlag
      : 0;

  // Krankentagegeld entfällt ab 67
  const ktg = currentAge <= PKV_PARAMS.KTG_BIS_ALTER ? krankenTagegeld : 0;

  // Beitragsentlastungstarif: bis 67 Zahlung, ab 67 Entlastung
  const beZahlung = currentAge < 67 ? beitragsentlastungstarif : 0;
  const beEntlastung = currentAge >= 67 ? beitragsentlastungstarif : 0;

  const gesamtPraemie = Math.max(
    0,
    mitSteigerung + pflegepflichtversicherung + altersrueckstellung + ktg + kurTagegeld + beZahlung - beEntlastung,
  );

  return {
    basePraemie: round2(grundbetrag),
    mitSteigerung: round2(mitSteigerung),
    risikozuschlag: 0,
    altersrueckstellung: round2(altersrueckstellung),
    gesamtPraemie: round2(gesamtPraemie),
    ktg: round2(ktg),
    beZahlung: round2(beZahlung),
    beEntlastung: round2(beEntlastung),
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
