/**
 * PKV-Parameter Stand 2026
 * Quellen: PKV-Verband, Finanztip, Stiftung Warentest
 */
export const PKV_PARAMS = {
  /** Max. Arbeitgeberzuschuss KV monatlich (BBG 5.812,50 × 8,55%) */
  AG_ZUSCHUSS_KV_MAX: 496.97,
  /** Max. Arbeitgeberzuschuss PV monatlich (BBG 5.812,50 × 1,8%) */
  AG_ZUSCHUSS_PV_MAX: 104.63,

  /** Private Pflegepflichtversicherung (PPV), monatlicher Richtwert */
  PPV_DURCHSCHNITT: 64.50,

  /** Gesetzlicher Zuschlag für Altersrückstellungen (10%) */
  AR_ZUSCHLAG: 0.10,
  /** Altersrückstellungszuschlag gilt von Alter */
  AR_VON_ALTER: 21,
  /** Altersrückstellungszuschlag gilt bis Alter */
  AR_BIS_ALTER: 60,

  /** Basistarif Maximum monatlich */
  BASISTARIF_MAX: 942.64,
  /** Basistarif reduziert (Hilfebedürftigkeit) */
  BASISTARIF_REDUZIERT: 471.32,

  /** Beihilfe-Sätze für Beamte */
  BEIHILFE: {
    AKTIV: 0.50,
    EHEPARTNER: 0.70,
    KINDER: 0.80,
    PENSIONAER: 0.70,
  },

  /** Durchschnittliche jährliche Beitragssteigerung (langfristig) */
  JAEHRLICHE_STEIGERUNG: 0.032,

  /** Durchschnittliche Beitragsrückerstattung: Anteil vom Jahresbeitrag */
  BRE_ANTEIL: 1 / 12, // ca. 1 Monatsbeitrag

  /** Pflegepflichtversicherung (privat) max. monatlich */
  PV_PRIVAT_MAX: 198.46,
  /** PV privat für Beihilfeberechtigte max. */
  PV_BEIHILFE_MAX: 79.38,
  /** Krankentagegeld (KTG) Standard monatlich */
  KTG_MONATLICH: 40,
  /** KTG entfällt ab diesem Alter */
  KTG_BIS_ALTER: 66,
} as const;

/**
 * Beitragsentlastungstarif (BE) – Optionen
 * zahlung: monatlicher Beitrag während Erwerbsphase (bis 66)
 * entlastung: monatliche Entlastung ab Rente (ab 67)
 */
export const BE_OPTIONEN = {
  option1: { zahlung: 127, entlastung: 500 },
  option2: { zahlung: 80, entlastung: 300 },
} as const;

/**
 * PKV-Basisprämien nach Eintrittsalter und Tarifstufe (monatlich, EUR)
 * Werte sind Durchschnittswerte über verschiedene Versicherer
 */
export const PKV_BASIS_PRAEMIEN: Record<string, Record<number, number>> = {
  basis: {
    20: 220, 21: 230, 22: 240, 23: 250, 24: 260,
    25: 270, 26: 280, 27: 290, 28: 300, 29: 310,
    30: 330, 31: 340, 32: 350, 33: 365, 34: 380,
    35: 395, 36: 410, 37: 425, 38: 440, 39: 460,
    40: 480, 41: 500, 42: 520, 43: 540, 44: 560,
    45: 580, 46: 600, 47: 620, 48: 645, 49: 670,
    50: 700, 51: 730, 52: 760, 53: 790, 54: 820,
    55: 850, 56: 880, 57: 910, 58: 940, 59: 970,
    60: 1000,
  },
  komfort: {
    20: 310, 21: 320, 22: 335, 23: 350, 24: 365,
    25: 380, 26: 395, 27: 410, 28: 425, 29: 440,
    30: 460, 31: 475, 32: 490, 33: 510, 34: 530,
    35: 550, 36: 570, 37: 590, 38: 615, 39: 640,
    40: 665, 41: 690, 42: 720, 43: 750, 44: 780,
    45: 810, 46: 840, 47: 870, 48: 900, 49: 935,
    50: 970, 51: 1010, 52: 1050, 53: 1090, 54: 1130,
    55: 1170, 56: 1210, 57: 1260, 58: 1310, 59: 1360,
    60: 1400,
  },
  premium: {
    20: 450, 21: 470, 22: 490, 23: 510, 24: 530,
    25: 550, 26: 570, 27: 595, 28: 620, 29: 645,
    30: 670, 31: 695, 32: 720, 33: 745, 34: 775,
    35: 805, 36: 835, 37: 870, 38: 905, 39: 940,
    40: 975, 41: 1015, 42: 1055, 43: 1095, 44: 1140,
    45: 1185, 46: 1230, 47: 1280, 48: 1330, 49: 1385,
    50: 1440, 51: 1500, 52: 1560, 53: 1620, 54: 1685,
    55: 1750, 56: 1815, 57: 1885, 58: 1960, 59: 2035,
    60: 2100,
  },
};

/**
 * PKV-Kindertarife monatlich (EUR)
 */
export const PKV_KINDERTARIFE: Record<string, number> = {
  basis: 90,
  komfort: 140,
  premium: 200,
};

/**
 * PKV-Kindertarif für Beamtenkinder (nur 20% versichert)
 */
export const PKV_KINDERTARIFE_BEAMTE: Record<string, number> = {
  basis: 35,
  komfort: 55,
  premium: 75,
};

/**
 * Hilfsfunktion: Basisprämie für gegebenes Eintrittsalter und Tarif
 */
export function getPKVBasePremium(
  eintrittsalter: number,
  tarif: 'basis' | 'komfort' | 'premium'
): number {
  const table = PKV_BASIS_PRAEMIEN[tarif];
  if (table[eintrittsalter] !== undefined) return table[eintrittsalter];
  // Interpolation für Alter außerhalb der Tabelle
  const ages = Object.keys(table).map(Number).sort((a, b) => a - b);
  if (eintrittsalter < ages[0]) return table[ages[0]];
  if (eintrittsalter > ages[ages.length - 1]) return table[ages[ages.length - 1]];
  // Lineare Interpolation
  const lower = ages.filter(a => a <= eintrittsalter).pop()!;
  const upper = ages.filter(a => a > eintrittsalter)[0]!;
  const ratio = (eintrittsalter - lower) / (upper - lower);
  return table[lower] + (table[upper] - table[lower]) * ratio;
}
