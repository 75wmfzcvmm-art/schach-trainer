# Unsichtbare Anpassung, Schritt 1: Protokoll und Lerntempo

**Goal:** Die App merkt sich auf dem Gerät, wie jemand trainiert, und berechnet daraus einmal am Tag die Stufe `calm`, `medium` oder `fast`. Sichtbar ändert sich nichts.

**Architecture:** Zwei neue Dateien in `app/src/core/`: `practiceLog.ts` (speichern, begrenzen) und `tempo.ts` (reine Berechnung plus Tagesmerker). `ui/training.ts` schreibt die Einträge, `Train.tsx` liefert nur die Fakten zum Versuch.

**Tech Stack:** TypeScript, Preact, IndexedDB über `getMeta`/`putMeta`, vitest.

**Spec:** `docs/superpowers/specs/2026-12-13-unsichtbare-anpassung-design.md` (Teil 1 und 2)

## Global Constraints
- Höchstens 300 Karteneinträge, höchstens 60 Tage alt; dieselbe Altersgrenze für Einheiten und Ansichten.
- Protokoll und Stufe liegen unter den Meta-Schlüsseln `practiceLog` und `tempo`, **nicht** in `Settings`, Sicherung oder Abgleich.
- Ein Fehler beim Protokollieren darf das Training nie stören oder verzögern.
- Keine Mutation, Kommentare auf Deutsch, keine neuen Pakete, keine sichtbare Änderung.

## Review Focus
1. Zwei Schreibvorgänge direkt hintereinander: kein Eintrag geht verloren.
2. Dieselbe Karte am selben Tag zweimal: nur der erste Durchgang zählt.
3. Defekter oder fehlender Speicherinhalt: wie leeres Protokoll behandeln.
4. Uhr zurückgestellt (Eintrag liegt in der Zukunft): kein Absturz, kein negativer Abstand.
5. „Alle Daten löschen“ entfernt beides.

## Task 1: `app/src/core/practiceLog.ts`, Test `app/test/practice-log.test.ts`
**Produces:**
```ts
export interface PracticeEntry { at: string; id: string; type: Card["type"]; trick: boolean; isNew: boolean; gapDays: number;
  mistakes: number; hinted: boolean; revealed: boolean; ms: number; guided: boolean }
export interface SessionEntry { at: string; ms: number; solved: number; finished: boolean; afterGoal: boolean }
export type LoggedView = "analyse" | "mistakes" | "ranking";
export interface PracticeLog { cards: PracticeEntry[]; sessions: SessionEntry[]; views: Record<string, Partial<Record<LoggedView, number>>> }
export const LOG_MAX_CARDS = 300; export const LOG_MAX_DAYS = 60;
export function daysBetween(a: Date, b: Date): number            // Kalendertage, nie negativ
export function withCard(log: PracticeLog, e: PracticeEntry, now: Date): PracticeLog
export function withSession(log: PracticeLog, e: SessionEntry, now: Date): PracticeLog
export function withView(log: PracticeLog, v: LoggedView, now: Date): PracticeLog   // Schlüssel dayKey(now)
export async function loadPracticeLog(): Promise<PracticeLog>
export function logCard(e: PracticeEntry, now?: Date): Promise<void>; logSession(...); logView(v, now?)   // nacheinander über eine Promise-Kette, Fehler werden mit console.warn gemeldet und geschluckt
```
Tests: 301 Karten → 300, die älteste fehlt; Eintrag älter als 60 Tage fällt raus; zweiter Eintrag gleicher `id` am selben Tag wird ignoriert, am nächsten Tag nicht; `logCard(a)` und `logCard(b)` gleichzeitig → beide da; Müll im Speicher → leeres Protokoll; `daysBetween` mit späterem ersten Datum → 0; Eingaben bleiben unverändert; `exportBackup`-Ergebnis enthält weder `practiceLog` noch `tempo`; nach `deleteAllLocalData` ist das Protokoll leer.

## Task 2: `app/src/core/tempo.ts`, Test `app/test/tempo.test.ts`
**Produces:**
```ts
export type Tempo = "calm" | "medium" | "fast";
export const TEMPO = { window: 40, minCards: 15, reviewWeight: 0.7, newWeight: 0.3, calmBelow: 0.62, calmUntil: 0.70, fastFrom: 0.88, fastUntil: 0.80 } as const;
export function tempoScore(cards: PracticeEntry[]): number | null
export function nextTempo(current: Tempo, score: number | null): Tempo
export async function loadTempo(now?: Date): Promise<Tempo>      // einmal pro Kalendertag neu, Merker { day, level } unter "tempo"
```
Gemessen: nicht `guided`, nicht `hinted`, nicht `trick`, `type !== "motif"`, und entweder `isNew` oder `gapDays >= 1`. Davon die letzten 40, unter 15 → `null`. Gelungen heißt `mistakes === 0 && !revealed`. Fehlt eine der beiden Gruppen, zählt die andere allein. Wechsel nur zur Nachbarstufe: medium→calm `< 0.62`, calm→medium `>= 0.70`, medium→fast `>= 0.88`, fast→medium `< 0.80`; `null` ändert nichts. Start: `medium`.

Tests: 14 Karten → `null`; 10 Wiederholungen (9 gelungen) und 10 neue (5 gelungen) → 0,78; nur Wiederholungen → deren Quote; Hilfe-, gelenkte, Trick- und Motivkarten ändern das Ergebnis nicht; Dauer ändert es nicht; alle Grenzwerte einzeln, auch genau auf der Grenze; calm mit 1,0 → medium, nicht fast; zweiter Aufruf am selben Tag ändert nichts trotz neuer Einträge, am nächsten Tag schon; Simulation 30 Tage mit einem gleichmäßigen Spieler (Quote 0,75) → bleibt `medium`.

## Task 3: Einbinden
- `Train.tsx`: `grade(card, result, elapsedMs, attempt)` mit `attempt: { mistakes: number; hinted: boolean; revealed: boolean }`. `mistakes = session.mistakes`, `revealed = practice || session.revealed`, `hinted` = die vorhandene „struggling“-Bedingung (2 der letzten 3 nicht fehlerfrei), berechnet **bevor** `recent` ergänzt wird. Die Bedingung nur einmal definieren und für Anzeige und Protokoll nutzen.
- `training.ts`: in `grade` nach `putState` einen Eintrag schreiben, ohne darauf zu warten. `isNew = !before`, `gapDays = daysBetween(before.last_review, jetzt)`, `trick = !card.works`, `guided = false`. `onFinish`/`onExit` schreiben die Einheit (Beginn = Aufruf von `trainDeps`, `afterGoal` = Tagesziel war beim Beginn schon erreicht); keine Einheit ohne gelöste Karte. `trainDeps` stößt `loadTempo()` an, ohne darauf zu warten.
- Ansichten: `analyse` und `ranking` beim Öffnen, `mistakes` beim Öffnen von „Meine Fehler“.
- Tests: Versuch mit Fehler, mit „struggling“ und mit gezeigter Lösung liefert die richtigen `attempt`-Werte; ein fehlschlagendes `putMeta` für das Protokoll lässt `grade` trotzdem normal enden.

## Task 4: Übersicht nachführen
`app/src/core/CLAUDE.md` um beide Dateien in je einer Zeile ergänzen.

**Prüfen:** `npx tsc --noEmit -p . && npx vitest run`, danach neuer Build und alle e2e-Tests.
