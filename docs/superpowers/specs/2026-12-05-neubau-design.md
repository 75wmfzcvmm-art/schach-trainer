# Schach-Muster-Trainer – Neubau – Design

Stand: 5.12.2026 · Status: freigegeben von Tobias am 5.12. („ok baue die app“), Prüfer-Hinweise danach als Claudes Entscheidungen eingearbeitet
Grundlage: Übergabe-Dokument vom 5.12., [Klärungsliste](2026-12-05-neubau-ungereimtheiten.md) (alle Punkte entschieden), alter Code auf `main` (Commit `4d5d47f`).

Markierungen: *(Claudes Entscheidung)* = von Claude festgelegt, Tobias kann korrigieren. Alles ohne Markierung hat Tobias entschieden.

---

## 1. Absicht

Eine Lern-App für Eröffnungsmuster, die **jeder aus der Familie** (Tobias, sein Bruder, seine Mutter) nur über einen Link nutzen kann – ohne Terminal, ohne Dateien hin- und herschicken.

Das Prinzip jeder Karte: **Der Computer spielt eine echte Partie ab Zug 1 bis zu einer Stelle in der Eröffnung vor, dann führt der Spieler eine Kombination aus mehreren eigenen Zügen aus.** Ob die Stelle bei Zug 3 oder Zug 10 liegt, ist egal; es geht immer um die Eröffnung. Gelöste Karten kommen nach einem Wiederholungsplan (FSRS) zurück, bis das Muster sitzt.

Warum neu: Die alte App ist in vier Tagen gewachsen, und Konzept, Doku und Code widersprechen sich an vielen Stellen (siehe Klärungsliste). Für den Betrieb braucht sie Tobias' Mac, AirDrop und manuellen Import, und seit dem letzten Update startet sie auf Tobias' iPhone nicht mehr. Der Neubau setzt die geklärten Entscheidungen von Anfang an sauber um. Tobias hat sich ausdrücklich für einen **kompletten Neubau** entschieden, nicht für einen Umbau.

## 2. Ziele, Nicht-Ziele, Anti-Ziele

**Ziele**
- Nutzbar für alle nur per Link; Karten für eine Eröffnung erscheinen nach dem Antippen automatisch.
- Jede Karte lässt sich ab Zug 1 vorspielen; der vorgespielte Weg führt genau zur Aufgabenstellung.
- Schachlich korrekt: legale Züge, eindeutige Lösungen, sinnvolle Gegnerantworten.
- Die App zeigt nie eine leere Seite, und ein Update verliert nie den Lernstand.
- Tobias' bisheriger Lernstand wird übernommen.
- Fortschritt sichtbar: Serie (Tage in Folge) und gemeisterte Muster pro Eröffnung.
- Analyse eigener chess.com-Partien und Karten aus wiederholten Fehlern, für jeden mit chess.com-Namen.

**Nicht-Ziele**
- Kein eigener Server, keine Konten, kein Abgleich zwischen Geräten.
- Keine native iPhone-App.
- Kein eigenes/internes Rating, keine Farb-Einstellung, keine Rating-Einstellung.
- Kein Überschreiben von Meisterzügen.
- Keine „leichtere Karte nach zwei Fehlern“.
- Ideen für später bleiben später: Sparring gegen die Engine, Motiv-Wiederholung („übersieht Gabeln“), Lichess-Partien.

**Anti-Ziele** (wäre ein Fehlschlag, auch wenn es technisch läuft)
- Für normale Nutzung braucht man Terminal, AirDrop oder Datei-Import.
- Eine Karte, deren Vorspiel nicht zur gezeigten Stellung führt.
- Eine Karte, bei der ein gleich guter Zug als „falsch“ gewertet wird.
- Ein Update löscht oder entwertet den Lernstand.
- Daten des Nutzers verlassen das Gerät (einzige Ausnahme: Abruf bei chess.com).

## 3. Rahmenbedingungen

- Hosting: GitHub Pages, Repository `75wmfzcvmm-art/schach-trainer` (öffentlich, Gratis-Tarif), Adresse bleibt `https://75wmfzcvmm-art.github.io/schach-trainer/`.
- GitHub Pages kann keine eigenen HTTP-Header setzen → kein Cross-Origin-Isolation → Stockfish im Browser nur als Single-Thread-Build.
- Lichess Opening Explorer: persönlicher Token, höchstens 1 Anfrage/s, bei HTTP 429 60 s Pause.
- chess.com Published-Data API: öffentlich, CORS vom Browser funktioniert (auf dem iPhone getestet), Anfragen strikt nacheinander.
- IndexedDB ist pro Browser getrennt (Safari-Tab ≠ Home-Bildschirm-App ≠ Mac).
- Geräte: iPhone (Hauptgerät), MacBook Air; bei Familie vermutlich auch andere Smartphones.
- Generatorlaufzeit ist unkritisch („darf dauern“).
- Lizenz: GPL-3.0 (chessground, python-chess).

## 4. Ansätze

Betrachtet wurden drei Wege:

1. **Umbau im bestehenden Projekt** – bewährte Module samt 165 Tests behalten, Geklärtes ersetzen. Schneller, weniger Risiko in bewährten Teilen; alte Struktur bleibt.
2. **Komplett neu** – neues Projekt von null, alte Tests und dieses Dokument als Abnahme. Saubere Struktur passend zu den neuen Entscheidungen; dauert länger, bewährte Logik muss neu geschrieben werden.
3. **Neue Oberfläche, alte Logik** – Mittelweg; lohnt nur bei Unzufriedenheit mit der Bedienung.

