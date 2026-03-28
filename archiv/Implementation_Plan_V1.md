# Architektur- & Implementierungsplan für Verbesserungen V1

**Ziel:** Behebung kritischer Berechnungsfehler im PKV/GKV-Vergleich (GKV-Steigerung, KVdR, Selbstbeteiligung), Bereinigung von Dead Code (ungenutzte Variablen & Interfaces) sowie UX-Verbesserungen durch "Progressive Disclosure" der EduCards.

**Vorgaben:** 
- Ausschließlich Fokus auf EduCards/EduHints (Punkt 3 aus `Verbesserungen_V1.md`), keine echten Lebensphasen-Anpassungen (Reale Lebensphasen ignorieren).
- Keine UI-Toggles für KVdR (Grundannahme: Die 9/10-Regelung zur Krankenversicherung der Rentner ist für unsere Zielgruppe ausnahmslos erfüllt).
- Die Selbstbeteiligung der PKV wird mit einem pauschalten Rabatt auf die Basisprämie abgebildet.

---

## Phase 1: Engine Core & Berechnungslogik (Kritische Fehler)

Diese Phase betrifft ausschließlich den Kern-Algorithmus des Rechners.

### 1.1 Korrektur der GKV-Steigerung
**Problem:** `applyGKVGrowth()` wendet aktuell den Steigerungsfaktor exponentiell auf den *in Euro gewachsenen Beitrag* an. Da aber das Gehalt bereits unabhängig steigt, wächst die GKV-Kosten-Kurve unterhalb der Beitragsbemessungsgrenze (BBG) viel zu steil (doppelte Verbeitragung des Gehaltsanstiegs und der Systemsteigerung).
**Lösung:**
> [!NOTE]
> *Mathematischer Ansatz:* Der Beitragssatz (nicht die absolute Beitragssumme in €) oder wahlweise nur die BBG müssen inflationiert werden. Da GKV-Beiträge an das allgemeine Einkommensniveau gekoppelt sind, ist der sauberste Weg, die BBG jährlich anwachsen zu lassen.

1.  **Datei:** `src/engine/gkv/contribution.ts` -> Funktion: `calculateGKVMonthly`
2.  **Umsetzung:**
    - Anpassung der intern genutzten BBG anstelle der starren Parameter-BBG.
    - Die dynamische BBG für das laufende Jahr berechnet sich aus `GKV_PARAMS.BBG_MONAT * (1 + scenario.gehaltsentwicklung)^yearsSinceStart` (unter der Prämisse, dass die BBG parallel zur allgemeinen Einkommensentwicklung der Gesellschaft steigt).
    - Entfernung oder drastische Anpassung von `applyGKVGrowth()` in `src/engine/comparison/index.ts`, um eine Doppel-Verbeitragung zu verhindern.

### 1.2 KVdR-Modellierung & Rentenanpassung
**Problem:** Die KVdR (Kranken der Rentner) verbeitragt aktuell grenzenlos ohne BBG-Kappung. Renten stagnieren nach Eintritt und wachsen nicht.
**Lösung:**
1.  **Datei:** `src/engine/gkv/contribution.ts` -> Funktion: `calculateKVdR`
2.  **Umsetzung:**
    - Grundannahme: `erfuelltKVdR` ist immer `true`.
    - `bemessungsgrundlage` für KVdR wird strikt gekappt: `Math.min(monthlyGrossIncome, dynamischeBBG)`.
    - Das Einkommen aus der Rente muss in `src/engine/comparison/index.ts` in `calculateIncomeForYear()` jährlich durch eine neue Rentenanpassungs-Rate (z.B. Konstante 1.5% oder gekoppelt an die im Scenario hinterlegte `inflation`) ansteigen.

### 1.3 Selbstbeteiligung (SB) in der PKV
**Problem:** In der `FinanceData` taucht das Feld auf, wird aber nirgends verwendet.
**Lösung:**
1.  **Datei:** `src/engine/pkv/premium.ts` -> Funktion: `calculatePKVMonthlyPremium`
2.  **Umsetzung:**
    - Erweiterung des Parameter-Interfaces `PKVPremiumParams` um die Eigenschaft `selbstbeteiligung?: number`.
    - Berechnung eines pauschalen Rabatts auf den Monatsbeitrag: `const sbDiscount = selbstbeteiligung / 12 * 0.8;` (ca. 80% des Eigenanteils als Ersparnis im Jahr) oder pauschale Stufen (`300 -> 25€; 600 -> 50€; 900 -> 75€`).
    - Abzug des `sbDiscount` vom resultierenden Bruttoprämien-Betrag: `const gesamtPraemie = Math.max(0, bruttoGesamt + ppv + ktg + beZahlung - beEntlastung - sbDiscount);`

