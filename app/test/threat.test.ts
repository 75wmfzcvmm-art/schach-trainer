import { expect, test } from "vitest";
import { describeThreat, mateText } from "../src/core/threat";
import { formatMoves, toGermanSan } from "../src/core/notation";

test("german san translates pieces", () => {
  expect(toGermanSan("Nxe5")).toBe("Sxe5");
  expect(toGermanSan("Qh5+")).toBe("Dh5+");
  expect(toGermanSan("exd8=Q#")).toBe("exd8=D#");
  expect(toGermanSan("O-O")).toBe("O-O");
  expect(toGermanSan("Bb5")).toBe("Lb5");
  expect(toGermanSan("Rxa1")).toBe("Txa1");
  expect(toGermanSan("Kf1")).toBe("Kf1");
});

test("format moves with numbers", () => {
  expect(formatMoves(["e2e4", "e7e5", "g1f3"])).toBe("1. e4 e5 2. Sf3");
  expect(formatMoves(["e7e5"], "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1")).toBe("1… e5");
});

test("threat text names piece and target in German", () => {
  // Nach 1.e4 e5 2.Lc4 Sc6 3.Dh5 Sf6?? droht Dxf7#
  const fen = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4";
  const t = describeThreat(fen, [{ moves: ["h5f7"], mate: 1 }]);
  expect(t.arrow).toEqual(["h5", "f7"]);
  expect(t.text).toContain("Dxf7#");
  expect(t.text).toBe("Der Gegner droht Dxf7# – Matt im nächsten Zug.");
});

test("threat text for winning material", () => {
  const fen = "rnbqkbnr/ppp2ppp/8/3pp3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3";
  const t = describeThreat(fen, [{ moves: ["f3e5"], cp: 120 }]);
  expect(t.text).toBe("Der Gegner droht Sxe5 und schlägt einen Bauern.");
});

test("mate text names mating side", () => {
  expect(mateText(3, "white")).toBe("Weiß setzt in 3 Zügen matt");
  expect(mateText(-1, "white")).toBe("Schwarz setzt in 1 Zug matt");
  expect(mateText(1, "black")).toBe("Schwarz setzt in 1 Zug matt");
});

test("no mate text when already mate", () => {
  expect(mateText(0, "white")).toBeNull();
});
