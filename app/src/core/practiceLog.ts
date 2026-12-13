import { deleteMeta, getMeta, putMeta } from "../data/db";
import { dayKey } from "./progress";
import type { Card } from "./types";
import { loadSettings } from "./settings";

export interface PracticeEntry { at: string; id: string; type: Card["type"]; trick: boolean; isNew: boolean; gapDays: number; mistakes: number; hinted: boolean; revealed: boolean; ms: number; guided: boolean }
export interface SessionEntry { at: string; ms: number; solved: number; finished: boolean; afterGoal: boolean }
export type LoggedView = "analyse" | "mistakes" | "ranking";
export interface PracticeLog { cards: PracticeEntry[]; sessions: SessionEntry[]; views: Record<string, Partial<Record<LoggedView, number>>> }
export const LOG_MAX_CARDS = 300;
export const LOG_MAX_SESSIONS = 300;
export const LOG_MAX_DAYS = 60;
const empty = (): PracticeLog => ({ cards: [], sessions: [], views: {} });
const dateOf = (value: string) => { const d = new Date(value); return Number.isNaN(d.getTime()) ? null : d; };

/** Kalendertage zwischen zwei Daten, nie negativ. */
export function daysBetween(a: Date, b: Date): number {
  const first = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const second = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  // Runden statt abschneiden: der Tag der Zeitumstellung hat nur 23 Stunden.
  return Math.max(0, Math.round((second - first) / 86_400_000));
}

function prune(log: PracticeLog, now: Date): PracticeLog {
  const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - LOG_MAX_DAYS);
  const fresh = (at: string) => { const date = dateOf(at); return !!date && daysBetween(date, now) <= LOG_MAX_DAYS && date >= cutoff; };
  const cards = log.cards.filter(e => fresh(e.at)).slice(-LOG_MAX_CARDS);
  const sessions = log.sessions.filter(e => fresh(e.at)).slice(-LOG_MAX_SESSIONS);
  const views = Object.fromEntries(Object.entries(log.views).filter(([day]) => {
    const date = dateOf(`${day}T00:00:00`);
    return date && daysBetween(date, now) <= LOG_MAX_DAYS && date >= cutoff;
  }).map(([day, counts]) => [day, { ...counts }]));
  return { cards, sessions, views };
}

export function withCard(log: PracticeLog, e: PracticeEntry, now: Date): PracticeLog {
  const base = prune(log, now);
  const date = dateOf(e.at);
  if (!date || daysBetween(date, now) > LOG_MAX_DAYS || date < new Date(now.getFullYear(), now.getMonth(), now.getDate() - LOG_MAX_DAYS)) return base;
  if (base.cards.some(c => c.id === e.id && dayKey(new Date(c.at)) === dayKey(new Date(e.at)))) return base;
  return { ...base, cards: [...base.cards, { ...e }].slice(-LOG_MAX_CARDS) };
}
export function withSession(log: PracticeLog, e: SessionEntry, now: Date): PracticeLog {
  const base = prune(log, now);
  const date = dateOf(e.at);
  if (!date || daysBetween(date, now) > LOG_MAX_DAYS || date < new Date(now.getFullYear(), now.getMonth(), now.getDate() - LOG_MAX_DAYS)) return base;
  return { ...base, sessions: [...base.sessions, { ...e }].slice(-LOG_MAX_SESSIONS) };
}
export function withView(log: PracticeLog, v: LoggedView, now: Date): PracticeLog {
  const base = prune(log, now);
  const key = dayKey(now);
  return { ...base, views: { ...base.views, [key]: { ...base.views[key], [v]: (base.views[key]?.[v] ?? 0) + 1 } } };
}
function valid(value: unknown): PracticeLog {
  if (!value || typeof value !== "object") return empty();
  const v = value as Partial<PracticeLog>;
  if (!Array.isArray(v.cards) || !Array.isArray(v.sessions) || !v.views || typeof v.views !== "object") return empty();
  return { cards: v.cards as PracticeEntry[], sessions: v.sessions as SessionEntry[], views: v.views };
}
export async function readPracticeLog(now = new Date()): Promise<PracticeLog> { return prune(valid(await getMeta<unknown>("practiceLog")), now); }
export async function loadPracticeLog(now = new Date()): Promise<PracticeLog> {
  try { return await readPracticeLog(now); } catch { return empty(); }
}

let writes: Promise<void> = Promise.resolve();
/** Leert Protokoll und Lerntempo. */
async function clear(): Promise<void> {
  await Promise.all([deleteMeta("practiceLog"), deleteMeta("tempo")]);
}

/** Über dieselbe Schreibkette: ein noch wartender Eintrag holt das Gelöschte nicht zurück. */
export function clearPracticeLog(): Promise<void> {
  writes = writes.then(async () => {
    try { await clear(); }
    catch (error) { console.warn("Trainingsprotokoll konnte nicht gelöscht werden", error); }
  });
  return writes;
}
/** Schreibt einen Schlüssel, außer die Anpassung ist inzwischen aus (dann wird geleert). */
function write(key: "practiceLog" | "tempo", value: () => Promise<unknown>): Promise<void> {
  writes = writes.then(async () => {
    try {
      if (!(await loadSettings()).adaptive) await clear();
      else await putMeta(key, await value());
    } catch (error) { console.warn(`„${key}“ konnte nicht gespeichert werden`, error); }
  });
  return writes;
}
const enqueue = (update: (log: PracticeLog, now: Date) => PracticeLog, now: Date) =>
  write("practiceLog", async () => update(await readPracticeLog(now), now));
/** Über dieselbe Schreibkette wie das Protokoll, damit Ausschalten immer beides leert. */
export const saveTempo = (state: unknown) => write("tempo", async () => state);
export const logCard = (e: PracticeEntry, now = new Date()) => enqueue((log, at) => withCard(log, e, at), now);
export const logSession = (e: SessionEntry, now = new Date()) => enqueue((log, at) => withSession(log, e, at), now);
export const logView = (v: LoggedView, now = new Date()) => enqueue(log => withView(log, v, now), now);
