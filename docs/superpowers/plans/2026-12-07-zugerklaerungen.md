# Zug-Erklärungen, Varianten ansehen, Bewertungsbalken – Umsetzungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Jeder Zug jeder Linie bekommt eine nachprüfbare Erklärung samt Warnungen, jede Variante lässt sich im Eröffnungsfenster ansehen, und neben dem Brett steht dauerhaft ein Bewertungsbalken.

**Architecture:** Der Python-Generator erzeugt je Eröffnung eine Datei `app/public/notes/<slug>.json` aus den Linien-Karten des Pakets (Regeln mit python-chess, Warnungen mit Explorer + Stockfish, alles aus dem vorhandenen Cache). Der Index trägt einen Prüfwert der Datei; die App lädt sie wie Pakete ins Gerät. Die App zeigt die Texte in einer neuen Variantenansicht und im Training; der Bewertungsbalken nutzt den vorhandenen Stockfish-Worker mit eigenem Zwischenspeicher.

**Tech Stack:** Python 3 + python-chess + Stockfish (Generator), Preact + chessground + chess.js + Stockfish-WASM (App), vitest, Playwright, pytest.

**Spec:** `docs/superpowers/specs/2026-12-07-zugerklaerungen-design.md`

## Global Constraints

- Oberflächentexte deutsch, „du“, kurz; Züge in deutscher Notation (S, L, T, D, K) mit Zugnummer („4.c3“, „3…Lc5“).
- Keine Aussage, die nicht am Brett nachgeprüft ist; was nicht sicher erkannt wird, bleibt weg. Höchstens zwei Gründe je Zug, höchstens zwei Warnungen je Stellung.
- Kartenformat bleibt v4; Index bleibt Version 2 (neues optionales Feld `notes`).
- Keine neuen Abhängigkeiten.
- Bewertung darf das Training nicht bremsen: eigener Zwischenspeicher je Stellung, veraltete Ergebnisse verwerfen, Fehler der Engine blenden nur den Balken aus.
- Tests: Unit (vitest/pytest) + Ende-zu-Ende auf `chromium-phone` und `iphone-webkit`. Hochladen nur nach Rückfrage. `.env` nie committen.

## Review Focus

1. Gleiche Stellung über verschiedene Zugfolgen (Zugumstellung): Schlüssel ist EPD+Zug; der Text darf nicht vom Vorzug abhängen. Darum speichert die Datei nur `san` + `why`, und die App setzt „Auf X antwortest du mit Y“ aus dem Vorzug zusammen (Test in Task 4 und 5).
2. Linien mit Schwarz (erster Zug ist der weiße Vorzug `setupMove`): auch dieser Zug bekommt eine Erklärung, die Variante beginnt bei 1.e4 (Test in Task 2).
3. Engine im Browser fehlt oder ist langsam: Training läuft ohne Balken weiter, kein Fehlerdialog (Test in Task 1).
4. Eröffnung ohne Erklärungsdatei (12 Eröffnungen, alter Index ohne `notes`): kein Abruf, Abschnitt „Varianten ansehen“ fehlt, Training ohne Zugtexte (Test in Task 4).
5. Illegale Züge in den Daten: Generator wirft statt Unsinn zu schreiben (wie `san_de`), die App zeigt dann nichts (Test in Task 2).

---

### Task 1: Bewertungsbalken im Training

**Files:**
- Create: `app/src/core/evaluate.ts`, `app/test/evaluate.test.ts`
- Modify: `app/src/core/config.ts` (EVAL), `app/src/core/settings.ts` (`evalBar`), `app/src/ui/screens/Settings.tsx`, `app/src/ui/screens/Train.tsx`, `app/src/ui/training.ts`, `app/src/ui/theme/screens.css`
- Test: `app/test/evaluate.test.ts`, `app/test/train.test.tsx`, `app/test/settings-screen.test.tsx`

