# Muster-Trainer

Lern-App für Eröffnungsmuster: Der Computer spielt eine echte Partie bis zur entscheidenden Stelle vor, du findest die Kombination. Gelöste Karten kommen nach einem Wiederholungsplan (FSRS) zurück. Dazu: Analyse eigener chess.com-Partien und Karten aus wiederholten Fehlern.

**App:** <https://75wmfzcvmm-art.github.io/schach-trainer/> – in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

## Aufbau

| Teil | Ort | Technik |
|---|---|---|
| App (PWA) | `app/` | Vite, TypeScript, Preact, chessground, chess.js, ts-fsrs, IndexedDB, Stockfish (WASM) |
| Kartenrechner | `generator/` | Python, python-chess, Stockfish, Lichess-Explorer und -Puzzles |
| Kartenpakete | `app/public/packs/` | JSON, Format v3 (`schema/pack.schema.json`), Katalog in `catalog.json` |

Design: `docs/superpowers/specs/2026-12-05-neubau-design.md` · Plan: `tasks/plan.md`

## Karten erzeugen

Normalerweise über GitHub: **Actions → „Karten erzeugen“ → Run workflow** mit `repertoire`, `all` oder einem Eintrag (z. B. `italian-game-white`). Voraussetzung: Repository-Secret `LICHESS_TOKEN` (Lichess-Token ohne Rechte).

Lokal (Mac):

```bash
python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
python -m generator generate --entry italian-game-white
python -m generator check app/public/packs/italian-game-white.json
```

Stockfish liegt unter `bin/stockfish`, der Token in `.env` (`LICHESS_TOKEN=…`, nie einchecken).

## Entwickeln

```bash
cd app && npm ci
npm run dev          # http://localhost:5173/schach-trainer/
npx vitest run       # Unit-Tests
npm run build && npx playwright test   # Ende-zu-Ende (Chromium + iPhone-WebKit)
```

Jeder Push auf `main` testet, baut und veröffentlicht die App (`.github/workflows/pages.yml`).

## Daten und Lizenzen

Eröffnungsliste und Puzzles: Lichess (CC0). Engine: Stockfish (GPL-3.0). Projekt: GPL-3.0-or-later. Details: `app/public/LICENSES.txt`.
