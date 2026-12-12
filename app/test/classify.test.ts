import { describe, expect, test } from "vitest";
import { classify, winChance } from "../src/core/classify";
import { gameAccuracy, moveAccuracy } from "../src/core/accuracy";

const base = { isBest: false, book: false };

describe("classify", () => {
  test("six own levels by lost win chance", () => {
    expect(classify({ ...base, loss: 0.02 })).toBe("strong");
    expect(classify({ ...base, loss: 0.05 })).toBe("solid");
    expect(classify({ ...base, loss: 0.1 })).toBe("inaccuracy");
    expect(classify({ ...base, loss: 0.1001 })).toBe("mistake");
    expect(classify({ ...base, loss: 0.2 })).toBe("mistake");
    expect(classify({ ...base, loss: 0.2001 })).toBe("blunder");
    expect(classify({ ...base, loss: 0, isBest: true })).toBe("strong");
  });
  test("engine best move is always strong", () => {
    expect(classify({ ...base, loss: 0.03, isBest: true })).toBe("strong");
  });
  test("book wins over everything", () => {
    expect(classify({ ...base, loss: 0.3, book: true })).toBe("book");
  });
  test("win chance", () => {
    expect(winChance(0)).toBeCloseTo(0.5);
    expect(winChance(undefined, 3)).toBe(1);
    expect(winChance(undefined, -2)).toBe(0);
    expect(winChance(300)).toBeGreaterThan(0.7);
  });
});

describe("accuracy", () => {
  test("best move is 100 percent", () => {
    expect(moveAccuracy(0, true)).toBe(100);
    expect(moveAccuracy(0, false)).toBeLessThanOrEqual(100);
    expect(moveAccuracy(50, false)).toBeLessThan(15);
    expect(moveAccuracy(100, false)).toBe(0);
  });
  test("game accuracy mixes arithmetic and harmonic mean", () => {
    expect(gameAccuracy([100, 100])).toBe(100);
    const a = gameAccuracy([100, 50]);
    expect(a).toBeGreaterThan(66);
    expect(a).toBeLessThan(75);
    expect(gameAccuracy([])).toBe(100);
  });
});
