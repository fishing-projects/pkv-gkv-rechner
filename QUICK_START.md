# PKV vs. GKV Rechner - Quick Start Guide

## 🚀 Schnellstart

### 1. Dependencies installieren
```bash
npm install
```

### 2. Development Server starten
```bash
npm run dev
```
→ Öffnet automatisch `http://localhost:5173`

### 3. Production Build erstellen
```bash
npm run build
```
→ Output in `dist/` Ordner

### 4. Production Build testen
```bash
npm run preview
```
→ Öffnet `http://localhost:4173`

## 📁 Projektstruktur

```
pkv-gkv-rechner/
├── src/
│   ├── components/      # UI-Komponenten
│   │   ├── ui/         # 14 Basis-Komponenten
│   │   ├── wizard/     # 8 Wizard-Schritte
│   │   ├── charts/     # 5 Chart-Komponenten
│   │   ├── results/    # Dashboard & Analysen
│   │   ├── layout/     # Layout-Komponenten
│   │   └── export/     # PDF-Export
│   ├── engine/         # Berechnungs-Engine (framework-agnostisch)
│   │   ├── gkv/       # GKV-Berechnungen
│   │   ├── pkv/       # PKV-Berechnungen
│   │   ├── comparison/ # Vergleichslogik
│   │   └── scenarios/  # Szenarien
│   ├── store/          # Zustand State Management
│   ├── schemas/        # Zod-Validierung
│   ├── types/          # TypeScript-Typen
│   ├── config/         # GKV/PKV-Parameter 2025
│   ├── hooks/          # Custom React Hooks
│   ├── utils/          # Utilities
│   └── i18n/           # Deutsche Texte
├── public/             # Statische Assets
└── dist/              # Build-Output (nach npm run build)
```

## 🎯 Hauptfunktionen

### Wizard (8 Schritte)
1. **Persönliche Daten** - Alter, Beruf, Einkommen
2. **Karriereplanung** - Gehaltsentwicklung, Renteneintritt
3. **Familienstand** - Partner, vorhandene Kinder
4. **Familienplanung** - Geplante Kinder, Elternzeit
5. **Gesundheit** - Gesundheitszustand, Vorerkrankungen
6. **Leistungswünsche** - PKV-Tarifstufe, Zusatzleistungen
7. **Finanzen** - Budget, Selbstbeteiligung
8. **Szenarien** - Worst-Case-Planung

### Ergebnis-Dashboard
- **Empfehlungsbanner** mit Score und Top-3-Gründen
- **Charts**: Kostenprojektion, Kumulierte Kosten, Break-Even
- **Detailtabelle**: Jahr-für-Jahr-Vergleich (sortierbar, CSV-Export)
- **Key Insights**: Auto-generierte Warnungen & Tipps
- **PDF-Export**: Mehrseitiger Report

## 🛠️ NPM Scripts

| Script | Beschreibung |
|--------|--------------|
| `npm run dev` | Startet Development Server |
| `npm run build` | Erstellt Production Build |
| `npm run preview` | Testet Production Build |
| `npm run lint` | Führt ESLint aus |

## 🌐 Deployment

### Vercel
```bash
npm i -g vercel
vercel
```

### Netlify
```bash
npm i -g netlify-cli
netlify deploy
```

### GitHub Pages
```bash
npm run build
# dist/ Ordner deployen
```

## 📊 Parameter

Alle GKV/PKV-Parameter (Stand 2025) in:
- `src/config/gkv-params.ts`
- `src/config/pkv-params.ts`

### GKV 2025
- Beitragssatz: 14,6% + Zusatzbeitrag ~2,5%
- BBG: 66.150 EUR/Jahr
- Familienversicherung: Kostenlos für Partner & Kinder
- Pflegeversicherung: 3,6% (+0,6% kinderlos)

### PKV 2025
- Eintrittsalter-abhängige Prämien
- Kindertarife: ~100-200 EUR/Monat
- AG-Zuschuss max: 471,32 EUR/Monat (KV) + 93,71 EUR (PV)
- Altersrückstellungen: 10% Zuschlag (21-60 Jahre)

## 🧪 Testszenarien

1. **25J Single**, 55k Einkommen, Kinderwunsch in 5 Jahren
2. **30/32J Paar**, 1 Kind geplant, 14 Monate Elternzeit
3. **35J Familie**, 2 Kinder + 3. geplant
4. **28J Beamtin**, 2 Kinder geplant (mit Beihilfe)
5. **38J Selbstständiger**, 3 Kinder

## 💡 Tipps

### Development
- Hot Module Replacement (HMR) ist aktiviert
- TypeScript-Fehler werden im Terminal angezeigt
- State wird in localStorage gespeichert

### Performance
- Code-Splitting ist konfiguriert (24+ Chunks)
- Lazy Loading für Wizard-Steps
- Charts werden nur bei Bedarf geladen

### Debugging
- Redux DevTools aktiviert in Development
- Store-State in Browser-DevTools einsehbar
- localStorage-Key: `pkv-gkv-rechner`

## 📝 Wichtige Dateien

| Datei | Beschreibung |
|-------|--------------|
| `src/App.tsx` | Haupt-App-Komponente |
| `src/store/index.ts` | Zustand-Store |
| `src/engine/index.ts` | Berechnungs-Engine API |
| `src/schemas/` | Zod-Validierung |
| `src/i18n/de.ts` | Alle deutschen Texte |

## ⚠️ Hinweise

- **Disclaimer**: App enthält rechtlichen Hinweis (keine verbindliche Beratung)
- **Datenquellen**: Basierend auf offiziellen Parametern (Stand Jan 2025)
- **Browser**: Moderne Browser (Chrome, Firefox, Safari, Edge)
- **Node**: Mindestens v18+

## 🆘 Häufige Probleme

### Port bereits belegt
```bash
# Dev-Server auf anderem Port starten
npm run dev -- --port 3000
```

### Build-Fehler
```bash
# Cache löschen und neu installieren
rm -rf node_modules package-lock.json
npm install
npm run build
```

### localStorage voll
```bash
# Im Browser-DevTools:
localStorage.clear()
```

## 📚 Weitere Dokumentation

- `README.md` - Projekt-Übersicht
- `FEATURES.md` - Detaillierte Feature-Liste
- `PROJECT_STATUS.md` - Aktueller Status
- `IMPLEMENTATION_COMPLETE.md` - Abschluss-Dokumentation

## 🎉 Los geht's!

```bash
npm install && npm run dev
```

Viel Erfolg mit dem PKV vs. GKV Vergleichsrechner!
