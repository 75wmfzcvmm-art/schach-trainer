/** Übernahme des Lernstands aus der alten App (idb-keyval-Datenbanken oder Sicherung v1), Design §9.7. */
import type { Card as FsrsCard } from "ts-fsrs";
import { getMeta, getState, putCards, putMeta, putState } from "../data/db";
import { cardId, lineId, mistakeId, normalizeLine, taskEpd } from "./ids";
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from "./settings";
import type { CardState, Result } from "./state";
import type { Card, CardType, MistakeOccurrence, PackIndexEntry, Side } from "./types";

interface OldCard {
  id: string; type: CardType; openingName: string; fen: string; side: Side; setupMove: string | null;
  solution: string[]; playable?: string[]; baseId?: string | null; history?: string[]; variation?: string;
  gameUrl?: string | null; mistake?: { played: { uci: string; san: string; count: number }[]; games: string[] };
}
type OldState = FsrsCard & { lastResult: Result };
interface OldSettings { openings?: string[]; side?: Side; newPerDay?: number; failRatio?: number; timeMode?: boolean;
  timeLimitSec?: number; chesscomUser?: string; excludeBullet?: boolean; types?: CardType[] }
export interface OldData { cards: OldCard[]; states: [string, OldState][]; meta: [string, unknown][] }
export interface MigrationResult { states: Map<string, CardState>; mistakes: Card[]; settings: Partial<Settings>; report: string[] }

const DATE_KEYS = ["due", "last_review"] as const;
const revive = (s: OldState): OldState => {
  const out = { ...s } as Record<string, unknown>;
  for (const k of DATE_KEYS) if (typeof out[k] === "string") out[k] = new Date(out[k] as string);
  return out as unknown as OldState;
};

export function parseOldBackup(json: unknown): OldData {
  const d = json as { kind?: string; version?: number; cards?: OldCard[]; state?: [string, OldState][]; meta?: [string, unknown][] };
  if (d?.kind !== "schach-trainer-backup") throw new Error("Diese Datei ist keine Sicherung des Muster-Trainers.");
  return { cards: d.cards ?? [], states: (d.state ?? []).map(([k, s]) => [k, revive(s)]), meta: d.meta ?? [] };
}

/** Öffnet eine vorhandene Datenbank, ohne eine neue anzulegen (natives API: keine offenen Promises bei Abbruch). */
function openExisting(name: string): Promise<IDBDatabase | null> {
  return new Promise(resolve => {
    let req: IDBOpenDBRequest;
    try { req = indexedDB.open(name, 1); } catch { resolve(null); return; }
    req.onupgradeneeded = e => { if (e.oldVersion === 0) req.transaction?.abort(); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = e => { e.preventDefault(); resolve(null); };
    req.onblocked = () => resolve(null);
  });
}

const asPromise = <T,>(r: IDBRequest<T>) => new Promise<T>((ok, fail) => { r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error); });

async function readStore<T>(name: string, store: string): Promise<[string, T][] | null> {
  const db = await openExisting(name);
  if (!db) return null;
  try {
    if (!db.objectStoreNames.contains(store)) return null;
    const os = db.transaction(store).objectStore(store);
    const [keys, values] = await Promise.all([asPromise(os.getAllKeys()), asPromise(os.getAll())]);
    return keys.map((k, i) => [String(k), values[i] as T]);
  } catch {
    return null;
  } finally {
    db.close();
  }
}

/** Liest die alten Datenbanken, ohne sie anzulegen oder zu verändern. */
export async function readOldIdb(): Promise<OldData | null> {
  const [cards, states, meta] = await Promise.all([
    readStore<OldCard>("schach-cards", "cards"), readStore<OldState>("schach-state", "state"), readStore<unknown>("schach-meta", "meta"),
  ]);
  if (!cards?.length && !states?.length) return null;
  return { cards: (cards ?? []).map(([, c]) => c), states: states ?? [], meta: meta ?? [] };
}

/** Neue ID einer alten Karte; alte Rochaden (e1h1) werden vorher auf Standard-UCI gebracht. */
async function newIdOf(c: OldCard): Promise<string> {
  const moves = normalizeLine(c.fen, [...(c.setupMove ? [c.setupMove] : []), ...c.solution]);
  if (c.type === "line") return lineId(moves);
  const setup = c.setupMove ? moves[0] : null;
  const epd = taskEpd(c.fen, setup);
  if (c.type === "my_mistake") return mistakeId(epd);
  return cardId(c.type, epd, moves[setup ? 1 : 0]);
}