**Interfaces:**
- Produces: `interface Evaluation { whiteWin: number; text: string }`; `evaluationFrom(lines: EngineLine[], fen: string): Evaluation`; `makeEvaluator(analyse: (fen: string) => Promise<EngineLine[]>): (fen: string) => Promise<Evaluation>`; `TrainDeps.evaluate?(fen: string): Promise<Evaluation>`; `Settings.evalBar: boolean` (Standard `true`); `EVAL = { depth: 14, movetimeMs: 500 }`.

- [ ] **Step 1: Failing tests** – `evaluationFrom`: Weiß am Zug cp 50 → `text "+0,5"`, `whiteWin > 0.5`; Schwarz am Zug cp 50 → `"-0,5"`, `whiteWin < 0.5`; Matt in 2 für Schwarz am Zug → `"-M2"`; Mattstellung (Schwarz matt, keine Zeilen) → `whiteWin 1`, `"#"`; Patt → `0.5`, `"0,0"`. `makeEvaluator`: gleiche Stellung zweimal → `analyse` nur einmal aufgerufen. Train: mit `deps.evaluate` (liefert `{whiteWin: 0.7, text: "+1,2"}`) erscheint `role="meter"` mit Name `Bewertung +1,2`; ohne `evaluate` kein meter; `evaluate` wirft → kein meter, Karte bleibt spielbar. Settings: Schalter „Bewertungsbalken“ speichert `evalBar: false`.
- [ ] **Step 2: Run** `npx vitest run test/evaluate.test.ts test/train.test.tsx test/settings-screen.test.tsx` – Expected: FAIL (Modul fehlt / kein meter / kein Schalter).
- [ ] **Step 3: Implement** – `evaluationFrom` rechnet Sicht der Seite am Zug in Sicht von Weiß um (`winChance`, `evalText`); `makeEvaluator` mit `Map<string, Promise<Evaluation>>` (fehlgeschlagene Einträge wieder entfernen). Train: `<div class="board-row">` mit `EvalBar` links und Brett in `.grow`, nur wenn `deps.evaluate`; Effekt auf `view.fen` holt die Bewertung, verwirft veraltete (Token). `trainDeps` setzt `evaluate` nur bei `settings.evalBar` mit `engine.analyse(fen, { ...EVAL, multipv: 1 })`. Schalter „Bewertungsbalken“ (Hinweis „Zeigt neben dem Brett, wie die Stellung steht.“).
- [ ] **Step 4: Run** dieselben Tests + `npx tsc --noEmit` – Expected: PASS.
- [ ] **Step 5: Bildschirmfoto** Training im iphone-webkit-Projekt (Balken links, Brett nicht gequetscht), dann Commit `feat(app): Bewertungsbalken neben dem Brett im Training`.

### Task 2: Erklär-Regeln im Generator

**Files:**
- Create: `generator/notes.py`, `tests/gen/test_notes.py`
- Modify: `generator/config.py` (`NOTE_RATINGS = [1200, 1400, 1600]`, `NOTE_ALT_SHARE = 0.05`, `NOTE_WARN_CP = 60`), `generator/explain.py` (öffentliche Helfer nur falls nötig)

**Interfaces:**
- Consumes: `san_de`, `motif`, `VALUES`, `_worth_attacking`, `_hangs` aus `generator/explain.py`; `Explorer.moves`, `engine.analyse`, `eval_after`.
- Produces: `reasons(board: chess.Board, uci: str, future: list[str], prev: str | None) -> list[str]` (höchstens 2, ohne Zug, z. B. `["bereitet d4 vor"]`); `move_note(board, uci, future, prev) -> dict` = `{"san": "4.c3", "why": "bereitet d4 vor"}` (`why` darf fehlen); `warnings(board, main: str, future: list[str], explorer, engine, depth: int) -> list[str]`.

