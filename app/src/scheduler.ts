import { createEmptyCard, fsrs, Rating, type Card as FsrsCard } from "ts-fsrs";
import type { CardState, Result } from "./db";
import type { Settings } from "./settings";
import type { Card } from "./types";

const scheduler = fsrs();

export type GradedState = CardState & { introduced: Date };

const sameDay = (a: Date | undefined, b: Date) => !!a && a.toDateString() === b.toDateString();
const group = (c: Card) => c.baseId ?? c.id;

export const family = (name: string) => name.split(":")[0].trim();

/** Lichess-Tag-Schreibweise: ohne Akzente, Apostrophe, Punkte; Leerzeichen → _ */
export const lichessTag = (name: string) =>
  name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['.]/g, "").trim().replace(/[\s_]+/g, "_");

export function matchesOpening(c: Card, selected: string[]): boolean {
  if (!selected.length) return true;
  return selected.some(sel =>
    c.type === "motif" ? lichessTag(family(sel)) === lichessTag(family(c.openingName))
      : [c.openingName, c.variation].some(n => !!n && (n === sel || n.startsWith(sel + ":") || n.startsWith(sel + ","))));
}

function eligible(c: Card, s: Settings): boolean {
  if (c.type !== "my_mistake" && !matchesOpening(c, s.openings)) return false;
  if (!s.types.includes(c.type)) return false;
  if (c.type === "motif" && (c.difficulty < s.ratingRange[0] || c.difficulty > s.ratingRange[1])) return false;
  return true;
}

/** Fällige zuerst, dann neue Karten bis newPerDay; Varianten erst nach ihrer Grundkarte, eine pro Tag. */
export function buildSession(now: Date, cards: Card[], states: Map<string, CardState>, s: Settings): Card[] {
  const pool = cards.filter(c => eligible(c, s));
  const due = pool
    .filter(c => states.has(c.id) && states.get(c.id)!.due <= now)
    .sort((a, b) => states.get(a.id)!.due.getTime() - states.get(b.id)!.due.getTime());

  const introducedToday = [...states.values()].filter(st => sameDay((st as GradedState).introduced, now)).length;
  const budget = Math.max(0, s.newPerDay - introducedToday);
  const ids = new Set(cards.map(c => c.id));
  const busyGroups = new Set<string>();
  for (const c of cards) {
    const st = states.get(c.id);
    if (c.baseId && st && sameDay(st.last_review ?? undefined, now)) busyGroups.add(group(c));
  }
  for (const c of due) if (c.baseId) busyGroups.add(group(c));

  const fresh = pool.filter(c => !states.has(c.id) && (!c.baseId || !ids.has(c.baseId) || states.has(c.baseId)));
  const bases = fresh.filter(c => !c.baseId);
  const works = fresh.filter(c => c.baseId && c.works);
  const fails = fresh.filter(c => c.baseId && !c.works);

  const picked: Card[] = [];
  let nFail = 0;
  const take = (list: Card[]): Card | undefined => {
    while (list.length) {
      const c = list.shift()!;
      if (c.baseId && busyGroups.has(group(c))) continue;
      if (c.baseId) busyGroups.add(group(c));
      return c;
    }
    return undefined;
  };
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

const RATING: Record<Result, Rating.Again | Rating.Hard | Rating.Good> = {
  wrong: Rating.Again, playable: Rating.Hard, correct: Rating.Good,
};

export function grade(state: CardState | undefined, result: Result, elapsedMs: number, s: Settings, now: Date): GradedState {
  let r = RATING[result];
  if (result === "correct" && s.timeMode && elapsedMs > s.timeLimitSec * 1000) r = Rating.Hard;
  const prev: FsrsCard = state ?? createEmptyCard(now);
  const next = scheduler.next(prev, now, r).card;
  return { ...next, lastResult: result, introduced: (state as GradedState | undefined)?.introduced ?? now };
}
