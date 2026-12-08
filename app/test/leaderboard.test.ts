import { beforeEach, expect, test, vi } from "vitest";
import { getMeta, resetDb } from "../src/data/db";
import {
  checkIn, errorText, flushCheckIns, reportCombo, getPlayer, leaderboardEnabled, registerName, removeMe, renameMe,
  setLeaderboardConfig, setLeaderboardFetcher, topList, validName,
} from "../src/core/leaderboard";

/** Nachbildung der Supabase-Funktionen (gleiche Fehlermeldungen wie supabase/leaderboard.sql). */
function fakeServer() {
  const players = new Map<string, { secret: string; name: string; days: Set<string>; combo?: number }>();
  let online = true;
  const calls: string[] = [];
  const fetcher = vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    if (!online) throw new TypeError("Failed to fetch");
    const fn = String(url).split("/rpc/")[1];
    calls.push(fn);
    const b = JSON.parse(String(init?.body ?? "{}"));
    const err = (message: string) => new Response(JSON.stringify({ message }), { status: 400 });
    const ok = (v: unknown) => new Response(JSON.stringify(v), { status: 200 });
    const auth = () => players.get(b.p_id)?.secret === b.p_secret;
    const taken = (n: string) => [...players.values()].some(p => p.name.toLowerCase() === n.toLowerCase());
    if (fn === "lb_register") {
      if (taken(b.p_name)) return err("name_taken");
      const id = `id-${players.size + 1}`;
      players.set(id, { secret: `s-${id}`, name: b.p_name, days: new Set() });
      return ok({ id, secret: `s-${id}` });
    }
    if (!["lb_top"].includes(fn) && !auth()) return err("not_allowed");
    if (fn === "lb_rename") { if (taken(b.p_name)) return err("name_taken"); players.get(b.p_id)!.name = b.p_name; return ok(null); }
    if (fn === "lb_remove") { players.delete(b.p_id); return ok(null); }
    if (fn === "lb_report_combo") { const p = players.get(b.p_id)!; p.combo = Math.max(p.combo ?? 0, b.p_combo); return ok(p.combo); }
    if (fn === "lb_check_in") { players.get(b.p_id)!.days.add(b.p_day); return ok(players.get(b.p_id)!.days.size); }
    if (fn === "lb_top") {
      return ok([...players.entries()].map(([id, p], i) => ({ rank: i + 1, name: p.name, combo: p.combo ?? 0, streak: p.days.size, me: id === b.p_id })));
    }
    return err("unknown");
  });
  return { players, calls, fetcher, setOnline: (v: boolean) => { online = v; } };
}

let server: ReturnType<typeof fakeServer>;
beforeEach(async () => {
  await resetDb();
  server = fakeServer();
  setLeaderboardFetcher(server.fetcher);
  setLeaderboardConfig({ url: "https://test.supabase.co", key: "public-key" });
});

test("names: 3–20 letters, digits, _ or -, no rude words", () => {
  expect(validName("Tobias")).toBeNull();
  expect(validName("Mama_K-2")).toBeNull();
  expect(validName("Jürgen")).toBeNull();
  expect(validName("ab")).toMatch(/3 bis 20/);
  expect(validName("mit Leerzeichen")).toMatch(/3 bis 20/);
  expect(validName("hitler99")).toMatch(/anderen Namen/);
});

test("without access data nothing is sent and the leaderboard stays hidden", async () => {
  setLeaderboardConfig({ url: undefined, key: undefined });
  expect(leaderboardEnabled()).toBe(false);
  await checkIn("2026-12-08");
  await flushCheckIns();
  expect(server.fetcher).not.toHaveBeenCalled();
});

test("register keeps the secret on the device; a taken name gives a clear message", async () => {
  const me = await registerName("Tobias");
  expect(await getPlayer()).toEqual(me);
  expect(me.name).toBe("Tobias");
  const e = await registerName("tobias").catch(x => x);
  expect(errorText(e)).toBe("Der Name ist schon vergeben.");
});

test("training days are reported, offline ones later", async () => {
  await registerName("Tobias");
  server.setOnline(false);
  await checkIn("2026-12-07");
  expect(await getMeta("lbPending")).toEqual(["2026-12-07"]);
  server.setOnline(true);
  await checkIn("2026-12-08");
  expect(server.players.get("id-1")!.days).toEqual(new Set(["2026-12-07", "2026-12-08"]));
  expect(await getMeta("lbPending")).toEqual([]);
});

test("days before choosing a name are not lost", async () => {
  await checkIn("2026-12-08");
  expect(server.calls).toEqual([]);
  await registerName("Tobias");
  expect(server.players.get("id-1")!.days).toEqual(new Set(["2026-12-08"]));
});

test("top list marks my own row; rename and remove", async () => {
  await registerName("Tobias");
  const rows = await topList(5);
  expect(rows).toEqual([{ rank: 1, name: "Tobias", combo: 0, streak: 0, me: true }]);
  await renameMe("Tobi");
  expect((await getPlayer())?.name).toBe("Tobi");
  await removeMe();
  expect(await getPlayer()).toBeFalsy();
  expect(server.players.size).toBe(0);
});

test("a new record of cards in a row is reported, lower ones are not; offline it is sent later", async () => {
  await registerName("Tobias");
  await reportCombo(3);
  expect(server.players.get("id-1")!.combo).toBe(3);
  const before = server.calls.length;
  await reportCombo(2);
  expect(server.calls.length).toBe(before);              // kein neuer Rekord → nichts senden
  server.setOnline(false);
  await reportCombo(7);
  server.setOnline(true);
  await flushCheckIns();
  expect(server.players.get("id-1")!.combo).toBe(7);
});

test("training is reported once per day, not after every card", async () => {
  await registerName("Tobias");
  await checkIn("2026-12-08");
  const n = server.calls.filter(c => c === "lb_check_in").length;
  await checkIn("2026-12-08");
  await checkIn("2026-12-08");
  expect(server.calls.filter(c => c === "lb_check_in").length).toBe(n);
});
