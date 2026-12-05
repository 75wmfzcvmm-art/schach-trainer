# Schach-Muster-Trainer Neubau – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Aufgabenliste zum Abhaken: `tasks/todo.md`.

**Goal:** Den Schach-Muster-Trainer komplett neu bauen – Python-Generator, der per GitHub Actions fertige Kartenpakete erzeugt, und eine PWA im eigenen Look, die die Pakete lädt, trainiert und chess.com-Partien analysiert.

**Architecture:** Zwei Teile, verbunden nur über statische Paketdateien (`app/public/packs/*.json`, Format v2, JSON-Schema in `schema/`). Generator (Python, python-chess, Stockfish, Lichess) läuft lokal oder per `generate.yml`. App (Vite + TypeScript + Preact) hält alle Fachlogik in reinen Modulen unter `app/src/core/` (vitest), Speicher in `app/src/data/` (IndexedDB), Oberfläche in `app/src/ui/`.

**Tech Stack:** Python ≥ 3.12, python-chess, requests, zstandard, pytest, jsonschema · Node 22, Vite, TypeScript, Preact + @preact/signals, chessground, chess.js, ts-fsrs, idb, vite-plugin-pwa (Workbox), @fontsource-variable/nunito, lucide-preact, vitest + happy-dom + fake-indexeddb + @testing-library/preact, @playwright/test · Stockfish 19 (Binary im Generator, `stockfish` npm 19.0.1 lite-single im Browser).

**Spec:** `docs/superpowers/specs/2026-12-05-neubau-design.md` (Abschnittsnummern unten = §n dort). Entscheidungsliste: `docs/superpowers/specs/2026-12-05-neubau-ungereimtheiten.md`. Alter Code nur als Nachschlagewerk: `git show alt-v1:<pfad>`.

## Global Constraints

- Basis-Pfad `/schach-trainer/`, Adresse `https://75wmfzcvmm-art.github.io/schach-trainer/`, Service-Worker-Datei `sw.js` mit Bereich `./` (§9.8).
- Alle Texte der App auf Deutsch, einfache Wörter, keine Technikbegriffe (§9.1).
- Keine Daten verlassen das Gerät außer Abrufen bei chess.com; Lichess nur im Generator.
- Lichess: höchstens 1 Anfrage/s, HTTP 429 → 60 s Pause, Netzfehler → Wiederholung nach 5/15/45 s.
- Zahlen ausschließlich aus §11 und an einer Stelle: `generator/config.py` bzw. `app/src/core/config.ts`.
- Jede Karte erfüllt §7.1 (history→fen, Legalität, 2–6 eigene Züge außer `line` und `my_mistake` 1–3, Eindeutigkeit, ID-Formel).
- Schriften, Symbole, Engine, Pakete werden mit der App ausgeliefert (offline nach erstem Laden).
- Tippflächen ≥ 44 pt, Brett volle Breite, Hauptknopf unten; `prefers-reduced-motion` wird beachtet (§9.9).
- Lizenz GPL-3.0-or-later; Fremd-Assets nur mit freier Lizenz (OFL/ISC/MIT/CC0), Hinweise in `app/public/LICENSES.txt`.
- Keine Gestaltungselemente von chess.com übernehmen (Brettfarben, Logo, Maskottchen, Figurensatz-Anmutung) (§9.9).

## Review Focus

1. **Offline nach Paketwahl:** Gerät ohne Netz öffnet die App und trainiert aus dem Cache. → E2E-Test `offline training works` (Task 23).
2. **Paket-Update während einer Sitzung:** Karte verschwindet aus dem Paket, während sie in der laufenden Sitzung steckt → Sitzung läuft weiter, Karte wird übersprungen, kein Absturz. → Test `session skips card removed by pack update` (Task 15).
3. **IndexedDB nicht verfügbar / voll** (privates Surfen, Speicher voll) → deutscher Hinweis statt leerer Seite, Training ohne Speichern möglich. → Test `db failure shows storage notice` (Task 13) und Startschutz-E2E (Task 23).
4. **Eingabe während des Vorspiels:** Tippen aufs Brett während des Vorspiels wird ignoriert; „Überspringen“ beendet das Vorspiel sofort im Endzustand. → Test `moves during replay are ignored` (Task 18).
5. **Rochade und Umwandlung aus chessground** (`e1h1` vs. `e1g1`, Umwandlung ohne Buchstaben) werden auf die UCI der Lösung abgebildet. → Tests `castling via rook square counts as correct`, `promotion defaults to queen and matches solution` (Task 16).

## Arbeitsweise (gilt für jede Aufgabe)

Testgetrieben: (1) die unten genannten Tests schreiben, (2) laufen lassen → rot, (3) minimal umsetzen, (4) Tests → grün, (5) committen (`git commit`, Nachricht endet mit `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`). Prüfbefehle:
- Generator: `.venv/bin/python -m pytest -q` → alle grün.
- App: `cd app && npx tsc --noEmit -p . && npx vitest run` → alle grün; `npm run build` → `dist/` mit Pfaden unter `/schach-trainer/`.
- UI-Aufgaben zusätzlich: Vorschau im eingebauten Browser in 390×844 (hell + dunkel) ansehen; Screenshot nach `docs/screens/<name>.png`.

## Dateistruktur (neu auf Branch `neubau`)

```
catalog.json                      Katalog (§6)
schema/pack.schema.json           JSON-Schema Paket v2 (§7.9)
schema/fixtures/example-pack.json gemeinsames Beispiel für beide Seiten
generator/  config.py ids.py model.py invariants.py engine.py explorer.py openings.py
            tree.py ownmoves.py traps.py keymoves.py lines.py similar.py motifs.py packs.py cli.py __main__.py
tests/gen/  test_<modul>.py, helpers.py (FakeEngine-Tabellen, Explorer-Stub)
app/index.html                    inkl. eingebettetem Startschutz (§9.8)
app/src/core/   config types ids pack settings scheduler progress session uci engine notation threat
                migrate backup chesscom classify accuracy review mistakes audio
app/src/data/   db.ts packs.ts
app/src/ui/     App.tsx router.ts theme/(tokens.css base.css) components/ screens/
app/test/       *.test.ts(x)      app/e2e/ *.spec.ts (Playwright)
app/public/     engine/ packs/ openings.json icons/ LICENSES.txt
.github/workflows/pages.yml generate.yml
```

