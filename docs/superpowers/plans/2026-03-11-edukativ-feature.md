# Edukatives PKV/GKV-Wizard-Erlebnis — Implementierungsplan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Jeden Wizard-Step mit edukativen Inhalten (StepIntro, EduCards, dynamischen Warnungen, Glossar) ausstatten und die Results-Seite um eine "Warum dieses Ergebnis?"-Sektion erweitern.

**Architecture:** Drei-Schichten-Bildungsmodell: (1) immer sichtbarer StepIntro, (2) optionale EduCard-Akkordeons, (3) dynamische ContextualAlerts aus einer zentralen Trigger-Engine. Ein GlossaryModal macht Fachbegriffe überall klickbar. Die Results-Seite erhält eine `ResultsEduSection` mit den Top-3-Faktoren des Ergebnisses.

**Tech Stack:** React 18, TypeScript 5.9, Tailwind CSS v4, Zustand 5, Vite

**Spec:** `docs/superpowers/specs/2026-03-11-edukativ-design.md`

---

## Dateistruktur

**Neue Dateien:**
```
src/types/edu.ts                              — EduTrigger, EduFactor, GlossaryEntry Interfaces
src/i18n/glossary.ts                          — 21 Glossareinträge (statische Daten)
src/engine/eduTriggers.ts                     — Trigger-Funktionen pro Step
src/engine/eduFactors.ts                      — getTopEduFactors() für Results
src/components/ui/StepIntro.tsx               — Immer-sichtbarer Step-Kontext-Header
src/components/ui/EduCard.tsx                 — Akkordeon mit Kurz-Info + Deep-Dive
src/components/ui/GlossaryTerm.tsx            — Inline-Link-Wrapper für Fachbegriffe
src/components/ui/GlossaryModal.tsx           — Zentrales Glossar-Modal mit Suche
src/components/ui/ContextualAlert.tsx         — Dynamische Trigger-Warnungen
src/components/results/ResultsEduSection.tsx  — "Warum dieses Ergebnis?"-Sektion
```

**Modifizierte Dateien:**
```
src/store/slices/ui-slice.ts                  — Glossar-Modal-State hinzufügen
src/components/wizard/step-config.ts          — getStepIndex() Hilfsfunktion
src/components/ui/index.ts                    — Neue Komponenten re-exportieren
src/components/wizard/steps/Step1PersonalData.tsx    — personal
src/components/wizard/steps/Step2CareerPlanning.tsx  — career
src/components/wizard/steps/Step3FamilyStatus.tsx    — family
src/components/wizard/steps/Step4FamilyPlanning.tsx  — familyPlanning
src/components/wizard/steps/Step5Health.tsx          — health
src/components/wizard/steps/Step6Preferences.tsx     — preferences
src/components/wizard/steps/Step8Scenarios.tsx       — scenarios
src/components/results/ResultsDashboard.tsx          — ResultsEduSection einbinden
```

---

## Chunk 1: Foundation

*Ziel: Typen, Glossar-Daten, UISlice-Erweiterung und step-config Hilfsfunktion bereitstellen. Kein UI, keine Logik — nur Datenschicht.*

---

### Task 1: Typen definieren

**Files:**
- Create: `src/types/edu.ts`

- [ ] **Schritt 1: Typen-Datei anlegen**

```typescript
// src/types/edu.ts

export type AlertSeverity = 'warning' | 'caution' | 'info' | 'success';

export interface EduTrigger {
  id: string;           // Eindeutige ID für React key
  severity: AlertSeverity;
  text: string;
}

export interface EduFactor {
  title: string;           // z.B. "Familienversicherung spart 4.800 €/Jahr"
  explanation: string;     // 1-2 Sätze Begründung
  annualImpactEur: number; // Positiv = GKV-Vorteil, Negativ = PKV-Vorteil
  stepId: string;          // Für Deep-Link zurück zum Step
  eduCardIndex?: number;   // Optional: welche EduCard direkt öffnen
}

export interface GlossaryEntry {
  term: string;       // Anzeigename
  short: string;      // 1-Satz-Definition (Tooltip-Vorschau)
  long: string;       // Vollständige Erklärung (Modal)
  learnMore?: string; // Optionaler externer Link
}
```

- [ ] **Schritt 2: Commit**

```bash
git add src/types/edu.ts
git commit -m "feat(edu): add EduTrigger, EduFactor, GlossaryEntry types"
```

---

### Task 2: Glossar-Daten anlegen

**Files:**
- Create: `src/i18n/glossary.ts`

- [ ] **Schritt 1: Glossar-Datei anlegen**

```typescript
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
```

- [ ] **Schritt 2: Commit**

```bash
git add src/i18n/glossary.ts
git commit -m "feat(edu): add 21-entry glossary data"
```

---

### Task 3: UISlice und step-config erweitern

**Files:**
- Modify: `src/store/slices/ui-slice.ts`
- Modify: `src/components/wizard/step-config.ts`

- [ ] **Schritt 1: UISlice um Glossar-State erweitern**

In `src/store/slices/ui-slice.ts` die Interface, den initialState und die Actions ergänzen:

```typescript
// Zur UISlice Interface hinzufügen:
export interface UISlice {
  activeResultsTab: number;
  hoveredYear: number | null;
  isMobileNavOpen: boolean;
  // NEU:
  glossaryOpen: boolean;
  glossaryActiveTerm: string | null;

  setActiveResultsTab: (tab: number) => void;
  setHoveredYear: (year: number | null) => void;
  toggleMobileNav: () => void;
  // NEU:
  openGlossary: (term?: string) => void;
  closeGlossary: () => void;
}

// Zum initialUIState hinzufügen:
const initialUIState = {
  activeResultsTab: 0,
  hoveredYear: null as number | null,
  isMobileNavOpen: false,
  // NEU:
  glossaryOpen: false,
  glossaryActiveTerm: null as string | null,
};

// Zu createUISlice hinzufügen:
openGlossary: (term?: string) => {
  set({ glossaryOpen: true, glossaryActiveTerm: term ?? null });
},
closeGlossary: () => {
  set({ glossaryOpen: false, glossaryActiveTerm: null });
},
```

- [ ] **Schritt 2: `getStepIndex()` in step-config.ts ergänzen**

Am Ende von `src/components/wizard/step-config.ts` hinzufügen:

```typescript
/**
 * Gibt den numerischen Index eines Steps für den gegebenen Modus zurück.
 * Gibt -1 zurück wenn die Step-ID nicht gefunden wird.
 */
export function getStepIndex(stepId: string, modus: RechnerModus): number {
  const steps = getStepsForModus(modus);
  return steps.findIndex((s) => s.id === stepId);
}
```

- [ ] **Schritt 3: Commit**

```bash
git add src/store/slices/ui-slice.ts src/components/wizard/step-config.ts
git commit -m "feat(edu): add glossary state to UISlice, add getStepIndex helper"
```

---

## Chunk 2: UI-Komponenten

*Ziel: Alle 5 neuen UI-Komponenten bauen und in den Barrel-Export aufnehmen. Noch keine Integration in Steps.*

---

### Task 4: StepIntro-Komponente

**Files:**
- Create: `src/components/ui/StepIntro.tsx`

- [ ] **Schritt 1: Komponente erstellen**

