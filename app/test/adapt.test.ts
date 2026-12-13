import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import index from "../public/packs/index.json";
import { ADAPT, hintFromStart, hintSquares, isControlCard, newCardsPerDay, trickShare } from "../src/core/adapt";
import type { Card } from "../src/core/types";

const card = (p: Partial<Card> = {}): Card => ({ id: "abd", type: "trap_punish", entry: "", openingName: "", variation: "", fen: "", side: "white", history: [], setupMove: null, solution: ["e2e4"], playable: [], baseId: null, works: true, source: "", ...p });
describe("adaptive values", () => {
  test("new card factors and zero", () => { expect(["calm", "medium", "fast"].map(t => newCardsPerDay(10, t as "calm"))).toEqual([6, 10, 13]); expect(["calm", "medium", "fast"].map(t => newCardsPerDay(1, t as "calm"))).toEqual([1, 1, 1]); expect(newCardsPerDay(0, "fast")).toBe(0); });
  test("trick share only adapts the default", () => { expect(["calm", "medium", "fast"].map(t => trickShare(.15, t as "calm"))).toEqual([.1, .15, .25]); expect(trickShare(.3, "calm")).toBe(.3); expect(trickShare(.15000000000000002, "calm")).toBe(.1); });
  test("fixed IDs distribute control cards", () => { const ids = index.entries.flatMap(entry => (JSON.parse(readFileSync(resolve(process.cwd(), "public/packs", `${entry.slug}.json`), "utf8")).cards as Card[]).map(c => c.id)); const share = ids.filter(isControlCard).length / ids.length; expect(share).toBeGreaterThanOrEqual(.25); expect(share).toBeLessThanOrEqual(.42); });
  test("hint rules by tempo and context", () => {
    expect(hintFromStart({ card: card(), tempo: "calm", isNew: true, firstPass: true, struggling: false })).toBe(true);
    const control = card({ id: "abc" }); expect(isControlCard(control.id)).toBe(true);
    expect(hintFromStart({ card: control, tempo: "calm", isNew: true, firstPass: true, struggling: true })).toBe(false);
    expect(hintFromStart({ card: card(), tempo: "calm", isNew: false, firstPass: true, struggling: true })).toBe(true);
    expect(hintFromStart({ card: card(), tempo: "calm", isNew: true, firstPass: false, struggling: false })).toBe(false);
    expect(hintFromStart({ card: card({ type: "my_mistake" }), tempo: "calm", isNew: true, firstPass: true, struggling: false })).toBe(false);
    expect(hintFromStart({ card: card({ type: "motif" }), tempo: "calm", isNew: false, firstPass: false, struggling: true })).toBe(false);
    expect(hintFromStart({ card: card(), tempo: "fast", isNew: false, firstPass: false, struggling: true })).toBe(false);
    expect(hintFromStart({ card: card(), tempo: "medium", isNew: false, firstPass: false, struggling: true })).toBe(true);
  });
  test("hint squares use per-tempo thresholds", () => { expect(hintSquares("e2e4", 0, true, "fast")).toEqual(["e2"]); expect(hintSquares("e2e4", 1, false, "calm")).toEqual(["e2"]); expect(hintSquares("e2e4", 2, false, "calm")).toEqual(["e2", "e4"]); expect(hintSquares("e2e4", 1, false, "fast")).toEqual([]); expect(ADAPT.medium.targetHintAfter).toBe(Infinity); });
});
