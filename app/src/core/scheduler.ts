/** Sitzungsplanung und Benotung mit FSRS (Design §7.5, §9.2). */
import { createEmptyCard, fsrs, generatorParameters, Rating, type Card as FsrsCard } from "ts-fsrs";
import type { Settings } from "./settings";
import type { CardState, Result } from "./state";
import type { Card } from "./types";
import { RARE, stationNames, stationRanks } from "./path";
import { motifInRange, rareUnlocked, unlockedStationCount } from "./strength";

const f = fsrs(generatorParameters({ enable_fuzz: false }));
const sameDay = (a: Date | null | undefined, b: Date) => !!a && new Date(a).toDateString() === b.toDateString();
const group = (c: Card) => c.baseId ?? c.id;

export function matchesSelection(c: Card, s: Settings): boolean {
  if (!s.types.includes(c.type)) return false;
  if (c.type === "my_mistake") return true;
  if (!s.entries.includes(c.entry)) return false;
  const chosen = s.variations[c.entry] ?? [];
  return !chosen.length || chosen.some(v => c.variation === v || c.variation.startsWith(`${v},`) || c.variation.startsWith(`${v}:`));
}

function selectable(cards: Card[], states: Map<string, CardState>, s: Settings) {
  const unique = new Map<string, Card>();
  for (const c of cards) if (matchesSelection(c, s) && !unique.has(c.id)) unique.set(c.id, c);
  const pool = [...unique.values()];
  const fresh = pool.filter(c => !states.has(c.id) && (!c.baseId || !unique.has(c.baseId) || states.has(c.baseId)));
  return { pool, fresh };
}

/** Neue Karten der Eröffnungen abwechselnd, damit eine neu gewählte Eröffnung sofort drankommt. */
function interleave(list: Card[]): Card[] {
  const groups = new Map<string, Card[]>();
  for (const c of list) groups.set(c.entry, [...(groups.get(c.entry) ?? []), c]);
  const lists = [...groups.values()];
  const out: Card[] = [];
  for (let i = 0; out.length < list.length; i++) for (const g of lists) if (i < g.length) out.push(g[i]);
  return out;
}

/** Wie viele gewählte Karten noch nie geübt wurden (auch über das Tageslimit hinaus). */
export function unseenCount(cards: Card[], states: Map<string, CardState>, s: Settings): number {
  return selectable(cards, states, s).fresh.length;
}

/** Fällige zuerst (nach Fälligkeit), dann neue bis newPerDay (+ extraNew); ähnliche Stellungen erst nach ihrer Grundkarte, eine je Muster und Tag. */
export function buildSession(now: Date, cards: Card[], states: Map<string, CardState>, s: Settings, extraNew = 0): Card[] {
  const { pool, fresh } = selectable(cards, states, s);
  const due = pool
    .filter(c => states.has(c.id) && new Date(states.get(c.id)!.due) <= now)
    .sort((a, b) => new Date(states.get(a.id)!.due).getTime() - new Date(states.get(b.id)!.due).getTime());

  const introducedToday = [...states.values()].filter(st => sameDay(st.introduced, now)).length;
  const budget = Math.max(0, s.newPerDay + extraNew - introducedToday);
  const busy = new Set<string>();
  for (const c of pool) if (c.baseId && sameDay(states.get(c.id)?.last_review, now)) busy.add(group(c));
  for (const c of due) if (c.baseId) busy.add(group(c));

  // Je Eröffnung die aktuelle Station des Wegs zuerst (stabile Sortierung: innerhalb einer Station Paketreihenfolge)
  const ranks = stationRanks(cards, s);
  const names = stationNames(cards, s);
  const rank = (c: Card) => ranks.get(c.id) ?? Number.MAX_SAFE_INTEGER;
  let allowedStations = unlockedStationCount(s.strength);
  let unlockRareFallback = false;
  const canIntroduce = (c: Card) => {
    if (c.type === "motif") return motifInRange(c, s.strength);
    if ((s.variations[c.entry] ?? []).length) return true;
    const r = rank(c);
    return r < allowedStations && (names.get(c.id) !== RARE || rareUnlocked(s.strength) || unlockRareFallback);
  };
  // Nie leer laufen lassen: reicht die aktuelle Freigabe nicht für neue Karten, öffne Stationen schrittweise.
  while (!fresh.some(canIntroduce) && allowedStations < Infinity) {
    if (fresh.some(c => c.type !== "motif" && !(s.variations[c.entry] ?? []).length && rank(c) >= allowedStations)) allowedStations++;
    else { unlockRareFallback = true; break; }
  }
  const ordered = [...fresh].filter(canIntroduce).sort((a, b) => {
    if (a.type === "motif" && b.type === "motif" && a.rating !== undefined && b.rating !== undefined)
      return Math.abs(a.rating - (s.strength + 50)) - Math.abs(b.rating - (s.strength + 50));
    return rank(a) - rank(b);
  });
  const bases = interleave(ordered.filter(c => !c.baseId));
  const works = interleave(ordered.filter(c => c.baseId && c.works));
  const fails = interleave(ordered.filter(c => c.baseId && !c.works));
  const take = (list: Card[]): Card | undefined => {
    while (list.length) {
      const c = list.shift()!;
      if (c.baseId && busy.has(group(c))) continue;
      if (c.baseId) busy.add(group(c));
      return c;
    }
    return undefined;
  };
  const picked: Card[] = [];
  let nFail = 0;
  while (picked.length < budget) {
    let c = take(bases);
    if (!c) {
      const wantFail = nFail < Math.round(s.failRatio * (picked.length + 1));
      c = wantFail ? take(fails) ?? take(works) : take(works) ?? take(fails);
      if (c && !c.works) nFail++;
    }
    if (!c) break;
    picked.push(c);
  }
  return [...due, ...picked];
}

