# Design-Spec: Edukatives PKV/GKV-Wizard-Erlebnis
**Datum:** 2026-03-11
**Status:** Approved
**Projekt:** pkv-gkv-rechner_v5

---

## Zielsetzung

Den bestehenden PKV/GKV-Wizard in ein edukatives Erlebnis verwandeln, das uninformierte Nutzer Schritt für Schritt durch die komplexen Unterschiede zwischen PKV und GKV führt — ohne sie zu überwältigen. Das Paradigma bleibt **Progressive Disclosure**: Jeder Step zeigt einen immer sichtbaren Kontext-Intro, optionale EduCards mit Tiefenwissen, dynamische personalisierte Warnhinweise und Zugang zu einem zentralen Fachbegriff-Glossar.

---

## Step-Referenz

Die Spec referenziert Steps immer per **Step-ID** aus `step-config.ts` — nie per Nummer, da Einzel- und Paar-Modus unterschiedliche Nummerierungen haben.

**Einzel-Modus (7 Steps):**
1. `personal` — Persönliche Daten
2. `career` — Karriereplanung
3. `family` — Familienstand
4. `familyPlanning` — Familienplanung
5. `health` — Gesundheit
6. `preferences` — Leistungswünsche
7. `scenarios` — Szenarien

**Paar-Modus (10 Steps):** `personal_a`, `career_a`, `family`, `personal_b`, `career_b`, `familyPlanning`, `health_a`, `health_b`, `preferences`, `scenarios`

Die `StepIntro`- und `EduCard`-Komponenten werden in den jeweiligen Step-Komponenten eingebunden. Paar-Steps teilen wo sinnvoll dieselben EduCard-Inhalte.

---

## Architektur: Drei-Schichten-Bildungsmodell

Jeder Wizard-Step erhält drei Bildungsschichten:

```
┌─────────────────────────────────────────────┐
│  SCHICHT 1: StepIntro (IMMER SICHTBAR)       │
│  "Warum dieser Schritt?" — 2-3 Sätze         │
├─────────────────────────────────────────────┤
│  [Formularfelder des Steps]                  │
│  ↳ Fachbegriffe im Label = GlossaryTerm      │
├─────────────────────────────────────────────┤
│  SCHICHT 2: EduCard(s) (AKKORDEON)          │
│  ▶ Kurz-Info + Deep-Dive                     │
├─────────────────────────────────────────────┤
│  SCHICHT 3: ContextualAlert                  │
│  (erscheint NUR bei kritischen Werten)       │
└─────────────────────────────────────────────┘
```

---

## Neue Komponenten

| Komponente | Beschreibung | Implementierungsbasis |
|---|---|---|
| `<StepIntro />` | Immer-sichtbarer Kontext-Header mit Icon und 2-3 Erklärungs-Sätzen | Neu |
| `<EduCard />` | Akkordeon mit Kurz-Info + Deep-Dive-Bereich | Erweitert bestehende `Card` + `Alert` |
| `<GlossaryModal />` | Zentrales Fachbegriff-Glossar als Modal mit Suchfunktion | Neu |
| `<GlossaryTerm />` | Inline-Link-Wrapper: unterstreicht Fachbegriffe, öffnet Glossar | Neu |
| `<ContextualAlert />` | Dynamische Warnung, erscheint nur bei kritischen Schwellenwerten | Erweitert bestehenden `Alert` |
| `<ResultsEduSection />` | "Warum dieses Ergebnis?" — Top-3-Faktoren mit Edu-Links | Neu |

---

## Typen & Interfaces

```typescript
// src/types/edu.ts

export type AlertSeverity = 'warning' | 'caution' | 'info' | 'success';

export interface EduTrigger {
  severity: AlertSeverity;
  text: string;
}

export interface EduFactor {
  title: string;           // z.B. "Familienversicherung spart 4.800 €/Jahr"
  explanation: string;     // Kurze Begründung (1-2 Sätze)
  annualImpactEur: number; // Finanzieller Hebel in €/Jahr (positiv = GKV-Vorteil, negativ = PKV-Vorteil)
  stepId: string;          // ID des relevanten Steps für Deep-Link
  eduCardIndex?: number;   // Optional: welche EduCard im Step direkt öffnen
}
```

---

## Personalisierung & Dynamische Trigger

EduCard-Inhalte sind statisch, aber **ContextualAlerts** reagieren auf Nutzereingaben. Die gesamte Trigger-Logik wird in `src/engine/eduTriggers.ts` implementiert — entkoppelt von den UI-Komponenten.

**"PKV-Tendenz" Definition:**
Ein Nutzer zeigt PKV-Tendenz, wenn eine der folgenden Bedingungen zutrifft:
- `aktuelleVersicherung === 'pkv'` (bereits PKV-versichert)
- `berufsstatus === 'selbststaendig' || 'freiberufler'` (freie Wahl, potenziell PKV-affin)
- `bruttoJahreseinkommen >= 77400 && berufsstatus === 'angestellt'` (PKV-Zugang möglich)

