import { describe, expect, test } from "vitest";
import { ADAPT, hintFromStart, hintSquares, newCardsPerDay, trickShare } from "../src/core/adapt";
import type { Card } from "../src/core/types";

const card = (p: Partial<Card> = {}): Card => ({ id: "abd", type: "trap_punish", entry: "", openingName: "", variation: "", fen: "", side: "white", history: [], setupMove: null, solution: ["e2e4"], playable: [], baseId: null, works: true, source: "", ...p });
describe("adaptive values", () => {
  test("new card factors and zero", () => { expect(["calm", "medium", "fast"].map(t => newCardsPerDay(10, t as "calm"))).toEqual([6, 10, 13]); expect(["calm", "medium", "fast"].map(t => newCardsPerDay(1, t as "calm"))).toEqual([1, 1, 1]); expect(newCardsPerDay(0, "fast")).toBe(0); });
  test("trick share only adapts the default", () => { expect(["calm", "medium", "fast"].map(t => trickShare(.15, t as "calm"))).toEqual([.1, .15, .25]); expect(trickShare(.3, "calm")).toBe(.3); expect(trickShare(.15000000000000002, "calm")).toBe(.1); });
  test("the square is only marked up front when it gets hard", () => {
    expect(hintFromStart({ card: card(), tempo: "calm", struggling: false })).toBe(false);
    expect(hintFromStart({ card: card(), tempo: "calm", struggling: true })).toBe(true);
    expect(hintFromStart({ card: card(), tempo: "medium", struggling: true })).toBe(true);
    expect(hintFromStart({ card: card(), tempo: "fast", struggling: true })).toBe(false);
    expect(hintFromStart({ card: card({ type: "motif" }), tempo: "calm", struggling: true })).toBe(false);
  });
  test("every tempo marks the square before it offers the solution", () => { for (const r of Object.values(ADAPT)) expect(r.startHintAfter).toBeLessThan(r.revealAfter); });
  test("hint squares use per-tempo thresholds", () => { expect(hintSquares("e2e4", 0, true, "fast")).toEqual(["e2"]); expect(hintSquares("e2e4", 1, false, "calm")).toEqual(["e2"]); expect(hintSquares("e2e4", 2, false, "calm")).toEqual(["e2", "e4"]); expect(hintSquares("e2e4", 1, false, "fast")).toEqual([]); expect(ADAPT.medium.targetHintAfter).toBe(Infinity); });
});