**Gewählt: 2 (komplett neu)**, Entscheidung von Tobias. Folgerung: Der alte Code dient nur als Nachschlagewerk (Formeln, Schwellen, Randfälle); übernommen werden Verhalten und Zahlen, nicht Dateien.

Zu den Grundsatzfragen wurde außerdem entschieden:
- **Kartenpakete statt Server:** Ein Generator rechnet zentral und legt fertige Kartenpakete als statische Dateien neben die App (Ansatz „wie die Motiv-Pakete“). Verworfen: eigener Server mit Konten (widerspricht „kein Server“), Generator weiter auf dem Mac mit AirDrop (nicht familientauglich).
- **Generator läuft per GitHub Actions**, Start per Klick, Mac kann aus sein. Verworfen: Generator auf dem Mac + Hochladen (nur Tobias kann neue Eröffnungen erzeugen).
- **Web-App (PWA)**, Teilen per Link. Verworfen: native App (App Store/TestFlight, Apple-Entwicklerkonto 99 €/Jahr, kein Android).

## 5. Gesamtbild

```
GitHub Actions „Karten erzeugen“ (Klick)            GitHub Pages
  Python-Generator + Stockfish (Linux)   ──commit──▶  app/  (PWA)
  Lichess Explorer, Lichess-Puzzle-DB,                packs/index.json
  Lichess-Partien-Export                              packs/<eintrag>.json
                                                           │ fetch
                                                           ▼
                                      Browser/iPhone: App, IndexedDB (Lernstand),
                                      Stockfish-WASM (Worker), chess.com-API
```

Der einzige Weg vom Generator zur App sind die Paketdateien im Repository. Die App braucht keinen Server und funktioniert nach dem ersten Laden der gewählten Pakete offline (außer Analyse-Abruf bei chess.com).

## 6. Katalog der Eröffnungen

Es gibt Karten nur für Eröffnungen im Katalog. Der Katalog ist eine Datei im Repository (`catalog.json`: Name aus der Lichess-Eröffnungsliste, Farbe des Spielers). Neue Eröffnung = Eintrag ergänzen + Generator-Workflow starten.

Erster Katalog *(Claudes Entscheidung bei der Auswahl der „häufigen weiteren“)*:

| Weiß | Schwarz |
|---|---|
| Italian Game ★ | Caro-Kann Defense ★ |
| Sicilian Defense: Alapin Variation ★ | Slav Defense ★ |
| French Defense: Advance Variation ★ | Sicilian Defense |
| Caro-Kann Defense: Advance Variation ★ | French Defense |
| London System | Scandinavian Defense |
| Queen's Gambit | Italian Game (als Schwarz) |
| Scotch Game | Queen's Gambit Declined |
| Vienna Game | King's Indian Defense |

★ = Tobias' 6 Repertoire-Eröffnungen; die übrigen 10 sind Claudes Vorschlag.

In der App sind **nur Katalog-Einträge** wählbar *(Claudes Entscheidung; ersetzt die frühere freie Eröffnungswahl, weil es außerhalb des Katalogs keine Karten gibt)*. Innerhalb eines Eintrags kann man wie bisher auf einzelne Varianten einschränken (Variantenname der Karten), Standard ist der ganze Eintrag.

## 7. Karten

### 7.1 Gemeinsame Regeln (Invarianten – jede als automatischer Test)

1. `history` (Züge ab Grundstellung) führt nachgespielt exakt zur Stellung `fen` (EPD-gleich). Gilt für **alle** Karten; bei Linien ist `history` leer und `fen` die Grundstellung.
2. Alle Züge in `history`, `setupMove` und `solution` sind in ihrer Stellung legal.
3. Die Lösung hat **2–6 eigene Züge**. Ausnahmen: Linie (bis Zug 10, siehe 7.6) und Meine Fehler (siehe 7.7).
4. Jeder eigene Zug der Lösung ist eindeutig (Abstand zum zweitbesten Zug ≥ `TRAP_GAP_MIN_CP` bzw. die jeweilige Kartenregel) – sonst kommt die Alternative in `playable` (Abstand ≤ `PLAYABLE_MARGIN_CP`) oder die Karte wird verworfen.
5. Gegnerzüge in der Lösung sind die beste bzw. erzwungene Antwort oder – bei Fallen – die häufigste Antwort echter Spieler.
6. Karten-IDs sind stabil: SHA-1 über `Kartentyp | EPD der Aufgabenstellung (nach setupMove) | erster eigener Zug`, 12 Hex-Zeichen *(Claudes Entscheidung nach Prüfer-Hinweis)*. Die Lösungslänge gehört bewusst **nicht** zur ID: Wird eine Karte später mit neueren Lichess-Daten oder einer neuen Stockfish-Version länger oder kürzer, bleibt ihr Lernstand erhalten. Bei Linien: `line | alle Züge (Vorzug + Lösung)` *(Ruling beim Bau: nur Gegnerzüge hätte zwischen Eröffnungen kollidiert)*; bei Meine Fehler: `my_mistake | EPD`. Die alte Formel (EPD + ganze Lösung) wird nicht übernommen, weil fast alle alten Karten (491 von 551 sind Ein-Zug-Schlüsselzüge) durch die neuen Regeln ohnehin andere Lösungen bekommen; die Übernahme alten Lernstands läuft über dieselbe neue Formel (9.7).

