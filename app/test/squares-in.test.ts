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
