/**
 * Arbeitgeberzuschuss zur PKV
 *
 * Berechnet den AG-Zuschuss für privat krankenversicherte Arbeitnehmer.
 */
import { PKV_PARAMS } from '../../config/pkv-params';
import type { LifePhaseType } from '../../types/calculation';

export interface EmployerSubsidyParams {
  /** Tatsächliche monatliche PKV-Prämie (KV-Anteil) */
  actualPremiumKV: number;
  /** Tatsächliche monatliche PV-Prämie */
  actualPremiumPV: number;
  /** Art der aktuellen Lebensphase */
  phaseType: LifePhaseType;
  /** Monatliche Rente (für Rentenzuschuss-Berechnung) */
  monatlicheRente?: number;
}

/**
 * Berechnet den monatlichen Arbeitgeberzuschuss zur PKV.
 *
 * - 50% der tatsächlichen KV-Prämie, max. AG_ZUSCHUSS_KV_MAX (471,32 EUR)
 * - 50% der tatsächlichen PV-Prämie, max. AG_ZUSCHUSS_PV_MAX (93,71 EUR)
 * - Kein Zuschuss bei: Elternzeit, Selbstständigkeit, Arbeitslosigkeit
 */
export function calculateEmployerSubsidy(params: EmployerSubsidyParams): {
  zuschussKV: number;
  zusschussPV: number;
  gesamt: number;
} {
  const { actualPremiumKV, actualPremiumPV, phaseType, monatlicheRente = 0 } = params;

  // Rentenzuschuss für PKV-versicherte Rentner
  if (phaseType === 'retirement' && monatlicheRente > 0) {
    const zuschuss = monatlicheRente * 0.085;
    const cap = actualPremiumKV * 0.50;
    const rentenZuschuss = round2(Math.min(zuschuss, cap));
    return { zuschussKV: rentenZuschuss, zusschussPV: 0, gesamt: rentenZuschuss };
  }

  // Kein Zuschuss in bestimmten Phasen
  if (!isEligibleForSubsidy(phaseType)) {
    return { zuschussKV: 0, zusschussPV: 0, gesamt: 0 };
  }

  // KV-Zuschuss: 50% der Prämie, gedeckelt
  const zuschussKV = Math.min(
    actualPremiumKV * 0.5,
    PKV_PARAMS.AG_ZUSCHUSS_KV_MAX
  );

  // PV-Zuschuss: 50% der Prämie, gedeckelt
  const zusschussPV = Math.min(
    actualPremiumPV * 0.5,
    PKV_PARAMS.AG_ZUSCHUSS_PV_MAX
  );

  return {
    zuschussKV: round2(zuschussKV),
    zusschussPV: round2(zusschussPV),
    gesamt: round2(zuschussKV + zusschussPV),
  };
}

/**
 * Prüft, ob in der aktuellen Lebensphase ein AG-Zuschuss gezahlt wird.
 */
function isEligibleForSubsidy(phaseType: LifePhaseType): boolean {
  // Nur Angestellte in aktiver Beschäftigung bekommen den Zuschuss
  const eligiblePhases: LifePhaseType[] = ['employment'];
  return eligiblePhases.includes(phaseType);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