Trigger-Kategorien:
- `warning` 🔴: Kritisches Problem, starke finanzielle Auswirkung
- `caution` ⚠️: Relevantes Risiko, das der Nutzer kennen sollte
- `info` ℹ️: Neutrale, nützliche Information
- `success` ✅: Positiver Kontext, der eine Option stärkt

---

## Deep-Link-Mechanismus (Results → Step)

Die `ResultsEduSection` verlinkt auf spezifische Steps. Navigation erfolgt über den bestehenden `WizardSlice`:

```typescript
// Aufruf in ResultsEduSection:
const { goToStep, getStepIndex } = useWizardStore();
const handleEduLink = (stepId: string) => {
  goToStep(getStepIndex(stepId, rechnerModus)); // showResults wird implizit auf false gesetzt
};
```

`getStepIndex(stepId)` ist eine neue Hilfsfunktion in `step-config.ts`, die den numerischen Index für eine gegebene Step-ID zurückgibt — je nach aktivem Modus (Einzel/Paar). Die Results-Ansicht wird durch `showResults = false` verlassen, der Nutzer landet auf dem verlinkten Step. Ein "Zurück zu den Ergebnissen"-Button in der WizardNavigation ermöglicht das Zurückkehren (nur wenn `completedSteps` alle Steps enthält).

---

## Inhalt pro Step

### Step `personal` — Persönliche Daten & Berufsstatus

**StepIntro:**
> „Alter und Berufsstatus sind die zwei Schlüsselfaktoren, die entscheiden, ob du überhaupt zwischen PKV und GKV wählen *kannst* — und was die PKV dich kosten würde."

**EduCard 1: „Wer darf in die PKV?"**
- *Kurz-Info:* Als Angestellter brauchst du ein Jahresbrutto über der Versicherungspflichtgrenze. Als Selbstständiger, Freiberufler oder Beamter hast du immer freie Wahl.
- *Deep-Dive:* Angestellte müssen die JAEG (2026: 77.400 €/Jahr = 6.450 €/Monat brutto) überschreiten — und zwar voraussichtlich auch im nächsten Jahr. Selbstständige, Freiberufler und Beamte können unabhängig vom Einkommen in die PKV wechseln. Wichtig: Der Wechsel zurück in die GKV ist als Selbstständiger extrem schwer — faktisch nur durch Aufnahme einer sozialversicherungspflichtigen Anstellung unter der JAEG möglich.

  *Hinweis für Beamte:* Beamte erhalten in der Regel eine Beihilfe (50–80 % der Krankheitskosten) vom Dienstherren. Sie müssen nur den Rest privat absichern — weshalb die PKV für Beamte fast immer günstiger als die GKV ist.

**EduCard 2: „Warum ist dein Alter so entscheidend?"**
- *Kurz-Info:* Je jünger du die PKV startest, desto günstiger bleibt sie. Der Grund: Altersrückstellungen — ein Puffer für später.
- *Deep-Dive:* Die PKV kalkuliert bei Eintritt deinen Beitrag auf Basis deines aktuellen Alters und Gesundheitszustands. Gleichzeitig baust du Altersrückstellungen auf — angespartes Kapital, das im Alter die Prämien drückt. Beispiel: Einstieg mit 30 → ~350 €/Monat (Komfort-Tarif). Einstieg mit 45 → ~550 €/Monat für dasselbe Leistungsniveau — mit deutlich weniger Pufferzeit.

  Wichtig: Altersrückstellungen gehören dir, sind aber **nicht frei übertragbar**. Beim Wechsel zu einem anderen PKV-Anbieter wird nur ein gesetzlich geregelter Portabilitätsbetrag (§ 204 VVG) mitgenommen — nur für Verträge ab 2009, und oft deutlich weniger als das tatsächlich angesparte Kapital.

**Dynamische Trigger:**

| Bedingung | Typ | Text |
|---|---|---|
| `alter >= 40` | caution | „PKV-Einstieg nach 40: Deine Prämie startet deutlich höher, da kaum noch Altersrückstellungen aufgebaut werden können." |
| `alter >= 45` | warning | „Mit 45+ ist ein PKV-Einstieg als Angestellter nur noch in Ausnahmefällen finanziell sinnvoll. Das Modell zeigt dir warum." |
| `berufsstatus === 'selbststaendig'` | info | „Als Selbstständiger hast du jederzeit freie Wahl — unabhängig vom Einkommen. Beachte aber: Der Rückweg in die GKV ist sehr schwer." |
| `bruttoJahreseinkommen` zwischen 70.000–77.400 (Jahreswert) | caution | „Du liegst nahe an der Versicherungspflichtgrenze (77.400 €/Jahr). Gehaltsschwankungen können deinen PKV-Zugang gefährden." |
| `bruttoJahreseinkommen < 77400` AND `berufsstatus === 'angestellt'` | info | „Mit deinem aktuellen Gehalt hast du keinen PKV-Zugang. Die Berechnung zeigt, was sich bei Gehaltserhöhung ändert." |

**Neue Glossarbegriffe:** `JAEG`, `Altersrückstellungen`, `Versicherungspflichtgrenze`, `Beihilfe`

---

### Step `career` — Karriereplanung & Rente

*Hinweis: Das Konzept aus `edukativ.md` hatte die Rente als separaten Step behandelt. Im Wizard ist sie Teil der Karriereplanung — beide Edu-Inhalte gehören hier zusammen.*