Vor Task 1 werden auf dem Branch die alten Ordner `app/`, `generator/`, `tests/` sowie die alten `*.cards.json` im Wurzelordner entfernt (bleiben in `alt-v1`); `data/openings/*.tsv` (CC0-Daten), `bin/stockfish`, `docs/`, `LICENSE`, `.env` bleiben.

---

## Phase 0 – Werkzeuge

### Task 0: Arbeitsumgebung und leeres Gerüst

**Files:** Create: `pyproject.toml`, `requirements.txt`, `generator/__init__.py`, `tests/gen/__init__.py`, `app/package.json`, `app/tsconfig.json`, `app/vite.config.ts`, `app/index.html`, `app/src/main.tsx`, `app/test/setup.ts`, `.gitignore`. Delete: alte Ordner (siehe oben).

- [ ] Node 22 LTS (macOS arm64, offizielles Archiv von nodejs.org) nach `~/.local/node` entpacken, `PATH` in den Befehlen setzen (kein Homebrew, keine Admin-Rechte). **Nur nach Tobias' Erlaubnis zum Download.**
- [ ] Alte Ordner entfernen, Gerüst anlegen; `requirements.txt`: `chess>=1.11,<2`, `requests>=2.31`, `zstandard>=0.22`, `jsonschema>=4.23`, `pytest>=8`.
- [ ] Test `tests/gen/test_smoke.py::test_package_imports` (importiert `generator`) und `app/test/smoke.test.ts` (`expect(1+1).toBe(2)`) → grün; `npm run build` erzeugt `dist/index.html` mit `/schach-trainer/`-Pfaden.
- [ ] Commit „chore: leeres Gerüst für den Neubau“.

---

## Phase 1 – Vertrag zwischen Generator und App

### Task 1: Kartenformat v2, IDs, Schema

**Files:** Create: `schema/pack.schema.json`, `schema/fixtures/example-pack.json`, `generator/model.py`, `generator/ids.py`, `app/src/core/types.ts`, `app/src/core/ids.ts`, `app/src/core/pack.ts`. Test: `tests/gen/test_model.py`, `app/test/pack.test.ts`.

**Interfaces – Produces:**
- Python `Card` (dataclass, Felder snake_case wie §7.9), `card_to_json(c: Card) -> dict` (camelCase), `card_from_json(d: dict) -> Card`, `Pack = {version: 2, generated, entry: {slug, name, color}, cards}`.
- `ids.card_id(card_type: str, task_epd: str, first_move: str) -> str`, `ids.line_id(opponent_moves: list[str]) -> str`, `ids.mistake_id(epd: str) -> str` – je SHA-1 über `"|".join(teile)`, erste 12 Hex. `task_epd` = EPD der Stellung **nach** `setupMove`.
- TS: `type Card`, `type Pack`, `type PackIndex = { version: 2; entries: { slug; name; color; counts: Record<CardType, number>; generated; hash }[] }`; `cardId/lineId/mistakeId` (async, `crypto.subtle`, gleiche Ergebnisse); `validatePack(x: unknown): Pack` (wirft `Error` mit deutscher Meldung); `mergePack(existing: Card[], pack: Pack): { upsert: Card[]; remove: string[] }`.

**Tests:**
- `test_card_json_roundtrip`, `test_example_pack_matches_schema` (jsonschema), `test_ids_known_values`: `card_id("trap_punish", "<epd>", "f3e5")` == fest eingetragener Hex-Wert; gleicher Wert in `pack.test.ts › ids match python`.
- `pack.test.ts`: `validatePack accepts example`, `validatePack rejects version 1 with German message` (Meldung enthält „Version“), `mergePack keeps unchanged, replaces changed, lists removed ids`.

- [ ] Tests → rot → umsetzen → grün → Commit „feat: Kartenformat v2 mit stabilen IDs“.

### Task 2: Invarianten-Prüfer und Katalog

**Files:** Create: `generator/invariants.py`, `generator/config.py`, `catalog.json`. Test: `tests/gen/test_invariants.py`.

**Interfaces – Produces:** `check_card(c: Card) -> list[str]` (leere Liste = gültig), `check_pack(pack: dict) -> list[str]`, `load_catalog(path) -> list[Entry]` mit `Entry(slug, name, color)`; Slug = Name klein, Nicht-Buchstaben → `-`, plus `-white`/`-black` (z. B. `italian-game-white`). `config.py` enthält alle Werte aus §11.

**Tests:** `test_history_must_reach_fen`, `test_illegal_solution_move_rejected`, `test_own_move_count_bounds` (1 eigener Zug bei `trap_punish` → Fehler; 1 bei `my_mistake` → ok; 10 bei `line` → ok), `test_id_must_match_formula`, `test_catalog_has_16_entries_and_6_repertoire` (Slugs der 6 aus §6 vorhanden).

- [ ] Tests → rot → umsetzen → grün → Commit „feat: Invarianten und Katalog“.

---

## Phase 2 – Generator

### Task 3: Engine, Explorer, Eröffnungsliste

**Files:** Create: `generator/engine.py`, `generator/explorer.py`, `generator/openings.py`, `tests/gen/helpers.py`. Test: `tests/gen/test_engine.py`, `test_explorer.py`, `test_openings.py`.

**Interfaces – Produces:**
- `Line(moves: list[str], cp: int)` (Matt → ±`MATE_CP`, aus Sicht der Seite am Zug); `class Engine(Protocol): analyse(fen: str, depth: int, multipv: int = 1) -> list[Line]`; `StockfishEngine(path: str, cache_path: str)` (SQLite-Cache Schlüssel `(epd, depth, multipv, version)`); `FakeEngine(table: dict[str, list[Line]])` mit `calls: list[tuple[str, int]]` (EPD, Tiefe).
- `MoveStat(uci, white, draws, black)` + `.total`; `Explorer(token, cache_path, sleep=time.sleep, get=requests.get)`, `.moves(fen, db: "lichess" | "masters", ratings: list[int] | None = None) -> list[MoveStat]` – Speeds `blitz,rapid,classical`.
- `Opening(eco, name, moves: list[str], epd)`; `load_openings(dir="data/openings") -> list[Opening]`; `find_opening(name) -> Opening` (exakter Name, sonst Fehler mit Vorschlägen); `variation_name(history: list[str]) -> str` (letzter benannter Name entlang der Züge); `export_app_openings(path)` (Liste für App: `{name, eco, moves, epd}`).

