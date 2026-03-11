# Gesamtheitliche PKV-Betrachtung fuer Paare

## Problemstellung

Der aktuelle Rechner betrachtet nur eine Einzelperson. Bei verheirateten Paaren mit (geplanten) Kindern ist eine isolierte Betrachtung unzureichend, da:

- **GKV-Familienversicherung:** Partner und Kinder sind beitragsfrei mitversichert (sofern der GKV-Partner die Einkommensgrenzen einhaelt)
- **PKV-Kinderbeitraege:** Jedes Kind braucht einen eigenen PKV-Tarif (~100-150 EUR/Monat)
- **Erwerbsunterbrechung der Mutter:** Elternzeit, Teilzeit-Rueckkehr, ggf. Unterschreitung der JAEG -> Rueckkehr in die GKV moeglich
- **Mischkonstellationen:** GKV-Partner + PKV-Partner haben komplexe Wechselwirkungen bei der Familienversicherung

---

## Einstieg: Berechnungsmodus-Auswahl

Bevor der Wizard startet, waehlt der Endnutzer auf einer Einstiegsseite den Berechnungsmodus:

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   Wie moechten Sie die Berechnung durchfuehren?             │
│                                                             │
│   ┌─────────────────────┐   ┌─────────────────────────┐    │
│   │  👤 Nur fuer mich   │   │  👫 Fuer uns als Paar   │    │
│   │                     │   │                         │    │
│   │  Berechnung nur     │   │  Berechnung fuer beide  │    │
│   │  fuer Ihre eigene   │   │  Partner inkl. Kinder   │    │
│   │  Versicherungs-     │   │  und Familienplanung.   │    │
│   │  situation.         │   │  Beruecksichtigt Eltern-│    │
│   │                     │   │  zeit, Teilzeit und      │    │
│   │                     │   │  Familienversicherung.   │    │
│   └─────────────────────┘   └─────────────────────────┘    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Auswahl "Nur fuer mich"
- Der Wizard laeuft exakt wie bisher (Steps 1-8)
- Keine Aenderung an der bestehenden Berechnung
- Ergebnis: Einzelperson GKV vs. PKV Vergleich

### Auswahl "Fuer uns als Paar"
- Der Wizard wird um Partner-spezifische Eingaben erweitert
- Die Berechnung wird gemaess Idee 1 oder Idee 2 durchgefuehrt (je nach Implementierungstiefe)
- Ergebnis: Haushalts-Gesamtbetrachtung mit Konstellationsvergleich

### Technische Umsetzung der Modus-Auswahl
- Neues Zustand-Feld im Store: `berechnungsModus: 'einzel' | 'paar'`
- Wird vor Step 1 abgefragt (eigene Seite oder als Step 0)
- Steuert:
  - Welche Wizard-Steps angezeigt werden (bei "paar" kommen Partner-Steps dazu)
  - Welche Berechnungslogik ausgefuehrt wird (Einzel vs. Paar-Engine)
  - Welche Ergebnisseite angezeigt wird (einfacher Vergleich vs. Konstellationsmatrix)
- Der Nutzer kann den Modus jederzeit ueber einen Toggle in der Navigation wechseln (Wizard wird dann zurueckgesetzt auf Step 1)

---

## Idee 1: Paar-Modus mit paralleler Doppelprojektion

### Konzept

Der Rechner erhaelt einen neuen Modus: **"Paar-Betrachtung"**. Statt nur Person A zu berechnen, werden beide Partner als vollstaendige Profile erfasst und **4 Konstellationen** parallel berechnet:

| Konstellation | Partner A | Partner B |
|---|---|---|
| 1 | GKV | GKV |
| 2 | PKV | GKV |
| 3 | GKV | PKV |
| 4 | PKV | PKV |

### Wizard-Erweiterung im Paar-Modus

Waehlt der Nutzer "Fuer uns als Paar", wird der Wizard wie folgt erweitert:

```
BESTEHENDE STEPS (angepasst):
  Step 1:  Persoenliche Daten     -> Wird zu "Ihre persoenlichen Daten"
  Step 2:  Karriereplanung        -> Wird zu "Ihre Karriereplanung"

NEUE PARTNER-STEPS:
  Step 3:  Partner - Persoenliche Daten
           - Alter, Geschlecht, Berufsstatus, Einkommen
           - Aktuelle Versicherung (GKV/PKV)
  Step 4:  Partner - Karriereplanung
           - Gehaltsentwicklung
           - Renteneintrittsalter
           - Sabbatical/Teilzeit-Plaene

BESTEHENDE STEPS (unveraendert):
  Step 5:  Familie (Kinder, Familienstand)
  Step 6:  Familienplanung (geplante Kinder + Elternzeit)
           -> NEU: "Wer nimmt Elternzeit?" (Partner A / Partner B / beide)
           -> NEU: "Wer kehrt in Teilzeit zurueck?"

NEUE PARTNER-HEALTH-STEPS:
  Step 7:  Gesundheit Partner A (bestehend)
  Step 8:  Gesundheit Partner B
           - Gesundheitszustand, Vorerkrankungen, Raucher
           - BRE-Erwartung (fuer PKV-Szenarien des Partners)

BESTEHENDE STEPS:
  Step 9:  Leistungspraeferenzen (gelten fuer den Haushalt)
  Step 10: Finanzen (Haushaltsperspektive)
  Step 11: Szenarien
```