function occurrences(m: NonNullable<OldCard["mistake"]>): MistakeOccurrence[] {
  const moves = m.played.flatMap(p => Array.from({ length: Math.max(1, p.count) }, () => p));
  return m.games.map((g, i) => ({ gameUrl: g, played: moves[Math.min(i, moves.length - 1)].uci, san: moves[Math.min(i, moves.length - 1)].san }));
}

function mapEntries(s: OldSettings, catalog: PackIndexEntry[]): string[] {
  const out: string[] = [];
  for (const name of s.openings ?? []) {
    const matches = catalog.filter(e => e.name === name);
    const pick = matches.length > 1 ? matches.find(e => e.color === s.side) ?? matches[0] : matches[0];
    if (pick && !out.includes(pick.slug)) out.push(pick.slug);
  }
  return out;
}

export async function migrateOld(old: OldData, catalog: PackIndexEntry[], now = new Date()): Promise<MigrationResult> {
  const byId = new Map(old.cards.map(c => [c.id, c]));
  const states = new Map<string, CardState>();
  const report: string[] = [];
  const idOf = new Map<string, string>();
  for (const c of old.cards) {
    if (c.baseId) continue;
    try {
      idOf.set(c.id, await newIdOf(c));
    } catch {
      report.push(`${c.id}: übersprungen (Karte lässt sich nicht lesen)`);
    }
  }
  for (const [oldId, raw] of old.states) {
    const card = byId.get(oldId);
    const id = idOf.get(oldId);
    if (!card || !id) { report.push(`${oldId}: übersprungen (künstliche Variante oder Karte fehlt)`); continue; }
    const st = revive(raw);
    const lastReview = st.last_review ? new Date(st.last_review) : undefined;
    const next: CardState = { ...st, due: card.type === "key_move" ? now : new Date(st.due), introduced: lastReview ?? new Date(st.due) };
    const prev = states.get(id);
    if (!prev || (prev.last_review ?? 0) < (next.last_review ?? 0)) states.set(id, next);
  }
  const mistakes: Card[] = [];
  for (const c of old.cards.filter(c => c.type === "my_mistake" && idOf.has(c.id))) {
    mistakes.push({
      id: idOf.get(c.id)!, type: "my_mistake", entry: "", openingName: c.openingName, variation: c.variation ?? c.openingName,
      fen: c.fen, side: c.side, history: c.history ?? [], setupMove: c.setupMove, solution: c.solution, playable: [],
      baseId: null, works: true, source: "chesscom", gameUrl: c.gameUrl ?? null,
      mistake: { occurrences: c.mistake ? occurrences(c.mistake) : [] },
    });
  }
  const s = (old.meta.find(([k]) => k === "settings")?.[1] ?? {}) as OldSettings;
  const settings: Partial<Settings> = { entries: mapEntries(s, catalog) };
  for (const k of ["newPerDay", "failRatio", "timeMode", "timeLimitSec", "chesscomUser", "excludeBullet"] as const) {
    if (s[k] !== undefined) (settings as Record<string, unknown>)[k] = s[k];
  }
  return { states, mistakes, settings, report };
}

/** Schreibt eine Übernahme in den neuen Speicher; neuerer Lernstand gewinnt. */
export async function applyMigration(r: MigrationResult): Promise<{ states: number; mistakes: number }> {
  let n = 0;
  for (const [id, st] of r.states) {
    const cur = await getState(id);
    if (!cur || new Date(cur.last_review ?? 0) <= new Date(st.last_review ?? 0)) { await putState(id, st); n++; }
  }
  await putCards(r.mistakes);
  const cur = await loadSettings();
  const fresh = JSON.stringify(cur) === JSON.stringify(DEFAULT_SETTINGS);
  await saveSettings({ ...cur, ...(fresh ? r.settings : {}), entries: [...new Set([...cur.entries, ...(r.settings.entries ?? [])])] });
  return { states: n, mistakes: r.mistakes.length };
}

/** Einmalig beim Start: alte Daten übernehmen. true = es wurde übernommen. */
export async function runMigrationOnce(getCatalog: () => Promise<PackIndexEntry[]>): Promise<boolean> {
  if ((await getMeta("migratedFromV1")) !== undefined) return false;
  const old = await readOldIdb();
  if (!old) { await putMeta("migratedFromV1", false); return false; }
  let catalog: PackIndexEntry[];
  try { catalog = await getCatalog(); } catch { return false; }   // offline: beim nächsten Start erneut
  await applyMigration(await migrateOld(old, catalog));
  await putMeta("migratedFromV1", true);
  return true;
}
