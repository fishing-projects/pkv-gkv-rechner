# Update-Status: Code-Review & Architektur-Findings

> Stand: 2026-03-12 | Branch: master | TS-Check: ✅ 0 Fehler

---

## 1. Dead Code — Ungenutzte Felder & Interfaces

### Kritisch (täuschen den Nutzer oder erzeugen falsche Erwartungen)

| Feld | Typ | Datei | Problem |
|------|-----|-------|---------|
| `selbstbeteiligung` | `FinanceData` | `src/types/personal.ts:112` | Wird im UI als Eingabe abgefragt, hat aber **null Einfluss** auf `calculatePKVMonthlyPremium`. Der Nutzer glaubt, eine höhere SB senkt seinen Beitrag. |
| `bezSparbeitragMonatlich` | `PreferencesData` | `src/types/personal.ts:99` | UI-Input im Step6, Wert wird gespeichert, aber **nie in die Berechnung eingebracht**. Eigentlich sollte er den BE-Zahlungsbetrag flexibel steuern. |
| `erwarteterBeitragsreduktionAlter` | `PreferencesData` | `src/types/personal.ts:100` | Wie oben — besteht nur im Store, hat **keinen Einfluss** auf `calculatePKVPremiumIndividuell` oder `BE_OPTIONEN`. |

**Empfehlung:** Entweder sofort in `premium.ts` einbauen oder die Felder + UI-Elemente ersatzlos entfernen, damit kein falsches Vertrauen entsteht.

---

### Modell-Lücken (Felder existieren, aber Engine-Anbindung fehlt vollständig)

| Feld | Datei | Status |
|------|-------|--------|
| `gehaltsstagnation` | `src/types/personal.ts:118` | UI-Checkbox in Step8, aber `calculateProjection()` / `comparison/index.ts` werten das Feld nie aus. |
| `scheidung` | `src/types/personal.ts:122` | Nur in `getScenariosTriggers()` als Text-Trigger, keine Auswirkung auf GKV-/PKV-Kosten. |
| `schwereKrankheit` | `src/types/personal.ts:123` | Wie `scheidung` — Trigger-Text vorhanden, Szenarien-Berechnung fehlt. |
| `arbeitslosigkeitJahr` / `arbeitslosigkeitDauerMonate` | `src/types/personal.ts:120-121` | `arbeitslosigkeit: boolean` erzeugt eine Lebensphase, aber Dauer und Startjahr werden **nicht** zur Phasenmodellierung genutzt — die Phase liegt statisch im Store. |
| `heiratGeplant` + `heiratJahr` | `src/types/personal.ts:68-69` | Nur Trigger-Info-Text. Eine geplante Heirat erzeugt **keine neue Lebensphase** mit geänderten GKV-Familienversicherungsoptionen. |
| `geplantBehandlungen` | `src/types/personal.ts:83` | Im Store, UI in Step5 — aber **kein Einfluss** auf Berechnung oder Score. |

**Empfehlung:** Kurzfristig ehrlich mit einem `// TODO: nicht in Berechnung` Kommentar kennzeichnen. Mittelfristig entweder implementieren (Szenarien-Engine ausbauen) oder aus UI + Typen entfernen.

---

### Totes Interface

| Interface | Datei | Problem |
|-----------|-------|---------|
| `ElternzeitPlan` | `src/types/personal.ts:31-37` | Vollständig definiert (`kindIndex`, `dauerMonate`, `partnerDauerMonate`, `teilzeit`, `teilzeitProzent`), aber **nirgendwo instanziiert oder genutzt**. Die Elternzeit wird stattdessen über `GeplantesKind.elternzeitMonate` etc. modelliert. |

**Empfehlung:** Ersatzlos löschen.

---

### Redundant im Edu-System

| Feld | Problem |
|------|---------|
| `vorsorgeExtra` | Wird in `PreferencesData` als Slider (1–10) gespeichert, aber in `getPreferencesTriggers()` **nicht ausgewertet** (anders als `schnelleFacharzttermine`). |

