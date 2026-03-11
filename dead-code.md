# Review Rechner-Logik: Dead Code & Unused Elements

Bei der umfassenden Code-Analyse, bei der der Datenfluss vom Wizard (`src/types/personal.ts`) bis tief in die Berechnungs-Engine (`src/engine/`) verfolgt wurde, wurden zahlreiche Elemente gefunden. Diese werte werden zwar im Formular abgefragt und im Store gespeichert, haben aber **keinerlei Einfluss auf die monetäre Berechnung oder den Score**.

Nachfolgend alle identifizierten Dead-Code-Elemente sowie Empfehlungen zum weiteren Umgang.

## 1. Finanzen (FinanceData)
- **`selbstbeteiligung`**: Dieser Wert wird vom Nutzer angegeben, hat in `premium.ts` oder im Szenario-Vergleich jedoch absolut keine Auswirkungen auf die berechneten PKV-Kosten.
  - **Kritikalität:** Hoch. Der Nutzer erwartet, dass eine höhere Selbstbeteiligung den monatlichen Beitrag senkt.
  - **Empfehlung:** Dringend in die Berechnungsgrundlage von `getPKVBasePremium` oder als Abschlag in `calculatePKVMonthlyPremium` integrieren. Wenn das nicht gewünscht ist, aus dem Tool entfernen, da es eine falsche Erwartungshaltung weckt.

## 2. Präferenzen (PreferencesData)
- **`vorsorgeExtra`**: Wird im UI abgefragt (Wichtigkeit 1-10), aber im Scoring (`scoring.ts`) im Gegensatz zu `schnelleFacharzttermine` komplett ignoriert.
- **`bezSparbeitragMonatlich`** & **`erwarteterBeitragsreduktionAlter`**: Werden zwar im State gespeichert, die Beitragsentlastung (BE) in `premium.ts` wird aber ausschließlich statisch über `beOption` (und die vordefinierten Defaults in `pkv-params.ts`) berechnet. Die individuellen Eingaben fließen ins Nichts.
  - **Empfehlung:** Entweder diese Parameter in das Scoring bzw. die Prämienberechnung flexibel einbauen oder aus dem Wizard sowie den Typ-Definitionen komplett entfernen, um die Eingabekomplexität zu reduzieren.

## 3. Gesundheit (HealthData)
- **`vorerkrankungenKategorien`**: Es wird nur der generelle Boolean `vorerkrankungen` für den Risikozuschlag (+20%) verwendet. Die detaillierte Angabe der spezifischen Krankheits-Kategorien fließt in keine Berechnung ein.
- **`geplantBehandlungen`**: Wird im Wizard erfasst, in der Logik jedoch komplett ignoriert.
  - **Empfehlung:** Wenn diese Details für die spätere Vermittlung an einen Makler wichtig sind, können sie als reines "Leads Meta-Datum" im State verbleiben (dann als solches dokumentieren). Für die reine Berechnungslogik sind sie überflüssig und können als "Dead Code" entfernt werden.

## 4. Familie & Familienplanung (FamilyData / FamilyPlanningData)
- **`heiratGeplant`** & **`heiratJahr`**: Der Rechner bewertet Kostenvorteile wie die GKV-Familienversicherung ausschließlich über den aktuellen Status (`familienstand`). Eine zukünftige Heirat wird in der Projektion (`life-phases`) nicht modelliert.
- **`elternzeitPartnerMonate`**, **`teilzeitWaehrendElternzeit`** & **`teilzeitProzent`** (innerhalb von `GeplantesKind`): Die Engine berechnet Kosten für das Kind in der Elternzeit (`elternzeit.ts`), ignoriert jedoch Teilzeitarbeit während der Elternzeit oder wie die Elternzeit-Monate zwischen den Partnern aufgeteilt werden.
- **`ElternzeitPlan`** Interface: Komplett ungenutzt im gesamten Projekt.
  - **Empfehlung:** Das ungenutzte Interface `ElternzeitPlan` ersatzlos löschen. Wenn Heirat und genaue Elternzeit-Aufteilung als "Features" wichtig sind, müssen sie in `life-phases/index.ts` in die Einkommenskurve eingerechnet werden. Ansonsten aus dem UI entfernen.

## 5. Szenarien (ScenarioConfig)
- **`gehaltsstagnation`**
- **`arbeitslosigkeitJahr`** & **`arbeitslosigkeitDauerMonate`**
- **`scheidung`**
- **`schwereKrankheit`**
  - **Hintergrund:** Diese Felder sind alle im Datenmodell (`ScenarioConfig`) vorgesehen, werden in den Berechnungen (`scenarios/presets.ts`) aber **nirgendwo ausgewertet**. (Einzig `arbeitslosigkeit` taucht einmalig als reine Textwarnung in `scoring.ts` auf).
  - **Empfehlung:** Wenn das "Worst-Case-Szenario" im Rechner diese Schicksalsschläge simulieren soll, müssen sie programmatisch in `presets.ts` eingebaut werden (z.B. PKV-Leistungsfortzahlung bei Arbeitslosigkeit oder Einbruch der Gehaltsentwicklung). Da sie aktuell keine mathematische Funktion haben, blähen sie das Typmodell und eventuelle UI-Komponenten auf und sollten bis zur tatsächlichen Implementierung auskommentiert oder gelöscht werden.
