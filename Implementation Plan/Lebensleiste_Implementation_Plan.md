# Implementierungsplan: Lebensleiste (Interaktiver Zeitstrahl)

**Ziel:** Integration einer interaktiven „Lebensleiste" als eigenständiger Wizard-Step, der zeitbezogene Lebensereignisse (Sabbatical, Gründung, Kinderwunsch, Teilzeit, Heirat, Immobilie) visuell auf einem Zeitstrahl platzierbar macht und 1:1 in die bestehende Berechnungs-Engine überführt — ohne jegliche Änderungen an der Engine selbst.

**Basis:** [Idee 10 aus Ideen-vereinfachung.md](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/Ideen-vereinfachung.md), [Mockup V2](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/lebensleistev2.html)

**Tech-Stack:** React 19, TypeScript, Zustand, Tailwind CSS 4, Zod, react-hook-form

---

## User Review Required

> [!IMPORTANT]
> **Strategie-Entscheidung: Ersetzen vs. Ergänzen der bestehenden Steps.**
> Dieser Plan fügt die Lebensleiste als **zusätzlichen Step** ein (Step 3 im Einzel-Modus). Die bestehenden Formularfelder für Sabbatical/Teilzeit (Step 2) und Kinderplanung (Step 4) bleiben zunächst erhalten, werden aber **conditional** ausgeblendet, wenn derselbe Event-Typ bereits via Lebensleiste platziert wurde. In einer späteren Iteration können die alten Felder ganz entfernt werden.

> [!WARNING]  
> **Detail-Popups für Events:** Einige Events (z.B. 👶 Kind) benötigen Zusatzinformationen (Elternzeitmonate, Teilzeit%). Der Plan sieht **Mini-Detail-Modals** vor, die nach dem Platzieren aufpoppen. Wenn dir ein reiner „Smart Defaults ohne Popup"-Ansatz lieber ist, bitte Rückmeldung geben.

> [!IMPORTANT]
> **Paar-Modus:** Im Paar-Modus werden zwei separate Lebensleisten für Person A und B benötigt. Dieser Plan deckt zunächst nur den **Einzel-Modus** ab. Der Paar-Modus wird in einer Folge-Iteration ergänzt.

---

## Architektur-Übersicht

```
┌─────────────────────────────────────────────────────────────────┐
│                       Wizard Flow                               │
│                                                                 │
│  Step 1       Step 2          Step 3 (NEU)      Step 4 ...      │
│  Personal  →  Karriere-     →  Lebensleiste  →  Familienstand   │
│  Daten        Basics                                            │
│               (Gehalt,                                          │
│                Rente,                                           │
│                KVdR)                                            │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    │ onNext()
                                    ▼
                        ┌───────────────────────┐
                        │  transformTimeline     │
                        │  ToFormData()          │
                        │                       │
                        │  TimelineEvent[]       │
                        │      → Store fields    │
                        └───────┬───────────────┘
                                │ updateFormData()
                                ▼
                        ┌───────────────────────┐
                        │  Zustand Store         │
                        │  (FormDataState)       │
                        │                       │
                        │  sabbaticalGeplant     │
                        │  sabbaticalJahr        │
                        │  geplanteKinder[]      │
                        │  geplanteTeilzeiten[]  │
                        │  selbststaendigk...    │
                        └───────┬───────────────┘
                                │ getFormDataForCalculation()
                                ▼
                        ┌───────────────────────┐
                        │  buildLifePhases()     │
                        │  calculateProjection() │
                        │                       │
                        │  Engine (unverändert)  │
                        └───────────────────────┘
```

---

## Phase 1: Timeline-Typen & Transform-Layer

Reiner Logik-Code ohne UI. Definiert die Datenstruktur der Lebensleiste und den Mapper in die bestehenden Store-Felder.

---

### [NEW] [timeline-types.ts](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/types/timeline-types.ts)

Neue Type-Definitionen für die Timeline-Events:

