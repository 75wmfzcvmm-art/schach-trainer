import { getMeta, putMeta } from "../data/db";
import { MASTERED_STABILITY_DAYS, MAX_FREEZES } from "./config";
import { loadSettings } from "./settings";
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
export function streak(days: string[], today: string, frozen: string[] = []): number {
  const set = new Set([...days, ...frozen]);
  let cursor = set.has(today) ? today : prevDay(today);
  let n = 0;
  while (set.has(cursor)) { n++; cursor = prevDay(cursor); }
  return n;
}

export async function recordSolved(now: Date): Promise<void> {
  const p = (await getMeta<Progress>("progress")) ?? { days: [] };
  const key = dayKey(now);
  const isNew = !p.days.includes(key);
  const days = isNew ? [...p.days, key].sort() : p.days;
  const solved = p.today?.day === key ? p.today.solved + 1 : 1;
  let freezes = p.freezes ?? 0;
  if (isNew && streak(days, key, p.frozen ?? []) > 0 && streak(days, key, p.frozen ?? []) % 7 === 0) {
    freezes = Math.min(MAX_FREEZES, freezes + 1);
  }
  await putMeta("progress", { ...p, days, freezes, today: { day: key, solved } });
}

export async function currentStreak(now = new Date()): Promise<number> {
  const p = (await getMeta<Progress>("progress")) ?? { days: [] };
  return streak(p.days, dayKey(now), p.frozen ?? []);
}

export type Progress = { days: string[]; frozen?: string[]; freezes?: number; today?: { day: string; solved: number } };

/** Zwei Stände zusammenführen (Wiederherstellen einer Sicherung): nichts geht verloren, weder Tage noch Schutz noch Tagesstand. */
export function mergeProgress(a: Progress, b: Partial<Progress> = {}): Progress {
  const out: Progress = { ...a, days: [...new Set([...a.days, ...(b.days ?? [])])].sort() };
  const frozen = [...new Set([...(a.frozen ?? []), ...(b.frozen ?? [])])].sort();
  if (frozen.length) out.frozen = frozen;
  const freezes = Math.min(MAX_FREEZES, Math.max(a.freezes ?? 0, b.freezes ?? 0));
  if (freezes || a.freezes !== undefined || b.freezes !== undefined) out.freezes = freezes;
  const ta = a.today, tb = b.today;
  if (ta || tb) {
    out.today = !ta ? tb! : !tb ? ta
      : ta.day === tb.day ? { day: ta.day, solved: Math.max(ta.solved, tb.solved) }
      : ta.day > tb.day ? ta : tb;
  }
  return out;
}

export async function dailyProgress(now = new Date()): Promise<{ solved: number; goal: number }> {
  const p = await getMeta<Progress>("progress");
  const key = dayKey(now);
  const { dailyGoal, newPerDay } = await loadSettings();
  // Am ersten Übungstag gibt es nur neue Karten: mehr als die ist nicht erreichbar.
  const firstDay = !p?.days.some(day => day < key);
  const goal = firstDay && newPerDay > 0 ? Math.min(dailyGoal, newPerDay) : dailyGoal;
  return { solved: p?.today?.day === key ? p.today.solved : 0, goal };
}

export async function freezeCount(): Promise<number> {
  return (await getMeta<Progress>("progress"))?.freezes ?? 0;
}

export async function useFreezes(now = new Date()): Promise<number> {
  const p = await getMeta<Progress>("progress");
  if (!p) return 0;
  const key = dayKey(now);
  const played = new Set([...p.days, ...(p.frozen ?? [])]);
  if (![...played].some(day => day < key)) return 0;
  let cursor = prevDay(key);
  if (played.has(cursor)) return 0;
  let gap = 0;
  while (!played.has(cursor)) {
    gap++;
    cursor = prevDay(cursor);
  }
  const available = p.freezes ?? 0;
  if (gap < 1 || gap > available) return 0;
  const frozen = [...new Set([...(p.frozen ?? []), ...Array.from({ length: gap }, (_, i) => {
    let day = prevDay(key);
    for (let j = 0; j < i; j++) day = prevDay(day);
    return day;
  })])].sort();
  await putMeta("progress", { ...p, frozen, freezes: available - gap });
  return gap;
}
