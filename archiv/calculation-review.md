 # Überprüfung der Berechnungslogik: GKV vs. PKV

Nach einer detaillierten Code-Analyse der GKV- und PKV-Berechnungslogik (in `src/engine/`) und Abgleich mit den Referenzdokumenten (`pkv-gkv-struktur-plus.md` und `Beispieltarife.pdf`) wurden tiefgreifende Abweichungen und einige schwere logische Fehler im aktuellen System festgestellt. 

Die Ergebnisse und Handlungsempfehlungen sind nachfolgend im Detail dokumentiert.

## 1. Kritischer Fehler in der PKV-Beitragsberechnung (PPV fehlt)

**Problem:** 
In `src/engine/pkv/premium.ts` wird die "Private Pflegepflichtversicherung" (PPV) für die Standardtarife **nicht** berechnet und nicht in den `gesamtPraemie`-Betrag aufgenommen. Noch gravierender: In `src/engine/comparison/index.ts` wird bei der Berechnung des Arbeitgeberzuschusses (`calculateEmployerSubsidy`) als Parameter für die tatsächliche PV-Prämie fest der Maximalwert `PKV_PARAMS.PV_PRIVAT_MAX` (198,46 €) übergeben.
Der AG-Zuschuss für diese (nicht berechnete) Pflegeversicherung wird dem Nutzer jedoch als "Ersparnis" (`subsidy.gesamt`) beim Eigenanteil abgezogen (`eigenanteil = ... - subsidy.gesamt`). 

**Fazit / Auswirkung:**
Die PKV wird für den Nutzer künstlich deutlich zu günstig gerechnet. Die echten Kosten der Pflegepflichtversicherung (~60 – 75 € laut `Beispieltarife.pdf`) fehlen im Beitrag, während der Arbeitgeberzuschuss für die PV (ca. 46 – 52 € im System) voll abgezogen wird. 

**Korrektur-Empfehlung:**
1. In `src/config/pkv-params.ts` einen Durchschnitts- oder altersabhängigen Wert für die PPV hinterlegen (Orientierungswert laut `Beispieltarife.pdf`: ca. **64,50 €**).
2. In `calculatePKVMonthlyPremium` diesen `ppv`-Wert zur `gesamtPraemie` addieren (sowie im Return-Objekt zurückgeben).
3. In `index.ts` beim Aufruf von `calculateEmployerSubsidy` den tatsächlichen `ppv`-Wert anstelle des hardcodierten Maximums `PV_PRIVAT_MAX` übergeben.


## 2. Abweichung der Rechengrößen (2025 vs. 2026)

**Problem:**
Das Dokument `pkv-gkv-struktur-plus.md` ist bereits auf dem Stand **2026** (Beitragsbemessungsgrenze: 69.750 p.a. / 5.812,50 mtl.), während die Konfigurationsdatei `src/config/gkv-params.ts` noch den Stand **2025** (BBG: 66.150 p.a. / 5.512,50 mtl.) implementiert.

**Fazit / Auswirkung:**
Gehaltsbestandteile in der Projektion werden früher durch die BBG gekappt, weswegen auch hier die maximalen GKV-Beiträge im Vergleich zum Referenzdokument leicht abweichen. Der max. AG-Zuschuss liegt 2025 noch bei ca. 565 € (KV + PV), während er 2026 auf 613,20 € steigt.

**Korrektur-Empfehlung:**
Die Parameter in `gkv-params.ts` und `pkv-params.ts` (Höchstbeträge AG-Zuschuss) müssen an den für den Rechner als final definierten Stand (z. B. 2026) angepasst werden, um korrekte Steigerungskurven darzustellen.


## 3. Gesetzlicher 10-%-Zuschlag

**Abgleich mit der Logik:**
Laut `pkv-gkv-struktur-plus.md` wird der 10-%-Zuschlag *nur* auf den Krankheitskostentarif erhoben, nicht aber auf das Krankentagegeld (KTG) oder die Pflegepflichtversicherung (PPV).

**Status Quo im Code:**
In `pkv/premium.ts` wird dies **bereits korrekt** gehandhabt:
```typescript
altersrueckstellung = (mitSteigerung + risikozuschlag) * PKV_PARAMS.AR_ZUSCHLAG;
```
Das KTG wird erst im Anschluss zur Zwischensumme addiert (die PPV fehlt aktuell komplett, was in diesem speziellen Ausführungsschritt aber dem versehentlichen Einschließen in den 10%-Zuschlag vorbeugt). Sobald Punkt 1 (PPV) gefixt wird, muss darauf geachtet werden, dass die PPV ebenfalls *nicht* in den 10%-Zuschlag gerechnet wird.


## 4. Arbeitgeberzuschuss-Berechnung 