```typescript
export type TimelineEventType = 
  | 'sabbatical' 
  | 'gruendung' 
  | 'kind' 
  | 'teilzeit' 
  | 'heirat' 
  | 'immobilie';

export interface TimelineEvent {
  uid: string;              // UUID
  type: TimelineEventType;
  age: number;              // Platziertes Alter (30–67)
  
  // Optionale Detail-Felder (via Smart-Defaults oder Mini-Popup erfasst)
  details?: TimelineEventDetails;
}

// Union-Typ für eventspezifische Details
export type TimelineEventDetails =
  | { type: 'sabbatical'; dauerMonate: number }          // Default: 6
  | { type: 'gruendung' }                                 // Keine Details nötig
  | { type: 'kind'; elternzeitMonate: number;            // Default: 12
      teilzeitWaehrendElternzeit: boolean;               // Default: true
      teilzeitProzent: number }                          // Default: 70
  | { type: 'teilzeit'; bisAlter: number;                // Default: age + 2
      bruttoJahresgehalt: number }                       // Default: 70% Gehalt
  | { type: 'heirat' }                                   // Keine Details nötig
  | { type: 'immobilie'; monatlicheEinkuenfte: number }; // Default: 500

export interface TimelineEventDefinition {
  type: TimelineEventType;
  icon: string;
  label: string;
  description: string;
  maxInstances: number;     // z.B. Kind: 5, Heirat: 1, Sabbatical: 2
  hasDetails: boolean;      // Ob ein Detail-Popup nach Platzierung erscheint
  gradient: string;         // Tailwind-Gradient für Token
}
```

---

### [NEW] [timeline-transform.ts](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/engine/timeline-transform.ts)

**Kern-Mapper**: Wandelt `TimelineEvent[]` in die bestehenden Store-Felder um. Das ist die wichtigste Datei für die Engine-Kompatibilität.

