# Bereich: Oberfläche
Stand: 2026-12-12. Preact. Einstieg `App.tsx`, Ansichten per Hash in `router.ts`.

- `screens/`: Home, Openings, Train, SessionDone, Basics, Analyse, MyMistakes, RepeatedMistakes, Progress, Ranking, Settings, Onboarding, Intro, Kit (Bauteil-Schau)
- `components/`: Brett `Board.tsx` + `boardModel.ts`; Maskottchen `Gambi.tsx`, `Coach.tsx`; `Leaderboard.tsx`, `AccountPanel.tsx`; Blätter `StationSheet.tsx`, `sheetGesture.ts`
- `theme/`: `tokens.css` (**Farben nur hier**), `base.css`, `board.css`, `screens.css`
- Sonstiges: `training.ts` (Training ↔ Speicher/Engine), `useCatalog.ts`, `notices.ts` (URLs zu Hilfe, Datenschutz, Nutzungsbedingungen), `backupActions.ts`, `startup.ts`, `update.ts`, `ErrorBoundary.tsx`

## Regeln
- Barrierefreiheit: Kontrast 4,5:1; `aria-label` auf `span`/`div` braucht `role="img"`; der zugängliche Name eines Knopfs muss den sichtbaren Text enthalten. Stand: `docs/barrierefreiheit.md`.
- Hell und dunkel prüfen, Zielbreite 390 px.
- Texte sind Deutsch, Anrede „du“.
- Design-Vorgaben: `docs/superpowers/specs/2026-12-09-design-politur-design.md`, Marke in `docs/brand/`.
