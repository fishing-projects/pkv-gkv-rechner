# PKV vs. GKV Rechner - Berechnungslogik

## Executive Summary

Dieser Rechner vergleicht die Kosten der gesetzlichen (GKV) und privaten (PKV) Krankenversicherung über einen Zeitraum bis zum 90. Lebensjahr. Die Berechnung berücksichtigt alle relevanten Komponenten, Lebensphasen und Kostensteigerungen.

---

## 1. GKV-Berechnung

### 1.1 Erwerbsphase (Angestellt)

**Komponenten:**
- **KV-Beitrag AN**: 7,3% des Bruttoeinkommens (bis BBG)
- **KV-Beitrag AG**: 7,3% des Bruttoeinkommens (bis BBG)
- **Zusatzbeitrag**: ⌀1,7% (je 50% AN/AG)
- **PV-Beitrag**: 1,8% AN + 1,8% AG (Basis 3,6%)
  - Kinderlosenzuschlag: +0,6% (ab 23 Jahre, keine Kinder)
  - Rabatt: -0,25% pro Kind ab dem 2. Kind (max. 4 Rabatte)
- **Sachsen-Sonderregelung**: AG-Anteil PV nur 1,3% statt 1,8%
- **BBG 2025**: 5.175 € monatlich

**Steigerung:**
- Jährlich gemäß Szenario (z.B. 3% p.a. realistisch)

### 1.2 Rentenphase (KVdR - Krankenversicherung der Rentner)

**Besonderheiten:**
- **Gesamtbeitragssatz**: 12,5% (inkl. KV + PV)
- **Steigerung**: 1% p.a. (ab Renteneintritt)
- **Bemessungsgrundlage**: Monatliche Rente
- **Kein AG-Anteil**
- **Beamte**: Nicht KVdR-berechtigt (nutzen normale freiwillige GKV-Beiträge)

---

## 2. PKV-Berechnung

### 2.1 Prämienkomponenten (Erwerbsphase)

**Basisprämie:**
- Abhängig von Eintrittsalter und Tarifstufe (Basis/Komfort/Premium)
- Tabellenbasiert (siehe `PKV_BASIS_PRAEMIEN`)

**Risikozuschlag:**
- Gesundheitszustand: 0% (sehr gut/gut) bis 30% (chronisch)
- Vorerkrankungen: +20%
- Raucher: +15%

**Altersrückstellung (AR):**
- 10% Zuschlag für Alter 21-60
- Ab 61: Entfällt

**Krankentagegeld (KTG):**
- 40 €/Monat bis Alter 66
- Ab 67: Entfällt

**Beitragsentlastungstarif (BE):**
- Option 1: 127 €/Monat → 500 € Entlastung ab 67
- Option 2: 80 €/Monat → 300 € Entlastung ab 67
- Vor 67: Zahlung wird zur Prämie addiert
- Ab 67: Zahlung stoppt, Entlastung wird abgezogen

**Beitragssteigerung:**
- Bis 66 Jahre: Gemäß Szenario (z.B. 3% p.a.)
- Ab 67 Jahre: Nur noch 1% p.a.

**AG-Zuschuss (Erwerbsphase):**
- 50% der KV-Prämie, max. 471,32 €
- 50% der PV-Prämie, max. 93,71 €

**Rentenzuschuss (ab 67):**
- 8,5% der Bruttorente
- Max. 50% der PKV-Prämie
- Nur für Nicht-Beamte

**Beitragsrückerstattung (BRE):**
- Zyklus: 10 Jahre
- "Voll": 100% der Jahre → ~1 Monatsbeitrag/Jahr
- "Überwiegend": Jahre 0-7 (80%) → BRE
- "Selten": Jahre 0-4 (50%) → BRE

### 2.2 Kindertarife

**Normal:**
- Basis: 90 €/Monat
- Komfort: 140 €/Monat
- Premium: 200 €/Monat

**Beamtenkinder (20% versichert):**
- Basis: 35 €/Monat
- Komfort: 55 €/Monat
- Premium: 75 €/Monat

**Steigerung:**
- Wie Hauptprämie (Szenario-abhängig)

---

## 3. Beispielberechnungen

### Beispiel 1: Angestellter, 30 Jahre, ledig, keine Kinder

**Persönliche Daten:**
- Alter: 30 Jahre
- Bruttogehalt: 5.000 €/Monat (60.000 €/Jahr)
- Beruf: Angestellt
- Bundesland: Bayern
- Familienstand: Ledig
- Kinder: Keine
- Gesundheit: Gut (kein Risikozuschlag)
- Nichtraucher
- PKV-Tarif: Komfort
- BE-Option: Option 1 (127 €/Monat)
- BRE-Erwartung: Überwiegend gesund (80%)

