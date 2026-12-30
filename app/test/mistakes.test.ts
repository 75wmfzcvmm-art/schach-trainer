import { describe, expect, test, vi } from "vitest";
import { Chess } from "chess.js";
import { agreeWithPacks, mistakeCard, mergeMistake, toCp } from "../src/core/mistakes";
import { epdOf, mistakeId } from "../src/core/ids";
import type { Card } from "../src/core/types";
import type { EngineLine } from "../src/core/uci";

const fenAfter = (...m: string[]) => { const g = new Chess(); for (const x of m) g.move({ from: x.slice(0, 2), to: x.slice(2, 4) }); return g.fen(); };
const HIST = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"];
const FEN = fenAfter(...HIST);                     // Schwarz am Zug
const NAMES = new Map([[epdOf(fenAfter("e2e4", "e7e5", "g1f3", "b8c6", "f1c4")), "Italian Game"]]);

function engine(table: Record<string, EngineLine[]>) {
  return async (fen: string) => table[epdOf(fen)] ?? [];
}

describe("mistakeCard", () => {
  test("solution extends while unique up to 3 own moves", async () => {
    const t = {
      [epdOf(FEN)]: [{ moves: ["g8f6", "d2d3"], cp: -20 }, { moves: ["f8c5"], cp: -150 }],
      [epdOf(fenAfter(...HIST, "g8f6", "d2d3"))]: [{ moves: ["f8c5", "c2c3"], cp: -10 }, { moves: ["h7h6"], cp: -200 }],
      [epdOf(fenAfter(...HIST, "g8f6", "d2d3", "f8c5", "c2c3"))]: [{ moves: ["d7d6", "e1g1"], cp: 0 }, { moves: ["a7a6"], cp: -40 }],
    };
    const c = await mistakeCard({ history: HIST, fen: FEN, side: "black", played: [{ uci: "f7f6", san: "f6", gameUrl: "u1" }] }, engine(t), NAMES);
    expect(c.solution).toEqual(["g8f6", "d2d3", "f8c5"]);
    expect(c.type).toBe("my_mistake");
    expect(c.id).toBe(await mistakeId(epdOf(FEN)));
    expect(c.variation).toBe("Italian Game");
    expect(c.playable).toEqual([]);
    expect(c.mistake?.occurrences).toEqual([{ gameUrl: "u1", played: "f7f6", san: "f6" }]);
  });

  test("played mistakes are never playable, even if engine lists them", async () => {
    const t = { [epdOf(FEN)]: [{ moves: ["g8f6"], cp: -20 }, { moves: ["f7f6"], cp: -25 }] };
    const c = await mistakeCard({ history: HIST, fen: FEN, side: "black", played: [{ uci: "f7f6", san: "f6", gameUrl: "u1" }] }, engine(t), NAMES);
    expect(c.solution).toEqual(["g8f6"]);
    expect(c.playable).not.toContain("f7f6");
  });

  test("merge unions occurrences per game", () => {
    const a = { mistake: { occurrences: [{ gameUrl: "g1", played: "f7f6", san: "f6" }] } } as never;
    const b = { mistake: { occurrences: [{ gameUrl: "g1", played: "f7f6", san: "f6" }, { gameUrl: "g2", played: "d7d6", san: "d6" }] } } as never;
    expect(mergeMistake(a, b).mistake!.occurrences.map((o: { gameUrl: string }) => o.gameUrl)).toEqual(["g1", "g2"]);
  });

  test("mate scores compare like large centipawns", () => {
    expect(toCp({ moves: [], mate: 2 })).toBeGreaterThan(toCp({ moves: [], cp: 900 }));
    expect(toCp({ moves: [], mate: -1 })).toBeLessThan(toCp({ moves: [], cp: -900 }));
  });
});

import { findRepeatedMistakes, summaryText } from "../src/core/mistakes";
import type { GameSummary } from "../src/core/chesscom";

