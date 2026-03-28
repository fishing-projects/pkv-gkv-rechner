/**
 * Hauptvergleichsberechnung: GKV vs. PKV Projektion
 *
 * Berechnet für jedes Jahr von aktuellem Alter bis 90 die
 * GKV- und PKV-Kosten und ermittelt den Break-Even-Punkt.
 */
import { CURRENT_YEAR, PROJECTION_END_AGE } from '../../config/constants';
import { PKV_PARAMS } from '../../config/pkv-params';
import { GKV_PARAMS } from '../../config/gkv-params';
import type {
  LifePhase,
  YearlyGKV,
  YearlyPKV,
  YearlyProjection,
  ProjectionResult,
  ScenarioParams,
  ChildAtYear,
} from '../../types/calculation';
import type { AllFormData } from '../../types/personal';
import { buildLifePhases, getPhaseAtAge } from '../life-phases/index';
import { calculateGKVMonthly } from '../gkv/contribution';
import { calculateGKVElternzeit } from '../gkv/elternzeit';
import {
  checkFamilienversicherung,
} from '../gkv/family-insurance';
import { calculatePKVMonthlyPremium, calculatePKVPremiumIndividuell, calculateBRE } from '../pkv/premium';
import { calculateEmployerSubsidy } from '../pkv/employer-subsidy';
import { calculatePKVChildren } from '../pkv/children';

/**
 * Berechnet die vollständige GKV/PKV-Projektion für ein Szenario.
 */
export function calculateProjection(
  formData: AllFormData,
  scenario: ScenarioParams
): ProjectionResult {
  const phases = buildLifePhases(formData);
  const currentAge = formData.personal.alter;
  const eintrittsalter = currentAge; // Annahme: PKV-Eintritt jetzt

  const projections: YearlyProjection[] = [];
  let kumulierteDifferenz = 0;
  let totalGKV = 0;
  let totalPKV = 0;
  let breakEvenAge: number | null = null;
  let breakEvenYear: number | null = null;
  let prevKumuliert = 0;

  for (let age = currentAge; age < PROJECTION_END_AGE; age++) {
    const year = CURRENT_YEAR + (age - currentAge);
    const yearsSinceStart = age - currentAge;

    // Aktive Phase finden
    const phase = getPhaseAtAge(phases, age);
    if (!phase) continue;

    // Einkommen mit Gehaltsentwicklung
    const income = calculateIncomeForYear(
      phase,
      formData,
      yearsSinceStart,
      scenario.gehaltsentwicklung
    );
    const monthlyIncome = income / 12;

    // Kinder für dieses Jahr ermitteln
    const children = getChildrenAtYear(formData, year, age);
    const kinderUnter25 = children.filter(
      (c) => c.age < 25 && !c.eigeneVersicherung
    ).length;

    // Dynamische BBG: wächst parallel zur Gehaltsentwicklung
    // (In Deutschland ist die BBG an die allgemeine Lohnentwicklung gekoppelt)
    const dynamischeBBG = GKV_PARAMS.BBG_MONAT * Math.pow(1 + scenario.gehaltsentwicklung, yearsSinceStart);

    // Dynamischer Zusatzbeitrag: wächst mit gkvSteigerung (modelliert systemische GKV-Kostenanstiege)
    const dynamischerZusatzbeitrag = GKV_PARAMS.ZUSATZBEITRAG_DURCHSCHNITT * Math.pow(1 + scenario.gkvSteigerung, yearsSinceStart);

    // --- GKV berechnen ---
    const gkv = calculateGKVForYear({
      phase,
      formData,
      monthlyIncome,
      age,
      kinderUnter25,
      children,
      yearsSinceStart,
      scenario,
      dynamischeBBG,
      dynamischerZusatzbeitrag,
    });

    // --- PKV berechnen ---
    const pkv = calculatePKVForYear({
      phase,
      formData,
      eintrittsalter,
      age,
      children,
      kinderUnter25,
      yearsSinceStart,
      scenario,
    });

    // GKV-Wachstum ist nun vollständig über dynamischeBBG + dynamischerZusatzbeitrag modelliert.
    // applyGKVGrowth() entfällt, um Doppel-Verbeitragung des Gehaltsanstiegs zu verhindern.
    const gkvWithGrowth = gkv;

    // Jahresbeträge
    const gkvJahr = gkvWithGrowth.gesamtAN * 12;
    const pkvJahr = pkv.eigenanteil * 12;

    // Differenz: positiv = PKV günstiger
    const differenz = gkvJahr - pkvJahr;
    kumulierteDifferenz += differenz;

    totalGKV += gkvJahr;
    totalPKV += pkvJahr;

    // Break-Even erkennen (Vorzeichenwechsel der kumulierten Differenz)
    if (breakEvenAge === null && prevKumuliert > 0 && kumulierteDifferenz <= 0) {
      breakEvenAge = age;
      breakEvenYear = year;
    }
    if (breakEvenAge === null && prevKumuliert < 0 && kumulierteDifferenz >= 0) {
      breakEvenAge = age;
      breakEvenYear = year;
    }
    prevKumuliert = kumulierteDifferenz;

    projections.push({
      year,
      age,
      phase: phase.type,
      phaseLabel: phase.label,
      income,
      gkv: toYearlyGKV(gkvWithGrowth),
      pkv: toYearlyPKV(pkv),
      differenz: round2(differenz),
      kumulierteDifferenz: round2(kumulierteDifferenz),
      kinderAnzahl: children.length,
      kinderUnter25,
    });
  }

  return {
    projections,
    totalGKV: round2(totalGKV),
    totalPKV: round2(totalPKV),
    differenz: round2(totalGKV - totalPKV),
    breakEvenAge,
    breakEvenYear,
  };
}

