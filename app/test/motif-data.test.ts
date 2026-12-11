import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { applyUci } from "../src/core/ids";
import { CardSession } from "../src/core/session";
import type { Card } from "../src/core/types";

// Alle ausgelieferten Motive: Vorspiel führt genau zur Puzzle-Stellung, die Lösung lässt sich vollständig lösen.
const dir = join(process.cwd(), "public", "motifs");
const files = readdirSync(dir).filter(f => f.endsWith(".json") && f !== "index.json");

test.each(files)("every motif in %s replays to its position and can be solved", file => {
  const cards = JSON.parse(readFileSync(join(dir, file), "utf8")).cards as Card[];
  expect(cards.length).toBeGreaterThan(0);
  for (const card of cards) {
    const g = new Chess();
    for (const m of card.history) applyUci(g, m);
    expect(g.fen().split(" ").slice(0, 4), card.id).toEqual(card.fen.split(" ").slice(0, 4));
    const s = new CardSession(card);
    s.start();
    let r;
    for (let i = 0; i < card.solution.length; i += 2) {
      r = s.play(card.solution[i]);
      expect(r.kind, `${card.id} Zug ${i}`).toBe("correct");
    }
    expect(r!.done, card.id).toBe(true);
  }
}, 30_000);                                               // bis zu 240 Puzzles je Datei
