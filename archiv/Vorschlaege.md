# Verbesserungsvorschläge: Berechnungslogik PKV/GKV-Rechner

Analyse auf Basis der Engine-Dateien in `src/engine/`, `src/config/` und `src/types/`.
Ziel: Realistischere Simulation mit dynamischen Lebensphasen und flexiblen Wechseln.

---

## 1. KRITISCHE FEHLER / LOGIKPROBLEME

### 1.1 GKV-Steigerung wird doppelt angewendet
**Datei:** `src/engine/comparison/index.ts` – `applyGKVGrowth()`

**Problem:** `calculateIncomeForYear()` berechnet das steigende Einkommen (z.B. +2,5%/Jahr). Darauf berechnet `calculateGKVMonthly()` den Beitrag. Dann multipliziert `applyGKVGrowth()` das Ergebnis NOCHMALS mit `(1 + gkvSteigerung)^Jahre`. Für Personen unterhalb der BBG steigen GKV-Beiträge also durch (a) Einkommenswachstum UND (b) `gkvSteigerung`-Faktor — was tatsächlich einer doppelten Beitragssatzerhöhung entspricht.

**Konsequenz:** GKV-Kosten werden systematisch zu hoch berechnet für alle Personen unter der BBG.

**Verbesserung:** `gkvSteigerung` sollte modellieren, dass der *Beitragssatz* (Zusatzbeitrag) steigt, nicht aber das gesamte Einkommenswachstum nochmal potenziert. Korrekte Formel:
```
gkvBeitrag = GrundBeitragssatz_bereinigt × Einkommen(t) + Satzsteigerung(t)
```
Oder: Klare Trennung zwischen „Satzsteigerung" (nur Zusatzbeitrag, z.B. +0,1 pp/Jahr) und Einkommenssteigerung.

### 1.2 KVdR-Modell: Pauschaler Satz, keine BBG-Kappelung
**Datei:** `src/engine/gkv/contribution.ts` – `calculateKVdR()`

**Problem:** Der KVdR-Satz (12,5% × 1,01^n) wird auf das volle Renteneinkommen angewendet, ohne die BBG zu berücksichtigen. Außerdem werden andere Einkünfte (Kapital, Miete, Betriebsrente) im KVdR-Fall nicht modelliert, obwohl diese beitragspflichtig sind.

**Verbesserung:**
- BBG-Kappelung auch im KVdR anwenden
- Betriebsrenten und Direktversicherungen separat verbeitragen (voller Beitragssatz!)
- Kapitalerträge über Sparerpauschbetrag sind beitragspflichtig (freiwillig Versicherte)

### 1.3 GKV-Einkommen im Rentenalter: Rente wächst nicht
**Datei:** `src/engine/comparison/index.ts` – `calculateIncomeForYear()`

**Problem:** Die Rente bleibt über die gesamte Rentenphase konstant auf dem eingegebenen Wert. In der Realität steigt die gesetzliche Rente jährlich mit dem Rentenwert (historisch ~2-4% p.a.).

**Verbesserung:** Rente mit Rentenanpassungsrate modellieren (eigener Parameter, z.B. `rentenSteigerung: 0.02` als Default).

---

## 2. FEHLENDE LEBENSPHASEN

### 2.1 Partner-Elternzeit und temporärer Kassenwechsel
**Aktuell:** `src/types/personal.ts` – `GeplantesKind` enthält `elternzeitPartnerMonate`, diese werden in der Engine aber **nicht verwendet** (`src/engine/life-phases/index.ts` – nur eigene Elternzeit wird als PhaseEvent hinzugefügt).

**Verbesserung:**
- Partner-Elternzeit als eigene Phase modellieren
- Wenn GKV-Partner Elternzeit nimmt: Kinder können beim GKV-Partner familienversichert sein → **keine PKV-Kinderbeiträge** in diesem Zeitraum
- Wenn PKV-Partner in GKV wechselt (für Familienversicherung der Kinder): temporären GKV-Beitritt modellieren

**Konkrete Erweiterung:** Neue `LifePhaseType`: `'partner_elternzeit'` + Checkbox „Partner wechselt temporär in GKV für Familienversicherung"

### 2.2 Tarifwechsel innerhalb der PKV (§ 204 VVG)
**Aktuell:** Die PKV-Prämie steigt linear durch `jaehrlicheSteigerung`. Es gibt kein Modell für das **Tarifwechselrecht**.

