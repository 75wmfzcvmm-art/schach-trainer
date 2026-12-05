import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { buildMistakeCards, repeatedPositions, variationName } from "../src/mistakes";
import { epd } from "../src/review";
import type { Analyzer, EngineLine } from "../src/analysis";
import type { GameRecord } from "../src/chesscom";

const L = (move: string, cp: number | null, pv: string[] = [move], mate: number | null = null): EngineLine => ({ move, cp, mate, pv });

function rec(url: string, pgn: string, userColor: "white" | "black"): GameRecord {
  return { url, pgn, endTime: 0, timeClass: "blitz", white: "w", black: "b", userColor, result: "loss", opponent: "x" };
}

function at(moves: string[]): string {
  const b = new Chess();
  for (const m of moves) b.move(m);
  return epd(b.fen());
}

/** Wie fake(), zählt aber die analysierten Stellungen (EPD). */
function counting(table: Record<string, EngineLine[]>): Analyzer & { seen: string[] } {
  const inner = fake(table);
  const seen: string[] = [];
  return { seen, analyse: inner.analyse, analyseMulti: async (fen: string, d: number, n: number) => { seen.push(epd(fen)); return inner.analyseMulti(fen, d, n); } };
}

/** Unbekannte Stellungen: ausgeglichen, kein Bestzug ("0000") → keine Karte, keine Verlängerung. */
function fake(table: Record<string, EngineLine[]>, fallback?: (fen: string) => EngineLine[]): Analyzer {
  return {
    async analyse() { throw new Error("not used"); },
    async analyseMulti(fen: string) { return table[epd(fen)] ?? fallback?.(fen) ?? [L("0000", 0)]; },
  };
}

const PRE = ["e4", "e5", "Qh5", "Nc6", "Bc4"];
const G1 = rec("https://chess.com/game/1", "1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0", "black");
const G2 = rec("https://chess.com/game/2", "1. e4 e5 2. Qh5 Nc6 3. Bc4 g6 4. Qf3 Nf6 *", "black");
const G3 = rec("https://chess.com/game/3", "1. d4 d5 *", "black");

function table(secondGap = -150): Record<string, EngineLine[]> {
  return {
    [at(PRE)]: [L("g7g6", 0, ["g7g6", "h5f3"]), L("d8e7", -150)],
    [at([...PRE, "Nf6"])]: [L("h5f7", null, ["h5f7"], 1)],
    [at([...PRE, "g6", "Qf3"])]: [L("g8f6", 0, ["g8f6"]), L("f7f5", secondGap)],
  };
}

