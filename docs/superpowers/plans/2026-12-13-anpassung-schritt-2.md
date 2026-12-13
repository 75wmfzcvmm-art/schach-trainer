# Unsichtbare Anpassung, Schritt 2: Hilfe, neue Karten, Anfang und Ende

**Goal:** Die Stufe `calm`/`medium`/`fast` aus Schritt 1 steuert Hilfe, Zahl neuer Karten und Trick-Anteil; jede geplante Einheit beginnt leicht und endet mit einem Erfolg.

**Architecture:** Alle Werte und Regeln als reine Funktionen in `app/src/core/adapt.ts` und `app/src/core/sessionPlan.ts`. `scheduler.ts` bekommt die Stufe als Parameter, `ui/training.ts` verbindet, `Train.tsx` zeigt nur an.

**Tech Stack:** TypeScript, Preact, ts-fsrs, vitest. **Spec:** `docs/superpowers/specs/2026-12-13-unsichtbare-anpassung-design.md` (Teil 3 und 4)

## Global Constraints
- `medium` verhält sich wie heute, außer wo unten „alle Stufen“ steht. Alle neuen Parameter sind optional mit Standard `medium`/aus; bestehende Tests bleiben inhaltlich gültig.
- Gespeicherte Einstellungen werden nie verändert. Wiederholungen werden nie weggelassen.
- Keine Mutation von Eingaben, Kommentare und Texte deutsch, keine neuen Pakete, keine Änderung an Protokollformat, Karten-IDs, Kartenformat.
- Im Training wird die Anpassung nirgends erwähnt. Angezeigte Zahlen müssen stimmen.

## Review Focus
1. Nur eine oder gar keine sichere Karte, alle Karten neu, Einheit unter 4 Karten.
2. Schlusskarte wird während des Trainings gelöscht (`exists` = false): kein Hänger, kein Absturz.
3. Schlusskarte oder Zugabe wird falsch gelöst.
4. Nutzer wählt „Noch N neue Karten lernen“ trotz Stau bei `calm`: seine Karten kommen.
5. Training aus „Meine Fehler“ nach einer abgebrochenen geplanten Einheit: kein alter Plan wirkt nach.

## Task 1: `core/adapt.ts`, Test `test/adapt.test.ts`
```ts
export const ADAPT = {
  calm:   { newFactor: 0.6, failRatio: 0.10, startHintAfter: 1, targetHintAfter: 2,        revealAfter: 2 },
  medium: { newFactor: 1,   failRatio: 0.15, startHintAfter: 1, targetHintAfter: Infinity, revealAfter: 3 },
  fast:   { newFactor: 1.3, failRatio: 0.25, startHintAfter: 2, targetHintAfter: Infinity, revealAfter: 3 },
} as const;
export const CALM_DUE_LIMIT = 20;
export function newCardsPerDay(setting: number, tempo: Tempo): number   // 0 → 0, sonst max(1, round(setting × Faktor))
export function trickShare(setting: number, tempo: Tempo): number       // nur wenn |setting − DEFAULT_SETTINGS.failRatio| < 1e-6, sonst setting
export function isControlCard(id: string): boolean                      // feste Auswahl nach ID (Summe der Zeichencodes % 3 === 0)
export function hintFromStart(o: { card: Card; tempo: Tempo; isNew: boolean; firstPass: boolean; struggling: boolean }): boolean
export function hintSquares(move: string, stepMistakes: number, fromStart: boolean, tempo: Tempo): string[]
```
`hintFromStart`:
- `motif`: immer false (alle Stufen). `fast`: immer false.
- `calm`, neu, erster Durchgang, weder `motif` noch `my_mistake`: `!isControlCard(id)`; bei Kontrollkarten auch dann false, wenn `struggling`.
- sonst: `struggling`.

`hintSquares`: Startfeld, wenn `fromStart` oder `stepMistakes >= startHintAfter`; dazu Zielfeld (`move.slice(2,4)`), wenn `stepMistakes >= targetHintAfter`.
Tests: 10 → 6/10/13, 1 → 1/1/1, 0 → 0; Trick-Anteil 0,15 → 0,10/0,15/0,25, 0,30 bleibt, 0,15000000000000002 gilt als Standard; unter 300 echten IDs aus `public/packs` sind 25–42 % Kontrollkarten; jede Zeile der Hinweis-Regeln.