### Berechnungslogik

**Fuer jede der 4 Konstellationen wird pro Jahr berechnet:**

1. **Beitraege Partner A** (GKV oder PKV, je nach Konstellation)
2. **Beitraege Partner B** (GKV oder PKV, je nach Konstellation)
3. **Kinderbeitraege** mit Familienversicherungs-Check:
   - Wenn mindestens ein Elternteil GKV und Einkommensgrenzen eingehalten: Kinder = familienversichert (0 EUR)
   - Wenn beide PKV oder GKV-Partner ueber Grenze: Kinder = eigene PKV-Tarife
4. **Familienversicherungs-Check fuer den Partner selbst:** Ist der nicht-erwerbstaetige Partner (z.B. waehrend Elternzeit) ueber den GKV-Partner familienversicherbar?
5. **Haushaltsnetto-Differenz:** Gesamte Versicherungskosten beider Partner + Kinder, abzueglich Steuervorteile

### Familienversicherungs-Pruefung (Kernlogik)

Die Familienversicherung ist das zentrale Element, das die Paar-Betrachtung so wichtig macht. Pro Jahr wird folgende Pruefung durchgefuehrt:

```
FAMILIENVERSICHERUNG KINDER:
├── Ist mindestens ein Elternteil GKV-versichert?
│   ├── Nein -> Kinder brauchen eigene PKV-Tarife
│   └── Ja -> Weiter pruefen:
│       ├── Ist der andere Elternteil PKV-versichert?
│       │   ├── Nein (beide GKV) -> Kinder familienversichert (0 EUR)
│       │   └── Ja -> Einkommensvergleich:
│       │       ├── PKV-Elternteil verdient MEHR als GKV-Elternteil
│       │       │   UND PKV-Elternteil ueber JAEG?
│       │       │   ├── Ja -> Kinder NICHT familienversicherbar
│       │       │   │         -> Kinder brauchen eigene PKV
│       │       │   └── Nein -> Kinder familienversichert (0 EUR)
│       │       └── PKV-Elternteil verdient WENIGER als GKV-Elternteil
│       │           -> Kinder familienversichert (0 EUR)

FAMILIENVERSICHERUNG PARTNER:
├── Partner erwerbstaetig?
│   ├── Ja -> Eigene Versicherungspflicht, keine Familienversicherung
│   └── Nein (Elternzeit/Hausfrau/Hausmann):
│       ├── Partner war vorher GKV-pflichtversichert?
│       │   └── Ja -> Beitragsfrei waehrend Elternzeit (GKV)
│       ├── Partner war vorher PKV-versichert?
│       │   └── Ja -> Voller PKV-Beitrag ohne AG-Zuschuss
│       └── Partner Einkommen < 505 EUR/Monat?
│           └── Ja -> Familienversicherung ueber GKV-Partner moeglich
```

### Konkretes Rechenbeispiel

**Paar:** Er 35, Angestellt, 75.000 EUR. Sie 33, Angestellt, 48.000 EUR. 2 Kinder geplant (2028, 2031). Sie plant je 14 Monate Elternzeit, dann Teilzeit 60% bis Kind in der Schule.

**Konstellation B (Er PKV, Sie GKV):**

```
Jahr  Er (PKV)    Sie (GKV)       Kinder          Haushalt/Monat
──────────────────────────────────────────────────────────────────
2026  550 EUR     380 EUR         -               930 EUR
2027  567 EUR     388 EUR         -               955 EUR
2028  585 EUR     0 EUR (EZ)      0 EUR (FamV?)   585 EUR *
2029  603 EUR     185 EUR (TZ60%) 0 EUR (FamV?)   788 EUR *
2030  621 EUR     189 EUR (TZ60%) 0 EUR (FamV?)   810 EUR *
2031  640 EUR     0 EUR (EZ)      0 EUR (FamV?)   640 EUR *
2032  659 EUR     195 EUR (TZ60%) 0 EUR (FamV?)   854 EUR *
2034  699 EUR     340 EUR (VZ)    0 EUR (FamV?)   1.039 EUR *

* ACHTUNG: Er (PKV) verdient mehr als Sie (GKV) UND liegt ueber JAEG
  -> Familienversicherung der Kinder greift NICHT
  -> Kinder brauchen eigene PKV: +200 EUR/Monat (2 Kinder)
  -> Tatsaechliche Haushaltskosten 2029: 788 + 200 = 988 EUR
```

