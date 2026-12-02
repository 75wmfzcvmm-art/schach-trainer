# Schach-Muster-Trainer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ein Python-Generator auf dem Mac erzeugt Karteikarten (Fallen, Schlüsselzüge, Motive, Varianten) zu einer Eröffnung; eine offline-fähige Web-App auf dem iPhone trainiert sie mit FSRS-Wiederholung.

**Architecture:** Zwei unabhängige Teile, verbunden nur über eine JSON-Aufgabendatei (Schema in Task 1). `generator/` (Python) liest Lichess-Daten, prüft mit Stockfish, exportiert Karten. `app/` (TypeScript, Vite, PWA) importiert die Datei in IndexedDB und plant Wiederholungen. Hosting der App über GitHub Pages.

**Tech Stack:** Python 3.14, python-chess ≥1.11, zstandard, requests, pytest · TypeScript, Vite, chess.js, chessground, ts-fsrs, idb-keyval, vitest · Stockfish (lokales Binary).

**Spec:** `docs/superpowers/specs/2026-12-02-schach-muster-trainer-design.md` → Design-Dokument https://claude.ai/artifact/QmPa3PPpScG8nrg9sAPs44

## Global Constraints

- UI-Sprache Deutsch; Code und Bezeichner Englisch.
- Jede Karte: mindestens 3 eigene Züge in der Lösung (Motiv, Falle bestrafen); Schlüsselzug-/Falle-vermeiden-Karten dürfen 1 Zug haben.
- Falle: Stellung vorher |eval| ≤ 100 cp; bester Antwortzug ≥ +150 cp und ≥ 150 cp besser als jeder andere Zug; Vorteil ≥ +150 cp am Ende der Lösung.
- Gegnerzug zählt im Baum ab 3 % Anteil; Baumtiefe bis Zug 15 (Ply 30).
- Stockfish Standard-Tiefe 20; alle Schwellen in `generator/config.py`, nicht im Code verstreut.
- „Geht nicht“-Anteil Standard 15 %, einstellbar 0–50 %.
- Neue Karten pro Tag Standard 10; „Falle vermeiden“ standardmäßig aus; Zeitmodus standardmäßig aus.
- Schlüsselzug: Meisterzug mit ≥ 50 % Anteil und ≥ 1,5× dem zweithäufigsten, Stockfish nicht > 50 cp schlechter als bester Zug. Züge innerhalb 50 cp vom besten = „spielbar, aber nicht das Muster“.
- Lichess-API-Token nur aus `.env` (`LICHESS_TOKEN`), nie im Code oder Repo; `.env` in `.gitignore`.
- Explorer-Anfragen: max. 1 pro Sekunde, Antworten in SQLite gecacht (`generator/cache.sqlite`).
- Repository öffentlich (GitHub Free) → Lizenz GPL-3.0 (wegen chessground). Aufgabendateien (`*.cards.json`) nicht ins Repo.
- Kein Server. App funktioniert nach erstem Laden offline.

## Review Focus

1. **Lichess-Puzzles beginnen mit dem Gegnerzug.** Das erste Element von `Moves` ist der Zug des Gegners, der die Aufgabe auslöst; die Karte muss ihn als `setupMove` vorspielen und das Brett aus Sicht der Seite danach drehen. Test in Task 3.
2. **Rochade und Umwandlung bei der Zugeingabe.** König zwei Felder ziehen = Rochade; Umwandlung fragt die Figur ab. UCI-Vergleich muss `e7e8q` und `e1g1` korrekt treffen. Test in Task 11.
3. **Neuer Import darf Lernstand nicht löschen.** Karten-IDs sind stabil (Hash aus FEN + Lösung), Re-Import ersetzt Inhalte, behält FSRS-Zustand. Test in Task 1 (ID) und Task 10 (Import).
4. **Eröffnung ohne Treffer.** Wenig gespielte Variante → Generator meldet „0 Fallen gefunden“ mit Grund und beendet sauber; App zeigt „Für diese Eröffnung noch keine Karten – Generator starten“ statt leerer Sitzung. Tests in Task 9 und Task 13.
5. **Doppelte Stellungen über Zugumstellungen.** Dieselbe Stellung über verschiedene Zugfolgen erzeugt nur eine Karte (gleiche ID). Test in Task 6.