// --- Interne Hilfsstrukturen ---

interface GKVYearParams {
  phase: LifePhase;
  formData: AllFormData;
  monthlyIncome: number;
  age: number;
  kinderUnter25: number;
  children: ChildAtYear[];
  yearsSinceStart: number;
  scenario: ScenarioParams;
  dynamischeBBG: number;
  dynamischerZusatzbeitrag: number;
}

interface PKVYearParams {
  phase: LifePhase;
  formData: AllFormData;
  eintrittsalter: number;
  age: number;
  children: ChildAtYear[];
  kinderUnter25: number;
  yearsSinceStart: number;
  scenario: ScenarioParams;
}

function calculateGKVForYear(params: GKVYearParams): YearlyGKV {
  const { phase, formData, monthlyIncome, age, kinderUnter25, children, dynamischeBBG, dynamischerZusatzbeitrag } = params;

  // Elternzeit: Sonderberechnung
  if (phase.type === 'elternzeit') {
    const isPflichtversichert = formData.personal.berufsstatus === 'angestellt';
    return calculateGKVElternzeit({
      isPflichtversichert,
      teilzeitEinkommen: monthlyIncome,
      age,
      kinderUnter25,
      bundesland: formData.personal.bundesland,
      zusatzbeitrag: dynamischerZusatzbeitrag,
    });
  }

  // Familienversicherung prüfen
  const famResult = checkFamilienversicherung({
    hasPartner:
      formData.family.familienstand === 'verheiratet' ||
      formData.family.familienstand === 'lebenspartnerschaft',
    partnerMonthlyIncome: formData.family.partnerEinkommen / 12,
    partnerSelfEmployed: false,
    partnerIsGKV: formData.family.partnerVersicherung === 'gkv',
    mainPersonIsPKV: false, // Wir berechnen GKV-Szenario
    mainPersonMonthlyIncome: monthlyIncome,
    children,
  });

  const isFreiwillig =
    phase.type === 'self_employment' || phase.type === 'unemployment';
  // KVdR-Berechnung für Rentner
  const isRentner = phase.type === 'retirement';
  const jahreSeitRente = isRentner ? age - formData.career.renteneintrittsalter : 0;
  const erfuelltKVdR = formData.career.erfuelltKVdR ?? true;
  const sonstigeEinkuenfteRente = formData.career.sonstigeEinkuenfteRente ?? 0;

  return calculateGKVMonthly({
    monthlyGrossIncome: monthlyIncome,
    age,
    kinderUnter25,
    bundesland: formData.personal.bundesland,
    employerContributes: phase.employerContributes,
    isFreiwillig,
    zusatzbeitrag: dynamischerZusatzbeitrag,
    familienversichertePersonen: famResult.familienversichertePersonen,
    familienversicherungErsparnis: famResult.monatlicheErsparnis,
    isRentner,
    jahreSeitRente,
    erfuelltKVdR,
    sonstigeEinkuenfteRente,
    dynamischeBBG,
  });
}