**StepIntro:**
> „Deine PKV-Prämie kennt kein Auf und Ab mit deinem Gehalt. Was heute erschwinglich ist, kann bei Sabbatical, Elternzeit oder im Rentenalter zur Falle werden."

**EduCard 1: „Sabbatical & Teilzeit — der PKV-Starre-Effekt"**
- *Kurz-Info:* In der GKV sinkt dein Beitrag automatisch mit deinem Gehalt. Die PKV-Prämie bleibt — und der Arbeitgeberzuschuss fällt weg.
- *Deep-Dive:* Wer in der PKV ein unbezahltes Sabbatical macht, trägt plötzlich 100 % des Beitrags selbst — der Arbeitgeberzuschuss (2026: max. 421,76 €/Monat) entfällt sofort. Bei einem PKV-Beitrag von 700 €/Monat bedeutet das: statt 350 € selbst tragen, plötzlich 700 € — in einem Monat ohne Gehalt. In der GKV fällst du bei Sabbatical automatisch in die Familienversicherung (sofern Partner GKV hat) oder zahlst Mindestbeiträge.

**EduCard 2: „Selbstständigkeit — der Punkt ohne Rückkehr"**
- *Kurz-Info:* Selbstständige in der PKV zahlen den vollen Beitrag allein. Und zurück in die GKV? Fast unmöglich.
- *Deep-Dive:* Als Selbstständiger gibt es keinen Arbeitgeberzuschuss. Du zahlst den vollen Beitrag — bei einem Komfort-Tarif mit Krankentagegeld oft 800–1.000 €/Monat. Zudem: Wer einmal als Selbstständiger in der PKV ist und unter 55 bleibt, kommt praktisch nicht mehr in die GKV zurück. Die GKV akzeptiert nur Angestellte unter der JAEG — Selbstständigkeit schließt den Rückweg aus.

**EduCard 3: „Die PKV-Falle im Rentenalter"**
- *Kurz-Info:* Rentner in der GKV zahlen nur auf ihre Rente Beiträge — aber nur, wenn sie die 9/10-Regelung erfüllen. Wer das nicht tut, zahlt auf alles.
- *Deep-Dive:* Die KVdR gilt nur, wer in der zweiten Hälfte seines Berufslebens mindestens 9/10 der Zeit GKV-versichert war. Wer das nicht schafft (z.B. durch lange PKV-Phase), ist im Alter freiwillig gesetzlich versichert — und zahlt GKV-Beiträge auf die **gesamte** Einkommenssumme: Rente + Mieteinnahmen + Kapitalerträge. Beispiel: 2.000 € Rente + 1.000 € Mieteinnahmen = ~525 €/Monat GKV-Beitrag (17,5 % auf 3.000 €) statt ~350 € in der KVdR.

**Dynamische Trigger:**

| Bedingung | Typ | Text |
|---|---|---|
| `sabbaticalGeplant === true` AND PKV-Tendenz | caution | „Während deines Sabbaticals zahlst du in der PKV den vollen Beitrag ohne Arbeitgeberzuschuss. Das kann ~400 €/Monat mehr bedeuten." |
| `selbststaendigkeitGeplant === true` | info | „Als zukünftiger Selbstständiger trägst du den vollen PKV-Beitrag alleine. Kalkuliere mit 800–1.000 €/Monat für einen guten Tarif." |
| `erwarteteRente < 1800` (Jahresrente: Monatswert aus Formular × 12) | caution | „Deine erwartete Rente liegt unter dem GKV-Beitragshöchstsatz. Im Alter könnte die PKV günstiger sein als eine freiwillige GKV." |
| Teilzeit geplant AND berechnetes Jahresgehalt in Teilzeit < 77.400 | info | „Bei Teilzeit unter 77.400 € Jahresbrutto wirst du GKV-pflichtig — es sei denn, du lässt dich davon befreien. Das ist bindend!" |

**Neue Glossarbegriffe:** `KVdR`, `9/10-Regelung`, `Arbeitgeberzuschuss`, `Krankentagegeld`, `Beitragsrückerstattung (BRE)`

---

### Step `family` — Familienstand & Partner

**StepIntro:**
> „Ob dein Partner und Kinder kostenlos mitversichert sind oder nicht, kann den PKV/GKV-Vergleich um hunderte Euro pro Monat verschieben."

**EduCard 1: „Familienversicherung — der größte GKV-Vorteil"**
- *Kurz-Info:* Partner und Kinder ohne eigenes Einkommen sind in der GKV kostenlos mitversichert. In der PKV zahlt jeder seinen eigenen Beitrag.
- *Deep-Dive:* Die gesetzliche Familienversicherung gilt, wenn der Partner max. 505 €/Monat (6.060 €/Jahr, 2026) verdient und nicht selbst PKV-versichert ist. Kinder sind immer kostenlos mitversichert, solange sie kein eigenes Einkommen haben. In der PKV gibt es das nicht: Jeder Vertrag ist individuell. Ein PKV-Kindertarif kostet 150–250 €/Monat, ein Partner-Tarif 200–600 €/Monat.

