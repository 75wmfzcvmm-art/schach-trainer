import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { skinMarks } from "../src/core/skinMarks";

const START = new Chess().fen();
const fenAfter = (moves: string[]) => { const g = new Chess(); for (const m of moves) g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); return g.fen(); };
const line = { startFen: START, moves: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "e1g1"] };

test("the marks sit on the own pieces wherever they stand in the shown position", () => {
  const marks = skinMarks(line, fenAfter(line.moves), "white", { king: "king-echter-koenig", "pawn-e": "pawn-e-knappe", "rook-h": "rook-h-leuchtturm" });
  expect(marks).toEqual(expect.arrayContaining([
    { square: "g1", skin: "king-echter-koenig" }, { square: "e4", skin: "pawn-e-knappe" }, { square: "f1", skin: "rook-h-leuchtturm" },
  ]));
  expect(marks).toHaveLength(3);
});

test("earlier positions while flipping through the moves are found too", () => {
  expect(skinMarks(line, fenAfter(line.moves.slice(0, 2)), "white", { "pawn-e": "pawn-e-knappe" })).toEqual([{ square: "e4", skin: "pawn-e-knappe" }]);
});

test("black pieces follow the black side", () => {
  expect(skinMarks(line, fenAfter(line.moves), "black", { "knight-b": "knight-b-ritter" })).toEqual([{ square: "c6", skin: "knight-b-ritter" }]);
});

test("no marks without skins, for positions off the card's line, or cards that do not start from the opening position", () => {
  expect(skinMarks(line, fenAfter(line.moves), "white", {})).toEqual([]);
  expect(skinMarks(line, fenAfter(["d2d4"]), "white", { king: "king-echter-koenig" })).toEqual([]);
  expect(skinMarks({ startFen: "8/8/8/8/8/8/8/K6k w - - 0 1", moves: [] }, "8/8/8/8/8/8/8/K6k w - - 0 1", "white", { king: "king-echter-koenig" })).toEqual([]);
});