Regeln in dieser Rangfolge, jede nur, wenn am Brett nachgeprüft: Matt („setzt matt“) · Zurückschlagen, wenn `prev` auf dasselbe Feld schlug („schlägt zurück“) · Schlagen („schlägt den Bauern e5“) · Schach („gibt Schach“) · neuer Angriff auf lohnende Figur, gezogene Figur hängt nicht („greift den Springer c6 an“) · schwacher Punkt: gezogene Figur greift f7/f2 an, der nur vom König gedeckt ist („zielt auf den schwachen Punkt f7“) · deckt eine eigene angegriffene, vorher ungedeckte Figur („deckt den Bauern e4“) · Fesselung (wie `motif`) · Vorbereitung: der Bauernzug deckt ein Feld, auf das ein späterer eigener Bauernzug in `future` zieht („bereitet d4 vor“) · Rochade („bringt den König mit der Rochade in Sicherheit“) · Entwicklung: Leichtfigur verlässt ihr Ausgangsfeld („entwickelt den Springer“) · Zentrum: Bauer nach d4/e4/d5/e5 („besetzt das Zentrum“), Bauer greift d4/e4/d5/e5 an („kämpft um das Zentrum“) · öffnet einem eigenen Läufer/der Dame mindestens 3 neue Felder („öffnet dem Läufer f1 den Weg“) · nimmt einer gegnerischen Leichtfigur ein Feld, das sie vorher betreten konnte („nimmt dem Läufer c8 das Feld g4“).

Warnungen (nur eigene Züge, Alternativen mit Anteil ≥ `NOTE_ALT_SHARE` bei `NOTE_RATINGS`, ohne den Hauptzug): (a) Weg versperrt – die Alternative stellt eine Figur auf ein Feld, über das ein späterer eigener Zug in `future` (andere Figur) zieht: „Nicht 3.d3 – der Bauer steht dann dem Läufer f1 auf dem Weg nach c4 im Weg.“; (b) Widerlegung – Verlust ≥ `NOTE_WARN_CP`: „Nicht 4.Sxe5? – dann kommt 4…Dg5! mit Doppelangriff auf …“ bzw. „… – du verlierst den Springer.“ bzw. ohne Motiv/Material „Nicht 4.Sc3?! – danach steht Schwarz besser (Stockfish −0,8).“

- [ ] **Step 1: Failing tests** (`tests/gen/test_notes.py`, alle mit echten Stellungen, Engine/Explorer als Fakes):
  - Italienisch nach 3…Lc5, Zug c2c3, future `["d2d4"]` → `reasons == ["bereitet d4 vor"]`; `move_note(...)["san"] == "4.c3"`.
  - Nach 2…Sc6: f1c4 → enthält `"zielt auf den schwachen Punkt f7"` und `"entwickelt den Läufer"`.
  - 1.e4 vom Start → enthält `"besetzt das Zentrum"`.
  - Rochade e1g1 → `["bringt den König mit der Rochade in Sicherheit"]`.
  - Zurückschlagen: nach 4.d4 exd4, Zug c3d4 mit prev `e5d4` → beginnt mit `"schlägt zurück"`.
  - h3 gegen Lc8–g4 → enthält `"nimmt dem Läufer c8 das Feld g4"`.
  - Fried-Liver-Stellung (`FRIED`), g5f7 → enthält `"schlägt den Bauern f7"`, aber nicht „greift … an“ (Springer hängt).
  - Illegaler Zug → `ValueError`.
  - `warnings`: nach 1.e4 e5 2.Sf3 Sc6, Hauptzug f1c4, Explorer-Fake mit d2d3 (Anteil 0.2), future `["f1c4"]` → `["Nicht 3.d3 – der Bauer steht dann dem Läufer f1 auf dem Weg nach c4 im Weg."]`; Blackburne-Stellung (`AFTER_ND4`), Hauptzug f3d4, Fake-Engine bewertet f3e5 mit −300 und widerlegt mit d8g5 → Text beginnt mit `"Nicht 4.Sxe5? – dann kommt 4…Dg5!"`; Alternative mit Anteil 0.01 → keine Warnung.
- [ ] **Step 2: Run** `.venv/bin/python -m pytest tests/gen/test_notes.py -q` – Expected: FAIL (Modul fehlt).
- [ ] **Step 3: Implement** `generator/notes.py` nach obigen Regeln; Texte über `san_de` (wirft bei illegalen Zügen).
- [ ] **Step 4: Run** `.venv/bin/python -m pytest tests/gen -q` – Expected: alle PASS.
- [ ] **Step 5: Commit** `feat(generator): Erklär-Regeln und Warnungen je Zug`.