## Task 2: `core/scheduler.ts`, Tests in `test/scheduler.test.ts`
- `buildSession(now, cards, states, s, extraNew = 0, tempo: Tempo = "medium")`: Grundzahl `newCardsPerDay`, Trick-Anteil `trickShare`. Bei `calm` und Last ≥ `CALM_DUE_LIMIT` ist die Grundzahl 0; `extraNew` gilt trotzdem voll. Last = Karten im `pool`, die fällig sind **oder** heute wiederholt und nicht erst heute eingeführt wurden (so kommen nach dem Abarbeiten am selben Tag keine neuen nach).
  Formel mit `base = newCardsPerDay(...)`: ohne Stau `max(0, base + extraNew − introducedToday)`; bei Stau `max(0, extraNew − max(0, introducedToday − base))`.
  Zwei Tests mit `calm`, base 6, 20 fällig: heute 6 eingeführt, extra 10 → genau 10 neue; heute 16 eingeführt, extra 20 → genau 10 neue.
- `grade(state, result, ms, s, now, assisted = false)`: `correct` mit `assisted` → `Rating.Hard`, `lastResult` bleibt `"correct"`. Gilt für alle Stufen, nicht nur `calm`. `playable`/`wrong` unverändert.
- `SessionQueue(cards, opts?: { closing?: Card; encore?: boolean; comfort?: (rest: Card[]) => Card | undefined })`:
  - `closing` steht nicht in `cards`. `next()` gibt sie erst, wenn die Schlange leer ist, auch nach allen Wiederholungen. `progress.total` zählt sie von Anfang an. Wird sie falsch gelöst, gilt der normale Ablauf (2× fehlerfrei).
  - `encore`: Ist alles fertig und keine `closing` gesetzt, kommt die erste fehlerfrei im ersten Versuch gelöste Karte noch einmal, aber nie die zuletzt gespielte. Gibt es keine, endet die Einheit. `progress` zählt 1 dafür mit, solange noch offen. Danach ist Schluss, egal wie sie ausging: kein erneutes Einreihen.
  - `comfort`: Nach `record(c, false)` wird `comfort(Rest der Schlange)` gefragt. Liefert es eine Karte, kommt erst diese, dann `c`, dann der Rest. Sonst wie heute ans Ende. `c` selbst und heute schon verfehlte Karten werden vorher aus dem übergebenen Rest herausgenommen.
  - neue Getter `isEncore: boolean` (aktuelle Karte ist die Zugabe) und `isComfort: boolean` (aktuelle Karte ist Trostkarte, nur beim vorgezogenen Durchgang).
- Tests: je ein Test pro Punkt, dazu `exists` = false für `closing`, Zugabe falsch gelöst, `progress.done` nie größer als `total`, Eingabe-Array unverändert.

## Task 3: `core/sessionPlan.ts`, Test `test/session-plan.test.ts`
```ts
export const PLAN_MIN_CARDS = 4;
export interface SessionPlan { cards: Card[]; openingId?: string; closing?: Card; encore: boolean }
export function safeCards(cards: Card[], states: Map<string, CardState>, now: Date): Card[]  // fällig ≤ now, lastResult !== "wrong", absteigend nach stability, stabil sortiert
export function planSession(cards: Card[], states: Map<string, CardState>, now: Date): SessionPlan
```
- Unter 4 Karten: `{ cards, encore: false }`, unverändert.
- Sichere vorhanden: sicherste nach vorn (`openingId`); zweitsicherste aus `cards` heraus in `closing`. Nur eine sichere: `encore: true` statt `closing`.
- Keine sichere, aber neue Karten: kürzeste neue (`solution.length`, bei Gleichstand bisherige Reihenfolge) nach vorn, bevorzugt ohne `motif` und ohne Trick-Karte (`works === false`), sonst irgendeine neue; `encore: true`.
- Keine sichere und keine neue: Reihenfolge bleibt, `encore: true`.
- Übrige Reihenfolge bleibt immer erhalten, keine Karte geht verloren oder doppelt.

