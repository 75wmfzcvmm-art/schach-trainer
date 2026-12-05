import { beforeEach, describe, expect, it } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import type { Card, CardFile } from "../src/types";
import { clearAll, deleteCards, exportBackup, getCards, getState, importBackup, importCards, putCards, putMeta, putState } from "../src/db";
import { loadSettings } from "../src/settings";

const card = (id: string, extra: Partial<Card> = {}): Card => ({
  id, type: "trap_punish", openingEco: "C40", openingName: "King's Knight Opening",
  fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2", side: "white",
  setupMove: "f7f6", solution: ["f3e5", "f6e5", "d1h5"], playable: [], coreSquares: [],
  baseId: null, works: true, difficulty: 1500, source: "test", ...extra,
});
const file = (cards: Card[]): CardFile => ({ version: 1, generated: "2026-12-02", cards });

describe("db", () => {
  beforeEach(async () => { await clearAll(); });

  it("imports and filters cards", async () => {
    const r = await importCards(file([card("a"), card("b", { type: "key_move", openingName: "Italian Game" })]));
    expect(r).toEqual({ added: 2, updated: 0 });
    expect((await getCards({ openingName: "Italian Game" })).map(c => c.id)).toEqual(["b"]);
    expect((await getCards({ types: ["trap_punish"] })).map(c => c.id)).toEqual(["a"]);
  });

  it("reimport keeps state", async () => {
    await importCards(file([card("a")]));
    const st = { ...createEmptyCard(new Date("2026-12-01")), lastResult: "correct" as const };
    await putState("a", st);
    const r = await importCards(file([card("a", { difficulty: 1700 }), card("c")]));
    expect(r).toEqual({ added: 1, updated: 1 });
    expect((await getState("a"))?.lastResult).toBe("correct");
    expect((await getCards()).find(c => c.id === "a")?.difficulty).toBe(1700);
  });

  it("rejects unknown file versions", async () => {
    await expect(importCards({ version: 2 } as unknown as CardFile)).rejects.toThrow(/Dateiversion/);
  });

  it("export then import restores everything", async () => {
    await importCards(file([card("a")]));
    await putState("a", { ...createEmptyCard(new Date("2026-12-01")), lastResult: "wrong" });
    const blob = await exportBackup();
    await clearAll();
    expect(await getCards()).toEqual([]);
    await importBackup(blob);
    expect((await getCards()).length).toBe(1);
    const st = await getState("a");
    expect(st?.lastResult).toBe("wrong");
    expect(st?.due instanceof Date).toBe(true);
  });
});

describe("db (chess.com)", () => {
  beforeEach(async () => { await clearAll(); });
  it("putCards replaces a card with the same id and keeps its state", async () => {
    await putCards([card("m", { type: "my_mistake", solution: ["a2a3"] })]);
    await putState("m", { ...createEmptyCard(), lastResult: "wrong" });
    await putCards([card("m", { type: "my_mistake", solution: ["b2b3"] })]);
    expect((await getCards())[0].solution).toEqual(["b2b3"]);
    expect((await getState("m"))!.lastResult).toBe("wrong");
  });
  it("old settings get the new defaults", async () => {
    await putMeta("settings", { newPerDay: 5, types: ["line"] });
    const s = await loadSettings();
    expect(s.newPerDay).toBe(5);
    expect(s.gameCount).toBe(30);
    expect(s.types).toEqual(["line", "my_mistake"]);
  });
});

describe("putCards merges mistake info", () => {
  beforeEach(async () => { await clearAll(); });
  it("keeps the richer record when a single-game card is saved over a repeated one", async () => {
    await putCards([card("m", { type: "my_mistake", mistake: { played: [{ uci: "g8f6", san: "Sf6", count: 2 }, { uci: "g7g6", san: "g6", count: 1 }], games: ["a", "b", "c"] } })]);
    await putCards([card("m", { type: "my_mistake", mistake: { played: [{ uci: "g8f6", san: "Sf6", count: 1 }], games: ["a"] } })]);
    const m = (await getCards())[0].mistake!;
    expect(m.games).toEqual(["a", "b", "c"]);
    expect(m.played).toContainEqual({ uci: "g8f6", san: "Sf6", count: 2 });
    expect(m.played).toContainEqual({ uci: "g7g6", san: "g6", count: 1 });
  });
});

describe("deleteCards", () => {
  beforeEach(async () => { await clearAll(); });
  it("removes the cards and their learning state, keeps the rest", async () => {
    await putCards([card("a"), card("b")]);
    await putState("a", { ...createEmptyCard(), lastResult: "wrong" });
    await putState("b", { ...createEmptyCard(), lastResult: "correct" });
    await deleteCards(["a"]);
    expect((await getCards()).map(c => c.id)).toEqual(["b"]);
    expect(await getState("a")).toBeUndefined();
    expect((await getState("b"))!.lastResult).toBe("correct");
  });
});

