import { beforeEach, expect, test } from "vitest";
import { resetDb, putMeta } from "../src/data/db";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../src/core/settings";

beforeEach(async () => { await resetDb(); });

test("settings defaults match spec", () => {
  expect(DEFAULT_SETTINGS).toEqual({
    entries: [], variations: {}, newPerDay: 10,
    types: ["trap_punish", "key_move", "motif", "line", "my_mistake"],
    failRatio: 0.15, timeMode: false, timeLimitSec: 20,
    chesscomUser: "", gameCount: 100, excludeBullet: false, sound: true, gambiVoice: true, moveSpeed: 3, evalBar: true,
  });
});

test("load merges saved values over defaults", async () => {
  await putMeta("settings", { newPerDay: 5 });
  const s = await loadSettings();
  expect(s.newPerDay).toBe(5);
  expect(s.gameCount).toBe(100);
});

test("save then load", async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, chesscomUser: "tobias" });
  expect((await loadSettings()).chesscomUser).toBe("tobias");
});

test("older saved settings get Gambi's voice switched on", async () => {
  await putMeta("settings", { sound: false });
  const s = await loadSettings();
  expect(s.gambiVoice).toBe(true);
  expect(s.sound).toBe(false);
});