### Task 3: Erklärungsdatei je Eröffnung

**Files:**
- Modify: `generator/notes.py` (`build_notes`), `generator/cli.py` (Befehl `notes`), `generator/packs.py` (`update_index` mit Feld `notes`), `app/src/core/types.ts` (`PackIndexEntry.notes?: string`)
- Create: `app/public/notes/<slug>.json` für die 4 fertigen Eröffnungen
- Test: `tests/gen/test_notes.py`, `tests/gen/test_packs.py`

**Interfaces:**
- Produces: `build_notes(pack: dict, explorer, engine, depth: int) -> dict` =
  `{"version": 1, "entry": slug, "variations": [{"name": str, "moves": [uci, …]}], "notes": {"<epd> <uci>": {"san": str, "why"?: str, "warn"?: [str]}}}`;
  Varianten = je `variation` der Linien-Karten die wahrscheinlichste Linie (Produkt der Explorer-Anteile der Gegnerzüge bei `OPPONENT_RATINGS`), Reihenfolge nach Wahrscheinlichkeit; Linienzüge = `[setupMove] + solution` ab Grundstellung; Warnungen nur an Stellungen, in denen die Eröffnungsseite am Zug ist. Linien in Wahrscheinlichkeitsreihenfolge verarbeiten, erster Eintrag je Schlüssel gewinnt.
  CLI: `python -m generator notes (--entry SLUG | --all) [--packs DIR] [--out DIR]` (Standard `app/public/packs`, `app/public/notes`), überspringt Eröffnungen ohne Paket, aktualisiert danach den Index.
  `update_index(out_dir, catalog, openings=None, notes_dir=None)`: `notes_dir` Standard `Path(out_dir).parent / "notes"`; existiert `<slug>.json` dort, bekommt der Eintrag `"notes": <sha256>`.

- [ ] **Step 1: Failing tests** – `build_notes` mit Beispielpaket (zwei Linien, eine mit Schwarz-Vorzug) und Fakes: jede Halbzug-Stellung jeder Linie hat einen Schlüssel; Variante mit höherer Wahrscheinlichkeit steht vorn; `moves[0] == "e2e4"` bei der Schwarz-Linie; Warnungen nur bei Zügen der Eröffnungsseite. `update_index`: mit `notes/italian-game-white.json` → Feld `notes` (64 Zeichen), ohne → kein Feld.
- [ ] **Step 2: Run** `.venv/bin/python -m pytest tests/gen -q` – Expected: FAIL.
- [ ] **Step 3: Implement** `build_notes`, CLI, `update_index`; App-Typ ergänzen.
- [ ] **Step 4: Run** pytest – Expected: PASS. Dann erzeugen: `.venv/bin/python -m generator notes --entry <slug>` für italian-game-white, sicilian-defense-alapin-variation-white, french-defense-advance-variation-white, caro-kann-defense-black (Hintergrund, Log in den Scratchpad). Expected: vier Dateien, Index mit `notes`.
- [ ] **Step 5: Schachliche Stichprobe** – je Eröffnung 15 Texte + alle Warnungen lesen; falsche Aussage → Regel korrigieren mit neuem Test (RED→GREEN), neu erzeugen. Commit `feat(generator): Erklärungsdateien je Eröffnung` + Daten.

### Task 4: Variantenansicht im Eröffnungsfenster

**Files:**
- Create: `app/src/data/notes.ts`, `app/src/ui/components/VariationViewer.tsx`, `app/test/notes.test.ts`, `app/test/variation-viewer.test.tsx`
- Modify: `app/src/data/packs.ts` (Erklärungen beim Aktivieren/Aktualisieren mitladen), `app/src/ui/screens/Openings.tsx` (Abschnitt „Varianten ansehen“), `app/src/ui/theme/screens.css`, `app/e2e/helpers.ts`, `app/e2e/app.spec.ts`, `app/vite.config.ts` (Notes nicht vorab cachen, wie Pakete)

