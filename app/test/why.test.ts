import { expect, test } from "vitest";
import { explainWhy, nullMove } from "../src/core/why";

// 1.e4 e5 2.Lc4 Sc6 3.Dh5 Sf6?? – Weiß am Zug, Lösung Dxf7#
const SCHOLAR = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4";
// 1.e4 e5 2.Sf3 d6 – Weiß am Zug
const PHILIDOR = "rnbqkbnr/ppp2ppp/3p4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3";

test("null move hands the move to the other side and clears en passant", () => {
  expect(nullMove("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2"))
    .toBe("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2");
});

test("no null move while the side to move is in check", () => {
  // 1.e4 f5 2.Dh5+ – Schwarz steht im Schach
  expect(nullMove("rnbqkbnr/ppppp1pp/8/5p1Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2")).toBeNull();
});

test("a mating move says so and nothing else", () => {
  const lines = explainWhy({ fen: SCHOLAR, move: "h5f7", before: [], after: [], alternatives: [{ moves: ["h5f7"], mate: 1 }] });
  expect(lines).toEqual(["Dxf7# setzt sofort matt."]);
});

test("a harmless best reply of the opponent is not called a threat", () => {
  const lines = explainWhy({
    fen: PHILIDOR, move: "d2d4",
    before: [{ moves: ["c8g4"], cp: 20 }],
    after: [],
    alternatives: [{ moves: ["d2d4"], cp: 40 }, { moves: ["f1c4"], cp: 30 }],
  });
  expect(lines.join(" ")).not.toContain("drohte");
});

test("a real threat by the opponent is named with the piece it wins", () => {
  // Russisch: 1.e4 e5 2.Sf3 Sf6 – dürfte Schwarz noch einmal ziehen, schlüge er auf e4
  const fen = "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
  const lines = explainWhy({
    fen, move: "b1c3",
    before: [{ moves: ["f6e4"], cp: 120 }],
    after: [],
    alternatives: [{ moves: ["b1c3"], cp: 30 }, { moves: ["d2d3"], cp: 25 }],
  });
  expect(lines[0]).toBe("Vorher drohte der Gegner Sxe4 und hätte einen Bauern gewonnen.");
});

test("what our move threatens is named", () => {
  // Nach 3.d4 droht dxe5 und gewinnt einen Bauern
  const lines = explainWhy({
    fen: PHILIDOR, move: "d2d4",
    before: [],
    after: [{ moves: ["d4e5"], cp: 160 }],
    alternatives: [{ moves: ["d2d4"], cp: 40 }, { moves: ["f1c4"], cp: 30 }],
  });
  expect(lines).toContain("Jetzt droht dxe5 – das gewinnt einen Bauern.");
});

test("an only move is called out with the size of the gap", () => {
  const lines = explainWhy({
    fen: PHILIDOR, move: "d2d4",
    before: [], after: [],
    alternatives: [{ moves: ["d2d4"], cp: 180 }, { moves: ["f1c4"], cp: 20 }],
  });
  expect(lines).toContain("Nur dieser Zug hält den Vorteil: das zweitbeste Lc4 ist 1,6 Bauern schlechter.");
});

test("a close second best is not called out", () => {
  const lines = explainWhy({
    fen: PHILIDOR, move: "d2d4",
    before: [], after: [],
    alternatives: [{ moves: ["d2d4"], cp: 40 }, { moves: ["f1c4"], cp: 20 }],
  });
  expect(lines).toEqual([]);
});

test("a capture says which piece it takes", () => {
  const fen = "rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
  const lines = explainWhy({ fen, move: "f3e5", before: [], after: [], alternatives: [] });
  expect(lines).toEqual(["Sxe5 schlägt einen Bauern."]);
});

test("a capture with check says so", () => {
  // 1.e4 e5 2.Sf3 Sc6 3.Lc4 h6 – Lxf7+ ist ein Schlag mit Schach
  const fen = "r1bqkbnr/pppp1pp1/2n4p/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4";
  expect(explainWhy({ fen, move: "c4f7", before: [], after: [], alternatives: [] })).toEqual(["Lxf7+ schlägt einen Bauern – mit Schach."]);
});

test("a combination names the line and what it wins", () => {
  // Lxf7+ Kxf7 Sxe5+ Sxe5: am Ende ist das Material gleich – keine „Abwicklung“ nennen
  const fen = "r1bqkbnr/pppp1pp1/2n4p/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4";
  const lines = explainWhy({
    fen, move: "c4f7", before: [], after: [],
    alternatives: [{ moves: ["c4f7", "e8f7", "f3e5", "c6e5"], cp: 50 }, { moves: ["e1g1"], cp: 40 }],
  });
  expect(lines).not.toContainEqual(expect.stringContaining("Die Engine rechnet"));
});

test("a winning combination shows the line and the material", () => {
  // 1.e4 e5 2.Sf3 Sc6 3.Lc4 Sd4 4.Sxe5? Dg5 5.Sxf7?? – Schwarz gewinnt mit …Dxg2 erst einen Bauern, dann den Turm h1
  const fen = "r1b1kbnr/pppp1ppp/8/4N1q1/2BnP3/8/PPPP1PPP/RNBQK2R b KQkq - 1 4";
  const lines = explainWhy({
    fen, move: "g5g2", before: [], after: [],
    alternatives: [{ moves: ["g5g2", "e5f7", "g2h1", "c4f1"], cp: 500 }, { moves: ["g5e5"], cp: 80 }],
  });
  expect(lines).toContain("Die Engine rechnet: 4… Dxg2 5. Sxf7 Dxh1+ 6. Lf1 – danach hast du Material im Wert von 5 Bauern mehr.");
});