interface PKVMonthlyResult {
  basePraemie: number;
  altersrueckstellung: number;
  agZuschuss: number;
  kinderBeitraege: number;
  eigenanteil: number;
  gesamt: number;
  bre: number;
  ktg: number;
  beZahlung: number;
  beEntlastung: number;
  rentenZuschuss: number;
}

function calculatePKVForYear(params: PKVYearParams): PKVMonthlyResult {
  const { phase, formData, eintrittsalter, age, children, kinderUnter25: _kinderUnter25, yearsSinceStart, scenario } = params;

  // PKV-Prämie berechnen (individuell oder Tarif-Tabelle)
  let premiumResult: Omit<ReturnType<typeof calculatePKVMonthlyPremium>, 'ppv'> & { ppv?: number };
  if (formData.preferences.tariffLevel === 'individuell') {
    const prefs = formData.preferences;
    premiumResult = calculatePKVPremiumIndividuell({
      currentAge: age,
      grundbetrag: prefs.individuellGrundbetrag ?? 0,
      pflegepflichtversicherung: prefs.individuellPflegepflichtversicherung ?? 0,
      krankenTagegeld: prefs.individuellKrankenTagegeld ?? 0,
      kurTagegeld: prefs.individuellKurTagegeld ?? 0,
      gesetzlicherZuschlag: prefs.individuellGesetzlicherZuschlag ?? 0,
      beitragsentlastungstarif: prefs.individuellBeitragsentlastungstarif ?? 0,
      jaehrlicheSteigerung: scenario.pkvSteigerung,
      yearsSinceEntry: yearsSinceStart,
    });
  } else {
    premiumResult = calculatePKVMonthlyPremium({
      eintrittsalter,
      currentAge: age,
      tarif: formData.preferences.tariffLevel,
      jaehrlicheSteigerung: scenario.pkvSteigerung,
      gesundheitszustand: formData.health.gesundheitszustand,
      vorerkrankungen: formData.health.vorerkrankungen,
      raucher: formData.health.raucher,
      beOption: formData.preferences.beOption,
    });
  }

  // Kindertarife
  const childrenResult = calculatePKVChildren({
    children,
    tarif: formData.preferences.tariffLevel,
    jaehrlicheSteigerung: scenario.pkvSteigerung,
    yearsSinceEntry: yearsSinceStart,
  });

  // AG-Zuschuss / Rentenzuschuss
  const monatlicheRente = phase.type === 'retirement' ? formData.finance.erwarteteRente : 0;
  const subsidy = calculateEmployerSubsidy({
    actualPremiumKV: premiumResult.gesamtPraemie,
    actualPremiumPV: premiumResult.ppv ?? PKV_PARAMS.PPV_DURCHSCHNITT,
    phaseType: phase.type,
    monatlicheRente,
  });

  // BRE (Beitragsrückerstattung)
  let bre: number;
  if (formData.preferences.tariffLevel === 'individuell') {
    // Individueller Tarif: Nutzer gibt jährlichen BRE-Betrag an; cyclische Anwendung per breErwartung
    const jahresBreBetrag = formData.preferences.individuellBeitragsrueckerstattung ?? 0;
    const yearInCycle = yearsSinceStart % 10;
    const yearsWithBRE = Math.floor((formData.health.breErwartung / 100) * 10);
    bre = yearInCycle < yearsWithBRE ? jahresBreBetrag : 0;
  } else {
    bre = calculateBRE(premiumResult.gesamtPraemie, formData.health.breErwartung, yearsSinceStart);
  }
  const monthlyBRE = bre / 12;

  // Gesamtkosten
  const gesamtBrutto =
    premiumResult.gesamtPraemie + childrenResult.gesamtMonatlich;
  const eigenanteil = Math.max(0, gesamtBrutto - subsidy.gesamt - monthlyBRE);

  const isRentenZuschuss = phase.type === 'retirement';

  return {
    basePraemie: premiumResult.basePraemie,
    altersrueckstellung: premiumResult.altersrueckstellung,
    agZuschuss: subsidy.gesamt,
    kinderBeitraege: childrenResult.gesamtMonatlich,
    eigenanteil: round2(eigenanteil),
    gesamt: round2(gesamtBrutto),
    bre: round2(monthlyBRE),
    ktg: premiumResult.ktg,
    beZahlung: premiumResult.beZahlung,
    beEntlastung: premiumResult.beEntlastung,
    rentenZuschuss: isRentenZuschuss ? subsidy.gesamt : 0,
  };
}