```typescript
import { CURRENT_YEAR } from '../config/constants';
import type { TimelineEvent } from '../types/timeline-types';
import type { FormDataState } from '../store/slices/form-data-slice';

/**
 * Transformiert Timeline-Events in Store-kompatible Formulardaten.
 * 
 * Diese Funktion ist der einzige Berührungspunkt zwischen
 * der Lebensleiste-UI und der bestehenden Berechnungs-Engine.
 * 
 * Mapping-Tabelle:
 * ┌─────────────┬──────────────────────────────────────────────────┐
 * │ Event       │ Store-Felder                                     │
 * ├─────────────┼──────────────────────────────────────────────────┤
 * │ sabbatical  │ sabbaticalGeplant, sabbaticalJahr,               │
 * │             │ sabbaticalDauerMonate                            │
 * ├─────────────┼──────────────────────────────────────────────────┤
 * │ gruendung   │ selbststaendigkeitGeplant,                       │
 * │             │ selbststaendigkeitJahr                           │
 * ├─────────────┼──────────────────────────────────────────────────┤
 * │ kind        │ weitereKinderGeplant, geplanteKinder[]           │
 * ├─────────────┼──────────────────────────────────────────────────┤
 * │ teilzeit    │ geplanteTeilzeiten[]                             │
 * ├─────────────┼──────────────────────────────────────────────────┤
 * │ heirat      │ familienstand → 'verheiratet'                    │
 * ├─────────────┼──────────────────────────────────────────────────┤
 * │ immobilie   │ sonstigeEinkuenfteRente                          │
 * └─────────────┴──────────────────────────────────────────────────┘
 */
export function transformTimelineToFormData(
  events: TimelineEvent[],
  currentAge: number,
): Partial<FormDataState> {
  const result: Partial<FormDataState> = {};

  // --- Sabbatical (nimmt das erste Event, Engine unterstützt nur eins) ---
  const sabbaticals = events.filter(e => e.type === 'sabbatical');
  if (sabbaticals.length > 0) {
    const first = sabbaticals[0];
    const jahr = CURRENT_YEAR + (first.age - currentAge);
    const dauer = first.details?.type === 'sabbatical' 
      ? first.details.dauerMonate : 6;
    result.sabbaticalGeplant = true;
    result.sabbaticalJahr = jahr;
    result.sabbaticalDauerMonate = dauer;
  } else {
    result.sabbaticalGeplant = false;
    result.sabbaticalJahr = null;
    result.sabbaticalDauerMonate = 6;
  }

  // --- Gründung ---
  const gruendungen = events.filter(e => e.type === 'gruendung');
  if (gruendungen.length > 0) {
    const first = gruendungen[0];
    result.selbststaendigkeitGeplant = true;
    result.selbststaendigkeitJahr = CURRENT_YEAR + (first.age - currentAge);
  } else {
    result.selbststaendigkeitGeplant = false;
    result.selbststaendigkeitJahr = null;
  }

  // --- Kinder ---
  const kinder = events.filter(e => e.type === 'kind');
  if (kinder.length > 0) {
    result.weitereKinderGeplant = true;
    result.geplanteKinder = kinder.map(k => {
      const details = k.details?.type === 'kind' ? k.details : null;
      return {
        geplantesJahr: CURRENT_YEAR + (k.age - currentAge),
        elternzeitMonate: details?.elternzeitMonate ?? 12,
        elternzeitPartnerMonate: 2,  // Statistischer Default
        teilzeitWaehrendElternzeit: details?.teilzeitWaehrendElternzeit ?? true,
        teilzeitProzent: details?.teilzeitProzent ?? 70,
      };
    });
  } else {
    result.weitereKinderGeplant = false;
    result.geplanteKinder = [];
  }

  // --- Teilzeit ---
  const teilzeiten = events.filter(e => e.type === 'teilzeit');
  if (teilzeiten.length > 0) {
    result.geplanteTeilzeiten = teilzeiten.map(t => {
      const details = t.details?.type === 'teilzeit' ? t.details : null;
      const vonJahr = CURRENT_YEAR + (t.age - currentAge);
      return {
        vonJahr,
        bisJahr: details?.bisAlter 
          ? CURRENT_YEAR + (details.bisAlter - currentAge) 
          : vonJahr + 2,
        bruttoJahresgehalt: details?.bruttoJahresgehalt ?? 0,
                            // 0 → wird im UI mit 70% des aktuellen Gehalts
                            // befüllt, da wir dort Zugriff auf den Store haben
      };
    });
  } else {
    result.geplanteTeilzeiten = [];
  }

  // --- Heirat ---
  const heiraten = events.filter(e => e.type === 'heirat');
  if (heiraten.length > 0) {
    result.familienstand = 'verheiratet';
    // partnerEinkommen und partnerVersicherung werden
    // separat in Step 4 (Familienstand) abgefragt
  }

  // --- Immobilie ---
  const immobilien = events.filter(e => e.type === 'immobilie');
  if (immobilien.length > 0) {
    const totalMiete = immobilien.reduce((sum, imm) => {
      const details = imm.details?.type === 'immobilie' ? imm.details : null;
      return sum + (details?.monatlicheEinkuenfte ?? 500);
    }, 0);
    result.sonstigeEinkuenfteRente = totalMiete;
  }

  return result;
}
```

---

## Phase 2: UI-Komponenten

Alle neuen Dateien liegen unter `src/components/wizard/LifeTimeline/`.

---

### [NEW] [event-definitions.ts](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/LifeTimeline/event-definitions.ts)

Zentrale Konfiguration aller verfügbaren Lebensevents mit Icons, Labels, maximaler Anzahl und ob ein Detail-Popup benötigt wird.

| Typ | Icon | Max | Hat Details? | Popup-Felder |
|---|---|---|---|---|
| `sabbatical` | 🌴 | 2 | ✅ | Dauer (3/6/12 Monate) |
| `gruendung` | 🚀 | 1 | ❌ | — |
| `kind` | 👶 | 5 | ✅ | Elternzeitmonate, Teilzeit% |
| `teilzeit` | ⏱️ | 3 | ✅ | Dauer (Jahre), Gehalt |
| `heirat` | 💍 | 1 | ❌ | — |
| `immobilie` | 🏠 | 3 | ✅ | Monatl. Mieteinnahmen |

---

