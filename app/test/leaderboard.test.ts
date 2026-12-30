import { beforeEach, expect, test, vi } from "vitest";
import { getMeta, resetDb } from "../src/data/db";
import {
  checkIn, errorText, flushCheckIns, reportCombo, getPlayer, leaderboardEnabled, registerName, removeMe, renameMe,
  setLeaderboardConfig, setLeaderboardFetcher, topList, validName,
} from "../src/core/leaderboard";
import { eigeneMeldung, ladeProfil } from "../src/core/profil";

/** Nachbildung der Supabase-Funktionen (gleiche Fehlermeldungen wie supabase/leaderboard.sql). */
function fakeServer() {
  const players = new Map<string, { secret: string; name: string; days: Set<string>; combo?: number; blitze?: number; profil?: Record<string, unknown> }>();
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
    if (!["lb_top", "lb_profile"].includes(fn) && !auth()) return err("not_allowed");
    if (fn === "lb_rename") { if (taken(b.p_name)) return err("name_taken"); players.get(b.p_id)!.name = b.p_name; return ok(null); }
    if (fn === "lb_remove") { players.delete(b.p_id); return ok(null); }
    if (fn === "lb_report_combo") { const p = players.get(b.p_id)!; p.combo = Math.max(p.combo ?? 0, b.p_combo); return ok(p.combo); }
    if (fn === "lb_report_blitze") { const p = players.get(b.p_id)!; p.blitze = Math.max(p.blitze ?? 0, b.p_total); return ok(p.blitze); }
    if (fn === "lb_report_profile") {
      // wie supabase/profil.sql: feste Grenzen, nur Kennungen der 8 Familien
      const ach: string[] | null = b.p_achievements;
      const bad = [b.p_days, b.p_longest, b.p_mastered, b.p_traps].some(n => typeof n !== "number" || n < 0) || b.p_traps > b.p_mastered
        || !Array.isArray(ach) || ach.length > 64 || ach.some(a => !/^(tage|serie|fallen|gemeistert|blitze|treue|eroeffnungen|grundlagen)-[0-9]{1,6}$/.test(a));
      if (bad) return err("profile_out_of_range");
      players.get(b.p_id)!.profil = { days: b.p_days, longest: b.p_longest, mastered: b.p_mastered, traps: b.p_traps, achievements: [...new Set(ach)].sort() };
      return ok(null);
    }
    if (fn === "lb_profile") {
      const p = players.get(b.p_player);
      if (!p) return ok(null);
      const f = p.profil ?? { days: null, longest: null, mastered: null, traps: null, achievements: null };
      return ok({ name: p.name, blitze: p.blitze ?? 0, combo: p.combo ?? 0, tier: 0, streak: p.days.size, ...f, me: b.p_player === b.p_id && p.secret === b.p_secret });
    }
    if (fn === "lb_check_in") { players.get(b.p_id)!.days.add(b.p_day); return ok(players.get(b.p_id)!.days.size); }
    if (fn === "lb_top") {
      const key = (p: { combo?: number; blitze?: number }) => (b.p_sort === "blitze" ? p.blitze : p.combo) ?? 0;
      return ok([...players.entries()].sort(([, x], [, y]) => key(y) - key(x))
        .map(([id, p], i) => ({ id, rank: i + 1, name: p.name, combo: p.combo ?? 0, blitze: p.blitze ?? 0, streak: p.days.size, me: id === b.p_id })));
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
  expect(rows).toEqual([{ id: "id-1", rank: 1, name: "Tobias", combo: 0, blitze: 0, streak: 0, me: true }]);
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

test("collected Blitze are reported only when they grew, offline ones later, and both lists sort on their own", async () => {
  const { creditCard } = await import("../src/core/blitze");
  await registerName("Tobias");
  await creditCard(3);
  await flushCheckIns();
  const first = server.players.get("id-1")!.blitze ?? 0;
  expect(first).toBeGreaterThan(0);
  const sent = server.calls.filter(c => c === "lb_report_blitze").length;
  await flushCheckIns();   // nichts Neues gesammelt: kein weiterer Aufruf
  expect(server.calls.filter(c => c === "lb_report_blitze").length).toBe(sent);
  server.setOnline(false);
  await creditCard(5);
  await flushCheckIns();
  expect(server.players.get("id-1")!.blitze).toBe(first);
  server.setOnline(true);
  await flushCheckIns();
  expect(server.players.get("id-1")!.blitze).toBeGreaterThan(first);

  server.players.set("id-9", { secret: "x", name: "Rekordhalter", days: new Set(), combo: 99, blitze: 1 });
  expect((await topList(10, "blitze"))[0].name).toBe("Tobias");
  expect((await topList(10, "combo"))[0].name).toBe("Rekordhalter");
  expect(server.fetcher.mock.calls.some(([, init]) => JSON.parse(String(init?.body)).p_sort === "combo")).toBe(true);
});

test("the profile is reported with the other numbers, only when it changed, and anyone can read it", async () => {
  const { creditCard } = await import("../src/core/blitze");
  const { putMeta } = await import("../src/data/db");
  await putMeta("progress", { days: ["2026-12-01", "2026-12-02", "2026-12-03"], frozen: [] });
  await registerName("Tobias");
  const p = server.players.get("id-1")!.profil as Record<string, unknown>;
  expect(p).toMatchObject({ days: 3, longest: 3, mastered: 0, traps: 0 });
  expect(p.achievements).toEqual(expect.arrayContaining(["tage-3"]));
  expect(await eigeneMeldung()).toMatchObject({ days: 3, longest: 3 });

  const sent = server.calls.filter(c => c === "lb_report_profile").length;
  await creditCard(3);
  await flushCheckIns();   // Blitze geändert, Profil nicht: kein neuer Profil-Aufruf
  expect(server.calls.filter(c => c === "lb_report_profile").length).toBe(sent);
  await putMeta("progress", { days: ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-05"], frozen: [] });
  await flushCheckIns();
  expect((server.players.get("id-1")!.profil as { days: number }).days).toBe(4);

  // Lesen geht auch ohne eigenen Namen
  await removeMe();
  server.players.set("id-7", { secret: "x", name: "Fremde", days: new Set(["a"]), blitze: 50, profil: { days: 9, longest: 4, mastered: 20, traps: 2, achievements: ["fallen-1"] } });
  const fremd = await ladeProfil("id-7");
  expect(fremd).toMatchObject({ name: "Fremde", blitze: 50, days: 9, mastered: 20, achievements: ["fallen-1"], me: false });
  expect(await ladeProfil("gibt-es-nicht")).toBeNull();
});

test("league badges never go to the server, but the profile shows them", async () => {
  const { putMeta } = await import("../src/data/db");
  await registerName("Tobias");
  await putMeta("ligaBest", 2);
  await putMeta("progress", { days: ["2026-12-01", "2026-12-02", "2026-12-03"], frozen: [] });
  await flushCheckIns();
  expect((server.players.get("id-1")!.profil as { achievements: string[] }).achievements).toEqual(["tage-3"]);   // sonst lehnt der Server die ganze Meldung ab
  expect((await ladeProfil("id-1"))!.achievements).toEqual(["tage-3", "liga-1", "liga-2"]);                      // eigenes Profil: höchste Liga je
  server.players.set("id-7", { secret: "x", name: "Fremde", days: new Set(), profil: { days: 1, longest: 1, mastered: 0, traps: 0, achievements: [], tier: 1 } });
  expect((await ladeProfil("id-7"))!.achievements).toEqual(["liga-1"]);
});

test("after removing the name, a new name sends the profile again", async () => {
  await registerName("Tobias");
  await removeMe();
  expect(await getMeta("lbProfilSent")).toBeNull();
  await registerName("Tobi2");
  expect([...server.players.values()][0].profil).toBeTruthy();
});

test("someone who joined before profiles sends nothing until they confirmed the notice", async () => {
  const { putMeta } = await import("../src/data/db");
  const { bestaetigeProfilHinweis, profilHinweisGesehen } = await import("../src/core/profil");
  await registerName("Tobias");
  await putMeta("lbProfilHinweis", null);   // wie ein Eintrag von vor dem 22.12.2026
  await putMeta("lbProfilSent", null);
  server.players.get("id-1")!.profil = undefined;
  await putMeta("progress", { days: ["2026-12-01"], frozen: [] });
  await flushCheckIns();
  expect(server.players.get("id-1")!.profil).toBeUndefined();
  expect(await profilHinweisGesehen()).toBe(false);
  await bestaetigeProfilHinweis();
  expect((server.players.get("id-1")!.profil as { days: number }).days).toBe(1);
});

test("the confirmation belongs to one player: another player on the same device must confirm again", async () => {
  const { putMeta } = await import("../src/data/db");
  const { profilHinweisGesehen } = await import("../src/core/profil");
  await registerName("Tobias");
  expect(await profilHinweisGesehen()).toBe(true);
  expect(server.players.get("id-1")!.profil).toBeTruthy();
  // anderer Spieler übernimmt das Gerät (z. B. Konto-Anmeldung), ohne den Hinweis gesehen zu haben
  server.players.set("id-8", { secret: "s8", name: "Andere", days: new Set() });
  await putMeta("player", { id: "id-8", secret: "s8", name: "Andere" });
  expect(await profilHinweisGesehen()).toBe(false);
  await flushCheckIns();
  expect(server.players.get("id-8")!.profil).toBeUndefined();
  await removeMe();
  expect(await getMeta("lbProfilHinweis")).toBeNull();
});
