import type { EduTrigger, AlertSeverity } from '../types/edu';

// ─── Hilfsfunktion ──────────────────────────────────────────────────────────
const t = (id: string, severity: AlertSeverity, text: string): EduTrigger => ({
  id, severity, text,
});

// ─── PKV-Tendenz ────────────────────────────────────────────────────────────
const JAEG_2026 = 77_400;

export function hasPkvTendenz(params: {
  aktuelleVersicherung: string;
  berufsstatus: string;
  bruttoJahreseinkommen: number;
}): boolean {
  return (
    params.aktuelleVersicherung === 'pkv' ||
    params.berufsstatus === 'selbststaendig' ||
    params.berufsstatus === 'freiberufler' ||
    (params.berufsstatus === 'angestellt' && params.bruttoJahreseinkommen >= JAEG_2026)
  );
}

// ─── Step: personal ─────────────────────────────────────────────────────────
export function getPersonalTriggers(params: {
  alter: number;
  berufsstatus: string;
  bruttoJahreseinkommen: number;
}): EduTrigger[] {
  const triggers: EduTrigger[] = [];

  if (params.alter >= 45) {
    triggers.push(t(
      'personal-alter-45',
      'caution',
      'Ab 45 steigen PKV-Eintrittsprämien spürbar an, da weniger Zeit für Altersrückstellungen verbleibt. Das Modell zeigt dir die konkreten Zahlen für deine Situation.'
    ));
  } else if (params.alter >= 40) {
    triggers.push(t(
      'personal-alter-40',
      'caution',
      'PKV-Einstieg nach 40: Die Eintrittsprämie liegt höher als bei jüngeren Einstiegszeitpunkten, da weniger Zeit für den Aufbau von Altersrückstellungen bleibt.'
    ));
  }

  if (params.berufsstatus === 'selbststaendig') {
    triggers.push(t(
      'personal-selbststaendig',
      'info',
      'Als Selbstständiger hast du jederzeit freie Wahl — unabhängig vom Einkommen. Ein Rückwechsel in die GKV ist an bestimmte Voraussetzungen geknüpft.'
    ));
  }

  if (
    params.berufsstatus === 'angestellt' &&
    params.bruttoJahreseinkommen >= 70_000 &&
    params.bruttoJahreseinkommen < JAEG_2026
  ) {
    triggers.push(t(
      'personal-jaeg-naehe',
      'caution',
      'Du liegst nahe an der Versicherungspflichtgrenze (77.400 €/Jahr). Gehaltsschwankungen können deinen PKV-Zugang gefährden.'
    ));
  }

  if (
    params.berufsstatus === 'angestellt' &&
    params.bruttoJahreseinkommen < JAEG_2026
  ) {
    triggers.push(t(
      'personal-kein-pkv-zugang',
      'info',
      'Mit deinem aktuellen Gehalt hast du keinen PKV-Zugang. Die Berechnung zeigt, was sich bei einer Gehaltserhöhung über 77.400 € ändert.'
    ));
  }

  return triggers;
}

// ─── Step: career ───────────────────────────────────────────────────────────
export function getCareerTriggers(params: {
  sabbaticalGeplant: boolean;
  selbststaendigkeitGeplant: boolean;
  erwarteteRente: number;
  hasPkvTendenz: boolean;
}): EduTrigger[] {
  const triggers: EduTrigger[] = [];

  if (params.sabbaticalGeplant && params.hasPkvTendenz) {
    triggers.push(t(
      'career-sabbatical',
      'caution',
      'Während deines Sabbaticals zahlst du in der PKV den vollen Beitrag ohne Arbeitgeberzuschuss. Das kann ~400 €/Monat mehr bedeuten.'
    ));
  }

  if (params.selbststaendigkeitGeplant) {
    triggers.push(t(
      'career-selbststaendig',
      'info',
      'Als zukünftiger Selbstständiger trägst du den vollen PKV-Beitrag alleine. Kalkuliere mit 800–1.000 €/Monat für einen guten Tarif.'
    ));
  }

  if (params.erwarteteRente < 1_800) {
    triggers.push(t(
      'career-rente-niedrig',
      'caution',
      'Deine erwartete Rente liegt unter dem GKV-Beitragshöchstsatz. Im Alter könnte die PKV günstiger sein als eine freiwillige GKV.'
    ));
  }

  return triggers;
}