```typescript
// src/components/ui/StepIntro.tsx
import React from 'react';

interface StepIntroProps {
  icon?: string;        // Emoji oder Tailwind-kompatibles Icon
  text: string;         // Kontext-Satz (2-3 Sätze, kann HTML-Entities enthalten)
  className?: string;
}

export const StepIntro: React.FC<StepIntroProps> = ({ icon, text, className = '' }) => {
  return (
    <div
      className={`
        flex gap-3 p-4 rounded-xl
        bg-[var(--color-gkv-light,#eff6ff)]
        border border-[var(--color-gkv,#3b82f6)] border-opacity-30
        mb-6
        ${className}
      `.trim()}
    >
      {icon && (
        <span className="text-2xl shrink-0 mt-0.5" aria-hidden="true">
          {icon}
        </span>
      )}
      <p className="text-sm text-gray-700 leading-relaxed">{text}</p>
    </div>
  );
};

export type { StepIntroProps };
```

- [ ] **Schritt 2: Visuell prüfen** — Komponente kurz in Step1PersonalData.tsx einfügen, im Browser prüfen, wieder entfernen. Nur zur Qualitätskontrolle.

- [ ] **Schritt 3: Commit**

```bash
git add src/components/ui/StepIntro.tsx
git commit -m "feat(edu): add StepIntro component"
```

---

### Task 5: EduCard-Komponente

**Files:**
- Create: `src/components/ui/EduCard.tsx`

- [ ] **Schritt 1: Komponente erstellen**

```typescript
// src/components/ui/EduCard.tsx
import React, { useState } from 'react';
import { ChevronDown, BookOpen } from 'lucide-react'; // Lucide ist bereits im Projekt

interface EduCardProps {
  title: string;           // z.B. "Wer darf in die PKV?"
  shortInfo: React.ReactNode;  // Kurz-Info (immer sichtbar nach Öffnen)
  deepDive: React.ReactNode;   // Tiefergehendes Wissen
  defaultOpen?: boolean;
  className?: string;
}

export const EduCard: React.FC<EduCardProps> = ({
  title,
  shortInfo,
  deepDive,
  defaultOpen = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [showDeepDive, setShowDeepDive] = useState(false);

  return (
    <div
      className={`
        rounded-xl border border-gray-200 bg-gray-50
        overflow-hidden mb-3
        ${className}
      `.trim()}
    >
      {/* Header — immer sichtbar, klickbar */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          if (isOpen) setShowDeepDive(false);
        }}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-gray-100 transition-colors"
        aria-expanded={isOpen}
      >
        <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <BookOpen size={15} className="text-[var(--color-gkv,#3b82f6)] shrink-0" />
          {title}
        </span>
        <ChevronDown
          size={16}
          className={`text-gray-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Inhalt */}
      {isOpen && (
        <div className="px-4 pb-4 pt-1">
          {/* Kurz-Info */}
          <div className="text-sm text-gray-600 leading-relaxed mb-3">
            {shortInfo}
          </div>

          {/* Deep-Dive Toggle */}
          <button
            type="button"
            onClick={() => setShowDeepDive(!showDeepDive)}
            className="text-xs text-[var(--color-gkv,#3b82f6)] hover:underline font-medium"
          >
            {showDeepDive ? '▲ Weniger anzeigen' : '▼ So funktioniert\'s genau'}
          </button>

          {/* Deep-Dive Content */}
          {showDeepDive && (
            <div className="mt-3 text-sm text-gray-600 leading-relaxed border-t border-gray-200 pt-3">
              {deepDive}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export type { EduCardProps };
```

- [ ] **Schritt 2: Commit**

```bash
git add src/components/ui/EduCard.tsx
git commit -m "feat(edu): add EduCard accordion component"
```

---

### Task 6: GlossaryTerm + GlossaryModal

**Files:**
- Create: `src/components/ui/GlossaryTerm.tsx`
- Create: `src/components/ui/GlossaryModal.tsx`

- [ ] **Schritt 1: GlossaryTerm erstellen**

```typescript
// src/components/ui/GlossaryTerm.tsx
import React from 'react';
import { useInsuranceStore } from '../../store';

interface GlossaryTermProps {
  termKey: string;       // Key aus GLOSSARY (z.B. "JAEG")
  children: React.ReactNode; // Anzeigetext
}

export const GlossaryTerm: React.FC<GlossaryTermProps> = ({ termKey, children }) => {
  const openGlossary = useInsuranceStore((s) => s.openGlossary);

  return (
    <button
      type="button"
      onClick={() => openGlossary(termKey)}
      className="
        text-[var(--color-gkv,#3b82f6)] underline decoration-dotted
        hover:decoration-solid cursor-help
        font-inherit text-inherit
      "
      aria-label={`Begriff erklären: ${String(children)}`}
    >
      {children}
    </button>
  );
};
```

- [ ] **Schritt 2: GlossaryModal erstellen**

```typescript
// src/components/ui/GlossaryModal.tsx
import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { GLOSSARY } from '../../i18n/glossary';
import { useInsuranceStore } from '../../store';

export const GlossaryModal: React.FC = () => {
  const { glossaryOpen, glossaryActiveTerm, closeGlossary } = useInsuranceStore((s) => ({
    glossaryOpen: s.glossaryOpen,
    glossaryActiveTerm: s.glossaryActiveTerm,
    closeGlossary: s.closeGlossary,
  }));

  const [searchQuery, setSearchQuery] = useState('');

  // Reset Suche beim Öffnen/Schließen
  useEffect(() => {
    if (!glossaryOpen) setSearchQuery('');
  }, [glossaryOpen]);

  const allEntries = Object.entries(GLOSSARY);
  const filtered = searchQuery.trim()
    ? allEntries.filter(
        ([key, entry]) =>
          entry.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entry.short.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allEntries;

  const activeTerm = glossaryActiveTerm ? GLOSSARY[glossaryActiveTerm] : null;

  return (
    <Modal
      isOpen={glossaryOpen}
      onClose={closeGlossary}
      title="Fachbegriff-Glossar"
      size="lg"
    >
      <div className="flex flex-col gap-4">
        {/* Suche */}
        <input
          type="search"
          placeholder="Begriff suchen..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--color-gkv,#3b82f6)]"
          autoFocus={!glossaryActiveTerm}
        />

        {/* Direkt-Anzeige des angeklickten Terms */}
        {activeTerm && !searchQuery && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-1">{activeTerm.term}</h3>
            <p className="text-sm text-gray-700 leading-relaxed">{activeTerm.long}</p>
          </div>
        )}

        {/* Liste aller / gefilterten Begriffe */}
        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
          {filtered.map(([key, entry]) => (
            <button
              key={key}
              type="button"
              onClick={() => useInsuranceStore.getState().openGlossary(key)}
              className={`
                w-full text-left px-3 py-3 hover:bg-gray-50 transition-colors
                ${glossaryActiveTerm === key && !searchQuery ? 'hidden' : ''}
              `}
            >
              <p className="text-sm font-medium text-gray-800">{entry.term}</p>
              <p className="text-xs text-gray-500 mt-0.5">{entry.short}</p>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="py-4 text-center text-sm text-gray-400">Kein Begriff gefunden.</p>
          )}
        </div>
      </div>
    </Modal>
  );
};
```

- [ ] **Schritt 3: GlossaryModal in App-Root einbinden** (`src/App.tsx` oder das Top-Level-Layout). Suche die Root-Komponente und füge `<GlossaryModal />` einmalig hinzu:

```typescript
// In der Root-Komponente (App.tsx oder ähnlich):
import { GlossaryModal } from './components/ui/GlossaryModal';
// Im JSX, z.B. direkt vor dem schließenden </div> des Root-Elements:
<GlossaryModal />
```

- [ ] **Schritt 4: Commit**

```bash
git add src/components/ui/GlossaryTerm.tsx src/components/ui/GlossaryModal.tsx
git commit -m "feat(edu): add GlossaryTerm inline link and GlossaryModal"
```

---

### Task 7: ContextualAlert-Komponente

**Files:**
- Create: `src/components/ui/ContextualAlert.tsx`

- [ ] **Schritt 1: Komponente erstellen**

`ContextualAlert` nimmt eine Liste von `EduTrigger`-Objekten und rendert für jedes eine `Alert`-Komponente mit dem passenden Variant.

```typescript
// src/components/ui/ContextualAlert.tsx
import React from 'react';
import { Alert } from './Alert';
import type { EduTrigger, AlertSeverity } from '../../types/edu';

// Mapping von EduTrigger-Severity auf Alert-Variant
const severityToVariant: Record<AlertSeverity, 'warning' | 'info' | 'success' | 'error'> = {
  warning: 'error',    // 🔴 kritisch → rot
  caution: 'warning',  // ⚠️ Vorsicht → gelb
  info: 'info',        // ℹ️ neutral → blau
  success: 'success',  // ✅ positiv → grün
};

interface ContextualAlertProps {
  triggers: EduTrigger[];
  className?: string;
}

export const ContextualAlert: React.FC<ContextualAlertProps> = ({
  triggers,
  className = '',
}) => {
  if (triggers.length === 0) return null;

  return (
    <div className={`flex flex-col gap-2 mb-4 ${className}`}>
      {triggers.map((trigger) => (
        <Alert
          key={trigger.id}
          variant={severityToVariant[trigger.severity]}
        >
          {trigger.text}
        </Alert>
      ))}
    </div>
  );
};

export type { ContextualAlertProps };
```

- [ ] **Schritt 2: Commit**

```bash
git add src/components/ui/ContextualAlert.tsx
git commit -m "feat(edu): add ContextualAlert component"
```

---

### Task 8: Barrel-Export aktualisieren

**Files:**
- Modify: `src/components/ui/index.ts`

- [ ] **Schritt 1: Neue Exporte hinzufügen**

Am Ende von `src/components/ui/index.ts` anfügen:

```typescript
export { StepIntro } from './StepIntro';
export type { StepIntroProps } from './StepIntro';

export { EduCard } from './EduCard';
export type { EduCardProps } from './EduCard';

export { GlossaryTerm } from './GlossaryTerm';

export { GlossaryModal } from './GlossaryModal';

export { ContextualAlert } from './ContextualAlert';
export type { ContextualAlertProps } from './ContextualAlert';
```

- [ ] **Schritt 2: Build prüfen** — `npm run build` ausführen und sicherstellen, dass keine TypeScript-Fehler auftreten.

- [ ] **Schritt 3: Commit**

```bash
git add src/components/ui/index.ts
git commit -m "feat(edu): export new edu UI components from barrel"
```

---

## Chunk 3: Trigger-Engine

*Ziel: Zentrale Engine mit einer Trigger-Funktion pro Step. Pure Funktionen — keine UI-Abhängigkeiten.*

---

### Task 9: eduTriggers.ts

**Files:**
- Create: `src/engine/eduTriggers.ts`

Die Datei exportiert eine Funktion pro Step: `getPersonalTriggers`, `getCareerTriggers`, etc. Jede nimmt relevante Formular-Werte entgegen und gibt `EduTrigger[]` zurück.

**Hilfsfunktion zum Erstellen von Triggern:**
```typescript
const trigger = (id: string, severity: AlertSeverity, text: string): EduTrigger => ({
  id, severity, text,
});
```

- [ ] **Schritt 1: Datei erstellen**

```typescript
// src/engine/eduTriggers.ts
import type { EduTrigger, AlertSeverity } from '../types/edu';

// ─── Hilfsfunktion ──────────────────────────────────────────────────────────
const t = (id: string, severity: AlertSeverity, text: string): EduTrigger => ({
  id, severity, text,
});

// ─── PKV-Tendenz ────────────────────────────────────────────────────────────
// Ein Nutzer zeigt PKV-Tendenz wenn einer der folgenden Punkte zutrifft:
// - Bereits PKV-versichert
// - Selbstständig oder freiberuflich
// - Angestellt UND Einkommen >= JAEG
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
      'warning',
      'Mit 45+ ist ein PKV-Einstieg als Angestellter nur noch in Ausnahmefällen finanziell sinnvoll. Das Modell zeigt dir warum.'
    ));
  } else if (params.alter >= 40) {
    triggers.push(t(
      'personal-alter-40',
      'caution',
      'PKV-Einstieg nach 40: Deine Prämie startet deutlich höher, da kaum noch Altersrückstellungen aufgebaut werden können.'
    ));
  }

  if (params.berufsstatus === 'selbststaendig') {
    triggers.push(t(
      'personal-selbststaendig',
      'info',
      'Als Selbstständiger hast du jederzeit freie Wahl — unabhängig vom Einkommen. Beachte aber: Der Rückweg in die GKV ist sehr schwer.'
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
  erwarteteRente: number;          // Monatswert in €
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
  partnerEinkommenJahr: number;  // Jahreswert in €
  partnerVersicherung: string;
  eigeneVersicherungTendenz: string; // 'gkv' | 'pkv'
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
    params.partnerVersicherung === 'pkv' &&
    params.eigeneVersicherungTendenz === 'gkv'
  ) {
    triggers.push(t(
      'family-mischpaar',
      'info',
      'Ihr seid ein gemischtes Paar (GKV + PKV). Die Kinderversicherung hängt davon ab, wer mehr verdient.'
    ));
  }

  if (params.heiratGeplant && params.partnerVersicherung === 'gkv') {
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
      '2+ Kinder in der PKV bedeuten 300–500 €/Monat Mehrkosten gegenüber der GKV. Das ist oft der entscheidende Faktor gegen die PKV.'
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
      'Ohne Zusatzleistungen nähert sich die PKV einer erweiterten GKV an. Überlege, welche Leistungen dir wirklich wichtig sind.'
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
  breErwartung: number; // 10-100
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
      'Bei bestehenden Risiken ist die GKV das sicherere Netz — keine Kündigung, kein Aufschlag wegen Krankheit.'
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
```

- [ ] **Schritt 2: Commit**

```bash
git add src/engine/eduTriggers.ts
git commit -m "feat(edu): add eduTriggers engine with per-step trigger functions"
```

---

## Chunk 4: Step-Integration

*Ziel: Alle 7 Step-Komponenten mit StepIntro, EduCards und ContextualAlerts erweitern.*

**Muster für jede Step-Komponente:**
1. Imports am Anfang ergänzen
2. Store-Werte für Trigger-Logik lesen (bereits über `useInsuranceStore` verfügbar)
3. `StepIntro` direkt unter dem Step-Titel einfügen
4. `EduCard`-Instanzen am Ende des Formularbereichs (vor Navigation) einfügen
5. `ContextualAlert` zwischen StepIntro und Formular

---

### Task 10: Step `personal` (Step1PersonalData.tsx)

**Files:**
- Modify: `src/components/wizard/steps/Step1PersonalData.tsx`

- [ ] **Schritt 1: Imports ergänzen**

```typescript
import { StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { getPersonalTriggers } from '../../../engine/eduTriggers';
```

- [ ] **Schritt 2: Trigger-Logik ergänzen** — direkt vor dem return-Statement:

```typescript
const triggers = getPersonalTriggers({
  alter: watchedAlter ?? alter,
  berufsstatus: watchedBerufsstatus ?? berufsstatus,
  bruttoJahreseinkommen: watchedBruttoJahreseinkommen ?? bruttoJahreseinkommen,
});
```

- [ ] **Schritt 3: StepIntro + ContextualAlert + EduCards einbauen**

Direkt nach dem äußersten `<div>` (oder nach dem `<h2>` Step-Titel) einfügen:

```tsx
<StepIntro
  icon="🏥"
  text="Alter und Berufsstatus sind die zwei Schlüsselfaktoren, die entscheiden, ob du überhaupt zwischen PKV und GKV wählen kannst — und was die PKV dich kosten würde."
/>

<ContextualAlert triggers={triggers} />
```

Am Ende des Formularbereichs (vor dem schließenden Tag des Container-Divs), EduCards einfügen:

```tsx
<div className="mt-6 space-y-0">
  <EduCard
    title="Wer darf in die PKV?"
    shortInfo={
      <span>
        Als Angestellter brauchst du ein Jahresbrutto über der{' '}
        <GlossaryTerm termKey="Versicherungspflichtgrenze">Versicherungspflichtgrenze</GlossaryTerm>
        . Als Selbstständiger, Freiberufler oder Beamter hast du immer freie Wahl.
      </span>
    }
    deepDive={
      <span>
        Angestellte müssen die <GlossaryTerm termKey="JAEG">JAEG</GlossaryTerm> (2026: 77.400 €/Jahr = 6.450 €/Monat brutto) überschreiten — und zwar voraussichtlich auch im nächsten Jahr.
        Selbstständige, Freiberufler und Beamte können unabhängig vom Einkommen wechseln.
        Der Rückweg in die GKV ist als Selbstständiger extrem schwer — faktisch nur durch eine Anstellung unter der JAEG möglich.
        <br /><br />
        <strong>Beamte</strong> erhalten eine <GlossaryTerm termKey="Beihilfe">Beihilfe</GlossaryTerm> vom Dienstherren (50–80 % der Kosten) — deshalb ist die PKV für Beamte fast immer günstiger.
      </span>
    }
  />
  <EduCard
    title="Warum ist dein Alter so entscheidend?"
    shortInfo={
      <span>
        Je jünger du die PKV startest, desto günstiger bleibt sie. Der Grund:{' '}
        <GlossaryTerm termKey="Altersrueckstellungen">Altersrückstellungen</GlossaryTerm> — ein Puffer für später.
      </span>
    }
    deepDive="Die PKV kalkuliert bei Eintritt deinen Beitrag auf Basis deines Alters und Gesundheitszustands. Gleichzeitig baust du Altersrückstellungen auf — angespartes Kapital, das im Alter die Prämien drückt. Beispiel: Einstieg mit 30 → ~350 €/Monat (Komfort-Tarif). Einstieg mit 45 → ~550 €/Monat für dasselbe Leistungsniveau. Altersrückstellungen sind beim Anbieterwechsel nur als Portabilitätsbetrag (§ 204 VVG) übertragbar — oft deutlich weniger als das Gesamtguthaben."
  />
</div>
```

- [ ] **Schritt 4: Im Browser prüfen** — Step 1 aufrufen, StepIntro sichtbar, EduCards aufklappbar, Glossarbegriffe öffnen das Modal.

- [ ] **Schritt 5: Commit**

```bash
git add src/components/wizard/steps/Step1PersonalData.tsx
git commit -m "feat(edu): add StepIntro, EduCards, triggers to personal step"
```

---

### Task 11: Step `career` (Step2CareerPlanning.tsx)

**Files:**
- Modify: `src/components/wizard/steps/Step2CareerPlanning.tsx`

- [ ] **Schritt 1: Imports + Trigger-Logik**

```typescript
import { StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { getCareerTriggers, hasPkvTendenz } from '../../../engine/eduTriggers';
```

```typescript
// Trigger berechnen (im Komponenten-Body, vor return):
const pkvTendenz = hasPkvTendenz({
  aktuelleVersicherung,
  berufsstatus,
  bruttoJahreseinkommen,
});

const triggers = getCareerTriggers({
  sabbaticalGeplant: watch('sabbaticalGeplant') ?? sabbaticalGeplant,
  selbststaendigkeitGeplant: watch('selbststaendigkeitGeplant') ?? selbststaendigkeitGeplant,
  erwarteteRente: watch('erwarteteRente') ?? erwarteteRente,
  hasPkvTendenz: pkvTendenz,
});
```

- [ ] **Schritt 2: StepIntro, ContextualAlert und EduCards einbauen**

```tsx
<StepIntro
  icon="💼"
  text="Deine PKV-Prämie kennt kein Auf und Ab mit deinem Gehalt. Was heute erschwinglich ist, kann bei Sabbatical, Elternzeit oder im Rentenalter zur Falle werden."
/>

<ContextualAlert triggers={triggers} />
```

EduCards am Ende des Formulars:

```tsx
<div className="mt-6 space-y-0">
  <EduCard
    title="Sabbatical & Teilzeit — der PKV-Starre-Effekt"
    shortInfo={
      <span>
        In der GKV sinkt dein Beitrag automatisch mit deinem Gehalt. Die PKV-Prämie bleibt —
        und der <GlossaryTerm termKey="Arbeitgeberzuschuss">Arbeitgeberzuschuss</GlossaryTerm> fällt weg.
      </span>
    }
    deepDive="Wer in der PKV ein unbezahltes Sabbatical macht, trägt plötzlich 100 % des Beitrags selbst — der Arbeitgeberzuschuss (2026: max. 421,76 €/Monat) entfällt sofort. Bei 700 €/Monat Beitrag: statt 350 €, plötzlich 700 € — in einem Monat ohne Gehalt. In der GKV fällst du bei Sabbatical automatisch in die Familienversicherung (sofern Partner GKV hat) oder zahlst Mindestbeiträge."
  />
  <EduCard
    title="Selbstständigkeit — der Punkt ohne Rückkehr"
    shortInfo={
      <span>
        Selbstständige in der PKV zahlen den vollen Beitrag allein. Zurück in die GKV?
        Fast unmöglich. Das <GlossaryTerm termKey="Krankentagegeld">Krankentagegeld</GlossaryTerm> wird plötzlich essentiell.
      </span>
    }
    deepDive="Als Selbstständiger gibt es keinen Arbeitgeberzuschuss. Du zahlst den vollen Beitrag — bei einem Komfort-Tarif mit Krankentagegeld oft 800–1.000 €/Monat. Wer einmal als Selbstständiger in der PKV ist und unter 55 bleibt, kommt praktisch nicht mehr in die GKV zurück."
  />
  <EduCard
    title="Die PKV-Falle im Rentenalter"
    shortInfo={
      <span>
        Rentner in der <GlossaryTerm termKey="KVdR">KVdR</GlossaryTerm> zahlen nur auf ihre Rente Beiträge.
        Wer die <GlossaryTerm termKey="NeunZehntelRegelung">9/10-Regelung</GlossaryTerm> nicht erfüllt, zahlt auf alles.
      </span>
    }
    deepDive="Die KVdR gilt nur, wer in der zweiten Berufshälfte mindestens 9/10 der Zeit GKV-versichert war. Wer das nicht schafft, ist im Alter freiwillig gesetzlich versichert — und zahlt GKV-Beiträge auf die gesamte Einkommenssumme: Rente + Mieteinnahmen + Kapitalerträge. Beispiel: 2.000 € Rente + 1.000 € Mieteinnahmen = ~525 €/Monat GKV-Beitrag statt ~350 € in der KVdR."
  />
</div>
```

- [ ] **Schritt 3: Commit**

```bash
git add src/components/wizard/steps/Step2CareerPlanning.tsx
git commit -m "feat(edu): add edu content to career step"
```

---

### Task 12: Step `family` (Step3FamilyStatus.tsx)

**Files:**
- Modify: `src/components/wizard/steps/Step3FamilyStatus.tsx`

- [ ] **Schritt 1: Imports + Trigger-Logik**

```typescript
import { StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { getFamilyTriggers } from '../../../engine/eduTriggers';
```

```typescript
const triggers = getFamilyTriggers({
  partnerVorhanden: !!watch('partnerVorhanden'),
  partnerEinkommenJahr: watch('partnerEinkommen') ?? partnerEinkommen,
  partnerVersicherung: watch('partnerVersicherung') ?? partnerVersicherung,
  eigeneVersicherungTendenz: aktuelleVersicherung,
  heiratGeplant: watch('heiratGeplant') ?? heiratGeplant,
});
```

- [ ] **Schritt 2: StepIntro, ContextualAlert und EduCards einbauen**

```tsx
<StepIntro
  icon="👨‍👩‍👧"
  text="Ob dein Partner und Kinder kostenlos mitversichert sind oder nicht, kann den PKV/GKV-Vergleich um hunderte Euro pro Monat verschieben."
/>
<ContextualAlert triggers={triggers} />
```

```tsx
<div className="mt-6 space-y-0">
  <EduCard
    title="Familienversicherung — der größte GKV-Vorteil"
    shortInfo={
      <span>
        Partner und Kinder ohne Einkommen sind in der GKV kostenlos mitversichert (
        <GlossaryTerm termKey="Familienversicherung">Familienversicherung</GlossaryTerm>
        ). In der PKV zahlt jeder seinen eigenen Beitrag.
      </span>
    }
    deepDive={
      <span>
        Die gesetzliche Familienversicherung gilt, wenn der Partner max. 505 €/Monat (
        <GlossaryTerm termKey="MinijobGrenze">Minijob-Grenze</GlossaryTerm>, 2026) verdient und nicht selbst PKV-versichert ist.
        Kinder sind immer kostenlos mitversichert. In der PKV: Jeder Vertrag ist individuell.
        Ein PKV-Kindertarif kostet 150–250 €/Monat, ein Partner-Tarif 200–600 €/Monat.
      </span>
    }
  />
  <EduCard
    title="Das PKV/GKV-Mischpaar — wer zahlt was?"
    shortInfo="Wenn ein Partner GKV, der andere PKV hat, hängt die Kinderversicherung vom Einkommen ab. Das ist komplizierter als es klingt."
    deepDive="Bei gemischten Paaren gilt: Überschreitet der PKV-Versicherte die JAEG und verdient mehr als der GKV-Partner, kann das Kind nicht kostenlos in die GKV-Familienversicherung. Es muss entweder PKV-versichert (150–250 €/Monat) oder freiwillig GKV-Mitglied werden. Verdient der GKV-Partner mehr, greift die kostenlose Familienversicherung für das Kind."
  />
</div>
```

- [ ] **Schritt 3: Commit**

```bash
git add src/components/wizard/steps/Step3FamilyStatus.tsx
git commit -m "feat(edu): add edu content to family step"
```

---

### Task 13: Step `familyPlanning` (Step4FamilyPlanning.tsx)

**Files:**
- Modify: `src/components/wizard/steps/Step4FamilyPlanning.tsx`

- [ ] **Schritt 1: Imports + Trigger-Logik**

```typescript
import { StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { getFamilyPlanningTriggers, hasPkvTendenz } from '../../../engine/eduTriggers';
```

```typescript
const pkvTendenz = hasPkvTendenz({ aktuelleVersicherung, berufsstatus, bruttoJahreseinkommen });
const triggers = getFamilyPlanningTriggers({
  geplanteKinderAnzahl: (watch('geplanteKinder') ?? geplanteKinder)?.length ?? 0,
  elternzeitGeplant: (watch('geplanteKinder') ?? geplanteKinder)?.some((k: any) => k.elternzeit) ?? false,
  hasPkvTendenz: pkvTendenz,
});
```

- [ ] **Schritt 2: StepIntro, ContextualAlert und EduCards einbauen**

```tsx
<StepIntro
  icon="👶"
  text="Geplante Kinder sind der Faktor mit dem größten finanziellen Hebel im PKV/GKV-Vergleich. Jedes Kind in der PKV kostet extra — in der GKV oft nichts."
/>
<ContextualAlert triggers={triggers} />
```

```tsx
<div className="mt-6 space-y-0">
  <EduCard
    title="Was kostet ein Kind in PKV vs. GKV?"
    shortInfo="In der GKV ist jedes Kind kostenlos mitversichert. In der PKV zahlst du pro Kind einen eigenen Beitrag — für 20 Jahre und länger."
    deepDive="Ein PKV-Kindertarif (Komfort-Niveau) kostet 150–250 €/Monat. Bei zwei Kindern: 300–500 €/Monat zusätzlich. Über 20 Jahre: 72.000–120.000 € allein für zwei Kinder in PKV-Beiträgen. In der GKV: 0 €, solange die Eltern GKV-versichert sind."
  />
  <EduCard
    title="Elternzeit in der PKV — was passiert mit dem Beitrag?"
    shortInfo={
      <span>
        Während der Elternzeit entfällt der <GlossaryTerm termKey="Arbeitgeberzuschuss">Arbeitgeberzuschuss</GlossaryTerm> komplett.
        Du trägst den vollen PKV-Beitrag selbst oder wechselst temporär in den{' '}
        <GlossaryTerm termKey="Basistarif">Basistarif</GlossaryTerm>.
      </span>
    }
    deepDive={
      <span>
        In der Elternzeit entfällt der Arbeitgeberzuschuss vollständig — du zahlst 100 % des PKV-Beitrags aus eigener Tasche.
        Bei 700 €/Monat Beitrag: statt 350 €, plötzlich 700 €. Als GKV-Versicherter bist du während des{' '}
        <GlossaryTerm termKey="Elterngeld">Elterngeld</GlossaryTerm>-Bezugs beitragsfrei, wenn dein Partner GKV hat (
        <GlossaryTerm termKey="BeitragsfreiheitGKV">Beitragsfreiheit in der GKV</GlossaryTerm>
        ). PKV-Versicherte können temporär in den Basistarif wechseln (~400–500 €/Monat).
      </span>
    }
  />
</div>
```

- [ ] **Schritt 3: Commit**

```bash
git add src/components/wizard/steps/Step4FamilyPlanning.tsx
git commit -m "feat(edu): add edu content to familyPlanning step"
```

---

### Task 14: Step `health` (Step5Health.tsx)

**Files:**
- Modify: `src/components/wizard/steps/Step5Health.tsx`

- [ ] **Schritt 1: Imports + Trigger-Logik**

```typescript
import { StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { getHealthTriggers } from '../../../engine/eduTriggers';
```

```typescript
const watchedVorerkrankungen = watch('vorerkrankungenKategorien') ?? vorerkrankungenKategorien ?? [];
const watchedGesundheit = watch('gesundheitszustand') ?? gesundheitszustand;

// Prüfe ob alle PKV-Leistungspräferenzen false sind
const allePkvLeistungenFalse = !watch('chefarzt') && !watch('einzelzimmer') && !watch('heilpraktiker') && !watch('zahnersatzPremium');

const triggers = getHealthTriggers({
  vorerkrankungenKategorien: watchedVorerkrankungen,
  gesundheitszustand: watchedGesundheit,
  alter,
  allePkvLeistungenFalse,
});
```

- [ ] **Schritt 2: StepIntro, ContextualAlert und EduCards einbauen**

```tsx
<StepIntro
  icon="❤️"
  text="Die PKV schaut genau hin, bevor sie dich aufnimmt. Vorerkrankungen können deinen Beitrag dauerhaft erhöhen — oder eine Aufnahme unmöglich machen."
/>
<ContextualAlert triggers={triggers} />
```

```tsx
<div className="mt-6 space-y-0">
  <EduCard
    title="Die PKV-Gesundheitsprüfung"
    shortInfo={
      <span>
        Du musst der PKV alle Erkrankungen der letzten 5–10 Jahre offenlegen. Folge: {' '}
        <GlossaryTerm termKey="Risikozuschlag">Risikozuschlag</GlossaryTerm>,{' '}
        <GlossaryTerm termKey="Leistungsausschluss">Leistungsausschluss</GlossaryTerm> — oder Ablehnung.
      </span>
    }
    deepDive="Die Gesundheitsprüfung ist keine Formalität. PKV-Anbieter fragen nach: Rückenprobleme, psychische Erkrankungen, Bluthochdruck, Diabetes, Übergewicht. Folgen: Risikozuschläge (+20–50 % dauerhaft), Leistungsausschlüsse oder komplette Ablehnung. Die GKV muss jeden aufnehmen — unabhängig vom Gesundheitszustand, ohne Aufpreis."
  />
  <EduCard
    title="PKV-Leistungen: Das Baukastensystem"
    shortInfo={
      <span>
        In der PKV wählst du dein Leistungsniveau selbst — von der Grundversorgung bis zum{' '}
        <GlossaryTerm termKey="Chefarztbehandlung">Chefarzt</GlossaryTerm>-Einzelzimmer.
      </span>
    }
    deepDive="Die GKV bietet 'ausreichende und wirtschaftliche' Versorgung — der Gesetzgeber bestimmt das und kann es kürzen. Die PKV garantiert vertraglich: Was du bei Abschluss vereinbarst, bleibt. Chefarztbehandlung, Einzelzimmer, Heilpraktiker — alles ist wählbar. Ein Tarif mit Chefarzt + Einzelzimmer + Heilpraktiker ist ~150–250 €/Monat teurer als ein Basismodell."
  />
</div>
```

- [ ] **Schritt 3: Commit**

```bash
git add src/components/wizard/steps/Step5Health.tsx
git commit -m "feat(edu): add edu content to health step"
```

---

### Task 15: Step `preferences` (Step6Preferences.tsx)

**Files:**
- Modify: `src/components/wizard/steps/Step6Preferences.tsx`

- [ ] **Schritt 1: Imports + Trigger-Logik**

```typescript
import { StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { getPreferencesTriggers } from '../../../engine/eduTriggers';
```

```typescript
const triggers = getPreferencesTriggers({
  tariffLevel: watch('tariffLevel') ?? tariffLevel,
  geplanteKinderAnzahl: geplanteKinder?.length ?? 0,
  selbstbeteiligung: watch('selbstbeteiligung') ?? selbstbeteiligung ?? 0,
  vorerkrankungenKategorien: vorerkrankungenKategorien ?? [],
  beOption: watch('beOption') ?? beOption ?? 'none',
  alter,
  breErwartung: breErwartung ?? 0,
});
```

- [ ] **Schritt 2: StepIntro, ContextualAlert und EduCards einbauen**

```tsx
<StepIntro
  icon="⭐"
  text="Der Tarif bestimmt nicht nur deine Leistungen, sondern auch deine finanzielle Flexibilität. Selbstbeteiligung und Beitragsentlastung sind die mächtigsten Stellschrauben."
/>
<ContextualAlert triggers={triggers} />
```

```tsx
<div className="mt-6 space-y-0">
  <EduCard
    title="Basis, Komfort, Premium — was steckt dahinter?"
    shortInfo="Basis deckt das Notwendige. Premium bringt maximalen Komfort. Die Unterschiede liegen nicht nur im Preis."
    deepDive={
      <div className="space-y-2">
        <p><strong>Basis (~250–400 €/Monat):</strong> GKV-Niveau, kein Chefarzt, kein Einzelzimmer. Für: Junge Gesunde, die die PKV-Systematik wollen.</p>
        <p><strong>Komfort (~400–600 €/Monat):</strong> Chefarzt + Zweibettzimmer, Heilpraktiker. Für: Die meisten Wechsler.</p>
        <p><strong>Premium (~600–900 €/Monat):</strong> Einzelzimmer, weltweiter Schutz, keine Selbstbeteiligung. Für: Vielreisende, Familienversorger.</p>
      </div>
    }
  />
  <EduCard
    title="Selbstbeteiligung — Beitrag senken durch Eigenverantwortung"
    shortInfo={
      <span>
        Wer bereit ist, kleine Arztkosten selbst zu tragen, spart am Monatsbeitrag.
        Kombiniert mit <GlossaryTerm termKey="BRE">Beitragsrückerstattung</GlossaryTerm> kann das attraktiv sein.
      </span>
    }
    deepDive="Eine Selbstbeteiligung von 600 €/Jahr kann den Monatsbeitrag um 50–150 € senken. Du trägst die kleinen Rechnungen selbst, die PKV springt bei teuren Fällen ein. Die Selbstbeteiligung gilt pro Person. Bei guter Gesundheit + BRE ergibt sich oft ein günstiges Gesamtmodell."
  />
  <EduCard
    title="Beitragsentlastungstarif — Investition in die Zukunft"
    shortInfo={
      <span>
        Du zahlst heute etwas mehr — damit der{' '}
        <GlossaryTerm termKey="Beitragsentlastungstarif">Beitragsentlastungstarif</GlossaryTerm>{' '}
        deinen Rentenbeitrag drückt.
      </span>
    }
    deepDive="Der BE-Tarif ist ein Zusatzbaustein: 30–80 €/Monat extra heute bauen Kapital auf, das ab Renteneintritt die PKV-Prämie um 200–400 €/Monat reduziert. Besonders sinnvoll unter 35 — je früher, desto mehr Kapital. Wer keinen BE-Tarif hat, zahlt die volle PKV-Prämie aus der Rente."
  />
</div>
```

- [ ] **Schritt 3: Commit**

```bash
git add src/components/wizard/steps/Step6Preferences.tsx
git commit -m "feat(edu): add edu content to preferences step"
```

---

### Task 16: Step `scenarios` (Step8Scenarios.tsx)

**Files:**
- Modify: `src/components/wizard/steps/Step8Scenarios.tsx`

- [ ] **Schritt 1: Imports + Trigger-Logik**

```typescript
import { StepIntro, EduCard, GlossaryTerm, ContextualAlert } from '../../ui';
import { getScenariosTriggers, hasPkvTendenz } from '../../../engine/eduTriggers';
```

```typescript
const pkvTendenz = hasPkvTendenz({ aktuelleVersicherung, berufsstatus, bruttoJahreseinkommen });
const watchedArbeitslosigkeit = watch('arbeitslosigkeit') ?? false;
const watchedScheidung = watch('scheidung') ?? false;
const watchedSchwerKrank = watch('schwerKrank') ?? false;
const aktiveSzenarienAnzahl = [watchedArbeitslosigkeit, watchedScheidung, watchedSchwerKrank].filter(Boolean).length;

const triggers = getScenariosTriggers({
  arbeitslosigkeit: watchedArbeitslosigkeit,
  scheidung: watchedScheidung,
  schwerKrank: watchedSchwerKrank,
  partnerFamilienversichert: familienstand !== 'ledig' && partnerVersicherung === 'gkv',
  vorerkrankungenKategorien: vorerkrankungenKategorien ?? [],
  hasPkvTendenz: pkvTendenz,
  aktiveSzenarienAnzahl,
});
```

- [ ] **Schritt 2: StepIntro, ContextualAlert und EduCards einbauen**

```tsx
<StepIntro
  icon="🛡️"
  text="Das Leben verläuft selten nach Plan. Wie sich PKV und GKV bei Arbeitslosigkeit, Scheidung oder schwerer Krankheit verhalten, unterscheidet sich dramatisch."
/>
<ContextualAlert triggers={triggers} />
```

```tsx
<div className="mt-6 space-y-0">
  <EduCard
    title="Arbeitslosigkeit — der kritischste PKV-Moment"
    shortInfo={
      <span>
        Wer arbeitslos wird und PKV hat, zahlt den vollen Beitrag aus eigener Tasche —
        das Jobcenter zahlt nur den <GlossaryTerm termKey="ALG">ALG</GlossaryTerm>-Mindestbetrag.
      </span>
    }
    deepDive="Bei ALG I übernimmt die BA den GKV-Beitrag vollständig. Bei PKV-Versicherten zahlt die BA nur den GKV-Mindestbeitrag (~400–500 €/Monat). Die Differenz zum tatsächlichen PKV-Beitrag muss selbst aufgebracht werden. Bei länger andauernder Arbeitslosigkeit (Bürgergeld) wird man in die GKV zwangsüberführt — PKV ruht, Altersrückstellungen bleiben erhalten."
  />
  <EduCard
    title="Scheidung — wenn die Familienversicherung wegfällt"
    shortInfo={
      <span>
        GKV-Mitglieder verlieren bei Scheidung die Familienversicherung sofort.
        Es gibt ein <GlossaryTerm termKey="Sonderkuendigungsrecht">Sonderkündigungsrecht</GlossaryTerm>.
      </span>
    }
    deepDive="Wer über den Partner familienversichert war und sich scheiden lässt, muss sofort eine eigene Versicherung abschließen. Als GKV-Mitglied: unkompliziert. Als früherer PKV-Mitversicherter: kann teuer werden. Im Scheidungsfall gibt es ein PKV-Sonderkündigungsrecht (Frist: 3 Monate)."
  />
  <EduCard
    title="Schwere Krankheit — wer schützt dich besser?"
    shortInfo="Beide Systeme leisten — aber die PKV schneller und umfassender. Die GKV ist das sicherere Netz."
    deepDive="Bei schwerer Erkrankung: PKV bietet sofortige Facharzttermine, Chefarztbehandlung, modernste Methoden (auch Off-Label). GKV: genehmigt teure Behandlungen oft erst nach Antragsverfahren. Aber: In der GKV keine Kündigung oder Aufschlag wegen Krankheit. PKV-Leistungen können nach Vertragsschluss nicht mehr nachträglich verbessert werden (neue Gesundheitsprüfung nötig)."
  />
</div>
```

- [ ] **Schritt 3: Commit**

```bash
git add src/components/wizard/steps/Step8Scenarios.tsx
git commit -m "feat(edu): add edu content to scenarios step"
```

---

## Chunk 5: Results EduSection

*Ziel: Engine-Funktion für Top-3-Faktoren + ResultsEduSection-Komponente + Integration in ResultsDashboard.*

---

### Task 17: eduFactors Engine

**Files:**
- Create: `src/engine/eduFactors.ts`

- [ ] **Schritt 1: Datei erstellen**

```typescript
// src/engine/eduFactors.ts
import type { EduFactor } from '../types/edu';

interface EduFactorParams {
  // Kinder
  geplanteKinderAnzahl: number;
  bestehendeKinder: number;
  partnerVersicherung: string;

  // Sabbatical/Elternzeit
  sabbaticalGeplant: boolean;
  sabbaticalDauerMonate: number;
  elternzeitMonate: number;
  aktuellerPKVBeitrag: number; // berechneter PKV-Beitrag aus result

  // Rente
  erfuelltKVdR: boolean;
  kapitalertraegeJahr: number;  // Mieteinnahmen + Dividenden etc.

  // Vorerkrankungen
  vorerkrankungenKategorien: string[];
  risikozuschlagProzent: number; // aus Berechnung

  // Allgemein
  alter: number;
  rechnerModus: 'einzel' | 'paar';
}

/**
 * Berechnet die Top-Edu-Faktoren mit dem größten finanziellen Hebel.
 * Gibt max. 3 Faktoren zurück, sortiert nach absolutem Jahresbetrag.
 */
export function getTopEduFactors(params: EduFactorParams): EduFactor[] {
  const factors: EduFactor[] = [];

  // ── Faktor: Familienversicherung ─────────────────────────────────────────
  const gesamtKinder = params.geplanteKinderAnzahl + params.bestehendeKinder;
  if (gesamtKinder > 0) {
    const kindKostenMonat = gesamtKinder * 200; // Median PKV-Kindertarif
    const jahresersparnis = kindKostenMonat * 12;
    factors.push({
      title: `Familienversicherung spart ~${jahresersparnis.toLocaleString('de-DE')} €/Jahr`,
      explanation: `${gesamtKinder} ${gesamtKinder === 1 ? 'Kind ist' : 'Kinder sind'} in der GKV kostenlos mitversichert — in der PKV je ~200 €/Monat.`,
      annualImpactEur: jahresersparnis,
      stepId: 'familyPlanning',
    });
  }

  // ── Faktor: Sabbatical-Risiko ─────────────────────────────────────────────
  if (params.sabbaticalGeplant && params.sabbaticalDauerMonate > 0) {
    const mehrkosten = (params.aktuellerPKVBeitrag / 2) * params.sabbaticalDauerMonate;
    // Halber Beitrag = Arbeitgeberzuschuss der wegfällt
    factors.push({
      title: `Sabbatical: PKV kostet ~${mehrkosten.toLocaleString('de-DE')} € extra`,
      explanation: `${params.sabbaticalDauerMonate} Monate ohne Arbeitgeberzuschuss (~${Math.round(params.aktuellerPKVBeitrag / 2)} €/Monat mehr).`,
      annualImpactEur: mehrkosten,
      stepId: 'career',
    });
  }

  // ── Faktor: KVdR-Rentenfalle ──────────────────────────────────────────────
  if (!params.erfuelltKVdR && params.kapitalertraegeJahr > 0) {
    const zusatzBeitrag = Math.round(params.kapitalertraegeJahr * 0.175);
    factors.push({
      title: `Rentenfalle: ~${zusatzBeitrag.toLocaleString('de-DE')} €/Jahr GKV auf Kapitalerträge`,
      explanation: `Ohne KVdR-Zugang zahlt die GKV auf alle Einkünfte — auch Mieteinnahmen und Kapitalerträge.`,
      annualImpactEur: zusatzBeitrag,
      stepId: 'career',
    });
  }

  // ── Faktor: Risikozuschlag ────────────────────────────────────────────────
  if (params.risikozuschlagProzent > 0) {
    const zuschlagJahr = Math.round(params.aktuellerPKVBeitrag * (params.risikozuschlagProzent / 100) * 12);
    factors.push({
      title: `Risikozuschlag: ~${zuschlagJahr.toLocaleString('de-DE')} €/Jahr Aufpreis`,
      explanation: `Deine Vorerkrankungen führen zu einem ${params.risikozuschlagProzent}%-Aufschlag auf den PKV-Basisbeitrag — dauerhaft.`,
      annualImpactEur: zuschlagJahr,
      stepId: 'health',
    });
  }

  // ── Faktor: Elternzeit ────────────────────────────────────────────────────
  if (params.elternzeitMonate > 0) {
    const elternzeitKosten = Math.round((params.aktuellerPKVBeitrag / 2) * params.elternzeitMonate);
    factors.push({
      title: `Elternzeit: PKV kostet ~${elternzeitKosten.toLocaleString('de-DE')} € extra`,
      explanation: `${params.elternzeitMonate} Monate Elternzeit ohne Arbeitgeberzuschuss — in der GKV beitragsfrei.`,
      annualImpactEur: elternzeitKosten,
      stepId: 'familyPlanning',
    });
  }

  // Sortierung: größter absoluter Hebel zuerst
  factors.sort((a, b) => Math.abs(b.annualImpactEur) - Math.abs(a.annualImpactEur));

  return factors.slice(0, 3);
}
```

- [ ] **Schritt 2: Commit**

```bash
git add src/engine/eduFactors.ts
git commit -m "feat(edu): add getTopEduFactors engine function"
```

---

### Task 18: ResultsEduSection-Komponente

**Files:**
- Create: `src/components/results/ResultsEduSection.tsx`

- [ ] **Schritt 1: Komponente erstellen**

```typescript
// src/components/results/ResultsEduSection.tsx
import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { EduFactor } from '../../types/edu';
import { useInsuranceStore } from '../../store';
import { getStepIndex } from '../wizard/step-config';

interface ResultsEduSectionProps {
  factors: EduFactor[];
}

export const ResultsEduSection: React.FC<ResultsEduSectionProps> = ({ factors }) => {
  const { goToStep, rechnerModus } = useInsuranceStore((s) => ({
    goToStep: s.goToStep,
    rechnerModus: s.rechnerModus,
  }));

  if (factors.length === 0) return null;

  const handleStepLink = (stepId: string) => {
    const idx = getStepIndex(stepId, rechnerModus);
    if (idx >= 0) goToStep(idx);
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6">
      <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <span>💡</span> Das steckt hinter deinem Ergebnis
      </h3>
      <div className="space-y-3">
        {factors.map((factor, i) => (
          <div
            key={i}
            className="bg-white rounded-lg border border-blue-100 p-3"
          >
            <p className="text-sm font-medium text-gray-800">{factor.title}</p>
            <p className="text-xs text-gray-500 mt-0.5 mb-2">{factor.explanation}</p>
            <button
              type="button"
              onClick={() => handleStepLink(factor.stepId)}
              className="text-xs text-[var(--color-gkv,#3b82f6)] hover:underline flex items-center gap-1"
            >
              Mehr erfahren
              <ArrowRight size={11} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
```

- [ ] **Schritt 2: Commit**

```bash
git add src/components/results/ResultsEduSection.tsx
git commit -m "feat(edu): add ResultsEduSection component"
```

---

### Task 19: ResultsEduSection in ResultsDashboard integrieren

**Files:**
- Modify: `src/components/results/ResultsDashboard.tsx`

- [ ] **Schritt 1: Imports ergänzen**

```typescript
import { ResultsEduSection } from './ResultsEduSection';
import { getTopEduFactors } from '../../engine/eduFactors';
```

- [ ] **Schritt 2: `factors` berechnen** — im Komponenten-Body, die benötigten Werte aus dem Store lesen und `getTopEduFactors` aufrufen:

```typescript
const {
  geplanteKinder, bestehendeKinder, partnerVersicherung,
  sabbaticalGeplant, sabbaticalDauerMonate,
  vorerkrankungenKategorien,
  alter,
} = useInsuranceStore((s) => ({
  geplanteKinder: s.geplanteKinder,
  bestehendeKinder: s.bestehendeKinder,
  partnerVersicherung: s.partnerVersicherung,
  sabbaticalGeplant: s.sabbaticalGeplant,
  sabbaticalDauerMonate: s.sabbaticalDauerMonate,
  vorerkrankungenKategorien: s.vorerkrankungenKategorien,
  alter: s.alter,
}));

const eduFactors = getTopEduFactors({
  geplanteKinderAnzahl: geplanteKinder?.length ?? 0,
  bestehendeKinder: bestehendeKinder ?? 0,
  partnerVersicherung: partnerVersicherung ?? 'gkv',
  sabbaticalGeplant: sabbaticalGeplant ?? false,
  sabbaticalDauerMonate: sabbaticalDauerMonate ?? 0,
  elternzeitMonate: geplanteKinder?.reduce((sum: number, k: any) => sum + (k.elternzeit ?? 0), 0) ?? 0,
  aktuellerPKVBeitrag: result?.pkv?.gesamtKostenMonat ?? 500,
  erfuelltKVdR: result?.rente?.erfuelltKVdR ?? true,
  kapitalertraegeJahr: result?.rente?.kapitalertraegeJahr ?? 0,
  vorerkrankungenKategorien: vorerkrankungenKategorien ?? [],
  risikozuschlagProzent: result?.pkv?.risikozuschlagProzent ?? 0,
  alter,
  rechnerModus,
});
```

- [ ] **Schritt 3: `ResultsEduSection` einbauen** — direkt unter dem Haupt-Empfehlungsbanner (nach `<RecommendationBanner />`):

```tsx
<ResultsEduSection factors={eduFactors} />
```

- [ ] **Schritt 4: Build und manuelle Prüfung** — `npm run build` ausführen, dann im Browser:
  - Alle Steps mit Inhalten prüfen
  - Glossar-Terms anklicken → Modal öffnet sich mit korrektem Eintrag
  - Results-Seite: EduSection erscheint mit 3 Faktoren
  - "Mehr erfahren"-Links → navigieren zurück zum richtigen Step

- [ ] **Schritt 5: Finaler Commit**

```bash
git add src/components/results/ResultsDashboard.tsx
git commit -m "feat(edu): integrate ResultsEduSection into ResultsDashboard"
```

---

## Hinweise für den Implementierer

**TypeScript-Feldnamen:** Prüfe bei jeder Step-Integration mit `console.log` oder IDE-Autocomplete, dass die store-Feldnamen exakt übereinstimmen (z.B. `partnerEinkommen` ist ein Jahreswert in €).

**`result`-Typ in ResultsDashboard:** Der genaue Shape von `result` (insbesondere `result.pkv.gesamtKostenMonat`, `result.rente.erfuelltKVdR` etc.) muss gegen die tatsächlichen Typen in `src/engine/` geprüft werden. Die Parameter-Namen in `getTopEduFactors` orientieren sich an der Spec — die exakten Pfade im result-Objekt müssen beim Implementieren gegen `src/types/calculation.ts` (oder ähnlich) abgeglichen werden.

**Paar-Modus:** Die Paar-Schritte (`personal_a`, `career_a`, `health_a`, `health_b` etc.) können die gleichen EduCards und Trigger-Funktionen verwenden wie die Einzel-Schritte. Kopiere das Muster aus den Einzel-Step-Dateien in die Paar-Step-Dateien.

**Lucide Icons:** Das Projekt verwendet Lucide React. `ChevronDown`, `BookOpen`, `ArrowRight` sind Standard-Icons — prüfe mit `import { ChevronDown } from 'lucide-react'` ob vorhanden.
