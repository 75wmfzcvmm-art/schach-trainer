import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { skinMarks } from "../src/core/skinMarks";

const START = new Chess().fen();
const fenAfter = (moves: string[]) => { const g = new Chess(); for (const m of moves) g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); return g.fen(); };
const line = { startFen: START, moves: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "e1g1"] };

test("the marks sit on the own pieces wherever they stand in the shown position", () => {
  const marks = skinMarks(line, fenAfter(line.moves), "white", { king: "👑", "pawn-e": "🛡️", "rook-h": "🗼" });
  expect(marks).toEqual(expect.arrayContaining([
    { square: "g1", emoji: "👑" }, { square: "e4", emoji: "🛡️" }, { square: "f1", emoji: "🗼" },
  ]));
  expect(marks).toHaveLength(3);
});

test("earlier positions while flipping through the moves are found too", () => {
  expect(skinMarks(line, fenAfter(line.moves.slice(0, 2)), "white", { "pawn-e": "🛡️" })).toEqual([{ square: "e4", emoji: "🛡️" }]);
});

test("black pieces follow the black side", () => {
  expect(skinMarks(line, fenAfter(line.moves), "black", { "knight-b": "⚔️" })).toEqual([{ square: "c6", emoji: "⚔️" }]);
});

test("no marks without skins, for positions off the card's line, or cards that do not start from the opening position", () => {
  expect(skinMarks(line, fenAfter(line.moves), "white", {})).toEqual([]);
  expect(skinMarks(line, fenAfter(["d2d4"]), "white", { king: "👑" })).toEqual([]);
  expect(skinMarks({ startFen: "8/8/8/8/8/8/8/K6k w - - 0 1", moves: [] }, "8/8/8/8/8/8/8/K6k w - - 0 1", "white", { king: "👑" })).toEqual([]);
});
