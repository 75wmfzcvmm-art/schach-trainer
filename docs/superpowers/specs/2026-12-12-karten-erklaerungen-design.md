# Karten-Erklärungen: warum gerade dieser Zug? (12.12.2026)

**Ziel:** Jede Karte erklärt, warum der Zug hier richtig ist: was in den nächsten Zügen passiert (Zukunft) und, wo es hilft, was bei einer ähnlichen Karte anders ist. Von Tobias freigegeben: erst Italienisch (Weiß), danach alle Eröffnungen über Nacht.

**Nicht-Ziele:** keine neuen Karten, keine geänderten Lösungen, keine neuen IDs, kein neues Paketformat.

**Ansätze:** (a) feste Regeln + Stockfish, gewählt: nachprüfbar, billig; (b) freie KI-Texte: teurer, öfter falsch; (c) nur Vergleichssatz: erklärt ruhige Züge nicht. Wo (a) keinen Grund findet, schreibt Claude den Text selbst und prüft ihn an der Stellung.

**Regeln**
- Höchstens drei kurze Sätze, höchstens 300 Zeichen, deutsch, „du“.
- Zukunft: Drohung des Gegners (Nullzug-Analyse), Gründe aus `notes.reasons`, nächster eigener Zug der Lösung.
- „Am Ende gewinnst du …“ nur, wenn das Plus auch nach dem Zurückschlagen bleibt und Stockfish zustimmt.
- Vergleich nur, wenn der Zug der ähnlichen Karte hier unmöglich oder mindestens `NOTE_WARN_CP` schlechter ist (oder umgekehrt). Genannt werden nur Felder, die sich wirklich unterscheiden.
- Linien: an welcher Stelle der Gegner anders spielt als in den Nachbarlinien, und die Antwort darauf.
- Handtexte liegen in `data/explain/<slug>.json` (Schlüssel: Karten-ID, mit erstem Lösungszug) und überleben ein Neuerzeugen.
- Befehl `python -m generator explain --entry <slug> | --all`: ändert nur `explain`, prüft das selbst, schreibt atomar, aktualisiert den Index.

## Stand
Reihenfolge: Logik → Italienisch Weiß → Rest. Nichts committen.

- [x] Logik und Tests (`generator/why.py`, `tests/gen/test_why.py`)
- [x] italian-game-white
- [x] caro-kann-defense-advance-variation-white
- [x] caro-kann-defense-black
- [x] french-defense-advance-variation-white
- [x] french-defense-black
- [x] italian-game-black
- [x] kings-indian-defense-black
- [x] london-system-white
- [x] queens-gambit-declined-black
- [x] queens-gambit-white
- [x] scandinavian-defense-black
- [x] scotch-game-white
- [x] sicilian-defense-alapin-variation-white
- [x] sicilian-defense-black
- [x] slav-defense-black
- [x] vienna-game-white
- [x] Abschluss: pytest, check, vitest (public-packs, motif-data), generator/CLAUDE.md, Wecker löschen

Arbeitsweise je Eröffnung: `python -m generator explain --entry <slug>` nennt am Ende die IDs ohne klaren Grund. Für diese Karten Text von Hand in `data/explain/<slug>.json` schreiben (Fakten an der Stellung prüfen), Befehl noch einmal laufen lassen, `generator check`, hier abhaken. Stimme „Jofra“: wartet auf Tobias (Voice-ID, Schlüssel, Freigabe der Zeichen).