**EduCard 2: „Das PKV/GKV-Mischpaar — wer zahlt was?"**
- *Kurz-Info:* Wenn ein Partner GKV, der andere PKV hat, hängt die Kinderversicherung vom Einkommen ab. Das ist komplizierter als es klingt.
- *Deep-Dive:* Bei gemischten Paaren gilt: Überschreitet der PKV-Versicherte die JAEG und verdient mehr als der GKV-Partner, kann das Kind nicht kostenlos in die GKV-Familienversicherung. Es muss entweder PKV-versichert (150–250 €/Monat) oder freiwillig GKV-Mitglied werden. Verdient der GKV-Partner mehr, greift die kostenlose Familienversicherung für das Kind.

**Dynamische Trigger:**

*Alle `partnerEinkommen`-Werte beziehen sich auf **Jahreswerte** (€/Jahr).*

| Bedingung | Typ | Text |
|---|---|---|
| Partner vorhanden AND `partnerEinkommen < 6060` (Jahreswert) AND `partnerVersicherung === 'gkv'` | success | „Dein Partner kann kostenlos in der GKV mitversichert werden. Das spart euch ~200–400 €/Monat gegenüber einer eigenen PKV." |
| `partnerVersicherung === 'pkv'` AND eigene Versicherung GKV | info | „Ihr seid ein gemischtes Paar. Die Kinderversicherung hängt davon ab, wer mehr verdient." |
| Heirat geplant AND `partnerVersicherung === 'gkv'` | info | „Nach der Heirat kann dein Partner unter bestimmten Bedingungen kostenlos in deine GKV-Familienversicherung wechseln." |

**Neue Glossarbegriffe:** `Familienversicherung`, `Minijob-Grenze`

---

### Step `familyPlanning` — Familienplanung & Kinder

**StepIntro:**
> „Geplante Kinder sind der Faktor mit dem größten finanziellen Hebel im PKV/GKV-Vergleich. Jedes Kind in der PKV kostet extra — in der GKV oft nichts."

**EduCard 1: „Was kostet ein Kind in PKV vs. GKV?"**
- *Kurz-Info:* In der GKV ist jedes Kind kostenlos mitversichert. In der PKV zahlst du pro Kind einen eigenen Beitrag — für 20 Jahre und länger.
- *Deep-Dive:* Ein guter PKV-Kindertarif (Komfort-Niveau) kostet 150–250 €/Monat. Bei zwei Kindern wären das 300–500 €/Monat zusätzlich — also 3.600–6.000 €/Jahr. Über 20 Jahre: 72.000–120.000 € für zwei Kinder allein in PKV-Beiträgen. In der GKV: 0 €, solange die Eltern GKV-versichert sind.

**EduCard 2: „Elternzeit in der PKV — was passiert mit dem Beitrag?"**
- *Kurz-Info:* Während der Elternzeit entfällt der Arbeitgeberzuschuss komplett. Du trägst den vollen PKV-Beitrag selbst oder wechselst temporär in den Basistarif.
- *Deep-Dive:* In der Elternzeit (auch während des Elterngeld-Bezugs) entfällt der Arbeitgeberzuschuss vollständig — du zahlst 100 % des PKV-Beitrags aus eigener Tasche. Bei 700 €/Monat Beitrag bedeutet das 700 € statt vorher 350 € selbst. Als GKV-Versicherter bist du während des Elterngeld-Bezugs beitragsfrei mitversichert, wenn dein Partner in der GKV ist. PKV-Versicherte können temporär in den Basistarif wechseln (~400–500 €/Monat), der nach der Elternzeit wieder verlassen werden kann.

**Dynamische Trigger:**

| Bedingung | Typ | Text |
|---|---|---|
| `geplanteKinder >= 1` AND PKV-Tendenz | caution | „Mit 1 geplantem Kind fallen in der PKV ~150–250 €/Monat Mehrkosten an. Das Modell berücksichtigt das in der Berechnung." |
| `geplanteKinder >= 2` | warning | „2+ Kinder in der PKV bedeuten 300–500 €/Monat Mehrkosten gegenüber der GKV. Das ist oft der entscheidende Faktor gegen die PKV." |
| Elternzeit geplant AND PKV-Tendenz | caution | „Während der Elternzeit entfällt der Arbeitgeberzuschuss vollständig. Du zahlst den vollen PKV-Beitrag aus eigener Tasche." |

**Neue Glossarbegriffe:** `Basistarif (PKV)`, `Elterngeld`, `Beitragsfreiheit in der GKV`

---

### Step `health` — Gesundheit & PKV-Präferenzen

**StepIntro:**
> „Die PKV schaut genau hin, bevor sie dich aufnimmt. Vorerkrankungen können deinen Beitrag dauerhaft erhöhen — oder eine Aufnahme unmöglich machen."