---

## Phase 2: Typsystem & Dead-Code Eliminierung

Diese Phase macht den Codebase schlanker und sicherer, indem alle Typen im Store und in Zod-Schemas abgeräumt werden, die ohnehin keinen Effekt haben.

### 2.1 Interface Reduktion
1. **Datei:** `src/types/personal.ts`
   - *Löschen:* `bezSparbeitragMonatlich`, `erwarteterBeitragsreduktionAlter` aus `PreferencesData`.
   - *Löschen:* `gehaltsstagnation`, `scheidung`, `schwereKrankheit`, `arbeitslosigkeitJahr`, `arbeitslosigkeitDauerMonate` aus `ScenarioConfig`.
   - *Löschen:* `heiratGeplant`, `heiratJahr` aus `FamilyData`.
   - *Löschen:* `geplantBehandlungen` aus `HealthData`.
   - *Löschen:* Komplettes Interface `ElternzeitPlan`.
   - *Einbauen:* `selbstbeteiligung: number` (mit Values 0, 300, 600, 900) zwingend fest in `PreferencesData` (wird aus FinanceData rübergeschoben).

### 2.2 Store & Schema Bereinigung
1. **Dateien:** `src/store/slices/form-data-slice.ts` & `src/schemas/*`
   - Alle gelöschten Keys in den `initialState` Definitionen aus den Slices restlos entfernen.
   - Alle entsprechenden Zod-Properties (`z.boolean()`, `z.number().nullable()`) aus den Validierungsschemas `step1.ts` bis `step8.ts` radikal rausschmeißen.
   - Default Wert für `selbstbeteiligung` auf `0` setzen.

---

## Phase 3: UX & User Interface Refactoring

Die EduCards sollen weichen, wo sie nicht zwingend gebraucht werden, um den Funnel nicht zu überladen. Speziell das UI muss von den entfernten Variablen aus Phase 2 befreit werden.

### 3.1 Wizard Steps Shrinking (Dead Components)
- **Step 1-8 (`src/components/wizard/steps/*`)**: Suche und Entfernen jeglicher `<FormField>`, `<Controller>`, oder Switches, die ehemals für die obigen Variablen aus Phase 2.1 zuständig waren. Betrifft vorwiegend Step 8 (Szenarien) und Step 4 (Familie/Heirat).

### 3.2 Die EduHint Komponente (Progressive Disclosure)
> [!TIP]
> Die großen EduCards zerstören oft die Conversion-Rate, wenn sie prominent mitten im Fluss auftauchen. Wir lösen dies mit minimalistischen "Inline Hints".

1. **Neue Komponente:** `src/components/shared/EduHint.tsx`
   - Struktur: Simples `div` mit einem "Info-Icon", das den eigentlichen Text als Akkordeon nach unten `onClick` auslappt (nur 1 Zeile im geschlossenen Zustand).
   - Styling: Diskret (grauer kleiner Text, z.B. `text-xs`).
2. **Integration & Conditional Rendering:**
   - In Step 6 (Preferences) das neue Dropdown für *Selbstbeteiligung* reinbauen (0€, 300€, 600€, 900€).
   - Die bestehenden "Riesigen" EduCards (z.B. für Sabbatical in Step 2, für Elternzeit) werden *conditional* gerendert: `{careerData.sabbaticalGeplant && <EduCard title="Sabbatical" ... />}`.
   - Info in der Elternzeit-Card updaten: Explizit auf das Konstrukt der "Anwartschaftsversicherung" in der PKV (ca. 15-50€/Monat) für die Dauer der Elternzeit hinweisen, welche vor den horrenden Vollkosten schützt.

---

## Validierungsplan (Wie testen wir?)

1.  **TypeScript & Build-Sicherheit:**
    Führen von `npx tsc --noEmit` im Root-Verzeichnis aus, um sicherzustellen, dass keine Interfaces durch die Löschaktion als "Missing" gemeldet werden.
2.  **Sanity-Check Berechnung (Rente & GKV):**
    Im Tooltest einen 67-Jährigen Rentner mit 3000€ Rente konfigurieren. Prüfen ob durch den fehligen 9/10-Check die Rente bei der GKV brav auf die korrekte KVdR Rate gemappt wird (ca. 12.5%, Hälfte AG via DRV und Hälfte Eigenanteil – und das gekappt durch die BBG).
3.  **Monetärer Proof Selbstbeteiligung:** 
    Durch den Rechner einen Basis-Nutzer jagen und im Step 6 Preferences zwischen "0€" und "600€" wechseln. Das Balkendiagramm im Ergebnis muss monatlich um exakt -50€ sinken.