### 7.2 Datenquellen und Rating

- **Gegnerzüge** (was Gegner tatsächlich spielen, welche Fehler häufig sind): Lichess-Explorer, Datenbank „lichess“, Rating-Gruppe **1200** (= Partien 1200–1399) *(Claudes Umsetzung von „1200–1400“)*, Bedenkzeiten Blitz, Schnell, Klassisch *(Claudes Entscheidung)*. Fest für alle, nicht einstellbar.
- **Eigene Züge** (was man lernen soll): Meisterpartien (Explorer „masters“). Gibt es keine, Rückfall auf Lichess-Partien der Rating-Gruppen 2000, 2200, 2500; der häufigste Zug wird nur genommen, wenn er laut Stockfish höchstens `PLAYABLE_MARGIN_CP` schlechter als der Bestzug ist, sonst gilt der Stockfish-Bestzug.
- **Motive:** Lichess-Puzzle-Datenbank, Puzzle-Rating 1200–1400.

### 7.3 Falle bestrafen (`trap_punish`) und Falle vermeiden (`trap_avoid`)

Fachlich wie bisher, mit den Schwellen aus 11. Baum der häufigen Fortsetzungen ab der Eröffnungsstellung (Gegnerzüge ab 3 % Anteil, Pfadwahrscheinlichkeit ab 0,5 %, höchstens 1500 Stellungen, bis Zug 10). Falle bestrafen: Stellung vor dem Gegnerfehler ungefähr ausgeglichen (±100 cp), nach der Widerlegung ≥ 150 cp Vorteil, Abstand zum zweitbesten ≥ 150 cp, 2–6 eigene Züge, höchstens 3 Gegnerantworten pro Verzweigung, Stockfish-Tiefe 20. `setupMove` ist der Gegnerfehler, `history` der Weg bis davor.

Falle vermeiden: eigener naheliegender Fehlzug (häufig gespielt, aber ≥ 150 cp schlechter), Karte verlangt den richtigen Zug. Wird immer erzeugt; in der App standardmäßig **aus** (wie bisher optional) *(Claudes Entscheidung)*.

### 7.4 Schlüsselzug (`key_move`)

Meisterzug mit ≥ 50 % Anteil und Verhältnis ≥ 1,5 zum nächsten Zug. **Neu:** Die Lösung wird entlang der Meisterpartien verlängert (Gegner: häufigste Meisterantwort; eigener Zug: häufigster Meisterzug, Rückfall wie 7.2), solange jeder eigene Zug laut Stockfish höchstens `PLAYABLE_MARGIN_CP` schlechter als der Bestzug ist, bis höchstens 6 eigene Züge. Weniger als 2 eigene Züge → keine Karte. Gleichwertige Stockfish-Alternativen (≤ `PLAYABLE_MARGIN_CP`) kommen in `playable`.

### 7.5 Ähnliche Stellungen („geht“ / „geht nicht“) – ersetzt die alten künstlichen Varianten

Die alten Varianten veränderten Stellungen künstlich (Bauer dazu/weg/verschoben); sie kamen in keiner Partie vor und ließen sich nicht vorspielen. **Neu:** echte Stellungen aus dem Eröffnungsbaum.

- **Muster** einer Grundkarte (Falle bestrafen, Schlüsselzug) = ihr erster eigener Zug, beschrieben als Figurenart + Zielfeld + Schlagzug ja/nein (z. B. „Springer schlägt auf e5“).
- Gesucht wird in allen Baumknoten desselben Laufs mit derselben Seite am Zug (außer der Grundstellung selbst und Stellungen mit gleicher EPD), in denen ein Zug mit diesem Muster legal ist.
- **Geht (Fallen-Muster):** Der Musterzug ist Bestzug, eindeutig (≥ 150 cp vor dem zweitbesten), Lösung 2–6 eigene Züge, Endbewertung ≥ `TRAP_GAIN_MIN_CP`.
- **Geht (Schlüsselzug-Muster):** Schlüsselzüge sind meist ruhige Entwicklungszüge in ausgeglichenen Stellungen, dort greifen die Fallen-Schwellen fast nie. Daher: Der Musterzug ist höchstens `PLAYABLE_MARGIN_CP` schlechter als der Bestzug; Lösung wie 7.4 (2–6 eigene Züge) *(Claudes Entscheidung nach Prüfer-Hinweis)*.
- **Geht nicht (beide):** Der Musterzug ist ≥ 150 cp schlechter als der Bestzug, der Bestzug ist eindeutig (≥ 100 cp vor dem zweitbesten); die Lösung ist die Bestzug-Linie mit 2–6 eigenen Zügen (sonst verwerfen). Nach dem Lösen zeigt die App „Hier funktioniert ‹Musterzug› nicht“ *(Claudes Entscheidung)*.
- **Messung zuerst:** Bevor die Suche vollständig gebaut wird, misst ein früher Probelauf an einer Eröffnung (Italian Game), wie viele ähnliche Stellungen je Muster gefunden werden. Liegt der Schnitt unter 1, werden die Schwellen nachjustiert und Tobias informiert.
- Bis zu **5** ähnliche Stellungen pro Muster, bevorzugt die häufigsten (höchste Pfadwahrscheinlichkeit). Weniger als 5 ist erlaubt; der Generator meldet, wie viele gefunden wurden.
- `baseId` zeigt auf die Grundkarte, `works` = geht/geht nicht. Stockfish-Tiefe für diese Prüfung: `VARIANT_DEPTH` (14) – ein Test prüft die Tiefe jedes Aufrufs.
- In der Sitzung: ähnliche Stellungen erst nach ihrer Grundkarte, höchstens eine pro Muster und Tag, Anteil „geht nicht“ einstellbar (Standard 15 %) – Verhalten wie im alten Scheduler.

