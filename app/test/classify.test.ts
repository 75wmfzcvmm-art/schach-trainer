import { describe, expect, test } from "vitest";
import { Chess } from "chess.js";
import { classify, isRecapture, isSacrifice, winChance } from "../src/core/classify";
import { gameAccuracy, moveAccuracy } from "../src/core/accuracy";

const fenAfter = (...moves: string[]) => { const g = new Chess(); for (const m of moves) g.move({ from: m.slice(0, 2), to: m.slice(2, 4) }); return g.fen(); };
const base = { isBest: false, book: false, sacrifice: false, winAfter: 0.5, prevOpponentError: false, recapture: false };

describe("classify", () => {
  test("chess.com thresholds", () => {
    expect(classify({ ...base, loss: 0.02 })).toBe("excellent");
    expect(classify({ ...base, loss: 0.05 })).toBe("good");
    expect(classify({ ...base, loss: 0.1 })).toBe("inaccuracy");
    expect(classify({ ...base, loss: 0.1001 })).toBe("mistake");
    expect(classify({ ...base, loss: 0.2 })).toBe("mistake");
    expect(classify({ ...base, loss: 0.2001 })).toBe("blunder");
    expect(classify({ ...base, loss: 0, isBest: true })).toBe("best");
  });
  test("book wins over everything", () => {
    expect(classify({ ...base, loss: 0.3, book: true })).toBe("book");
  });
  test("great: only good move, but not for a forced recapture", () => {
    expect(classify({ ...base, loss: 0, isBest: true, secondLoss: 0.15 })).toBe("great");
    expect(classify({ ...base, loss: 0, isBest: true, secondLoss: 0.15, recapture: true })).toBe("best");
    expect(classify({ ...base, loss: 0, isBest: true, secondLoss: 0.05 })).toBe("best");
  });
  test("brilliant needs a sacrifice and a position that is not worse", () => {
    expect(classify({ ...base, loss: 0.01, isBest: true, sacrifice: true, winAfter: 0.55 })).toBe("brilliant");
    expect(classify({ ...base, loss: 0.01, isBest: true, sacrifice: true, winAfter: 0.3 })).toBe("best");
    expect(classify({ ...base, loss: 0.08, sacrifice: true, winAfter: 0.6 })).toBe("inaccuracy");
  });
  test("miss after opponent error", () => {
    expect(classify({ ...base, loss: 0.15, prevOpponentError: true })).toBe("miss");
    expect(classify({ ...base, loss: 0.3, prevOpponentError: true })).toBe("miss");
    expect(classify({ ...base, loss: 0.08, prevOpponentError: true })).toBe("inaccuracy");
  });
  test("win chance", () => {
    expect(winChance(0)).toBeCloseTo(0.5);
    expect(winChance(undefined, 3)).toBe(1);
    expect(winChance(undefined, -2)).toBe(0);
    expect(winChance(300)).toBeGreaterThan(0.7);
  });
});

describe("sacrifice and recapture", () => {
  test("brilliant requires material deficit after reply and own follow-up", () => {
    const fen = fenAfter("e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5");
    expect(isSacrifice(fen, "c4f7", ["e8f7", "f3g5"])).toBe(true);
  });
  test("exchange is not brilliant", () => {
    const fen = fenAfter("e2e4", "e7e5", "g1f3", "b8c6", "f1b5", "a7a6");
    expect(isSacrifice(fen, "b5c6", ["d7c6", "e1g1"])).toBe(false);
  });
  test("recapture detection", () => {
    const before = fenAfter("e2e4", "e7e5", "g1f3", "b8c6", "f1b5", "a7a6", "b5c6");
    expect(isRecapture("b5c6", before, "d7c6")).toBe(true);
    expect(isRecapture("b5c6", before, "a8b8")).toBe(false);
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