#### Jahr 1 (Alter 30): Erwerbsphase

**GKV-Berechnung:**

1. **KV-Beitrag:**
   - Bemessungsgrundlage: 5.000 € (unter BBG)
   - KV-Satz: 14,6% + 1,7% Zusatzbeitrag = 16,3%
   - AN-Anteil: 5.000 × 8,15% = 407,50 €
   - AG-Anteil: 5.000 × 8,15% = 407,50 €

2. **PV-Beitrag:**
   - PV-Satz: 3,6% + 0,6% (kinderlos) = 4,2%
   - AN-Anteil: 5.000 × 2,4% = 120,00 €
   - AG-Anteil: 5.000 × 1,8% = 90,00 €

3. **Gesamt monatlich:**
   - AN-Anteil: 407,50 + 120,00 = **527,50 €**
   - AG-Anteil: 407,50 + 90,00 = **497,50 €**
   - Gesamt: **1.025,00 €**

4. **Jährlich:**
   - AN-Anteil: 527,50 × 12 = **6.330 €**

**PKV-Berechnung:**

1. **Basisprämie (Komfort, Eintrittsalter 30):**
   - Tabellenwert: 460 €/Monat

2. **Steigerung (Jahr 1):**
   - Keine Steigerung im ersten Jahr
   - 460 €

3. **Risikozuschlag:**
   - Gesundheit gut: 0%
   - Keine Vorerkrankungen: 0%
   - Nichtraucher: 0%
   - **0 €**

4. **Altersrückstellung (21-60):**
   - 10% von (460 + 0) = **46 €**

5. **Krankentagegeld:**
   - **40 €**

6. **BE-Zahlung:**
   - Option 1: **127 €**

7. **Zwischensumme:**
   - 460 + 0 + 46 + 40 + 127 = **673 €**

8. **AG-Zuschuss:**
   - 50% von 673 € = 336,50 €
   - Max. KV: 471,32 € (nicht erreicht)
   - **336,50 €**

9. **BRE (Jahr 0 im Zyklus → 80% → Ja):**
   - ~1 Monatsbeitrag = 673 €/Jahr
   - Monatlich: 673 / 12 = **56,08 €**

10. **Eigenanteil monatlich:**
    - 673 - 336,50 - 56,08 = **280,42 €**

11. **Jährlich:**
    - 280,42 × 12 = **3.365 €**

**Vergleich Jahr 1:**
- GKV Eigenanteil: 6.330 €
- PKV Eigenanteil: 3.365 €
- **Differenz: 2.965 € (PKV günstiger)**

---

#### Jahr 37 (Alter 67): Renteneintritt

**Annahmen:**
- Rente: 2.000 €/Monat
- Gehaltssteigerung: 2,5% p.a. (37 Jahre)
- GKV-Steigerung: 3% p.a. (36 Jahre, ab 67 nur 1%)
- PKV-Steigerung: 3% p.a. (36 Jahre, ab 67 nur 1%)

**GKV-Berechnung (KVdR):**

1. **KVdR-Gesamtsatz:**
   - Basis: 12,5%
   - Jahre seit Rente: 0
   - Steigerung: 1,01^0 = 1,0
   - Satz: 12,5% × 1,0 = **12,5%**

2. **Beitrag:**
   - 2.000 × 12,5% = **250 €/Monat**

3. **Jährlich:**
   - 250 × 12 = **3.000 €**

**PKV-Berechnung:**

1. **Basisprämie mit Steigerung:**
   - Basis: 460 €
   - Bis 66: 36 Jahre × 3% → 460 × 1,03^36 = 1.328 €
   - Ab 67: 1% p.a. (Jahr 0) → 1.328 €

2. **Risikozuschlag:**
   - Weiterhin 0%

3. **Altersrückstellung:**
   - Ab 61 entfallen → **0 €**

4. **Krankentagegeld:**
   - Ab 67 entfällt → **0 €**

5. **BE:**
   - Zahlung stoppt → **0 €**
   - Entlastung beginnt → **-500 €**

6. **Prämie vor Zuschuss:**
   - 1.328 + 0 + 0 + 0 + 0 - 500 = **828 €**

7. **Rentenzuschuss:**
   - 8,5% von 2.000 = 170 €
   - Max. 50% von 828 = 414 € (nicht erreicht)
   - **170 €**

8. **BRE (Jahr 37 → Jahr 7 im Zyklus → 80% → Ja):**
   - ~1 Monatsbeitrag = 828 €/Jahr
   - Monatlich: **69 €**