### 7.6 Linie (`line`)

Eine Karte je häufiger Gegnerantwort-Folge (Blätter des Baums mit Anteil ≥ 5 % entlang des ganzen Weges), wie bisher entschieden: verschiedene Karten für verschiedene Gegnervarianten, keine Auswahl während des Spiels. Kein Vorspiel: Der Spieler spielt die Eröffnung ab Zug 1 selbst bis Zug 10; der Gegner antwortet automatisch entlang der Karte. Bei Schwarz ist der erste weiße Zug `setupMove`; ein abschließender Gegnerzug wird abgeschnitten. Eigene Züge nach 7.2. **Ausnahme von der 2–6-Regel.**

### 7.7 Meine Fehler (`my_mistake`)

Siehe 9.3. **Ausnahme von der 2–6-Regel:** 1–3 eigene Züge, weil der eigentliche Lernpunkt der eine richtige Zug in der Stellung ist und eine erzwungene Verlängerung viele echte Fehler wegfallen ließe *(Claudes Entscheidung, bitte prüfen)*.

### 7.8 Motiv (`motif`)

- Puzzles aus der Lichess-Puzzle-Datenbank, deren Eröffnungs-Tag zum Katalog-Eintrag passt (Familie bzw. Variante), Puzzle-Rating 1200–1400.
- **Nur Puzzles, die bis Zug 15 beginnen** (Halbzug aus der `GameUrl`, ≤ 30), damit es um die Eröffnung geht.
- **Nur Puzzles, bei denen die Katalogfarbe am Zug ist** *(Claudes Entscheidung)*.
- 2–6 eigene Züge.
- `history` aus der Lichess-Partie: Partien gesammelt über den Lichess-Export mehrerer Partien pro Anfrage (`POST /api/games/export/_ids`, bis 300 IDs), nachgespielt bis zur Puzzle-Stellung; passt die Stellung nicht, wird das Puzzle verworfen.
- Höchstens 100 Motive pro Katalog-Eintrag, bevorzugt beliebte Puzzles *(Claudes Entscheidung)*.

### 7.9 Kartenformat (Paketversion 3; v2 hatte eine flache `playable`-Liste)

```ts
type Card = {
  id: string;                 // 12 Hex, Formel wie alt (7.1.6)
  type: "trap_punish" | "trap_avoid" | "key_move" | "motif" | "line" | "my_mistake";
  entry: string;              // Katalog-Eintrag (Slug), bei my_mistake ""
  openingName: string;        // Name des Katalog-Eintrags bzw. der erkannten Eröffnung
  variation: string;          // letzter benannter Eröffnungsname entlang history (immer gefüllt)
  fen: string;                // Stellung vor setupMove, sonst Stellung mit side am Zug
  side: "white" | "black";
  history: string[];          // UCI ab Grundstellung bis fen, Pflicht
  setupMove: string | null;
  solution: string[];         // UCI, beginnt mit eigenem Zug, dann abwechselnd
  playable: string[][];       // Alternativen je eigenem Zug (Index = eigener Zug) – Format v3 nach Abschluss-Review
  baseId: string | null;      // ähnliche Stellung → Grundkarte
  works: boolean;
  pattern?: string;           // nur bei geht/geht nicht: Musterbeschreibung, z. B. "Nxe5"
  source: string;             // z. B. "lichess", "masters", "lichess-puzzle:<id>", "chesscom"
  gameUrl?: string | null;    // Motive, Meine Fehler
  mistake?: { occurrences: { gameUrl: string; played: string; san: string }[] }; // nur my_mistake
};
```

Entfallen gegenüber alt: `openingEco` (Name genügt), `coreSquares` (nur für künstliche Varianten), `difficulty` (kein internes Rating; Rating-Filter passiert im Generator). Neu bzw. Pflicht: `history`, `variation`, `entry`, `pattern`, `mistake.occurrences` als Liste statt Zähler (Anzahl kann nie größer als die Partienzahl sein).

Paketdatei: `{ "version": 3, "generated": "<ISO>", "entry": {slug, name, color}, "cards": [Card…] }`.
Index: `packs/index.json` mit je Eintrag Slug, Name, Farbe, Kartenzahl je Typ, Erzeugungszeit, Inhalts-Hash.
Python- und TypeScript-Seite haben je ein Schema und einen Test, der eine Beispieldatei gegen beide prüft.

## 8. Generator

