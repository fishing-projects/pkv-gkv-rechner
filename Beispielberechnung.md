# Paar-Beispielberechnung: Alle 4 Konstellationen

> Erstellt: 2026-02-22 | Rechenstand: GKV-Params 2025, PKV-Params 2025

---

## ⚠️ Fehlende Angaben & Annahmen

**Alter wurde nicht angegeben** – folgende Annahmen werden verwendet:
- Person A: **32 Jahre** (Eintrittsalter PKV 2026: 32)
- Person B: **30 Jahre** (Eintrittsalter PKV 2026: 30)

Wenn das tatsächliche Alter abweicht, ändern sich die PKV-Basisprämien (Tabellenwerte) erheblich!

---

## Eingabedaten

| Parameter | Person A | Person B |
|---|---|---|
| Geschlecht | Männlich | Weiblich |
| Alter (Annahme) | 32 | 30 |
| Bundesland | Baden-Württemberg | Baden-Württemberg |
| Bruttojahresgehalt | 110.000 € | 95.000 € |
| Beschäftigung | Angestellt | Angestellt |
| Gehaltssteigerung | 0,5 %/Jahr | 0,5 %/Jahr |
| Renteneintritt | 67 (ca. 2061) | 67 (ca. 2063) |
| Erwartete Rente (brutto) | 3.000 €/Monat | 2.000 €/Monat |
| Heirat | 2026 | 2026 |
| Kinder | 2030 (3 Mon. Elternzeit) | 2030 (12 Mon.) |
| | 2033 (3 Mon. Elternzeit) | 2033 (12 Mon.) |
| Teilzeit | – | 2032–2045, 25.000 €/Jahr |
| Gesundheit | Sehr gut | Sehr gut |
| Vorerkrankungen / Raucher | Nein / Nein | Nein / Nein |
| BRE-Erwartung | 80 % | 80 % |
| PKV-Tarif | Komfort + BE Option 1 | Komfort + BE Option 1 |

---

## Grundlagen der Berechnung

### GKV-Beitrag (Angestellte)

```
KV-Satz gesamt = 14,6% (allgemein) + 2,5% (Zusatzbeitrag Ø) = 17,1%
AN-Anteil KV = Bemessungsgrundlage × 8,55%
AG-Anteil KV = Bemessungsgrundlage × 8,55%

PV-Satz (kinderlos, ab 23) = 3,6% + 0,6% (Zuschlag) = 4,2%
PV-Satz (1 Kind)  = 3,6%
PV-Satz (2 Kinder) = 3,6% – 0,25% (Rabatt 2. Kind) = 3,35%

AN-Anteil PV = Bemessungsgrundlage × (PV-Satz – 1,8%)
AG-Anteil PV = Bemessungsgrundlage × 1,8%

BBG = 5.512,50 €/Monat → Deckel für Beitragspflicht
```

### PKV-Beitrag (Angestellte)

```
Basis-Prämie = Tabellenwert (Eintrittsalter × Tarif)
+ Jährliche Steigerung: × (1 + 3,2%)^Jahre
+ Risikozuschlag: 0% (sehr gut, keine Vorerkrankungen, kein Raucher)
+ Altersrückstellung: +10% (Alter 21–60)
+ KTG: 40 €/Monat (bis Alter 66)
+ BE-Zahlung: 127 €/Monat (bis Alter 66)
= Gesamt-PKV-Prämie

AG-Zuschuss = min(Prämie / 2 ; 471,32 € + 93,71 €)
            = min(Prämie / 2 ; 565,03 €)

PKV-Beitrag AN = Prämie – AG-Zuschuss
```

### BRE (Beitragsrückerstattung)

```
BRE-Zyklus: 10 Jahre
BRE-Erwartung 80% → 8 von 10 Jahren erhalten ~1 Monatsgehalt zurück
Effektive Ersparnis: Jahresprämie × 1/12 × 80% = Monatsgehalt × 0,8 / 12
```

---

## Startjahr 2026: Berechnung je Person

### Person A – GKV (Ausgangslage)

