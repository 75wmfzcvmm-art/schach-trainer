import { expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { planSession, safeCards } from "../src/core/sessionPlan";
import type { CardState } from "../src/core/state";
import type { Card } from "../src/core/types";

const now = new Date("2026-12-13T12:00:00");
const card = (id: string, p: Partial<Card> = {}): Card => ({ id, type: "trap_punish", entry: "", openingName: "", variation: "", fen: "", side: "white", history: [], setupMove: null, solution: ["e2e4"], playable: [], baseId: null, works: true, source: "", ...p });
const state = (stability: number, lastResult: CardState["lastResult"] = "correct"): CardState => ({ ...createEmptyCard(now), due: new Date("2026-12-12"), stability, introduced: new Date("2026-12-01"), lastResult });
test("short units stay unchanged", () => { const cards = [card("a"), card("b")]; expect(planSession(cards, new Map(), now)).toEqual({ cards, encore: false }); });
test("safe cards open and close in descending stability, preserving the rest", () => { const cards = [card("a"), card("b"), card("c"), card("d")]; const states = new Map([["a", state(2)], ["b", state(8)], ["c", state(4)]]); const plan = planSession(cards, states, now); expect(plan.openingId).toBe("b"); expect(plan.closing?.id).toBe("c"); expect(plan.cards).toEqual([cards[1], cards[0], cards[3]]); expect(safeCards(cards, states, now).map(c => c.id)).toEqual(["b", "c", "a"]); });
test("one safe card opens, with encore", () => { const cards = [card("a"), card("b"), card("c"), card("d")]; expect(planSession(cards, new Map([["b", state(8)]]), now)).toMatchObject({ openingId: "b", encore: true, cards: [cards[1], cards[0], cards[2], cards[3]] }); });
test("the shortest new card opens, but no puzzle and no trick card", () => {
  const cards = [card("a", { type: "motif", solution: ["e2e4"] }), card("b", { works: false, solution: ["e2e4"] }), card("c", { solution: ["e2e4", "e7e5", "g1f3"] }), card("d", { solution: ["e2e4", "e7e5"] })];
  const plan = planSession(cards, new Map(), now);
  expect(plan).toMatchObject({ openingId: "d", encore: true });
  expect(plan.cards.map(c => c.id)).toEqual(["d", "a", "b", "c"]);
  expect(plan.closing).toBeUndefined();
});
test("wrong due card is unsafe; if no new cards order remains", () => { const cards = [card("a"), card("b"), card("c"), card("d")]; expect(planSession(cards, new Map(cards.map(c => [c.id, state(8, "wrong")])), now)).toEqual({ cards, encore: true }); });
test("ganz neuer Nutzer: nach der Startkarte kommt die erste Falle (works)", () => {
  const cards = [card("line", { type: "line" }), card("x", { type: "key_move" }), card("y", { type: "trap_avoid" }), card("trap", { type: "trap_punish" })];
  expect(planSession(cards, new Map(), now).cards.slice(0, 2).map(c => c.id)).toEqual(["line", "trap"]);
});
test("the replay counts: a short solution after a long history is not the easy start", () => {
  const deep = card("a", { history: Array.from({ length: 11 }, () => "e2e4"), solution: ["e2e4", "e7e5", "g1f3"] });
  const early = card("b", { history: ["e2e4"], solution: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"] });
  const cards = [deep, early, card("c", { works: false }), card("d", { type: "motif" })];
  expect(planSession(cards, new Map(), now).openingId).toBe("b");
});
test("same length: the line from move one opens, not the trap after a replay", () => {
  const trap = card("a", { history: ["e2e4", "e7e5", "g1f3"], solution: ["e2e4"] });
  const line = card("b", { type: "line", solution: ["e2e4", "e7e5", "g1f3", "b8c6"] });
  expect(planSession([trap, line, card("c", { works: false }), card("d", { type: "motif" })], new Map(), now).openingId).toBe("b");
});