- Python (python-chess), Stockfish als offizielles Linux-Binary in fester Version (mit Prüfsumme) im Workflow, lokal auf dem Mac weiterhin lauffähig (für Entwicklung).
- Workflow `.github/workflows/generate.yml`, Start per `workflow_dispatch` mit Eingabe „Katalog-Eintrag oder alle“. Einträge laufen **nacheinander** (ein Lichess-Token, 1 Anfrage/s); Zeitlimit pro Job 6 h.
- Lichess-Token als Repository-Secret `LICHESS_TOKEN`. Explorer-Zwischenspeicher (SQLite) wird zwischen Läufen über den Actions-Cache aufbewahrt.
- Ergebnis wird in `packs/` committet. **Achtung:** Pushes mit dem Standard-`GITHUB_TOKEN` starten keine anderen Workflows – der Generator-Workflow muss das Pages-Deployment selbst anstoßen (z. B. per `workflow_dispatch`-Aufruf oder als eigener Deploy-Schritt).
- Zwischenergebnisse werden laufend gespeichert; ein abgebrochener Lauf setzt mit dem Cache fort.
- Netzfehler: Wiederholung nach 5/15/45 s; HTTP 429: 60 s Pause; dauerhafter Fehler bricht den Eintrag mit klarer Meldung ab, die anderen Einträge laufen weiter.
- Lauf-Zusammenfassung im Actions-Protokoll: Karten je Typ, gefundene ähnliche Stellungen je Muster, verworfene Kandidaten mit Grund.

## 9. App

### 9.1 Aufbau und Bedienung

Reiter *(Claudes Entscheidung: vier statt fünf, Daten wandern in Einstellungen)*: **Heute · Eröffnungen · Analyse · Einstellungen**.

- **Erster Start:** kurze Erklärung in einem Satz, Auswahl der Eröffnungen aus dem Katalog (mit Farbe), Hinweis „Zum Home-Bildschirm hinzufügen“ mit Anleitung für iPhone und Android.
- **Heute:** Start der Sitzung, fällig/neu, Serie, „Aktiv trainiert“ mit gemeisterten Mustern je Eröffnung (z. B. „Italian Game – 12 von 40 gemeistert“).
- **Eröffnungen:** Katalog mit Suche; Antippen lädt das Paket (Fortschrittsanzeige) und aktiviert es; optional auf Varianten einschränken.
- **Analyse:** siehe 9.4.
- **Einstellungen:** neue Karten pro Tag (Standard 10), Kartentypen an/aus (Standard: alle außer Falle vermeiden), Anteil „geht nicht“ (15 %), Zeitmodus und Zeitlimit (aus, 20 s), chess.com-Name, Anzahl Partien (Standard **100**, 10–200), Bullet ausschließen (aus); Bereich „Daten“: Sicherung herunterladen, Sicherung laden, Speicherstatus.
- Bedienung fürs iPhone: Brett volle Breite, Bedienelemente unten, Tippen-Tippen und Ziehen.
- Sprache: Deutsch, einfache Wörter, keine Fachbegriffe aus der Technik.

### 9.2 Training einer Karte

1. Titel = Variantenname, darunter Kartentyp und Farbe am Zug.
2. Vorspiel ab Grundstellung (ca. 350 ms pro Zug, bei langen Wegen schneller, gesamt ca. 6 s), überspringbar; „Nochmal ansehen“. Linien haben kein Vorspiel.
3. Zug prüfen:
   - richtig → Gegner antwortet animiert (≈ 300 ms) bis zum Ende der Lösung;
   - spielbar (`playable`) → Hinweis „Auch gut, gemeint war …“, Note „Hard“;
   - falsch → Figur zurück, kurz rot; Stockfish im Browser zeigt mit Pfeil und Text, was der Gegner jetzt droht; dann „Lösung zeigen“, dann „Selbst nachspielen“ (unbewertet, bis fehlerfrei).
4. Benotung mit FSRS (richtig = Good, spielbar = Hard, falsch = Again; Zeitmodus: richtig, aber zu langsam = Hard). Falsche Karten kommen am Ende der Sitzung noch einmal.
5. Nach gelöster Karte sofort die nächste; keine toten Momente.

**Serie:** Ein Tag zählt, wenn an ihm mindestens eine Karte gelöst wurde *(Claudes Entscheidung)*. **Gemeistert:** FSRS-Stabilität ≥ 21 Tage *(Claudes Entscheidung, angelehnt an „reife“ Karten in Anki)*.

### 9.3 chess.com: Partien laden und wiederholte Fehler

- `GET /pub/player/{name}/games/archives`, vom neuesten Monat rückwärts, strikt nacheinander, bis N Partien beisammen sind. Name getrimmt, klein geschrieben.
- Nur `rules == "chess"`, **ohne eigene Startstellung** (`initial_setup` ≠ Grundstellung wird aussortiert), Partien ohne Züge überspringen, Bullet optional ausschließen.
- **Nur fehlende Monate nachladen**; abgeschlossene Monate bleiben im Zwischenspeicher, nur der aktuelle Monat wird neu geholt.
- **Ein fehlerhafter Monat bricht nicht alles ab**; die App meldet, welche Monate fehlen.
- Alle Fehlermeldungen auf Deutsch, auch bei Antworten ohne JSON.
- Wiederholte Fehler: Stellungen vor eigenen Zügen sammeln (Schlüssel EPD, je Partie einmal), nur Stellungen aus ≥ 2 verschiedenen Partien, Stellungen überspringen, in denen alle gespielten Züge Buchzüge sind, Karte wenn mindestens ein gespielter Zug > 0,10 verliert. Lösung: Bestzug, verlängert entlang der Hauptvariante, solange der eigene Bestzug eindeutig ist (≥ 100 cp), höchstens 3 eigene Züge; eigene Fehlzüge nie `playable`. `history` aus der ersten Partie, `occurrences` je Partie mit gespieltem Zug. Gleiche Stellung erneut gefunden → Vorkommen vereinigen (pro Partie einmal), Lernstand bleibt (ID = SHA-1 über EPD).
- Suche abbrechbar, jede Karte wird sofort gespeichert, Ergebnis „3 wiederholte Fehler in 100 Partien gefunden“.
- „Meine Fehler“ gilt unabhängig von der Eröffnungsauswahl.

