import { expect, test } from "vitest";
import { levelFor, levelUps, xpForCard, xpToNext } from "../src/core/xp";

test("xpForCard awards response and mastery XP", () => {
  expect(xpForCard("wrong", { helped: false, newlyMastered: false })).toBe(0);
  expect(xpForCard("wrong", { helped: true, newlyMastered: true })).toBe(0);
  expect(xpForCard("correct", { helped: false, newlyMastered: false })).toBe(10);
  expect(xpForCard("correct", { helped: true, newlyMastered: false })).toBe(5);
  expect(xpForCard("correct", { helped: false, newlyMastered: true })).toBe(35);
  expect(xpForCard("playable", { helped: false, newlyMastered: false })).toBe(5);
  expect(xpForCard("playable", { helped: true, newlyMastered: true })).toBe(30);
});

test("xpToNext scales with level and clamps below one", () => {
  expect(xpToNext(1)).toBe(100);
  expect(xpToNext(2)).toBe(150);
  expect(xpToNext(0)).toBe(100);
});

test("levelFor reports level progress and handles invalid totals", () => {
  expect(levelFor(0)).toEqual({ level: 1, into: 0, needed: 100 });
  expect(levelFor(99)).toEqual({ level: 1, into: 99, needed: 100 });
  expect(levelFor(100)).toEqual({ level: 2, into: 0, needed: 150 });
  expect(levelFor(249)).toEqual({ level: 2, into: 149, needed: 150 });
  expect(levelFor(250)).toEqual({ level: 3, into: 0, needed: 200 });
  expect(levelFor(-5)).toEqual({ level: 1, into: 0, needed: 100 });
  expect(levelFor(Number.NaN)).toEqual({ level: 1, into: 0, needed: 100 });
});

test("levelUps counts newly reached levels", () => {
  expect(levelUps(90, 110)).toBe(1);
  expect(levelUps(0, 250)).toBe(2);
  expect(levelUps(300, 200)).toBe(0);
});
