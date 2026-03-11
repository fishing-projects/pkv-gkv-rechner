# Konzept zur edukativen Gestaltung des PKV/GKV Wizards (edukativ.md)

## Zielsetzung
Der PKV/GKV-Vergleich soll für uninformierte Endanwender („Anfänger“) verständlich, lehrreich und gleichzeitig nicht überfordernd sein.
Das Design-Paradigma lautet: **Progressive Disclosure (schrittweise Offenlegung).**
- **Sichtbar für alle:** Ein extrem kurzer, prägnanter Satz (TL;DR), der erklärt, *warum* diese Angabe wichtig ist.
- **Auf Abruf (On-Demand):** Tooltips, Infoboxen oder aufklappbare Bereiche („Mehr erfahren“), die tiefgreifende Erklärungen, Hintergrundwissen und Beispiele mit **aktuell recherchierten Fakten (Stand 2026)** liefern.

---

## Umsetzung im UI (Komponenten-Design)
Wir führen eine neue UI-Komponente ein: `<EduCard />` oder `<EduBox />`.
**Struktur der EduCard:**
1. **Highlight-Satz:** "Warum fragen wir das?" (z.B. "Dein Alter bestimmt extrem, wie die PKV kalkuliert wird.")
2. **Detail-Akkordeon ("So funktioniert's genau"):** Ein ausklappbarer Bereich mit dem detaillierten Fachwissen und echten Zahlenbeispielen.

---

## Edukative Inhalte entlang der Wizard-Schritte

### 1. Schritt: Persönliche Daten & Berufsstatus
**Abgefragte Werte:** Alter, Berufsstatus, Einkommen.
- **Kurz-Info (Sichtbar):** 
  "In der GKV zahlst du immer nach deinem Einkommen – in der PKV nach deinem gesundheitlichen Risiko und deinem Alter bei Eintritt."
- **Deep-Dive (Aufklappbar):** 
  **Wie funktioniert die GKV? (Solidarprinzip)**  
  Dein Beitrag ist ein fester Prozentsatz deines Bruttogehalts – völlig egal, wie gesund alt du bist. Verdienst du mehr, zahlst du mehr. Der Anstieg endet erst bei der „Beitragsbemessungsgrenze“ (2026: 69.750 € p.a. bzw. 5.812,50 € im Monat). Die Beiträge der GKV steigen zudem historisch immer weiter an (2026 liegt der Durchschnitts-Zusatzbeitrag bei voraussichtlich 2,9%, womit der Gesamtbeitrag bei knapp 17,5% liegt).
  **Wie funktioniert die PKV? (Äquivalenzprinzip)**  
  Der Beitrag wird bei Vertragsschluss kalkuliert und hängt von Alter, gewünschten Leistungen und Gesundheit ab. Das Gehalt spielt absolut keine Rolle. Je jünger du einsteigst, desto günstiger ist es, da du länger „Altersrückstellungen“ ansparen kannst – ein Puffer, der Beitragssteigerungen im Alter abdämpfen soll. Um als Angestellter in die PKV wechseln zu dürfen, musst du die Jahresarbeitsentgeltgrenze (JAEG) überschreiten (2026: 77.400 €).

### 2. Schritt: Familie & Familienplanung
**Abgefragte Werte:** Familienstand, Einkommen des Partners, Bestehende & Geplante Kinder.
- **Kurz-Info (Sichtbar):** 
  "Kinder und Partner ohne Einkommen sind in der GKV oft komplett kostenlos mitversichert. In der PKV zahlt jeder seinen eigenen Beitrag."
- **Deep-Dive (Aufklappbar):** 
  **Die Familienversicherung in der GKV:**  
  Ein massiver finanzieller Vorteil: Wenn dein Partner wenig bis gar nichts verdient und ihr Kinder habt, werden diese kostenlos mitversichert. 
  **Familie in der PKV:**  
  Die PKV kennt keine Familienversicherung. Für jedes Kind und für den Partner muss ein eigener Vertrag abgeschlossen und bezahlt werden. 
  **Wichtig für Gutverdiener:** Sind beide Eltern in der PKV, muss auch das Kind privat versichert werden. Ist ein Elternteil gesetzlich, der andere privat versichert **und** verheiratet, kommt es aufs Einkommen an: Überschreitet der PKV-Versicherte die Grenze (2026: 77.400 €) und verdient mehr als der GKV-Versicherte, **muss** das Kind im Regelfall selbst zahlend versichert werden (PKV oder als freiwilliges Mitglied in der GKV) – kostenlose Familienversicherung ist in dem Fall ausgeschlossen. Ein guter PKV-Kindertarif kostet ca. 180 € bis 250 € monatlich.

### 3. Schritt: Karriere & Zukunftsplanung (Sabbatical & Teilzeit)
**Abgefragte Werte:** Geplantes Sabbatical, Selbstständigkeit, Teilzeit, Gehaltsstagnation.
- **Kurz-Info (Sichtbar):** 
  "In der PKV läuft dein Beitrag zu 100% weiter, auch wenn dein Gehalt durch Sabbaticals oder Arbeitszeitreduktion stark sinkt."
