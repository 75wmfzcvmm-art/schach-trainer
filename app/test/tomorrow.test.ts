import { describe, expect, test } from "vitest";
import { tomorrowPreview } from "../src/core/tomorrow";
import type { Card } from "../src/core/types";
import type { CardState } from "../src/core/state";
import { createEmptyCard } from "ts-fsrs";
import { DEFAULT_SETTINGS, type Settings } from "../src/core/settings";

let n = 0;
function card(p: Partial<Card> = {}): Card {
  const id = (++n).toString(16).padStart(12, "0");
  return { id, type: "trap_punish", entry: "italian-game-white", openingName: "Italian Game", variation: "Italian Game",
    fen: "", side: "white", history: [], setupMove: null, solution: ["e2e4"], playable: [], baseId: null, works: true, source: "", ...p };
}
const cards: Card[] = [card(), card()];
const NOW = new Date("2026-12-05T12:00:00");
const S: Settings = { ...DEFAULT_SETTINGS, entries: ["italian-game-white"] };

function st(due: Date): CardState {
  return { ...createEmptyCard(due), due, last_review: new Date("2026-12-01T10:00:00"), lastResult: "correct", introduced: new Date("2026-12-01T10:00:00") };
}

describe("tomorrowPreview", () => {
  test("ohne Lernstand: beide Karten sind frisch für morgen", () => {
    const { due, fresh, opening } = tomorrowPreview(NOW, cards, new Map(), S);
    expect(due).toBe(0);
    expect(fresh).toBe(2);
    expect(opening).toBe("Italienische Partie");
  });

  test("mit Fälligkeit morgen: gezählt als due, der Rest bleibt frisch", () => {
    const tomorrow = new Date("2026-12-06T10:00:00");
    const states = new Map([[cards[0].id, st(tomorrow)]]);
    const { due, fresh, opening } = tomorrowPreview(NOW, cards, states, S);
    expect(due).toBe(1);
    expect(fresh).toBe(1);
    expect(opening).toBe("Italienische Partie");
  });

  test("Lernstände von Karten, die es nicht mehr gibt, zählen nicht", () => {
    const tomorrow = new Date("2026-12-06T10:00:00");
    expect(tomorrowPreview(NOW, cards, new Map([["weg", st(tomorrow)]]), S).due).toBe(0);
  });

  test("Fälligkeit übermorgen zählt nicht", () => {
    const dayAfter = new Date("2026-12-07T10:00:00");
    const states = new Map([[cards[0].id, st(dayAfter)]]);
    const { due } = tomorrowPreview(NOW, cards, states, S);
    expect(due).toBe(0);
  });

  test("Fälligkeit gestern zählt nicht", () => {
    const yesterday = new Date("2026-12-04T10:00:00");
    const states = new Map([[cards[0].id, st(yesterday)]]);
    const { due } = tomorrowPreview(NOW, cards, states, S);
    expect(due).toBe(0);
  });

  test("Fälligkeit genau jetzt zählt nicht (nur > jetzt)", () => {
    const states = new Map([[cards[0].id, st(NOW)]]);
    const { due } = tomorrowPreview(NOW, cards, states, S);
    expect(due).toBe(0);
  });

  test("Fälligkeit genau Tagesende morgen zählt (<=)", () => {
    const endOfTomorrow = new Date("2026-12-06T23:59:59.999");
    const states = new Map([[cards[0].id, st(endOfTomorrow)]]);
    const { due } = tomorrowPreview(NOW, cards, states, S);
    expect(due).toBe(1);
  });

  test("ohne passenden Eintrag in den Settings: keine frischen Karten", () => {
    const { due, fresh, opening } = tomorrowPreview(NOW, cards, new Map(), { ...S, entries: ["andere-eröffnung"] });
    expect(due).toBe(0);
    expect(fresh).toBe(0);
    expect(opening).toBeUndefined();
  });
});
