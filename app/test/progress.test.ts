import { DEFAULT_SETTINGS, saveSettings } from "../src/core/settings";
import { beforeEach, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { currentStreak, dailyProgress, dayKey, freezeCount, isMastered, masteredCount, recordSolved, streak, useFreezes } from "../src/core/progress";
import { DAILY_GOAL, MAX_FREEZES } from "../src/core/config";
import { putMeta } from "../src/data/db";
import { getMeta, resetDb } from "../src/data/db";
import type { Card } from "../src/core/types";

beforeEach(async () => { await resetDb(); });

test("streak counts consecutive days and survives open today", () => {
  expect(streak(["2026-12-03", "2026-12-04"], "2026-12-05")).toBe(2);
  expect(streak(["2026-12-03", "2026-12-04", "2026-12-05"], "2026-12-05")).toBe(3);
  expect(streak(["2026-12-01", "2026-12-03"], "2026-12-05")).toBe(0);
  expect(streak([], "2026-12-05")).toBe(0);
});

test("recordSolved stores local day once", async () => {
  const d = new Date("2026-12-05T23:30:00");
  await recordSolved(d);
  await recordSolved(d);
  expect((await getMeta<{ days: string[] }>("progress"))!.days).toEqual([dayKey(d)]);
});

test("mastered at stability 21", () => {
  const s = (stability: number) => ({ ...createEmptyCard(new Date()), stability, lastResult: "correct" as const, introduced: new Date() });
  expect(isMastered(s(21))).toBe(true);
  expect(isMastered(s(20.9))).toBe(false);
  const cards = [{ id: "a" }, { id: "b" }, { id: "a" }] as Card[];
  expect(masteredCount(cards, new Map([["a", s(30)], ["b", s(3)]]))).toBe(1);
});

const at = (day: string) => new Date(`${day}T12:00:00`);
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `2026-12-${String(from + i).padStart(2, "0")}`);

test("frozen days keep the streak alive", () => {
  expect(streak(["2026-12-01", "2026-12-03"], "2026-12-04", ["2026-12-02"])).toBe(3);
});

test("the daily goal counts correct cards of today only", async () => {
  expect(DAILY_GOAL).toBe(10);
  await recordSolved(at("2026-12-05"));
  await recordSolved(at("2026-12-05"));
  await recordSolved(at("2026-12-05"));
  expect(await dailyProgress(at("2026-12-05"))).toEqual({ solved: 3, goal: 10 });
  expect(await dailyProgress(at("2026-12-06"))).toEqual({ solved: 0, goal: 10 });
});

test("the daily goal follows the setting", async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, dailyGoal: 20 });
  await putMeta("progress", { days: ["2026-12-04"] });
  expect((await dailyProgress(at("2026-12-05"))).goal).toBe(20);
});

test("on the first day the goal is capped at the new cards one day offers", async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, dailyGoal: 20, newPerDay: 5 });
  expect((await dailyProgress(at("2026-12-05"))).goal).toBe(5);
  await recordSolved(at("2026-12-05"));
  expect((await dailyProgress(at("2026-12-05"))).goal).toBe(5);
  // Ab dem zweiten Übungstag gilt wieder das eingestellte Ziel
  expect((await dailyProgress(at("2026-12-06"))).goal).toBe(20);
});

test("the first-day cap never raises the goal and ignores zero new cards", async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, dailyGoal: 10, newPerDay: 30 });
  expect((await dailyProgress(at("2026-12-05"))).goal).toBe(10);
  await saveSettings({ ...DEFAULT_SETTINGS, dailyGoal: 10, newPerDay: 0 });
  expect((await dailyProgress(at("2026-12-05"))).goal).toBe(10);
});

test("every 7 days in a row earn one streak freeze, at most MAX_FREEZES", async () => {
  expect(MAX_FREEZES).toBe(2);
  await putMeta("progress", { days: range(1, 6) });
  await recordSolved(at("2026-12-07"));
  await recordSolved(at("2026-12-07"));                    // gleicher Tag: kein zweiter Schutz
  expect(await freezeCount()).toBe(1);
  await putMeta("progress", { days: range(1, 27), freezes: 2 });
  await recordSolved(at("2026-12-28"));
  expect(await freezeCount()).toBe(2);
});

test("a missed day is filled by a freeze when the app opens", async () => {
  await putMeta("progress", { days: range(1, 5), freezes: 1 });
  expect(await useFreezes(at("2026-12-07"))).toBe(1);      // 6. Dezember verpasst
  expect(await freezeCount()).toBe(0);
  expect(await currentStreak(at("2026-12-07"))).toBe(6);
  expect(await useFreezes(at("2026-12-07"))).toBe(0);      // nicht doppelt
});

test("no freeze is used without a gap, without freezes, or for a gap that is too long", async () => {
  await putMeta("progress", { days: range(1, 6), freezes: 1 });
  expect(await useFreezes(at("2026-12-07"))).toBe(0);      // gestern gespielt
  await putMeta("progress", { days: range(1, 5) });
  expect(await useFreezes(at("2026-12-07"))).toBe(0);      // kein Schutz vorhanden
  expect(await currentStreak(at("2026-12-07"))).toBe(0);
  await putMeta("progress", { days: range(1, 5), freezes: 1 });
  expect(await useFreezes(at("2026-12-08"))).toBe(0);      // 2 Tage verpasst, nur 1 Schutz
  expect(await freezeCount()).toBe(1);
  await putMeta("progress", { days: [], freezes: 2 });
  expect(await useFreezes(at("2026-12-08"))).toBe(0);      // keine Serie, nichts zu retten
});

test("two freezes cover two missed days", async () => {
  await putMeta("progress", { days: range(1, 5), freezes: 2 });
  expect(await useFreezes(at("2026-12-08"))).toBe(2);
  expect(await currentStreak(at("2026-12-08"))).toBe(7);
});