**Problem:** PKV-Versicherte können jederzeit (ohne Gesundheitsprüfung) in einen günstigeren Tarif beim selben Versicherer wechseln. Im Alter 60+ wechseln viele in Standardtarif oder nutzen den Beitragsentlastungstarif. Dies fehlt komplett.

**Verbesserung:**
- Neuer optionaler Parameter: „Geplanter Tarifwechsel in Standard/Basistarif ab Alter X"
- Bei Wechsel zum Standardtarif: Begrenzung auf den GKV-Höchstbeitrag
- Bei Wechsel zum Basistarif: Begrenzung auf den Basistarif-Wert (aktuell 942,64 €)
- Berechnung einer separaten Phase `'pkv_basistarif'` ab dem Wechselalter

### 2.3 Pflege-/Schwererkrankungsphase
**Aktuell:** `src/types/personal.ts` – `ScenarioConfig.schwereKrankheit` ist ein Bool, wird aber in der Berechnung nicht berücksichtigt.

**Verbesserung:**
- Schwere Erkrankung ab Alter X: Modellierung von Selbstbeteiligungen und OOP-Kosten
- Pflegebedürftigkeit: Pflegeversicherungsleistungen (GKV-PV vs. PKV-PPV-Leistungen) gegenüberstellen
- Pflegegeld (GKV) vs. Kostenerstattung (PKV) im Vergleich

### 2.4 Rückkehr in die GKV nach PKV
**Aktuell:** Nicht modelliert, nur als Warnung in `scoring.ts`.

**Verbesserung:** Konditionen für die Rückkehr modellieren:
- Unter 55 Jahre UND unter JAEG fallend (z.B. Teilzeit, Elternzeit, Jobwechsel)
- GKV-Pflicht bei Arbeitslosigkeit (ALG1) → automatischer Rückkehrtrigger

### 2.5 Studium / Zweites Studium
**Aktuell:** Keine Phase für Studium.

**Verbesserung:** Studentische Krankenversicherung (GKV günstig ~130€/Monat) als mögliche Phase bis Alter 30.

---

## 3. UNVOLLSTÄNDIGE MODELLIERUNGEN

### 3.1 Selbstbehalt (Selbstbeteiligung) in der PKV fehlt
**Aktuell:** Keine Eingabe möglich. PKV-Tarife mit 300€, 600€, 900€ oder 1.800€ Jahresselbstbehalt haben deutlich niedrigere Prämien (bis -30%). Dies ist ein erheblicher Modellierungsfehler für Nutzer mit individuellem Tarif.

**Verbesserung:**
- Neues Feld in `PreferencesData`: `selbstbehaltJaehrlich: number` (0/300/600/900/1800)
- Rabatt auf die Basisprämie abhängig vom Selbstbehalt (separate Tabelle)
- BRE-Berechnung mit Selbstbehalt koppeln (weniger BRE-Anreiz bei hohem Selbstbehalt)

### 3.2 Steuerliche Absetzbarkeit fehlt komplett
**Aktuell:** Keine steuerliche Betrachtung.

**Tatsächliche Relevanz:**
- PKV-Beiträge: Nur der GKV-Vergleichsbetrag ist absetzbar (Basisabsicherung, ca. 70-85% der PKV-Prämie, max. ~3.000€)
- GKV-Beiträge: Voll als Sonderausgabe absetzbar (AN-Anteil KV + PV)
- PKV-Kinderbeiträge: Ebenfalls absetzbar

**Verbesserung:**
- Neues optionales Modul: Steuerliche Nachsteuerbetrachtung
- Eingabe: Grenzsteuersatz (optional, z.B. 30%, 40%, 42%, 45%)
- Berechnung: Steuervorteil GKV vs. PKV, jährlich und kumuliert
- **Ergebnis:** Tatsächliche Nettokosten nach Steuer (kann PKV-Vorteil erheblich verändern)

### 3.3 Kapitalverzinsung der Altersrückstellungen (AR)
**Aktuell:** Die 10% AR-Zuschlag (`PKV_PARAMS.AR_ZUSCHLAG`) wird als reine Ausgabe verbucht. Die AR-Entlastung im Rentenalter wird nur über den `beitragsentlastungstarif` pauschal modelliert.

**Problem:** Die tatsächliche Entlastung durch die angesammelten AR ist der **zentrale PKV-Vorteil im Alter**. Ohne dieses Modell ist der PKV-Rentenvorteil unterbewertet.

