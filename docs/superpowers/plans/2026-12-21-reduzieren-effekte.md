# Reduzieren und Effekte Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Zugzy zeigt nur noch, was auf „Jeden Zug verstehen, heute die erste Falle stellen“ einzahlt, und feiert wenige Momente sauber.

**Architecture:** Ein Schalter `extras.on` blendet die Spielkram-Funktionen an den Einstiegspunkten aus; ihr Code und ihre Daten bleiben. Effekte bauen auf Vorhandenem auf (`core/audio.ts`, `core/haptics.ts`, `Effekte.tsx`, `JourneyMap.tsx`).

**Tech Stack:** Vite, TypeScript, Preact, Vitest, Playwright. Keine neuen Abhängigkeiten.

**Spec:** `docs/superpowers/specs/2026-12-21-reduzieren-effekte-design.md`

## Global Constraints

- **Kein Commit und kein Push ohne Tobias' Bitte** (Projektregel; gilt statt der üblichen Commit-Schritte).
- Uncommittete Änderungen in `app/src/core/progress.ts`, `app/test/progress.test.ts`, `app/src/core/CLAUDE.md` und `docs/` stammen nicht aus diesem Plan: nicht überschreiben, nicht zurücksetzen.
- Nichts löschen, nur ausblenden. Keine Server-, SQL- oder Adressänderung. Lernstände und Sicherungen bleiben lesbar.
- Effekte: nur `transform` und `opacity`; `pointer-events: none`, keine Klicksperre; bei `prefers-reduced-motion` nur Aufleuchten; Ton und Vibration folgen den Einstellungen; Farben nur aus `theme/tokens.css`.
- Deutsche Texte mit „du“, Kontrast 4,5:1, Tippflächen ab 44 px, hell und dunkel bei 390 px.
- Befehle in `app/`: `export PATH=~/.local/node/bin:$PATH`, dann `npx tsc --noEmit -p . && npx vitest run`, für e2e `npx vite build && npx playwright test`.
- Nach jedem Bereich dessen `CLAUDE.md` nachführen.

## Review Focus

- Nutzer mit bestehendem Ranglisten-Eintrag: kann ihn weiter in den Einstellungen löschen.
- Alter Link `#/shop`, `#/album`, `#/ranking`, `#/challenge/…`: landet auf „Heute“, keine leere Seite.
- Neuer Nutzer mit abgeschaltetem Kartentyp „Falle bestrafen“ oder Eröffnung ohne kurze Falle: Sitzung bleibt wie bisher.
- „Weiter“ während des Falle-Moments: Effekt verschwindet, die nächste Karte startet sofort.
- Runde ohne Reise (Eröffnung ohne Reisedaten, „Meine Fehler“): Abschlussseite erscheint ohne Weg und ohne Fehler.

---

## Phase 1: Reduzieren (danach an die Tester geben)

### Task 1: Schalter, Menü und Weiterleitung

**Files:**
- Create: `app/src/ui/features.ts`, `app/test/reduziert.test.tsx`
- Modify: `app/src/ui/App.tsx`, `app/src/ui/components/TabBar.tsx`, `app/test/setup.ts`

**Interfaces:**
- Produces: `export const extras: { on: boolean }` (Standard `false`); `export const visibleView: (v: View) => View` (bei `!extras.on` werden `ranking`, `shop`, `album`, `challenge` zu `home`).
- `test/setup.ts` setzt `extras.on = true`, damit bestehende Tests unverändert gelten; `reduziert.test.tsx` setzt in `beforeEach` `extras.on = false`.

- [ ] **Step 1: Test schreiben**

```tsx
test("ausgeblendete Ansichten führen nach Heute", () => {
  for (const v of ["ranking", "shop", "album", "challenge"] as const) expect(visibleView(v)).toBe("home");
  expect(visibleView("journey")).toBe("journey");
});
test("Menü hat drei Punkte", () => {
  render(<TabBar current="home" onSelect={() => {}} />);
  expect(screen.getAllByRole("button").map(b => b.textContent)).toEqual(["Heute", "Eröffnungen", "Meine Partien"]);
});
```

- [ ] **Step 2:** `npx vitest run test/reduziert.test.tsx` → FAIL (Modul fehlt).
- [ ] **Step 3:** `features.ts` anlegen; `App.tsx` nutzt `visibleView(currentView.value)`; `TabBar` filtert `ranking` und `settings` weg und nennt `analyse` „Meine Partien“, nur wenn `!extras.on`.
- [ ] **Step 4:** `npx tsc --noEmit -p . && npx vitest run` → PASS.

### Task 2: Heute, Fortschritt, Abschluss, Einstellungstext

**Files:**
- Modify: `app/src/ui/screens/Home.tsx`, `Progress.tsx`, `SessionDone.tsx`, `Settings.tsx`
- Test: `app/test/reduziert.test.tsx`

**Interfaces:** Consumes `extras`.

