import { beforeEach, expect, test } from "vitest";
import { loadCombo, saveCombo } from "../src/core/combo";
import { resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });

test("the run of correct cards survives the end of a session", async () => {
  expect(await loadCombo()).toBe(0);
  await saveCombo(7);
  expect(await loadCombo()).toBe(7);
  await saveCombo(0);
  expect(await loadCombo()).toBe(0);
});
