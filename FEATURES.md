# PKV vs. GKV Vergleichsrechner - Feature-Dokumentation

## 🎯 Projektziel

Umfassender Vergleichsrechner für Private (PKV) vs. Gesetzliche (GKV) Krankenversicherung mit Fokus auf Familienplanung und Lebensplanung über 40-60 Jahre.

## ✨ Implementierte Features

### 1. Wizard-Formular (8 Schritte)

#### Schritt 1: Persönliche Daten
- Alter (18-67)
- Geschlecht (männlich/weiblich/divers)
- Berufsstatus (Angestellt/Selbstständig/Beamter/Freiberufler)
- Bundesland (16 Optionen, inkl. Sachsen-Sonderregeln)
- Bruttojahreseinkommen (EUR-formatiert)
- Aktuelle Versicherung (GKV/PKV/keine)

#### Schritt 2: Karriereplanung
- Erwartete Gehaltsentwicklung (% p.a.)
- Geplantes Renteneintrittsalter (55-70)
- Selbstständigkeit geplant? (mit Jahr)
- Sabbatical geplant? (mit Jahr und Dauer)
- Teilzeit geplant? (mit Zeitraum und Prozent)

#### Schritt 3: Familienstand
- Familienstand (Ledig/Verheiratet/Lebenspartnerschaft/Geschieden)
- Partner-Einkommen (bedingt)
- Partner-Versicherungsstatus (bedingt)
- Heirat geplant? (bedingt, mit Jahr)
- Vorhandene Kinder (Array: Alter, Versicherung, In Ausbildung)

#### Schritt 4: Familienplanung ⭐
- Weitere Kinder geplant?
- **ChildrenPlanner-Widget** (Timeline für geplante Kinder)
  - Jahr-Auswahl pro Kind
  - Elternzeit-Slider (User)
  - Elternzeit-Slider (Partner)
  - Teilzeit während Elternzeit (mit %-Slider)
- PKV-Kostenwarnung bei Kinderwunsch

#### Schritt 5: Gesundheit
- Gesundheitszustand (4 Stufen)
- Vorerkrankungen (mit Kategorien)
- Raucher-Status
- Arztbesuche/Jahr (Slider 0-52)
- Geplante Behandlungen

#### Schritt 6: Leistungswünsche
- PKV-Tarifstufe (Cards: Basis/Komfort/Premium)
- Chefarzt, Einzelzimmer, Zahnersatz, Alternativmedizin, Auslandsschutz
- Wichtigkeit schneller Facharzttermine (Slider 1-10)
- Wichtigkeit erweiterter Vorsorge (Slider 1-10)

#### Schritt 7: Finanzen
- Maximale monatliche Kosten (100-2000 EUR)
- Selbstbeteiligung (0/300/600/900/1200/1500 EUR)
- Risikobereitschaft (Slider 1-10)
- Erwartete Rente (EUR/Monat)
- Steuerklasse (1-6)
- Immobilienfinanzierung

#### Schritt 8: Szenarien
- Gehaltsstagnation berücksichtigen?
- Arbeitslosigkeit (mit Jahr und Dauer)
- Scheidung/Trennung
- Schwere Krankheit

### 2. Berechnungs-Engine

#### GKV-Berechnung
- **Beitragssätze 2025:**
  - Allgemeiner Satz: 14,6%
  - Durchschnittlicher Zusatzbeitrag: 2,5%
  - Split: 50/50 Arbeitgeber/Arbeitnehmer
- **Familienversicherung:**
  - Kostenlose Mitversicherung (Einkommen < 535 EUR/Monat)
  - Ehepartner und Kinder bis 25 (in Ausbildung)
- **Pflegeversicherung:**
  - Basissatz: 3,6%
  - Kinderlosenzuschlag: +0,6% (ab 23 Jahre)
  - Kind-Rabatt: -0,25% pro Kind unter 25 (2.-5. Kind)