Bei `!extras.on`: Heute ohne Blitz-Knopf, `GeschenkKarte`, `Tagesaufgaben`, `Truhe`; im Kopf ein Zahnrad `button.icon-btn` mit `aria-label="Einstellungen"` → `navigate("settings")`, auch am ersten Tag. Knopftext und Seitentitel „Fortschritt“ statt „Fortschritt & Sammlung“; Fortschritt ohne `Wochenrueckblick`, `Truhe`, Album-Karte. Abschluss ohne `GeschenkKarte`. Hinweis bei „Training an mich anpassen“: „Zugzy passt Tempo und Hilfen an dein Training an.“ Serienschutz samt Video und `AccountPanel` bleiben.

- [ ] **Step 1: Tests schreiben** (Daten wie `base` in `test/home.test.tsx`)

```tsx
test("Heute ohne Spielkram, mit Zahnrad", () => {
  render(<HomeView data={{ ...base, balance: 50, quests, chest: { ...chest, ready: true, opened: false } }} {...handlers} onShop={vi.fn()} />);
  expect(screen.queryByRole("button", { name: /Blitze/ })).toBeNull();
  expect(screen.queryByText(/Tagesaufgaben|Truhe|Geschenk/)).toBeNull();
  expect(screen.getByRole("button", { name: "Einstellungen" })).toBeTruthy();
});
test("Fortschritt ohne Sammlung", () => {
  render(<ProgressView data={progressData} onBack={vi.fn()} onReload={vi.fn()} />);
  expect(screen.getByRole("heading", { name: "Fortschritt" })).toBeTruthy();
  expect(screen.queryByText(/Sammelalbum|Truhe/)).toBeNull();
});
```
`quests`, `chest`, `progressData` (dort `data`) aus `tagesaufgaben.test.tsx`, `truhe.test.tsx`, `progress-screen.test.tsx` übernehmen.

- [ ] **Step 2:** Testlauf → FAIL.
- [ ] **Step 3:** Die vier Ansichten anpassen.
- [ ] **Step 4:** `npx tsc --noEmit -p . && npx vitest run` → PASS.

### Task 3: Training ohne Blitze, Skins, Herausforderung und Meldung

**Files:**
- Modify: `app/src/ui/training.ts` (`trainDeps`), `app/src/ui/screens/train/TrainActions.tsx`
- Test: `app/test/reduziert.test.tsx`; `app/e2e/blitze.spec.ts`

Bei `!extras.on`: `trainDeps()` liefert `initialBalance`, `credit`, `skinsWorn` als `undefined` und ruft weder `flushCheckIns` noch `checkIn` noch `reportCombo`; `saveCombo` und `shields` bleiben. „Freund herausfordern“ fehlt.

- [ ] **Step 1: Test** – `const d = await trainDeps(); expect([d.initialBalance, d.credit, d.skinsWorn]).toEqual([undefined, undefined, undefined]); expect(d.shields).toBeDefined();` und `TrainActions` mit `phase="solved"`, Falle-Karte: `queryByRole("button", { name: /Freund/ })` ist `null`.
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen; `blitze.spec.ts` bekommt `test.skip(true, "Blitze sind ausgeblendet (ui/features.ts)")`.
- [ ] **Step 4:** `npx vite build && npx playwright test` → alles grün, `blitze.spec` als übersprungen.

### Task 4: Neue Nutzer erleben in der ersten Runde eine Falle

Bereich App-Logik.

**Files:**
- Modify: `app/src/core/scheduler.ts` (`buildSession`), `app/src/core/sessionPlan.ts` (`planSession`)
- Test: `app/test/session.test.ts`, `app/test/session-plan.test.ts`

Regel, nur wenn `states.size === 0`: Ist unter den gewählten neuen Karten keine `trap_punish`, ersetzt die kürzeste verfügbare (`works`, `solution.length <= 5`, `byLength`) die letzte. `planSession` lässt die kürzeste Karte vorn und setzt die erste `trap_punish` an Stelle zwei. Ohne passende Falle ändert sich nichts.

- [ ] **Step 1: Tests**
  - `test("neuer Nutzer bekommt eine Falle in der ersten Runde")`: 6 `line`-Karten und 1 längere `trap_punish`, `newPerDay: 5` → Ergebnis hat 5 Karten, darunter die Falle.
  - `test("ohne kurze Falle bleibt die Auswahl")`: Falle mit 7 Zügen Lösung → nicht enthalten.
  - `test("die Falle kommt als zweite Karte")`: `planSession([line, x, y, trap], new Map(), now).cards.slice(0, 2)` → IDs `["line", "trap"]`.
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen. **Step 4:** `npx vitest run` → PASS.
**Befund 2026-12-21:** 8 der 16 Pakete haben gar keine „Falle bestrafen“-Karte: Caro-Kann, Französisch (beide), Königsindisch, London, Damengambit abgelehnt, Skandinavisch, Sizilianisch. Dort verspricht die App die erste Falle noch nicht.