- **Deep-Dive (Aufklappbar):** 
  **Die GKV atmet mit:**  
  Wenn du in Teilzeit gehst oder ein unbezahltes Sabbatical einlegst und dein Einkommen sinkt, dann sinkt in der GKV automatisch auch dein Beitrag prozentual mit. Fällst du als Gutverdiener unter die Jahresarbeitsentgeltgrenze, wirst du in der Regel sofort wieder GKV-pflichtig versichert.
  **Die PKV bleibt starr:**  
  Die PKV knüpft deinen Beitrag an dein Risiko, nicht an dein Portemonnaie. Das heißt: Bei unbezahlter Auszeit oder unbezahlter Elternzeit entfällt dein Arbeitgeberzuschuss – **du musst plötzlich den vollen PKV-Beitrag komplett alleine aus eigener Tasche zahlen!** Wer als Privatversicherter in Teilzeit geht und dadurch unter die Versicherungspflichtgrenze fällt, rutscht theoretisch zurück in die GKV. Man kann sich allerdings davon befreien lassen, um in der PKV zu bleiben – diese Befreiung ist dann aber bindend! 

### 4. Schritt: Gesundheit & Präferenzen
**Abgefragte Werte:** Aktueller Gesundheitszustand, Vorerkrankungen, Chefarzt, Einzelzimmer.
- **Kurz-Info (Sichtbar):** 
  "Die PKV prüft deine Gesundheit gnadenlos. Vorerkrankungen können die PKV massiv verteuern oder sogar eine Aufnahme unmöglich machen."
- **Deep-Dive (Aufklappbar):** 
  **Die Gesundheitsprüfung:**  
  Die Vorabanfrage der PKV umfasst oft die letzten 3 bis 10 Jahre deiner Krankenakte. Verschwiegene (oder sogar ehrliche) Diagnosen führen zu "Risikozuschlägen" (du zahlst für immer einen prozentualen Aufschlag) oder zum Ausschluss. Die GKV muss dich hingegen immer bedingungslos zum gleichen Preis aufnehmen.
  **Das Baukasten-System:**  
  In der GKV diktiert der Gesetzgeber ein Niveau ("ausreichend, zweckmäßig und wirtschaftlich"). In der PKV baust du dir deinen Tarif selbst: Chefarzt, Heilpraktiker, 1-Bett-Zimmer oder das absolute Basis-Modell. Alles ist machbar, solange du bereit bist, dafür zu zahlen. Leistungen in der PKV sind beim Abschluss vertraglich garantiert und dürfen (im Gegensatz zu GKV-Kürzungen durch den Staat) nicht vom Versicherer gestrichen werden.

### 5. Schritt: Rente & Finanzen im Alter (Der kritischste Punkt!)
**Abgefragte Werte:** Erwartete Rente, Weitere Alterseinkünfte (Miete, Aktien), Renteneintritt.
- **Kurz-Info (Sichtbar):** 
  "Dein GKV-Status im Alter (Pflicht vs. Freiwillig) bestimmt, ob du auf private Mieteinnahmen oder ETF-Gewinne Krankenkassenbeiträge zahlen musst."
- **Deep-Dive (Aufklappbar):** 
  **Der Irrtum über die GKV im Alter:**  
  Viele glauben, die GKV sei im Alter immer günstig. Das stimmt nur in der "Krankenversicherung der Rentner" (KVdR). Um dort hineinzukommen, musst du die "9/10-Regelung" erfüllen (fast dein ganzes Berufsleben GKV-versichert gewesen sein). 
  Wer aber zu lange privat versichert war oder viel selbstständig war, ist im Alter oft **"freiwillig gesetzlich versichert"**. Der massive Haken: Als freiwillig Versicherter zieht die GKV **dein gesamtes Einkommen** zur Beitragsberechnung heran. Das heißt: Du musst plötzlich den vollen GKV-Beitrag auf deine privaten Mieteinnahmen, Zinsen und Aktiendividenden (Kapitalerträge) zahlen, bis hin zum Höchstsatz.
  **Die PKV im Alter:**  
  In der PKV hast du dieses Problem nicht – deine Mieteinnahmen oder Kapitalerträge interessieren die GKV nicht. Dein PKV-Beitrag sinkt zum Renteneintritt (Wegfall Krankentagegeldtarife und Wegfall des gesetzlichen 10%-Zuschlags). Durch die medizinische Inflation bleibt die PKV dennoch teuer, aber die Beiträge sind einkommensunabhängig planbar und können über "Beitragsentlastungstarife" gedrückt werden.

---

## Fazit für die technische Roadmap
1. **Umsetzung der EduCard-Komponente**, die allgegenwärtig im Wizard als Accordion zu finden ist.
2. In der **Results-Ansicht** verweisen wir bei starken PKV/GKV Ausschlägen (z.B. PKV lohnt sich nicht wegen 4 geplanten Kindern) genau auf diese Edu-Punkte, damit der Nutzer nicht nur nackte Zahlen sieht, sondern das zugrundeliegende Regelwerk physisch vor Augen geführt bekommt.