---

## Dateistruktur

```
generator/
  __init__.py, __main__.py   CLI-Einstieg (Task 9)
  config.py                  alle Schwellen (Task 1)
  cards.py                   Card-Datenmodell, ID, JSON-Export (Task 1)
  openings.py                TSV-Eröffnungen laden (Task 2)
  puzzles.py                 Puzzle-DB filtern → Motiv-Karten (Task 3)
  engine.py                  Stockfish-Wrapper + FakeEngine (Task 4)
  explorer.py                Lichess-Explorer + Cache (Task 5)
  traps.py                   Fallen bestrafen/vermeiden (Task 6)
  keymoves.py                Schlüsselzüge (Task 7)
  variants.py                Kernfiguren, Varianten, geht/geht nicht (Task 8)
tests/                       pytest, Fixtures in tests/fixtures/
data/openings/*.tsv          Lichess chess-openings (CC0)
app/
  src/types.ts               Kartenschema in TS (Task 1)
  src/db.ts                  IndexedDB, Import/Export (Task 10)
  src/trainer.ts             Zustandsautomat einer Karte (Task 11)
  src/scheduler.ts           FSRS, Sitzungsaufbau (Task 12)
  src/rating.ts              internes Rating (Task 12)
  src/ui/*.ts                Bildschirme (Task 13)
  public/manifest.webmanifest, src/sw.ts   PWA (Task 10)
.github/workflows/pages.yml  Deployment (Task 14)
README.md                    Mac-Einrichtung (Task 14)
```

---

### Task 1: Kartenschema, IDs, Konfiguration

**Files:**
- Create: `generator/config.py`, `generator/cards.py`, `app/src/types.ts`, `tests/test_cards.py`, `pyproject.toml`, `.gitignore`, `LICENSE` (GPL-3.0)

**Interfaces:**
- Produces:
  - `CardType = Literal["trap_punish", "trap_avoid", "key_move", "motif"]`
  - `@dataclass Card(id: str, type: CardType, opening_eco: str, opening_name: str, fen: str, side: Literal["white","black"], setup_move: str | None, solution: list[str], playable: list[str], core_squares: list[str], base_id: str | None, works: bool, difficulty: int, source: str)` — `solution` UCI, abwechselnd eigener/gegnerischer Zug, beginnt mit eigenem Zug; `works=False` nur bei „geht nicht“-Varianten; `base_id` gesetzt bei Varianten.
  - `card_id(fen: str, solution: list[str]) -> str` — erste 12 Hex-Zeichen von SHA-1 über `epd(fen) + "|" + " ".join(solution)` (EPD ohne Zugzähler, damit Zugumstellungen gleich sind).
  - `write_cards(cards: list[Card], path: Path) -> None` / `read_cards(path) -> list[Card]` — Datei `{"version": 1, "generated": ISO-Datum, "cards": [...]}`.
  - `app/src/types.ts`: `interface Card` mit identischen Feldern in camelCase (`openingEco`, `setupMove`, `coreSquares`, `baseId`), `interface CardFile { version: 1; generated: string; cards: Card[] }`.
  - `config.py`: Konstanten aus „Global Constraints“ (`TRAP_BEFORE_MAX_CP=100`, `TRAP_GAIN_MIN_CP=150`, `TRAP_GAP_MIN_CP=150`, `MIN_OWN_MOVES=3`, `MAX_OWN_MOVES=6`, `MOVE_SHARE_MIN=0.03`, `MAX_PLY=30`, `DEPTH=20`, `PLAYABLE_MARGIN_CP=50`, `KEY_SHARE_MIN=0.5`, `KEY_RATIO_MIN=1.5`).

