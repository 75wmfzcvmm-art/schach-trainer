import { beforeEach, expect, test, vi } from "vitest";
import { exportBackup, importBackup } from "../src/core/backup";
import { errorText, setLeaderboardConfig, setLeaderboardFetcher, validName } from "../src/core/leaderboard";
import { blockiere, blockierte, gibFrei, istBlockiert, ladeBlockierte, meldeMail, meldeName } from "../src/core/melden";
import { getMeta, putMeta, resetDb } from "../src/data/db";

let requests: { fn: string; body: Record<string, any> }[] = [];
let respond: (fn: string, body: Record<string, any>) => Response | Promise<Response> = () => new Response("null", { status: 200 });

beforeEach(async () => {
  await resetDb();
  blockierte.value = [];
  requests = [];
  respond = () => new Response("null", { status: 200 });
  setLeaderboardConfig({ url: "https://test.supabase.co", key: "public-key" });
  setLeaderboardFetcher(vi.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    const fn = String(url).split("/rpc/")[1];
    const body = JSON.parse(String(init?.body ?? "{}"));
    requests.push({ fn, body });
    return respond(fn, body);
  }));
});

test("meldeName sends the report for the own player", async () => {
  await putMeta("player", { id: "me-1", secret: "s-1", name: "Tobias" });
  await meldeName("p-2", "cheating");
  expect(requests).toEqual([{
    fn: "lb_report_name",
    body: { p_id: "me-1", p_secret: "s-1", p_player: "p-2", p_reason: "cheating" },
  }]);
});

test("meldeName without an own player rejects with not_allowed and sends nothing", async () => {
  const error = await meldeName("p-2", "cheating").catch(e => e);
  expect((error as Error).message).toBe("not_allowed");
  expect(requests).toEqual([]);
});

test("report_limit and report_invalid become German messages", async () => {
  await putMeta("player", { id: "me-1", secret: "s-1", name: "Tobias" });
  respond = () => new Response(JSON.stringify({ message: "report_limit" }), { status: 400 });
  const limit = await meldeName("p-2", "cheating").catch(e => e);
  expect(errorText(limit)).toBe("Das waren viele Meldungen für heute.");

  respond = () => new Response(JSON.stringify({ message: "report_invalid" }), { status: 400 });
  const invalid = await meldeName("p-2", "cheating").catch(e => e);
  expect(errorText(invalid)).toBe("Dieser Name lässt sich nicht melden.");
});

test("a server without the report function gives the generic message", async () => {
  await putMeta("player", { id: "me-1", secret: "s-1", name: "Tobias" });
  respond = () => new Response(JSON.stringify({ message: "Could not find the function public.lb_report_name in the schema cache" }), { status: 404 });
  const error = await meldeName("p-2", "cheating").catch(e => e);
  expect(errorText(error)).toBe("Das hat nicht geklappt – versuch es gleich nochmal.");
});

test("meldeMail goes to support and encodes special characters in the name", () => {
  const name = "A&B?C#D\r\nBcc: evil@example.com Jürgen &body=extra";
  const href = meldeMail(name);
  expect(href.startsWith("mailto:support@zugzy.app?")).toBe(true);
  expect(href).not.toContain("\n");
  expect(href).not.toContain("\r");
  expect(href.split("?")).toHaveLength(2);
  expect(href.match(/&/g)).toHaveLength(1);

  const query = href.slice(href.indexOf("?") + 1);
  const params = new URLSearchParams(query);
  expect([...params.keys()]).toEqual(["subject", "body"]);
  expect(params.get("subject")).toBe("Zugzy: Name in der Rangliste melden");
  expect(params.get("body")).toContain(name);
  expect(params.get("body")).toContain("Ich möchte diesen Namen melden:");
});

test("blocking is persisted in IndexedDB meta and survives a reload", async () => {
  await blockiere({ id: "p-1", name: "Gegnerin" });
  expect(blockierte.value).toEqual([{ id: "p-1", name: "Gegnerin" }]);
  expect(await getMeta("lbBlockiert")).toEqual([{ id: "p-1", name: "Gegnerin" }]);

  blockierte.value = [];
  expect(await ladeBlockierte()).toEqual([{ id: "p-1", name: "Gegnerin" }]);
  expect(blockierte.value).toEqual([{ id: "p-1", name: "Gegnerin" }]);
});

test("blocking the same player twice gives one entry", async () => {
  await blockiere({ id: "p-1", name: "Gegnerin" });
  await blockiere({ id: "p-1", name: "Gegnerin" });
  expect(blockierte.value).toEqual([{ id: "p-1", name: "Gegnerin" }]);
  expect(await getMeta("lbBlockiert")).toHaveLength(1);
});

