/**
 * Empfehlungs-Scoring: GKV vs. PKV
 *
 * Bewertet die Ergebnisse der Projektion und erzeugt eine gewichtete Empfehlung
 * mit Score, Gründen, Warnungen und Insights.
 */
import type {
  ProjectionResult,
  ScenarioType,
  RecommendationResult,
  Recommendation,
  InsightItem,
} from '../../types/calculation';
import type { AllFormData } from '../../types/personal';

/** Gewichtungsfaktoren für die Empfehlung */
const WEIGHTS = {
  totalCost: 0.35,
  retirementCost: 0.20,
  familyCost: 0.15,
  flexibility: 0.10,
  coverage: 0.10,
  risk: 0.10,
};

/**
 * Berechnet die Empfehlung basierend auf allen Szenarien und den persönlichen Daten.
 *
 * Score: -100 (stark GKV empfohlen) bis +100 (stark PKV empfohlen).
 */
export function calculateRecommendation(
  scenarios: Record<ScenarioType, ProjectionResult>,
  formData: AllFormData
): RecommendationResult {
  const realistisch = scenarios.realistisch;
  const konservativ = scenarios.konservativ;

  // --- Einzelscores berechnen (-100 bis +100) ---

  // 1. Gesamtkosten (realistisches Szenario)
  const totalCostScore = scoreTotalCost(realistisch);

  // 2. Kosten im Ruhestand
  const retirementCostScore = scoreRetirementCost(realistisch, formData);

  // 3. Familienkosten
  const familyCostScore = scoreFamilyCost(realistisch, formData);

  // 4. Flexibilität
  const flexibilityScore = scoreFlexibility(formData);

  // 5. Leistungsumfang
  const coverageScore = scoreCoverage(formData);

  // 6. Risikobetrachtung (konservatives Szenario)
  const riskScore = scoreRisk(konservativ, formData);

  // --- Gewichteter Gesamtscore ---
  const rawScore =
    totalCostScore * WEIGHTS.totalCost +
    retirementCostScore * WEIGHTS.retirementCost +
    familyCostScore * WEIGHTS.familyCost +
    flexibilityScore * WEIGHTS.flexibility +
    coverageScore * WEIGHTS.coverage +
    riskScore * WEIGHTS.risk;

  const score = Math.round(clamp(rawScore, -100, 100));

  // --- Empfehlung ableiten ---
  let recommendation: Recommendation;
  if (score >= 20) {
    recommendation = 'pkv';
  } else if (score <= -20) {
    recommendation = 'gkv';
  } else {
    recommendation = 'neutral';
  }

  // --- Gründe und Warnungen ---
  const topGruende = generateTopReasons(score, realistisch, formData);
  const warnungen = generateWarnings(formData, realistisch);
  const insights = generateInsights(scenarios, formData, score);

  return {
    recommendation,
    score,
    topGruende,
    warnungen,
    insights,
  };
}

// --- Score-Funktionen ---

function scoreTotalCost(projection: ProjectionResult): number {
  const diff = projection.differenz; // positiv = GKV teurer = PKV besser
  const totalAvg = (projection.totalGKV + projection.totalPKV) / 2;
  if (totalAvg === 0) return 0;

  // Prozentualer Unterschied, skaliert auf -100 bis +100
  const percentDiff = (diff / totalAvg) * 100;
  return clamp(percentDiff * 5, -100, 100); // 20% Differenz = voller Score
}

function scoreRetirementCost(
  projection: ProjectionResult,
  formData: AllFormData
): number {
  const retirementAge = formData.career.renteneintrittsalter;
  const retirementYears = projection.projections.filter(
    (p) => p.age >= retirementAge
  );

  if (retirementYears.length === 0) return 0;

  const avgGKV =
    retirementYears.reduce((sum, y) => sum + y.gkv.gesamtAN, 0) /
    retirementYears.length;
  const avgPKV =
    retirementYears.reduce((sum, y) => sum + y.pkv.eigenanteil, 0) /
    retirementYears.length;

  if (avgGKV + avgPKV === 0) return 0;

  const diff = avgGKV - avgPKV; // positiv = PKV günstiger
  const percentDiff = (diff / ((avgGKV + avgPKV) / 2)) * 100;

  return clamp(percentDiff * 3, -100, 100);
}

function scoreFamilyCost(
  projection: ProjectionResult,
  formData: AllFormData
): number {
  let score = 0;

  // Kinder vorhanden oder geplant: GKV hat Familienversicherung
  const hasKids =
    formData.family.bestehendeKinder.length > 0 ||
    formData.familyPlanning.weitereKinderGeplant;

  if (hasKids) {
    const kinderAnzahl =
      formData.family.bestehendeKinder.length +
      formData.familyPlanning.geplanteKinder.length;

    // Pro Kind ca. -15 Punkte (Familienversicherung in GKV ist gratis)
    score -= kinderAnzahl * 15;
  }

  // Partner familienversicherbar
  const partnerIncome = formData.family.partnerEinkommen;
  if (
    (formData.family.familienstand === 'verheiratet' ||
      formData.family.familienstand === 'lebenspartnerschaft') &&
    partnerIncome < 535 * 12
  ) {
    score -= 20;
  }

  return clamp(score, -100, 100);
}

