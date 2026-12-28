# Neubau – Aufgabenliste

Details, Schnittstellen und Tests je Aufgabe: `tasks/plan.md`. Design: `docs/superpowers/specs/2026-12-05-neubau-design.md`.

## Phase 0 – Werkzeuge
- [x] Task 0: Arbeitsumgebung (Node 22 lokal, nach Erlaubnis) und leeres Gerüst

## Phase 1 – Vertrag
- [x] Task 1: Kartenformat v2, IDs, Schema
- [x] Task 2: Invarianten-Prüfer und Katalog

## Phase 2 – Generator
- [x] Task 3: Engine, Explorer, Eröffnungsliste
- [x] Task 4: Eröffnungsbaum und eigene Züge
- [x] Task 5: Fallen (bestrafen, vermeiden)
- [x] Task 6: Schlüsselzüge mit 2–6 eigenen Zügen
- [x] Task 7: Linien
- [x] Task 8: Ähnliche Stellungen + Messlauf Italian Game
- [x] Task 9: Motive mit Vorspiel
- [x] Task 10: Pakete, Index, CLI (+ erstes echtes Paket)
- [x] Task 11: Workflow „Karten erzeugen“

### Checkpoint A: Generator
- [x] pytest grün, Paket italian-game-white ohne Verstöße, Messlauf dokumentiert

## Phase 3 – App-Kern
- [x] Task 12: App-Hülle, Gestaltungssystem, Grundbausteine
- [x] Task 13: Speicher, Einstellungen, Sicherung
- [x] Task 14: Pakete laden, Eröffnungs-Katalog, erster Start
- [x] Task 15: Sitzungsplanung, Benotung, Fortschritt
- [x] Task 16: Kartenlogik (CardSession)
- [x] Task 17: Stockfish im Browser, Bedrohung, Notation
- [x] Task 18: Trainingsbildschirm
- [x] Task 19: Heute
- [x] Task 20: Einstellungen und Daten

### Checkpoint B: Training läuft
- [x] Ganze Sitzung im Browser spielbar, alle Tests grün, Screenshots angesehen

## Phase 4 – Betrieb
- [x] Task 21: Übernahme alter Daten
- [x] Task 22: Startschutz, Service Worker, Update-Hinweis
- [x] Task 23: Auslieferung und Ende-zu-Ende-Tests

### Checkpoint C: Mindestpaket fertig
- [x] Alles grün, Screenshots abgenommen
- [x] Tobias' OK → Merge nach main, Push (6.12.); Karten für 6 Repertoire-Eröffnungen: wartet auf Secret LICHESS_TOKEN
- [ ] Lernstand-Übernahme auf Tobias' iPhone geprüft

## Phase 5 – Analyse und Meine Fehler
- [x] Task 24: chess.com-Partien laden
- [x] Task 25: Zugbewertung, Genauigkeit, Partieanalyse
- [x] Task 26: Analyse-Bildschirm
- [x] Task 27: Wiederholte Fehler → Karten
- [x] Task 28: Abnahme gegen alte Tests

### Checkpoint D: Fertig
- [ ] Unabhängiger Review, Funde behoben, Tobias' OK, Merge + Push

## Offen: Oberfläche
- [x] Felder immer markieren, sobald etwas erklärt wird (erledigt 18.12.2026, Sprechblase nach dem Lösen und „Jetzt du“; Warum?-Blatt über „Am Brett zeigen“): Jede Erklärung zur Karte (Gambis Sprechblase nach dem Lösen, „Jetzt du – spiel es selbst nach“, das Blatt „Warum?“, Drohungen) markiert die genannten Felder und Züge auf dem sichtbaren Brett, nicht nur „Am Brett zeigen“. Wunsch von Tobias, 18.12.2026: Am Ende der Karte waren in den Erklärungen keine Felder markiert. Bausteine: `movesInText` und `squaresInText` (`app/src/core/explainMoves.ts`), `buildWalk` (`app/src/ui/explainWalk.ts`), Board-Props `arrows` und `focus`.

## Offen: Erklärungen (Tobias, 28.12.2026)
- [x] (28.12.2026, `docs/oberflaeche-verlauf.md` „Erklärung zum Durchklicken“) Zweit- und drittbesten Zug zeigen: Am Ende der Karte auch diese Züge nennen und auf dem Brett zeigen, wenn sie ähnlich gut sind wie die Lösung, mit einem kurzen Satz, warum. Sind sie deutlich schlechter, nicht zeigen.
  - Vorhanden: `playable` in der Karte (höchstens 0,5 Bauern schlechter, `PLAYABLE_MARGIN_CP`), wird beim Spielen schon als „spielbar“ angenommen, am Ende aber nicht gezeigt. Prüfen, ob dort die besten zwei stehen und in welcher Reihenfolge.
  - Fertig, wenn: Karten mit ähnlich guten Zügen zeigen höchstens zwei weitere, Karten ohne solche Züge bleiben wie bisher.
- [ ] Stimme für die Sätze zu den guten Zügen aufnehmen: `record_voice.py --texts` nimmt sie mit auf, vorher Kontingent prüfen (`--count`).
- [ ] Schwache Erklärungen verbessern: Karten durchgehen und Texte neu schreiben, die nicht sagen, warum der Zug gut ist oder warum ein ähnlich guter Zug nicht die Lösung ist. Jede Aussage an der Stellung prüfen (`generator/CLAUDE.md`).
  - Zuerst eine Liste der schwachen Texte. Beispiele von Tobias helfen: Karte und was daran unklar war.
