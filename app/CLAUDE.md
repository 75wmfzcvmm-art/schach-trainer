# Bereich: App (Build, Tests, Deploy)
Stand: 2026-12-26. Vite, TypeScript, Preact, IndexedDB, Stockfish (WASM), PWA unter `/schach-trainer/`.
Logik: `src/core/CLAUDE.md`. Oberfläche: `src/ui/CLAUDE.md`.

## Befehle (Node liegt in `~/.local/node/bin`)
```bash
export PATH=~/.local/node/bin:$PATH
npx tsc --noEmit -p . && npx vitest run      # Typen + Unit-Tests (test/)
npx vite build && npx playwright test        # e2e: nutzt dist/, vorher immer bauen
```
- Playwright: Chromium-Handy und iPhone-WebKit, Port 4173 (`E2E_PORT`). `e2e/a11y.spec.ts` prüft WCAG 2.1 AA mit axe.
- Anmeldung: `npm run e2e:konto` (Aufbau und Variablen in `playwright.konto.config.ts`; eigener Build mit `VITE_ACCOUNTS`, nie der normale `dist/`). Nicht gleichzeitig mit den anderen e2e-Tests starten, sonst laufen Zeitgrenzen ab.
- Volle e2e-Läufe dauern ca. 2 Minuten: im Hintergrund starten.

## iPhone-App (Capacitor, Ordner `ios/`)
- Gleicher Code wie die Web-App; Unterschiede nur über `src/core/native.ts` (`native()`) und `src/native/ios.ts` (nur im Modus `ios` geladen). Die Web-Version enthält keinen Capacitor-Code.
- Bauen: `/usr/local/bin/node scripts/ios-build.mjs` (Capacitor braucht das neuere Node; bricht ohne `.env.ios.local` ab; kein `.env.local` anlegen, das gälte auch für Tests und Web-Build, zum Ausprobieren `--ohne-rangliste`). Danach Xcode: `docs/app-store-hochladen.md`.
- **Nie ändern:** Bundle-ID `app.zugzy`, `iosScheme`/`hostname` in `capacitor.config.json` (Lernstand hängt an `capacitor://localhost`).
- `ios/App/App/PrivacyInfo.xcprivacy` und `docs/app-store-angaben.md` immer zusammen ändern.
- Kein Service Worker, keine Web-Update-Hinweise, keine „Browser“-Texte in der App.
- `CapacitorView.swift` lässt das Logo stehen, bis die Seite geladen ist (sonst weißer Bildschirm auf langsamen Geräten). `GermanDialogs` darin gibt Rückfragen (`confirm`) deutsche Knöpfe.
- `KontoPlugin.swift`: Apple-Anmeldung, Systemfenster für Google, Schlüsselbund, Bewertungsfrage (`bewerten`). Gegenstück `src/native/ios.ts`.
- Store-Bilder: `scripts/store-bilder.mjs`. Symbole: `scripts/render-icons.mjs`.

## Wichtig
- `vite.config.ts`: fügt beim Build eine Content-Security-Policy ein (erlaubt: eigene Dateien, chess.com-API, Supabase). Fehlt sie, bricht der Build ab.
- `public/` wird unverändert veröffentlicht – dort keine internen Notizen ablegen.
- Kein chessground mehr: eigenes Brett in `src/ui/components/Board.tsx`.
- `src/guard/guard.js` läuft als eingebettetes Skript vor der App.

## Deploy
`.github/workflows/pages.yml`: Push auf `main` → Tests → Build → GitHub Pages.
Rangliste ist live. Anmeldung (Google, Apple; E-Mail-Code vorerst aus, kein Mailversand) ist gebaut und erscheint erst mit der GitHub-Variable `VITE_ACCOUNTS`, z. B. `google`: `docs/anmeldung-einrichten.md`.
