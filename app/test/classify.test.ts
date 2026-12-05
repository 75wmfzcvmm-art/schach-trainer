import { describe, expect, it } from "vitest";
import { baseVerdict, gameAccuracy, moveAccuracy, VERDICT_LABEL, winChance } from "../src/classify";

describe("winChance", () => {
  it("is 0.5 at equality and rises with centipawns", () => {
    expect(winChance({ cp: 0, mate: null })).toBe(0.5);
    expect(winChance({ cp: 300, mate: null })).toBeCloseTo(0.751, 3);
    expect(winChance({ cp: -300, mate: null })).toBeCloseTo(0.249, 3);
  });
  it("maps mate to 1 or 0", () => {
    expect(winChance({ cp: null, mate: 2 })).toBe(1);
    expect(winChance({ cp: null, mate: -1 })).toBe(0);
  });
  it("treats a missing evaluation as equal", () => {
    expect(winChance({ cp: null, mate: null })).toBe(0.5);
  });
});

describe("baseVerdict", () => {
  it("uses chess.com's expected-points limits", () => {
    expect(baseVerdict(0, true)).toBe("best");
    expect(baseVerdict(0.02, false)).toBe("excellent");
    expect(baseVerdict(0.0201, false)).toBe("good");
    expect(baseVerdict(0.05, false)).toBe("good");
    expect(baseVerdict(0.1, false)).toBe("inaccuracy");
    expect(baseVerdict(0.2, false)).toBe("mistake");
    expect(baseVerdict(0.21, false)).toBe("blunder");
  });
  it("never rates a move with negative loss below excellent", () => {
    expect(baseVerdict(-0.03, false)).toBe("excellent");
  });
});

describe("accuracy", () => {
  it("gives ~100 for no loss and less for losses", () => {
    expect(moveAccuracy(60, 60)).toBeCloseTo(100, 0);
    expect(moveAccuracy(60, 30)).toBeLessThan(40);
    expect(moveAccuracy(30, 60)).toBeCloseTo(100, 0);
  });
  it("combines move accuracies", () => {
    expect(gameAccuracy([100, 100])).toBeCloseTo(100, 1);
    const mixed = gameAccuracy([100, 0]);
    expect(mixed).toBeGreaterThan(0);
    expect(mixed).toBeLessThan(50);
    expect(gameAccuracy([])).toBe(100);
  });
});

it("has a German label and symbol for every verdict", () => {
  expect(VERDICT_LABEL.blunder).toEqual({ sym: "??", de: "Patzer" });
  expect(Object.keys(VERDICT_LABEL)).toHaveLength(10);
});