- **Elternzeit:**
  - Beitragsfrei für Pflichtversicherte (ohne Nebeneinkommen)
  - Familienversicherung möglich für Partner
- **Beitragsbemessungsgrenze:** 66.150 EUR/Jahr

#### PKV-Berechnung
- **Altersbasierte Prämien:**
  - Eintrittsalter 25: ~300 EUR/Monat
  - Eintrittsalter 30: ~400 EUR/Monat
  - Eintrittsalter 35: ~460 EUR/Monat
  - Eintrittsalter 40: ~520 EUR/Monat
- **Kindertarife:**
  - Basis: ~90 EUR/Monat
  - Komfort: ~140 EUR/Monat
  - Premium: ~200 EUR/Monat
  - Beamtenkinder: 20-30% davon (Beihilfe 80%)
- **Arbeitgeberzuschuss:**
  - 50% der Prämie, max. 471,32 EUR/Monat (KV)
  - Max. 93,71 EUR/Monat (PV)
- **Altersrückstellungen:**
  - 10% Zuschlag auf Prämie (Alter 21-60)
  - Reduziert Beitragssteigerung im Alter
- **Beihilfe für Beamte:**
  - Aktiv: 50%
  - Ehepartner: 70%
  - Kinder: 80%
  - Pensionär: 70%
- **Elternzeit:** ⚠️
  - Volle Beiträge laufen weiter
  - KEIN Arbeitgeberzuschuss
  - Partner-Tarif separat
- **Beitragsrückerstattung:**
  - ~1 Monatsbeitrag pro leistungsfreiem Jahr

#### Lebensphasen-Modellierung
- Anstellung (mit/ohne AG-Zuschuss)
- Selbstständigkeit
- Beamtentum (mit Beihilfe)
- Elternzeit (pro geplantem Kind)
- Sabbatical
- Teilzeit
- Arbeitslosigkeit (Szenario)
- Rente

#### Projektionslogik
- **Zeitraum:** Aktuelles Alter bis 90 Jahre
- **Jährliche Berechnung:**
  - Einkommen mit Wachstum/Inflation
  - GKV-Beitrag (KV + PV, AN + AG Anteil)
  - PKV-Prämie (mit Steigerung, Kinder, AR)
  - Differenz (positiv = PKV günstiger)
  - Kumulierte Differenz
- **Break-Even-Analyse:**
  - Jahr, in dem kumulierte Kosten gleich sind
  - Alter bei Break-Even
- **4 Szenarien:**
  - Optimistisch (niedrige Steigerungen)
  - Realistisch (Durchschnittswerte)
  - Konservativ (höhere Steigerungen)
  - Worst-Case (Arbeitslosigkeit, Scheidung)

#### Empfehlungs-Engine
- **Scoring-System (-100 bis +100):**
  - -100 = Stark GKV
  - 0 = Neutral
  - +100 = Stark PKV
- **Gewichtete Faktoren:**
  - Gesamtkosten (35%)
  - Kosten im Rentenalter (20%)
  - Familienkosten (15%)
  - Flexibilität (10%)
  - Leistungsumfang (10%)
  - Risikotoleranz (10%)
- **Auto-Insights:**
  - Familienversicherung-Ersparnis
  - Elternzeit-Mehrkosten PKV
  - Kind-Rabatt-Vorteil
  - Break-Even-Hinweise
  - Warnungen bei Risiken

### 3. Ergebnis-Dashboard

#### Empfehlungsbanner
- **Ampel-System:**
  - Grün: "Wir empfehlen die GKV"
  - Orange: "PKV könnte vorteilhaft sein"
  - Gelb: "Individuelle Beratung empfohlen"
- **Score-Bar:** Visuell (-100 bis +100)
- **Top-3-Gründe:** Bullet-Point-Liste

#### Charts (Recharts)
1. **Kostenprojektion (Liniendiagramm):**
   - GKV (blau) vs. PKV (orange)
   - X-Achse: Jahre
   - Y-Achse: Monatliche Kosten (EUR)
   - Brush für Zoom
   - Tooltip mit Details
   - Reference Line (aktuelles Jahr)