9. **Eigenanteil monatlich:**
   - 828 - 170 - 69 = **589 €**

10. **Jährlich:**
    - 589 × 12 = **7.068 €**

**Vergleich Jahr 37 (Alter 67):**
- GKV Eigenanteil: 3.000 €
- PKV Eigenanteil: 7.068 €
- **Differenz: -4.068 € (GKV günstiger)**

---

### Beispiel 2: Beamter, 35 Jahre, verheiratet, 1 Kind (3 Jahre)

**Persönliche Daten:**
- Alter: 35 Jahre
- Bruttogehalt: 4.500 €/Monat (54.000 €/Jahr)
- Beruf: Beamter
- Bundesland: Baden-Württemberg
- Familienstand: Verheiratet
- Kinder: 1 (3 Jahre alt)
- Partner: Nicht erwerbstätig
- Gesundheit: Sehr gut
- Nichtraucher
- PKV-Tarif: Komfort
- BE-Option: Keine
- BRE-Erwartung: Voll (100%)

#### Jahr 1 (Alter 35): Erwerbsphase

**GKV-Berechnung:**

1. **Familienversicherung:**
   - Partner: Beitragsfrei (nicht erwerbstätig, Einkommen < 505 €)
   - Kind: Beitragsfrei (unter 25, in Ausbildung)
   - Familienversicherte: 2 Personen

2. **KV-Beitrag:**
   - Bemessungsgrundlage: 4.500 €
   - AN-Anteil: 4.500 × 8,15% = **366,75 €**
   - AG-Anteil: 4.500 × 8,15% = **366,75 €**

3. **PV-Beitrag:**
   - PV-Satz: 3,6% (1 Kind, kein Zuschlag/Rabatt)
   - AN-Anteil: 4.500 × 1,8% = **81,00 €**
   - AG-Anteil: 4.500 × 1,8% = **81,00 €**

4. **Gesamt monatlich:**
   - AN-Anteil: 366,75 + 81,00 = **447,75 €**
   - AG-Anteil: 447,75 €
   - Gesamt: **895,50 €**

5. **Jährlich:**
   - AN-Anteil: 447,75 × 12 = **5.373 €**

**PKV-Berechnung:**

1. **Beihilfe-Satz (Beamter aktiv):**
   - 50% für Beamten
   - 70% für Ehepartner
   - 80% für Kind

2. **Basisprämie Beamter (Komfort, Eintrittsalter 35):**
   - Tabellenwert: 550 €
   - Mit Beihilfe 50%: 550 × 0,5 = **275 €**

3. **Altersrückstellung:**
   - 10% von 275 = **27,50 €**

4. **Krankentagegeld:**
   - Beamte haben keinen KTG-Bedarf → **0 €**

5. **BE:** Keine → **0 €**

6. **Prämie Beamter:**
   - 275 + 27,50 + 0 + 0 = **302,50 €**

7. **Kindertarif (Komfort, Beamtenkind):**
   - 55 €/Monat (20% versichert)

8. **Partnertarif (Komfort, Beihilfe 70%):**
   - Basis: 550 € (angenommen gleiches Alter)
   - Mit Beihilfe 30%: 550 × 0,3 = **165 €**
   - Altersrückstellung: 16,50 €
   - Gesamt: **181,50 €**

9. **Gesamtprämie Familie:**
   - Beamter: 302,50 €
   - Partner: 181,50 €
   - Kind: 55 €
   - **Gesamt: 539 €**

10. **Kein AG-Zuschuss (Beamte bekommen Beihilfe):**
    - **0 €**

11. **BRE (Jahr 0 → 100% → Ja):**
    - Hauptversicherter: ~1 Monatsbeitrag = 302,50 €/Jahr
    - Monatlich: **25,21 €**

12. **Eigenanteil monatlich:**
    - 539 - 0 - 25,21 = **513,79 €**

13. **Jährlich:**
    - 513,79 × 12 = **6.165 €**

**Vergleich Jahr 1:**
- GKV Eigenanteil: 5.373 €
- PKV Eigenanteil: 6.165 €
- **Differenz: -792 € (GKV günstiger)**

**Hinweis:** Die Familienversicherung in der GKV spart hier erheblich, da Partner und Kind beitragsfrei mitversichert sind, während in der PKV jede Person eine eigene Prämie zahlt.

---

#### Jahr 32 (Alter 67): Pension

**Annahmen:**
- Pension: 3.200 €/Monat
- Kind: 34 Jahre alt (eigene Versicherung)
- Partner: Weiterhin mitversichert

**GKV-Berechnung:**