// ─── Step: family ───────────────────────────────────────────────────────────
export function getFamilyTriggers(params: {
  partnerVorhanden: boolean;
  partnerEinkommenJahr: number;
  partnerVersicherung: string;
  eigeneVersicherungTendenz: string;
  heiratGeplant: boolean;
}): EduTrigger[] {
  const triggers: EduTrigger[] = [];
  const MINIJOB_GRENZE_JAHR = 6_060;

  if (
    params.partnerVorhanden &&
    params.partnerEinkommenJahr < MINIJOB_GRENZE_JAHR &&
    params.partnerVersicherung === 'gkv'
  ) {
    triggers.push(t(
      'family-partner-kostenlos',
      'success',
      'Dein Partner kann kostenlos in der GKV mitversichert werden. Das spart euch ~200–400 €/Monat gegenüber einer eigenen PKV.'
    ));
  }

  if (
    params.partnerVorhanden &&
    params.partnerVersicherung === 'pkv' &&
    params.eigeneVersicherungTendenz === 'gkv'
  ) {
    triggers.push(t(
      'family-mischpaar',
      'info',
      'Ihr seid ein gemischtes Paar (GKV + PKV). Die Kinderversicherung hängt davon ab, wer mehr verdient.'
    ));
  }

  if (params.heiratGeplant && params.partnerVorhanden && params.partnerVersicherung === 'gkv') {
    triggers.push(t(
      'family-heirat-gkv',
      'info',
      'Nach der Heirat kann dein Partner unter bestimmten Bedingungen kostenlos in deine GKV-Familienversicherung wechseln.'
    ));
  }

  return triggers;
}

// ─── Step: familyPlanning ────────────────────────────────────────────────────
export function getFamilyPlanningTriggers(params: {
  geplanteKinderAnzahl: number;
  elternzeitGeplant: boolean;
  hasPkvTendenz: boolean;
}): EduTrigger[] {
  const triggers: EduTrigger[] = [];

  if (params.geplanteKinderAnzahl >= 2) {
    triggers.push(t(
      'family-kinder-2plus',
      'warning',
      '2+ Kinder bedeuten in der PKV zusätzliche Beiträge von ~300–500 €/Monat. In der GKV sind Kinder beitragsfrei mitversichert. Das Modell berücksichtigt diesen Unterschied in der Berechnung.'
    ));
  } else if (params.geplanteKinderAnzahl === 1 && params.hasPkvTendenz) {
    triggers.push(t(
      'family-kinder-1',
      'caution',
      'Mit 1 geplantem Kind fallen in der PKV ~150–250 €/Monat Mehrkosten an. Das Modell berücksichtigt das in der Berechnung.'
    ));
  }

  if (params.elternzeitGeplant && params.hasPkvTendenz) {
    triggers.push(t(
      'family-elternzeit',
      'caution',
      'Während der Elternzeit entfällt der Arbeitgeberzuschuss vollständig. Du zahlst den vollen PKV-Beitrag aus eigener Tasche.'
    ));
  }

  return triggers;
}

// ─── Step: health ────────────────────────────────────────────────────────────
export function getHealthTriggers(params: {
  vorerkrankungenKategorien: string[];
  gesundheitszustand: string;
  alter: number;
  allePkvLeistungenFalse: boolean;
}): EduTrigger[] {
  const triggers: EduTrigger[] = [];

  if (params.vorerkrankungenKategorien.length > 0) {
    triggers.push(t(
      'health-vorerkrankungen',
      'warning',
      'Vorerkrankungen können zu Risikozuschlägen oder Leistungsausschlüssen führen. Rechne mit 20–50 % Aufschlag auf den Standardbeitrag.'
    ));
  }

  if (
    params.gesundheitszustand === 'eingeschraenkt' ||
    params.gesundheitszustand === 'chronisch'
  ) {
    triggers.push(t(
      'health-status-schlecht',
      'warning',
      'Bei eingeschränktem Gesundheitsstatus ist eine PKV-Aufnahme schwierig. Die GKV muss dich aufnehmen — ohne Aufpreis.'
    ));
  }

  if (params.allePkvLeistungenFalse) {
    triggers.push(t(
      'health-keine-leistungen',
      'info',
      'Ohne Zusatzleistungen entspricht das PKV-Leistungsniveau weitgehend dem GKV-Standard. Welche Leistungen du wählst, bestimmt den konkreten Mehrwert der PKV für dich.'
    ));
  }

  if (
    params.alter <= 35 &&
    params.vorerkrankungenKategorien.length === 0 &&
    params.gesundheitszustand === 'sehr_gut'
  ) {
    triggers.push(t(
      'health-guenstiges-profil',
      'success',
      'Ohne Vorerkrankungen und mit gutem Gesundheitsstatus hast du gute Chancen auf PKV-Aufnahme ohne Zuschläge.'
    ));
  }

  return triggers;
}