### [NEW] [useTimelineState.ts](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/LifeTimeline/useTimelineState.ts)

Custom Hook der den lokalen Timeline-State verwaltet:
- `events: TimelineEvent[]` — Array aller platzierten Events
- `selectedType: TimelineEventType | null` — Aktuell gewählter Event-Typ aus der Palette
- `placeEvent(age: number)` — Platziert das ausgewählte Event auf dem Zeitstrahl
- `removeEvent(uid: string)` — Entfernt ein Event
- `updateEventDetails(uid: string, details)` — Details eines Events aktualisieren
- `clearAll()` — Reset

**Initialisierung:** Beim Laden des Steps werden bestehende Store-Daten (falls der User zurücknavigiert) via einer Reverse-Transform-Funktion in `TimelineEvent[]` zurückgewandelt, sodass bereits platzierte Events sichtbar bleiben.

---

### [NEW] [TimelineTrack.tsx](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/LifeTimeline/TimelineTrack.tsx)

Der horizontale Zeitstrahl (Alter `currentAge` bis `renteneintrittsalter`):
- Rendern dynamisch basierend auf `alter` und `renteneintrittsalter` aus dem Store
- Milestone-Markierung alle 5 Jahre
- Klickbare Marker pro Alter
- Hover-Effekt mit Glow
- Platzierte Events als farbige Token-Kreise über den Markern
- Scroll-Container für mobile Viewports

---

### [NEW] [EventPalette.tsx](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/LifeTimeline/EventPalette.tsx)

Die Auswahl-Karten oben:
- Pro Event-Definition eine Karte mit Icon, Label und Counter-Badge
- Selected-State mit Cyan-Ring
- Disabled wenn `maxInstances` erreicht
- Responsive: Flex-Wrap auf Mobile

---

### [NEW] [EventToken.tsx](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/LifeTimeline/EventToken.tsx)