describe("findRepeatedMistakes", () => {
  const g = (url: string, pgn: string): GameSummary => ({ url, pgn, myColor: "black", opponent: "x", result: "loss", timeClass: "blitz", endTime: 1, date: "2026-12-01T10:00:00Z" });
  const games = [
    g("g1", "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 *"),
    g("g2", "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. c3 *"),
    g("g3", "1. d4 d5 2. c4 e6 *"),
  ];
  const book = new Set([epdOf(fenAfter("e2e4", "e7e5")), epdOf(fenAfter("e2e4", "e7e5", "g1f3", "b8c6"))]);
  const table = {
    [epdOf(FEN)]: [{ moves: ["g8f6", "d2d3"], cp: -20 }, { moves: ["f8c5"], cp: -25 }],
    [epdOf(fenAfter(...HIST, "c6d4"))]: [{ moves: ["f3e5"], cp: 200 }],
  };

  test("only positions from two or more games, book positions skipped, card when loss > 0.10", async () => {
    const seen: string[] = [];
    const cards: Card[] = [];
    const an = async (fen: string) => { seen.push(epdOf(fen)); return table[epdOf(fen)] ?? []; };
    const r = await findRepeatedMistakes(games, an, { book, names: NAMES }, { onCard: async c => { cards.push(c); } });
    expect(r).toEqual({ found: 1, games: 3 });
    expect(cards[0].solution[0]).toBe("g8f6");
    expect(cards[0].mistake!.occurrences.map(o => o.gameUrl)).toEqual(["g1", "g2"]);
    expect(cards[0].mistake!.occurrences[0].san).toBe("Sd4");
    expect(seen).not.toContain(epdOf(fenAfter("e2e4")));            // nur Buchzüge gespielt
    expect(seen).not.toContain(epdOf(fenAfter("d2d4")));            // nur in einer Partie
  });

  test("small loss gives no card", async () => {
    const soft = { ...table, [epdOf(fenAfter(...HIST, "c6d4"))]: [{ moves: ["f3e5"], cp: 40 }] };
    const r = await findRepeatedMistakes(games, async f => soft[epdOf(f)] ?? [], { book, names: NAMES }, { onCard: async () => {} });
    expect(r.found).toBe(0);
  });

  test("abort stops and keeps saved cards", async () => {
    const ctrl = new AbortController();
    ctrl.abort();
    const onCard = vi.fn(async () => {});
    const r = await findRepeatedMistakes(games, async f => table[epdOf(f)] ?? [], { book, names: NAMES }, { onCard, signal: ctrl.signal });
    expect(r.found).toBe(0);
    expect(onCard).not.toHaveBeenCalled();
  });

  test("summary text names found and games", () => {
    expect(summaryText(3, 100)).toBe("3 wiederholte Fehlerstellen in 100 Partien gefunden");
    expect(summaryText(1, 30)).toBe("1 wiederholte Fehlerstelle in 30 Partien gefunden");
    expect(summaryText(0, 30)).toBe("Keine wiederholten Fehler in 30 Partien gefunden – stark!");
  });
});

import { mistakeSummary } from "../src/core/mistakes";

describe("mistakeSummary", () => {
  const card = (occ: { san: string; gameUrl: string }[]) => ({ type: "my_mistake", mistake: { occurrences: occ.map(o => ({ ...o, played: "x" })) } }) as unknown as Card;
  test("says what you played here and how often", () => {
    expect(mistakeSummary(card([{ san: "Sd4", gameUrl: "a" }, { san: "Sd4", gameUrl: "b" }, { san: "d6", gameUrl: "c" }])))
      .toBe("Du hast hier 2× Sd4, 1× d6 gespielt (3 Partien).");
  });
  test("uses singular for one game", () => {
    expect(mistakeSummary(card([{ san: "Sd4", gameUrl: "a" }]))).toBe("Du hast hier 1× Sd4 gespielt (1 Partie).");
  });
  test("is empty for other cards", () => {
    expect(mistakeSummary({ type: "trap_punish" } as Card)).toBe("");
  });
});

describe("agreeWithPacks: eine Stellung, eine Lösung", () => {
  const base = { entry: "", openingName: "", variation: "", fen: new Chess().fen(), side: "white", history: [], setupMove: null, playable: [], baseId: null, works: true, source: "" } as const;
  const line = { ...base, id: "line", type: "line", entry: "italian-game-white", solution: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"] } as unknown as Card;
  const mine = (solution: string[], ...played: string[]) => ({ ...base, id: "mine", type: "my_mistake", fen: fenAfter("e2e4", "e7e5"), solution,
    mistake: { occurrences: played.map((p, i) => ({ gameUrl: `g${i}`, played: p, san: p })) } }) as unknown as Card;

  test("der Zug aus dem Paket gilt, auch bei einem späteren Schritt", () => {
    expect(agreeWithPacks([line, mine(["b1c3", "g8f6"], "f1c4")])[1].solution).toEqual(["g1f3"]);
    expect(agreeWithPacks([line, mine(["g1f3", "b8c6", "d2d4"], "f1c4")])[1].solution).toEqual(["g1f3", "b8c6", "f1c4"]);
  });

  test("wer den Zug aus dem Paket gespielt hat, hat keinen Fehler gemacht", () => {
    expect(agreeWithPacks([line, mine(["b1c3"], "g1f3")])).toEqual([line]);
    expect(agreeWithPacks([line, mine(["b1c3"], "g1f3", "f1c4")])[1].mistake!.occurrences.map(o => o.played)).toEqual(["f1c4"]);
  });

  test("„auch gut“ gilt wie im Paket, und so ein Zug ist kein Fehler", () => {
    const also = { ...line, playable: [[], ["f1c4"]] } as Card;
    expect(agreeWithPacks([also, mine(["g1f3"], "d1h5")])[1].playable).toEqual([["f1c4"]]);
    expect(agreeWithPacks([also, mine(["g1f3"], "d1h5", "f1c4")])[1].mistake!.occurrences.map(o => o.played)).toEqual(["d1h5"]);
    expect(agreeWithPacks([also, mine(["g1f3"], "f1c4")])).toEqual([also]);
  });

  test("was in keinem Paket steht, bleibt unverändert", () => {
    const own = { ...mine(["c2c4"], "f1c4"), fen: fenAfter("e2e4", "a7a6") } as Card;
    expect(agreeWithPacks([line, own])[1]).toBe(own);
    expect(agreeWithPacks([line])).toEqual([line]);
  });
});
