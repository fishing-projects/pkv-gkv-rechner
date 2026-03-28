/**
 * GKV-Parameter Stand 2026
 * Quellen: BMG, TK, Finanztip, GKV-Spitzenverband
 */
export const GKV_PARAMS = {
  /** Allgemeiner Beitragssatz */
  ALLGEMEINER_SATZ: 0.146,
  /** Ermäßigter Beitragssatz (ohne Krankengeld) */
  ERMAESSIGTER_SATZ: 0.14,
  /** Durchschnittlicher Zusatzbeitrag (BMG-Referenzwert) */
  ZUSATZBEITRAG_DURCHSCHNITT: 0.025,
  /** Tatsächlicher gewichteter Durchschnitt */
  ZUSATZBEITRAG_REAL: 0.029,

  /** Beitragsbemessungsgrenze monatlich in EUR */
  BBG_MONAT: 5812.5,
  /** Beitragsbemessungsgrenze jährlich in EUR */
  BBG_JAHR: 69750,

  /** Jahresarbeitsentgeltgrenze (allgemein) in EUR */
  JAEG: 77400,
  /** JAEG (besonders, PKV vor 31.12.2002) */
  JAEG_BESONDERS: 69750,

  /** Familienversicherung: Einkommensgrenze monatlich */
  FAMILIENVERSICHERUNG_GRENZE: 535,
  /** Minijob-Grenze */
  MINIJOB_GRENZE: 556,

  /** Bezugsgröße monatlich */
  BEZUGSGROESSE_MONAT: 3745,
  /** Mindestbemessungsgrundlage für freiwillig Versicherte (1/3 Bezugsgröße) */
  MINDEST_BEMESSUNGSGRUNDLAGE: 1323.00,

  /** Pflegeversicherung */
  PV_SATZ: 0.036,
  /** PV Kinderlosenzuschlag (ab 23 Jahre) */
  PV_KINDERLOS_ZUSCHLAG: 0.006,
  /** PV Rabatt pro Kind unter 25 (ab 2. Kind) */
  PV_KIND_RABATT: 0.0025,
  /** PV Arbeitgeberanteil (alle Bundesländer außer Sachsen) */
  PV_AG_ANTEIL: 0.018,
  /** PV Arbeitgeberanteil Sachsen */
  PV_AG_ANTEIL_SACHSEN: 0.013,

  /** Max. Kinder für PV-Rabatt (2. bis 5. Kind = 4 Rabatte) */
  PV_MAX_RABATT_KINDER: 4,

  /** Familienversicherung: Kinder bis Alter (in Ausbildung) */
  FAMILIENVERS_KIND_ALTER_AUSBILDUNG: 25,
  /** Familienversicherung: Kinder bis Alter (nicht in Ausbildung) */
  FAMILIENVERS_KIND_ALTER_STANDARD: 23,

  /** Historische durchschnittliche jährliche Beitragssteigerung */
  HISTORISCHE_STEIGERUNG: 0.039,
} as const;

/** Zusatzbeiträge ausgewählter Krankenkassen 2025 */
export const KRANKENKASSEN_ZUSATZBEITRAEGE: Record<string, number> = {
  'TK': 0.029,
  'AOK Baden-Württemberg': 0.029,
  'AOK Bayern': 0.029,
  'Barmer': 0.029,
  'DAK-Gesundheit': 0.029,
  'HKK': 0.0218,
  'IKK classic': 0.029,
  'KKH': 0.029,
  'Durchschnitt': 0.029,
};
