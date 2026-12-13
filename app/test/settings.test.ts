import { beforeEach, expect, test } from "vitest";
import { resetDb, putMeta } from "../src/data/db";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../src/core/settings";

beforeEach(async () => { await resetDb(); });

test("settings defaults match spec", () => {
  expect(DEFAULT_SETTINGS).toEqual({
    entries: [], variations: {}, newPerDay: 10,
    adaptive: true,
    types: ["trap_punish", "key_move", "motif", "line", "trap_avoid", "my_mistake"],
    typesVersion: 2,
    failRatio: 0.15, timeMode: false, timeLimitSec: 20,
    chesscomUser: "", gameCount: 100, excludeBullet: false, sound: true, gambiVoice: true, moveSpeed: 3, evalBar: true,
    vibration: true, dailyGoal: 10, experience: "known",
    strength: 1200,
  });
});

test("adaptive is enabled for settings saved before the switch existed", async () => {
  await putMeta("settings", { newPerDay: 5 });
  expect((await loadSettings()).adaptive).toBe(true);
});

test("experience defaults to known", () => {
  expect(DEFAULT_SETTINGS.experience).toBe("known");
});

test("load merges saved values over defaults", async () => {
  await putMeta("settings", { newPerDay: 5 });
  const s = await loadSettings();
  expect(s.newPerDay).toBe(5);
  expect(s.gameCount).toBe(100);
});

test("old settings derive strength from experience and saved strength is clamped", async () => {
  await putMeta("settings", { experience: "beginner" });
  expect((await loadSettings()).strength).toBe(800);
  await putMeta("settings", { experience: "known" });
  expect((await loadSettings()).strength).toBe(1200);
  await putMeta("settings", { strength: 2500.4 });
  expect((await loadSettings()).strength).toBe(2400);
});

test("old saved types get trap avoidance enabled", async () => {
  const saved = { types: ["trap_punish", "line"] as const };
  await putMeta("settings", saved);
  const s = await loadSettings();
  expect(s.types).toEqual(["trap_punish", "line", "trap_avoid"]);
  expect(s.typesVersion).toBe(2);
  expect(saved.types).toEqual(["trap_punish", "line"]);
});

test("trap avoidance stays off for settings at types version 2", async () => {
  await putMeta("settings", { types: ["trap_punish", "line"], typesVersion: 2 });
  const s = await loadSettings();
  expect(s.types).toEqual(["trap_punish", "line"]);
  expect(s.typesVersion).toBe(2);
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

test("vibration is on by default, also for older saved settings without the field", async () => {
  expect(DEFAULT_SETTINGS.vibration).toBe(true);
  await putMeta("settings", { sound: false, evalBar: false });
  const s = await loadSettings();
  expect(s.vibration).toBe(true);
  expect(s.evalBar).toBe(false);
});

test("vibration switched off stays off", async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, vibration: false });
  expect((await loadSettings()).vibration).toBe(false);
});