## Task 4: Verbinden in `ui/training.ts`, `ui/screens/Home.tsx`, `ui/screens/Settings.tsx`
- `sessionCards()` und `loadHome()` geben `await loadTempo()` an `buildSession`, damit die Zahlen auf „Heute“ zum Training passen. `loadTempo(now)` reicht `now` an `loadPracticeLog(now)` weiter.
- `startTraining()` ruft `planSession` und merkt sich `{ cards, plan }` so, dass der Plan nur gilt, wenn `trainCards.value` genau dieses Array ist (Review Focus 5). `trainCards.value = plan.cards`.
- `TrainDeps` neu, alle optional: `tempo?: Tempo`, `isNew?(id): boolean` (kein Lernstand beim Start der Einheit), `plan?: Pick<SessionPlan, "openingId" | "closing" | "encore">`, `comfort?(rest): Card | undefined` (nur bei `calm`: `safeCards(rest, states)[0]`).
- `attempt` bekommt zusätzlich `helped: boolean` und `guided: boolean`. `logCard` übernimmt `guided`. `grade(..., assisted = attempt.hinted)`.
- Motiv-Puzzles: `helped` und nicht `"wrong"` → Spielstärke bleibt gleich, das Puzzle gilt trotzdem als gewertet (alle Stufen).
- Startseite: Der Satz „Dein Tageslimit von N neuen Karten ist erreicht“ stimmt nicht mehr immer. Neu: „Stark! Für heute ist alles geschafft. Lust auf neue Karten?“ Selektoren in `test/` und `e2e/` anpassen.
- **Schalter** (Tobias, 13.12.2026): `Settings.adaptive: boolean`, Standard `true`, auch für alte Stände ohne das Feld. In den Einstellungen direkt nach „Neue Karten pro Tag“ der vorhandene Schalter-Baustein mit „Training an mich anpassen“, Hinweis „Zugzy passt Tempo und Hilfen an dein Training an.“
  Aus heißt: `loadTempo` liefert `"medium"` und speichert nichts; `logCard`, `logSession`, `logView` schreiben nichts (Prüfung in `enqueue`, also auch bei laufendem Training); `practiceLog` und `tempo` werden gelöscht, und zwar in derselben Schreibkette über `clearPracticeLog()`, damit kein wartender Eintrag das Gelöschte zurückholt. Wieder an: lernt neu ab `medium`. Anfang und Ende der Einheit bleiben auch bei „aus“.
  Kommt „aus“ über Sicherung oder Abgleich herein, gilt dasselbe beim nächsten `enqueue` bzw. `loadTempo`: vorhandene Daten löschen.
  Tests: aus → kein Eintrag, Stufe `medium`, beide Schlüssel weg; wartender Eintrag plus Ausschalten → leer; alter Stand ohne Feld → an; Schalter in der Einstellungsansicht.
- Tests in `test/practice-log-integration.test.ts` oder neuer Datei: `guided` im Protokoll, markierte fehlerfreie Karte hat früheren Termin als unmarkierte, Puzzle mit Hilfe lässt `strength` gleich, Plan wirkt nicht bei fremdem `trainCards`.

## Task 5: `ui/screens/Train.tsx`, Tests in `test/train.test.tsx`
- `SessionQueue` mit `plan` und `comfort`. `firstPass` = Karte noch nicht in `graded`.
- `fromStart` einmal je Karte beim Laden bestimmen und festhalten; für Anzeige, `hinted` und `helped` denselben Wert nutzen. `helped` = `fromStart` oder in dieser Karte wurde nach einem Fehler ein Feld markiert.
- `guided` = Anfangskarte, Schlusskarte (erster Durchgang) oder Trostkarte.
- „Zug zeigen“ bei `calm` schon nach dem 2. Fehler **zusätzlich** zu „Nochmal (3/3)“ und „Lösung“, damit die Zielfeld-Markierung im 3. Versuch wirken kann. `ATTEMPTS` bleibt 3. Bei 390 px müssen alle Knöpfe lesbar sein: „Zug zeigen“ dann als eigene Zeile unter den beiden anderen. `showMove` bleibt sonst gleich.
- Zugabe: Die Ausnahme gehört in den „wrong“-Zweig von `onMove` (dort stehen `setCombo(0)` und `deps.onCombo?.(0)`). `grade` wird für sie schon heute übersprungen, weil die Karte in `graded` steht: keine zweite Sperre einbauen.
- Tests: `calm` markiert eine neue Karte sofort und eine Kontrollkarte nicht; `calm` zeigt nach 2 Fehlern Start- und Zielfeld und „Zug zeigen“; `fast` markiert nach dem 1. Fehler nichts, nach dem 2. das Startfeld; Motiv wird bei Mühe nicht markiert; Zugabe ruft `grade` nicht erneut auf und lässt die Folge stehen; `guided` bei Anfang und Schluss.

## Task 6: Simulation `test/adapt-simulation.test.ts`, Übersichten
- 30 Tage mit `buildSession`, `grade`, `nextTempo`, `tempoScore` und festem Zufall (eigener kleiner Generator mit Startwert): Spieler mit 45 %, 75 % und 95 % Trefferquote, echte Karten aus `public/packs`. Der langsame landet bei `calm`, der schnelle bei `fast`; höchstens 4 Stufenwechsel in 30 Tagen; die fälligen Karten des langsamen Spielers steigen in den letzten 10 Tagen nicht weiter an (Mittelwert Tag 21–30 höchstens 1,25 × Tag 11–20, im Schnitt über 10 Zufallsfolgen).
- Wird eine Zusage nicht erreicht: **Test nicht weichmachen**, kein `.skip`, `.only` oder `.todo`: rot lassen und im Bericht melden.
- `app/src/core/CLAUDE.md` um `adapt.ts` und `sessionPlan.ts` ergänzen, `app/src/ui/CLAUDE.md` nur, wenn etwas falsch wird.
