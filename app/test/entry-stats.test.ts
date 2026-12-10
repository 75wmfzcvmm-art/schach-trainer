import { expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import example from "../../schema/fixtures/example-pack.json";
import type { CardState } from "../src/core/state";
import type { Card } from "../src/core/types";
import { entryStats } from "../src/ui/useCatalog";

const st = (stability: number): CardState => ({ ...createEmptyCard(new Date()), stability, lastResult: "correct", introduced: new Date() });

test("per opening, the cards are counted by stage", async () => {
  const base = example.cards[0] as Card;
  const cards = ["a", "b", "c", "d", "e"].map(x => ({ ...base, id: x.repeat(12), entry: "italian-game-white" }));
  const states = new Map([["a".repeat(12), st(2)], ["b".repeat(12), st(8)], ["c".repeat(12), st(30)], ["d".repeat(12), st(3)]]);
  const s = (await entryStats({ cards, states }))["italian-game-white"];
  expect(s.stages).toEqual({ new: 1, learning: 2, solid: 1, mastered: 1 });
  expect(s.mastered).toBe(1);
});

test("the opening tile lists the stages that have cards", async () => {
  const { stageSummary } = await import("../src/ui/screens/Openings");
  expect(stageSummary({ new: 50, learning: 30, solid: 12, mastered: 4 })).toBe("12 sitzen · 30 lernen · 50 neu");
  expect(stageSummary({ new: 0, learning: 3, solid: 0, mastered: 9 })).toBe("3 lernen");
});