```
Monatsgehalt: 110.000 / 12 = 9.166,67 € → über BBG (5.512,50 €)
Bemessungsgrundlage = BBG = 5.512,50 €

KV AN:  5.512,50 × 8,55%   = 471,32 €
PV AN:  5.512,50 × 2,40%   = 132,30 €  (kinderlos: PV 4,2% – AG 1,8%)
GKV AN gesamt:              = 603,62 €/Monat
```

### Person A – PKV (Komfort, Eintrittsalter 32)

```
Basis-Prämie (Tabelle, Alter 32, Komfort): 490 €
Steigerung (Eintrittsjahr = 0):            × 1,000 = 490,00 €
Risikozuschlag (sehr gut):                          +   0,00 €
Altersrückstellung (10%, Alter 32):                 +  49,00 €
Brutto KV:                                          = 539,00 €
KTG (bis 66):                                       +  40,00 €
BE-Zahlung Option 1:                                + 127,00 €
PKV-Prämie gesamt:                                  = 706,00 €

AG-Zuschuss: min(706 / 2 ; 565,03) = min(353,00 ; 565,03) = 353,00 €
PKV AN netto:                        706 – 353 = 353,00 €/Monat
```

### Person B – GKV (Ausgangslage)

```
Monatsgehalt: 95.000 / 12 = 7.916,67 € → über BBG
Bemessungsgrundlage = BBG = 5.512,50 €

Identisch zu Person A (kinderlos, BW):
GKV AN = 603,62 €/Monat
```

### Person B – PKV (Komfort, Eintrittsalter 30)

```
Basis-Prämie (Tabelle, Alter 30, Komfort): 460 €
Steigerung:                                × 1,000 = 460,00 €
Risikozuschlag:                                    +   0,00 €
Altersrückstellung (10%):                          +  46,00 €
KTG:                                               +  40,00 €
BE-Zahlung:                                        + 127,00 €
PKV-Prämie gesamt:                                 = 673,00 €

AG-Zuschuss: min(673 / 2 ; 565,03) = min(336,50 ; 565,03) = 336,50 €
PKV AN netto:                        673 – 336,50 = 336,50 €/Monat
```

---

## 4 Konstellationen – Startjahr 2026

| Konstellation | Person A (AN) | Person B (AN) | **Gesamt AN** |
|---|---|---|---|
| **beide_gkv** | 603,62 € | 603,62 € | **1.207,24 €** |
| **a_pkv_b_gkv** | 353,00 € | 603,62 € | **956,62 €** |
| **a_gkv_b_pkv** | 603,62 € | 336,50 € | **940,12 €** |
| **beide_pkv** | 353,00 € | 336,50 € | **689,50 €** |

> Hinweis: Der AG-Anteil (ca. 570 €/Person) ist in keiner Zeile enthalten – er ist für den Vergleich gleichwertig, da der AG in allen Konstellationen zahlt.

---

## Wichtige Meilensteine & Auswirkungen

### 2030: Kind 1 geboren – Elternzeit

**GKV-Perspektive:**

Während der Elternzeit (kein Arbeitsverhältnis):
- GKV-Mitgliedschaft bleibt beitragsfrei, solange kein eigenes Einkommen > 535 €/Monat (außer Elterngeld bis 300 €)
- Elterngeld bis 1.800 €/Monat (Basiselterngeld Deckel) → KV-Pflichtbeitrag aus Elterngeld entfällt bei PKV

**PKV-Perspektive:**
- Prämie läuft weiter (kein Beitragsfreistellung per default)
- **AG-Zuschuss entfällt während Elternzeit** (kein aktives Arbeitsverhältnis)
- Person A (3 Monate): ca. 706 €/Monat selbst zahlen × 3 = 2.118 €
- Person B (12 Monate): PKV-Prämie selbst zahlen, kein AG-Zuschuss

⚠️ **Potenzieller Fehler in der Engine:** Die Engine prüft möglicherweise nicht korrekt, ob der AG-Zuschuss während Elternzeit entfällt. Elternzeitphasen und AG-Zuschuss-Logik sollten manuell geprüft werden.

**PV-Änderung ab Geburt Kind 1 (2030):**
```
PV-Satz ändert sich: 4,2% (kinderlos) → 3,6% (1 Kind, kein Zuschlag, kein Rabatt)
Ersparnis AN: (4,2% – 3,6%) / 2 × BBG = 0,3% × 5.512,50 = 16,54 €/Monat
```