---

## 2. Edu-System — Integrationsqualität & Verbesserungsvorschläge

### Ist-Zustand

Das Edu-System besteht aus drei Ebenen:

1. **`StepIntro`** — statischer Erklärungs-Banner oben in jedem Step
2. **`ContextualAlert`** — dynamische Hinweise direkt darunter, gefüllt durch `eduTriggers.ts`-Funktionen
3. **`EduCard`** — akkordeon-artige Tiefenerklärungen am Ende eines Steps

Das System ist technisch solid, aber **architektonisch am falschen Ort**: Alle drei Elemente stehen am **Anfang oder Ende des Formulars** — weit entfernt von dem Feld, das sie erklären.

### Konkrete Probleme

**A) Räumliche Trennung von Feld und Erklärung**
- Der Nutzer füllt "Erwartete Rente: 1.500 €" aus, sieht den KVdR-Hinweis aber 400px weiter oben in der `ContextualAlert`.
- EduCards zu Sabbatical/Selbstständigkeit stehen am Ende des Steps, nicht neben den Checkboxen.

**B) EduCards zeigen sich immer — auch wenn irrelevant**
- Der Nutzer sieht "Elternzeit in der PKV" auch wenn er keine Kinder plant und keine PKV-Tendenz hat.
- Derzeit kein Conditional-Rendering der EduCards.

**C) Keine Feld-nahen Kontext-Tooltips**
- Input-Komponenten haben ein `tooltip`-Prop (wird in Step6 genutzt), aber in Step1-5 sind die `tooltip`-Strings zu kurz und enthalten keinen edukativen Mehrwert.

### Konkrete Verbesserungsvorschläge

**1. Inline-EduHint direkt unter kritischen Feldern** *(Low-Budget)*

Neue Komponente `EduHint` (1-zeiliger Akkordeon-Link direkt unter einem Input):

```tsx
// Beispiel in Step2:
<CurrencyInput label="Erwartete monatliche Rente" ... />
<EduHint
  show={watchedRente < 1800 || !watchedErfuelltKVdR}
  text="Warum das für PKV-/GKV-Rentner einen Unterschied macht →"
  detail="In der KVdR zahlst du nur auf deine Rente Beiträge (~18,3%). Ohne KVdR bist du freiwillig versichert und zahlst auf alle Einkünfte. Bei 2.000 € Rente + 1.000 € Miete: ~525 €/Monat statt ~350 €."
/>
```

**2. EduCards conditionally rendern** *(Mittlerer Aufwand)*

```tsx
// Statt immer alle EduCards zeigen:
{hasPkvTendenz && (
  <EduCard title="Sabbatical & Teilzeit..." ... />
)}
{watchedRente < 2_000 && (
  <EduCard title="PKV und GKV im Rentenalter..." ... />
)}
```

**3. Trigger neben dem auslösenden Feld** *(Mittlerer Aufwand)*

Den `ContextualAlert`-Block aufbrechen: Statt alle Triggers in einem Block am Anfang, wird jeder Trigger neben dem Feld gerendert, das ihn ausgelöst hat.

```tsx
// Konzept: Trigger-IDs zu Feldern mappen
const TRIGGER_FIELD_MAP = {
  'career-kvdr-nicht-erfuellt': 'erfuelltKVdR',
  'career-rente-niedrig': 'erwarteteRente',
  'career-sabbatical': 'sabbaticalGeplant',
};
```

**4. Ergebnis-Dashboard: EduFactor-Erklärung ausbauen**

Die `ResultsEduSection` (uses `getTopEduFactors`) zeigt bereits die Top-3 Faktoren mit EUR-Impact. Dies könnte um einen Deep-Dive-Link zurück zum jeweiligen Wizard-Step ergänzt werden: _"Diesen Faktor anpassen →"_ → navigiert direkt zum relevanten Feld.