**Konstellation C (Er GKV, Sie PKV):**

```
Jahr  Er (GKV)    Sie (PKV)       Kinder          Haushalt/Monat
──────────────────────────────────────────────────────────────────
2026  380 EUR     480 EUR         -               860 EUR
2027  388 EUR     494 EUR         -               882 EUR
2028  396 EUR     494 EUR (EZ!)   0 EUR (FamV)    890 EUR **
2029  404 EUR     494 EUR (TZ!)   0 EUR (FamV)    898 EUR
2031  420 EUR     494 EUR (EZ!)   0 EUR (FamV)    914 EUR **

** Sie zahlt in Elternzeit den VOLLEN PKV-Beitrag ohne AG-Zuschuss!
   Aber: Kinder sind ueber Ihn (GKV) familienversichert = 0 EUR
   Elternzeit-Mehrkosten Sie: 14 Monate x 494 EUR AG-Anteil = 6.916 EUR
```

**Konstellation A (beide GKV):**

```
Jahr  Er (GKV)    Sie (GKV)       Kinder          Haushalt/Monat
──────────────────────────────────────────────────────────────────
2026  380 EUR     380 EUR         -               760 EUR
2028  396 EUR     0 EUR (EZ)      0 EUR (FamV)    396 EUR
2029  404 EUR     185 EUR (TZ)    0 EUR (FamV)    589 EUR
2034  440 EUR     340 EUR (VZ)    0 EUR (FamV)    780 EUR

Kinder sind IMMER familienversichert. Kein Einkommens-Check noetig.
```

**Ergebnis-Uebersicht (Gesamtkosten ueber 35 Jahre):**

| Konstellation | Gesamtkosten | Kinder-Zusatzkosten | Elternzeit-Luecke | Rang |
|---|---|---|---|---|
| A (beide GKV) | 485.000 EUR | 0 EUR | 0 EUR | 1 |
| B (Er PKV, Sie GKV) | 540.000 EUR | 48.000 EUR | 0 EUR | 3 |
| C (Er GKV, Sie PKV) | 520.000 EUR | 0 EUR | 13.800 EUR | 2 |
| D (beide PKV) | 620.000 EUR | 48.000 EUR | 13.800 EUR | 4 |

### Darstellung auf der Ergebnisseite

- **Konstellationsvergleich:** 4 Saeulen nebeneinander (Gesamtkosten ueber Laufzeit), farblich hervorgehoben welche am guenstigsten ist
- **Empfehlung:** "Optimale Konstellation fuer Ihren Haushalt: Partner A in GKV, Partner B in GKV"
- **Detailansicht pro Konstellation:** Klappbar, zeigt die jaehrliche Aufschluesselung wie bisher (aber fuer den gesamten Haushalt)
- **Timeline-Chart:** Gestapeltes Flaechendiagramm mit Kosten beider Partner + Kinder uebereinander
- **Warnhinweise:** Automatisch generierte Hinweise zu Familienversicherungs-Luecken, Elternzeit-Mehrkosten, JAEG-Schwellen
- **Break-Even-Matrix:** Zeigt fuer jede Konstellation, ab welchem Jahr sich die Entscheidung "lohnt" bzw. teurer wird

### Was das technisch bedeutet

**Neues Datenmodell:**
```typescript
interface PaarFormData {
  modus: 'einzel' | 'paar';
  personA: AllFormData;          // Bestehendes Datenmodell
  personB: PartnerFormData;      // Neues Partner-Datenmodell
  familienplanung: FamilienplanungPaar;  // Erweitert: Wer nimmt Elternzeit?
}

interface PartnerFormData {
  personal: PersonalData;        // Alter, Geschlecht, Beruf, Einkommen
  career: CareerData;            // Gehaltsentwicklung, Rente
  health: HealthData;            // Gesundheit, BRE
}

interface FamilienplanungPaar {
  geplanteKinder: GeplantesKindPaar[];
}

interface GeplantesKindPaar {
  geplantesJahr: number;
  elternzeitPersonA: number;     // Monate Elternzeit Person A
  elternzeitPersonB: number;     // Monate Elternzeit Person B
  teilzeitPersonA: boolean;      // Person A in Teilzeit nach Elternzeit?
  teilzeitPersonB: boolean;      // Person B in Teilzeit nach Elternzeit?
  teilzeitProzentA: number;
  teilzeitProzentB: number;
  teilzeitDauerJahreA: number;   // Wie lange Teilzeit Person A?
  teilzeitDauerJahreB: number;   // Wie lange Teilzeit Person B?
}
```

**Berechnungs-Engine:**
- Neue Funktion `calculatePaarProjection(paarData, scenario)` die intern 4x `calculateProjection()` aufruft
- Familienversicherungs-Engine wird komplett neu geschrieben (Einkommensvergleich beider Partner pro Jahr)
- Lebensphasen-Builder wird fuer beide Partner parallel ausgefuehrt