**Verbesserung:**
- AR-Kapitalstock berechnen: Kumulierte AR-Beiträge × Verzinsung (Garantiezins + Überschüsse, ca. 1,5-3% p.a.)
- AR-Entlastung ab Rente: Auflösung des Kapitalstocks reduziert die monatliche Prämie
- Parameter: `arVerzinsung` (default 2%)
- Neue Ausgabe: „PKV-Beitrag im Rentenalter ohne AR" vs. „PKV-Beitrag mit AR-Entlastung"

### 3.4 Arbeitslosigkeit: Realistische ALG1/ALG2-Modellierung
**Aktuell:** `calculateIncomeForYear()` berechnet `bruttoJahreseinkommen * 0,6` für Arbeitslosigkeit — pauschal, ohne Begrenzung.

**Problem:**
- ALG1 = 60% des Netto-Entgelts (nicht Brutto!), max. 2 Jahre
- Danach: ALG2/Bürgergeld (563€ + Übernahme der KV durch Jobcenter → GKV kostenlos!)
- Bei PKV: Staat zahlt keinen PKV-Beitrag, nur den GKV-Vergleichsbetrag (ca. 355€) → Lücke bei teuren PKV-Tarifen

**Verbesserung:**
- ALG1-Phase: 60% des Nettoeinkommens, max. 24 Monate
- ALG2-Phase danach: GKV kostenlos (Jobcenter zahlt), PKV nur teilweise erstattet
- Neue Eingabe: Maximale ALG1-Dauer vor ALG2 (default: 12 Monate)

### 3.5 Elterngeld wird nicht berücksichtigt
**Aktuell:** Während Elternzeit wird das Elterngeld nicht berücksichtigt.

**Verbesserung:**
- Elterngeld = 65% des Nettoeinkommens, max. 1.800€/Monat
- Bei GKV: Elterngeld unter 470€/Monat beitragsfrei
- Bei PKV: Elterngeld beeinflusst nicht den Beitrag, aber reduziert die effektive Kostenlast

### 3.6 Familienversicherung: Kinder-PKV-Tarifwechsel bei Partner-GKV
**Aktuell:** `family-insurance.ts` berücksichtigt die Sonderregel, dass bei PKV-Hauptversichertem und GKV-Partner die Kinder nicht familienversicherbar sind (wenn Hauptversicherter mehr verdient). Aber: Es wird nicht modelliert, dass der PKV-Partner in die GKV wechseln könnte, um diese Regel zu umgehen.

**Verbesserung:** Modelliere Szenario: „Partner wechselt für X Jahre in GKV (z.B. für Familienversicherung der Kinder)"

---

## 4. REALISMUS-VERBESSERUNGEN FÜR PROJEKTIONSPARAMETER

### 4.1 PKV-Beitragssteigerung: Altersabhängige Differenzierung
**Aktuell:** Einheitliche `jaehrlicheSteigerung` (default 3,2%) für alle Altersgruppen.

**Problem:** Jüngere Tarife (Eintrittsjahr < 10 Jahre) haben historisch höhere Steigerungsraten. Ältere Tarife mit hohen AR-Puffern steigen langsamer. Die Rentenphase mit 1% ist bereits modelliert, aber der Übergang ist zu abrupt.

**Verbesserung:**
- Drei-Phasen-Steigerungsmodell:
  - 20-40: +3,5% (junger Tarif, geringe AR)
  - 40-67: +3,0% (reifer Tarif, wachsende AR-Puffer)
  - 67+: +1,0% (AR-Entlastung überwiegt)
- Alternativ: Nutzer kann Phase-spezifische Steigerungen eingeben

### 4.2 GKV-BBG-Entwicklung
**Aktuell:** Die Beitragsbemessungsgrenze (BBG = 5.812,50€/Monat) ist fest.

**Problem:** Die BBG steigt jährlich mit der Lohnentwicklung (~2-3% p.a.). Für Gutverdiener nahe der BBG bedeutet das steigende GKV-Kosten selbst bei konstantem Einkommen.

**Verbesserung:** BBG jährlich anpassen: `BBG(t) = BBG_2026 × (1 + lohnSteigerung)^t`

### 4.3 Rentenbeitrag variiert mit Rentenniveau
**Aktuell:** Einheitlicher KVdR-Satz 12,5% mit 1% jährlicher Steigerung.