function scoreFlexibility(formData: AllFormData): number {
  let score = 0;

  // Geplante Selbstständigkeit: PKV bleibt, aber teurer ohne AG-Zuschuss
  if (formData.career.selbststaendigkeitGeplant) {
    score -= 20; // GKV flexibler bei Statuswechsel
  }

  // Sabbatical: PKV-Prämie läuft weiter
  if (formData.career.sabbaticalGeplant) {
    score -= 10;
  }

  // Teilzeit geplant: GKV passt sich an, PKV bleibt gleich
  if (formData.career.geplanteTeilzeiten.length > 0) {
    score -= 15;
  }

  // Hohes Einkommen: PKV-Wechsel einfacher
  if (formData.personal.bruttoJahreseinkommen > 80000) {
    score += 10;
  }

  return clamp(score, -100, 100);
}

function scoreCoverage(formData: AllFormData): number {
  let score = 0;

  // Höhere Tarifstufe = bessere PKV-Leistungen
  if (formData.preferences.tariffLevel === 'premium') score += 25;
  else if (formData.preferences.tariffLevel === 'komfort') score += 15;
  else if (formData.preferences.tariffLevel === 'individuell') score += 15; // Neutral wie Komfort
  else score += 5;

  // Spezielle Leistungswünsche
  if (formData.preferences.chefarzt) score += 10;
  if (formData.preferences.einzelzimmer) score += 10;
  if (formData.preferences.zahnersatzPremium) score += 5;
  if (formData.preferences.alternativmedizin) score += 5;
  if (formData.preferences.auslandsschutz) score += 10;

  // Schnelle Facharzttermine (hohe Wichtigkeit = PKV-Vorteil)
  score += (formData.preferences.schnelleFacharzttermine - 5) * 3;

  return clamp(score, -100, 100);
}

function scoreRisk(
  konservativ: ProjectionResult,
  formData: AllFormData
): number {
  let score = 0;

  // Im konservativen Szenario: Wie sieht es aus?
  if (konservativ.differenz > 0) {
    score += 20; // PKV auch konservativ günstiger
  } else {
    score -= 30; // PKV konservativ teurer -> Risiko
  }

  // Risikobereitschaft des Nutzers
  const risikoWert = formData.finance.risikobereitschaft;
  if (risikoWert >= 7) {
    score += 10; // Risikofreudig -> PKV eher akzeptabel
  } else if (risikoWert <= 3) {
    score -= 15; // Risikoavers -> GKV sicherer
  }

  // Gesundheitszustand
  if (
    formData.health.gesundheitszustand === 'chronisch' ||
    formData.health.vorerkrankungen
  ) {
    score -= 20; // PKV könnte ablehnen oder Zuschläge erheben
  }

  return clamp(score, -100, 100);
}

// --- Gründe und Warnungen ---

function generateTopReasons(
  score: number,
  projection: ProjectionResult,
  formData: AllFormData
): string[] {
  const reasons: string[] = [];

  if (score > 0) {
    // PKV-Gründe
    if (projection.differenz > 0) {
      reasons.push(
        `PKV ist über die Laufzeit ca. ${formatEuro(Math.abs(projection.differenz))} günstiger`
      );
    }
    if (formData.preferences.tariffLevel !== 'basis') {
      if (formData.preferences.tariffLevel === 'individuell') {
        reasons.push('Ihr individuell erfasster PKV-Tarif wurde direkt in die Berechnung einbezogen');
      } else {
        reasons.push('Ihre Leistungswünsche werden in der PKV besser abgedeckt');
      }
    }
  } else {
    // GKV-Gründe
    if (projection.differenz < 0) {
      reasons.push(
        `GKV ist über die Laufzeit ca. ${formatEuro(Math.abs(projection.differenz))} günstiger`
      );
    }
    const hasKids =
      formData.family.bestehendeKinder.length > 0 ||
      formData.familyPlanning.weitereKinderGeplant;
    if (hasKids) {
      reasons.push('Kostenlose Familienversicherung für Kinder in der GKV');
    }
    if (projection.breakEvenAge) {
      reasons.push(
        `Ab Alter ${projection.breakEvenAge} wird die PKV teurer als die GKV`
      );
    }
  }

  // Max. 3 Gründe
  return reasons.slice(0, 3);
}

