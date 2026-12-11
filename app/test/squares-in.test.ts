import { expect, test } from "vitest";
import { squaresIn, splitSquares } from "../src/core/squares";

test("finds squares named in an explanation, in order and once", () => {
  expect(squaresIn("Dein Läufer zielt auf f7, den schwächsten Punkt.")).toEqual(["f7"]);
  expect(squaresIn("Danach folgen c3 mit d4 und wieder d4.")).toEqual(["c3", "d4"]);
  expect(squaresIn("Der e5-Bauer hängt.")).toEqual(["e5"]);
  expect(squaresIn("Schwarz entwickelt eine Figur.")).toEqual([]);
});

test("move names are not squares", () => {
  expect(squaresIn("Lc4 und Dxf7# und Sf3")).toEqual([]);
});

test("splits text into plain parts and square names for marking", () => {
  expect(splitSquares("zielt auf f7, dann e5")).toEqual(["zielt auf ", { square: "f7" }, ", dann ", { square: "e5" }]);
  expect(splitSquares("Lc4 greift an")).toEqual(["Lc4 greift an"]);
});

import { focusCorners } from "../src/core/squares";

test("neighbouring squares merge into one area: only the outer corners are rounded", () => {
  const c = focusCorners(["d4", "e4", "d5", "e5"], "white");
  expect(c.get("d5")).toEqual(["tl"]);
  expect(c.get("e5")).toEqual(["tr"]);
  expect(c.get("d4")).toEqual(["bl"]);
  expect(c.get("e4")).toEqual(["br"]);
});

test("a single square is round on all corners; seen from black the sides swap", () => {
  expect(focusCorners(["f7"], "white").get("f7")).toEqual(["tl", "tr", "bl", "br"]);
  const black = focusCorners(["d4", "e4"], "black");
  expect(black.get("e4")).toEqual(["tl", "bl"]);
  expect(black.get("d4")).toEqual(["tr", "br"]);
});