**Problem:** Der KVdR-Satz schwankt historisch mit dem Gesamtbeitrag. Das Modell wird zu simpel.

**Verbesserung:** KVdR-Satz = 14,6% + aktueller Zusatzbeitrag (steigt mit `gkvSteigerung`), gedeckelt durch BBG. Trennung von KV- und PV-Anteil auch im KVdR.

---

## 5. NEUE FLEXIBLE LEBENSPHASEN-SZENARIEN

### 5.1 Dynamischer Phasen-Editor
**Aktuell:** Lebensphasen werden aus fixen Formularfeldern zusammengesetzt. Komplexe, individuelle Biografien (z.B. 3 Jahre Elternzeit, dann Teilzeit, dann Selbstständigkeit, dann zurück angestellt) sind schwer abbildbar.

**Verbesserung:** Visueller Phasen-Editor als Zeitstrahl:
- Drag-and-Drop-Phasen auf einer Alters-Zeitachse
- Jede Phase: Typ + Einkommen + Versicherungsstatus (GKV/PKV)
- Automatische Validierung (z.B. PKV unter JAEG nicht möglich)

### 5.2 Partner-Konstellationsrechner: Dynamische Übergänge
**Aktuell:** `src/engine/couple/index.ts` – 4 fixe Konstellationen (beide GKV, A PKV/B GKV, etc.) ohne Übergänge zwischen Phasen.

**Verbesserung:** Paare können in verschiedenen Lebensphasen unterschiedliche Konstellationen haben:
- Phase 1 (Erwerbsleben): A PKV, B GKV
- Phase 2 (Elternzeit Kind 1): B wechselt in GKV für Familienversicherung, A bleibt PKV
- Phase 3 (nach Elternzeit): B zurück in PKV
- Phase 4 (Rente): A bleibt PKV, B KVdR

Dafür: `PartnerPhasenPlan[]` mit eigenem Versicherungsstatus pro Phase.

### 5.3 Beitragsfreie Zeit modellieren
**Aktuell:** Nicht vorhanden.

**Situation:** PKV-Versicherte können Beitragsbefreiungen erhalten bei Pflichtversicherung durch Elternzeit oder Selbstständigkeit mit sehr geringem Einkommen (Anwartschaft).

**Verbesserung:**
- Anwartschaftsversicherung: Reduzierter Beitrag (ca. 30-40% der normalen Prämie) statt voller Prämie bei Selbstständigkeit mit geringem Einkommen
- Checkbox: „Anwartschaftsversicherung statt Vollbeitrag bei Selbstständigkeit/Elternzeit"

---

## 6. FEHLENDE TARIF-ELEMENTE

### 6.1 Direktversicherung / Betriebliche Krankenversicherung (bKV)
**Aktuell:** Nicht modelliert.

**Problem:** Viele Arbeitgeber bieten bKV an, die zusätzlich zur GKV oder als PKV-Ergänzung wirken. Das beeinflusst den Nutzwertvergleich erheblich.

**Verbesserung:** Optionaler Parameter: AG-Zuschuss zur bKV (neben AG-PKV-Zuschuss)

### 6.2 Ergänzungsversicherungen (GKV + Zusatz)
**Aktuell:** Vergleich setzt GKV ohne Zusatzversicherungen gegen PKV.

**Problem:** Viele GKV-Versicherte schließen Zahnzusatz, Chefarzt-/Einbettzimmer-Versicherung ab. Der echte Vergleich lautet oft: „PKV vs. GKV + Zusatzversicherungen"

**Verbesserung:**
- Neue Eingabe: Monatliche GKV-Zusatzversicherungen (z.B. 30-80€)
- Diese werden zum GKV-Eigenanteil addiert
- Alternativ: Preset-Pakete (GKV-Basis / GKV-Komfort mit Zahn+Krankenhaus)

---

## 7. DARSTELLUNG UND INSIGHTS

### 7.1 Inflationsbereinigte Darstellung
**Aktuell:** `ScenarioParams.inflation` ist als Parameter vorhanden, wird aber **nirgendwo in der Berechnung genutzt**.

**Verbesserung:** Neue Chart-Option: „Reale Kosten (inflationsbereinigt)" vs. „Nominale Kosten". Formel: `realerWert = nominalerWert / (1 + inflation)^Jahre`

### 7.2 Monatliche Cashflow-Darstellung
**Aktuell:** Nur Jahressummen und Gesamtsummen dargestellt.

