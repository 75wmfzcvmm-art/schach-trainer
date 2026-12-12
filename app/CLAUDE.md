# Bereich: App (Build, Tests, Deploy)
Stand: 2026-12-12. Vite, TypeScript, Preact, IndexedDB, Stockfish (WASM), PWA unter `/schach-trainer/`.
Logik: `src/core/CLAUDE.md`. Oberfläche: `src/ui/CLAUDE.md`.

## Befehle (Node liegt in `~/.local/node/bin`)
```bash
export PATH=~/.local/node/bin:$PATH
npx tsc --noEmit -p . && npx vitest run      # Typen + Unit-Tests (test/)
npx vite build && npx playwright test        # e2e: nutzt dist/, vorher immer bauen
```
- Playwright: Chromium-Handy und iPhone-WebKit, Port 4173 (`E2E_PORT`). `e2e/a11y.spec.ts` prüft WCAG 2.1 AA mit axe.
- Volle e2e-Läufe dauern ca. 2 Minuten: im Hintergrund starten.

## Wichtig
- `vite.config.ts`: fügt beim Build eine Content-Security-Policy ein (erlaubt: eigene Dateien, chess.com-API, Supabase).
- `public/` wird unverändert veröffentlicht – dort keine internen Notizen ablegen.
- Kein chessground mehr: eigenes Brett in `src/ui/components/Board.tsx`.
- `src/guard/guard.js` läuft als eingebettetes Skript vor der App.

## Deploy
`.github/workflows/pages.yml`: Push auf `main` → Tests → Build → GitHub Pages.
Rangliste ist live; E-Mail-Konten sind aus (`VITE_ACCOUNTS` nicht gesetzt).