- [ ] **Step 1: Failing tests** — `test_card_id_stable_across_move_counters` (gleiche Stellung, andere Halbzug-/Zugzähler → gleiche ID), `test_card_id_differs_by_solution`, `test_roundtrip_write_read` (Liste mit einer Karte jedes Typs bleibt gleich).
- [ ] **Step 2:** `pytest tests/test_cards.py -v` → FAIL (Import-Fehler).
- [ ] **Step 3:** Implementieren wie oben.
- [ ] **Step 4:** `pytest tests/test_cards.py -v` → PASS.
- [ ] **Step 5:** `git commit -m "feat: card schema, stable ids, config"`

### Task 2: Eröffnungsliste

**Files:**
- Create: `generator/openings.py`, `tests/test_openings.py`, `data/openings/{a,b,c,d,e}.tsv` (aus Upload kopieren)

**Interfaces:**
- Produces: `@dataclass Opening(eco: str, name: str, pgn: str, uci: list[str], fen: str)`; `load_openings(dir: Path) -> list[Opening]`; `find_opening(openings, query: str) -> Opening` (exakter Name, sonst eindeutiger Teiltreffer, sonst `ValueError` mit bis zu 5 Vorschlägen); `export_openings_json(openings, path)` → `app/public/openings.json` (`[{eco,name,uci,fen}]`).

- [ ] **Step 1: Failing tests** — `test_load_counts` (alle Zeilen der fünf TSVs, > 3000), `test_italian_fen` (`"Italian Game"` → FEN nach `e4 e5 Nf3 Nc6 Bc4`, Schwarz am Zug), `test_find_ambiguous_raises_with_suggestions` (`"Sicilian"` → ValueError, Text enthält „Sicilian Defense“).
- [ ] **Step 2:** Tests rot. **Step 3:** Implementieren (python-chess parst PGN). **Step 4:** grün. **Step 5:** Commit.

### Task 3: Motiv-Karten aus der Puzzle-Datenbank

**Files:**
- Create: `generator/puzzles.py`, `tests/test_puzzles.py`, `tests/fixtures/puzzles_sample.csv` (50 Zeilen aus dem hochgeladenen Teilstück, davon ≥5 mit `OpeningTags`)

**Interfaces:**
- Consumes: `Card`, `card_id`, `config.MIN_OWN_MOVES`.
- Produces: `iter_puzzles(path: Path) -> Iterator[dict]` (liest `.csv` und `.csv.zst` gestreamt; bricht bei abgeschnittener Datei mit Warnung ab, nicht mit Exception); `motif_cards(puzzles, opening_tag: str, rating: tuple[int,int], limit: int) -> list[Card]`; `build_motif_packs(path, out_dir: Path, per_family: int = 300)` → `app/public/motifs/<Family_Name>.json` je Eröffnungsfamilie.
- Regeln: `OpeningTags` enthält `opening_tag` (Lichess-Schreibweise mit Unterstrichen); eigene Züge = `(len(Moves)-1+1)//2 ≥ 3`; `setup_move = Moves[0]`, `fen` = Stellung **vor** `setup_move`, `side` = Farbe, die **nach** `setup_move` am Zug ist, `solution = Moves[1:]`; Sortierung nach `Popularity` absteigend.

- [ ] **Step 1: Failing tests** — `test_setup_move_is_first_uci` (Karte aus Zeile `00008`: `setup_move=="f2g3"`, `solution[0]=="e6e7"`, `side=="white"`), `test_filters_short_puzzles` (2-Zug-Puzzle fehlt), `test_filters_by_rating`, `test_truncated_zst_yields_rows_then_stops` (die ersten Bytes einer zst-Fixture, abgeschnitten → liefert Zeilen, wirft nicht).
- [ ] **Step 2–4:** rot → implementieren → grün. **Step 5:** Commit.

### Task 4: Engine-Wrapper

**Files:**
- Create: `generator/engine.py`, `tests/test_engine.py`

**Interfaces:**
- Produces: `class Engine(Protocol): def analyse(self, fen: str, multipv: int = 1, depth: int | None = None) -> list[tuple[str, int]]` (Zug UCI, cp aus Sicht der Seite am Zug, Matt → ±10000, absteigend sortiert); `class Stockfish(Engine)` über `chess.engine.SimpleEngine.popen_uci(path)` mit `close()` und Kontextmanager; `class FakeEngine(Engine)` aus Dict `{epd: [(uci, cp), ...]}`; `find_stockfish() -> Path` (Env `STOCKFISH_PATH`, sonst `./bin/stockfish`, sonst `shutil.which`); Ergebnis-Cache im Speicher pro `(epd, multipv, depth)`.

