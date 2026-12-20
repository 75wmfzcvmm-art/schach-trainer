import { describe, expect, test } from "vitest";
import { albumPages } from "../src/core/album";
import { SKINS } from "../src/core/skins";
import type { Card } from "../src/core/types";
import type { CardState } from "../src/core/state";
import { MASTERED_STABILITY_DAYS } from "../src/core/config";

const mkCard = (over: Partial<Card> = {}): Card => ({
  id: "c", type: "trap_punish", entry: "e", openingName: "Eröffnung", variation: "Variante",
  fen: "", side: "white", history: [], setupMove: null, solution: [], playable: [], baseId: null,
  works: true, source: "s", ...over,
});

const mkState = (stability: number): CardState => ({ stability, introduced: new Date() } as CardState);

describe("albumPages", () => {
  test("Fallen-Seite je Eröffnung: nur trap_punish / trap_avoid, gemeistert = filled", () => {
    const cards: Card[] = [
      mkCard({ id: "a1", entry: "italienisch", openingName: "Italienisch", type: "trap_punish" }),
      mkCard({ id: "a2", entry: "italienisch", openingName: "Italienisch", type: "trap_avoid" }),
      mkCard({ id: "a3", entry: "italienisch", openingName: "Italienisch", type: "key_move" }),
      mkCard({ id: "b1", entry: "sizilianisch", openingName: "Sizilianisch", type: "trap_punish" }),
    ];
    const states = new Map<string, CardState>([
      ["a1", mkState(MASTERED_STABILITY_DAYS)],
      ["a2", mkState(5)],
      ["b1", mkState(MASTERED_STABILITY_DAYS)],
    ]);
    const pages = albumPages(cards, states, []);

    const italienisch = pages.find(p => p.title === "Italienisch");
    expect(italienisch).toBeTruthy();
    expect(italienisch!.total).toBe(2);
    expect(italienisch!.filled).toBe(1);
    expect(italienisch!.slots.map(s => s.filled)).toEqual([true, false]);

    const sizilianisch = pages.find(p => p.title === "Sizilianisch");
    expect(sizilianisch).toBeTruthy();
    expect(sizilianisch!.total).toBe(1);
    expect(sizilianisch!.filled).toBe(1);
    expect(sizilianisch!.slots[0].label).toBe("Variante");
  });

  test("Kurzname: variation bevorzugt, sonst openingName", () => {
    const cards: Card[] = [
      mkCard({ id: "x1", entry: "italienisch", openingName: "Italienisch", variation: "Italienisch: Lolli", type: "trap_punish" }),
      mkCard({ id: "x2", entry: "sizilianisch", openingName: "Sizilianisch", variation: "", type: "trap_avoid" }),
    ];
    const states = new Map<string, CardState>([
      ["x1", mkState(MASTERED_STABILITY_DAYS)],
      ["x2", mkState(MASTERED_STABILITY_DAYS)],
    ]);
    const pages = albumPages(cards, states, []);
    const italienisch = pages.find(p => p.title === "Italienisch");
    expect(italienisch!.slots[0].label).toBe("Italienisch: Lolli");
    const sizilianisch = pages.find(p => p.title === "Sizilianisch");
    expect(sizilianisch!.slots[0].label).toBe("Sizilianisch");
  });

  test("Skins-Seite: alle Katalog-Skins, filled wenn owned", () => {
    const pages = albumPages([], new Map(), ["pawn-knappe"]);
    const skins = pages.find(p => p.title === "Skins");
    expect(skins).toBeTruthy();
    expect(skins!.total).toBeGreaterThan(0);

    const knappe = skins!.slots.find(s => s.id === "pawn-knappe");
    expect(knappe).toBeTruthy();
    expect(knappe!.filled).toBe(true);
    expect(knappe!.label).toBe("Knappe");

    const andere = skins!.slots.find(s => s.id === "queen-zauberin");
    expect(andere).toBeTruthy();
    expect(andere!.filled).toBe(false);
  });

  test("ohne Karten gibt es nur die leere Skins-Seite", () => {
    const pages = albumPages([], new Map(), []);
    expect(pages.length).toBe(1);
    expect(pages[0].title).toBe("Skins");
    expect(pages[0].filled).toBe(0);
    expect(pages[0].total).toBe(SKINS.length);
  });
});
