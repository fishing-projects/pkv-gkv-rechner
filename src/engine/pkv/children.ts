/**
 * PKV-Kindertarife
 *
 * In der PKV muss jedes Kind einen eigenen Tarif haben.
 */
import { PKV_PARAMS, PKV_KINDERTARIFE } from '../../config/pkv-params';
import { GKV_PARAMS } from '../../config/gkv-params';
import type { TariffLevel } from '../../types/personal';
import type { ChildAtYear } from '../../types/calculation';

export interface PKVChildrenParams {
  /** Kinder mit Alter und Status */
  children: ChildAtYear[];
  /** Gewählte Tarifstufe */
  tarif: TariffLevel;
  /** Jährliche Steigerungsrate (für die Kindertarife) */
  jaehrlicheSteigerung?: number;
  /** Jahre seit Eintritt (für Steigerungsberechnung) */
  yearsSinceEntry?: number;
}

export interface PKVChildrenResult {
  /** Gesamte monatliche Kinderbeiträge */
  gesamtMonatlich: number;
  /** Anzahl versicherter Kinder */
  versicherteKinder: number;
  /** Detail pro Kind */
  details: {
    childIndex: number;
    alter: number;
    monatlichePraemie: number;
  }[];
}

/**
 * Berechnet die monatlichen PKV-Kosten für alle Kinder.
 *
 * Kinder sind bis 25 (in Ausbildung) oder 18 (nicht in Ausbildung) mitversichert.
 * Es gibt KEINE kostenlose Familienversicherung in der PKV.
 */
export function calculatePKVChildren(params: PKVChildrenParams): PKVChildrenResult {
  const {
    children,
    tarif,
    jaehrlicheSteigerung = PKV_PARAMS.JAEHRLICHE_STEIGERUNG,
    yearsSinceEntry = 0,
  } = params;

  const details: PKVChildrenResult['details'] = [];
  let gesamtMonatlich = 0;

  for (let i = 0; i < children.length; i++) {
    const child = children[i];

    // Kind hat eigene Versicherung -> nicht in PKV der Eltern
    if (child.eigeneVersicherung) continue;

    // Altersgrenze prüfen
    const altersgrenze = child.inAusbildung
      ? GKV_PARAMS.FAMILIENVERS_KIND_ALTER_AUSBILDUNG
      : 18; // PKV: ohne Ausbildung nur bis 18
    if (child.age >= altersgrenze) continue;

    // Basisprämie
    const basePraemie = PKV_KINDERTARIFE[tarif];

    // Jährliche Steigerung anwenden
    const praemie = basePraemie * Math.pow(1 + jaehrlicheSteigerung, yearsSinceEntry);

    const monatlichePraemie = round2(praemie);
    gesamtMonatlich += monatlichePraemie;

    details.push({
      childIndex: i,
      alter: child.age,
      monatlichePraemie,
    });
  }

  return {
    gesamtMonatlich: round2(gesamtMonatlich),
    versicherteKinder: details.length,
    details,
  };
}

/**
 * Berechnet die jährlichen PKV-Kinderbeiträge.
 */
export function calculatePKVChildrenYearly(params: PKVChildrenParams): number {
  const result = calculatePKVChildren(params);
  return round2(result.gesamtMonatlich * 12);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