- [ ] **Step 1:** `test_fake_engine_sorted`, `test_mate_score_clamped`, `test_stockfish_smoke` (`@pytest.mark.skipif` ohne Binary; Grundstellung, multipv=3 → 3 legale Züge).
- [ ] **Step 2–4.** **Step 5:** Commit.

### Task 5: Explorer-Client mit Cache

**Files:**
- Create: `generator/explorer.py`, `tests/test_explorer.py`, `tests/fixtures/explorer_*.json`, `.env.example`

**Interfaces:**
- Produces: `class Explorer(db_path: Path, token: str | None, session=None)`; `moves(fen: str, source: Literal["lichess","masters"], ratings: list[int] | None = None, speeds: list[str] = ["blitz","rapid","classical"]) -> list[MoveStat]`; `@dataclass MoveStat(uci: str, games: int, share: float)`; `load_token(env_path=Path(".env")) -> str | None`.
- Endpunkte `https://explorer.lichess.ovh/lichess` und `/masters`, Header `Authorization: Bearer <token>`. Lichess-Ratings sind Bucket-Werte; `ratings_for_range(lo, hi) -> list[int]` wählt Buckets aus `[0,1000,1200,1400,1600,1800,2000,2200,2500]`, die den Bereich überlappen.
- Ohne Token: `RuntimeError("Kein Lichess-Token. Lege .env mit LICHESS_TOKEN=... an (siehe README).")`. HTTP 429 → 60 s warten, einmal wiederholen. Mindestabstand 1 s zwischen Netzwerkanfragen; Cache-Treffer ohne Wartezeit.

- [ ] **Step 1:** `test_parses_fixture_shares` (Fixture → shares summieren auf 1.0), `test_cache_hit_skips_network` (Fake-Session zählt Aufrufe: 2× gleiche Anfrage → 1 Aufruf), `test_missing_token_message`, `test_ratings_for_range` (`(1400,1800)` → `[1400,1600,1800]`).
- [ ] **Step 2–4.** **Step 5:** Commit.

### Task 6: Fallen bestrafen / vermeiden

**Files:**
- Create: `generator/traps.py`, `tests/test_traps.py`

**Interfaces:**
- Consumes: `Engine`, `Explorer`, `Opening`, `Card`, `config`.
- Produces: `walk_tree(start: Opening, side: str, explorer, ratings, own_move_source="masters") -> Iterator[Node]` mit `Node(fen, ply, last_move, share)`; eigene Züge = Zugfolge der Variante, danach häufigster Meisterzug; Gegnerzüge alle mit `share ≥ MOVE_SHARE_MIN`; Stopp bei `MAX_PLY`. `find_punish_cards(nodes, engine, opening) -> list[Card]`; `find_avoid_cards(nodes, engine, opening) -> list[Card]`; `solution_lines(fen, engine) -> list[list[str]]`.
- `solution_lines`: eigene Züge = Engine-Bestzug, muss jeweils ≥ `TRAP_GAP_MIN_CP` vor dem zweitbesten liegen (sonst Linie endet; < `MIN_OWN_MOVES` → verwerfen); Gegnerzüge = alle innerhalb `PLAYABLE_MARGIN_CP` vom besten Gegnerzug → je eine eigene Linie; Ende bei `MAX_OWN_MOVES` oder sobald kein eindeutiger Zug mehr; Endbewertung ≥ `TRAP_GAIN_MIN_CP`.
- Falle vermeiden: Knoten, an dem Tobias am Zug ist und ein eigener Zug mit Anteil ≥ 3 % ≥ 150 cp verliert → Karte mit `solution=[bester Zug]`, `playable` = Züge innerhalb 50 cp, Fehlerzug nicht enthalten.

