# Technisches Audit: PKV-GKV-Rechner Calculation Engine

## 1.1 Impact-Analyse der Calculation Engine

### Parameter: `arztbesucheProJahr` (Gesundheit)

**Analyse:** Das Feld wird im Store unter `HealthData.arztbesucheProJahr` gespeichert und in `AllFormData.health` übergeben.

**Befund:** In `src/engine/comparison/scoring.ts` wird `arztbesucheProJahr` **nicht** direkt für die Score-Berechnung verwendet. Es ist in den Health-Daten vorhanden, beeinflusst aber weder GKV- noch PKV-Beitragshöhe in der aktuellen Engine-Implementation.

**Empfehlung:** Das Feld sollte entweder (a) in die Beitragsberechnung einbezogen werden (z. B. Risikoaufschlag PKV bei > 20 Arztbesuchen/Jahr) oder (b) entfernt werden. Aktuell: dekorativer Parameter ohne Rechenwirkung.

---

### Parameter: `immobilienfinanzierung` (Finanzen, Step 10)

**Analyse:** Das Feld wird in `FinanceData.immobilienfinanzierung` gespeichert.

**Befund:** In `src/engine/comparison/scoring.ts` wird `immobilienfinanzierung` **nicht** für die Score-Berechnung verwendet. Die Komponente beschreibt es als "wird bei der Bewertung der finanziellen Belastungsfähigkeit berücksichtigt", aber es gibt keine implementierte Logik dafür.

**Empfehlung:** Entweder einen Score-Malus für hohe finanzielle Verpflichtungen implementieren (z. B. -10 Punkte auf PKV wenn `immobilienfinanzierung === true` und `risikobereitschaft < 5`) oder das Feld entfernen.

---

### Parameter: `risikobereitschaft` (Finanzielle Risikobereitschaft, Step 10)

**Analyse:** Das Feld wird in `FinanceData.risikobereitschaft` gespeichert (Skala 1–10).

**Befund:** In `src/engine/comparison/scoring.ts`, Funktion `scoreRisk()`:
```typescript
const risikoWert = formData.finance.risikobereitschaft;
if (risikoWert >= 7) {
  score += 10; // Risikofreudig → PKV eher akzeptabel
} else if (risikoWert <= 3) {
  score -= 15; // Risikoavers → GKV sicherer
}
```

**Befund:** Das Feld **hat einen direkten Einfluss** auf den Empfehlungs-Score. Risikobereitschaft ≥ 7 wirkt zugunsten PKV (+10 Punkte), ≤ 3 zugunsten GKV (-15 Punkte). Diskontierungsrate oder Beitragshöhe werden **nicht** direkt beeinflusst — nur der Empfehlungs-Score.

---

## 1.2 Redundanz-Konsolidierung: Selbstbeteiligung (SB)

**Ausgangslage:**
- `selbstbeteiligung` → `FormDataState` (Step 7 Finanzen, Person A)
- `partnerSelbstbeteiligung` → `FormDataState` (PartnerHealthStep, Person B)

**Entscheidung:** Konsolidierung auf **eine Master-Variable** (`selbstbeteiligung`) im neuen Step 9 (PKV-Tarifwahl/Step6Preferences).

**Umsetzung:**
1. `selbstbeteiligung` bleibt Master-Variable im Store
2. UI-Feld wandert von Step7 zu Step6 (Preferences/PKV-Tarifwahl)
3. Step7 verliert das SB-Feld
4. PartnerHealthStep verliert das `partnerSelbstbeteiligung`-UI-Feld
5. `getPartnerFormDataForCalculation()` verwendet `s.selbstbeteiligung` als gemeinsamen Wert
6. `partnerSelbstbeteiligung` bleibt im Store (Backward Compat) aber ohne UI

---

## 1.3 Steuerlogik-Check: `steuerklasse`

**Analyse:** Das Feld wird in `FinanceData.steuerklasse` gespeichert.

**Befund:** In `src/engine/comparison/scoring.ts` wird `steuerklasse` **nicht** für die Score-Berechnung verwendet. Es beeinflusst weder Beitragshöhe, Nettolohn noch Diskontierungsrate in der aktuellen Implementation.

**Empfehlung:** Steuerklasse beeinflusst den Arbeitnehmer-Anteil an Versicherungsbeiträgen indirekt über den Grenzsteuersatz. Eine Implementierung könnte die steuerliche Abzugsfähigkeit von Vorsorgeaufwänden je Steuerklasse berücksichtigen. Aktuell: kein Einfluss auf Berechnung. Feld bleibt bis zur Engine-Implementierung in Step 10 (Finanzen).

---

## Zusammenfassung

| Parameter | Recheneinfluss | Maßnahme |
|---|---|---|
| `arztbesucheProJahr` | Nein | Feld behalten, Engine-Integration als Follow-up |
| `immobilienfinanzierung` | Nein | Feld behalten, Engine-Integration als Follow-up |
| `risikobereitschaft` | Ja (Score ±10–15) | Unverändert belassen |
| `steuerklasse` | Nein | Feld behalten, Engine-Integration als Follow-up |
| `selbstbeteiligung` | Ja (PKV-Eigenanteil) | Konsolidierung auf Master-Variable in Step6 |
