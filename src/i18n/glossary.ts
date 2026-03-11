// src/i18n/glossary.ts
import type { GlossaryEntry } from '../types/edu';

export const GLOSSARY: Record<string, GlossaryEntry> = {
  JAEG: {
    term: 'Jahresarbeitsentgeltgrenze (JAEG)',
    short: '2026: 77.400 €/Jahr. Nur Angestellte darüber dürfen in die PKV wechseln.',
    long: 'Die Jahresarbeitsentgeltgrenze (JAEG) ist die Einkommensgrenze, ab der Angestellte nicht mehr GKV-pflichtig sind und in die PKV wechseln dürfen. Sie liegt 2026 bei 77.400 € Jahresbrutto (6.450 €/Monat). Die Grenze wird jährlich angepasst. Wichtig: Du musst sie voraussichtlich auch im Folgejahr überschreiten. Selbstständige, Freiberufler und Beamte haben diese Grenze nicht — sie können jederzeit in die PKV.',
  },
  Altersrueckstellungen: {
    term: 'Altersrückstellungen',
    short: 'Kapital, das du in der PKV ansparst, um Beiträge im Alter zu dämpfen.',
    long: 'In der PKV baust du ab Vertragsbeginn Altersrückstellungen auf: Ein Teil deiner Prämie wird verzinst angespart. Im Alter, wenn das Krankheitsrisiko steigt, wird dieses Kapital verwendet, um die Prämienerhöhung zu dämpfen. Je früher du einsteigst, desto größer der Puffer. Wichtig: Altersrückstellungen gehören dir, sind aber nicht frei übertragbar. Beim Wechsel zu einem anderen PKV-Anbieter wird nur ein Portabilitätsbetrag nach § 204 VVG mitgenommen — nur für Verträge ab 2009, oft deutlich weniger als das Gesamtguthaben.',
  },
  Versicherungspflichtgrenze: {
    term: 'Versicherungspflichtgrenze',
    short: 'Synonym für JAEG: Ab dieser Grenze endet die GKV-Pflicht für Angestellte.',
    long: 'Synonym für die Jahresarbeitsentgeltgrenze (JAEG). Angestellte, die diese Grenze überschreiten, sind nicht mehr GKV-pflichtig und können freiwillig in der GKV bleiben oder in die PKV wechseln.',
  },
  Beihilfe: {
    term: 'Beihilfe',
    short: 'Staatliche Kostenbeteiligung für Beamte (50–80 % der Krankheitskosten).',
    long: 'Beamte erhalten von ihrem Dienstherren eine sogenannte Beihilfe, die 50–80 % der Krankheitskosten übernimmt (je nach Bundesland und Familienstand). Die restlichen Kosten müssen privat versichert werden. Da die Beihilfe schon einen Großteil abdeckt, ist die PKV für Beamte fast immer deutlich günstiger als die GKV.',
  },
  KVdR: {
    term: 'KVdR (Krankenversicherung der Rentner)',
    short: 'Günstige GKV-Mitgliedschaft im Rentenalter — nur mit der 9/10-Regelung zugänglich.',
    long: 'Die KVdR ist die gesetzliche Krankenversicherung für Rentner. Sie ist besonders vorteilhaft, weil nur die Rente als Beitragsbemessungsgrundlage gilt — private Mieteinnahmen und Kapitalerträge bleiben außen vor. Voraussetzung: Die 9/10-Regelung. Wer diese nicht erfüllt, ist "freiwillig gesetzlich versichert" und zahlt auf alle Einkünfte GKV-Beiträge.',
  },
  NeunZehntelRegelung: {
    term: '9/10-Regelung',
    short: 'Wer die zweite Berufshälfte zu 90 % GKV-versichert war, kommt in die KVdR.',
    long: 'Um in der Rente in die günstige KVdR (Krankenversicherung der Rentner) aufgenommen zu werden, muss man in der zweiten Hälfte des Erwerbslebens (ab dem 38. Lebensjahr bei Renteneintritt mit 65) mindestens 9/10 der Zeit gesetzlich krankenversichert gewesen sein. Längere Phasen in der PKV können diese Voraussetzung verhindern.',
  },
  Arbeitgeberzuschuss: {
    term: 'Arbeitgeberzuschuss',
    short: 'Arbeitgeber zahlen zur PKV-Prämie max. 50 % (2026: max. 421,76 €/Monat).',
    long: 'Angestellte PKV-Mitglieder haben Anspruch auf einen Zuschuss des Arbeitgebers — in der Höhe, die der Arbeitgeber auch in die GKV zahlen würde, maximal jedoch 50 % der Prämie und gedeckelt auf 421,76 €/Monat (2026). Dieser Zuschuss entfällt vollständig bei Sabbatical, unbezahlter Elternzeit und Selbstständigkeit.',
  },
  Krankentagegeld: {
    term: 'Krankentagegeld',
    short: 'PKV-Baustein: Ersetzt Einkommensausfall bei längerer Krankheit.',
    long: 'Das Krankentagegeld ist ein PKV-Zusatzbaustein, der Einkommensausfall ab einem bestimmten Tag (z.B. ab Tag 43) bei Arbeitsunfähigkeit kompensiert. Für Selbstständige ist es essentiell, da die GKV-Lohnfortzahlung nicht gilt. Für Angestellte tritt es nach der gesetzlichen Lohnfortzahlung (6 Wochen) in Kraft.',
  },
  BRE: {
    term: 'Beitragsrückerstattung (BRE)',
    short: 'PKV zahlt 1–3 Monatsbeiträge zurück, wenn keine Leistungen abgerufen wurden.',
    long: 'Wer im Versicherungsjahr keine PKV-Leistungen in Anspruch nimmt, bekommt am Jahresende einen Teil der gezahlten Prämien zurück — oft 1–3 Monatsbeiträge. Das klingt attraktiv, kann aber dazu verleiten, notwendige Arztbesuche aufzuschieben. Lohnt sich dauerhaft nur bei sehr guter Gesundheit.',
  },
  Familienversicherung: {
    term: 'Familienversicherung',
    short: 'Kostenlose Mitversicherung von Partner und Kindern in der GKV.',
    long: 'Die gesetzliche Familienversicherung erlaubt es, Ehe- oder Lebenspartner und Kinder kostenlos in der GKV mitzuversichern — ohne eigene Beiträge zu zahlen. Voraussetzung für den Partner: max. 505 €/Monat Eigenverdienst (2026) und keine eigene PKV-Mitgliedschaft. Kinder sind immer kostenlos, solange sie kein eigenes Einkommen haben. In der PKV gibt es dieses Konzept nicht — jeder zahlt einen eigenen Beitrag.',
  },
  MinijobGrenze: {
    term: 'Minijob-Grenze',
    short: '2026: 505 €/Monat. Partner unter dieser Grenze können kostenlos GKV-mitversichert werden.',
    long: 'Die Minijob-Grenze liegt 2026 bei 505 €/Monat (6.060 €/Jahr). Partner, die nicht mehr verdienen, können unter bestimmten Bedingungen kostenlos in der GKV des Hauptversicherten mitversichert werden (Familienversicherung). Wird die Grenze überschritten, muss der Partner eine eigene Versicherung abschließen.',
  },
  Risikozuschlag: {
    term: 'Risikozuschlag',
    short: 'Dauerhafter prozentualer Aufschlag auf den PKV-Beitrag wegen Vorerkrankungen.',
    long: 'Wenn die PKV bei der Gesundheitsprüfung ein erhöhtes Risiko feststellt (z.B. Bluthochdruck, frühere Rückenoperationen), kann sie einen Risikozuschlag verlangen. Dieser wird dauerhaft auf den Basisbeitrag aufgeschlagen — typisch 20–50 %, bei schweren Vorerkrankungen auch mehr. Der Zuschlag gilt für die gesamte Vertragslaufzeit.',
  },
  Leistungsausschluss: {
    term: 'Leistungsausschluss',
    short: 'PKV übernimmt bestimmte Behandlungen nicht — bei Vorerkrankungen möglich.',
    long: 'Alternativ zum Risikozuschlag kann die PKV bestimmte Leistungen ausschließen: z.B. wird ein vorerkranktes Kniegelenk vom Versicherungsschutz ausgenommen. Behandlungen an dieser Stelle müssen dann vollständig selbst bezahlt werden. Im Gegensatz zu Risikozuschlägen betrifft der Ausschluss nur den betroffenen Bereich.',
  },
  Chefarztbehandlung: {
    term: 'Chefarztbehandlung',
    short: 'Garantie, immer vom leitenden Arzt (Chefarzt) behandelt zu werden.',
    long: 'Wer in seiner PKV die Chefarztbehandlung eingeschlossen hat, wird im Krankenhaus immer vom leitenden Arzt (Chefarzt) oder einem von ihm autorisierten Oberarzt behandelt — nicht von einem Assistenzarzt im ersten Berufsjahr. Das garantiert Behandlung auf dem höchsten Niveau und vermeidet Zufall bei der Arztzuweisung.',
  },
  Basistarif: {
    term: 'Basistarif (PKV)',
    short: 'Gesetzlich vorgeschriebener Minimaltarif — maximal so teuer wie der GKV-Höchstbeitrag.',
    long: 'Jede PKV muss einen Basistarif anbieten. Er darf maximal so teuer sein wie der GKV-Höchstbeitrag (2026: ca. 900 €/Monat) und muss jeden annehmen — unabhängig vom Gesundheitszustand. Er bietet GKV-ähnliche Leistungen. Wichtig: PKV-Versicherte können temporär in den Basistarif wechseln (z.B. während Elternzeit oder finanzieller Not) und danach wieder zurück in ihren regulären Tarif.',
  },
  Selbstbeteiligung: {
    term: 'Selbstbeteiligung',
    short: 'Selbst getragener Eigenanteil an Arztkosten pro Jahr — senkt den Monatsbeitrag.',
    long: 'Mit einer jährlichen Selbstbeteiligung verpflichtest du dich, einen bestimmten Betrag deiner Arztkosten selbst zu zahlen (z.B. die ersten 600 € im Jahr). Im Gegenzug sinkt dein Monatsbeitrag spürbar — oft 50–150 €/Monat weniger. Die Selbstbeteiligung gilt pro Person. Kombiniert mit der Beitragsrückerstattung (BRE) kann das bei guter Gesundheit sehr attraktiv sein.',
  },
  Beitragsentlastungstarif: {
    term: 'Beitragsentlastungstarif (BE-Tarif)',
    short: 'Heute mehr zahlen, im Rentenalter deutlich weniger — durch angesparte Rücklage.',
    long: 'Der Beitragsentlastungstarif ist ein Zusatzbaustein: Du zahlst heute 30–80 €/Monat extra. Dieses Geld wird angespart und ab einem vereinbarten Alter (typisch Renteneintritt) zur Reduktion deiner PKV-Prämie eingesetzt — oft um 200–400 €/Monat. Besonders sinnvoll für junge Einsteiger, die heute gut verdienen, aber im Alter mit niedrigerem Einkommen rechnen.',
  },
  BeitragsfreiheitGKV: {
    term: 'Beitragsfreiheit in der GKV',
    short: 'GKV-Versicherte zahlen während des Elterngeld-Bezugs keine Beiträge.',
    long: 'Wer GKV-versichert ist und Elterngeld bezieht, ist während des Elterngeld-Bezugs beitragsfrei in der GKV mitversichert — sofern der Partner ebenfalls GKV-versichert ist. PKV-Versicherte haben diese Vergünstigung nicht: Sie zahlen den vollen PKV-Beitrag, auch wenn der Arbeitgeberzuschuss wegfällt.',
  },
  ALG: {
    term: 'ALG I und ALG II / Bürgergeld',
    short: 'ALG I: Beitragsfinanziertes Arbeitslosengeld. ALG II/Bürgergeld: staatliche Grundsicherung.',
    long: 'ALG I (Arbeitslosengeld I) erhalten Arbeitnehmer, die zuvor Beiträge in die Arbeitslosenversicherung eingezahlt haben — für 12–24 Monate. Die Bundesagentur für Arbeit übernimmt dabei den GKV-Beitrag vollständig. Bei PKV-Versicherten zahlt die BA aber nur den GKV-Mindestbeitrag (~400–500 €/Monat) — die Differenz zum tatsächlichen PKV-Beitrag muss selbst getragen werden. ALG II (jetzt: Bürgergeld) ist die staatliche Grundsicherung nach Ablauf von ALG I. PKV-Versicherte werden dabei in die GKV zwangsüberführt.',
  },
  Sonderkuendigungsrecht: {
    term: 'Sonderkündigungsrecht',
    short: 'Recht zur außerordentlichen PKV-Kündigung bei bestimmten Lebensereignissen.',
    long: 'Bei bestimmten Lebensereignissen (Scheidung, Arbeitslosigkeit, Heirat, Geburt eines Kindes mit GKV-Familienpflicht) hat der PKV-Versicherte ein Sonderkündigungsrecht: Er kann den Vertrag innerhalb von 3 Monaten nach dem Ereignis außerordentlich kündigen und in die GKV wechseln — sofern die GKV-Aufnahmevoraussetzungen erfüllt sind.',
  },
  Elterngeld: {
    term: 'Elterngeld',
    short: 'Staatliche Leistung nach Geburt eines Kindes, ersetzt 65–67 % des Nettoeinkommens.',
    long: 'Das Elterngeld ersetzt 65–67 % des Nettoeinkommens vor der Geburt — für 12–14 Monate. Während des Elterngeld-Bezugs entfällt der Arbeitgeberzuschuss zur PKV vollständig. GKV-Versicherte sind beitragsfrei, wenn der Partner GKV-Mitglied ist. PKV-Versicherte zahlen den vollen Beitrag selbst oder wechseln temporär in den Basistarif.',
  },
};