**UI-Aenderungen:**
- Neuer Einstiegsscreen (Modus-Auswahl)
- 3-4 zusaetzliche Wizard-Steps fuer Partner-Profil
- Neue Ergebnisseite mit Konstellationsvergleich
- Angepasste Charts (gestapelte Flaechen statt einfache Linien)

### Vorteile
- Vollstaendiges Bild aller Optionen fuer den Haushalt
- Beruecksichtigt Wechselwirkungen (Familienversicherung, Einkommensrelation, JAEG-Pruefung)
- Identifiziert die tatsaechlich guenstigste Kombination
- Einzelmodus bleibt fuer Alleinstehende erhalten

### Nachteile
- Hoher Entwicklungsaufwand
- Viele zusaetzliche Eingabefelder (Nutzer muss Partner-Daten kennen)
- Komplexere Ergebnisdarstellung (4 Konstellationen koennten ueberfordern)
- Fehlerquellen: Mehr Eingaben = mehr Validierungslogik

### Aufwand
- Hoch (~50-70 Stunden Entwicklung)
- Aufgeteilt: ~15h Datenmodell/Store, ~15h Engine, ~15h UI/Wizard, ~10h Charts/Ergebnis, ~10h Tests

---

## Idee 2: Erwerbsbiografie-Simulation fuer den Partner

### Konzept

Statt ein vollstaendiges Doppelprofil zu erfassen, wird die **Erwerbsbiografie des Partners** als Timeline modelliert. Der Fokus liegt auf dem typischen Szenario: Ein Partner (haeufig die Mutter) unterbricht die Karriere fuer Kinder und kehrt stufenweise zurueck.

**Der entscheidende Unterschied zu Idee 1:** Es wird NICHT die Versicherungsfrage des Partners berechnet (also ob der Partner in GKV oder PKV sein sollte). Stattdessen wird der Partner als **fester Einflussfaktor** auf die Berechnung der Hauptperson behandelt. Die Kernfrage bleibt: "Soll ICH in die PKV oder in der GKV bleiben?" - aber unter Beruecksichtigung der Partner-Situation.

### Wizard-Erweiterung im Paar-Modus

```
BESTEHENDE STEPS (unveraendert):
  Step 1: Persoenliche Daten
  Step 2: Karriereplanung

ERWEITERTER PARTNER-STEP (bestehender Step 3 wird erweitert):
  Step 3: Familie & Partner
          Bestehende Felder:
          - Familienstand, Partner-Einkommen, Partner-Versicherung

          NEUE Felder (nur bei Modus "paar"):
          - Berufsstatus Partner
          - Alter Partner
          - Gehaltsentwicklung Partner (% p.a.)
          - Ist der Partner bereit, Berufsstatus zu aendern? (z.B. Teilzeit)

ERWEITERTER FAMILIENPLANUNGS-STEP:
  Step 4: Familienplanung
          Bestehende Felder:
          - Geplante Kinder, Elternzeit

          NEUE Felder (nur bei Modus "paar"):
          - Pro Kind: "Wer nimmt die Elternzeit?"
            [Ich / Partner / Beide aufgeteilt]
          - "Rueckkehr des Partners nach Elternzeit?"
            [Vollzeit / Teilzeit X% fuer Y Jahre / Keine Rueckkehr]
          - "Geplante Karrierepause Partner (ohne Kind)?"

BESTEHENDE STEPS (unveraendert):
  Step 5-8: Gesundheit, Praeferenzen, Finanzen, Szenarien
```

### Eingaben im Detail

```
Partner-Erwerbsbiografie:
├── Aktuelles Bruttoeinkommen Partner: [z.B. 45.000 EUR]
├── Aktuelle Versicherung Partner: [GKV / PKV]  (bereits vorhanden)
├── Berufsstatus Partner: [Angestellt / Selbststaendig / Freiberufler]
├── Alter Partner: [z.B. 33]
├── Gehaltsentwicklung Partner: [z.B. 2% p.a.]
├── Pro geplantem Kind:
│   ├── Wer nimmt Elternzeit: [Ich / Partner / Beide]
│   ├── Elternzeit-Dauer Partner: [z.B. 14 Monate]
│   ├── Rueckkehr Partner in Teilzeit: [ja/nein]
│   ├── Teilzeit-Prozent Partner: [z.B. 60%]
│   ├── Teilzeit-Dauer: [z.B. bis Kind 6 Jahre alt]
│   └── Danach Vollzeit-Rueckkehr: [ja/nein]
└── Langfristige Aenderungen:
    └── Geplante Reduktion/Aufgabe der Erwerbstaetigkeit: [ja/nein, ab wann]
```

### Berechnungslogik