const OPENINGS = [
  { eco: "C20", name: "King's Pawn Game", fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1" },
  { eco: "C20", name: "King's Pawn Game: Wayward Queen Attack", fen: new Chess().fen() },
];
(() => { const b = new Chess(); ["e4", "e5", "Qh5"].forEach(m => b.move(m)); OPENINGS[1].fen = b.fen(); })();

describe("repeatedPositions", () => {
  it("keeps positions before the user's moves that occur in at least two games", () => {
    const rep = repeatedPositions([G1, G2, G3]);
    const p = rep.get(at(PRE))!;
    expect(p.occurrences.map(o => o.uci).sort()).toEqual(["g7g6", "g8f6"]);
    expect(p.history).toEqual(["e2e4", "e7e5", "d1h5", "b8c6", "f1c4"]);
    expect(rep.has(at(["d4"]))).toBe(false);
    expect([...rep.keys()].every(k => k.split(" ")[1] === "b")).toBe(true);
  });
});

describe("buildMistakeCards", () => {
  it("makes one card for a repeated position with a blunder", async () => {
    const cards = await buildMistakeCards([G1, G2, G3], fake(table()), OPENINGS);
    expect(cards).toHaveLength(1);
    const c = cards[0];
    expect(c.type).toBe("my_mistake");
    expect(c.side).toBe("black");
    expect(c.setupMove).toBeNull();
    expect(c.history).toEqual(["e2e4", "e7e5", "d1h5", "b8c6", "f1c4"]);
    expect(c.mistake!.games).toEqual([G1.url, G2.url]);
    expect(c.mistake!.played).toContainEqual({ uci: "g8f6", san: "Sf6", count: 1 });
    expect(c.variation).toBe("King's Pawn Game: Wayward Queen Attack");
    expect(c.id).toMatch(/^[0-9a-f]{12}$/);
  });

  it("extends the solution while the own best move is clear", async () => {
    const [c] = await buildMistakeCards([G1, G2], fake(table()), OPENINGS);
    expect(c.solution).toEqual(["g7g6", "h5f3", "g8f6"]);
  });

  it("stops the solution when the next best move is not clear", async () => {
    const [c] = await buildMistakeCards([G1, G2], fake(table(-50)), OPENINGS);
    expect(c.solution).toEqual(["g7g6"]);
  });

  it("uses at most three own moves", async () => {
    const endless = (fen: string) => {
      const ms = new Chess(fen).moves({ verbose: true });
      const after = new Chess(fen); after.move(ms[0]);
      const reply = after.moves({ verbose: true })[0];
      const uci = (m: { from: string; to: string; promotion?: string }) => m.from + m.to + (m.promotion ?? "");
      return [L(uci(ms[0]), 0, [uci(ms[0]), ...(reply ? [uci(reply)] : [])]), L(uci(ms[1]), -500)];
    };
    const t = table();
    delete t[at([...PRE, "g6", "Qf3"])];
    const [c] = await buildMistakeCards([G1, G2], fake(t, endless), OPENINGS);
    expect(c.solution.filter((_, i) => i % 2 === 0)).toHaveLength(3);
  });

  it("makes no card when the repeated position was always played well", async () => {
    const t = table();
    t[at([...PRE, "Nf6"])] = [L("a2a3", 0)];
    expect(await buildMistakeCards([G1, G2], fake(t), OPENINGS)).toEqual([]);
  });

  it("gives the same id for the same position", async () => {
    const a = await buildMistakeCards([G1, G2], fake(table()), OPENINGS);
    const b = await buildMistakeCards([G2, G1], fake(table()), OPENINGS);
    expect(a[0].id).toBe(b[0].id);
  });
});

it("variationName falls back to 'Eigene Partien'", () => {
  expect(variationName(["d2d4"], OPENINGS)).toEqual({ name: "Eigene Partien", eco: "" });
  expect(variationName(["e2e4"], OPENINGS).name).toBe("King's Pawn Game");
});

describe("buildMistakeCards – cost and control", () => {
  it("skips positions where every played move stays in the opening book", async () => {
    const eng = counting(table());
    const book = new Set([at(["e4", "e5"]), at(["e4", "e5", "Qh5", "Nc6"])]);
    await buildMistakeCards([G1, G2], eng, OPENINGS, undefined, { bookFens: book });
    expect(eng.seen).not.toContain(at(["e4"]));
    expect(eng.seen).not.toContain(at(["e4", "e5", "Qh5"]));
    expect(eng.seen).toContain(at(PRE));
  });

  it("reuses the second engine line when the played move is that line", async () => {
    const t = table();
    t[at(PRE)] = [L("g7g6", 0, ["g7g6"]), L("g8f6", -900)];
    const eng = counting(t);
    const cards = await buildMistakeCards([G1, G2], eng, OPENINGS);
    expect(cards).toHaveLength(1);
    expect(eng.seen).not.toContain(at([...PRE, "Nf6"]));
  });

  it("hands out each card as soon as it is found and stops when aborted", async () => {
    const got: string[] = [];
    const cards = await buildMistakeCards([G1, G2], fake(table()), OPENINGS, undefined, { onCard: c => { got.push(c.id); } });
    expect(got).toEqual(cards.map(c => c.id));
    const ctl = new AbortController();
    ctl.abort();
    const eng = counting(table());
    expect(await buildMistakeCards([G1, G2], eng, OPENINGS, undefined, { signal: ctl.signal })).toEqual([]);
    expect(eng.seen).toEqual([]);
  });
});