**Abgleich mit der Logik:**
Laut Dokument und Sozialgesetzbuch umfasst der AG-Zuschuss die beitragsfähigen Aufwendungen. Dazu gehört auch das Krankentagegeld, sofern es den Lohnausfall bei Arbeitsunfähigkeit des Arbeitnehmers absichert.

**Status Quo im Code:**
In `employer-subsidy.ts` (in Verbindung mit `index.ts`) ist dies **korrekt** abgebildet. Der Arbeitgeberzuschuss bezieht sich auf `actualPremiumKV`, welche das KTG enthält (Kappung erfolgt ohnehin bei 50 % respektive dem GKV-Maximalwert). Die Berechnung in `Beispieltarife.pdf` validiert diesen Ansatz (z.B. ARAG MB600: Beitrag gesamt inkl. KTG = 661,87 €, AG-Zuschuss 330,94 € = exakt 50%). 


## 5. Beitragsverläufe im Alter & GKV-Rentenphase (KVdR vs. Freiwillig)

**Abgleich mit der Logik (pkv-gkv-struktur-plus.md):**
- Das KTG entfällt bei Renteneintritt.
- Der gesetzliche Zuschlag (10 %) entfällt ab Alter 61.
- In der Krankenversicherung der Rentner (KVdR) erfolgt eine Beteiligung der RV und nur Rente/Versorgungsbezüge werden verbeitragt. 
- **Wichtiges, fehlendes Detail:** Es wird strikt zwischen "Pflichtversichert" (KVdR) und "Freiwillig gesetzlich versichert" in der Rente unterschieden. Freiwillig GKV-Versicherte im Alter müssen auf **alle** Einkünfte Beiträge zahlen (inkl. Mieteinnahmen, Kapitalerträge).

**Status Quo im Code:**
- **Positiv**:
  - `currentAge <= KTG_BIS_ALTER` (Alter 66) steuert den KTG-Wegfall korrekt.
  - Der Altersrückstellungszuschlag fällt ab `AR_BIS_ALTER` (Alter 60) korrekt weg.
  - KVdR wird mit `kvdRGesamtSatz = 0.125 * Math.pow(1.01, jahreSeitRente)` pragmatisch projiziert und die Subvention des PKV-Zuschusses im Alter wird berechnet (`monatlicheRente * 0.085`).
- **Kritische Lücken:**
  1. Der Rechner geht derzeit pauschal davon aus, dass jeder GKV-Versicherte im Alter in die günstige **KVdR** kommt (`phase.type === 'retirement'` löst stur `calculateKVdR` aus). Dies ist falsch für viele potenziell freiwillig Versicherte.
  2. Im Datenmodell (`FinanceData` o.ä.) gibt es **keine Felder für Mieteinnahmen oder Kapitalerträge**. Für die Zielgruppe der PKV-Interessenten sind hohe sonstige Einkünfte im Alter aber oft der entscheidende "GKV-Killer", da ein freiwillig GKV-Versicherter auf diese Einkünfte ggf. den Höchstbeitrag zahlt, während sie in der PKV kostenlos bleiben. 

**Korrektur-Empfehlung:**
- Ein Feld `immoKapitalEinkuenfteRente` (o.ä.) in den Wizard (zu `FinanceData` oder `CareerData`) aufnehmen.
- In den persönlichen Daten (oder implizit über den Erwerbsverlauf) abfragen, ob die **9/10-Regel** für die KVdR voraussichtlich erfüllt wird, oder den Nutzer manuell fragen (Freiwillig GKV vs. KVdR).
- In `contribution.ts` für die Rentenphase diese Unterscheidung treffen: Ist der Nutzer freiwillig GKV-versichert, werden Rente + Mieteinnahmen + Kapitalerträge als Bemessungsgrundlage herangezogen (bis zur BBG).

### Fazit & Nächste Schritte
Die engine-Architektur ist strukturell fantastisch und deckt die komplexen Anforderungen der Lebensphasen sehr gut ab. Zur Schaffung finaler Konsistenz müssen jedoch folgende Tasks vom Typ `EXECUTION` durchgeführt werden:
- [ ] Integration einer realistischen Pflegepflichtversicherung (`PPV`) der PKV in die Kostenaufstellung. 
- [ ] In der Berechnung des AG-Zuschusses (PV-Anteil) muss das tatsächlich aufzuwendende PV-Premium anstelle des gesetzlichen Maximums weitergegeben werden.
- [ ] Update der GKV- und PKV-Konfigurationsvariablen von 2025 auf 2026.
- [ ] Erweiterung des Datenmodells (`types/personal.ts`), der Wizard-Komponenten und des Stores um Felder für **zusätzliche Alterseinkünfte** (Mieteinnahmen, Kapitalerträge) und evtl. den KVdR-Status.
- [ ] Anpassung von `contribution.ts` und `index.ts` (Berechnung), um bei freiwillig GKV-Versicherten im Alter diese zusätzlichen Einkünfte neben der Rente in die Beitragsbemessungsgrundlage miteinzubeziehen.
