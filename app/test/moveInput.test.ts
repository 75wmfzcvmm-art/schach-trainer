import { describe, expect, test } from "vitest";
import { Chess } from "chess.js";
import { parseMoveInput } from "../src/core/moveInput";

const destsOf = (fen: string) => {
  const d = new Map<string, string[]>();
  for (const m of new Chess(fen).moves({ verbose: true })) d.set(m.from, [...(d.get(m.from) ?? []), m.to]);
  return d;
};
const START = new Chess().fen();

describe("move input", () => {
  test("German and English SAN, coordinates", () => {
    const d = destsOf(START);
    expect(parseMoveInput("Sf3", START, d)).toEqual({ from: "g1", to: "f3" });
    expect(parseMoveInput("Nf3", START, d)).toEqual({ from: "g1", to: "f3" });
    expect(parseMoveInput("e4", START, d)).toEqual({ from: "e2", to: "e4" });
    expect(parseMoveInput("e2-e4", START, d)).toEqual({ from: "e2", to: "e4" });
    expect(parseMoveInput(" G1F3 ", START, d)).toEqual({ from: "g1", to: "f3" });
  });
  test("captures, castling and checks", () => {
    const g = new Chess(); for (const m of ["e4", "d5", "Nf3", "Nc6", "Bc4", "e6"]) g.move(m);
    const fen = g.fen(), d = destsOf(fen);
    expect(parseMoveInput("exd5", fen, d)).toEqual({ from: "e4", to: "d5" });
    expect(parseMoveInput("ed5", fen, d)).toEqual({ from: "e4", to: "d5" });   // Kurzform ohne „x“
    expect(parseMoveInput("Lb6", fen, d)).toEqual({ error: "Lb6 ist hier nicht möglich." });
    expect(parseMoveInput("0-0", fen, d)).toEqual({ from: "e1", to: "g1" });
    expect(parseMoveInput("O-O", fen, d)).toEqual({ from: "e1", to: "g1" });
    expect(parseMoveInput("Lb5", fen, d)).toEqual({ from: "c4", to: "b5" });
  });
  test("only moves the board allows; clear errors", () => {
    const only = new Map([["e2", ["e4"]]]);
    expect(parseMoveInput("Sf3", START, only)).toEqual({ error: "Sf3 ist hier nicht möglich." });
    expect(parseMoveInput("e4", START, only)).toEqual({ from: "e2", to: "e4" });
    expect(parseMoveInput("", START, only)).toHaveProperty("error");
    expect(parseMoveInput("Kx9", START, only)).toHaveProperty("error");
  });
  test("promotion with German letter or none", () => {
    const fen = "8/4P3/8/8/8/8/k7/4K3 w - - 0 1", d = destsOf(fen);
    expect(parseMoveInput("e8D", fen, d)).toEqual({ from: "e7", to: "e8" });
    expect(parseMoveInput("e8=D", fen, d)).toEqual({ from: "e7", to: "e8" });
    expect(parseMoveInput("e8", fen, d)).toEqual({ from: "e7", to: "e8" });
  });
});