**Pro Projektionsjahr wird das Partner-Einkommen dynamisch berechnet:**

```
Beispiel: Partnerin, 33 Jahre, 48.000 EUR, 2% Steigerung
2 Kinder geplant (2028, 2031), je 14 Monate Elternzeit, dann 60% Teilzeit fuer 4 Jahre

Jahr 2026: Partnerin Vollzeit       -> 48.000 EUR (brutto/Jahr)
Jahr 2027: Partnerin Vollzeit       -> 48.960 EUR (+2%)
Jahr 2028: 1. Kind, Elternzeit      -> Elterngeld (~19.200 EUR, 65% von Netto)
Jahr 2029: Teilzeit 60%             -> 29.952 EUR
Jahr 2030: Teilzeit 60%             -> 30.551 EUR
Jahr 2031: 2. Kind, Elternzeit      -> Elterngeld (~12.220 EUR, auf Teilzeit-Basis)
Jahr 2032: Teilzeit 60%             -> 31.162 EUR
Jahr 2033: Teilzeit 60%             -> 31.785 EUR
Jahr 2034: Teilzeit 60%             -> 32.421 EUR (letztes TZ-Jahr, 1. Kind wird 6)
Jahr 2035: Vollzeit-Rueckkehr       -> 54.580 EUR (Vollzeit-Gehalt mit Steigerung)
Jahr 2036: Vollzeit                 -> 55.672 EUR
...
```

**Dieses dynamische Partner-Einkommen beeinflusst drei Kernaspekte der Hauptberechnung:**

#### Aspekt 1: Familienversicherung der Kinder (pro Jahr)

```
FÜR JEDES JAHR:
  Partner ist GKV-versichert?
  ├── Nein -> Kinder koennen NICHT ueber Partner familienversichert werden
  └── Ja -> Einkommensvergleich:
      ├── Hauptperson ist PKV UND verdient mehr als Partner UND ueber JAEG?
      │   └── Ja -> Kinder NICHT familienversicherbar
      │            -> PKV-Kindertarife werden zur Hauptberechnung addiert
      │            -> z.B. +100 EUR/Kind/Monat = +200 EUR bei 2 Kindern
      └── Nein -> Kinder familienversichert (0 EUR)

KONKRET IM BEISPIEL:
  Jahr 2029: Hauptperson (PKV) verdient 77.000, Partnerin (GKV) verdient 29.952
  -> Hauptperson verdient mehr UND ueber JAEG
  -> Kinder NICHT familienversicherbar
  -> +200 EUR/Monat Kinderbeitraege werden auf PKV-Seite addiert

  Aber: Jahr 2028 (Partnerin in Elternzeit, Einkommen ~19.200):
  -> Hauptperson verdient deutlich mehr
  -> Trotzdem: Waehrend Elternzeit bleibt Partnerin GKV-pflichtversichert
  -> Sonderregel: Kinder koennen trotzdem familienversichert sein?
     NEIN - die Einkommensregel gilt trotzdem!
```

#### Aspekt 2: Auswirkung auf GKV-Szenario der Hauptperson

```
Wenn Hauptperson in GKV bleibt:
  -> Partner-Einkommen beeinflusst NICHT den eigenen GKV-Beitrag
  -> ABER: Kinder sind immer familienversichert (beide Eltern GKV)
  -> ABER: Partner in Teilzeit zahlt weniger GKV -> Haushaltsentlastung

Wenn Hauptperson in PKV wechselt:
  -> Partner-Einkommen wird jaehrlich gegen JAEG geprueft
  -> Bestimmt ob Kinder familienversichert werden koennen
  -> Bestimmt die PKV-Gesamtkosten des Haushalts
```

#### Aspekt 3: Elternzeit-Kostenberechnung

```
ELTERNZEIT DER HAUPTPERSON (bereits implementiert):
  GKV-Szenario: Beitragsfrei waehrend Elternzeit
  PKV-Szenario: Voller Beitrag, kein AG-Zuschuss

ELTERNZEIT DES PARTNERS (neu):
  Partner in GKV: Beitragsfrei -> Kein Einfluss auf Hauptberechnung
  Partner in PKV: Voller PKV-Beitrag -> Zusatzkosten fuer den Haushalt

  Diese Partner-Kosten werden als "Haushalts-Mehrkosten" in der
  Ergebnisdarstellung ausgewiesen, aber NICHT in die Hauptdifferenz
  (GKV vs. PKV der Hauptperson) eingerechnet. Stattdessen als
  separater Hinweis: "Waehrend der Elternzeit Ihres Partners
  entstehen zusaetzliche Kosten von X EUR/Monat fuer dessen PKV."
```

### Besondere Szenarien die abgebildet werden

