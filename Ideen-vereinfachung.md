# 10 Ideen zur Vereinfachung des PKV/GKV-Wizards

Obwohl die Berechnungslogik (Engine) im Hintergrund extrem detailliert und präzise arbeitet (z.B. monatliche Projektionen, AG-Zuschuss-Kappung, KVdR), wird der Endnutzer von zu vielen Variablen oft erschlagen. 

Das Ziel ist ein **„Smart Default“-Prinzip**: Der Rechner berechnet weiterhin hochkomplex, aber wir nehmen dem Nutzer die Beantwortung schwieriger Detailfragen ab, indem wir statistisch wahrscheinliche Werte vorausfüllen oder abstrakte Fragen in greifbare Lebensentscheidungen übersetzen.

Hier sind 10 konkrete Lösungsansätze:

## 1. Persona-basierte Voreinstellungen ("Pakete" statt Einzelfragen)
**Problem:** Der Nutzer muss im Bereich „Präferenzen“ einzeln ankreuzen: Chefarzt (Ja/Nein), Einzelzimmer (Ja/Nein), Heilpraktiker (Ja/Nein), Zahnersatzniveau.
**Lösung:** Wir bieten 3 simple Leistungspakete an:
- **"Preisbewusst"** (Gute Grundversorgung, ähnlich GKV, aber schneller Termine).
- **"Ausgewogen"** (Der Standard: 2-Bett-Zimmer, guter Zahnersatz).
- **"Premium"** (Chefarzt, 1-Bett, Heilpraktiker, das volle Programm).
*Im Hintergrund werden die exakten Boolean-Werte für die Engine daraus abgeleitet. Ein "Experten-Modus" lässt sich optional aufklappen.*

## 2. Abstraktion der Rentenhöhe (Slider statt Euro-Betrag)
**Problem:** Niemand (vor allem nicht mit 30 Jahren) weiß, wie hoch seine "Bruttorente in Euro" später sein wird. Die Abfrage führt zu Abbrüchen oder falschen Eingaben.
**Lösung:** Wir berechnen die Rente im Hintergrund über das aktuelle Rentenniveau (ca. 48 % des letzten Bruttogehalts). Anstatt nach Euro zu fragen, nutzen wir einen Slider: „Wie schätzt du deinen Lebensstandard im Alter ein?“ (Bescheiden / Normal / Gehoben). Anhand des aktuellen Gehalts, der Inflation und dieses Sliders füllt die Engine den Betrag automatisch.

## 3. Komprimierung des Elternzeit-Planers (Statistische Defaults)
**Problem:** Es ist Wahnsinn, von einem 28-jährigen Paar zu verlangen, das "Jahr des Kindes", "Monate Elternzeit Partner 1" und "Teilzeit in % danach" exakt vorherzusagen. 
**Lösung:** Wir fragen nur grob: "Wie viele Kinder sind insgesamt geplant?" (0, 1, 2, 3+). Die Engine nimmt im Hintergrund statistische Durchschnitte an (z. B. Geburt in 3 Jahren, 1 Jahr Elternzeit, danach 2 Jahre 70% Teilzeit). Nur wenn der Nutzer explizit auf "Eigene Planung verfeinern" klickt, öffnet sich der detailierte Planer.

## 4. Gehaltsentwicklung automatisieren
**Problem:** Die Frage nach "Erwartete Gehaltssteigerung p.a. in %" überfordert uninformierte Nutzer.
**Lösung:** Wir setzen 2,0 % bis 2,5 % als fixen Inflations-/Gehaltsausgleich-Default im System. Im Wizard erscheint nur eine einfache Radio-Auswahl:
- "Normale Karriere (wie Inflation)" -> *Default*
- "Steilere Karriere (regelmäßige Beförderungen)" -> *Default + 1,5%* 
- "Ich habe schon fast mein Maximum erreicht" -> *Stagnation ab Alter X*