- [ ] **Step 1:** Tests mit `FakeEngine` und Fake-Explorer: `test_punish_detects_trap` (konstruierter Knoten 0 cp → nach Gegnerzug +400 cp, eindeutig → Karte mit 3 eigenen Zügen), `test_rejects_non_unique` (zweitbester Zug nur 80 cp schlechter → keine Karte), `test_branches_per_reply` (zwei gleichwertige Gegnerantworten → zwei Karten, unterschiedliche IDs), `test_transposition_dedup` (gleiche Stellung über zwei Pfade → eine Karte), `test_avoid_card_excludes_blunder`.
- [ ] **Step 2–4.** **Step 5:** Commit.

### Task 7: Schlüsselzüge

**Files:**
- Create: `generator/keymoves.py`, `tests/test_keymoves.py`

**Interfaces:**
- Produces: `find_key_move_cards(nodes, engine, explorer, opening, side) -> list[Card]` — nur Knoten mit Tobias am Zug; Meisterstatistik; Regel aus Global Constraints; `solution=[keymove]`, `playable` = Engine-Züge innerhalb 50 cp außer dem Schlüsselzug; `source="masters"`. `load_overrides(path=Path("keymoves.override.json")) -> dict[epd, uci]` — eigener Eintrag ersetzt den Meisterzug (Design: „anpassbar, Meisterzüge bevorzugt“).

- [ ] **Step 1:** `test_dominant_master_move` (60 %/20 % → Karte), `test_no_card_when_split` (40 %/35 % → keine), `test_engine_veto` (Meisterzug 80 cp schlechter → keine), `test_override_wins`.
- [ ] **Step 2–4.** **Step 5:** Commit.

### Task 8: Varianten (geht / geht nicht)

**Files:**
- Create: `generator/variants.py`, `tests/test_variants.py`

**Interfaces:**
- Produces: `core_squares(card: Card) -> list[str]` (Start-/Zielfelder aller Lösungszüge, beide Könige, plus Felder geschlagener Figuren); `perturb(fen: str, core: list[str], rng: random.Random) -> str | None` (1–2 Änderungen an Nicht-Kernfiguren: verschieben auf leeres Feld, entfernen, oder Bauer hinzufügen; Ergebnis muss `board.is_valid()`, Seite am Zug nicht im Schach außer wenn es das Original war, Materialdifferenz zum Original ≤ 2 Bauerneinheiten, keine Bauern auf Reihe 1/8); `classify(card, new_fen, engine) -> Card | None`; `make_variants(card, engine, n_target: int, seed: int) -> list[Card]`.
- `classify`: erste zwei eigene Züge der Originallösung lassen sich spielen **und** `solution_lines(new_fen)` enthält eine Linie mit denselben ersten zwei eigenen Zügen → `works=True`; Originalzug ≥ 150 cp schlechter als Bestzug **und** Bestzug eindeutig → `works=False`, `solution` = neue Bestlinie (≥1 Zug genügt); sonst `None`. `base_id = card.id`.
- Generator erzeugt beide Sorten unabhängig vom App-Anteil; den 15 %-Anteil regelt die App.

- [ ] **Step 1:** `test_core_contains_kings_and_solution_squares`, `test_perturb_never_touches_core` (100 Seeds), `test_perturb_valid_positions` (100 Seeds, alle `is_valid`), `test_classify_works_and_fails` (FakeEngine liefert je einen Fall).
- [ ] **Step 2–4.** **Step 5:** Commit.

### Task 9: CLI und Pipeline

**Files:**
- Create: `generator/__main__.py`, `tests/test_cli.py`

**Interfaces:**
- Produces Befehle:
  - `python -m generator generate --eroeffnung "<Name>" --farbe weiss|schwarz --rating 1400-1800 [--varianten 20] [--tiefe 20] [--out <name>.cards.json] [--falle-vermeiden]`
  - `python -m generator motiv-packs --puzzles <pfad>.csv.zst`
  - `python -m generator openings` (schreibt `app/public/openings.json`)