**Szenario 1 - Klassisch: Hauptperson PKV, Partnerin GKV, Kinder geplant**
```
Problem: Hauptperson verdient typischerweise mehr -> ueber JAEG
         -> Kinder NICHT familienversicherbar trotz GKV-Partnerin
Kosten:  +100-150 EUR/Kind/Monat fuer PKV-Kindertarife
Dauer:   Bis Kind 18 (oder 25 bei Ausbildung)
Gesamt:  Pro Kind ca. 25.000-45.000 EUR ueber die gesamte Laufzeit
Hinweis: "Ihre Kinder koennen voraussichtlich NICHT ueber Ihre
          Partnerin familienversichert werden, da Sie als
          PKV-Versicherter mehr verdienen."
```

**Szenario 2 - Teilzeit-Falle: Partnerin in PKV, kehrt in Teilzeit zurueck**
```
Problem: Partnerin-Einkommen sinkt unter JAEG
         -> Partnerin wird versicherungspflichtig in GKV
         -> ABER: Rueckkehr aus PKV in GKV ist an Bedingungen geknuepft
         -> Bei Teilzeit unter 50%: Kein automatisches Wechselrecht
Kosten:  Partnerin zahlt weiter PKV (ggf. ohne AG-Zuschuss bei Mini-Teilzeit)
Hinweis: "Achtung: Ihre Partnerin koennte in der PKV gefangen sein,
          wenn sie in Teilzeit zurueckkehrt."
```

**Szenario 3 - Elternzeit-Luecke: Hauptperson in PKV, nimmt Elternzeit**
```
Problem: PKV-Beitrag laeuft weiter, aber AG-Zuschuss entfaellt
Kosten:  z.B. 14 Monate x 280 EUR (halber Beitrag) = 3.920 EUR Mehrkosten
         (Nur der AG-Anteil faellt weg, nicht der volle Beitrag)
Hinweis: "Waehrend Ihrer Elternzeit zahlen Sie den PKV-Beitrag
          allein. Mehrkosten: ca. X EUR."
```

**Szenario 4 - Partnerin gibt Beruf auf: Hauptperson PKV, Partnerin wird Hausfrau**
```
Problem: Partnerin hat kein eigenes Einkommen mehr
         -> Wenn Partnerin vorher GKV: Familienversicherung ueber
            Hauptperson NICHT moeglich (Hauptperson ist PKV)
         -> Partnerin muss sich freiwillig GKV-versichern oder eigene PKV
Kosten:  Freiwillige GKV: ~200-300 EUR/Monat (Mindestbeitrag)
         Oder eigene PKV: abhaengig vom Tarif
Hinweis: "Wenn Ihre Partnerin nicht mehr erwerbstaetig ist, kann
          sie sich nicht ueber Sie familienversichern (da Sie PKV sind)."
```

### Darstellung auf der Ergebnisseite

Die bestehende Ergebnisseite wird um einen **"Familien-Kontext"**-Abschnitt erweitert:

```
┌─────────────────────────────────────────────────────────────┐
│ IHRE BERECHNUNG (wie bisher)                                │
│ GKV: 1.850.000 EUR Gesamtkosten vs. PKV: 1.720.000 EUR    │
│ Empfehlung: PKV (130.000 EUR guenstiger)                    │
├─────────────────────────────────────────────────────────────┤
│ FAMILIEN-KONTEXT (neu)                                      │
│                                                             │
│ ⚠️ Familienversicherung Kinder:                             │
│ Ihre Kinder koennen voraussichtlich NICHT ueber Ihre        │
│ Partnerin (GKV) familienversichert werden, da Sie           │
│ mehr verdienen und ueber der JAEG liegen.                   │
│ Zusatzkosten PKV-Kindertarife: +72.000 EUR (2 Kinder,      │
│ 18 Jahre)                                                   │
│                                                             │
│ 📊 Bereinigter Vergleich inkl. Kinder:                      │
│ GKV: 1.850.000 EUR vs. PKV: 1.792.000 EUR                  │
│ Vorteil PKV sinkt auf 58.000 EUR                            │
│                                                             │
│ 📅 Erwerbsbiografie Partnerin:                               │
│ ──────────────────────────────────────────                   │
│ 2026-2027: Vollzeit (48.000 EUR)                            │
│ 2028:      Elternzeit (1. Kind)                             │
│ 2029-2030: Teilzeit 60% (30.000 EUR)                        │
│ 2031:      Elternzeit (2. Kind)                             │
│ 2032-2035: Teilzeit 60% (31.000 EUR)                        │
│ 2036+:     Vollzeit (55.000 EUR)                            │
│                                                             │
│ 💡 Hinweis:                                                  │
│ Ab 2036 (Partnerin Vollzeit, 55.000 EUR) aendert sich       │
│ die Familienversicherungs-Situation nicht, da Sie weiterhin │
│ mehr verdienen als Ihre Partnerin.                          │
└─────────────────────────────────────────────────────────────┘
```

