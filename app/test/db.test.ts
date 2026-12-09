import { beforeEach, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import example from "../../schema/fixtures/example-pack.json";
import { dbAvailable, deleteCards, getCards, getMeta, getTrainingCards, getState, getStates, putCards, putMeta, putState, resetDb, setDbOpener } from "../src/data/db";
import type { Card } from "../src/core/types";

const [trap, line] = example.cards as Card[];

beforeEach(async () => { await resetDb(); });

test("cards by entry, same id may live in two entries", async () => {
  await putCards([trap, line, { ...trap, entry: "scotch-game-white" }]);
  expect((await getCards("italian-game-white")).map(c => c.id).sort()).toEqual([line.id, trap.id].sort());
  expect(await getCards()).toHaveLength(3);
  await deleteCards("italian-game-white", [trap.id]);
  expect((await getCards("italian-game-white")).map(c => c.id)).toEqual([line.id]);
  expect(await getCards("scotch-game-white")).toHaveLength(1);
});

test("states roundtrip with dates", async () => {
  const now = new Date("2026-12-05T10:00:00Z");
  await putState(trap.id, { ...createEmptyCard(now), lastResult: "correct", introduced: now });
  const s = await getState(trap.id);
  expect(s?.due).toBeInstanceOf(Date);
  expect(s?.introduced.toISOString()).toBe(now.toISOString());
  expect((await getStates()).size).toBe(1);
});

test("meta roundtrip", async () => {
  await putMeta("x", { a: 1 });
  expect(await getMeta("x")).toEqual({ a: 1 });
});

test("db failure shows storage notice and keeps working in memory", async () => {
  setDbOpener(() => Promise.reject(new Error("kaputt")));
  await resetDb();
  await putCards([trap]);
  expect(await getCards()).toHaveLength(1);
  expect(dbAvailable.value).toBe(false);
  setDbOpener(null);
});

test("storage the browser forbids outright (Safari: open() throws at once) still works in memory", async () => {
  await resetDb();
  setDbOpener(() => { throw new DOMException("IDBFactory.open() called in an invalid security context", "SecurityError"); });
  await putMeta("probe", 42);
  expect(await getMeta("probe")).toBe(42);
  expect(dbAvailable.value).toBe(false);
  setDbOpener(null);
});

test("write failure (storage full) falls back to memory, reads stay consistent", async () => {
  const { openDB } = await import("idb");
  setDbOpener(async () => {
    const d = await openDB("muster-trainer", 1, { upgrade(db) { for (const s of ["cards", "states", "meta"]) db.createObjectStore(s); } });
    d.put = (() => Promise.reject(new DOMException("voll", "QuotaExceededError"))) as typeof d.put;
    return d;
  });
  await resetDb();
  await putMeta("x", 1);
  expect(await getMeta("x")).toBe(1);
  expect(dbAvailable.value).toBe(false);
  setDbOpener(null);
});

test("training sees long lines as short parts, the stored pack card stays whole", async () => {
  const long = { ...line, id: "0123456789ab", solution: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "c2c3", "g8f6"] } as Card;
  await putCards([long]);
  expect((await getCards()).map(c => c.id)).toEqual(["0123456789ab"]);
  expect((await getTrainingCards()).map(c => c.id)).toEqual(["0123456789ab", "012345678901"]);
});
