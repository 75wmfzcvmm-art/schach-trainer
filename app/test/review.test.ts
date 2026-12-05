import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { bookFenSet, epd, reviewGame } from "../src/review";
import type { Analyzer, EngineLine } from "../src/analysis";

type Table = Record<string, EngineLine[]>;
const L = (move: string, cp: number | null, mate: number | null = null): EngineLine => ({ move, cp, mate, pv: [move] });

/** Engine-Attrappe: Antworten je EPD; unbekannte Stellungen = ausgeglichen, Bestzug "0000". */
function fake(table: Table): Analyzer & { calls: number } {
  const eng = {
    calls: 0,
    async analyse() { throw new Error("not used"); },
    async analyseMulti(fen: string) { eng.calls++; return table[epd(fen)] ?? [L("0000", 0)]; },
  };
  return eng;
}

/** EPD nach den Zügen ab Grundstellung (oder ab `start`). */
function at(moves: string[], start?: string): string {
  const b = new Chess(start);
  for (const m of moves) b.move(m);
  return epd(b.fen());
}

const SCHOLAR = "1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0";
const BEFORE_NF6 = ["e4", "e5", "Qh5", "Nc6", "Bc4"];

function scholarTable(): Table {
  return {
    [at(BEFORE_NF6)]: [L("g7g6", 0)],                            // Schwarz: ausgeglichen mit g6
    [at([...BEFORE_NF6, "Nf6"])]: [L("h5f7", null, 1), L("c4f7", 200)], // Weiß setzt matt
  };
}

describe("reviewGame", () => {
  it("rates a move that allows mate as a blunder, without NaN", async () => {
    const r = await reviewGame(SCHOLAR, fake(scholarTable()), new Set());
    const nf6 = r.moves[5];
    expect(nf6.san).toBe("Nf6");
    expect(nf6.mover).toBe("black");
    expect(nf6.verdict).toBe("blunder");
    expect(nf6.best).toBe("g7g6");
    expect(nf6.bestSan).toBe("g6");
    expect(r.moves.every(m => Number.isFinite(m.loss) && Number.isFinite(m.winAfter))).toBe(true);
  });

  it("rates the only winning move as great", async () => {
    const r = await reviewGame(SCHOLAR, fake(scholarTable()), new Set());
    expect(r.moves[6].san).toBe("Qxf7#");
    expect(r.moves[6].verdict).toBe("great");
  });

  it("marks book moves until the first move outside the book", async () => {
    const book = new Set([at(["e4"]), at(["e4", "e5"]), at(["e4", "e5", "Qh5", "Nc6"])]);
    const r = await reviewGame(SCHOLAR, fake(scholarTable()), book);
    expect(r.moves.slice(0, 2).map(m => m.verdict)).toEqual(["book", "book"]);
    expect(r.moves[2].verdict).not.toBe("book");
    expect(r.moves[3].verdict).not.toBe("book");
  });

  it("calls a mistake right after the opponent's blunder a miss", async () => {
    const pgn = "1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qe2 *";
    const t = scholarTable();
    t[at([...BEFORE_NF6, "Nf6", "Qe2"])] = [L("d7d5", 0)];
    const r = await reviewGame(pgn, fake(t), new Set());
    expect(r.moves[6].verdict).toBe("miss");
  });

  it("calls a good piece sacrifice brilliant", async () => {
    const start = "6k1/4pppp/8/8/8/8/5PPP/3R2K1 w - - 0 1";
    const pgn = `[SetUp "1"]\n[FEN "${start}"]\n\n1. Rd6 exd6 *`;
    const t: Table = {
      [epd(start)]: [L("d1d6", 300), L("g2g3", 0)],
      [at(["Rd6"], start)]: [{ move: "e7d6", cp: -300, mate: null, pv: ["e7d6"] }],
    };
    const r = await reviewGame(pgn, fake(t), new Set());
    expect(r.moves[0].verdict).toBe("brilliant");
  });

  it("does not call a normal piece exchange brilliant", async () => {
    const start = "4k3/8/5n2/8/4P3/2N5/8/4K3 w - - 0 1";
    const pgn = `[SetUp "1"]\n[FEN "${start}"]\n\n1. Nd5 Nxd5 2. exd5 *`;
    const t: Table = {
      [epd(start)]: [L("c3d5", 50), L("e1d2", 0)],
      [at(["Nd5"], start)]: [{ move: "f6d5", cp: -50, mate: null, pv: ["f6d5", "e4d5"] }],
    };
    const r = await reviewGame(pgn, fake(t), new Set());
    expect(r.moves[0].verdict).not.toBe("brilliant");
  });

  it("reports progress up to the total and gives accuracies", async () => {
    const seen: [number, number][] = [];
    const r = await reviewGame(SCHOLAR, fake(scholarTable()), new Set(), (d, t) => seen.push([d, t]));
    expect(seen.at(-1)![0]).toBe(seen.at(-1)![1]);
    expect(r.accuracy.white).toBeGreaterThan(r.accuracy.black);
    expect(r.accuracy.black).toBeGreaterThanOrEqual(0);
  });

  it("returns no moves for a game without moves", async () => {
    const r = await reviewGame('[Event "x"]\n\n*', fake({}), new Set());
    expect(r.moves).toEqual([]);
  });
});

it("bookFenSet stores EPDs", () => {
  const s = bookFenSet([{ fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1" }]);
  expect(s.has(at(["e4"]))).toBe(true);
});