**Tests:** `test_fake_engine_records_depth`, `test_stockfish_smoke` (skip mit Grund, wenn `bin/stockfish` fehlt), `test_explorer_rate_limit_one_per_second` (Stub zählt `sleep`), `test_explorer_429_waits_60s`, `test_explorer_retries_5_15_45_then_raises`, `test_explorer_uses_cache`, `test_variation_name_caro_kann_advance` (`e2e4 c7c6 d2d4 d7d5 e4e5` → „Caro-Kann Defense: Advance Variation“).

- [ ] Tests → rot → umsetzen → grün → Commit „feat(generator): Engine, Explorer, Eröffnungen“.

### Task 4: Eröffnungsbaum und eigene Züge

**Files:** Create: `generator/tree.py`, `generator/ownmoves.py`. Test: `tests/gen/test_tree.py`, `test_ownmoves.py`.

**Interfaces – Consumes:** Task 3. **Produces:**
- `choose_own_move(fen, explorer, engine) -> str`: Meisterzug (häufigster in „masters“); sonst häufigster Zug in „lichess“ mit `ratings=[2000, 2200, 2500]`, nur wenn ≤ `PLAYABLE_MARGIN_CP` schlechter als Stockfish-Bestzug (Tiefe `DEPTH`); sonst Stockfish-Bestzug.
- `Node(fen, path: list[str], parent_fen: str | None, share: float, path_prob: float, min_share: float)`; `walk_tree(opening: Opening, color: str, explorer, engine, max_ply=MAX_PLY, max_nodes=MAX_NODES) -> list[Node]` – an eigenen Zügen einen Zug (`choose_own_move`), an Gegnerzügen alle Züge aus `lichess` `ratings=[1200]` mit Anteil ≥ `MOVE_SHARE_MIN` und `path_prob` ≥ `PATH_PROB_MIN`; Breitensuche, `path` ab Grundstellung.

**Tests:** `test_own_move_prefers_masters`, `test_own_move_fallback_strong_players_if_engine_agrees`, `test_own_move_falls_back_to_engine_best`, `test_tree_respects_share_and_path_prob`, `test_tree_stops_at_max_nodes_and_ply`, `test_tree_opponent_moves_use_rating_1200`.

- [ ] Tests → rot → umsetzen → grün → Commit „feat(generator): Baum und eigene Züge“.

### Task 5: Fallen (bestrafen, vermeiden)

**Files:** Create: `generator/traps.py`. Test: `tests/gen/test_traps.py`.

**Interfaces – Produces:** `solution_line(fen, engine, depth, min_own=MIN_OWN_MOVES, max_own=MAX_OWN_MOVES, gap=TRAP_GAP_MIN_CP) -> tuple[list[str], list[str]] | None` (Lösung, playable – eigener Zug muss ≥ `gap` vor dem zweitbesten liegen, Alternativen ≤ `PLAYABLE_MARGIN_CP` landen in playable, Linie endet nach eigenem Zug); `find_trap_punish(nodes, engine, explorer) -> list[Card]`; `find_trap_avoid(nodes, engine, explorer) -> list[Card]`. Kriterien und Werte: §7.3.

**Tests:** `test_trap_requires_balanced_before` (±100), `test_trap_requires_gain_150`, `test_trap_requires_gap_150`, `test_trap_solution_has_2_to_6_own_moves`, `test_trap_card_history_reaches_fen_and_setup_is_mistake`, `test_trap_uses_depth_20`, `test_trap_avoid_card` (häufiger eigener Fehlzug ≥150 cp schlechter → Karte mit richtigem Zug). Alle Karten gehen durch `check_card` → leer.

- [ ] Tests → rot → umsetzen → grün → Commit „feat(generator): Fallen“.

### Task 6: Schlüsselzüge mit 2–6 eigenen Zügen

**Files:** Create: `generator/keymoves.py`. Test: `tests/gen/test_keymoves.py`.

**Interfaces – Produces:** `find_key_moves(nodes, explorer, engine) -> list[Card]` nach §7.4 (Anteil ≥ `KEY_SHARE_MIN`, Verhältnis ≥ `KEY_RATIO_MIN`, Verlängerung entlang Meisterpartien/Rückfall, jeder eigene Zug ≤ `PLAYABLE_MARGIN_CP` vom Bestzug, `playable` je eigenem Zug).

**Tests:** `test_key_move_extended_along_master_line`, `test_key_move_stops_when_engine_disagrees`, `test_key_move_with_single_own_move_dropped`, `test_key_move_max_6_own_moves`.

- [ ] Tests → rot → umsetzen → grün → Commit „feat(generator): Schlüsselzüge“.

### Task 7: Linien

**Files:** Create: `generator/lines.py`. Test: `tests/gen/test_lines.py`.

**Interfaces – Produces:** `find_lines(nodes, entry: Entry) -> list[Card]` nach §7.6 (Blätter mit `min_share` ≥ `LINE_SHARE_MIN`, Schwarz: erster weißer Zug = `setupMove`, abschließender Gegnerzug abgeschnitten, `history=[]`, `fen`=Grundstellung, ID = `line_id`).

**Tests:** `test_line_white_starts_with_own_move`, `test_line_black_first_move_is_setup`, `test_line_trailing_opponent_move_cut`, `test_distinct_cards_per_opponent_variation`.

- [ ] Tests → rot → umsetzen → grün → Commit „feat(generator): Linien“.

### Task 8: Ähnliche Stellungen + Messlauf

**Files:** Create: `generator/similar.py`. Test: `tests/gen/test_similar.py`.

**Interfaces – Produces:** `Pattern(piece: str, to_sq: str, capture: bool)`; `pattern_of(fen, uci) -> Pattern`; `pattern_label(fen, uci) -> str` (SAN, z. B. `"Nxe5"`); `find_similar(base: Card, nodes: list[Node], engine) -> list[Card]` nach §7.5 (Fallen- vs. Schlüsselzug-Regeln, ≤ `SIMILAR_PER_PATTERN`, sortiert nach `path_prob`, `baseId`, `works`, `pattern`), Tiefe `VARIANT_DEPTH`.