// ─── Step: preferences ──────────────────────────────────────────────────────
export function getPreferencesTriggers(params: {
  tariffLevel: string;
  geplanteKinderAnzahl: number;
  selbstbeteiligung: number;
  vorerkrankungenKategorien: string[];
  beOption: string;
  alter: number;
  breErwartung: number;
}): EduTrigger[] {
  const triggers: EduTrigger[] = [];

  if (params.tariffLevel === 'premium' && params.geplanteKinderAnzahl >= 1) {
    triggers.push(t(
      'pref-premium-kinder',
      'caution',
      'Premium-Tarif + PKV-Kinder-Beiträge summieren sich schnell auf 1.000 €+/Monat. Prüfe, ob Komfort für dich ausreicht.'
    ));
  }

  if (params.selbstbeteiligung > 0 && params.vorerkrankungenKategorien.length > 0) {
    triggers.push(t(
      'pref-sb-vorerkrankung',
      'caution',
      'Mit Vorerkrankungen kann hohe Selbstbeteiligung teuer werden — du zahlst öfter aus eigener Tasche.'
    ));
  }

  if (params.beOption === 'none' && params.alter < 35) {
    triggers.push(t(
      'pref-kein-be',
      'info',
      'Unter 35 ist ein Beitragsentlastungstarif besonders günstig. Je früher, desto mehr Kapital baust du auf.'
    ));
  }

  if (params.breErwartung > 70 && params.vorerkrankungenKategorien.length > 0) {
    triggers.push(t(
      'pref-bre-unrealistisch',
      'caution',
      'Hohe BRE-Erwartung bei Vorerkrankungen ist unrealistisch — du wirst die PKV öfter nutzen.'
    ));
  }

  return triggers;
}

// ─── Step: scenarios ────────────────────────────────────────────────────────
export function getScenariosTriggers(params: {
  arbeitslosigkeit: boolean;
  scheidung: boolean;
  schwerKrank: boolean;
  partnerFamilienversichert: boolean;
  vorerkrankungenKategorien: string[];
  hasPkvTendenz: boolean;
  aktiveSzenarienAnzahl: number;
}): EduTrigger[] {
  const triggers: EduTrigger[] = [];

  if (params.arbeitslosigkeit && params.hasPkvTendenz) {
    triggers.push(t(
      'szenario-arbeitslos',
      'warning',
      'In der Arbeitslosigkeit zahlt die BA nur den GKV-Mindestbeitrag zur PKV. Die Differenz zu deinem Tarif (~300 €+) trägst du selbst.'
    ));
  }

  if (params.scheidung && params.partnerFamilienversichert) {
    triggers.push(t(
      'szenario-scheidung',
      'caution',
      'Bei Scheidung endet die GKV-Familienversicherung sofort. Du brauchst innerhalb von 3 Monaten eine eigene Versicherung.'
    ));
  }

  if (params.schwerKrank && params.vorerkrankungenKategorien.length > 0) {
    triggers.push(t(
      'szenario-krank',
      'info',
      'Bei bestehenden Vorerkrankungen bietet die GKV Aufnahme ohne Gesundheitsprüfung und ohne Aufschläge. Die PKV prüft individuell — bei gutem Gesundheitsprofil teils mit besseren Konditionen.'
    ));
  }

  if (params.aktiveSzenarienAnzahl >= 2) {
    triggers.push(t(
      'szenario-mehrere',
      'caution',
      'Du hast mehrere Risikofälle ausgewählt. Das Modell berechnet den kumulativen Effekt — das kann das Ergebnis stark verändern.'
    ));
  }

  return triggers;
}