- [ ] **Step 5:** Tobias fragen, ob der Karten-Bereich dort kurze Fallen ergänzen soll; auch der Falle-Moment (Task 5) erscheint dort nie (eigene Aufgabe, nicht Teil dieses Plans).

---

## Phase 2: Die Falle schnappt zu

### Task 5: Falle-Moment

**Files:**
- Create: `app/src/ui/screens/train/falle.ts`, `app/src/ui/components/FalleMoment.tsx`, `app/test/falle.test.tsx`
- Modify: `app/src/ui/screens/Train.tsx` (`onCorrectMove`, `solved`, `next`, `load`), `app/src/core/audio.ts`, `app/src/ui/theme/board.css`

**Interfaces:**
- Produces: `trapSquare(taskFen: string, solution: string[]): string` – Feld der letzten Figur, die ein **eigener** Zug schlägt; sonst bei Schach am Ende das Feld des gegnerischen Königs; sonst Zielfeld des ersten eigenen Zugs.
- Produces: `<FalleMoment col={number} row={number} />`, `aria-hidden`, Abdunkelung mit Lichtkreis auf dem Feld, 900 ms; `SoundKind` bekommt `"trap"`.

Auslöser: `card.type === "trap_punish"`, nicht geübt, Lösung nicht gezeigt. Der lösende Zug gleitet 450 ms statt `deps.animationMs`. `"trap"`: `knock` mit Stärke 1.4 und Tonhöhe 0.7, danach die `done`-Töne; ersetzt hier `"correct"`. Bei weniger Bewegung nur Aufleuchten.

- [ ] **Step 1: Tests**

```ts
test("Feld der geschlagenen Figur", () => expect(trapSquare("4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1", ["d1d5"])).toBe("d5"));
test("ohne Schlag bei Schach der König", () => expect(trapSquare("4k3/8/8/8/8/8/8/R3K3 w - - 0 1", ["a1a8"])).toBe("e8"));
test("sonst das erste Zielfeld", () => expect(trapSquare("4k3/8/8/8/8/8/8/R3K3 w - - 0 1", ["a1a4"])).toBe("a4"));
```
Dazu in Anlehnung an `train.test.tsx`: Falle gelöst → `.falle-moment` da; nach „Weiter“ weg; Linien-Karte → nie da.

- [ ] **Step 2:** FAIL. **Step 3:** umsetzen. **Step 4:** `npx tsc --noEmit -p . && npx vitest run` → PASS.
- [ ] **Step 5:** Im Browser bei 390 px hell und dunkel ansehen, Bildschirmfoto an Tobias.

---

## Phase 3: Übrige Effekte

### Task 6: Weg zeichnet sich am Rundenende

**Files:**
- Modify: `app/src/ui/components/JourneyMap.tsx`, `app/src/ui/screens/SessionDone.tsx`, `app/src/ui/training.ts`
- Test: `app/test/session-done.test.tsx`

**Interfaces:**
- `JourneyMap` neues Prop `from?: JourneyProgress`: fährt in 900 ms von `routeDistance(stops, from)` zum Stand `progress`; bei `calm()` sofort.
- `SessionDone` neues Prop `loadWay?: () => Promise<{ slug: string; from: JourneyProgress; to: JourneyProgress } | null>`. `from` wird in `trainDeps()` vor der Runde festgehalten (erste gewählte Eröffnung mit Reise unter den Karten der Runde).

Bei `!extras.on` entfällt der Konfetti-Regen.

- [ ] **Step 1: Tests** – `loadWay` liefert Daten → Element `.jmap` erscheint; liefert `null` → keins, „Fertig“ da; `.konfetti--regen` fehlt.
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen. **Step 4:** PASS.

### Task 7: Welle, Landung, Flamme, Druckgefühl

**Files:**
- Modify: `app/src/ui/components/Effekte.tsx` (`RichtigRing`), `StreakFlame.tsx`, `theme/board.css`, `theme/base.css`, `Home.tsx`
- Test: `app/test/effekte.test.tsx`

- `RichtigRing` bekommt eine zweite, brettweite Welle `span.richtig-welle`.
- `export const flammenGroesse = (days: number) => 1 + Math.min(days, 30) / 100;` als `--wuchs` auf `.streak__flamme`.
- Figuren: `--piece-ms` Standard 140 ms mit `var(--ease-out)`; `prefers-reduced-motion` bleibt ohne Bewegung.
- `.jcard:active { transform: scale(.98); }` (Knöpfe und Reiter geben schon nach).

- [ ] **Step 1: Tests** – `flammenGroesse(0) === 1`, `flammenGroesse(90) === 1.3`; `RichtigRing` rendert `.richtig-welle`.
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen.
- [ ] **Step 4:** `npx tsc --noEmit -p . && npx vitest run && npx vite build && npx playwright test` → PASS.
- [ ] **Step 5:** Im Browser hell/dunkel und mit „weniger Bewegung“ ansehen; `app/src/ui/CLAUDE.md` nachführen.
