import { beforeEach, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import * as scheduler from "../src/core/scheduler";
import * as db from "../src/data/db";
import { resetDb } from "../src/data/db";
import { startTraining, trainCards, trainDeps } from "../src/ui/training";
import { NO_HELP } from "../src/ui/screens/Train";
import type { Card } from "../src/core/types";
import { loadPracticeLog } from "../src/core/practiceLog";
import { clearPracticeLog, logView } from "../src/core/practiceLog";
import { loadTempo } from "../src/core/tempo";
import { getMeta, putMeta } from "../src/data/db";
import { loadSettings, saveSettings } from "../src/core/settings";

beforeEach(async () => { await resetDb(); });

test("a practiceLog write failure does not interrupt grading", async () => {
  const original = db.putMeta;
  vi.spyOn(db, "putMeta").mockImplementation(async (key, value) => {
    if (key === "practiceLog") throw new Error("quota");
    await original(key, value);
  });
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const deps = await trainDeps();
  await expect(deps.grade(example.cards[0] as Card, "correct", 1000, NO_HELP))
    .resolves.toMatchObject({ mastered: expect.any(Boolean) });
  await vi.waitFor(() => expect(warn).toHaveBeenCalled());
  vi.restoreAllMocks();
});

test("a session is logged with its start time and only solved cards", async () => {
  const before = Date.now();
  const deps = await trainDeps();
  const started = Date.now();
  await deps.grade(example.cards[0] as Card, "correct", 1000, NO_HELP);
  await deps.grade(example.cards[1] as Card, "wrong", 1000, { ...NO_HELP, mistakes: 3, revealed: true });
  await new Promise(r => setTimeout(r, 20));
  await deps.onFinish({ total: 2, correct: 1, ms: 20, newlyMastered: 0 });
  await vi.waitFor(async () => expect((await loadPracticeLog()).sessions).toHaveLength(1));
  const log = await loadPracticeLog();
  expect(log.sessions[0]).toMatchObject({ solved: 1, finished: true, afterGoal: false });
  expect(new Date(log.sessions[0].at).getTime()).toBeGreaterThanOrEqual(before);
  expect(new Date(log.sessions[0].at).getTime()).toBeLessThanOrEqual(started);
  expect(log.cards.map(c => [c.isNew, c.mistakes, c.revealed])).toEqual([[true, 0, false], [true, 3, true]]);
});

test("a session without a solved card is not logged", async () => {
  const deps = await trainDeps();
  await deps.grade(example.cards[0] as Card, "wrong", 1000, { ...NO_HELP, mistakes: 3, revealed: true });
  deps.onExit!();
  await vi.waitFor(async () => expect((await loadPracticeLog()).cards).toHaveLength(1));
  expect((await loadPracticeLog()).sessions).toEqual([]);
});

test("turning adaptive off prevents queued log writes and clears tempo state", async () => {
  await putMeta("settings", { adaptive: false });
  await putMeta("practiceLog", { cards: [], sessions: [], views: {} });
  await putMeta("tempo", { day: "2026-12-13", level: "fast" });
  const pending = logView("analyse", new Date("2026-12-13T12:00:00"));
  await loadTempo(new Date("2026-12-13T12:00:00"));
  await pending;
  expect(await loadTempo(new Date("2026-12-13T12:00:00"))).toBe("medium");
  expect(await getMeta("practiceLog")).toBeUndefined();
  expect(await getMeta("tempo")).toBeUndefined();
});

test("guided attempts are logged and assisted motif solutions leave strength unchanged", async () => {
  const motif = { ...example.cards[0], id: "guided-motif", type: "motif", rating: 1800 } as Card;
  const before = await trainDeps();
  const startingStrength = (await loadSettings()).strength;
  await before.grade(motif, "correct", 1000, { mistakes: 0, hinted: true, revealed: false, helped: true, guided: true });
  await vi.waitFor(async () => expect((await loadPracticeLog()).cards).toHaveLength(1));
  expect((await loadPracticeLog()).cards[0]).toMatchObject({ guided: true, hinted: true });
  expect((await loadSettings()).strength).toBe(startingStrength);
});

test("an unaided puzzle changes the strength, a wrong one counts even with help", async () => {
  const puzzle = (id: string) => ({ ...example.cards[0], id, type: "motif", rating: 1800 }) as Card;
  const deps = await trainDeps();
  const start = (await loadSettings()).strength;
  await deps.grade(puzzle("p1"), "correct", 1000, NO_HELP);
  const up = (await loadSettings()).strength;
  expect(up).toBeGreaterThan(start);
  await deps.grade({ ...puzzle("p2"), rating: 800 }, "wrong", 1000, { ...NO_HELP, helped: true });
  expect((await loadSettings()).strength).toBeLessThan(up);
});

test("the session plan does not leak into a training started elsewhere", async () => {
  const cards = Array.from({ length: 5 }, (_, i) => ({ ...example.cards[0], id: `plan-${i}`, entry: "x", type: "my_mistake" }) as Card);
  const buildSession = vi.spyOn(scheduler, "buildSession").mockReturnValue(cards);
  await startTraining();
  expect((await trainDeps()).plan).toMatchObject({ encore: true });
  trainCards.value = [...cards];
  expect((await trainDeps()).plan).toBeUndefined();
  buildSession.mockRestore();
  trainCards.value = null;
});

test("switching off while the tempo is being computed leaves nothing behind", async () => {
  await putMeta("tempo", { day: "2026-12-12", level: "fast" });
  const computing = loadTempo(new Date("2026-12-13T12:00:00"));
  await saveSettings({ ...(await loadSettings()), adaptive: false });
  await clearPracticeLog();
  await computing;
  expect(await getMeta("tempo")).toBeUndefined();
});
