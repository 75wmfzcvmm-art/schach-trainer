import { beforeEach, expect, test, vi } from "vitest";
import { wipeAllData, type WipeDeps } from "../src/core/wipe";
import { deleteAllLocalData, getMeta, putMeta, resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });

const deps = (over: Partial<WipeDeps> = {}): WipeDeps & { calls: string[] } => {
  const calls: string[] = [];
  return {
    calls,
    signedIn: async () => false,
    hasPlayer: async () => false,
    deleteAccount: async () => { calls.push("account"); },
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

test("leaderboard entry and account are deleted on the server before local data", async () => {
  const d = deps({ signedIn: async () => true, hasPlayer: async () => true });
  await wipeAllData(d);
  expect(d.calls).toEqual(["player", "account", "local"]);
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
