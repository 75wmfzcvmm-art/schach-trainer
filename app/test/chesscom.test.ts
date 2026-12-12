import { beforeEach, expect, test } from "vitest";
import month from "./fixtures/chesscom/month.json";
import { fetchRapidRating, fetchRecentGames, memoryMonthCache, type Fetcher, type MonthCache } from "../src/core/chesscom";

const NOW = new Date("2026-12-06T10:00:00Z");
const BASE = "https://api.chess.com/pub/player/organicnapkin/games";
const PGN = '[Event "Live Chess"]\n\n1. e4 e5 2. Nf3 Nc6 *';

function game(i: number, extra: Record<string, unknown> = {}) {
  return {
    url: `https://www.chess.com/game/live/${i}`, pgn: PGN, end_time: 1764000000 + i, time_class: "blitz", rules: "chess",
    white: { username: "OrganicNapkin", result: "win" }, black: { username: "gegner", result: "resigned" }, ...extra,
  };
}

let calls: string[];
let responses: Record<string, Response | (() => Response) | Error>;
const fetcher = async (url: RequestInfo | URL) => {
  const u = String(url);
  calls.push(u);
  const r = responses[u];
  if (r instanceof Error) throw r;
  if (!r) return new Response("nicht da", { status: 404 });
  return typeof r === "function" ? r() : r.clone();
};
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
let cache: MonthCache;

beforeEach(() => {
  calls = [];
  cache = memoryMonthCache();
  responses = {
    "https://api.chess.com/pub/player/organicnapkin/games/archives": json({ archives: [`${BASE}/2026/10`, `${BASE}/2026/11`, `${BASE}/2026/12`] }),
    [`${BASE}/2026/12`]: json({ games: [game(10), game(11), game(12)] }),
    [`${BASE}/2026/11`]: json({ games: [game(1), game(2), game(3), game(4)] }),
    [`${BASE}/2026/10`]: json({ games: [game(0)] }),
  };
});

const opts = () => ({ excludeBullet: false, fetch: fetcher, cache, now: NOW });

test("stops at n games newest first", async () => {
  const r = await fetchRecentGames("organicnapkin", 5, opts());
  expect(r.games.map(g => g.url.split("/").pop())).toEqual(["12", "11", "10", "4", "3"]);
  expect(calls.some(c => c.endsWith("/2026/10"))).toBe(false);
  expect(r.games[0]).toMatchObject({ myColor: "white", result: "win", opponent: "gegner", timeClass: "blitz" });
});

test("username trimmed and lowercased", async () => {
  await fetchRecentGames("  OrganicNapkin ", 1, opts());
  expect(calls[0]).toBe("https://api.chess.com/pub/player/organicnapkin/games/archives");
});

test("filters non standard, custom start, bullet and games without moves", async () => {
  responses[`${BASE}/2026/12`] = json({ games: [
    game(20, { rules: "chess960" }),
    game(21, { initial_setup: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKB1R w KQkq - 0 1" }),
    game(22, { time_class: "bullet" }),
    game(23, { pgn: '[Event "x"]\n\n*' }),
    game(24, { initial_setup: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1" }),
  ] });
  const r = await fetchRecentGames("organicnapkin", 3, { ...opts(), excludeBullet: true });
  expect(r.games.map(g => g.url.split("/").pop())).toEqual(["24", "4", "3"]);
});

test("cached closed months are not refetched, current month always", async () => {
  await fetchRecentGames("organicnapkin", 6, opts());
  calls = [];
  await fetchRecentGames("organicnapkin", 6, opts());
  expect(calls.filter(c => c.endsWith("/2026/11"))).toHaveLength(0);
  expect(calls.filter(c => c.endsWith("/2026/12"))).toHaveLength(1);
});

test("failed month does not abort", async () => {
  responses[`${BASE}/2026/11`] = new TypeError("Failed to fetch");
  const r = await fetchRecentGames("organicnapkin", 10, opts());
  expect(r.failedMonths).toEqual(["11/2026"]);
  expect(r.games.map(g => g.url.split("/").pop())).toEqual(["12", "11", "10", "0"]);
});

test("unknown player and offline give German messages", async () => {
  responses["https://api.chess.com/pub/player/organicnapkin/games/archives"] = new Response("{}", { status: 404 });
  await expect(fetchRecentGames("organicnapkin", 5, opts())).rejects.toThrow("Spieler nicht gefunden");
  responses["https://api.chess.com/pub/player/organicnapkin/games/archives"] = new TypeError("Failed to fetch");
  await expect(fetchRecentGames("organicnapkin", 5, opts())).rejects.toThrow("Keine Verbindung zu chess.com");
});

test("non json answer gives german message", async () => {
  responses["https://api.chess.com/pub/player/organicnapkin/games/archives"] = new Response("<html>Wartung</html>", { status: 200 });
  await expect(fetchRecentGames("organicnapkin", 5, opts())).rejects.toThrow("chess.com hat unerwartet geantwortet");
});

test("real fixture month: colors and results, no chess.com accuracy", async () => {
  responses = {
    "https://api.chess.com/pub/player/organicnapkin/games/archives": json({ archives: [`${BASE}/2026/12`] }),
    [`${BASE}/2026/12`]: json(month),
  };
  const r = await fetchRecentGames("organicnapkin", 10, opts());
  const first = r.games.find(g => g.url.endsWith("/1"))!;
  expect(first).toMatchObject({ myColor: "black", result: "loss" });
  expect(first).not.toHaveProperty("accuracies");
});

test("rapid rating fetch returns rating and lowercases username", async () => {
  let url = "";
  const f: Fetcher = async input => {
    url = String(input);
    return new Response(JSON.stringify({ chess_rapid: { last: { rating: 1234 } } }), { status: 200 });
  };
  await expect(fetchRapidRating("  OrganicNapkin ", f)).resolves.toBe(1234);
  expect(url).toBe("https://api.chess.com/pub/player/organicnapkin/stats");
});

test("rapid rating returns null for HTTP, network, or missing data errors", async () => {
  const response = (status: number, body = "{}") => async () => new Response(body, { status });
  const f = async (_url: RequestInfo | URL) => new Response("{}", { status: 404 });
  await expect(fetchRapidRating("player", f)).resolves.toBeNull();
  await expect(fetchRapidRating("player", async () => { throw new Error("offline"); })).resolves.toBeNull();
  await expect(fetchRapidRating("player", response(200) as Fetcher)).resolves.toBeNull();
});
