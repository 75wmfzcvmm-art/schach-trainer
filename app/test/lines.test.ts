import { Chess } from "chess.js";
import { describe, expect, test } from "vitest";
import { applyUci } from "../src/core/ids";
import { MAX_OWN_MOVES_PER_PART, splitLines } from "../src/core/lines";
import { CardSession, cardLine } from "../src/core/session";
import type { Card } from "../src/core/types";

const START = new Chess().fen();
const fenAfter = (moves: string[]) => { const g = new Chess(); for (const m of moves) applyUci(g, m); return g.fen(); };

function line(p: Partial<Card> = {}): Card {
  return { id: "013fa7374d16", type: "line", entry: "italian-game-white", openingName: "Italian Game", variation: "Italian Game: Scotch Invitation Declined",
    fen: START, side: "white", history: [], setupMove: null,
    solution: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "d7d6", "d2d4", "g8f6", "d4e5"],
    playable: [], baseId: null, works: true, source: "masters", explain: "Merke dir die Hauptlinie.", ...p };
}
// 10 eigene Züge (Weiß), 19 Halbzüge
const LONG = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5", "c2c3", "g8f6", "d2d3", "d7d6", "e1g1", "e8g8", "a2a4", "a7a6", "f1e1", "c8e6", "c4e6", "f7e6", "b1d2"];
const ownMoves = (c: Card) => Math.ceil(c.solution.length / 2);

describe("splitLines – lange Linien in Abschnitte von höchstens 3 eigenen Zügen", () => {
  test("a line with 5 own moves becomes two parts (3 + 2); the first keeps the card id and progress", () => {
    const [a, b, ...rest] = splitLines([line()]);
    expect(rest).toEqual([]);
    expect(a.id).toBe("013fa7374d16");
    expect(a.solution).toEqual(["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"]);
    expect(a.after).toBeUndefined();
    expect(b.solution).toEqual(["d2d4", "g8f6", "d4e5"]);
    expect(b.setupMove).toBe("d7d6");                        // Antwort des Gegners auf den letzten Zug davor
    expect(b.history).toEqual(["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"]);
    expect(b.fen).toBe(fenAfter(b.history));
    expect(b.after).toBe(a.id);                              // kommt erst, wenn Abschnitt 1 gelernt ist
  });

  test("parts are balanced and never longer than 3 own moves (10 → 3, 3, 2, 2)", () => {
    const parts = splitLines([line({ solution: LONG })]);
    expect(parts.map(ownMoves)).toEqual([3, 3, 2, 2]);
    expect(Math.max(...parts.map(ownMoves))).toBeLessThanOrEqual(MAX_OWN_MOVES_PER_PART);
  });

  test("every part replays the moves before it, so each one ends exactly where the full line does", () => {
    const original = cardLine(line({ solution: LONG }));
    const parts = splitLines([line({ solution: LONG })]);
    for (const p of parts) {
      const l = cardLine(p);
      expect(l.startFen).toBe(original.startFen);
      expect(original.moves.slice(0, l.moves.length)).toEqual(l.moves);
    }
    expect(cardLine(parts[parts.length - 1]).moves).toEqual(original.moves);
  });

  test("a black line keeps White's first move in front of every later part", () => {
    const black = line({ id: "aaaaaaaaaaaa", side: "black", setupMove: "d2d4", solution: ["d7d5", "c2c4", "c7c6", "g1f3", "g8f6", "c4d5", "c6d5", "b1c3", "b8c6"] });
    const [a, b] = splitLines([black]);
    expect(a.setupMove).toBe("d2d4");
    expect(a.solution).toEqual(["d7d5", "c2c4", "c7c6", "g1f3", "g8f6"]);
    expect(b.history).toEqual(["d2d4", "d7d5", "c2c4", "c7c6", "g1f3", "g8f6"]);
    expect(b.setupMove).toBe("c4d5");
    expect(b.solution).toEqual(["c6d5", "b1c3", "b8c6"]);
  });

  test("alternatives move with their own moves", () => {
    const playable = [[], [], [], ["d2d3"], []];
    const [a, b] = splitLines([line({ playable })]);
    expect(a.playable).toEqual([[], [], []]);
    expect(b.playable).toEqual([["d2d3"], []]);
  });

  test("ids of the new parts are stable, unique and look like card ids", () => {
    const ids1 = splitLines([line({ solution: LONG })]).map(c => c.id);
    const ids2 = splitLines([line({ solution: LONG })]).map(c => c.id);
    expect(ids1).toEqual(ids2);
    expect(new Set(ids1).size).toBe(ids1.length);
    for (const id of ids1) expect(id).toMatch(/^[0-9a-f]{12}$/);
  });

  test("the 'remember the main line' note belongs to the last part only", () => {
    const parts = splitLines([line()]);
    expect(parts[0].explain).toBeUndefined();
    expect(parts[1].explain).toBe("Merke dir die Hauptlinie.");
  });

  test("short lines and other card types stay as they are", () => {
    const short = line({ solution: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"] });
    const trap = line({ type: "trap_punish", solution: LONG });
    expect(splitLines([short, trap])).toEqual([short, trap]);
  });
});

describe("splitLines with the real packs", () => {
  const packs = import.meta.glob("../public/packs/*-{white,black}.json", { eager: true, import: "default" }) as Record<string, { cards: Card[] }>;
  const linesOf = (pack: { cards: Card[] }) => pack.cards.filter(c => c.type === "line");

  test("in every pack each part is legal, starts with your move and is at most 3 own moves long", () => {
    let parts = 0;
    for (const pack of Object.values(packs)) {
      for (const p of splitLines(linesOf(pack))) {
        const { startFen, moves } = cardLine(p);
        const game = new Chess(startFen);
        const lead = moves.length - p.solution.length;
        moves.forEach((m, i) => {
          if (i === lead) expect(game.turn(), p.id).toBe(p.side === "white" ? "w" : "b");
          applyUci(game, m);                                 // wirft bei illegalem Zug
        });
        expect(Math.ceil(p.solution.length / 2)).toBeLessThanOrEqual(MAX_OWN_MOVES_PER_PART);
        parts++;
      }
    }
    expect(parts).toBeGreaterThan(500);
  }, 30_000);

  test("every part of the Italian pack plays through the training logic to its end", () => {
    const italian = Object.entries(packs).find(([k]) => k.endsWith("italian-game-white.json"))![1];
    for (const p of splitLines(linesOf(italian))) {
      const s = new CardSession(p);
      s.start();
      let r = { done: false };
      for (let guard = 0; !r.done && guard < 20; guard++) r = s.play(s.expected()!);
      expect(r.done, p.id).toBe(true);
    }
  }, 30_000);
});
