import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { movesInText, squaresInText } from "../src/core/explainMoves";

const fenAfter = (uci: string[]) => { const c = new Chess(); uci.forEach(m => c.move({ from: m.slice(0, 2), to: m.slice(2, 4) })); return c.fen(); };
const ANTI_FRIED = fenAfter("e2e4 e7e5 g1f3 b8c6 f1c4 h7h6 d2d4 e5d4 e1g1 g8f6 e4e5 f6e4".split(" "));

test("liest einen Turmzug und überspringt das bloße Feld nach „Springer“", () => {
  expect(movesInText(ANTI_FRIED, "7.Te1 greift den Springer e4 an.")).toEqual(["f1e1"]);
});
test("liest Fehlzug und Antwort nacheinander, auch mit „nach“ vor einem Figurenzug", () => {
  expect(movesInText(ANTI_FRIED, "7.De2? sieht verlockend aus, aber dann ist nach 7…Sg5 dein Vorteil weg.")).toEqual(["d1e2", "e4g5"]);
});
test("überspringt Züge, die in der Stellung nicht dran sind", () => {
  expect(movesInText(new Chess().fen(), "Mit 1.e4 und 2.Sf3 …")).toEqual(["e2e4"]);
});
test("erkennt die Rochade und hält kaputte Stellungen aus", () => {
  expect(movesInText(fenAfter("e2e4 e7e5 g1f3 b8c6 f1c4 f8c5".split(" ")), "Jetzt O-O!")).toEqual(["e1g1"]);
  expect(movesInText("kaputt", "1.e4")).toEqual([]);
});

test("findet genannte Felder zum Markieren", () => {
  expect(squaresInText("7.Te1 greift den Springer e4 an, der Läufer auf c4 hilft.")).toEqual(["e4", "c4"]);
});
