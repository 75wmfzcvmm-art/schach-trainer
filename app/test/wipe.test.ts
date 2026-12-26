import { beforeEach, expect, test, vi } from "vitest";
import { wipeAllData, type WipeDeps } from "../src/core/wipe";
import { fakeServer } from "./helpers/fakeServer";
import { deleteAllLocalData, getMeta, putMeta, resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });

const deps = (over: Partial<WipeDeps> = {}): WipeDeps & { calls: string[] } => {
  const calls: string[] = [];
  return {
    calls,
    signedIn: async () => false,
    hasPlayer: async () => false,
    deleteAccount: async () => { calls.push("account"); return { apple: false }; },
    removePlayer: async () => { calls.push("player"); },
    deleteLocal: async () => { calls.push("local"); },
    ...over,
  };
};

test("without account or leaderboard entry only local data is deleted", async () => {
  const d = deps();
  await wipeAllData(d);
  expect(d.calls).toEqual(["local"]);
});

test("account and leftover leaderboard entry are deleted on the server before local data", async () => {
  const d = deps({ signedIn: async () => true, hasPlayer: async () => true });
  await wipeAllData(d);
  expect(d.calls).toEqual(["account", "player", "local"]);
});

test("signed-in account without entry is deleted", async () => {
  const d = deps({ signedIn: async () => true });
  await wipeAllData(d);
  expect(d.calls).toEqual(["account", "local"]);
});

test("anonymous leaderboard entry is removed before local data", async () => {
  const d = deps({ hasPlayer: async () => true });
  await wipeAllData(d);
  expect(d.calls).toEqual(["player", "local"]);
});

test("server failure keeps local data and explains why", async () => {
  const deleteLocal = vi.fn(async () => undefined);
  const d = deps({ hasPlayer: async () => true, removePlayer: async () => { throw new Error("offline"); }, deleteLocal });
  await expect(wipeAllData(d)).rejects.toThrow(/nichts gelöscht/);
  expect(deleteLocal).not.toHaveBeenCalled();
});

test("deleteAllLocalData removes learning state and settings", async () => {
  await putMeta("settings", { dailyGoal: 30 });
  await putMeta("player", { id: "x", secret: "y", name: "Ich" });
  await deleteAllLocalData();
  expect(await getMeta("settings")).toBeUndefined();
  expect(await getMeta("player")).toBeUndefined();
});

test("offline while signed in: nothing is deleted, also when the session needs renewing", async () => {
  const s = fakeServer(); s.offline = true;
  await putMeta("session", { access: "a", refresh: "r", expiresAt: 0, email: "a@example.test", userId: "u", providers: ["email"], ready: true });
  await putMeta("progress", { days: ["2026-12-12"] });
  await expect(wipeAllData()).rejects.toThrow(/nichts gelöscht/);
  expect(await getMeta("progress")).toEqual({ days: ["2026-12-12"] });
});

test("only the name could not be deleted: the message says so", async () => {
  const d = deps({ signedIn: async () => true, hasPlayer: async () => true, removePlayer: async () => { throw new Error("offline"); } });
  await expect(wipeAllData(d)).rejects.toThrow(/Konto ist gelöscht/);
  expect(d.calls).toEqual(["account"]);
});

test("cancelled at Apple: nothing is deleted", async () => {
  const d = deps({ signedIn: async () => true, deleteAccount: async () => { throw new Error("login_cancelled"); } });
  await expect(wipeAllData(d)).rejects.toThrow(/Abgebrochen/);
  expect(d.calls).toEqual([]);
});

test("signed out in the meantime: nothing is deleted, the second tap only clears this device", async () => {
  const s = fakeServer(); s.auth.sessions.clear();   // überall abgemeldet; das Konto kann noch da sein
  await putMeta("session", { access: "a", refresh: "r", expiresAt: 0, email: "a@example.test", userId: "u", providers: ["email"], ready: true });
  await putMeta("progress", { days: ["2026-12-12"] });
  await expect(wipeAllData()).rejects.toThrow(/nicht mehr angemeldet/);
  expect(await getMeta("progress")).toEqual({ days: ["2026-12-12"] });
  await wipeAllData();
  expect(await getMeta("progress")).toBeUndefined();
});
