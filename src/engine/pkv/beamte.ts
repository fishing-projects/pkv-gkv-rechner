/**
 * Beamten-spezifische PKV-Berechnung
 *
 * Beamte erhalten Beihilfe vom Dienstherrn, die einen Großteil der
 * Krankheitskosten abdeckt. Sie versichern nur den Restanteil in der PKV.
 */
import { PKV_PARAMS } from '../../config/pkv-params';
import type { LifePhaseType } from '../../types/calculation';

export interface BeamteBeihilfeParams {
  /** Art der aktuellen Phase */
  phaseType: LifePhaseType;
  /** Aktuelles Alter */
  currentAge: number;
  /** Renteneintrittsalter (Pensionierung) */
  renteneintrittsalter: number;
}

/**
 * Ermittelt den aktuellen Beihilfesatz basierend auf Phase und Status.
 *
 * - Aktive Beamte: 50%
 * - Pensionäre: 70%
 * - Ehepartner (nicht erwerbstätig): 70%
 * - Kinder: 80%
 */
export function getBeihilfeSatz(params: BeamteBeihilfeParams): number {
  const { phaseType, currentAge, renteneintrittsalter } = params;

  // Pensionär
  if (
    phaseType === 'retirement' ||
    currentAge >= renteneintrittsalter
  ) {
    return PKV_PARAMS.BEIHILFE.PENSIONAER;
  }

  // Aktiver Beamter
  return PKV_PARAMS.BEIHILFE.AKTIV;
}

/**
 * Beihilfesatz für Ehepartner.
 */
export function getBeihilfeSatzEhepartner(): number {
  return PKV_PARAMS.BEIHILFE.EHEPARTNER;
}

/**
 * Beihilfesatz für Kinder.
 */
export function getBeihilfeSatzKinder(): number {
  return PKV_PARAMS.BEIHILFE.KINDER;
}

/**
 * Berechnet die effektive PKV-Prämie für Beamte nach Beihilfe-Abzug.
 *
 * Beispiel: Prämie 400 EUR, Beihilfe 50% -> Der Beamte zahlt eine
 * Restkostenversicherung, die nur den 50%-Anteil deckt.
 * Die Prämie ist daher deutlich niedriger als die volle PKV-Prämie.
 *
 * @param fullPremium Volle PKV-Prämie ohne Beihilfe
 * @param beihilfeSatz Beihilfesatz (0.5 = 50%)
 * @returns Effektive Prämie nach Beihilfe
 */
export function calculateBeamtePKVPremium(
  fullPremium: number,
  beihilfeSatz: number
): number {
  // Beamte versichern nur den nicht von Beihilfe gedeckten Teil
  return round2(fullPremium * (1 - beihilfeSatz));
}

/**
 * Berechnet die PV-Prämie für Beamte (mit Beihilfe-Deckelung).
 */
export function calculateBeamtePVPremium(
  hasBeihilfe: boolean
): number {
  if (hasBeihilfe) {
    return PKV_PARAMS.PV_BEIHILFE_MAX;
  }
  return PKV_PARAMS.PV_PRIVAT_MAX;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