**Tests:** `test_similar_uses_variant_depth_only` (alle `FakeEngine.calls` in `find_similar` mit Tiefe 14), `test_similar_trap_works_rule`, `test_similar_keymove_works_within_margin`, `test_similar_fails_rule_needs_unique_best`, `test_similar_skips_same_epd_and_base`, `test_similar_max_5_by_path_prob`, `test_similar_cards_have_real_history`.

- [ ] Tests → rot → umsetzen → grün → Commit.
- [ ] **Messlauf:** `python -m generator measure-similar --entry italian-game-white` mit echtem Stockfish und Lichess-Token; Ausgabe: Muster, gefundene geht/geht nicht je Muster, Schnitt. Ergebnis in `docs/superpowers/plans/messung-aehnliche-stellungen.md`. Schnitt < 1 → Schwellen in `config.py` anpassen, Tobias informieren (§7.5).

### Task 9: Motive mit Vorspiel

**Files:** Create: `generator/motifs.py`. Test: `tests/gen/test_motifs.py`, Fixtures `tests/gen/fixtures/puzzles_sample.csv`, `games_export.ndjson`.

**Interfaces – Produces:** `Puzzle(id, fen, moves, rating, popularity, game_id, ply, tags)`; `select_puzzles(csv_path, entry: Entry, family_tags: list[str]) -> list[Puzzle]` (Rating 1200–1400, `ply ≤ MOTIF_MAX_PLY` aus `GameUrl`-Anker, Katalogfarbe löst, 2–6 eigene Züge, beliebteste zuerst, ≤ `MOTIF_MAX_PER_ENTRY`); `fetch_histories(game_ids, post=requests.post, sleep=time.sleep) -> dict[str, list[str]]` (POST `https://lichess.org/api/games/export/_ids`, ≤ 300 IDs je Anfrage, NDJSON, Regeln wie Explorer); `motif_cards(puzzles, histories, entry) -> list[Card]` (history = Partiezüge bis zur Puzzle-Stellung; EPD-Abweichung → verwerfen).

**Tests:** `test_select_filters_rating_ply_color`, `test_ply_from_game_url_anchor` (`…/abc123/black#34` → 34), `test_fetch_batches_of_300`, `test_motif_history_reaches_puzzle_fen`, `test_motif_dropped_when_history_mismatch`.

- [ ] Tests → rot → umsetzen → grün → Commit „feat(generator): Motive mit Vorspiel“.

### Task 10: Pakete, Index, CLI

**Files:** Create: `generator/packs.py`, `generator/cli.py`, `generator/__main__.py`. Test: `tests/gen/test_packs.py`, `test_cli.py`.

**Interfaces – Produces:** `build_pack(entry, cards) -> dict` (Varianten nach Grundkarten, `variation` per `variation_name`, Duplikate per ID entfernt, nur Karten mit leerer `check_card`-Liste; Verworfene mit Grund im Bericht); `write_pack(out_dir, pack)`, `update_index(out_dir)` (Hash = SHA-256 der Paketdatei); CLI: `python -m generator generate (--entry SLUG | --all) [--out app/public/packs] [--puzzles PFAD]`, `check DATEI`, `openings`, `measure-similar --entry SLUG`. Zwischenspeichern nach jedem Kartentyp; Strg+C speichert. Exit-Code 3 bei dauerhaftem Fehler eines Eintrags, andere Einträge laufen weiter. Zusammenfassung pro Eintrag (Karten je Typ, verworfene mit Grund).

**Tests:** `test_pack_has_no_invalid_cards`, `test_index_lists_counts_and_hash`, `test_generate_continues_after_failed_entry` (Stub wirft bei Eintrag 1, Eintrag 2 wird geschrieben, Exit-Code 3), `test_check_command_reports_violations`.

- [ ] Tests → rot → umsetzen → grün → Commit.
- [ ] Lokal: `python -m generator generate --entry italian-game-white` mit echten Daten; `python -m generator check app/public/packs/italian-game-white.json` → „0 Verstöße“. Paket committen (dient App-Entwicklung).

### Task 11: Workflow „Karten erzeugen“

**Files:** Create: `.github/workflows/generate.yml`.

- [ ] `workflow_dispatch` mit Eingabe `entry` (Slug oder `all`); Job `ubuntu-latest`, `timeout-minutes: 360`, `concurrency: generate`; Python 3.13; Stockfish 19 Linux-Binary von der offiziellen GitHub-Release-Seite mit fest eingetragener SHA-256; Lichess-Puzzle-DB nur laden, wenn Motive gebraucht werden; `actions/cache` für `generator/cache.sqlite` und Engine-Cache; Secret `LICHESS_TOKEN`; bei `all`: Einträge nacheinander, je Eintrag `generate` + `check`; `pytest` vorab.
- [ ] Ergebnis committen (`permissions: contents: write`, nur `app/public/packs/`), danach `gh workflow run pages.yml` (Push mit `GITHUB_TOKEN` startet sonst keinen Deploy; `permissions: actions: write`).
- [ ] Prüfen: `actionlint` bzw. YAML-Syntax lokal; echter Lauf erst nach Merge (Checkpoint B). Commit „ci: Karten per GitHub Actions erzeugen“.

### Checkpoint A: Generator
- [ ] `pytest -q` grün, Paket `italian-game-white` mit 0 Verstößen, Messlauf dokumentiert.

---

## Phase 3 – App-Kern

### Task 12: App-Hülle, Gestaltungssystem, Grundbausteine

**Files:** Create: `app/src/ui/theme/tokens.css`, `base.css`, `app/src/ui/App.tsx`, `router.ts`, `components/{Button,TabBar,Sheet,ProgressRing,StreakFlame,Coach,Badge,Skeleton,EmptyState,Toast}.tsx`, `app/src/core/audio.ts`, `app/public/icons/*`. Test: `app/test/components.test.tsx`, `audio.test.ts`.