function generateWarnings(
  formData: AllFormData,
  _projection: ProjectionResult
): string[] {
  const warnings: string[] = [];

  // Kinderwunsch + PKV
  if (formData.familyPlanning.weitereKinderGeplant) {
    const kinderAnzahl = formData.familyPlanning.geplanteKinder.length;
    warnings.push(
      `Bei ${kinderAnzahl} geplanten Kind(ern) fallen in der PKV zusätzliche Kinderbeiträge an (keine Familienversicherung)`
    );
  }

  // Elternzeit + PKV
  const hasElternzeit = formData.familyPlanning.geplanteKinder.some(
    (k) => k.elternzeitMonate > 0
  );
  if (hasElternzeit) {
    warnings.push(
      'Während der Elternzeit läuft die volle PKV-Prämie weiter - ohne Arbeitgeberzuschuss'
    );
  }

  // Unsicheres Einkommen + PKV
  if (
    formData.career.selbststaendigkeitGeplant ||
    formData.career.sabbaticalGeplant ||
    formData.scenario.arbeitslosigkeit
  ) {
    warnings.push(
      'Bei Einkommensunterbrechungen (Selbstständigkeit, Sabbatical, Arbeitslosigkeit) muss die PKV-Prämie weiter gezahlt werden'
    );
  }

  // Vorerkrankungen
  if (formData.health.vorerkrankungen) {
    warnings.push(
      'Mit Vorerkrankungen kann die Gesundheitsprüfung der PKV zu Zuschlägen oder Ausschlüssen führen'
    );
  }

  // Rückkehr GKV schwierig
  if (formData.personal.alter >= 55) {
    warnings.push(
      'Ab 55 Jahren ist eine Rückkehr in die GKV nahezu ausgeschlossen'
    );
  }

  return warnings;
}

function generateInsights(
  scenarios: Record<ScenarioType, ProjectionResult>,
  formData: AllFormData,
  _score: number
): InsightItem[] {
  const insights: InsightItem[] = [];
  const realistisch = scenarios.realistisch;

  // Gesamtkostenvergleich
  insights.push({
    type: realistisch.differenz > 0 ? 'positive' : 'negative',
    title: 'Lebenslange Gesamtkosten',
    description:
      realistisch.differenz > 0
        ? `Die PKV ist im realistischen Szenario insgesamt ${formatEuro(realistisch.differenz)} günstiger`
        : `Die GKV ist im realistischen Szenario insgesamt ${formatEuro(Math.abs(realistisch.differenz))} günstiger`,
    value: formatEuro(Math.abs(realistisch.differenz)),
  });

  // Break-Even
  if (realistisch.breakEvenAge) {
    insights.push({
      type: 'warning',
      title: 'Break-Even-Alter',
      description: `Ab Alter ${realistisch.breakEvenAge} (Jahr ${realistisch.breakEvenYear}) kehrt sich der Kostenvorteil um`,
      value: `Alter ${realistisch.breakEvenAge}`,
    });
  }

  // Szenario-Spread
  const optDiff = scenarios.optimistisch.differenz;
  const worstDiff = scenarios.worstCase.differenz;
  insights.push({
    type: 'info',
    title: 'Szenario-Bandbreite',
    description: `Je nach Entwicklung: ${formatEuro(worstDiff)} (Worst Case) bis ${formatEuro(optDiff)} (Optimistisch). Positiv = PKV günstiger.`,
    value: `${formatEuro(worstDiff)} bis ${formatEuro(optDiff)}`,
  });

  // Familienversicherung
  const famVersPersonen = realistisch.projections[0]?.gkv.familienversichertePersonen ?? 0;
  if (famVersPersonen > 0) {
    insights.push({
      type: 'positive',
      title: 'Familienversicherung (GKV)',
      description: `${famVersPersonen} Person(en) können in der GKV beitragsfrei mitversichert werden`,
      value: `${famVersPersonen} Person(en)`,
    });
  }

  // Alterskosten
  const lastYears = realistisch.projections.slice(-10);
  if (lastYears.length > 0) {
    const avgPKVAlt =
      lastYears.reduce((s, y) => s + y.pkv.eigenanteil, 0) / lastYears.length;
    const avgGKVAlt =
      lastYears.reduce((s, y) => s + y.gkv.gesamtAN, 0) / lastYears.length;

    insights.push({
      type: avgPKVAlt > avgGKVAlt ? 'warning' : 'info',
      title: 'Kosten im hohen Alter (80-90)',
      description: `Durchschnittliche jährliche Kosten: GKV ${formatEuro(avgGKVAlt)}, PKV ${formatEuro(avgPKVAlt)}`,
      value: `GKV: ${formatEuro(avgGKVAlt)} / PKV: ${formatEuro(avgPKVAlt)}`,
    });
  }

  return insights;
}

// --- Hilfsfunktionen ---

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function formatEuro(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}