---

## 3. Elternzeit-Step — Falsche/unvollständige Aussagen

### Aktuelle Aussagen im Code (Step4FamilyPlanning.tsx + EduCard)

> *„Während der Elternzeit entfällt der Arbeitgeberzuschuss komplett. Du trägst den vollen PKV-Beitrag selbst oder wechselst temporär in den Basistarif."*

### Was daran falsch/unvollständig ist

**Aussage 1: „Voller PKV-Beitrag selbst"** — stimmt für die meisten Tarife, aber:
- Viele PKV-Anbieter (z. B. DKV, AXA, Debeka, HUK-COBURG) bieten **Beitragsfreistellung in Anwartschaft** an — bis zu 36 Monate Elternzeit, Beitrag sinkt auf ~15–50 €/Monat.
- Voraussetzung: Anwartschaft muss vor der Geburt beantragt werden.
- Die Aussage „du trägst den vollen Beitrag" ist für diese Tarife faktisch falsch.

**Aussage 2: „Wechsel in den Basistarif"** — nicht automatisch und mit Nachteilen:
- Basistarif-Wechsel ist möglich, aber der Rückwechsel kann bei Gesundheitsveränderungen problematisch sein.
- Basistarif bietet deutlich schlechtere Leistungen als der ursprüngliche Tarif.
- Der Basistarif ist faktisch eine Degradierung, keine temporäre Lösung.

**Fehlende Information:**
- **Anwartschaft** (kleine Anwartschaft: ~15 €/Monat; große Anwartschaft: ~30–50 €/Monat) ist der eleganteste Weg für Elternzeit in der PKV.
- Während der Anwartschaft bleibt die Leistungszusage erhalten, der Gesundheitsstatus wird "eingefroren".

### Korrekturvorschlag für die EduCard

```tsx
deepDive="Während der Elternzeit hast du in der PKV drei Optionen:
  (1) Voller Beitrag: Du zahlst ohne Arbeitgeberzuschuss den kompletten Beitrag selbst — teuer, aber ohne Einschränkungen.
  (2) Kleine Anwartschaft (~15 €/Monat): Du frierst deinen Versicherungsschutz ein und zahlst nur einen Anwartschaftsbeitrag. Nach der Elternzeit kannst du ohne erneute Gesundheitsprüfung zurückwechseln. Die meisten Tarife bieten dies an — frage vor der Geburt bei deinem Versicherer an.
  (3) Wechsel in den Basistarif: Monatlicher Beitrag max. 524 €/2 (aktuelle Hälfte des Höchstbeitrags). Leistungen sind stark eingeschränkt, Rückwechsel kann Gesundheitsprüfung erfordern — nur als Notlösung.
  Wichtig: Die Anwartschaft muss VOR der Geburt beantragt werden."
```

### Engine-Anpassung (optional, aber korrekt)

In `comparison/index.ts` könnte eine Option `pkvElternzeitModus: 'voll' | 'anwartschaft' | 'basistarif'` ergänzt werden. Die Anwartschaft würde `gesamtPraemie` auf z. B. 30 €/Monat reduzieren, statt den vollen Betrag zu berechnen.

---

## 4. Paar-Modus — Dynamische Versicherungsübergänge

### Ist-Zustand: 4 statische Konstellationen

Der Paar-Modus (`src/engine/couple/index.ts`) berechnet aktuell **4 fixe Konstellationen** (beide GKV, A PKV/B GKV, A GKV/B PKV, beide PKV) und wählt die günstigste. Das ist ein guter Ansatz für den Vergleich im Zeitpunkt X — aber die Realität ist dynamischer.