- Fortschrittsausgabe je Phase (Baum, Fallen, Schlüsselzüge, Varianten) mit Zählern; Zusammenfassung „N Karten: X Fallen, Y Schlüsselzüge, Z Varianten (W geht nicht)“; bei 0 Grundkarten Meldung mit Grund (z. B. „Baum hat nur 4 Stellungen – Rating-Bereich verbreitern“) und Exit-Code 2, keine leere Datei.
- Abbruch mit Strg+C speichert bisherigen Cache; erneuter Lauf rechnet nichts doppelt.

- [ ] **Step 1:** `test_generate_with_fakes` (Monkeypatch Engine/Explorer → Datei mit Karten aller Typen), `test_zero_cards_exit_code_2`, `test_unknown_opening_lists_suggestions`.
- [ ] **Step 2–4.** **Step 5:** Commit.

### Task 10: App-Grundgerüst, Speicher, Import/Export, PWA

**Files:**
- Create: `app/package.json`, `app/vite.config.ts`, `app/index.html`, `app/src/main.ts`, `app/src/db.ts`, `app/src/sw.ts`, `app/public/manifest.webmanifest`, `app/public/icon-192.png`, `app/public/icon-512.png`, `app/test/db.test.ts`

**Interfaces:**
- Consumes: `Card`, `CardFile` (Task 1).
- Produces: `importCards(file: CardFile): Promise<{added: number; updated: number}>` — gleiche ID → Inhalt ersetzen, Lernzustand behalten; `getCards(filter?: {openingName?: string; types?: CardType[]}): Promise<Card[]>`; `getState(id): Promise<CardState | undefined>`; `putState(id, state: CardState)`; `exportBackup(): Promise<Blob>` / `importBackup(blob)` (Karten + Zustände + Einstellungen); `storageAvailable(): Promise<boolean>`. `CardState` = ts-fsrs `Card` + `lastResult: "correct"|"wrong"|"playable"`.
- Service Worker: Cache-first für App-Dateien, `openings.json` und `motifs/*.json` beim ersten Abruf cachen.

- [ ] **Step 1:** vitest mit `fake-indexeddb`: `reimport keeps state`, `export then import restores everything`.
- [ ] **Step 2–4.** **Step 5:** Commit.

### Task 11: Trainer (eine Karte spielen)

**Files:**
- Create: `app/src/trainer.ts`, `app/test/trainer.test.ts`

**Interfaces:**
- Produces: `class CardSession(card: Card)` mit `start(): {fen: string; orientation: "white"|"black"; autoMoves: string[]}` (spielt `setupMove` automatisch); `play(uci: string): {status: "correct"|"playable"|"wrong"|"done"; reply?: string; rest?: string[]}`; `elapsedMs(): number`. Bei `wrong` liefert `rest` die restliche Lösung für das Vorspielen. `playable` nur für `playable`-Züge der Karte, beendet die Karte. Zugvergleich normalisiert: Rochade als `e1g1` (chess.js liefert ggf. `e1h1` nicht – absichern), Umwandlung mit Kleinbuchstaben.

- [ ] **Step 1:** Tests: `setup move is auto-played and orientation is side`, `full correct line ends done`, `wrong move returns rest`, `playable move ends with playable`, `castling e1g1 accepted`, `promotion e7e8q accepted`.
- [ ] **Step 2–4.** **Step 5:** Commit.

### Task 12: Wiederholung, Sitzung, Rating

**Files:**
- Create: `app/src/scheduler.ts`, `app/src/rating.ts`, `app/src/settings.ts`, `app/test/scheduler.test.ts`

**Interfaces:**
- Produces: `interface Settings { openings: string[]; types: CardType[]; newPerDay: number /*10*/; failRatio: number /*0.15*/; timeMode: boolean /*false*/; timeLimitSec: number /*20*/; ratingRange: [number, number] }`, `loadSettings()/saveSettings()`; `buildSession(now: Date, cards, states, settings): Card[]` — fällige zuerst (nach Fälligkeit), dann bis `newPerDay` neue; Varianten derselben `baseId` höchstens eine pro Tag; Anteil `works=false` unter neuen Karten ≈ `failRatio` (±1 Karte); `grade(state, result, elapsedMs, settings, now): CardState` — wrong → `Rating.Again` (kommt in derselben Sitzung wieder), playable → `Hard`, correct → `Good`, im Zeitmodus correct über Limit → `Hard`; `updateRating(r: number, cardDifficulty: number, result): number` (Elo-artig, K=24, Start 1200) pro Eröffnung+Typ.