test("unblocking removes only that player", async () => {
  await blockiere({ id: "p-1", name: "Gegnerin" });
  await blockiere({ id: "p-2", name: "Rochade" });
  await gibFrei("p-1");
  expect(blockierte.value).toEqual([{ id: "p-2", name: "Rochade" }]);
  expect(await getMeta("lbBlockiert")).toEqual([{ id: "p-2", name: "Rochade" }]);
  expect(istBlockiert("p-1")).toBe(false);
  expect(istBlockiert("p-2")).toBe(true);
});

test("istBlockiert is false without an id", async () => {
  await blockiere({ id: "p-1", name: "Gegnerin" });
  expect(istBlockiert(undefined)).toBe(false);
  expect(istBlockiert("p-2")).toBe(false);
});

test("broken stored values are ignored", async () => {
  await putMeta("lbBlockiert", null);
  expect(await ladeBlockierte()).toEqual([]);
  await putMeta("lbBlockiert", "kaputt");
  expect(await ladeBlockierte()).toEqual([]);

  await putMeta("lbBlockiert", [
    null, "kaputt", 42,
    { name: "ohne id" },
    { id: 5, name: "falsche id" },
    { id: "ohne-name" },
    { id: "p-1", name: "Gegnerin" },
    { id: "p-1", name: "Doppelt" },
  ]);
  expect(await ladeBlockierte()).toEqual([{ id: "p-1", name: "Gegnerin" }]);
});

test("a backup contains blocked players and merges them back without duplicates", async () => {
  await blockiere({ id: "p-1", name: "Gegnerin" });
  await blockiere({ id: "p-2", name: "Rochade" });
  const json = JSON.parse(await (await exportBackup()).text());
  expect(json.blockiert).toEqual([
    { id: "p-1", name: "Gegnerin" },
    { id: "p-2", name: "Rochade" },
  ]);

  await resetDb();
  blockierte.value = [];
  await blockiere({ id: "p-2", name: "Rochade" });
  await blockiere({ id: "p-3", name: "Lena-K" });
  await importBackup(json);

  const list = await ladeBlockierte();
  expect(list).toHaveLength(3);
  expect(list.map(b => b.id).sort()).toEqual(["p-1", "p-2", "p-3"]);
  expect(await getMeta("lbBlockiert")).toEqual(list);
});

test("an old backup without blocked players keeps existing entries", async () => {
  await blockiere({ id: "p-1", name: "Gegnerin" });
  await importBackup({
    kind: "muster-trainer-backup", version: 2, exported: "2026-12-01T00:00:00Z",
    states: [], mistakes: [], progress: { days: [] },
  });
  expect(await ladeBlockierte()).toEqual([{ id: "p-1", name: "Gegnerin" }]);
});

test("a backup with garbage in blockiert does not throw and keeps existing entries", async () => {
  await blockiere({ id: "p-1", name: "Gegnerin" });
  await importBackup({
    kind: "muster-trainer-backup", version: 2, exported: "2026-12-01T00:00:00Z",
    states: [], mistakes: [], progress: { days: [] }, blockiert: "kaputt",
  });
  expect(await ladeBlockierte()).toEqual([{ id: "p-1", name: "Gegnerin" }]);

  await importBackup({
    kind: "muster-trainer-backup", version: 2, exported: "2026-12-01T00:00:00Z",
    states: [], mistakes: [], progress: { days: [] },
    blockiert: [null, "kaputt", 42, { name: "ohne id" }, { id: "p-2", name: "Neu" }],
  });
  const list = await ladeBlockierte();
  expect(list.map(b => b.id).sort()).toEqual(["p-1", "p-2"]);
});

test("validName refuses leetspeak, separators and reserved names", () => {
  for (const name of ["h1tl3r", "N4zi_1", "f-i-c-k", "Zugzy_Support", "Admin1"]) {
    expect(validName(name)).toMatch(/anderen Namen/);
  }
});

test("validName allows ordinary names", () => {
  for (const name of ["Tobias", "Mama_K-2", "Jürgen", "Magnus2000", "Springer-7"]) {
    expect(validName(name)).toBeNull();
  }
});

test("blocking never calls the server", async () => {
  await putMeta("player", { id: "me-1", secret: "s-1", name: "Tobias" });
  await blockiere({ id: "p-1", name: "Gegnerin" });
  await blockiere({ id: "p-1", name: "Gegnerin" });
  await gibFrei("p-1");
  await ladeBlockierte();
  expect(requests).toEqual([]);
});
