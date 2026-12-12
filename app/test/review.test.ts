import { expect, test } from "vitest";
import { Chess } from "chess.js";
import { reviewGame } from "../src/core/review";
import { epdOf } from "../src/core/ids";
import type { EngineLine } from "../src/core/uci";

const PGN = '[Event "Live Chess"]\n[White "a"]\n[Black "b"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0';
const after = (...m: string[]) => { const g = new Chess(); for (const x of m) g.move({ from: x.slice(0, 2), to: x.slice(2, 4) }); return epdOf(g.fen()); };
const TABLE: Record<string, EngineLine[]> = {
  [after()]: [{ moves: ["e2e4"], cp: 30 }, { moves: ["d2d4"], cp: 28 }],
  [after("e2e4")]: [{ moves: ["e7e5"], cp: -30 }, { moves: ["c7c5"], cp: -35 }],
  [after("e2e4", "e7e5")]: [{ moves: ["g1f3"], cp: 30 }, { moves: ["d1h5"], cp: 0 }],
  [after("e2e4", "e7e5", "d1h5")]: [{ moves: ["b8c6"], cp: 0 }, { moves: ["g8f6"], cp: -400 }],
  [after("e2e4", "e7e5", "d1h5", "b8c6")]: [{ moves: ["f1c4"], cp: 20 }, { moves: ["g1f3"], cp: 15 }],
  [after("e2e4", "e7e5", "d1h5", "b8c6", "f1c4")]: [{ moves: ["g7g6"], cp: -20 }, { moves: ["d8e7"], cp: -25 }],
  [after("e2e4", "e7e5", "d1h5", "b8c6", "f1c4", "g8f6")]: [{ moves: ["h5f7"], mate: 1 }],
};
const engine = async (fen: string) => TABLE[epdOf(fen)] ?? [];
const BOOK = new Set([after("e2e4"), after("e2e4", "e7e5")]);

test("reviews every move with verdicts, accuracy and eval curve", async () => {
  const progress: number[] = [];
  const r = await reviewGame(PGN, engine, BOOK, n => progress.push(n));
  expect(r.moves.map(m => m.verdict)).toEqual(["book", "book", "solid", "strong", "strong", "blunder", "strong"]);
  expect(r.moves.map(m => m.san)).toEqual(["e4", "e5", "Dh5", "Sc6", "Lc4", "Sf6", "Dxf7#"]);
  expect(r.moves[5].bestSan).toBe("g6");
  expect(r.moves[6].evalWhite).toEqual({ mate: 0 });
  expect(r.moves[6].whiteWin).toBe(1);
  expect(r.accuracy.white).toBeGreaterThan(r.accuracy.black);
  expect(r.moves[3].accuracy).toBe(100);
  expect(progress.at(-1)).toBe(1);
  expect(r.engineVersion).toBeTruthy();
  expect(r.format).toBe(2);
});

test("book stops after the first non book move", async () => {
  const book = new Set([...BOOK, after("e2e4", "e7e5", "d1h5", "b8c6")]);
  const r = await reviewGame(PGN, engine, book);
  expect(r.moves[3].verdict).toBe("strong");   // nicht „book“, obwohl die Stellung im Buch steht
});

test("unreadable pgn throws and caches nothing", async () => {
  await expect(reviewGame("1. e4 e5 2. Kxz9", engine, BOOK)).rejects.toThrow(/lässt sich nicht lesen/);
});
