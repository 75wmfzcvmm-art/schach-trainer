import { describe, expect, test } from "vitest";
import { Chess } from "chess.js";
import { mistakeCard, mergeMistake, toCp } from "../src/core/mistakes";
import { epdOf, mistakeId } from "../src/core/ids";
import type { EngineLine } from "../src/core/uci";

const fenAfter = (...m: string[]) => { const g = new Chess(); for (const x of m) g.move({ from: x.slice(0, 2), to: x.slice(2, 4) }); return g.fen(); };
const HIST = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"];
const FEN = fenAfter(...HIST);                     // Schwarz am Zug
const NAMES = new Map([[epdOf(fenAfter("e2e4", "e7e5", "g1f3", "b8c6", "f1c4")), "Italian Game"]]);

function engine(table: Record<string, EngineLine[]>) {
  return async (fen: string) => table[epdOf(fen)] ?? [];
}

describe("mistakeCard", () => {
  test("solution extends while unique up to 3 own moves", async () => {
    const t = {
      [epdOf(FEN)]: [{ moves: ["g8f6", "d2d3"], cp: -20 }, { moves: ["f8c5"], cp: -150 }],
      [epdOf(fenAfter(...HIST, "g8f6", "d2d3"))]: [{ moves: ["f8c5", "c2c3"], cp: -10 }, { moves: ["h7h6"], cp: -200 }],
      [epdOf(fenAfter(...HIST, "g8f6", "d2d3", "f8c5", "c2c3"))]: [{ moves: ["d7d6", "e1g1"], cp: 0 }, { moves: ["a7a6"], cp: -40 }],
    };
    const c = await mistakeCard({ history: HIST, fen: FEN, side: "black", played: [{ uci: "f7f6", san: "f6", gameUrl: "u1" }] }, engine(t), NAMES);
    expect(c.solution).toEqual(["g8f6", "d2d3", "f8c5"]);
    expect(c.type).toBe("my_mistake");
    expect(c.id).toBe(await mistakeId(epdOf(FEN)));
    expect(c.variation).toBe("Italian Game");
    expect(c.playable).toEqual([]);
    expect(c.mistake?.occurrences).toEqual([{ gameUrl: "u1", played: "f7f6", san: "f6" }]);
  });

  test("played mistakes are never playable, even if engine lists them", async () => {
    const t = { [epdOf(FEN)]: [{ moves: ["g8f6"], cp: -20 }, { moves: ["f7f6"], cp: -25 }] };
    const c = await mistakeCard({ history: HIST, fen: FEN, side: "black", played: [{ uci: "f7f6", san: "f6", gameUrl: "u1" }] }, engine(t), NAMES);
    expect(c.solution).toEqual(["g8f6"]);
    expect(c.playable).not.toContain("f7f6");
  });

  test("merge unions occurrences per game", () => {
    const a = { mistake: { occurrences: [{ gameUrl: "g1", played: "f7f6", san: "f6" }] } } as never;
    const b = { mistake: { occurrences: [{ gameUrl: "g1", played: "f7f6", san: "f6" }, { gameUrl: "g2", played: "d7d6", san: "d6" }] } } as never;
    expect(mergeMistake(a, b).mistake!.occurrences.map((o: { gameUrl: string }) => o.gameUrl)).toEqual(["g1", "g2"]);
  });

  test("mate scores compare like large centipawns", () => {
    expect(toCp({ moves: [], mate: 2 })).toBeGreaterThan(toCp({ moves: [], cp: 900 }));
    expect(toCp({ moves: [], mate: -1 })).toBeLessThan(toCp({ moves: [], cp: -900 }));
  });
});