**Interfaces – Produces:** `navigate(view: "home" | "openings" | "analyse" | "settings" | "train", params?)` + Signal `currentView`; `<Button variant="primary|secondary|success|danger|ghost" size="lg|md" onClick>` (3D-Unterkante, sinkt beim Drücken); `<ProgressRing value={0..1} label>`; `<StreakFlame days>`; `<Coach mood="happy|neutral|warn" text>`; `<Badge kind="correct|wrong|playable|brilliant|great|best|excellent|good|book|inaccuracy|mistake|blunder|miss">` (eigene SVGs); `playSound(kind: "move" | "capture" | "correct" | "wrong" | "done")` (Web Audio, synthetisch, respektiert Einstellung `sound`).

Gestaltung nach §9.9: Farb-Variablen „Nachtblau & Messing“ (dunkel als Standard, hell über `prefers-color-scheme`), Brettfarben Elfenbein/Schieferblau, Schrift Nunito Variable (gebündelt, `font-variant-numeric: tabular-nums` für Zahlen), Symbole lucide-preact, Übergänge 150–300 ms, `env(safe-area-inset-*)`. App-Symbol und Startbild in der neuen Identität (SVG → PNG 192/512, maskable).

**Tests:** `Button renders variant class and fires onClick`, `TabBar marks current view`, `ProgressRing exposes aria-valuenow`, `Coach rotates phrases for same mood` (zwei Aufrufe → nicht zwingend gleicher Text, Liste ≥ 3 je Stimmung), `playSound is silent when sound setting off`.

- [ ] Tests → rot → umsetzen → grün; Screenshot-Seite `#/dev/kit` (nur im Dev-Build) mit allen Bausteinen hell/dunkel ansehen → Commit „feat(app): Gestaltungssystem und Grundbausteine“.

### Task 13: Speicher, Einstellungen, Sicherung

**Files:** Create: `app/src/data/db.ts`, `app/src/core/settings.ts`, `app/src/core/backup.ts`, `app/src/core/config.ts`. Test: `app/test/db.test.ts`, `settings.test.ts`, `backup.test.ts`.

**Interfaces – Produces:**
- IndexedDB `muster-trainer` v1, Stores `cards` (Schlüssel `id`, Index `entry`), `states`, `meta`. `getCards(entry?: string)`, `putCards(cards)`, `deleteCards(ids)`, `getState(id)`, `putState(id, s)`, `getStates(): Map`, `getMeta<T>(key)`, `putMeta(key, v)`, `storageStatus(): Promise<{ persisted: boolean; usage?: number }>`, `requestPersist()`.
- `CardState = FSRS-Card & { lastResult: "correct" | "playable" | "wrong"; introduced: Date }`.
- `Settings` (Standardwerte §9.1): `entries: string[]`, `variations: Record<string, string[]>`, `newPerDay: 10`, `types: alle außer "trap_avoid"`, `failRatio: 0.15`, `timeMode: false`, `timeLimitSec: 20`, `chesscomUser: ""`, `gameCount: 100`, `excludeBullet: false`, `sound: true`; `loadSettings()`, `saveSettings(s)`.
- `exportBackup(): Promise<Blob>` (`{kind: "muster-trainer-backup", version: 2, exported, states, mistakes, settings, progress}`), `importBackup(json: unknown): Promise<ImportReport>` (führt zusammen; `kind: "schach-trainer-backup", version: 1` → über `migrateOld` aus Task 21).

**Tests:** `cards by entry`, `states roundtrip with dates`, `settings defaults match spec` (alle Werte oben), `backup roundtrip keeps states and mistakes`, `import merges instead of overwriting newer state`, `db failure shows storage notice` (Review Focus 3: `openDB` wirft → `dbAvailable` Signal false, Aufrufe werfen nicht).

- [ ] Tests → rot → umsetzen → grün → Commit „feat(app): Speicher, Einstellungen, Sicherung“.

### Task 14: Pakete laden, Eröffnungs-Katalog, erster Start

**Files:** Create: `app/src/data/packs.ts`, `app/src/ui/screens/Openings.tsx`, `app/src/ui/screens/Onboarding.tsx`, `app/src/ui/components/MiniBoard.tsx`. Test: `app/test/packs.test.ts`, `openings.test.tsx`.

**Interfaces – Consumes:** `validatePack`, `mergePack` (Task 1), db (Task 13). **Produces:** `fetchIndex(): Promise<PackIndex>`, `activateEntry(slug): Promise<{ added: number }>` (lädt, prüft, speichert Karten), `deactivateEntry(slug)` (nur Auswahl, Lernstand bleibt), `refreshPacks(): Promise<string[]>` (geänderte Hashes laden, Rückgabe: aktualisierte Slugs); `<MiniBoard fen size>` (statisches SVG).

UI: Kacheln je Katalogeintrag (Mini-Brett der Eröffnungsstellung, Name, Königssymbol für Farbe, Kartenzahl, Fortschrittsring, Zustand „laden …“/„aktiv“), Suche, Varianten-Auswahl im Sheet. Erster Start: ein Satz Erklärung → Eröffnungen wählen → Hinweis „Zum Home-Bildschirm“ (iPhone/Android).

**Tests:** `activate stores cards and adds slug to settings`, `refresh replaces changed pack keeps states`, `removed cards deleted but state kept`, `invalid pack shows German error and stores nothing`, `openings screen marks active entry immediately` (Auswahl sofort sichtbar – alter Bug), `onboarding shown only on first start`.

- [ ] Tests → rot → umsetzen → grün → Screenshots → Commit „feat(app): Pakete und Eröffnungs-Katalog“.

### Task 15: Sitzungsplanung, Benotung, Fortschritt

**Files:** Create: `app/src/core/scheduler.ts`, `app/src/core/progress.ts`. Test: `app/test/scheduler.test.ts`, `progress.test.ts`.

**Interfaces – Produces:** `matchesSelection(card, settings): boolean` (`my_mistake` immer; sonst `entry` gewählt und ggf. `variation` beginnt mit einer gewählten Variante); `buildSession(now, cards, states, settings): Card[]` (fällige zuerst nach Fälligkeit, dann neue bis `newPerDay` minus heute eingeführte; ähnliche Stellungen erst nach Grundkarte, höchstens eine pro `baseId` und Tag; Anteil „geht nicht“ ≈ `failRatio`); `grade(state, result, elapsedMs, settings, now): CardState` (correct→Good, playable→Hard, wrong→Again, Zeitmodus zu langsam→Hard); `recordSolved(now)`, `streak(days: string[], today: string): number` (Tag zählt bei ≥ 1 gelöster Karte, heute noch offen bricht die Serie nicht), `isMastered(s): boolean` (`stability >= 21`), `masteredCount(cards, states): number`.