**EduCard 1: „Die PKV-Gesundheitsprüfung"**
- *Kurz-Info:* Du musst der PKV alle Erkrankungen der letzten 5–10 Jahre offenlegen. Verschwiegenes kann zur Vertragskündigung führen.
- *Deep-Dive:* Die Gesundheitsprüfung ist keine Formalität. PKV-Anbieter fragen detailliert nach: Rückenprobleme, psychische Erkrankungen, Bluthochdruck, Diabetes, Übergewicht — alles zählt. Folgen: Risikozuschläge (z.B. +30 % Aufschlag dauerhaft), Leistungsausschlüsse für bestimmte Bereiche oder komplette Ablehnung. Die GKV hingegen muss jeden aufnehmen — unabhängig vom Gesundheitszustand, ohne Aufpreis.

**EduCard 2: „PKV-Leistungen: Das Baukastensystem"**
- *Kurz-Info:* In der PKV wählst du dein Leistungsniveau selbst — von der Grundversorgung bis zum Chefarzt-Einzelzimmer.
- *Deep-Dive:* Die GKV bietet „ausreichende und wirtschaftliche" Versorgung — der Gesetzgeber bestimmt das und kann es kürzen. Die PKV garantiert vertraglich: Was du bei Abschluss vereinbarst, bleibt — Leistungen dürfen vom Versicherer nicht einseitig gestrichen werden. Chefarztbehandlung bedeutet: Du wirst immer vom leitenden Arzt behandelt. Einzelzimmer: maximale Ruhe und Privatsphäre. Ein Tarif mit Chefarzt + Einzelzimmer + Heilpraktiker ist ~150–250 €/Monat teurer als ein Basismodell.

**Dynamische Trigger:**

*Vorerkrankungs-Kategorien aus `step5Schema.vorerkrankungenKategorien`: `'herz-kreislauf' | 'diabetes' | 'ruecken-gelenke' | 'psyche' | 'sonstige'`*

| Bedingung | Typ | Text |
|---|---|---|
| `vorerkrankungenKategorien.length > 0` | warning | „Vorerkrankungen können zu Risikozuschlägen oder Leistungsausschlüssen führen. Rechne mit 20–50 % Aufschlag auf den Standardbeitrag." |
| `gesundheitszustand === 'eingeschraenkt' \|\| 'chronisch'` | warning | „Bei eingeschränktem Gesundheitsstatus ist eine PKV-Aufnahme schwierig. Die GKV muss dich aufnehmen — ohne Aufpreis." |
| Alle PKV-Leistungspräferenzen false (chefarzt, einzelzimmer, heilpraktiker, etc.) | info | „Ohne Zusatzleistungen nähert sich die PKV einer erweiterten GKV an. Überlege, welche Leistungen dir wirklich wichtig sind." |
| `alter <= 35` AND `vorerkrankungenKategorien.length === 0` AND `gesundheitsStatus === 'sehr_gut'` | success | „Ohne Vorerkrankungen und mit gutem Gesundheitsstatus hast du gute Chancen auf PKV-Aufnahme ohne Zuschläge." |

**Neue Glossarbegriffe:** `Risikozuschlag`, `Leistungsausschluss`, `Chefarztbehandlung`

---

### Step `preferences` — Leistungswünsche & Tarifwahl

**StepIntro:**
> „Der Tarif bestimmt nicht nur deine Leistungen, sondern auch deine finanzielle Flexibilität. Selbstbeteiligung und Beitragsentlastung sind die mächtigsten Stellschrauben."

**EduCard 1: „Basis, Komfort, Premium — was steckt dahinter?"**
- *Kurz-Info:* Basis deckt das Notwendige. Premium bringt maximalen Komfort. Die Unterschiede liegen nicht nur im Preis.
- *Deep-Dive:*
  - **Basis (~250–400 €/Monat, 30-Jähriger):** Ambulant, stationär, Zahnarzt auf GKV-Niveau. Kein Chefarzt, kein Einzelzimmer. Gut für: Junge Gesunde, die primär die PKV-Systematik wollen.
  - **Komfort (~400–600 €/Monat):** Chefarzt + Zweibettzimmer, Heilpraktiker, bessere Zahnarzt-Erstattung. Gut für: Die meisten Wechsler.
  - **Premium (~600–900 €/Monat):** Einzelzimmer, weltweiter Schutz, keine Selbstbeteiligung, schnelle Facharzttermine. Gut für: Vielreisende, Familienversorger mit Anspruch auf maximale Absicherung.

**EduCard 2: „Selbstbeteiligung — der Hebel für günstigere Beiträge"**
- *Kurz-Info:* Wer bereit ist, kleine Arztkosten selbst zu tragen, kann seinen Monatsbeitrag deutlich senken.
- *Deep-Dive:* Eine Selbstbeteiligung von 600 €/Jahr kann den Monatsbeitrag um 50–150 € senken. Du übernimmst die kleinen Rechnungen selbst, die PKV springt bei teuren Fällen ein. Wichtig: Die Selbstbeteiligung gilt pro Person — nicht gemeinsam für Kinder. Kombiniert mit BRE (Beitragsrückerstattung) ergibt sich oft ein attraktives Modell: Wer ein Jahr lang keine Leistungen abruft, bekommt 1–3 Monatsbeiträge zurück.