- [ ] **Step 1:** Tests: `due before new`, `respects newPerDay`, `one variant per base per day`, `fail ratio about 15 percent over 200 new cards`, `wrong card requeued in same session`, `time mode downgrades slow correct`.
- [ ] **Step 2–4.** **Step 5:** Commit.

### Task 13: Bildschirme

**Files:**
- Create: `app/src/ui/home.ts`, `app/src/ui/train.ts`, `app/src/ui/settings.ts`, `app/src/ui/openings.ts`, `app/src/ui/data.ts`, `app/src/style.css`, `app/test/ui.test.ts`

**Interfaces:**
- Consumes: alles aus Task 10–12; `app/public/openings.json`, `app/public/motifs/*.json`.
- Bildschirme: **Start** (fällig heute, neu verfügbar, Trefferquote 7 Tage, Rating je Eröffnung, Knopf „Training starten“); **Training** (chessground-Brett, Seite am Zug + Variantenname, Motiv verdeckt, nach Fehler Lösung Zug für Zug mit 0,8 s Abstand, Ergebnisanzeige, optional Zeitbalken); **Eröffnungen** (Suche über 3507 Namen, Auswahl lädt Motiv-Paket der Familie sofort; Hinweis „Fallen und Schlüsselzüge: Generator auf dem Laptop starten“ mit fertigem Befehl zum Kopieren); **Einstellungen** (alle Felder aus `Settings`); **Daten** (Aufgabendatei importieren, Sicherung exportieren/importieren, Warnung wenn `storageAvailable()` false).
- Leere Sitzung → Text „Für diese Eröffnung noch keine Karten – Generator starten“ plus Befehl.

- [ ] **Step 1:** vitest + happy-dom: `empty session shows generator hint`, `opening search finds Italian Game`, `copy command contains --eroeffnung and selected name`.
- [ ] **Step 2–4.** **Step 5:** Commit.

### Task 14: Deployment und Mac-Anleitung

**Files:**
- Create: `.github/workflows/pages.yml`, `README.md`, `requirements.txt`

**Interfaces:**
- Workflow: bei Push auf `main` → `npm ci && npm run build` in `app/` → GitHub Pages (`actions/deploy-pages`); `vite.config.ts` `base: "/schach-trainer/"`.
- README (Deutsch), Schritte für macOS ohne Homebrew: venv (`python3 -m venv .venv`, `source .venv/bin/activate`, `pip install -r requirements.txt`); Stockfish-Binary von stockfishchess.org vollständig laden, nach `bin/stockfish` entpacken, `chmod +x`, beim ersten Start Gatekeeper-Freigabe über Systemeinstellungen → Datenschutz & Sicherheit; Token unter lichess.org/account/oauth/token ohne Berechtigungen anlegen und in `.env` eintragen; Beispielbefehle aus Task 9; Datei per AirDrop aufs iPhone, in der App „Daten → Importieren“; App über Safari → Teilen → „Zum Home-Bildschirm“.

- [ ] **Step 1:** `npm run build` lokal → `app/dist/index.html` existiert, Pfade beginnen mit `/schach-trainer/`.
- [ ] **Step 2:** Commit.

### Task 15: Gesamtprüfung

- [ ] `pytest -q` → alle grün (Stockfish-Smoke ggf. übersprungen, Grund in Ausgabe).
- [ ] `cd app && npm test` → alle grün.
- [ ] Ende-zu-Ende mit FakeEngine + Fixture-Explorer: `python -m generator generate ...` → Datei → in App (vite preview, Headless-Browser) importieren → Sitzung starten → eine Karte richtig, eine falsch lösen → Zustand gespeichert. Screenshot ansehen.
- [ ] Commit, Tag `v0.1.0`.