/**
 * Berechnet das Einkommen für ein bestimmtes Jahr unter Berücksichtigung
 * der Gehaltsentwicklung und phasenspezifischer Overrides.
 */
function calculateIncomeForYear(
  phase: LifePhase,
  formData: AllFormData,
  yearsSinceStart: number,
  gehaltsentwicklung: number
): number {
  // Ruhestand: Rente wächst jährlich um 1,5% (Rentenanpassungsrate)
  if (phase.type === 'retirement') {
    const renteneintrittsalter = formData.career.renteneintrittsalter;
    const currentAge = formData.personal.alter + yearsSinceStart;
    const jahreSeitRente = Math.max(0, currentAge - renteneintrittsalter);
    const RENTENANPASSUNG = 0.015;
    return formData.finance.erwarteteRente * 12 * Math.pow(1 + RENTENANPASSUNG, jahreSeitRente);
  }

  // Elternzeit: Kein reguläres Einkommen (ggf. Teilzeit)
  if (phase.type === 'elternzeit') {
    return phase.annualGrossIncome;
  }

  // Sabbatical: Kein Einkommen
  if (phase.type === 'sabbatical') {
    return 0;
  }

  // Arbeitslosigkeit: ALG1/2 (vereinfacht 60% des letzten Einkommens)
  if (phase.type === 'unemployment') {
    return formData.personal.bruttoJahreseinkommen * 0.6;
  }

  // Normale Gehaltsentwicklung
  const baseIncome = formData.personal.bruttoJahreseinkommen;
  return baseIncome * Math.pow(1 + gehaltsentwicklung, yearsSinceStart);
}

/**
 * Ermittelt die Kinder, die in einem bestimmten Jahr vorhanden sind.
 */
function getChildrenAtYear(
  formData: AllFormData,
  year: number,
  _parentAge: number
): ChildAtYear[] {
  const children: ChildAtYear[] = [];

  // Bestehende Kinder
  for (const kind of formData.family.bestehendeKinder) {
    const childAge = kind.alter + (year - CURRENT_YEAR);
    if (childAge < 0 || childAge >= 25) continue;

    children.push({
      age: childAge,
      inAusbildung: kind.inAusbildung,
      eigeneVersicherung: kind.versicherung !== 'keine' && childAge >= 18,
    });
  }

  // Geplante Kinder
  if (formData.familyPlanning.weitereKinderGeplant) {
    for (const geplant of formData.familyPlanning.geplanteKinder) {
      const childAge = year - geplant.geplantesJahr;
      if (childAge < 0 || childAge >= 25) continue;

      children.push({
        age: childAge,
        inAusbildung: childAge >= 6, // Vereinfachte Annahme: ab 6 in Ausbildung
        eigeneVersicherung: false,
      });
    }
  }

  return children;
}


function toYearlyGKV(monthly: YearlyGKV): YearlyGKV {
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

function toYearlyPKV(monthly: PKVMonthlyResult): YearlyPKV {
  return {
    basePraemie: round2(monthly.basePraemie * 12),
    altersrueckstellung: round2(monthly.altersrueckstellung * 12),
    agZuschuss: round2(monthly.agZuschuss * 12),
    kinderBeitraege: round2(monthly.kinderBeitraege * 12),
    eigenanteil: round2(monthly.eigenanteil * 12),
    gesamt: round2(monthly.gesamt * 12),
    bre: round2(monthly.bre * 12),
    ktg: round2(monthly.ktg * 12),
    beZahlung: round2(monthly.beZahlung * 12),
    beEntlastung: round2(monthly.beEntlastung * 12),
    rentenZuschuss: round2(monthly.rentenZuschuss * 12),
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