**Interfaces:**
- Consumes: `Evaluation`/`makeEvaluator` (Task 1), Datei aus Task 3, `PackIndexEntry.notes`.
- Produces: `interface MoveNote { san: string; why?: string; warn?: string[] }`; `interface Notes { version: 1; entry: string; variations: { name: string; moves: string[] }[]; notes: Record<string, MoveNote> }`; `noteKey(fen: string, uci: string): string` (erste 4 FEN-Felder + " " + uci); `loadNotes(slug: string, hash?: string): Promise<Notes | null>` (Gerät zuerst; bei anderem/fehlendem gespeicherten Prüfwert und gegebenem `hash` abrufen und speichern; offline gespeicherte Fassung); `noteSentence(note: MoveNote, prev: MoveNote | undefined, mine: boolean): string` – eigener Zug mit Vorzug: „Auf 3…Lc5 antwortest du mit 4.c3: bereitet d4 vor.“, Gegnerzug: „3…Lc5: entwickelt den Läufer.“, ohne `why`: „Auf 3…Lc5 antwortest du mit 4.c3.“ / „3…Lc5.“; `VariationViewer({ notes, color, evaluate?, onClose })`.

- [ ] **Step 1: Failing tests** – `noteKey` ignoriert Zugzähler; `noteSentence` alle vier Fälle; `loadNotes`: abrufen + speichern, zweiter Aufruf mit gleichem Hash ohne Abruf, offline → gespeicherte Fassung, ohne Hash und ohne Speicher → `null`. Viewer: Liste zeigt Variantennamen (gekürzt ohne Eröffnungsnamen); Antippen → Brett, „0/N“; „Nächster Zug“ → Text des ersten Zugs; bei einem Zug mit `warn` erscheint „Vorsicht“ mit dem Warnsatz; „Abspielen“ läuft durch. Openings: mit `e.notes` erscheint „Varianten ansehen“, ohne nicht. E2E: Italienisch öffnen → „Varianten ansehen“ → erste Variante → „Nächster Zug“ → Erklärungstext sichtbar (Fixture-Datei über `servePacks`).
- [ ] **Step 2: Run** vitest der neuen Dateien – Expected: FAIL.
- [ ] **Step 3: Implement** – Ansicht im `Sheet`, echtes `Board` (nur ansehen) mit `EvalBar`, ⏮ ◀ Position ▶ ⏭, „Abspielen“ (3 s je Zug), Sprechblase mit Satz und Warnungen.
- [ ] **Step 4: Run** vitest + tsc + Build + `npx playwright test` – Expected: PASS. Bildschirmfoto der Ansicht (iphone-webkit).
- [ ] **Step 5: Commit** `feat(app): Varianten mit Erklärungen ansehen`.

### Task 5: Erklärungen im Training

**Files:**
- Modify: `app/src/ui/screens/Train.tsx`, `app/src/ui/training.ts`
- Test: `app/test/train.test.tsx`

**Interfaces:**
- Consumes: `noteKey`, `noteSentence`, `loadNotes` (Task 4).
- Produces: `TrainDeps.note?(fen: string, uci: string): MoveNote | undefined`.

- [ ] **Step 1: Failing test** – Linien-Karte, `deps.note` liefert für den ersten eigenen Zug `{san: "2.Sf3", why: "entwickelt den Springer"}` und für den Vorzug `{san: "1…e5"}` → nach dem richtigen Zug enthält die Sprechblase „Auf 1…e5 antwortest du mit 2.Sf3: entwickelt den Springer.“; bei anderen Kartenarten unverändert.
- [ ] **Step 2: Run** `npx vitest run test/train.test.tsx` – Expected: FAIL.
- [ ] **Step 3: Implement** – nach richtigem eigenen Zug in Linien-Karten `noteSentence(deps.note(before, shown), deps.note(prevFen, prevUci), true)` zeigen (vor der Gegenantwort); `trainDeps` lädt die gespeicherten Erklärungen der aktiven Eröffnungen (`loadNotes(slug)` ohne Abruf) in eine Map.
- [ ] **Step 4: Run** alle Suites (vitest, tsc, Build, Playwright beide Projekte, pytest) – Expected: PASS.
- [ ] **Step 5: Commit** `feat(app): Gambi erklärt jeden Zug der Linien`.
