# Verbesserungen V1: Konsolidierte Handlungsempfehlungen

Diese Datei führt die Analysen aus `Vorschlaege.md` und `update-status.md` zusammen, entfernt Redundanzen und strukturiert die Aufgaben nach Priorität und Themengebieten. 

Stand: 2026-03-15

---

## 1. Kritische Fehler & Berechnungslogik (Höchste Priorität) 🔴

Diese Punkte verfälschen aktuell das finanzielle Ergebnis signifikant und sollten sofort behoben werden.

*   **Selbstbeteiligung (SB) in der PKV fehlt in der Berechnung:**
    *   **Problem:** Das Feld `selbstbeteiligung` (`FinanceData`) wird im UI abgefragt, hat aber keinen Einfluss auf den Basisbeitrag in `premium.ts`.
    *   **Lösung:** Rabatt auf die Basisprämie abhängig von der gewählten SB implementieren (z.B. Rabatt-Tabelle für 300€/600€/900€) oder das Feld aus dem UI entfernen, um falsche Erwartungen zu vermeiden.
*   **Doppelte GKV-Steigerung:**
    *   **Problem:** Einkommen steigt jährlich (`calculateIncomeForYear`), *und* `applyGKVGrowth()` potenziert den Gesamtbeitrag nochmals. Dies führt unter der BBG zu exponentiell falschen GKV-Beitragssteigerungen.
    *   **Lösung:** Trennung von Gehaltsentwicklung und Beitragssatzsteigerung (nur der Zusatzbeitrag bzw. der Prozentsatz sollte steigen).
*   **Falsche/Fehlende KVdR-Modellierung (Rentenphase):**
    *   **Problem:** Der KVdR-Satz (12,5%) wird pauschal angewendet, Rente steigt nicht an, BBG-Kappung fehlt im Alter, und freiwillig gesetzlich Versicherte (die auf Miete/Kapitalerträge zahlen müssen) sind gar nicht modelliert.
    *   **Lösung:** `calculateKVdR()` muss BBG beachten, Unterscheidung zwischen KVdR und freiwillig versichert im Alter einführen (inkl. Verbeitragung sonstiger Einkünfte wie Mieten/Kapital). Rente muss jährlich mit einer Rentenanpassungsrate steigen.

---

## 2. Unvollständige Modelle & Dead Code (Mittlere Priorität) 🟡

Hierbei handelt es sich um Felder im Store/UI, die aktuell ins Leere laufen ("Dead Code") oder um unfertige Lebensphasen.

### 2.1 Aufzuräumender "Dead Code" (Felder ohne Engine-Anbindung)
Entweder mit `// TODO: nicht in Berechnung` markieren, fertig implementieren oder löschen:
*   `bezSparbeitragMonatlich` & `erwarteterBeitragsreduktionAlter`: Steuern aktuell nicht die BE-Tarife in der PKV.
*   `gehaltsstagnation`, `scheidung`, `schwereKrankheit` (aus `ScenarioConfig`): Lösen keine Rechenlogik aus, nur Text-Trigger.
*   `arbeitslosigkeitJahr` / `arbeitslosigkeitDauerMonate`: Liegen statisch im Store herum.
*   `heiratGeplant` / `heiratJahr`: Ändert nicht dynamisch die Familienversicherungs-Situation.
*   `geplantBehandlungen`: Ohne Relevanz für Score oder Beitrag.
*   **Totes Interface:** `ElternzeitPlan` in `personal.ts` wird nirgends instanziiert und kann gelöscht werden.

### 2.2 Reale Lebensphasen realistischer abbilden
*   **Partner-Elternzeit & GKV-Wechsel:** `elternzeitPartnerMonate` wird nicht genutzt. Zudem fehlt die Option, dass ein PKV-Partner für die Elternzeit wegen der Familienversicherung der Kinder temporär in die GKV wechselt. 
*   **ALG1 / ALG2:** Arbeitslosigkeit wird simpel mit 60% Brutto für unendliche Zeit berechnet. Richtig wäre: 60% vom *Netto* für max. 24 Monate, danach Bürgergeld (Jobcenter zahlt GKV 100%, PKV nur anteilig).
*   **Elterngeld in der Elternzeit:** Wird derzeit in der Phase nicht als Einkommen berücksichtigt.
*   **Steuerliche Absetzbarkeit:** Der massive Hebel der steuerlichen Absetzbarkeit (GKV voll, PKV auf Basisabsicherung) fehlt beim Netto-Cashflow komplett.
*   **Kapitalverzinsung der PKV-Altersrückstellungen:** Der 10%-Zuschlag verschwindet als reine Ausgabe, der Kapitalstock (Verzinsung & finale Entlastung in der Rente) wird nicht explizit gegengerechnet.

---

## 3. UI, Edu-System & Darstellung (Verbesserungen der UX) 🟢

*   **EduCards & "Progressive Disclosure":**
    *   Das Edu-System ist technisch gut, steht aber ungünstig am Anfang/Ende der Formulare.
    *   **Lösung:** Inline-`EduHint` (1-zeiliges Akkordeon) direkt *unter* dem Eingabefeld. EduCards "Conditional" rendern (Sabbatical-Karte nur anzeigen, wenn Relevanz gegeben ist). Inhalte der Elternzeit-Karte korrigieren (Auf "Anwartschaftsversicherung" in der PKV für ca. 15-50€ statt "vollen Beitrag selber zahlen" hinweisen).
*   **Tarifwechsel PKV (§ 204 VVG):** Möglichkeit im Rechner vorsehen, im Alter in den Standard- oder Basistarif zu wechseln.
*   **Phasen-Editor & Partner-Verlauf:** Derzeit ist der Paar-Rechner auf 4 statische Konstellationen fixiert. Besser: Ein "Versicherungs-Event-Zeitstrahl", auf dem Partner A oder B z.B. in Jahr 5 in die GKV wechseln, in Jahr 10 wieder in PKV, etc.
*   **Ergebnis-Darstellung:** Inflationsbereinigte Graphen nutzen (`ScenarioParams.inflation` existiert schon), monatliche Cashflow-Sicht pro Ausbildungs/Sabbatical-Abschnitt einbauen, Sensitivitätsanalyse-Slider z.B. für PKV-Beitragssteigerungen.

---

## 4. Empfohlene Quick-Wins (Roadmap Sprint 1)

1.  **GKV-Steigerungslogik reparieren** (Doppelverbeitragung stoppen).
2.  **Rentenanpassung & KVdR-BBG** implementieren.
3.  **Selbstbeteiligung** an die PKV-Basisprämie koppeln.
4.  Einen **KVdR vs. Freiwillig GKV-Switch** im Store aufnehmen, um bei freiwillig GKV-Versicherten Mieten & Kapitalerträge korrekt einzupreisen (siehe Punkt 1).
5.  Die **Edu-Texte** für Elternzeit korrigieren (Anwartschaft ergänzen) und Dead-Code als TODO in TypeScript deklarieren.
