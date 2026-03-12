import type { EduFactor } from '../types/edu';

interface EduFactorParams {
  // Kinder
  geplanteKinderAnzahl: number;
  bestehendeKinder: number;
  partnerVersicherung: string;

  // Sabbatical/Elternzeit
  sabbaticalGeplant: boolean;
  sabbaticalDauerMonate: number;
  elternzeitMonate: number;
  aktuellerPKVBeitrag: number; // berechneter PKV-Beitrag aus result

  // Rente
  erfuelltKVdR: boolean;
  kapitalertraegeJahr: number;  // Mieteinnahmen + Dividenden etc.

  // Vorerkrankungen
  vorerkrankungenKategorien: string[];
  risikozuschlagProzent: number; // aus Berechnung

  // Allgemein
  alter: number;
  rechnerModus: 'einzel' | 'paar';
}

/**
 * Berechnet die Top-Edu-Faktoren mit dem größten finanziellen Hebel.
 * Gibt max. 3 Faktoren zurück, sortiert nach absolutem Jahresbetrag.
 */
export function getTopEduFactors(params: EduFactorParams): EduFactor[] {
  const factors: EduFactor[] = [];

  // ── Faktor: Familienversicherung ─────────────────────────────────────────
  const gesamtKinder = params.geplanteKinderAnzahl + params.bestehendeKinder;
  if (gesamtKinder > 0) {
    const kindKostenMonat = gesamtKinder * 200; // Median PKV-Kindertarif
    const jahresersparnis = kindKostenMonat * 12;
    factors.push({
      title: `Familienversicherung spart ~${jahresersparnis.toLocaleString('de-DE')} €/Jahr`,
      explanation: `${gesamtKinder} ${gesamtKinder === 1 ? 'Kind ist' : 'Kinder sind'} in der GKV kostenlos mitversichert — in der PKV je ~200 €/Monat.`,
      annualImpactEur: jahresersparnis,
      stepId: 'familyPlanning',
    });
  }

  // ── Faktor: Sabbatical-Risiko ─────────────────────────────────────────────
  if (params.sabbaticalGeplant && params.sabbaticalDauerMonate > 0) {
    const mehrkosten = (params.aktuellerPKVBeitrag / 2) * params.sabbaticalDauerMonate;
    // Halber Beitrag = Arbeitgeberzuschuss der wegfällt
    factors.push({
      title: `Sabbatical: PKV kostet ~${mehrkosten.toLocaleString('de-DE')} € extra`,
      explanation: `${params.sabbaticalDauerMonate} Monate ohne Arbeitgeberzuschuss (~${Math.round(params.aktuellerPKVBeitrag / 2)} €/Monat mehr).`,
      annualImpactEur: mehrkosten,
      stepId: 'career',
    });
  }

  // ── Faktor: KVdR-Rentenfalle ──────────────────────────────────────────────
  if (!params.erfuelltKVdR && params.kapitalertraegeJahr > 0) {
    const zusatzBeitrag = Math.round(params.kapitalertraegeJahr * 0.175);
    factors.push({
      title: `Freiwillige GKV im Rentenalter: ~${zusatzBeitrag.toLocaleString('de-DE')} €/Jahr auf alle Einkünfte`,
      explanation: `Ohne KVdR-Zugang werden GKV-Beiträge auf alle Einkunftsarten berechnet — Rente, Mieteinnahmen und Kapitalerträge.`,
      annualImpactEur: zusatzBeitrag,
      stepId: 'career',
    });
  }

  // ── Faktor: Risikozuschlag ────────────────────────────────────────────────
  if (params.risikozuschlagProzent > 0) {
    const zuschlagJahr = Math.round(params.aktuellerPKVBeitrag * (params.risikozuschlagProzent / 100) * 12);
    factors.push({
      title: `Risikozuschlag: ~${zuschlagJahr.toLocaleString('de-DE')} €/Jahr Aufpreis`,
      explanation: `Deine Vorerkrankungen führen zu einem ${params.risikozuschlagProzent}%-Aufschlag auf den PKV-Basisbeitrag — dauerhaft.`,
      annualImpactEur: zuschlagJahr,
      stepId: 'health',
    });
  }

  // ── Faktor: Elternzeit ────────────────────────────────────────────────────
  if (params.elternzeitMonate > 0) {
    const elternzeitKosten = Math.round((params.aktuellerPKVBeitrag / 2) * params.elternzeitMonate);
    factors.push({
      title: `Elternzeit: PKV kostet ~${elternzeitKosten.toLocaleString('de-DE')} € extra`,
      explanation: `${params.elternzeitMonate} Monate Elternzeit ohne Arbeitgeberzuschuss — in der GKV beitragsfrei.`,
      annualImpactEur: elternzeitKosten,
      stepId: 'familyPlanning',
    });
  }

  // Sortierung: größter absoluter Hebel zuerst
  factors.sort((a, b) => Math.abs(b.annualImpactEur) - Math.abs(a.annualImpactEur));

  return factors.slice(0, 3);
}