## 5. Gesundheitsprüfung als "Fast-Pass"
**Problem:** Detaillierte Fragen nach Kategorien von Vorerkrankungen verunsichern, da viele nicht wissen, was z.B. unter "chronisch" oder "behandlungspflichtig" fällt.
**Lösung:** Nur ein einziger Button: *„Warst du in den letzten 3 Jahren wegen etwas anderem als einer Erkältung beim Arzt oder nimmst du regelmäßig Medikamente?“*
- "Nein" -> Schneller Durchmarsch, Standard-Gesundheit wird angenommen.
- "Ja" -> Erst jetzt klappen die 2-3 Detailfragen zu Vorerkrankungen auf.

## 6. Radikales, dynamisches Ausblenden (Conditional Logic)
**Problem:** Unnötige Klicks machen den Flow zäh.
**Lösung:** Stricktere Wenn-Dann-Regeln im UI.
- Wer "Single" ankreuzt und "Kinderwunsch: Nein", bei dem wird der komplette "Familie/Heirat"-Block kompromisslos übersprungen. 
- Wer "Selbstständig" ist, wird nicht nach "Erwarteter Arbeitgeberzuschuss" oder "Sabbatical" (was eher für Angestellte typisch ist) gefragt, da Sabbaticals für Selbstständige einfach nur "Zero-Inflow" Monate sind.

## 7. Verschieben der Beitragsrückerstattung (BRE) ins Dashboard
**Problem:** Die Frage "Wie oft gehen Sie zum Arzt (BRE-Erwartung)?" stört den Flow der harten Fakten.
**Lösung:** Wir berechnen die Tarife im Wizard immer **ohne BRE**. Das ist ehrlich und zeigt den "Worst Case". Im interaktiven Ergebnis-Dashboard bauen wir dann einen Slider ein: *"Was passiert, wenn du gesund bleibst?"* – Zieht der Nutzer den Slider hoch, sinkt die Kurve der PKV-Kosten live im Chart. Das verschiebt die Komplexität aus der Eingabe in die spielerische Ergebnis-Analyse.

## 8. Abstraktion der Selbstbeteiligung (Risiko-Typ)
**Problem:** Nutzer müssen zwischen 0 €, 300 €, 600 € oder 1000 € Selbstbeteiligung (SB) wählen, ohne direkt die Auswirkung auf die Prämie zu kennen.
**Lösung:** Übersetzung in greifbare Lebensentscheidungen.
Frage: *„Bist du bereit, bei jedem Arztbesuch einen kleinen Teil selbst zu zahlen, um monatlich stark Beiträge zu sparen?“*
- „Ja, lieber günstige Beiträge“ -> 600 € SB
- „Ein Mittelweg“ -> 300 € SB
- „Nein, ich will ein Rundum-Sorglos-Paket“ -> 0 € SB

## 9. Quick-Start vs. Deep-Dive Modus
**Problem:** Manche Nutzer wollen nur in 2 Minuten wissen, ab wann sich die PKV lohnt. Andere wollen ihre exakte Finanzplanung auf den Cent simulieren.
**Lösung:** Am Anfang des Wizards die Auswahl:
1. **"Schneller Check (2 Minuten)"**: Es werden nur Alter, Einkommen, Status und geplante Kinderanzahl abgefragt. Alles andere (Karrieresprünge, Rente, Teilzeit) wird vom System über repräsentative Durchschnitts-Personas befüllt.
2. **"Detail-Planung (10 Minuten)"**: Der volle Wizard mit Sabbaticals, Immobilienneinkünften und Exakt-Rente.

## 10. Visuelle Meilensteine statt Formularfelder
**Problem:** Es ist anstrengend, Lebensereignisse in Jahre einzutippen (z.B. "SabbaticalJahr = 2030").
**Lösung (Design/UX):** Eine interaktive "Lebenslinie" anzeigen (z.B. ein Zeitstrahl von Alter 30 bis 67). Der Nutzer wählt aus Icons aus (🌴 Sabbatical, 💍 Heirat, 👶 Kind, 🚀 Selbstständigkeit) und klickt einfach auf die entsprechende Stelle im Zeitstrahl, um das Ereignis zu verorten. Das generiert im Hintergrund das exakte `geplanteJahr: 2032` für die Engine, wirkt aber spielerisch und verhindert Frust durch Formulare.
