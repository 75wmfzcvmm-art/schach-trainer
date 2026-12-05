# Neubau – Aufgabenliste

Details, Schnittstellen und Tests je Aufgabe: `tasks/plan.md`. Design: `docs/superpowers/specs/2026-12-05-neubau-design.md`.

## Phase 0 – Werkzeuge
- [ ] Task 0: Arbeitsumgebung (Node 22 lokal, nach Erlaubnis) und leeres Gerüst

## Phase 1 – Vertrag
- [ ] Task 1: Kartenformat v2, IDs, Schema
- [ ] Task 2: Invarianten-Prüfer und Katalog

## Phase 2 – Generator
- [ ] Task 3: Engine, Explorer, Eröffnungsliste
- [ ] Task 4: Eröffnungsbaum und eigene Züge
- [ ] Task 5: Fallen (bestrafen, vermeiden)
- [ ] Task 6: Schlüsselzüge mit 2–6 eigenen Zügen
- [ ] Task 7: Linien
- [ ] Task 8: Ähnliche Stellungen + Messlauf Italian Game
- [ ] Task 9: Motive mit Vorspiel
- [ ] Task 10: Pakete, Index, CLI (+ erstes echtes Paket)
- [ ] Task 11: Workflow „Karten erzeugen“

### Checkpoint A: Generator
- [ ] pytest grün, Paket italian-game-white ohne Verstöße, Messlauf dokumentiert

## Phase 3 – App-Kern
- [ ] Task 12: App-Hülle, Gestaltungssystem, Grundbausteine
- [ ] Task 13: Speicher, Einstellungen, Sicherung
- [ ] Task 14: Pakete laden, Eröffnungs-Katalog, erster Start
- [ ] Task 15: Sitzungsplanung, Benotung, Fortschritt
- [ ] Task 16: Kartenlogik (CardSession)
- [ ] Task 17: Stockfish im Browser, Bedrohung, Notation
- [ ] Task 18: Trainingsbildschirm
- [ ] Task 19: Heute
- [ ] Task 20: Einstellungen und Daten

### Checkpoint B: Training läuft
- [ ] Ganze Sitzung im Browser spielbar, alle Tests grün, Screenshots angesehen

## Phase 4 – Betrieb
- [ ] Task 21: Übernahme alter Daten
- [ ] Task 22: Startschutz, Service Worker, Update-Hinweis
- [ ] Task 23: Auslieferung und Ende-zu-Ende-Tests

### Checkpoint C: Mindestpaket fertig
- [ ] Alles grün, Screenshots abgenommen
- [ ] Tobias' OK → Merge nach main, Push, Karten für 6 Repertoire-Eröffnungen erzeugen
- [ ] Lernstand-Übernahme auf Tobias' iPhone geprüft

## Phase 5 – Analyse und Meine Fehler
- [ ] Task 24: chess.com-Partien laden
- [ ] Task 25: Zugbewertung, Genauigkeit, Partieanalyse
- [ ] Task 26: Analyse-Bildschirm
- [ ] Task 27: Wiederholte Fehler → Karten
- [ ] Task 28: Abnahme gegen alte Tests

### Checkpoint D: Fertig
- [ ] Unabhängiger Review, Funde behoben, Tobias' OK, Merge + Push