2. **Kumulierte Kosten (Area Chart):**
   - Gradient-Füllung
   - Break-Even-Markierung
   - Zeigt Gesamtbelastung über Zeit

3. **Break-Even-Display:**
   - Timeline-Visualisierung
   - "Break-Even im Jahr X (Alter Y)"
   - Farbcodierte Abschnitte

4. **Summary-Cards:**
   - GKV Total (mit Familienversicherung-Ersparnis)
   - PKV Total (mit AG-Zuschuss)
   - Badge "Günstiger"
   - Durchschnittliche monatliche Kosten

#### Detailanalyse
- **Vergleichstabelle:**
  - Jahr, Alter, Lebensphase
  - GKV/Monat, PKV/Monat
  - Differenz (farbcodiert)
  - Kumuliert
  - Sortierbar, paginiert (10 Zeilen/Seite)
  - CSV-Export

- **Key Insights:**
  - Auto-generierte Karten
  - Typen: Info, Warnung, Positiv, Negativ
  - Icons und Farben

- **Assumptions Panel:**
  - GKV-Parameter
  - PKV-Parameter
  - Szenario-Annahmen
  - Familienplanung-Details

#### PDF-Export
- Mehrseitiger Report
- Seite 1: Empfehlung, Summary, Top-Gründe
- Seite 2: Kostenübersicht
- Seite 3: Insights
- Seite 4: Disclaimer
- Download als `PKV-GKV-Vergleich_YYYY-MM-DD.pdf`

### 4. Technische Features

#### State Management (Zustand)
- **4 Slices:**
  - Wizard (currentStep, completedSteps)
  - FormData (alle 8 Schritte)
  - Calculation (Result, lastCalculated)
  - UI (activeTab, hoveredYear, mobileNav)
- **localStorage-Persistenz:**
  - Automatisches Speichern bei Änderungen
  - Nur Form-Daten, keine Results
  - Key: 'pkv-gkv-rechner'

#### Validierung (Zod)
- 8 Schemas (1 pro Step)
- Real-time Validation (mode: 'onChange')
- Conditional Rules
- Deutsche Fehlermeldungen

#### Performance
- **Code-Splitting:**
  - Jeder Wizard-Step = eigener Chunk
  - Lazy Loading mit React.Suspense
  - Charts nur auf Results-Seite
- **Optimierte Bundle-Size:**
  - Main: 1,27 MB (379 KB gzipped)
  - Inkl. Recharts (groß aber notwendig)
  - 24+ Chunks für optimales Laden

#### Accessibility
- **WCAG 2.1 AA konform:**
  - Kontraste min. 4.5:1
  - Touch-Targets min. 44x44px
  - Tastaturnavigation komplett
  - Screen-Reader-optimiert
  - ARIA-Labels überall
  - Focus-Indikatoren

#### Mobile-Optimierung
- **Breakpoints:**
  - Mobile: < 768px (Stack-Layout)
  - Tablet: 768-1023px (2-Spalten)
  - Desktop: 1024px+ (3-Spalten mit Sidebar)
- **Touch-freundlich:**
  - Große Buttons
  - Slider mit Touch-Support
  - Mobile-optimierte Tooltips

## 📊 Datenquellen

Alle Parameter basieren auf offiziellen Quellen (Stand Januar 2025):
- **GKV:** BMG, GKV-Spitzenverband, TK, AOK, Finanztip
- **PKV:** PKV-Verband, Stiftung Warentest, Verbraucherzentrale

## ⚠️ Haftungsausschluss

Dieser Rechner dient ausschließlich zur Information. Alle Berechnungen basieren auf Durchschnittswerten und Annahmen. Für verbindliche Auskünfte wenden Sie sich an Ihre Krankenkasse oder einen unabhängigen Versicherungsmakler.