### 9.4 Analysemodus

- Partieliste (Datum, Gegner, Farbe, Ergebnis, Bedenkzeit); Antippen analysiert alle Züge, Ergebnis erscheint schrittweise und wird gespeichert (zweites Öffnen sofort da). Gespeicherte Analysen tragen die Engine-Version; nicht lesbare PGNs werden **nicht** als leere Analyse gespeichert, sondern als Fehler gemeldet.
- Brett, Bewertungsbalken, Zugliste mit Symbolen, Genauigkeit beider Spieler (Lichess-Methode) plus chess.com-Genauigkeit, wenn die API sie liefert; Zähler je Kategorie; Hinweis „Bewertung angelehnt an chess.com“.
- **Zugbewertung wie chess.com:** Gewinnchance `W(cp) = 1/(1+e^(−0,00368208·cp))` aus Sicht des Ziehenden, Matt = 1 bzw. 0; Verlust = W(Bestzug) − W(gespielter Zug). Bester = Stockfish-Bestzug; Exzellent ≤ 0,02; Gut ≤ 0,05; Ungenauigkeit ≤ 0,10; Fehler ≤ 0,20; Patzer > 0,20. Buch: Stellung nach dem Zug in der Eröffnungsliste, solange noch kein Nicht-Buch-Zug kam. Großartig: Bestzug, Zweitbester verliert ≥ 0,10, **aber nicht, wenn es der einzige Zug ist, der verlorenes Material sofort zurückschlägt** (behebt „Großartig bei erzwungenem Zurückschlagen“). Brillant: Verlust ≤ 0,02, danach mindestens ausgeglichen, und nach bester Antwort **und eigenem Folgezug** ≥ 2 Bauerneinheiten weniger Material. Verpasst: eigener Fehler/Patzer direkt nach Fehler/Patzer des Gegners.
- Genauigkeit pro Zug: `103,1668·e^(−0,04354·Verlust in %) − 3,1669`, begrenzt auf 0–100; **ein Bestzug hat immer 100 %**. Partie: Mittel aus arithmetischem und harmonischem Mittel.
- Navigation: vor/zurück, „Nächster Fehler“ (Fehler, Patzer, Verpasst), „Bester Zug“ (Pfeil + Text), „Nochmal versuchen“ – **akzeptiert jeden Zug mit Verlust ≤ 0,05 (Gut oder besser)** und sagt die Kategorie *(Claudes Entscheidung)*; alle Zeitgeber werden beim Verlassen der Ansicht beendet. „Als Karte speichern“ (auch einmalige Fehler).
- „Matt in N“ sagt, wer mattsetzt („Weiß setzt in 3 matt“), und erscheint nicht mehr, wenn das Matt auf dem Brett steht.

### 9.5 Stockfish im Browser

Single-Thread-WASM (lite, NNUE) in einem Web Worker – stärkere Mehr-Thread-Builds sind auf GitHub Pages nicht möglich (3) *(Claudes Entscheidung)*. Aufträge strikt nacheinander, Neustart nach 20 s Zeitüberschreitung. Standard: MultiPV 2, Tiefe 12, höchstens 2 s pro Stellung; die Laufzeit auf einem iPhone wird gemessen und im Plan dokumentiert, Tiefe/Zeit sind Konstanten an einer Stelle.

### 9.6 Speicher, Pakete, Sicherung

- IndexedDB: Karten, Lernstand je Karten-ID, Meta (Einstellungen, Serie, Log, chess.com-Zwischenspeicher, Analysen). Beim Start `navigator.storage.persist()` anfragen.
- Pakete: beim Aktivieren laden; beim App-Start (online) `packs/index.json` prüfen und geänderte Pakete im Hintergrund aktualisieren. Zusammenführen per ID: neue Karten dazu, geänderte ersetzen, Lernstand bleibt; Karten, die im neuen Paket fehlen, werden entfernt, ihr Lernstand bleibt gespeichert (kommt die Karte zurück, gilt er wieder).
- Eröffnung abwählen blendet ihre Karten aus, löscht keinen Lernstand.
- **Sicherung:** eine JSON-Datei mit Lernstand, eigenen Karten (Meine Fehler), Einstellungen, Serie. Die App erinnert alle 7 Tage auf „Heute“ an eine Sicherung *(Claudes Entscheidung)*. Laden einer Sicherung führt zusammen, überschreibt nicht blind.

### 9.7 Übernahme des alten Lernstands