**Tests:** `due before new`, `new budget respects introduced today`, `similar only after base and one per base per day`, `fail ratio about 15 percent over 100 cards` (13–17), `time mode slow correct is hard`, `streak counts consecutive days and survives open today`, `mastered at stability 21`, `session skips card removed by pack update` (Review Focus 2).

- [ ] Tests → rot → umsetzen → grün → Commit „feat(app): Sitzung, Benotung, Fortschritt“.

### Task 16: Kartenlogik (CardSession)

**Files:** Create: `app/src/core/session.ts`. Test: `app/test/session.test.ts`.

**Interfaces – Produces:** `class CardSession { constructor(card: Card); start(): { replay: string[]; startFen: string; taskFen: string; orientation: Side }; play(uci: string): { kind: "correct" | "playable" | "wrong"; reply?: string; done: boolean; fen: string }; solution(): string[]; practice(): CardSession /* unbewertet */ ; result(): "correct" | "playable" | "wrong" }`. `replay` = `history` + `setupMove` (bei Linien leer bzw. nur `setupMove`). Normalisiert Rochade (`e1h1`→`e1g1` usw.) und Umwandlung ohne Buchstabe → `q`.

**Tests:** `replay ends exactly in task position`, `correct sequence auto replies until done`, `playable gives hard result and ends`, `wrong move reports wrong and keeps position`, `castling via rook square counts as correct`, `promotion defaults to queen and matches solution`, `practice mode is ungraded and repeats until clean`, `line card for black starts after setup move`.

- [ ] Tests → rot → umsetzen → grün → Commit „feat(app): Kartenlogik“.

### Task 17: Stockfish im Browser, Bedrohung, deutsche Notation

**Files:** Create: `app/src/core/engine.ts`, `uci.ts`, `threat.ts`, `notation.ts`; copy `app/public/engine/stockfish-19-lite-single.{js,wasm}` aus npm `stockfish@19.0.1`. Test: `app/test/engine.test.ts`, `uci.test.ts`, `threat.test.ts`, `notation.test.ts`.

**Interfaces – Produces:** `parseInfo(line): Info | null`, `parseMulti(lines): EngineLine[]` (`{ moves, cp?, mate? }`); `class EngineQueue { constructor(makeWorker: () => Worker); analyse(fen, opts?: { depth?: number; multipv?: number; movetimeMs?: number }): Promise<EngineLine[]>; cancelAll(): void }` – strikt nacheinander, 20 s Zeitüberschreitung → Worker neu, Standard Tiefe 12, MultiPV 2, 2000 ms; Engine-Version als Konstante `ENGINE_VERSION`. `describeThreat(fen, lines): { arrow: [string, string]; text: string }`; `mateText(mate: number, sideToMove: Side): string | null` („Weiß setzt in 3 matt“; `null` wenn Matt schon auf dem Brett); `toGermanSan(san)` (K D T L S), `formatMoves(moves, startFen?)`.

**Tests:** `jobs run strictly one after another`, `timeout restarts worker and rejects job`, `parse mate and cp`, `threat text names piece and target in German`, `mate text names mating side`, `no mate text when already mate`, `german san translates pieces`.

- [ ] Tests → rot → umsetzen → grün → Commit „feat(app): Engine im Browser, Bedrohung, Notation“.

### Task 18: Trainingsbildschirm

**Files:** Create: `app/src/ui/components/Board.tsx`, `app/src/ui/screens/Train.tsx`, `app/src/ui/screens/SessionDone.tsx`, `app/src/ui/components/Confetti.tsx`. Test: `app/test/train.test.tsx`.

**Interfaces – Consumes:** `CardSession` (16), `EngineQueue`/`describeThreat` (17), `grade`/`recordSolved` (15), `playSound`, `Coach`, `Badge` (12). **Produces:** `<Board fen orientation movable lastMove arrows badge onMove />` (chessground-Hülle, Tippen-Tippen + Ziehen, Animation 300 ms), `<Train cards onFinish />`.

Ablauf nach §9.2 + Spielgefühl §9.9: segmentierte Fortschrittsleiste oben, Titel (Variantenname), Typ + Farbe am Zug, Vorspiel (350 ms/Zug, gesamt ≈ 6 s, „Überspringen“, „Nochmal ansehen“), Abzeichen auf Zielfeld, Coach-Sprechblase, Kombo-Zähler, Gegnerantwort animiert, falsch → zurück + rot + Bedrohungspfeil/-text → „Lösung zeigen“ → „Selbst nachspielen“; „geht nicht“-Karte zeigt nach dem Lösen „Hier funktioniert ‹Muster› nicht“; falsche Karten am Ende erneut; Abschluss-Bildschirm (Trefferquote, Zeit, neu gemeistert, Serie zählt hoch, Konfetti, nicht bei reduzierter Bewegung).

**Tests:** `moves during replay are ignored` (Review Focus 4), `skip jumps to task position`, `correct card advances to next card`, `wrong card shows threat then solution then practice`, `fails variant shows pattern note after solving`, `wrong cards repeat at end`, `session done shows accuracy and streak`.

- [ ] Tests → rot → umsetzen → grün → Screenshots (Vorspiel, richtig, falsch mit Pfeil, Abschluss; hell/dunkel) → Commit „feat(app): Trainingsbildschirm“.

### Task 19: Heute

**Files:** Create: `app/src/ui/screens/Home.tsx`. Test: `app/test/home.test.tsx`.

**Produces:** Startbildschirm nach §9.1/§9.9: Serie (Flamme + Tage), „X fällig · Y neu“, großer Startknopf (deaktiviert mit Erklärung, wenn nichts ansteht), „Aktiv trainiert“ mit Fortschrittsring je Eröffnung („12 von 40 gemeistert“), Sicherungs-Erinnerung nach 7 Tagen ohne Export, Hinweis bei aktualisierten Paketen.

