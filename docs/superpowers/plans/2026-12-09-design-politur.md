# Design-Politur 1 – Umsetzungsplan

**Spec:** `docs/superpowers/specs/2026-12-09-design-politur-design.md` · **Branch:** `design-politur` (Worktree `~/Documents/schach-trainer-design`).

## Global Constraints

- Texte deutsch, „du“, kurz. Keine neue App-Abhängigkeit.
- Nicht anfassen (andere Sitzung arbeitet daran): `app/src/core/scheduler.ts`, `app/src/data/db.ts`, `app/src/core/audio.ts`, Pakete und Notes.
- Bewegung nur über `transform`/`opacity`; Kurven aus `tokens.css`; Hover nur in `@media (hover: hover) and (pointer: fine)`; `prefers-reduced-motion`: Bewegung weg, Einblenden bleibt.
- Tests zuerst. Prüfen: `export PATH="$HOME/.local/node/bin:$PATH"; cd app && npx tsc --noEmit -p . && npx vitest run`.
- Commits: nur die eigenen Dateien mit Namen `git add`, nie `git add -A`. Kein Push.

## Aufgaben und Zuständigkeit

| # | Aufgabe | Wer | Dateien |
|---|---|---|---|
| A | Mobil-Grundlage + Bewegungs-Tokens: zwei `theme-color`, `-webkit-text-size-adjust`, `-webkit-touch-callout: none` (Brett, Knöpfe), Hover-Abfrage, neue Kurven, `screen-in` nur Einblenden 150 ms, Sprechblase ohne Sprung, `badge-pop` ab 0.85, Reduced-Motion mit Einblenden, `:active`-Skalierung an Zeilen | Codex | `index.html`, `theme/*.css`, `test/layout-css.test.ts` |
| B | Balken über `transform` statt `width`/`height` (Bewertungsbalken senkrecht und waagerecht, Tagesziel, Zeit, Intro) | Codex | `EvalBar.tsx`, `Home.tsx` (nur `DailyGoal`), `Train.tsx`/`Intro.tsx` (nur Balken), `board.css`, `screens.css`, Tests |
| C | `core/haptics.ts`, Einstellung `vibration`, Haken in Training (Zug, Fehler, Erfolg), Tagesziel-Feier einmal am Tag | Agent | `core/haptics.ts`, `core/settings.ts`, `screens/Settings.tsx`, `screens/Train.tsx`/`ui/training.ts`, neue `components/DailyCelebration.tsx`, `theme/celebrate.css`, Tests |
| D | Startseite ausmisten, Reiter „Rangliste“ | Agent | `Home.tsx`, `TabBar.tsx`, `router.ts`, `App.tsx`, `Leaderboard.tsx`, `screens/Ranking.tsx`, Tests + E2E |
| E | Sheet: Ausfahren + Wischen zum Schließen; Abschluss-Choreografie; Gambi-Aufmerksamkeitsschleife | Agent | `components/Feedback.tsx`, `screens/SessionDone.tsx`, `base.css` (Sheet/Gambi), `board.css` (done), Tests |
| F | Gesamtprüfung: alle Tests, Build, Playwright, Screenshots hell/dunkel 390×844, Review gegen `review-animations` | ich | – |

Reihenfolge: A ∥ C, dann B ∥ E, dann D, dann F.
