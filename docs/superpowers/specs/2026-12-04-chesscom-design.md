# chess.com-Anbindung: Fehler-Karten und Analysemodus – Design

Stand: 4.12.2026 · Status: zur Freigabe durch Tobias

## Absicht

Tobias (und jeder andere Nutzer) gibt seinen chess.com-Namen ein. Die App
1. findet **Fehler, die er wiederholt macht**, und macht daraus Karteikarten
   (neuer Kartentyp „Meine Fehler“), damit er sie gezielt abtrainiert;
2. bietet einen **Analysemodus**: eine der letzten Partien auswählen, jeder Zug
   wird mit Stockfish verglichen und wie bei chess.com bewertet.

Warum: Die bisherigen Karten kommen aus Statistik (Lichess-Datenbank). Eigene,
wiederkehrende Fehler sind das, was ihn tatsächlich Punkte kostet.

## Ziele

- Funktioniert für jeden Nutzer nur mit chess.com-Benutzernamen, ohne Mac.
- Fehler-Karten verhalten sich wie alle anderen Karten (Wiederholung, Weg zur
  Stellung, Variantenname, Bedrohung nach Fehlzug, Selbst nachspielen).
- Analysemodus mit chess.com-ähnlicher Zugbewertung und Genauigkeit.

## Nicht-Ziele (vorerst)

- Kein Login/OAuth bei chess.com (nur per Antragsformular erhältlich; der
  öffentliche Name genügt).
- Keine Erkennung „gleiches Motiv“ (z. B. übersehene Gabeln) – nur gleiche Stellung.
- Kein Lichess-Import (später leicht nachrüstbar).
- Kein eigener Server – außer der Vermittler wird nötig (siehe Ansätze).

## Anti-Ziele

- Keine Daten des Nutzers verlassen das Gerät (außer der Abruf bei chess.com).
- Die chess.com-API nicht belasten: Anfragen nacheinander, nie parallel
  (parallele Anfragen führen laut chess.com zu 429), Ergebnisse zwischenspeichern.
- Keine Bewertung als „exakt wie chess.com“ ausgeben – die Umrechnung ist geheim.

## Ansätze (entschieden: 1, mit 3 als Rückfall)

1. **Alles in der App (gewählt).** PWA ruft `api.chess.com/pub` direkt ab,
   Stockfish 19 lite (WASM) läuft im Browser. Für jeden nutzbar, kein Server.
   Risiko: CORS-Sperre bei Monatsarchiven (in Foren berichtet).
2. Über den Mac-Generator – verworfen: nur für Tobias, Analysemodus nicht unterwegs.
3. **Wie 1 plus Vermittler** (z. B. Cloudflare Worker, der nur weiterreicht) –
   nur falls der CORS-Test (`/schach-trainer/cors-test.html`) auf dem iPhone scheitert.

## Entscheidungen von Tobias

- Fehler-Auswahl: **nur wiederholte Fehler** (Option C).
- Zeitraum: **die letzten 30 Partien** (Standard, einstellbar).
- Analysemodus: zusätzlich, für eine ausgewählte Partie.

## Design

### Einstellungen (neu)
- chess.com-Benutzername (Text, klein geschrieben gespeichert).
- Anzahl Partien: Standard 30 (10–200).
- „Bullet ausschließen“: Standard aus. *(meine Entscheidung)*
- Kartentyp „Meine Fehler“ in der Kartentyp-Auswahl, Standard an.

### Partien laden
- `GET /pub/player/{name}/games/archives` → Monatsliste; vom neuesten Monat
  rückwärts `GET {archiv}` nacheinander, bis N Partien gesammelt sind.
- Nur Standard-Schach (`rules == "chess"`, kein `initial_setup` abweichend), ggf. ohne Bullet.
- Eigene Farbe über `white.username`/`black.username` (Groß/Klein ignorieren).
- Partien (PGN, URL, Datum, Gegner, Ergebnis, `time_class`, `accuracies`) in
  IndexedDB zwischenspeichern; Neu-Laden holt nur fehlende Monate/Partien.

### Teil 1: Wiederholte Fehler → Karten
1. Für jede Partie alle Stellungen **vor eigenen Zügen** sammeln (Schlüssel: EPD).
2. Stellungen behalten, die in **≥ 2 verschiedenen Partien** vorkommen.
3. Nur diese mit Stockfish bewerten (Bestzug + Bewertung, MultiPV 2), dazu je
   Partie die Bewertung nach dem tatsächlich gespielten Zug.
