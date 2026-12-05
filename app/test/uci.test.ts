import { expect, test } from "vitest";
import { parseInfo, parseMulti } from "../src/core/uci";

test("parse mate and cp", () => {
  expect(parseInfo("info depth 10 multipv 1 score cp -45 nodes 100 pv g8f6 b1c3")).toEqual({ depth: 10, multipv: 1, cp: -45, pv: ["g8f6", "b1c3"] });
  expect(parseInfo("info depth 10 score mate 3 pv d1h5")).toEqual({ depth: 10, multipv: 1, mate: 3, pv: ["d1h5"] });
  expect(parseInfo("info string NNUE enabled")).toBeNull();
  expect(parseInfo("info depth 5 score cp 10 lowerbound pv e2e4")).toBeNull();
});

test("parseMulti keeps deepest line per multipv", () => {
  const lines = parseMulti([
    "info depth 8 multipv 1 score cp 20 pv e2e4",
    "info depth 8 multipv 2 score cp 10 pv d2d4",
    "info depth 9 multipv 1 score cp 25 pv e2e4 e7e5",
    "bestmove e2e4",
  ]);
  expect(lines).toEqual([{ moves: ["e2e4", "e7e5"], cp: 25 }, { moves: ["d2d4"], cp: 10 }]);
});