Die neue App läuft unter derselben Adresse und damit im selben Speicher wie die alte. *(Claudes Entscheidung)*
- **Zuordnung alt → neu:** Für jede alte Karte wird aus ihrem Inhalt (Typ, Stellung nach `setupMove`, erster eigener Zug) die **neue** ID berechnet (7.1.6); der alte Lernstand gilt für die neue Karte mit dieser ID. Ist die neue Lösung länger als die alte, wird die Karte beim nächsten Training sofort fällig, damit niemand eine längere Kombination als „gemeistert“ angezeigt bekommt, die er nie gespielt hat. (Die alte App lief erst wenige Tage; die Abstände sind entsprechend kurz.)
- **Automatisch beim ersten Start:** Findet die App die alten Speicher (idb-keyval-Datenbanken `schach-cards`, `schach-state`, `schach-meta`), übernimmt sie: Lernstand nach obiger Zuordnung (wirkt, sobald die Karte in einem Paket vorkommt), alte Meine-Fehler-Karten (umgewandelt ins neue Format, Vorkommen je Partie; fehlt der Zug je Partie, wird er aus den alten Angaben bestmöglich zugeordnet, nie mehr Vorkommen als Partien), Einstellungen soweit noch vorhanden (chess.com-Name, neue Karten pro Tag, Anteil „geht nicht“, Zeitmodus; Eröffnungen, die im Katalog stehen). Alte Generator-Karten selbst werden nicht übernommen – sie kommen neu aus den Paketen. Alte Daten werden danach nicht gelöscht.
- **Per Datei:** Die neue App liest auch alte Sicherungsdateien (`kind: "schach-trainer-backup"`, `version: 1`) mit derselben Umwandlung – für den Fall, dass Tobias seine Daten über die Notfall-Version der alten App exportiert hat.

### 9.8 Updates und Startschutz

- Service Worker wird beim Build erzeugt (Vorab-Cache aller gebauten Dateien mit Hash), Version automatisch aus dem Build, **gleicher Dateiname `sw.js` und gleicher Bereich wie bisher**, damit er den alten Service Worker auf bestehenden Geräten ersetzt.
- Seitenaufrufe: erst Netz, dann Cache. Gebaute Dateien: aus dem Vorab-Cache. Pakete: aus dem Cache, im Hintergrund aktualisiert. Fremde Adressen (chess.com, Lichess) nie cachen. Nie `index.html` als Ersatz für eine andere Datei ausliefern.
- Neue Version verfügbar → sichtbarer Hinweis „Neue Version – jetzt neu laden“.
- **Startschutz:** Ein kleines, eingebettetes Skript in `index.html` fängt Fehler vor und während des Starts ab (auch unbehandelte Promise-Fehler und „App hat nach 10 s nicht gestartet“) und zeigt dann: kurze Meldung, Knopf „Sicherung herunterladen“ (liest IndexedDB direkt, ohne das App-Bundle) und Knopf „App reparieren“ (Service Worker abmelden, Caches löschen, neu laden; Daten bleiben).

### 9.9 Aussehen und Spielgefühl

Tobias' Wunsch (5.12.): Die App soll aussehen, „als ob ein Team aus Softwareentwicklern Monate daran gesessen hat“; Vorbild sind moderne Spiele und chess.com. Umsetzung *(Claudes Entscheidungen; eigene Gestaltung, keine Kopie von chess.com – kein grünes chess.com-Brett, kein Logo, keine Figuren oder Maskottchen von dort)*:

- **Eigene Identität „Nachtblau & Messing“:** dunkles Nachtblau als Grund (Flächen in 3–4 Höhenstufen), Messing/Amber als Hauptakzent für Handlungsknöpfe, Mint für richtig, Koralle für falsch, Himmelblau für Hinweise. Helles Farbschema über dieselben Farb-Variablen (folgt der Systemeinstellung). Alle Farben als Variablen an einer Stelle.
- **Brett:** eigene Farben passend zur Identität (helles Elfenbein / Schieferblau), Koordinaten am Rand, Markierungen für letzten Zug, Auswahl, mögliche Züge; **Abzeichen auf dem Zielfeld** nach einem Zug (✓ richtig, ✗ falsch, ≈ auch gut; in der Analyse die Bewertungssymbole) – als eigene SVG-Symbole.
- **Trainer-Figur:** ein eigener, schlichter Springer-Kopf als „Coach“, der in einer Sprechblase kurz kommentiert („Stark!“, „Fast – schau, was jetzt droht.“, „Hier funktioniert Sxe5 nicht.“). Mehrere Formulierungen je Lage, damit es nicht eintönig wird.
- **Knöpfe zum Anfassen:** große, abgerundete Knöpfe mit Unterkante (3D-Effekt), die beim Drücken einsinken; Hauptknopf immer unten im Daumenbereich.
- **Fortschritt wie in Lernspielen:** segmentierte Fortschrittsleiste oben in der Sitzung, Kombo-Zähler bei mehreren richtigen Karten in Folge, **Serie** als Flammen-Symbol mit Tageszahl auf „Heute“, **Fortschrittsringe** je Eröffnung (gemeistert / gesamt), Abschluss-Bildschirm nach der Sitzung (Trefferquote, Zeit, neu gemeisterte Muster, Serie zählt animiert hoch, dezentes Konfetti).
- **Eröffnungs-Katalog als Kacheln:** Mini-Brett mit der Stellung der Eröffnung, Name, Farbe (Königssymbol), Kartenzahl, Fortschrittsring, Download-Zustand.
- **Analyse wie ein Profi-Werkzeug:** senkrechter Bewertungsbalken neben dem Brett, Bewertungsverlauf der Partie als Flächendiagramm (antippbar, springt zum Zug), Zugliste mit Bewertungssymbolen, Genauigkeit als große Zahlen mit Kategorie-Zählern.
- **Bewegung:** kurze, weiche Übergänge (150–300 ms) zwischen Bildschirmen und Karten, Figurenbewegung animiert; Lade-Platzhalter statt leerer Flächen; leere Zustände mit Bild und klarem nächsten Schritt. Bei „Bewegung reduzieren“ im System wird darauf verzichtet.
- **Klang:** kurze, selbst erzeugte Töne (Zug, Schlagen, richtig, falsch, Sitzung geschafft) per Web Audio, in den Einstellungen abschaltbar.
- **Schrift und Symbole:** eine runde, freundliche, frei lizenzierte Schrift, mit der App ausgeliefert (offline), Ziffern in gleicher Breite; einheitliches, frei lizenziertes Symbol-Set.
- **iPhone-Feinschliff:** Vollbild als Home-Bildschirm-App, Rücksicht auf Notch und Home-Leiste, Startbild und App-Symbol in der neuen Identität, keine Zoom-Sprünge beim Tippen, Mindestgröße für Tippflächen 44 pt.
- **Qualitätsmaßstab:** Jeder Bildschirm wird per Browser-Screenshot auf iPhone-Größe geprüft (hell und dunkel), bevor er als fertig gilt.