**EduCard 3: „Beitragsentlastungstarif — Investition in die Zukunft"**
- *Kurz-Info:* Du zahlst jetzt etwas mehr — damit dein Beitrag im Rentenalter deutlich niedriger ist.
- *Deep-Dive:* Der BE-Tarif ist ein Zusatzbaustein: Du zahlst heute z.B. 30–80 €/Monat extra, baust Kapital auf, das ab Renteneintritt deinen PKV-Beitrag reduziert — oft um 200–400 €/Monat. Besonders sinnvoll, wenn du heute gut verdienst und im Alter mit weniger Einkommen rechnest. Wer keinen BE-Tarif hat, zahlt die volle PKV-Prämie aus der Rente.

**Dynamische Trigger:**

*Das Feld für BRE-Erwartung heißt im Schema: `breErwartung` (Zahl, 10–100 als Prozentwert).*

| Bedingung | Typ | Text |
|---|---|---|
| `tariffLevel === 'premium'` AND `geplanteKinder >= 1` | caution | „Premium-Tarif + PKV-Kinder-Beiträge summieren sich schnell auf 1.000 €+/Monat. Prüfe, ob Komfort für dich ausreicht." |
| `selbstbeteiligung > 0` AND `vorerkrankungenKategorien.length > 0` | caution | „Mit Vorerkrankungen kann hohe Selbstbeteiligung teuer werden — du zahlst öfter aus eigener Tasche." |
| Kein BE-Tarif ausgewählt AND `alter < 35` | info | „Unter 35 ist ein Beitragsentlastungstarif besonders günstig. Je früher, desto mehr Kapital baust du auf." |
| `breErwartung > 70` AND `vorerkrankungenKategorien.length > 0` | caution | „Hohe BRE-Erwartung bei Vorerkrankungen ist unrealistisch — du wirst die PKV öfter nutzen." |

**Neue Glossarbegriffe:** `Selbstbeteiligung`, `Beitragsentlastungstarif`, `Beitragsrückerstattung (BRE)`

---

### Step `scenarios` — Szenarien & Risikofälle

**StepIntro:**
> „Das Leben verläuft selten nach Plan. Wie sich PKV und GKV bei Arbeitslosigkeit, Scheidung oder schwerer Krankheit verhalten, unterscheidet sich dramatisch."

**EduCard 1: „Arbeitslosigkeit — der kritischste PKV-Moment"**
- *Kurz-Info:* Wer arbeitslos wird und PKV hat, zahlt plötzlich den vollen Beitrag aus eigener Tasche — das Jobcenter zahlt oft nur den Mindestbetrag.
- *Deep-Dive:* Bei Arbeitslosigkeit (ALG I) übernimmt die Bundesagentur für Arbeit den GKV-Beitrag vollständig. Bei PKV-Versicherten zahlt die BA nur den Mindestbeitrag des GKV-Basistarifs (~400–500 €/Monat) — das ist meist deutlich weniger als der tatsächliche PKV-Beitrag. Die Differenz muss selbst aufgebracht werden. Bei länger andauernder Arbeitslosigkeit (Bürgergeld) wird man in die GKV zwangsüberführt — die PKV ruht dann, Altersrückstellungen bleiben aber erhalten.

**EduCard 2: „Scheidung — wenn die Familienversicherung wegfällt"**
- *Kurz-Info:* GKV-Mitglieder verlieren bei Scheidung die Familienversicherung des Partners sofort. Für PKV-Versicherte ändert sich der Beitrag weniger.
- *Deep-Dive:* Wer über den Partner familienversichert war und sich scheiden lässt, muss sofort eine eigene Versicherung abschließen. Als GKV-Mitglied ist das unkompliziert — einfach einer Kasse beitreten. Als früherer PKV-Mitversicherter kann eine neue PKV teuer oder bei Vorerkrankungen schwierig werden. Im Scheidungsfall gibt es ein Sonderkündigungsrecht für PKV-Verträge.

**EduCard 3: „Schwere Krankheit — wer schützt dich besser?"**
- *Kurz-Info:* Beide Systeme leisten bei schwerer Krankheit — aber die PKV leistet schneller und umfassender. Die GKV ist das sichere Netz.
- *Deep-Dive:* Bei schwerer Erkrankung bietet die PKV Vorteile: sofortige Facharzttermine ohne Wartelisten, Chefarztbehandlung, modernste Methoden (auch Off-Label). Die GKV genehmigt teure Behandlungen oft erst nach Antragsverfahren. Aber: In der GKV kannst du nicht wegen Krankheit gekündigt oder teurer gemacht werden. Nachträgliche Leistungsverbesserungen in der PKV (nach Vertragsbeginn) unterliegen erneut der Gesundheitsprüfung.

**Dynamische Trigger:**

*„Mehrere Szenarien" = 2 oder mehr Checkboxen aus `arbeitslosigkeit`, `scheidung`, `schwerKrank`, `gehaltsstagnation` aktiviert.*