**Beamte sind NICHT KVdR-berechtigt!** Sie zahlen weiterhin normale GKV-Beiträge.

1. **Freiwillige Versicherung (Pensionär):**
   - Bemessungsgrundlage: 3.200 €
   - KV-Satz: 14,6% + 1,7% = 16,3%
   - Mit Steigerung (31 Jahre × 3%): 16,3% × 1,03^31 = 41,1%
   - Beitrag: 3.200 × 41,1% = **1.315 €/Monat**

2. **Jährlich:**
   - 1.315 × 12 = **15.780 €**

**Hinweis:** Dies ist unrealistisch hoch! In der Praxis würden Beamte weiterhin PKV mit Beihilfe nutzen.

**PKV-Berechnung:**

1. **Beihilfe-Satz (Pensionär):**
   - 70% für Pensionär
   - 70% für Ehepartner

2. **Basisprämie mit Steigerung (Pensionär):**
   - Basis: 550 €
   - Bis 66: 31 Jahre × 3% → 550 × 1,03^31 = 1.387 €
   - Ab 67: 1% p.a. (Jahr 0) → 1.387 €
   - Mit Beihilfe 30%: 1.387 × 0,3 = **416 €**

3. **AR, KTG, BE:**
   - Alle entfallen → **0 €**

4. **Partner (gleiches Alter):**
   - Basis mit Steigerung: 1.387 €
   - Mit Beihilfe 30%: **416 €**

5. **Gesamtprämie:**
   - Pensionär: 416 €
   - Partner: 416 €
   - **Gesamt: 832 €**

6. **Kein Rentenzuschuss (Beamte bekommen Beihilfe):**
   - **0 €**

7. **BRE (Jahr 32 → Jahr 2 im Zyklus → 100% → Ja):**
   - ~1 Monatsbeitrag = 416 €/Jahr
   - Monatlich: **34,67 €**

8. **Eigenanteil monatlich:**
   - 832 - 0 - 34,67 = **797,33 €**

9. **Jährlich:**
   - 797,33 × 12 = **9.568 €**

**Vergleich Jahr 32 (Alter 67):**
- GKV Eigenanteil: 15.780 €
- PKV Eigenanteil: 9.568 €
- **Differenz: 6.212 € (PKV günstiger)**

**Fazit:** Für Beamte ist die PKV deutlich günstiger, insbesondere im Ruhestand, da die Beihilfe 70% der Kosten übernimmt.

---

## 4. Wichtige Hinweise

### 4.1 Szenarien

Der Rechner bietet 4 Szenarien mit unterschiedlichen Annahmen:

| Szenario | GKV-Steigerung | PKV-Steigerung | Gehaltsentwicklung |
|----------|----------------|----------------|-------------------|
| Optimistisch | 2,0% | 2,0% | 3,5% |
| Realistisch | 3,0% | 3,0% | 2,5% |
| Konservativ | 3,5% | 3,5% | 1,5% |
| Worst Case | 4,0% | 4,0% | 1,0% |

### 4.2 Vereinfachungen

- Inflation nicht explizit berücksichtigt (in Steigerungsraten enthalten)
- Beitragsbemessungsgrenzen konstant (2025er Werte)
- Gesundheitszustand bleibt konstant
- Familienkonstellationen vereinfacht

### 4.3 Nicht berücksichtigt

- Individuelle Wahltarife in der GKV
- PKV-Tarifwechsel/-optimierungen
- Gesundheitsprüfung bei PKV-Eintritt
- Basistarif der PKV
- Krankengeld-Regelungen

---

## 5. Formeln Übersicht

### GKV Erwerbsphase
```
AN-Beitrag = min(Brutto, BBG) × (7,3% + Zusatzbeitrag/2 + PV-Satz_AN)
AG-Beitrag = min(Brutto, BBG) × (7,3% + Zusatzbeitrag/2 + PV-Satz_AG)
```

### GKV Rentenphase (KVdR)
```
Beitrag = Rente × 12,5% × 1,01^(Jahre_seit_Rente)
```

### PKV Erwerbsphase
```
Prämie = (Basis × 1,03^Jahre) × (1 + Risiko%) × (1 + AR%) + KTG + BE
Eigenanteil = Prämie - AG_Zuschuss - BRE
```

### PKV Rentenphase
```
Prämie = (Basis × 1,03^36 × 1,01^(Jahre_ab_67)) - BE_Entlastung
Eigenanteil = Prämie - Rentenzuschuss - BRE
```

---

*Stand: Februar 2025*
*Alle Angaben ohne Gewähr. Der Rechner dient der Orientierung und ersetzt keine individuelle Beratung.*
