import { beforeEach, expect, test } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../src/core/settings";
import type { Card } from "../src/core/types";
import { resetDb } from "../src/data/db";
import { trainDeps } from "../src/ui/training";

beforeEach(async () => { await resetDb(); await saveSettings({ ...DEFAULT_SETTINGS, strength: 1200 }); });
const motif = { ...example.cards[0], type: "motif", rating: 1200 } as Card;

test("a solved puzzle raises the strength, a failed one lowers it", async () => {
  const deps = await trainDeps();
  await deps.grade(motif, "correct", 1000);
  expect((await loadSettings()).strength).toBe(1212);
  await deps.grade({ ...motif, id: "other" }, "wrong", 1000);
  expect((await loadSettings()).strength).toBeLessThan(1212);
});

test("only the first attempt at a puzzle counts in a session", async () => {
  const deps = await trainDeps();
  await deps.grade(motif, "wrong", 1000);
  const afterFail = (await loadSettings()).strength;
  await deps.grade(motif, "correct", 1000);                // Wiederholung nach dem Fehler
  await deps.grade(motif, "correct", 1000);
  expect((await loadSettings()).strength).toBe(afterFail);
});