| Bedingung | Typ | Text |
|---|---|---|
| `arbeitslosigkeit === true` AND PKV-Tendenz | warning | „In der Arbeitslosigkeit zahlt die BA nur den GKV-Mindestbeitrag zur PKV. Die Differenz zu deinem Tarif (~300 €+) trägst du selbst." |
| `scheidung === true` AND Partner GKV-familienversichert | caution | „Bei Scheidung endet die GKV-Familienversicherung sofort. Du brauchst innerhalb von 3 Monaten eine eigene Versicherung." |
| `schwerKrank === true` AND `vorerkrankungenKategorien.length > 0` | info | „Bei bestehenden Risiken ist die GKV das sicherere Netz — keine Kündigung, kein Aufschlag wegen Krankheit." |
| Mindestens 2 Szenarien aktiv | caution | „Du hast mehrere Risikofälle ausgewählt. Das Modell berechnet den kumulativen Effekt — das kann das Ergebnis stark verändern." |

**Neue Glossarbegriffe:** `ALG I / ALG II`, `Bürgergeld`, `Sonderkündigungsrecht`

---

### Results-Seite — `ResultsEduSection`

**Konzept:** Dynamisch generierte Top-3-Faktoren, die erklären warum das Ergebnis so ausfällt. Erscheint direkt unter dem Haupt-Ergebnistitel.

```
┌─────────────────────────────────────────────────────┐
│  💡 Das steckt hinter deinem Ergebnis               │
├─────────────────────────────────────────────────────┤
│  1. Familienversicherung spart 4.800 €/Jahr         │
│     → Du hast 2 geplante Kinder + Partner in GKV    │
│     [Mehr erfahren → Schritt Familienplanung]       │
├─────────────────────────────────────────────────────┤
│  2. Sabbatical-Risiko: PKV kostet 8.400 € extra     │
│     → 12 Monate ohne AG-Zuschuss bei PKV-Beitrag    │
│     [Mehr erfahren → Schritt Karriereplanung]       │
├─────────────────────────────────────────────────────┤
│  3. Rentenalter: Freiwillige GKV auf Kapitalerträge  │
│     → Mieteinnahmen werden GKV-beitragspflichtig    │
│     [Mehr erfahren → Schritt Karriereplanung]       │
└─────────────────────────────────────────────────────┘
```

**Engine-Funktion `getTopEduFactors()`:**

```typescript
// src/engine/eduFactors.ts
export function getTopEduFactors(
  result: ComparisonResult,
  formData: FormData
): EduFactor[] {
  const factors: EduFactor[] = [];

  // Jeder potenzielle Faktor wird berechnet:
  // annualImpactEur = positiv → GKV-Vorteil in €/Jahr
  // annualImpactEur = negativ → PKV-Vorteil in €/Jahr

  // Faktor 1: Familienversicherung
  if (formData.geplanteKinder > 0 && /* GKV-Bedingungen */) {
    factors.push({
      title: `Familienversicherung spart ${kinderKosten}€/Jahr`,
      explanation: `${formData.geplanteKinder} Kinder in PKV kosten ${kinderKosten}€/Jahr — in GKV kostenlos.`,
      annualImpactEur: kinderKosten,
      stepId: 'familyPlanning',
    });
  }

  // Weitere Faktoren: Sabbatical, Rentenfalle, Vorerkrankungen, etc.
  // (vollständige Liste in Implementierungsplan)

  // Sortierung: Betrag absteigend (größter Hebel zuerst)
  factors.sort((a, b) => Math.abs(b.annualImpactEur) - Math.abs(a.annualImpactEur));

  // Fallback: Wenn weniger als 3 Faktoren vorliegen → alle zurückgeben (kein Padding)
  return factors.slice(0, 3);
}
```

**Deep-Link-Navigation:**

```typescript
// In ResultsEduSection.tsx
const handleEduLink = (stepId: string) => {
  // Navigiert zurück zum Wizard-Step
  // showResults wird im WizardSlice auf false gesetzt
  goToStep(getStepIndex(stepId, rechnerModus));
};
```

Ein „Zurück zu den Ergebnissen"-Button erscheint in `WizardNavigation` wenn `completedSteps.length === totalSteps` — d.h. wenn der Nutzer bereits alle Steps abgeschlossen hatte.

---

## Zentrales Glossar

Datei: `src/i18n/glossary.ts` — exportiert `GLOSSARY: Record<string, GlossaryEntry>`.

```typescript
interface GlossaryEntry {
  term: string;       // Anzeigename
  short: string;      // 1-Satz-Definition (für Tooltip-Vorschau)
  long: string;       // Vollständige Erklärung (für Modal)
  learnMore?: string; // Optionaler Link zu weiterführenden Infos
}
```

**Vollständige Glossareinträge:**