**Tests:** `shows due and new counts`, `start disabled with reason when nothing due`, `backup reminder after 7 days`, `active entries show mastered of total`.

- [ ] Tests → rot → umsetzen → grün → Screenshots → Commit „feat(app): Heute“.

### Task 20: Einstellungen und Daten

**Files:** Create: `app/src/ui/screens/Settings.tsx`. Test: `app/test/settings-screen.test.tsx`.

**Produces:** alle Einstellungen aus Task 13 mit Grenzen (neue Karten 0–50, Anteil 0–50 %, Zeitlimit 5–120 s, Partien 10–200), Bereich „Daten“: Sicherung herunterladen, Sicherung laden (Bericht), Speicherstatus, Klang an/aus; Speichern wirkt sofort.

**Tests:** `changing value persists immediately`, `limits are enforced`, `import shows report`.

- [ ] Tests → rot → umsetzen → grün → Screenshots → Commit „feat(app): Einstellungen“.

### Checkpoint B: Training läuft
- [ ] Mit dem Paket aus Task 10 lässt sich im Browser (390×844) eine ganze Sitzung spielen; alle Tests grün; Screenshots aller Bildschirme angesehen.

---

## Phase 4 – Betrieb

### Task 21: Übernahme alter Daten

**Files:** Create: `app/src/core/migrate.ts`. Test: `app/test/migrate.test.ts` mit Fixture `app/test/fixtures/old-backup.json` (aus einer echten alten Sicherung nachgebaut: alte Karten inkl. Ein-Zug-Schlüsselzug, künstliche Variante, my_mistake mit Zählern).

**Interfaces – Produces:** `readOldIdb(): Promise<OldData | null>` (idb-keyval-Datenbanken `schach-cards`, `schach-state`, `schach-meta`, Store `keyval`); `migrateOld(old: OldData, newCards?: Card[]): Promise<{ states: Map<string, CardState>; mistakes: Card[]; settings: Partial<Settings>; report: string[] }>` nach §9.7 (neue ID aus Typ + Stellung nach `setupMove` + erstem eigenem Zug; alte `my_mistake` → `occurrences` mit höchstens so vielen Einträgen wie Partien; Einstellungen: `chesscomUser`, `newPerDay`, `failRatio`, `timeMode`, `timeLimitSec`, Eröffnungen → Katalog-Slugs per Name+Farbe); `dueNowIfLonger(state, oldLen, newLen)`; einmalig beim Start ausführen, Merker `meta.migratedFromV1`, alte Daten nicht löschen.

**Tests:** `maps old state to new id by first own move`, `extended card becomes due now`, `old mistake converted with occurrences not exceeding games`, `settings mapped to catalog slugs`, `migration runs once`, `old backup file imports via same path`.

- [ ] Tests → rot → umsetzen → grün → Commit „feat(app): alten Lernstand übernehmen“.

### Task 22: Startschutz, Service Worker, Update-Hinweis

**Files:** Modify: `app/index.html` (eingebettetes Skript), `app/vite.config.ts` (vite-plugin-pwa). Create: `app/src/ui/components/UpdateBanner.tsx`, `app/public/manifest.webmanifest` (oder Plugin-Manifest). Test: `app/test/guard.test.ts`, `update.test.tsx`.

- [ ] Startschutz (§9.8): `window.onerror`, `unhandledrejection`, 10-s-Wächter bis `window.__appMounted = true`; Rettungsbildschirm mit „Sicherung herunterladen“ (liest `muster-trainer` **und** die alten `schach-*`-Datenbanken direkt, ohne Bundle) und „App reparieren“ (alle Service Worker abmelden, alle Caches löschen, neu laden). Inline-Skript ≤ 4 KB.
- [ ] vite-plugin-pwa: `filename: "sw.js"`, `scope: "./"`, `registerType: "prompt"`, Precache aller Build-Dateien, `navigateFallback` nur für Navigation, Laufzeit-Cache `packs/*.json` (StaleWhileRevalidate), `packs/index.json` (NetworkFirst), Fremd-Ursprünge ausgeschlossen, `cleanupOutdatedCaches`, alte Caches `schach-trainer-v*` beim Aktivieren löschen.
- [ ] Tests: `guard shows rescue screen on startup error`, `guard watchdog after 10s`, `rescue export contains old and new data`, `update banner appears when sw waiting and reloads on tap`.
- [ ] Tests → rot → umsetzen → grün → Commit „feat(app): Startschutz und Service Worker“.

### Task 23: Auslieferung und Ende-zu-Ende-Tests

**Files:** Create: `.github/workflows/pages.yml` (neu), `app/e2e/*.spec.ts`, `app/playwright.config.ts`, `app/e2e/fixtures/*`.

- [ ] `pages.yml`: bei Push auf `main` und `workflow_dispatch`: `npm ci`, `vitest`, `playwright test` (Chromium + WebKit, iPhone-Viewport), Build, Deploy.
- [ ] E2E: `first start to first solved card`, `offline training works` (Review Focus 1, Netz aus nach Paketwahl), `migration from old idb` (alte Datenbanken vorbefüllt → Lernstand da), `startup guard rescue`, `update banner`.
- [ ] Alle grün lokal (`npx playwright test`) → Commit „ci: Auslieferung und E2E“.

### Checkpoint C: Mindestpaket fertig (§12)
- [ ] Training, Pakete, Migration, Startschutz, Aussehen fertig; alle Tests grün; Screenshots aller Bildschirme hell/dunkel abgenommen.
- [ ] **Tobias' OK einholen**, dann: `neubau` nach `main` mergen und pushen, Workflow „Karten erzeugen“ mit den 6 Repertoire-Einträgen starten (Secret `LICHESS_TOKEN` muss Tobias in GitHub anlegen), danach die übrigen 10.
- [ ] Auf Tobias' iPhone: App ganz schließen, neu öffnen, Lernstand-Übernahme prüfen.

---

## Phase 5 – Analyse und Meine Fehler

### Task 24: chess.com-Partien laden

**Files:** Create: `app/src/core/chesscom.ts`. Test: `app/test/chesscom.test.ts` (Fixtures aus `alt-v1:tests/e2e/fixtures/` übernehmen).