4. Karte, wenn in mindestens einer Partie der gespielte Zug **Fehler oder Patzer**
   war (Verlust erwarteter Punkte ≥ 0,10, siehe Bewertung).
5. Karte (`type: "my_mistake"`):
   - `fen` = Stellung, `history` = Züge aus der (ersten) Partie bis dorthin,
   - `solution` = Bestzug, verlängert entlang der Stockfish-Hauptvariante, solange
     der eigene Bestzug eindeutig ist (Abstand zum Zweitbesten ≥ 100 cp), höchstens
     3 eigene Züge,
   - `variation` = letzter benannter Eröffnungsname entlang `history` (aus `openings.json`),
   - `gameUrl` = erste betroffene Partie; zusätzlich Liste aller betroffenen Partien
     und der falsch gespielte Zug („Du hast hier 2× Lc4 gespielt“).
   - Neue Analyse ersetzt Karten mit gleicher Stellung, Lernstand bleibt (id = Hash aus EPD).
6. Fortschrittsanzeige während Laden und Analyse; abbrechbar.

Hinweis: Bei 30 Partien wiederholen sich fast nur Eröffnungsstellungen – es
können anfangs nur wenige Karten sein. Das ist erwartet und wird nach dem Lauf angezeigt
(„3 wiederholte Fehler in 30 Partien gefunden“).

### Teil 2: Analysemodus
- Neuer Reiter „Analyse“: Liste der geladenen Partien (Datum, Gegner, Farbe,
  Ergebnis, Bedenkzeit).
- Antippen startet die Analyse aller Züge (Fortschrittsleiste; Ergebnis wird je
  Partie gespeichert, zweites Öffnen ist sofort da).
- Ansicht: Brett, Bewertungsbalken, Zugliste mit Symbolen, Genauigkeit beider
  Spieler, Zähler je Kategorie.
- Navigation: vor/zurück, „Nächster Fehler“, „Bester Zug“ (Pfeil + Text wie bei
  der Bedrohungsanzeige), an Fehlerstellen „Nochmal versuchen“ (Zug eingeben,
  Rückmeldung) und „Als Karte speichern“ (Karte `my_mistake` auch bei einmaligem Fehler).

### Bewertung (an chess.com angelehnt)
- Gewinnchance aus Stockfish-Wert (Sicht des Ziehenden), Lichess-Formel:
  `W(cp) = 1 / (1 + exp(-0.00368208 · cp))`; Matt = 1 bzw. 0.
- Verlust = W(vor dem Zug, Bestzug) − W(nach dem gespielten Zug).
- Grenzen (von chess.com veröffentlicht): Bester = Bestzug, Exzellent ≤ 0,02,
  Gut ≤ 0,05, Ungenauigkeit ≤ 0,10, Fehler ≤ 0,20, Patzer > 0,20.
- Sonderfälle *(meine Annäherung, chess.com-Regeln sind nicht offen)*:
  - Buch: Stellung nach dem Zug steht in `openings.json`.
  - Brillant (!!): Verlust ≤ 0,02 und Zug opfert eine Figur (eigenes Material
    nach der besten Antwort ≥ 2 Bauerneinheiten weniger), Stellung danach nicht verloren.
  - Großartig (!): einziger guter Zug (Zweitbester verliert ≥ 0,10).
  - Verpasst (✗): Fehler/Patzer direkt nach einem Fehler/Patzer des Gegners.
- Genauigkeit: Lichess-Methode (veröffentlicht); zusätzlich die chess.com-Genauigkeit
  anzeigen, wenn die API sie liefert. Hinweis in der App: „Bewertung angelehnt an chess.com“.
- Stockfish im Browser: Tiefe 12 je Stellung (wie bisher), Zeitlimit je Zug 2 s.

## Erster Schritt vor dem Bauen

CORS-Test auf dem iPhone (`cors-test.html`). Ergebnis entscheidet Ansatz 1 oder 3.

## Dem Umsetzer überlassen
- Aufteilung in Dateien/Module, IndexedDB-Schema, genaues UI-Layout.
- Symbole und Farben der Kategorien.
- Zwischenspeicher-Strategie für Analysen.
