import { describe, expect, it } from "vitest";
import { activeSummary, groupResults, selectOpening, type OpeningEntry } from "../src/ui/openings";
import { matchesOpening } from "../src/scheduler";
import type { Card } from "../src/types";

const O = (eco: string, name: string): OpeningEntry => ({ eco, name, uci: [], fen: "" });
const LIST = [O("B10", "Caro-Kann Defense"), O("B12", "Caro-Kann Defense: Advance Variation"),
  O("B13", "Caro-Kann Defense: Exchange Variation"), O("B12", "Caro-Kann Defense: Advance Variation, Short Variation"),
  O("C50", "Italian Game"), O("C44", "Ponziani Opening"), O("C44", "Ponziani Opening: Caro Gambit")];

const card = (over: Partial<Card>): Card => ({ id: "x", type: "trap_punish", openingEco: "", openingName: "", fen: "", side: "white",
  setupMove: null, solution: [], playable: [], coreSquares: [], baseId: null, works: true, difficulty: 1500, source: "", ...over });

describe("groupResults", () => {
  it("offers the whole family first, then single variations", () => {
    const r = groupResults(LIST, "caro");
    expect(r.families).toEqual([{ name: "Caro-Kann Defense", eco: "B10", variations: 3 }]);
    expect(r.variations.map(v => v.name)).toEqual([
      "Caro-Kann Defense: Advance Variation", "Caro-Kann Defense: Exchange Variation", "Caro-Kann Defense: Advance Variation, Short Variation", "Ponziani Opening: Caro Gambit"]);
  });
  it("lists only families whose own name matches, if there are any", () => {
    expect(groupResults(LIST, "caro").families.map(f => f.name)).toEqual(["Caro-Kann Defense"]);
  });
  it("finds the family when searching a variation word", () => {
    expect(groupResults(LIST, "advance").families.map(f => f.name)).toEqual(["Caro-Kann Defense"]);
  });
});

describe("selectOpening", () => {
  it("replaces selected variations when the whole family is chosen", () => {
    const r = selectOpening(["Caro-Kann Defense: Advance Variation", "Italian Game"], "Caro-Kann Defense");
    expect(r).toEqual(["Italian Game", "Caro-Kann Defense"]);
  });
  it("does not add a variation whose family is already active", () => {
    expect(selectOpening(["Caro-Kann Defense"], "Caro-Kann Defense: Exchange Variation")).toEqual(["Caro-Kann Defense"]);
  });
  it("removes an active entry when chosen again", () => {
    expect(selectOpening(["Caro-Kann Defense", "Italian Game"], "Caro-Kann Defense")).toEqual(["Italian Game"]);
  });
});

describe("matchesOpening", () => {
  it("matches all variations of a chosen family", () => {
    expect(matchesOpening(card({ openingName: "Caro-Kann Defense: Advance Variation" }), ["Caro-Kann Defense"])).toBe(true);
  });
  it("matches a chosen variation via the card's variation name", () => {
    const c = card({ openingName: "Caro-Kann Defense", variation: "Caro-Kann Defense: Advance Variation, Short Variation" });
    expect(matchesOpening(c, ["Caro-Kann Defense: Advance Variation"])).toBe(true);
    expect(matchesOpening(c, ["Caro-Kann Defense: Exchange Variation"])).toBe(false);
  });
});

describe("activeSummary", () => {
  it("says what is active, its scope and how many cards it has", () => {
    const cards = [card({ openingName: "Caro-Kann Defense: Advance Variation" }), card({ openingName: "Caro-Kann Defense" }),
      card({ openingName: "Italian Game" }), card({ type: "my_mistake", openingName: "Eigene Partien" })];
    expect(activeSummary(["Caro-Kann Defense", "Caro-Kann Defense: Exchange Variation"], cards)).toEqual([
      { name: "Caro-Kann Defense", scope: "alle Varianten", cards: 2 },
      { name: "Caro-Kann Defense: Exchange Variation", scope: "nur diese Variante", cards: 0 },
    ]);
  });
});

import { cardGroups } from "../src/ui/data";
describe("cardGroups", () => {
  it("groups by opening family and type, and finds old cards", () => {
    const cards = [
      card({ id: "1", openingName: "Caro-Kann Defense: Advance Variation", history: [] }),
      card({ id: "2", openingName: "Caro-Kann Defense", history: [] }),
      card({ id: "3", openingName: "Caro-Kann Defense", type: "motif", history: [] }),
      card({ id: "4", openingName: "Italian Game" }),
      card({ id: "5", openingName: "Eigene Partien", type: "my_mistake", history: [] }),
    ];
    const g = cardGroups(cards);
    expect(g.legacy).toEqual(["4"]);
    expect(g.groups.map(x => [x.opening, x.type, x.ids])).toEqual([
      ["Caro-Kann Defense", "motif", ["3"]],
      ["Caro-Kann Defense", "trap_punish", ["1", "2"]],
      ["Italian Game", "trap_punish", ["4"]],
      ["Meine Fehler (chess.com)", "my_mistake", ["5"]],
    ]);
  });
});
