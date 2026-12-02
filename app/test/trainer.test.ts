import { describe, expect, it } from "vitest";
import type { Card } from "../src/types";
import { CardSession } from "../src/trainer";

const base: Card = {
  id: "x", type: "trap_punish", openingEco: "C40", openingName: "King's Knight Opening",
  fen: "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2", side: "white", setupMove: "f7f6",
  solution: ["f3e5", "f6e5", "d1h5", "g7g6", "h5e5"], playable: ["b1c3"], coreSquares: [], baseId: null,
  works: true, difficulty: 1500, source: "t",
};

describe("CardSession", () => {
  it("setup move is auto-played and orientation is side", () => {
    const s = new CardSession(base);
    const st = s.start();
    expect(st.fen).toBe(base.fen);
    expect(st.autoMoves).toEqual(["f7f6"]);
    expect(st.orientation).toBe("white");
    expect(s.fen()).toContain(" w ");
  });

  it("full correct line ends done", () => {
    const s = new CardSession(base); s.start();
    expect(s.play("f3e5")).toEqual({ status: "correct", reply: "f6e5" });
    expect(s.play("d1h5")).toEqual({ status: "correct", reply: "g7g6" });
    expect(s.play("h5e5")).toEqual({ status: "done" });
  });

  it("wrong move returns rest", () => {
    const s = new CardSession(base); s.start();
    s.play("f3e5");
    expect(s.play("d2d4")).toEqual({ status: "wrong", rest: ["d1h5", "g7g6", "h5e5"] });
  });

  it("illegal move is ignored, not counted as wrong", () => {
    const s = new CardSession(base); s.start();
    expect(s.play("a1a5")).toEqual({ status: "illegal" });
    expect(s.play("f3e5").status).toBe("correct");
  });

  it("playable move ends with playable", () => {
    const s = new CardSession(base); s.start();
    expect(s.play("b1c3")).toEqual({ status: "playable", rest: base.solution });
  });

  it("castling via rook square is normalised to e1g1", () => {
    const c = { ...base, fen: "r3k2r/pppq1ppp/2n2n2/2b1p3/2B1P1b1/2NP1N2/PPPQ1PPP/R3K2R w KQkq - 0 1", setupMove: null, solution: ["e1g1", "e8g8", "c3d5"], playable: [] };
    const s = new CardSession(c); s.start();
    expect(s.play("e1h1").status).toBe("correct");
  });

  it("promotion e7e8q accepted, underpromotion is wrong", () => {
    const c = { ...base, fen: "8/4P1k1/8/8/8/8/6K1/8 w - - 0 1", setupMove: null, solution: ["e7e8q", "g7f6", "e8e5"], playable: [] };
    const s1 = new CardSession(c); s1.start();
    expect(s1.play("e7e8q").status).toBe("correct");
    const s2 = new CardSession(c); s2.start();
    expect(s2.play("e7e8n").status).toBe("wrong");
  });

  it("any mating move is accepted on the last move", () => {
    const c = { ...base, fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", setupMove: null, solution: ["a1a8"], playable: [] };
    const s = new CardSession(c); s.start();
    expect(s.play("a1a8")).toEqual({ status: "done" });
  });
});