**Interfaces – Produces:** `GameSummary { url, pgn, date, white, black, myColor, result, timeClass, accuracies? }`; `fetchRecentGames(user, n, opts: { excludeBullet; fetch?; cache: MonthCache }): Promise<{ games: GameSummary[]; failedMonths: string[] }>` – Archive vom neuesten Monat rückwärts, strikt nacheinander; abgeschlossene Monate aus `MonthCache`, aktueller Monat immer neu; nur `rules === "chess"` und ohne abweichendes `initial_setup`; ohne Züge überspringen; fehlerhafter Monat → `failedMonths`, Rest läuft; deutsche Meldungen „Spieler nicht gefunden“, „Keine Verbindung zu chess.com“, „chess.com hat unerwartet geantwortet“ (Nicht-JSON).

**Tests:** `stops at n games newest first`, `filters non standard and custom start`, `cached closed months are not refetched`, `failed month does not abort`, `non json answer gives german message`, `username trimmed and lowercased`.

- [ ] Tests → rot → umsetzen → grün → Commit „feat(app): chess.com-Partien“.

### Task 25: Zugbewertung, Genauigkeit, Partieanalyse

**Files:** Create: `app/src/core/classify.ts`, `accuracy.ts`, `review.ts`. Test: `app/test/classify.test.ts`, `accuracy.test.ts`, `review.test.ts`.

**Interfaces – Produces:** `winChance(cp?: number, mate?: number): number`; `classify(input: { loss; isBest; secondLoss?; book; sacrifice; prevOpponentError; onlyRecapture }): Verdict`; `moveAccuracy(lossPct): number` (Formel §9.4, auf 0–100 begrenzt, Bestzug = 100); `gameAccuracy(list): number`; `reviewGame(pgn, myColor, engine, openings, onProgress): Promise<Review>` (schrittweise, `ENGINE_VERSION` im Ergebnis; nicht lesbare PGN → wirft, nichts wird gespeichert).

**Tests:** Grenzen 0,02/0,05/0,10/0,20 (Werte genau auf der Grenze: 0,10 = Ungenauigkeit, 0,1001 = Fehler), `best move is 100 percent`, `great not given for forced recapture`, `brilliant requires material deficit after reply and own follow-up`, `exchange is not brilliant`, `miss after opponent error`, `book until first non book move`, `unreadable pgn throws and caches nothing`.

- [ ] Tests → rot → umsetzen → grün → Commit „feat(app): Zugbewertung“.

### Task 26: Analyse-Bildschirm

**Files:** Create: `app/src/ui/screens/Analyse.tsx`, `components/{EvalBar,EvalGraph,MoveList}.tsx`. Test: `app/test/analyse.test.tsx`.

**Produces:** nach §9.4/§9.9: chess.com-Name + Laden (Fortschritt, fehlende Monate), Partieliste, Analyse schrittweise, senkrechter Bewertungsbalken, Bewertungsverlauf als Flächendiagramm (antippbar → Zug), Zugliste mit Abzeichen, Genauigkeit groß + chess.com-Wert falls vorhanden, Zähler je Kategorie, vor/zurück, „Nächster Fehler“, „Bester Zug“, „Nochmal versuchen“ (akzeptiert Verlust ≤ 0,05, nennt Kategorie), „Als Karte speichern“; alle Zeitgeber werden beim Verlassen beendet.

**Tests:** `next mistake jumps to mistake blunder or miss`, `retry accepts good move and names category`, `timers cleared on leave` (kein Brett-Reset nach Navigieren), `graph click jumps to move`, `save as card creates my_mistake`.

- [ ] Tests → rot → umsetzen → grün → Screenshots → Commit „feat(app): Analyse“.

### Task 27: Wiederholte Fehler → Karten

**Files:** Create: `app/src/core/mistakes.ts`; Modify: `Analyse.tsx` (Knopf „Wiederholte Fehler suchen“). Test: `app/test/mistakes.test.ts`.

**Interfaces – Produces:** `findRepeatedMistakes(games, engine, openings, opts: { signal: AbortSignal; onCard(c: Card): Promise<void>; onProgress }): Promise<{ found: number; games: number }>` nach §9.3; `mergeMistake(existing: Card, incoming: Card): Card` (Vorkommen je Partie einmal, ID = `mistakeId(epd)`).

**Tests:** `only positions from two or more games`, `book only positions skipped`, `card when a played move loses more than 0.10`, `solution extends while unique up to 3 own moves`, `played mistakes never playable`, `merge unions occurrences per game`, `abort stops and keeps saved cards`, `summary text names found and games` („3 wiederholte Fehler in 100 Partien gefunden“).

- [ ] Tests → rot → umsetzen → grün → Commit „feat(app): wiederholte Fehler als Karten“.

### Task 28: Abnahme gegen alte Tests

**Files:** Create: `docs/superpowers/plans/abnahme-alte-tests.md`.

- [ ] Alle Testfälle aus `alt-v1` (`tests/`, `app/test/`) auflisten; je Fall: neuer Test (Datei › Name) oder „entfällt“ mit Grund (Entscheidung aus der Klärungsliste). Fehlende Entsprechungen als Tests nachziehen.
- [ ] Gesamtprüfung: `pytest -q`, `npx tsc --noEmit`, `npx vitest run`, `npx playwright test`, `npm run build` → grün; Screenshots final.
- [ ] Commit „docs: Abnahme gegen alte Tests“.

### Checkpoint D: Fertig
- [ ] Unabhängiger Review des ganzen Branches, Funde behoben, Tobias' OK, Merge + Push.

## Risiken

| Risiko | Wirkung | Gegenmittel |
|---|---|---|
| Ähnliche Stellungen finden zu wenig | Mittel | Messlauf in Task 8, Schwellen anpassen |
| Generatorlauf > 6 h pro Eintrag | Mittel | Cache über Läufe, Eintrag einzeln startbar, Abbruch speichert |
| Alter Service Worker auf dem iPhone hält alte Seite fest | Hoch | gleicher Dateiname `sw.js`, Startschutz „App reparieren“, Notfall-Sitzung |
| Stockfish im iPhone-Browser zu langsam | Mittel | Laufzeit messen (Task 17/26), Konstanten anpassen |
| Lichess-Export-API-Limits für Motive | Niedrig | 300 IDs je Anfrage, 1 Anfrage/s, Cache |