### 2033: Kind 2 geboren

```
PV-Satz: 3,6% – 0,25% (Rabatt 2. Kind) = 3,35%
PV AN: BBG × (3,35% – 1,8%) = 5.512,50 × 1,55% = 85,44 €/Monat
KV AN: 471,32 €
GKV AN gesamt: 556,76 €/Monat (statt 603,62 € kinderlos)
```

### 2032–2045: Person B in Teilzeit (25.000 €/Jahr)

```
Monatsgehalt Teilzeit: 25.000 / 12 = 2.083,33 € → unter BBG

GKV Person B in Teilzeit (2033, 2 Kinder):
KV AN:  2.083,33 × 8,55%  = 178,12 €
PV AN:  2.083,33 × 1,55%  =  32,29 €
GKV AN: 210,41 €/Monat
```

```
PKV Person B in Teilzeit (2032, Alter 36, 6 Jahre Steigerung):
Basisprämie 460 × 1,032^6 = 460 × 1,2082 = 555,77 €
AR (10%):                   + 55,58 €
KTG:                        + 40,00 €
BE-Zahlung:                 + 127,00 €
Prämie gesamt:              = 778,35 €

AG-Zuschuss: min(778,35 / 2 ; 565,03) = min(389,18 ; 565,03) = 389,18 €
PKV AN netto: 778,35 – 389,18 = 389,17 €/Monat
```

**Vergleich Teilzeit GKV vs. PKV für Person B (2032):**
- GKV: ~210 € / Monat (AN)
- PKV: ~389 € / Monat (AN)
- **GKV in Teilzeit ca. 179 €/Monat günstiger**

→ Der Einkommensvorteil der PKV (hoher AG-Zuschuss bei hohem Gehalt) schrumpft in der Teilzeit erheblich.

### Altersrückstellung entfällt ab Alter 60

Person A ab ca. 2054 (Alter 60):
- AR (+10%) entfällt → Prämie sinkt um ~10%
- Gleichzeitig hohe Basisprämie durch 28 Jahre Steigerung (3,2%)

### Rente: Person A ab 2061 (Alter 67)

**GKV – KVdR (Krankenversicherung der Rentner):**
```
KVdR-Satz: 12,5% auf die Rente (ohne BBG-Deckel für normale Renten)
GKV-Beitrag: 3.000 × 12,5% = 375 €/Monat (AN, kein AG-Anteil im Rentenalter)
```

**PKV in der Rente (Alter 67, 35 Jahre Steigerung):**
```
Basis-Steigerung bis 67 (35 Jahre): 490 × 1,032^35 = 490 × 2,985 = 1.462,65 €
AR: entfällt (Alter > 60)
KTG: entfällt (Alter > 66)
BE-Zahlung: entfällt → dafür BE-Entlastung: –500 €/Monat
PKV-Prämie Rente: 1.462,65 – 500 = 962,65 €/Monat

Kein AG-Zuschuss im Rentenalter (Rentner)
PKV AN netto Rente: 962,65 €/Monat
```

**Vergleich GKV vs. PKV in der Rente:**
| | GKV | PKV |
|---|---|---|
| Person A (Rente 3.000 €) | 375 €/Monat | 962,65 €/Monat |
| **Differenz** | | **+587 €/Monat teurer** |

→ PKV im Alter deutlich teurer als GKV, aber BE-Entlastung (500 €) reduziert den Gap erheblich. Ohne BE wäre es +1.087 € teurer.

**BRE im Rentenalter (80% Erwartung):**
```
BRE = 962,65 × (1/12) × 12 × 0,80 / 12 ≈ 64,18 €/Monat (effektiv)
```

---

## 4 Konstellationen – Vergleich über Lebensphasen

### Lebensphase 1: Beide berufstätig, kinderlos (2026–2029)

| Konstellation | AN/Monat |
|---|---|
| beide_gkv | 1.207,24 € |
| a_pkv_b_gkv | 956,62 € |
| a_gkv_b_pkv | 940,12 € |
| beide_pkv | 689,50 € |