## 10. Qualität und Tests

- Tests zuerst (rot → grün) für alle Logik; jeder gefundene Fehler bekommt einen Regressionstest.
- Generator: pytest, Engine in Tests immer gestubbt (`FakeEngine`-Prinzip); echter Stockfish nur in einem Smoke-Test, der mit Begründung übersprungen werden darf. Invarianten aus 7.1 als Tests über jede erzeugte Paketdatei (auch im Workflow, bevor committet wird – ein Paket, das eine Invariante verletzt, wird nicht veröffentlicht).
- App: vitest (Logik, Speicher mit fake-indexeddb, Migration aus alten Daten), Playwright-E2E (Training einer Karte, Paket laden, Analyse mit chess.com-Fixtures, Startschutz, Update-Hinweis, Migration).
- Die 165 alten Tests sind **Abnahmekriterien**: Jeder alte Testfall, dessen Verhalten nach diesem Dokument noch gilt, hat im Neubau eine Entsprechung; Fälle, die durch Entscheidungen hier wegfallen (z. B. künstliche Varianten, internes Rating), werden in einer Liste mit Grund festgehalten.
- Kleinere bekannte Fehler aus der Übergabe sind in 9.3/9.4 eingearbeitet und bekommen je einen Test.

## 11. Zahlen (Konfiguration an einer Stelle)

| Parameter | Wert |
|---|---|
| TRAP_BEFORE_MAX_CP | 100 |
| TRAP_GAIN_MIN_CP | 150 |
| TRAP_GAP_MIN_CP | 150 |
| MIN_OWN_MOVES / MAX_OWN_MOVES | **2** / 6 |
| MOVE_SHARE_MIN | 0,03 |
| PATH_PROB_MIN | 0,005 |
| MAX_NODES | 1500 |
| MAX_PLY | 20 (bis Zug 10) |
| DEPTH / VARIANT_DEPTH | 20 / 14 |
| PLAYABLE_MARGIN_CP | 50 |
| KEY_SHARE_MIN / KEY_RATIO_MIN | 0,5 / 1,5 |
| LINE_SHARE_MIN | 0,05 |
| SIMILAR_PER_PATTERN | 5 |
| MOTIF_MAX_PLY / MOTIF_MAX_PER_ENTRY | 30 / 100 |
| Explorer-Rating Gegner / eigene Rückfallzüge | 1200 / 2000, 2200, 2500 |
| Puzzle-Rating | 1200–1400 |
| Fehler (Meine Fehler) | Verlust > 0,10 |
| Browser-Engine | MultiPV 2, Tiefe 12, ≤ 2 s |

## 12. Einführung

- Der alte Stand bleibt als Git-Tag `alt-v1` erhalten *(Claudes Entscheidung)*.
- Der Neubau entsteht auf dem Branch `neubau` und ersetzt `main`, sobald das **Mindestpaket** läuft: Training, Pakete, Migration, Startschutz, Aussehen, und die Pakete für die 6 Repertoire-Eröffnungen sind erzeugt. Analyse und Meine Fehler dürfen danach folgen *(Claudes Entscheidung nach Prüfer-Hinweis, weil die alte App auf Tobias' iPhone gerade nicht startet)*.
- Die Notfall-Version der alten App ist eine getrennte, optionale Aufgabe (eigene Sitzung). Der Neubau hängt nicht von ihr ab: Er liest die alten Daten direkt, und der Browser lädt einen neuen `sw.js` unabhängig vom alten Service Worker.
- Nach dem Wechsel: einmal auf Tobias' iPhone prüfen, dass der Lernstand übernommen wurde.

## 13. Dem Umsetzer überlassen

- Technik der Oberfläche (ob mit kleinem UI-Framework oder ohne), Aufteilung in Module und Dateien, IndexedDB-Schema im Detail, Workflow-Aufbau im Detail.
- Genaues Layout, Farben, Symbole der Bewertungskategorien.
- Slug-Format der Katalog-Einträge, Python-Version im Workflow, genaue Stockfish-Version.
- Reihenfolge der Umsetzung (kommt in den Plan `tasks/plan.md`).
