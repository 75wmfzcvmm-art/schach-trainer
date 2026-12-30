import { beforeEach, expect, test, vi } from "vitest";
import { getMeta, putMeta, resetDb } from "../src/data/db";
import { START_STAND } from "../src/core/blitze";
import { registerName, setLeaderboardConfig, setLeaderboardFetcher } from "../src/core/leaderboard";
import { flushLeague, leagueStandings, leagueStatus, leagueWeek, pruefeLiga, weekPoints } from "../src/core/league";

/** Nachbildung von supabase/liga.sql (nur was der Client braucht). */
function fakeServer() {
  const reports: Record<string, unknown>[] = [];
  let weekOver = false;
  const fetcher = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const fn = String(url).split("/rpc/")[1];
    const b = JSON.parse(String(init?.body ?? "{}"));
    const ok = (v: unknown) => new Response(JSON.stringify(v), { status: 200 });
    if (fn === "lb_register") return ok({ id: "id-1", secret: "s" });
    const auth = b.p_id === "id-1" && b.p_secret === "s";
    if (fn.startsWith("league_") && !auth) return new Response(JSON.stringify({ message: "not_allowed" }), { status: 400 });
    if (fn === "league_report_points") {
      if (weekOver) return new Response(JSON.stringify({ message: "week_over" }), { status: 400 });
      reports.push(b);
      return ok(b.p_points);
    }
    if (fn === "league_status") return ok({ tier: 2, week: "2026-12-14", week_end: "2026-12-20T23:00:00+00:00", joined: true, last_tier: 1, last_result: 1 });
    if (fn === "league_standings") return ok([{ rank: 1, name: "Tobias", points: 40, me: true, zone: "up" }]);
    return ok(null);
  });
  return { reports, fetcher, setWeekOver: (v: boolean) => { weekOver = v; } };
}

const blitze = (tage: Record<string, number>) =>
  putMeta("blitze", { guthaben: 0, gesamt: 0, tage: Object.fromEntries(Object.entries(tage).map(([d, b]) => [d, { g: b, b, k: 1 }])), stand: START_STAND });

let server: ReturnType<typeof fakeServer>;
beforeEach(async () => {
  await resetDb();
  server = fakeServer();
  setLeaderboardFetcher(server.fetcher);
  setLeaderboardConfig({ url: "https://test.supabase.co", key: "public-key" });
});

test("the league week runs Monday to Sunday in German time", () => {
  expect(leagueWeek(new Date("2026-12-20T22:30:00Z"))).toBe("2026-12-14");   // Sonntag 23:30
  expect(leagueWeek(new Date("2026-12-20T23:30:00Z"))).toBe("2026-12-21");   // Montag 0:30
  expect(leagueWeek(new Date("2026-12-16T12:00:00Z"))).toBe("2026-12-14");
});

test("week points count only Blitze from Monday to Sunday", () => {
  const tage = { "2026-12-13": { g: 9, b: 9, k: 1 }, "2026-12-14": { g: 3, b: 5, k: 1 }, "2026-12-20": { g: 7, b: 7, k: 1 }, "2026-12-21": { g: 1, b: 1, k: 1 } };
  expect(weekPoints({ guthaben: 0, gesamt: 0, tage, stand: START_STAND }, "2026-12-14")).toBe(12);
});

test("weekly points are reported once they rise, never for zero, and a closed week is ignored", async () => {
  const now = new Date("2026-12-16T12:00:00Z");
  const me = await registerName("Tobias");
  await blitze({ "2026-12-13": 50 });
  await flushLeague(me, now);
  expect(server.reports).toEqual([]);                                  // nichts in dieser Woche
  await blitze({ "2026-12-13": 50, "2026-12-15": 30 });
  await flushLeague(me, now);
  expect(server.reports).toEqual([{ p_id: "id-1", p_secret: "s", p_week: "2026-12-14", p_points: 30 }]);
  await flushLeague(me, now);
  expect(server.reports.length).toBe(1);                              // kein Anstieg → nichts senden
  await blitze({ "2026-12-15": 30, "2026-12-16": 10 });
  server.setWeekOver(true);
  await expect(flushLeague(me, now)).resolves.toBeUndefined();
  server.setWeekOver(false);
  await flushLeague(me, now);
  expect(server.reports.at(-1)?.p_points).toBe(40);                   // nach dem Fehler erneut gemeldet
});

test("status and standings need a leaderboard name", async () => {
  expect(await leagueStatus()).toBeNull();
  expect(await leagueStandings()).toEqual([]);
  await registerName("Tobias");
  expect((await leagueStatus())?.tier).toBe(2);
  expect((await leagueStandings())[0]).toMatchObject({ me: true, zone: "up" });
});

test("the promotion check asks the server once a week and remembers the best league", async () => {
  const calls = () => server.fetcher.mock.calls.filter(c => String(c[0]).endsWith("/league_status")).length;
  const now = new Date("2026-12-16T12:00:00Z");
  await pruefeLiga(now);
  expect(calls()).toBe(0);                                             // ohne Namen keine Anfrage
  await registerName("Tobias");
  await pruefeLiga(now);
  await pruefeLiga(now);
  expect(calls()).toBe(1);
  expect(await getMeta("ligaBest")).toBe(2);
  await pruefeLiga(new Date("2026-12-22T12:00:00Z"));
  expect(calls()).toBe(2);
});

test("a failed promotion check is repeated next time", async () => {
  const now = new Date("2026-12-16T12:00:00Z");
  await registerName("Tobias");
  setLeaderboardFetcher(vi.fn(async () => { throw new Error("offline"); }));
  await expect(pruefeLiga(now)).resolves.toBeUndefined();
  expect(await getMeta("ligaBest")).toBeUndefined();
  setLeaderboardFetcher(server.fetcher);
  await pruefeLiga(now);
  expect(await getMeta("ligaBest")).toBe(2);
});