**Verbesserung:** Monatsansicht in einer Lebensphase (z.B. in Elternzeit): Was zahlt man monatlich netto für die Krankenversicherung?

### 7.3 Sensitivitätsanalyse
**Aktuell:** Vier fixe Szenarien (optimistisch bis worstCase).

**Verbesserung:**
- Slider-basierte Was-wäre-wenn-Analyse: „Was passiert, wenn die PKV-Steigerung 4% statt 3% ist?"
- Tornado-Diagramm: Welcher Parameter hat den größten Einfluss auf das Ergebnis?

---

## 8. PRIORITÄTSMATRIX

| # | Verbesserung | Aufwand | Wirkung | Priorität |
|---|--------------|---------|---------|-----------|
| 1.1 | GKV-Steigerung Doppelzählung fixen | Mittel | Hoch | 🔴 Kritisch |
| 1.2 | KVdR BBG + Betriebsrenten | Klein | Mittel | 🟠 Hoch |
| 1.3 | Rente wächst mit Rentenanpassung | Klein | Mittel | 🟠 Hoch |
| 2.1 | Partner-Elternzeit + temporärer GKV-Wechsel | Groß | Hoch | 🟠 Hoch |
| 2.2 | Tarifwechselrecht § 204 VVG | Mittel | Hoch | 🟠 Hoch |
| 3.1 | Selbstbehalt in der PKV | Mittel | Hoch | 🟠 Hoch |
| 3.2 | Steuerliche Absetzbarkeit | Groß | Sehr hoch | 🟠 Hoch |
| 3.3 | AR-Kapitalverzinsung modellieren | Groß | Hoch | 🟡 Mittel |
| 3.4 | ALG2-Phase realistisch | Mittel | Mittel | 🟡 Mittel |
| 3.5 | Elterngeld berücksichtigen | Klein | Mittel | 🟡 Mittel |
| 3.6 | Kinder-GKV bei Partner-Wechsel | Mittel | Mittel | 🟡 Mittel |
| 4.1 | PKV-Steigerung altersabhängig | Klein | Mittel | 🟡 Mittel |
| 4.2 | BBG-Entwicklung | Klein | Klein | 🟢 Niedrig |
| 5.1 | Dynamischer Phasen-Editor | Sehr groß | Hoch | 🟡 Mittel |
| 5.2 | Partner-Phasenplan | Groß | Hoch | 🟡 Mittel |
| 5.3 | Anwartschaftsversicherung | Mittel | Mittel | 🟢 Niedrig |
| 6.2 | GKV-Zusatzversicherungen | Klein | Hoch | 🟠 Hoch |
| 7.1 | Inflationsbereinigung nutzen | Klein | Mittel | 🟡 Mittel |
| 7.3 | Sensitivitätsanalyse | Mittel | Hoch | 🟡 Mittel |

---

## 9. EMPFOHLENE REIHENFOLGE (QUICK WINS ZUERST)

**Sprint 1 – Kritische Korrekturen (1-2 Tage):**
1. GKV-Steigerungslogik prüfen und ggf. korrigieren (1.1)
2. Rente mit Rentenanpassungsrate wachsen lassen (1.3)
3. Inflationsparameter tatsächlich nutzen (7.1)

**Sprint 2 – Hoher Mehrwert (3-5 Tage):**
4. PKV-Selbstbehalt als Eingabe + Prämienrabatt (3.1)
5. GKV-Zusatzversicherungen als optionale Ergänzung (6.2)
6. ALG2-Phase realistisch modellieren (3.4)
7. Elterngeld in Elternzeit-Berechnung (3.5)

**Sprint 3 – Lebensphasen-Flexibilität (1-2 Wochen):**
8. Partner-Elternzeit aus `elternzeitPartnerMonate` in Engine übernehmen (2.1)
9. Tarifwechsel § 204 VVG als optionale Phase (2.2)
10. Partner temporär GKV für Familienversicherung (2.1 / 3.6)

**Sprint 4 – Erweiterte Modelle (2-4 Wochen):**
11. Steuerliche Nachsteuerbetrachtung (3.2)
12. AR-Kapitalverzinsung und -Entlastung (3.3)
13. Sensitivitätsanalyse (7.3)
14. Partner-Phasenplan (5.2)

---

*Analyse erstellt am 2026-03-13 | Codebase-Version: v5 (pkv-gkv-rechner_v5)*