**Konkrete Limitation:**
- Partner B ist heute PKV, wechselt für die Elternzeit (Kindgeburt) in die GKV, um das Kind kostenlos mitzuversichern.
- Partner A ist heute GKV, wird nach 3 Jahren selbstständig und wechselt in die PKV.
- Der Code setzt `selbststaendigkeitGeplant: false` für den Partner hard-coded (`form-data-slice.ts:432`).

### Konkrete Szenarien, die heute nicht modellierbar sind

| Szenario | Problem |
|----------|---------|
| PKV-Partner wechselt für Elternzeit zurück in GKV | Kein Versicherungswechsel nach Jahr X modellierbar |
| Partner wird selbstständig | `selbststaendigkeitGeplant: false` hartcodiert |
| Partner wechselt nach Elternzeit zurück in PKV | Kein zweiter Wechsel modellierbar |
| Beide PKV, Kind kommt: günstigste Option für Kind | Nur eine von 4 Konstellationen wird pro Projektionsjahr simuliert |

### Lösungskonzept: "Versicherungs-Events" statt statischer Konstellationen

**Ansatz A — Minimal (Phase-Override pro Partner):**

Analog zu `geplanteTeilzeiten` ein Array `partnerVersicherungsWechsel` einführen:

```ts
// Neues Feld in Store:
interface VersicherungsWechsel {
  vonJahr: number;
  neueVersicherung: 'gkv' | 'pkv';
  grund: 'elternzeit' | 'selbststaendigkeit' | 'sonstiges';
}
partnerVersicherungsWechsel: VersicherungsWechsel[];
```

In `getPartnerFormDataForCalculation()` würde die `aktuelleVersicherung` des Partners pro Projektionsjahr aus diesem Array bestimmt. Der Rest der Berechnung bleibt unverändert, da `calculateProjection()` bereits jahresbasiert arbeitet.

**Aufwand:** ~2 Stunden (neues Feld, ein Resolver in `couple/index.ts`, minimales UI: YearPicker + RadioGroup)

---

**Ansatz B — Vollständig (symmetrische Partner-Modellierung):**

Den Partner analog zu Person A modellieren: eigene `geplanteTeilzeiten`, `selbststaendigkeitGeplant`, `sabbaticalGeplant`. Das würde bedeuten, das `buildLifePhases()`-System für Partner genauso zu verwenden wie für Person A.

Die Konstellationen würden dann nicht mehr 4 fixe Kombinationen sein, sondern dynamisch pro Jahr aus den Phasen beider Personen entstehen.

**Aufwand:** ~1 Tag (Partner-Felder in Store + Types + buildLifePhases-Aufruf für Partner + UI im PartnerCareerStep)

**Empfehlung:** Ansatz A für schnellen Mehrwert. Ansatz B als mittelfristiges Ziel. Den Paar-Modus-UI sollte einen Hinweis erhalten: _"Der Partner-Modus modelliert aktuell keine zukünftigen Versicherungswechsel des Partners."_

---

## Priorisierte Handlungsempfehlungen

| Priorität | Maßnahme | Aufwand |
|-----------|----------|---------|
| 🔴 Hoch | `selbstbeteiligung` in `premium.ts` einbauen ODER aus UI entfernen | ~2h |
| 🔴 Hoch | EduCard Elternzeit/PKV-Text korrigieren (Anwartschaft ergänzen) | ~30 Min |
| 🟡 Mittel | `ElternzeitPlan`-Interface löschen | 5 Min |
| 🟡 Mittel | Dead-Code-Felder mit `// TODO: nicht in Berechnung` markieren | 30 Min |
| 🟡 Mittel | EduCards conditional rendern (nur wenn relevant) | ~2h |
| 🟡 Mittel | Inline-`EduHint`-Komponente neben kritischen Feldern einführen | ~3h |
| 🟢 Niedrig | `partnerVersicherungsWechsel`-Array (Ansatz A) implementieren | ~2h |
| 🟢 Niedrig | Szenarien-Engine: `gehaltsstagnation` + `scheidung` tatsächlich berechnen | ~4h |