**Zusaetzliches Chart:** Erwerbsbiografie-Timeline als Flaechendiagramm, das zeigt:
- Einkommen beider Partner ueber die Zeit (zwei Flaechen uebereinander)
- Markierte Phasen (Elternzeit, Teilzeit)
- Eingezeichnete JAEG-Linie: Zeigt visuell, wann welcher Partner ueber/unter der Grenze liegt
- Farbliche Markierung der Jahre, in denen Familienversicherung greift vs. nicht greift

### Unterschied zu Idee 1

| Aspekt | Idee 1: Doppelprojektion | Idee 2: Erwerbsbiografie |
|---|---|---|
| **Partner-Eingabe** | Vollstaendiges Profil (Gesundheit, Praeferenzen, BRE) | Nur Einkommen + Erwerbsverlauf |
| **Berechnung Partner** | Eigene GKV/PKV-Praemie wird berechnet | Nur als Einflussfaktor auf Familienversicherung + Kinder |
| **Konstellationen** | 4 parallele Berechnungen (GKV/GKV, PKV/GKV, GKV/PKV, PKV/PKV) | 2 Berechnungen (Hauptperson GKV vs. PKV) mit Partner-Einfluss |
| **Kernfrage** | "Welche Kombination ist fuer uns als Paar optimal?" | "Wie beeinflusst die Familiensituation meine GKV/PKV-Entscheidung?" |
| **Ergebnis** | Konstellationsmatrix mit Empfehlung fuer beide Partner | Bereinigte Einzelberechnung mit Familien-Zusatzkosten |
| **Wizard-Steps** | +3-4 zusaetzliche Steps fuer Partner | +3-5 zusaetzliche Felder in bestehenden Steps |
| **Engine-Komplexitaet** | 4x Berechnung + Familienversicherungs-Engine | 1x Berechnung + Partner-Einkommens-Timeline + Familienversicherungs-Check |

### Technische Umsetzung

**Erweitertes Datenmodell:**
```typescript
interface PartnerErwerbsbiografie {
  alter: number;
  berufsstatus: Berufsstatus;
  bruttoJahreseinkommen: number;
  versicherung: VersicherungsStatus;
  gehaltsentwicklung: number;  // % p.a.
  karriereaenderungen: PartnerKarriereEvent[];
}

interface PartnerKarriereEvent {
  type: 'elternzeit' | 'teilzeit' | 'vollzeit_rueckkehr' | 'aufgabe';
  startJahr: number;
  endJahr?: number;          // Bei Teilzeit: Bis wann?
  teilzeitProzent?: number;  // Bei Teilzeit: Welcher Anteil?
}
```

**Neue Engine-Funktion:**
```typescript
function calculatePartnerIncomeAtYear(
  biografie: PartnerErwerbsbiografie,
  year: number
): number {
  // Berechnet das Partner-Einkommen fuer ein bestimmtes Jahr
  // unter Beruecksichtigung aller Karriere-Events
}

function checkFamilienversicherungKinder(
  hauptpersonEinkommen: number,
  hauptpersonVersicherung: 'gkv' | 'pkv',
  partnerEinkommen: number,
  partnerVersicherung: 'gkv' | 'pkv',
  jaeg: number
): { familienversichert: boolean; grund: string } {
  // Prueft ob Kinder familienversicherbar sind
}
```

**Anpassung der bestehenden Berechnung:**
- `calculatePKVForYear()` erhaelt zusaetzlichen Parameter `kinderFamilienversichert: boolean`
- Wenn `false`: PKV-Kindertarife werden addiert (wie bisher)
- Wenn `true`: Kindertarife = 0 (Familienversicherung greift)
- Ergebnis-Objekt erhaelt zusaetzliches Feld `familienversicherungKinderMoeglich: boolean`

### Vorteile
- Bildet das haeufigste reale Szenario gut ab (Erwerbsunterbrechung rund um Kinder)
- Geringerer Aufwand als Idee 1 (kein vollstaendiges Partner-Profil noetig)
- Fokus auf die Phasen, die den groessten finanziellen Unterschied machen
- Bestehende Engine kann erweitert werden (kein kompletter Neubau)
- Einzelmodus bleibt fuer Alleinstehende voellig unveraendert

### Nachteile
- Beantwortet NICHT die Frage "Soll mein Partner in GKV oder PKV?"
- Partner-Gesundheit wird nicht beruecksichtigt (kein PKV-Risikozuschlag fuer Partner)
- Weniger vollstaendig als Idee 1

### Aufwand
- Mittel (~30-40 Stunden)
- Aufgeteilt: ~8h Datenmodell/Store, ~10h Engine (Partner-Timeline + FamV-Check), ~8h UI, ~4h Charts, ~5h Tests

---

## Idee 3: Familien-Schnellcheck mit Entscheidungsbaum

