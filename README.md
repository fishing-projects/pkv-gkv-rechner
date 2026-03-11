# PKV vs. GKV Vergleichsrechner 2025

Ein umfassender, professioneller Vergleichsrechner für Private (PKV) vs. Gesetzliche (GKV) Krankenversicherung, speziell entwickelt für Menschen in der Lebens- und Familienplanungsphase.

## 🎯 Features

### Wizard-Formular (8 Schritte)
- **Persönliche Daten**: Alter, Geschlecht, Berufsstatus, Bundesland, Einkommen
- **Karriereplanung**: Gehaltsentwicklung, Renteneintritt, Selbstständigkeit, Sabbatical, Teilzeit
- **Familienstand**: Partnerschaft, Kinder, Heiratspläne
- **Familienplanung**: Geplante Kinder mit Timeline-Widget, Elternzeitplanung pro Kind
- **Gesundheit**: Gesundheitszustand, Vorerkrankungen, Arztbesuche
- **Leistungswünsche**: PKV-Tarifstufe, Zusatzleistungen, Prioritäten
- **Finanzen**: Budget, Selbstbeteiligung, Risikobereitschaft, Steuerklasse
- **Szenarien**: Worst-Case-Planung (Arbeitslosigkeit, Scheidung, Krankheit)

### Berechnungs-Engine
- **Projektion**: 40-60 Jahre in die Zukunft
- **Lebensphasen-Modellierung**: Anstellung, Selbstständigkeit, Elternzeit, Sabbatical, Rente
- **GKV-Berechnung**:
  - Beitragssätze 2025 (14,6% + Zusatzbeitrag)
  - Familienversicherung (kostenlose Mitversicherung Partner & Kinder)
  - Pflegeversicherung mit Kind-Rabatten (-0,25% pro Kind unter 25)
  - Elternzeit: Beitragsfrei für Pflichtversicherte
- **PKV-Berechnung**:
  - Altersabhängige Prämien (Eintrittsalter 20-60)
  - Kindertarife (100-200 EUR/Kind/Monat)
  - Arbeitgeberzuschuss (max. 471,32 EUR/Monat)
  - Altersrückstellungen (10% Zuschlag, Alter 21-60)
  - Beihilfe für Beamte (50% Aktiv, 70% Pensionär)
  - Elternzeit: Volle Beiträge ohne AG-Zuschuss!
- **4 Szenarien**: Optimistisch, Realistisch, Konservativ, Worst-Case

### Ergebnis-Dashboard
- **Empfehlungsbanner**: Ampel-System (GKV/PKV/Neutral) mit Score-Bar und Top-3-Gründen
- **Charts**:
  - Kostenprojektion (Liniendiagramm GKV vs. PKV)
  - Kumulierte Kosten (Area Chart mit Break-Even)
  - Break-Even-Anzeige mit Timeline
  - Summary-Cards (Gesamtkosten, Durchschnitt, Ersparnis)
- **Detailanalyse**:
  - Jahr-für-Jahr Vergleichstabelle (sortierbar, paginiert)
  - Key Insights (auto-generierte Warnungen & Empfehlungen)
  - Assumptions Panel (alle Berechnungsgrundlagen)
- **PDF-Export**: Mehrseitiger Report mit Empfehlung, Kosten, Insights

## 🚀 Installation & Start

```bash
# Dependencies installieren
npm install

# Dev-Server starten (http://localhost:5173)
npm run dev

# Production Build
npm run build

# Preview Production Build
npm run preview
```

## 📊 Tech-Stack

- **Framework**: React 18 + TypeScript
- **Build**: Vite
- **Styling**: Tailwind CSS v4
- **Charts**: Recharts
- **State**: Zustand (4 Slices, localStorage-Persistenz)
- **Forms**: React Hook Form + Zod-Validierung
- **PDF**: jsPDF + html2canvas

## 📁 Projektstruktur

```
src/
├── config/           # GKV/PKV-Parameter 2025, Bundesländer
├── engine/           # Framework-agnostische Berechnungs-Engine (12 Module)
├── store/            # Zustand-Store (4 Slices + Middleware)
├── components/
│   ├── ui/          # 14 UI-Primitives
│   ├── wizard/      # 8 Formularschritte + 4 Spezialfelder
│   ├── charts/      # 5 Chart-Komponenten
│   ├── results/     # Dashboard, Insights, Tabelle
│   └── export/      # PDF-Export
└── i18n/            # Deutsche UI-Texte
```

## ⚠️ Disclaimer

**Dieser Rechner dient ausschließlich zur Information** und ersetzt keine individuelle Beratung durch einen qualifizierten Versicherungsmakler.

Für verbindliche Auskünfte wenden Sie sich an Ihre Krankenkasse oder die Verbraucherzentrale.