| Begriff (Key) | Kurz-Definition |
|---|---|
| `JAEG` | Jahresarbeitsentgeltgrenze. 2026: 77.400 €/Jahr brutto. Nur Angestellte darüber dürfen in die PKV wechseln. |
| `Altersrueckstellungen` | Angespartes Kapital in der PKV, das im Alter die Prämien drückt. Beim Anbieterwechsel nur als Portabilitätsbetrag (§ 204 VVG, ab 2009) übertragbar — oft deutlich weniger als das Gesamtguthaben. |
| `Versicherungspflichtgrenze` | Synonym für JAEG. |
| `Beihilfe` | Staatliche Kostenbeteiligung für Beamte (50–80 % der Krankheitskosten). PKV deckt den Rest — deshalb ist PKV für Beamte fast immer günstiger. |
| `KVdR` | Krankenversicherung der Rentner. Günstige GKV-Mitgliedschaft im Rentenalter — nur mit der 9/10-Regelung zugänglich. |
| `9/10-Regelung` | Wer in der zweiten Hälfte des Berufslebens min. 9/10 der Zeit GKV-versichert war, kommt in die KVdR. |
| `Arbeitgeberzuschuss` | Der Arbeitgeber zahlt zur PKV-Prämie max. 50 % (2026: max. 421,76 €/Monat). Entfällt bei Sabbatical, Elternzeit, Selbstständigkeit. |
| `Krankentagegeld` | PKV-Zusatzbaustein, der Einkommensausfall bei Krankheit ab dem X. Tag kompensiert. Für Selbstständige essentiell. |
| `Beitragsrueckerstattung` | PKV zahlt 1–3 Monatsbeiträge zurück, wenn im Jahr keine Leistungen abgerufen wurden. Lohnt sich nur bei guter Gesundheit. |
| `Familienversicherung` | Kostenlose Mitversicherung von Partner und Kindern in der GKV — sofern Einkommensgrenzen eingehalten werden. |
| `MinijobGrenze` | 2026: 505 €/Monat (6.060 €/Jahr). Partner, die max. so viel verdienen, können kostenlos GKV-mitversichert werden. |
| `Risikozuschlag` | Prozentualer Aufschlag auf den PKV-Beitrag wegen Vorerkrankungen. Gilt dauerhaft. |
| `Leistungsausschluss` | Die PKV versichert eine bestimmte Erkrankung/Körperregion nicht — bei Vorerkrankungen möglich. |
| `Chefarztbehandlung` | Garantie, immer vom leitenden Arzt (Chefarzt) behandelt zu werden — PKV-Zusatzleistung. |
| `Basistarif` | Gesetzlich vorgeschriebener Minimaltarif jeder PKV. Maximal so teuer wie der GKV-Höchstbeitrag. Temporär wählbar (z.B. Elternzeit). |
| `Selbstbeteiligung` | Selbst getragener Eigenanteil an Arztkosten pro Jahr. Senkt den Monatsbeitrag. |
| `Beitragsentlastungstarif` | PKV-Zusatzbaustein: Höhere Prämie heute, niedrigere Prämie im Rentenalter durch angesparte Rücklage. |
| `BeitragsfreiheitGKV` | Während des Elterngeld-Bezugs sind GKV-Versicherte beitragsfrei mitversichert (wenn Partner in GKV). PKV-Versicherte erhalten diese Vergünstigung nicht automatisch. |
| `ALG` | Arbeitslosengeld I (beitragsfinanziert, 12–24 Monate) und ALG II / Bürgergeld (staatliche Grundsicherung). |
| `Buergergeld` | Staatliche Grundsicherung (früher Hartz IV/ALG II). PKV-Versicherte werden in die GKV zwangsüberführt — PKV ruht, Altersrückstellungen bleiben. |
| `Sonderkuendigungsrecht` | Recht zur außerordentlichen PKV-Kündigung bei bestimmten Lebensereignissen (Scheidung, Arbeitslosigkeit, Heirat). |
| `Elterngeld` | Staatliche Leistung nach Geburt eines Kindes. GKV: beitragsfreie Mitversicherung bei GKV-Partner. PKV: kein Beitragszuschuss vom Staat, voller Beitrag selbst zu tragen. |

---

## Implementierungsreihenfolge

1. **Typen anlegen:** `src/types/edu.ts` mit `EduTrigger`, `EduFactor`, `GlossaryEntry`
2. **Glossar-Daten:** `src/i18n/glossary.ts` mit allen Einträgen
3. **Komponenten bauen:** `StepIntro`, `EduCard`, `GlossaryTerm`, `GlossaryModal`, `ContextualAlert`
4. **Trigger-Engine:** `src/engine/eduTriggers.ts` mit Trigger-Funktionen pro Step
5. **`getStepIndex()`-Hilfsfunktion:** In `step-config.ts` ergänzen
6. **Content einpflegen:** Alle Step-Komponenten mit `StepIntro` und `EduCard`-Instanzen erweitern
7. **Dynamische Trigger integrieren:** `ContextualAlert`-Logik in jeden Step einbauen
8. **`GlossaryTerm`-Wrapper:** Fachbegriffe in bestehenden Texten und neuen EduCards wrappen
9. **`getTopEduFactors()`-Engine:** `src/engine/eduFactors.ts` implementieren
10. **`ResultsEduSection`:** Komponente + Deep-Link-Navigation einbauen
11. **`edukativ.md` aktualisieren:** Mit dem finalen, erweiterten Inhalt synchronisieren

---

## Abgrenzung / Out of Scope

- Kein Lernfortschritt-System (erstmals ausgeklappt vs. schon bekannt) — kann in v2 ergänzt werden
- Keine Sidebar-Variante — ausschließlich Inline-Progressive-Disclosure
- Keine externe Datenquelle für Glossar — alles statisch in `src/i18n/glossary.ts`
- Keine Mehrsprachigkeit — nur Deutsch
- Paar-Modus erhält dieselben EduCard-Inhalte wie Einzel-Modus; keine separaten Texte
