import { getMeta, putMeta } from "../data/db";
import { MASTERED_STABILITY_DAYS } from "./config";
import type { CardState } from "./state";
import type { Card } from "./types";

export const isMastered = (s?: CardState) => !!s && s.stability >= MASTERED_STABILITY_DAYS;

export function masteredCount(cards: Card[], states: Map<string, CardState>): number {
  return new Set(cards.filter(c => isMastered(states.get(c.id))).map(c => c.id)).size;
}

/** Lokales Datum als YYYY-MM-DD. */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const prevDay = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d - 1));
};

/** Tage in Folge mit mindestens einer gelösten Karte; ein noch offener heutiger Tag bricht die Serie nicht. */
export function streak(days: string[], today: string): number {
  const set = new Set(days);
  let cursor = set.has(today) ? today : prevDay(today);
  let n = 0;
  while (set.has(cursor)) { n++; cursor = prevDay(cursor); }
  return n;
}

export async function recordSolved(now: Date): Promise<void> {
  const p = (await getMeta<{ days: string[] }>("progress")) ?? { days: [] };
  const key = dayKey(now);
  if (!p.days.includes(key)) await putMeta("progress", { days: [...p.days, key].sort() });
}

export async function currentStreak(now = new Date()): Promise<number> {
  return streak((await getMeta<{ days: string[] }>("progress"))?.days ?? [], dayKey(now));
}