### Konzept
Statt einer vollstaendigen Doppelberechnung wird ein **intelligenter Entscheidungsbaum** implementiert, der vor der eigentlichen Berechnung die familiaere Situation analysiert und die **wirtschaftlich relevanten Konstellationen** eingrenzt.

### Ablauf

```
Schritt 1: Familienstatus-Erfassung (erweitert)
    "Sind Sie verheiratet oder in einer Lebenspartnerschaft?"
    -> Ja: Weiter zu Schritt 2
    -> Nein: Einzelberechnung wie bisher

Schritt 2: Partner-Kurzprofil
    - Einkommen Partner (brutto/Jahr)
    - Versicherung Partner (GKV/PKV)
    - Berufsstatus Partner

Schritt 3: Kindersituation
    - Bestehende Kinder + geplante Kinder (bereits vorhanden)
    - NEU: "Wer bleibt nach der Geburt zu Hause?"
    - NEU: "Geplante Rueckkehr in Teilzeit/Vollzeit? Ab wann?"

Schritt 4: Automatische Analyse
    Der Rechner prueft regelbasiert:
```

### Regelwerk (Entscheidungsbaum)

| Regel | Bedingung | Ergebnis |
|---|---|---|
| R1 | Beide Partner ueber JAEG, keine Kinder geplant | Einzelberechnung reicht, Hinweis: "Jeder kann unabhaengig entscheiden" |
| R2 | Ein Partner GKV, Kinder geplant, GKV-Partner verdient weniger | Hinweis: "Familienversicherung moeglich - GKV-Partner-Konstellation spart ca. X EUR/Kind/Monat" |
| R3 | Beide Partner PKV, Kinder geplant | Warnung: "Keine Familienversicherung moeglich. Kinderkosten: ca. X EUR/Monat pro Kind" |
| R4 | PKV-Partner plant Teilzeit nach Elternzeit, Einkommen sinkt unter JAEG | Warnung: "Rueckkehr in GKV moeglich/noetig - aber PKV-Beitraege der Kinder entfallen dann nicht automatisch" |
| R5 | Frau in PKV, plant Kinder + laengere Auszeit | Warnung: "Waehrend Elternzeit: Voller PKV-Beitrag ohne AG-Zuschuss. Zusatzkosten ca. X EUR/Monat" |

### Ausgabe

Statt einer vollstaendigen Doppelberechnung liefert der Entscheidungsbaum:

1. **Familien-Kostenuebersicht:** Zusaetzliche Zeile im Ergebnis mit Kinder- und Partner-Kosten
2. **Konstellations-Empfehlung:** "Fuer Ihre Familiensituation empfehlen wir: [Konstellation]"
3. **Warnhinweise:** Konkrete finanzielle Risiken (z.B. "Elternzeit-Luecke: 24 Monate x 600 EUR = 14.400 EUR Mehrkosten")
4. **Handlungsempfehlung:** "Pruefen Sie, ob Ihr Partner in der GKV bleibt, um die Familienversicherung fuer Kinder zu nutzen"

### Vorteile
- **Geringer Aufwand:** Kein zweites vollstaendiges Profil noetig
- **Sofort umsetzbar:** Regelbasiert, keine komplexe Doppelberechnung
- **Hoher Mehrwert:** Die wichtigsten Erkenntnisse (Familienversicherung, Elternzeit-Kosten) werden direkt kommuniziert
- **Schrittweise erweiterbar:** Kann als Basis fuer Idee 1 oder 2 dienen

### Aufwand
- Gering (~10-15 Stunden)
- Nutzt bestehende Datenfelder (Partner-Einkommen, Kinder, Elternzeit)
- Hauptarbeit: Regelwerk definieren + Hinweis-Texte formulieren

---

## Vergleich der drei Ansaetze

| Kriterium | Idee 1: Doppelprojektion | Idee 2: Erwerbsbiografie | Idee 3: Schnellcheck |
|---|---|---|---|
| **Genauigkeit** | Sehr hoch | Hoch | Mittel |
| **Aufwand** | ~60h | ~35h | ~12h |
| **UX-Komplexitaet** | Hoch (viele Eingaben) | Mittel | Gering |
| **Mehrwert** | Maximale Transparenz | Realistische Szenarien | Schnelle Orientierung |
| **Kernfrage** | "Beste Kombination fuer uns?" | "Wie beeinflusst Partner meine Entscheidung?" | "Worauf muss ich achten?" |
| **Empfehlung** | Langfristig ideal | Bester Kompromiss | Sofort umsetzbar |

### Empfohlene Reihenfolge

1. **Kurzfristig:** Idee 3 umsetzen (geringer Aufwand, sofortiger Mehrwert)
2. **Mittelfristig:** Idee 2 ergaenzen (realistische Erwerbsbiografie-Simulation)
3. **Langfristig:** Idee 1 als Premium-Feature (vollstaendiger Paar-Modus)