→ PKV jeweils günstiger durch hohe Gehälter über BBG (max. GKV-Beitrag) + AG-Zuschuss.

### Lebensphase 2: Kinder + Teilzeit Person B (2030–2045)

- GKV-Beiträge sinken durch Kinder-PV-Rabatte
- PKV-Prämien steigen durch jährliche Steigerung
- Person B Teilzeit → GKV für B deutlich günstiger als PKV
- **a_pkv_b_gkv wird im Vergleich attraktiver**, weil B in GKV günstig bleibt und A in PKV vom AG-Zuschuss profitiert

### Lebensphase 3: Rente (ab 2061/2063)

- GKV: günstig (KVdR 12,5% auf Rente)
- PKV: teuer (hohe Prämie nach 35 Jahren Steigerung), aber BE-Entlastung hilft
- **Im Rentenalter ist GKV typischerweise günstiger**

---

## Zusammenfassung: Welche Konstellation ist wann optimal?

| Lebensphase | Günstigste Konstellation | Grund |
|---|---|---|
| 2026–2029 (beide Vollzeit) | beide_pkv | Hohe Gehälter, AG-Zuschuss, unter BBG gedeckelt |
| 2030–2031 (Elternzeit B) | a_pkv_b_gkv | B günstig in GKV, A profitiert von PKV |
| 2032–2045 (Teilzeit B) | a_pkv_b_gkv | B in GKV deutlich günstiger durch geringes Gehalt |
| Ab 2046 (Vollzeit B wieder) | beide_pkv | Wieder beide Vollzeit mit hohem Gehalt |
| Rente | beide_gkv | KVdR günstiger als gestiegene PKV-Prämie |

---

## ⚠️ Potenzielle Fehlerquellen in der Berechnung

1. **Alter nicht angegeben** – Basisprämie in PKV hängt stark vom Eintrittsalter ab. Jedes Jahr mehr Eintrittsalter erhöht die Prämie erheblich.

2. **Elternzeit & AG-Zuschuss** – Während Elternzeit zahlt der AG keinen PKV-Zuschuss. Falls die Engine das nicht berücksichtigt, wird der AN-Anteil in Elternzeiten zu niedrig ausgewiesen.

3. **BRE ist zyklisch (10-Jahres-Modell)** – Die Engine gibt BRE in festen Zyklen. In der Realität ist BRE volatil und hängt vom individuellen Krankheitsverhalten ab. 80% Erwartung ist optimistisch bei geplanten Geburten (2030, 2033).

4. **PKV-Steigerung 3,2% p.a.** – Historisch lag die Steigerung eher bei 4–5% p.a. Bei 4% wäre die Renten-Prämie noch ~30% höher. Hier besteht erhebliche Unsicherheit.

5. **KVdR-Satz 12,5%** – Dieser kann sich bis zur Rente in ~35 Jahren stark ändern. Er steigt in der Engine um 1%/Jahr nach Renteneintritt.

6. **Familienversicherung** – Verheiratete Paare: Bei beide_gkv könnte ein Partner den anderen im Krankheitsfall familienversichern (Einkommensstopp). Die Engine rechnet dies ggf. nicht korrekt durch.

7. **Elterngeld-Beiträge** – Das Elterngeld ist KV-beitragspflichtig. Die genaue Berechnung hängt vom tatsächlichen Elterngeld ab und wird vereinfacht dargestellt.

8. **Teilzeit-Beginn 2032 vs. Kind 2033** – Person B startet Teilzeit 2032, bekommt aber erst 2033 ein 2. Kind. Im Jahr 2032 gilt noch PV-Satz für 1 Kind (3,6%), erst ab 2033 der Rabatt (3,35%).

9. **Risikobereitschaft (=5, Konstante)** – Beeinflusst die Scoring-Empfehlung, nicht den Beitrag. Kann die empfohlene Konstellation beeinflussen, wenn der Nutzer anders denkt.

10. **Keine Pflegekosten im Alter modelliert** – PKV bietet oft bessere Pflegeleistungen, aber die Pflegeversicherung (privat) ist in der Prämie enthalten. Tatsächliche Pflegekosten im Alter sind in keiner Konstellation modelliert.