Der farbige Kreis auf dem Zeitstrahl:
- Pop-in Animation beim Platzieren
- Tooltip on Hover (Label + Alter + „Klick = löschen")
- onClick → removeEvent oder editEvent (Detail-Popup)
- Gradient-Hintergrund je nach Event-Typ

---

### [NEW] [EventDetailPopup.tsx](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/LifeTimeline/EventDetailPopup.tsx)

Mini-Modal das nach dem Platzieren bestimmter Events erscheint:

- **Sabbatical:** 3 Radio-Buttons → 3 / 6 / 12 Monate
- **Kind:** Slider Elternzeit (6–24 Monate), Checkbox Teilzeit danach, Slider Teilzeit% (30–90%)
- **Teilzeit:** Slider Dauer (1–5 Jahre), Slider Gehalt (50–90% des aktuellen)
- **Immobilie:** Input monatliche Mieteinnahmen (€)

Smart Defaults sind bereits vorausgewählt — der User kann sofort „Übernehmen" klicken.

---

### [NEW] [TimelineSummary.tsx](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/LifeTimeline/TimelineSummary.tsx)

Rechtes Panel mit chronologischer Auflistung aller Events:
- Icon, Name, Alter, kalkuliertes Jahr
- Entfernen-Button pro Eintrag
- „Engine-Output Preview" — zeigt die transformierten Werte live an

---

### [NEW] [StepLifeTimeline.tsx](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/steps/StepLifeTimeline.tsx)

Der eigentliche Wizard-Step der alles zusammensetzt:

```tsx
export const StepLifeTimeline: React.FC = () => {
  const { alter, renteneintrittsalter, updateFormData } = useInsuranceStore();
  const timeline = useTimelineState(alter, renteneintrittsalter);

  // Schreibt transformierte Daten bei jeder Änderung in den Store
  useEffect(() => {
    const formData = transformTimelineToFormData(timeline.events, alter);
    updateFormData(formData);
  }, [timeline.events, alter]);

  return (
    <div className="space-y-6">
      <StepIntro icon="🗺️" text="Plane deine Lebensereignisse..." />
      <EventPalette
        selected={timeline.selectedType}
        onSelect={timeline.setSelectedType}
        eventCounts={timeline.eventCounts}
      />
      <TimelineTrack
        startAge={alter}
        endAge={renteneintrittsalter}
        events={timeline.events}
        onAgeClick={timeline.placeEvent}
      />
      <TimelineSummary
        events={timeline.events}
        onRemove={timeline.removeEvent}
        onEdit={timeline.editEvent}
      />
      <EventDetailPopup
        event={timeline.pendingDetailEvent}
        onConfirm={timeline.updateEventDetails}
        onCancel={timeline.cancelDetail}
      />
    </div>
  );
};
```

---

## Phase 3: Wizard-Integration

Einbindung der Lebensleiste in den bestehenden Wizard-Flow.

---

### [MODIFY] [step-config.ts](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/step-config.ts)

Neuen Step `'lifeTimeline'` nach `'career'` einfügen:

```diff
 const EINZEL_STEPS: StepConfig[] = [
   { id: 'personal', label: 'Persönliche Daten', shortLabel: 'Person', icon: 'user' },
   { id: 'career', label: 'Karriereplanung', shortLabel: 'Karriere', icon: 'briefcase' },
+  { id: 'lifeTimeline', label: 'Deine Lebensleiste', shortLabel: 'Lebensplan', icon: 'map' },
   { id: 'family', label: 'Familienstand', shortLabel: 'Familie', icon: 'heart' },
   { id: 'familyPlanning', label: 'Familienplanung', shortLabel: 'Planung', icon: 'baby' },
   ...
 ];
```

> **Hinweis:** Im Paar-Modus (`PAAR_STEPS`) wird die Lebensleiste in einer Folge-Iteration als separate Steps für Person A und B ergänzt.

---

### [MODIFY] [WizardContainer.tsx](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/WizardContainer.tsx)

1. Lazy-Import der neuen Komponente hinzufügen:
```typescript
const StepLifeTimeline = React.lazy(() => 
  import('./steps/StepLifeTimeline').then(m => ({ default: m.StepLifeTimeline }))
);
```

2. In `STEP_COMPONENT_MAP` eintragen:
```typescript
lifeTimeline: StepLifeTimeline,
```

---

### [MODIFY] [Step2CareerPlanning.tsx](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/steps/Step2CareerPlanning.tsx)

**Felder conditional ausblenden**, wenn die Lebensleiste diese bereits befüllt hat:

Sabbatical-Block (Zeilen 222–250) und Teilzeit-Block (Zeilen 253–312): Hinter einem `<details>`-Akkordeon verstecken mit Label:
*„Bereits über die Lebensleiste geplant. Klicke hier für manuelle Anpassungen."*

Dies stellt sicher, dass ein erfahrener Nutzer immer noch granulare Kontrolle hat, aber der Normalnutzer die Felder nicht doppelt sieht.

---

### [MODIFY] [Step4FamilyPlanning.tsx](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/components/wizard/steps/Step4FamilyPlanning.tsx)

Analog zu Step 2: Wenn `geplanteKinder.length > 0` und diese aus der Lebensleiste stammen, wird der `ChildrenPlanner` durch eine schreibgeschützte Zusammenfassung ersetzt:
*„Du hast X Kind(er) über die Lebensleiste geplant. Klicke hier, um Details wie Elternzeit-Monate manuell anzupassen."*

---

## Phase 4: Styling & Animationen

---

### Tailwind-kompatibles Design

Die Lebensleiste nutzt das bestehende Tailwind-Setup des Projekts. Die dunkle Ästhetik aus dem Mockup wird **nicht** übernommen — stattdessen fügt sich die Komponente nahtlos in das bestehende helle Wizard-Design ein (`bg-white`, `border-gray-200`, etc.).

Besondere visuelle Elemente:
- **Gradient-Track:** Dezenter `from-blue-200 to-indigo-200` Track
- **Event-Tokens:** Kräftige Gradients pro Event-Typ (wie im Mockup)
- **Pop-In Animationen:** `@keyframes` für das Platzieren von Tokens
- **Hover-Glow:** Subtiler Glow auf Timeline-Markern bei Hover
- **Responsive:** Horizontaler Scroll auf Viewports < 640px

---

## Phase 5: Conditional Logic & Validierung

---

### Zod-Schema

#### [NEW] [step-timeline.ts](file:///d:/ClaudeCLI/Backup/pkv-gkv-rechner_v5/src/schemas/step-timeline.ts)

Neues Zod-Schema für die Timeline-Validierung:
```typescript
import { z } from 'zod';

export const timelineEventSchema = z.object({
  uid: z.string(),
  type: z.enum(['sabbatical', 'gruendung', 'kind', 'teilzeit', 'heirat', 'immobilie']),
  age: z.number().int().min(18).max(70),
  details: z.any().optional(), // Details werden pro Event-Typ validiert
});

export const stepTimelineSchema = z.object({
  timelineEvents: z.array(timelineEventSchema),
});

export type StepTimelineData = z.infer<typeof stepTimelineSchema>;
```

**Validierung ist optional** — der Step kann auch ohne platzierte Events weitergeblättert werden (alle Felder bekommen dann ihre Default-Werte bzw. bleiben disabled).

---

### Conditional Logic (Idee 6)

Wenn der Nutzer in Step 1 `berufsstatus: 'selbststaendig'` gewählt hat:
- 🌴 Sabbatical und 🚀 Gründung werden in der Palette deaktiviert/ausgeblendet
- Nur noch relevante Events verfügbar

Wenn `familienstand: 'verheiratet'` bereits in Step 3 gesetzt:
- 💍 Heirat wird nicht mehr in der Palette angezeigt (bereits passiert)

---

## Zusammenfassung der Dateiänderungen

| Aktion | Pfad | Beschreibung |
|---|---|---|
| ✨ NEW | `src/types/timeline-types.ts` | Timeline-Event-Typen |
| ✨ NEW | `src/engine/timeline-transform.ts` | Mapper Timeline → Store |
| ✨ NEW | `src/schemas/step-timeline.ts` | Zod-Schema |
| ✨ NEW | `src/components/wizard/LifeTimeline/event-definitions.ts` | Event-Konfiguration |
| ✨ NEW | `src/components/wizard/LifeTimeline/useTimelineState.ts` | Custom Hook |
| ✨ NEW | `src/components/wizard/LifeTimeline/TimelineTrack.tsx` | Zeitstrahl-Komponente |
| ✨ NEW | `src/components/wizard/LifeTimeline/EventPalette.tsx` | Auswahl-Karten |
| ✨ NEW | `src/components/wizard/LifeTimeline/EventToken.tsx` | Platzierte Tokens |
| ✨ NEW | `src/components/wizard/LifeTimeline/EventDetailPopup.tsx` | Detail-Modal |
| ✨ NEW | `src/components/wizard/LifeTimeline/TimelineSummary.tsx` | Zusammenfassungspanel |
| ✨ NEW | `src/components/wizard/steps/StepLifeTimeline.tsx` | Wizard-Step |
| ✏️ MOD | `src/components/wizard/step-config.ts` | Neuen Step einfügen |
| ✏️ MOD | `src/components/wizard/WizardContainer.tsx` | Lazy-Import + Map |
| ✏️ MOD | `src/components/wizard/steps/Step2CareerPlanning.tsx` | Conditional Hiding |
| ✏️ MOD | `src/components/wizard/steps/Step4FamilyPlanning.tsx` | Conditional Hiding |

**Keine Änderungen an:**
- `src/engine/*` (Engine bleibt unberührt)
- `src/store/*` (Store-Interfaces reichen bereits aus)
- `src/types/personal.ts` (Alle Felder existieren schon)

---

## Validierungsplan

### Automatisierte Tests

**1. Unit-Test für `transformTimelineToFormData()`**

```
Datei: src/engine/__tests__/timeline-transform.test.ts
Ausführung: npx vitest run src/engine/__tests__/timeline-transform.test.ts
```

Test-Cases:
- Leeres Event-Array → alle Felder auf Default
- Sabbatical auf Alter 35 → `sabbaticalGeplant: true`, `sabbaticalJahr: 2031`
- 2x Kind auf Alter 33 und 36 → `geplanteKinder` mit korrekten `geplantesJahr`-Werten
- Gründung auf Alter 40 → `selbststaendigkeitGeplant: true`
- Teilzeit auf Alter 38 → `geplanteTeilzeiten[0]` mit korrektem `vonJahr`
- Immobilie → `sonstigeEinkuenfteRente` korrekt summiert
- Kombination: alle Events gleichzeitig → alle Felder korrekt gesetzt
- Reverse-Mapping: bestehende Store-Daten → Timeline-Events → zurück-transformiert → identische Store-Daten

> [!IMPORTANT]
> Dieser Test ist der **wichtigste Beweis**, dass die Lebensleiste die Engine-Berechnung nicht verändert. Er muss bestehen, bevor an der UI weitergearbeitet wird.

**2. TypeScript Kompilierbarkeit**

```
npx tsc --noEmit
```

Stellt sicher, dass alle neuen Typen und Imports korrekt sind und keine bestehenden Interfaces gebrochen wurden.

**3. Build-Test**

```
npm run build
```

Stellt sicher, dass der Vite-Build mit allen neuen Dateien durchläuft.

---

### Manuelle Verifikation (Browser)

**Test 1: Lebensleiste erscheint im Wizard**
1. `npm run dev` starten
2. Modus „Einzelperson" wählen
3. Step 1 ausfüllen (Alter: 30, Angestellt, 60.000€)
4. Step 2 ausfüllen (Standard-Werte)
5. **Prüfung:** Step 3 zeigt die Lebensleiste mit Zeitstrahl von Alter 30 bis 67

**Test 2: Events platzieren und entfernen**
1. 🌴 Sabbatical auswählen → Alter 35 klicken
2. **Prüfung:** Token erscheint auf Alter 35, Summary zeigt „Sabbatical · Alter 35 · Jahr 2031"
3. 👶 Kind auswählen → Alter 37 klicken
4. **Prüfung:** Detail-Popup erscheint mit Elternzeit-Slider (Default: 12 Monate)
5. Token auf Alter 35 klicken → **Prüfung:** Event wird entfernt

**Test 3: Engine-Kompatibilität**
1. In der Lebensleiste platzieren: 🌴 Sabbatical (35), 👶 Kind (37), 🚀 Gründung (45)
2. Wizard bis zum Ende durchklicken → Berechnung starten
3. **Prüfung:** Im Ergebnis-Chart…
   - Bei Alter 35 sinkt das Einkommen auf 0 (Sabbatical, kein AG-Zuschuss)
   - Bei Alter 37 erscheint PKV-Kindertarif (~150–250€/Monat)
   - Ab Alter 45 entfällt der AG-Zuschuss (Selbstständigkeit) 
4. **Gegenprobe:** Gleiche Werte manuell in Step 2 + Step 4 eingeben (ohne Lebensleiste) → identisches Ergebnis

**Test 4: Zurück-Navigation**
1. Events in der Lebensleiste platzieren
2. Weiter zu Step 4, dann zurück zu Step 3
3. **Prüfung:** Alle vorher platzierten Events sind noch sichtbar (Reverse-Transform)

---

## Implementierungs-Reihenfolge

| # | Phase | Aufwand | Abhängigkeit |
|---|---|---|---|
| 1 | Timeline-Typen + Transform-Layer | ~1h | Keine |
| 2 | Unit-Tests für Transform-Layer | ~30min | Phase 1 |
| 3 | `useTimelineState` Hook | ~1h | Phase 1 |
| 4 | UI-Komponenten (Track, Palette, Token, Summary) | ~3h | Phase 3 |
| 5 | EventDetailPopup | ~1h | Phase 4 |
| 6 | StepLifeTimeline + Wizard-Integration | ~1h | Phase 4+5 |
| 7 | Conditional Hiding in Step 2 + Step 4 | ~30min | Phase 6 |
| 8 | Manuelle End-to-End Tests | ~1h | Phase 7 |
| **Gesamt** | | **~9h** | |