const RATING = { wrong: Rating.Again, playable: Rating.Hard, correct: Rating.Good } as const;

export function grade(state: CardState | undefined, result: Result, elapsedMs: number, s: Settings, now: Date): CardState {
  let r: Rating = RATING[result];
  if (result === "correct" && s.timeMode && elapsedMs > s.timeLimitSec * 1000) r = Rating.Hard;
  const prev: FsrsCard = state ?? createEmptyCard(now);
  const next = f.next(prev, now, r as Rating.Again | Rating.Hard | Rating.Good).card;
  return { ...next, lastResult: result, introduced: state?.introduced ?? now };
}

/**
 * Reihenfolge innerhalb einer Sitzung: Sitzt eine Karte beim ersten Versuch fehlerfrei, ist sie fertig.
 * Nach einem Fehler kommt sie nach einer Runde wieder, bis sie REPEATS_AFTER_MISTAKE-mal hintereinander
 * fehlerfrei gelöst ist; jeder weitere Fehler setzt den Zähler zurück. Entfernte Karten werden übersprungen.
 */
export const REPEATS_AFTER_MISTAKE = 2;

export class SessionQueue {
  private queue: Card[];
  private streak = new Map<string, number>();
  private missed = new Set<string>();
  private current: Card | null = null;
  private done = 0;
  constructor(cards: Card[]) { this.queue = [...cards]; }

  next(exists: (id: string) => boolean): Card | undefined {
    while (this.queue.length) {
      const c = this.queue.shift()!;
      if (exists(c.id)) { this.current = c; return c; }
    }
    this.current = null;
    return undefined;
  }

  /** Ergebnis eines Versuchs: fehlerfrei zählt hoch, ein Fehler setzt zurück; nicht fertig → ans Ende. */
  record(c: Card, clean: boolean): void {
    if (!clean) this.missed.add(c.id);
    const n = clean ? this.streakOf(c.id) + 1 : 0;
    this.streak.set(c.id, n);
    this.done++;
    this.current = null;
    if (n < this.needed(c.id)) this.queue.push(c);
  }

  /** Wie oft diese Karte schon hintereinander richtig war. */
  streakOf(id: string): number { return this.streak.get(id) ?? 0; }

  /** Wie viele fehlerfreie Lösungen in Folge die Karte braucht: 1, nach einem Fehler REPEATS_AFTER_MISTAKE. */
  needed(id: string): number { return this.missed.has(id) ? REPEATS_AFTER_MISTAKE : 1; }

  /** Versuche erledigt / insgesamt nötig (für die Fortschrittsleiste). */
  get progress(): { done: number; total: number } {
    const need = (c: Card) => this.needed(c.id) - this.streakOf(c.id);
    const open = [...this.queue, ...(this.current ? [this.current] : [])];
    return { done: this.done, total: this.done + open.reduce((a, c) => a + need(c), 0) };
  }
}
