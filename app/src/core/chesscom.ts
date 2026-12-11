/** Partien von der öffentlichen chess.com-API laden (Design §9.3). Strikt nacheinander, abgeschlossene Monate aus dem Zwischenspeicher. */
import { getMeta, putMeta } from "../data/db";
import type { Side } from "./types";

const API = "https://api.chess.com/pub/player";
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const DRAWS = new Set(["agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"]);

interface ApiPlayer { username: string; result: string; rating?: number }
export interface ApiGame {
  url: string; pgn?: string; end_time: number; time_class: string; rules: string; initial_setup?: string;
  white: ApiPlayer; black: ApiPlayer; accuracies?: { white: number; black: number };
}

export interface GameSummary {
  url: string; pgn: string; endTime: number; date: string; myColor: Side; opponent: string;
  result: "win" | "loss" | "draw"; timeClass: string; accuracies?: { white: number; black: number };
}

export interface MonthCache { get(url: string): Promise<ApiGame[] | undefined>; put(url: string, games: ApiGame[]): Promise<void> }

export function memoryMonthCache(): MonthCache {
  const m = new Map<string, ApiGame[]>();
  return { get: async u => m.get(u), put: async (u, g) => { m.set(u, g); } };
}

export const idbMonthCache = (): MonthCache => ({
  get: u => getMeta<ApiGame[]>(`month:${u}`),
  put: (u, g) => putMeta(`month:${u}`, g),
});

export type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export async function fetchRapidRating(username: string, fetcher: Fetcher = (i, init) => fetch(i, init)): Promise<number | null> {
  try {
    const response = await fetcher(`${API}/${encodeURIComponent(username.trim().toLowerCase())}/stats`);
    if (!response.ok) return null;
    const data = await response.json() as { chess_rapid?: { last?: { rating?: unknown } } };
    const rating = data.chess_rapid?.last?.rating;
    return typeof rating === "number" && Number.isFinite(rating) ? rating : null;
  } catch {
    return null;
  }
}

async function getJson<T>(f: Fetcher, url: string, notFound: string): Promise<T> {
  let res: Response;
  try { res = await f(url); } catch { throw new Error("Keine Verbindung zu chess.com."); }
  if (res.status === 404) throw new Error(notFound);
  if (res.status === 429) throw new Error("chess.com bremst gerade – bitte in einer Minute noch einmal.");
  if (!res.ok) throw new Error(`chess.com antwortet nicht (Fehler ${res.status}).`);
  try { return (await res.json()) as T; } catch { throw new Error("chess.com hat unerwartet geantwortet."); }
}

const hasMoves = (pgn?: string) => !!pgn && /\b([a-h][1-8]|O-O)/.test(pgn.split(/\r?\n\r?\n/).slice(1).join(" "));
const monthLabel = (url: string) => { const [y, m] = url.split("/").slice(-2); return `${m}/${y}`; };
const isClosed = (url: string, now: Date) => {
  const [y, m] = url.split("/").slice(-2).map(Number);
  return y < now.getUTCFullYear() || (y === now.getUTCFullYear() && m < now.getUTCMonth() + 1);
};

function summarize(g: ApiGame, user: string): GameSummary | null {
  const myColor: Side | null = g.white.username.toLowerCase() === user ? "white" : g.black.username.toLowerCase() === user ? "black" : null;
  if (!myColor) return null;
  const me = g[myColor], opp = g[myColor === "white" ? "black" : "white"];
  const result = me.result === "win" ? "win" : DRAWS.has(me.result) ? "draw" : "loss";
  return {
    url: g.url, pgn: g.pgn!, endTime: g.end_time, date: new Date(g.end_time * 1000).toISOString(), myColor,
    opponent: opp.username, result, timeClass: g.time_class, ...(g.accuracies ? { accuracies: g.accuracies } : {}),
  };
}

export async function fetchRecentGames(username: string, n: number, opts: { excludeBullet: boolean; fetch?: Fetcher; cache: MonthCache; now?: Date }
): Promise<{ games: GameSummary[]; failedMonths: string[] }> {
  const user = username.trim().toLowerCase();
  const f: Fetcher = opts.fetch ?? ((i, init) => fetch(i, init));
  const now = opts.now ?? new Date();
  const { archives } = await getJson<{ archives: string[] }>(f, `${API}/${encodeURIComponent(user)}/games/archives`, "Spieler nicht gefunden.");
  const games: GameSummary[] = [];
  const failedMonths: string[] = [];
  for (const url of [...(archives ?? [])].reverse()) {
    if (games.length >= n) break;
    let list = isClosed(url, now) ? await opts.cache.get(url) : undefined;
    if (!list) {
      try {
        list = (await getJson<{ games: ApiGame[] }>(f, url, "Monat nicht gefunden.")).games ?? [];
        if (isClosed(url, now)) await opts.cache.put(url, list);
      } catch {
        failedMonths.push(monthLabel(url));
        continue;
      }
    }
    const usable = list
      .filter(g => g.rules === "chess" && (!g.initial_setup || g.initial_setup === START) && hasMoves(g.pgn))
      .filter(g => !(opts.excludeBullet && g.time_class === "bullet"))
      .sort((a, b) => b.end_time - a.end_time);
    for (const g of usable) {
      const s = summarize(g, user);
      if (s) games.push(s);
      if (games.length >= n) break;
    }
  }
  return { games, failedMonths };
}
