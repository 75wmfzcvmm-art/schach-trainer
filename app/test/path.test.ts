import { describe, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { DEFAULT_SETTINGS, type Settings } from "../src/core/settings";
import { badgeOf, buildStations, pathView, RARE, stationRanks, stationStage } from "../src/core/path";
import { buildSession } from "../src/core/scheduler";
import { MASTERED_STABILITY_DAYS } from "../src/core/config";
import { SOLID_STABILITY_DAYS } from "../src/core/stage";
import type { CardState } from "../src/core/state";
import type { Card } from "../src/core/types";

const ENTRY = "italian-game-white";
const S: Settings = { ...DEFAULT_SETTINGS, entries: [ENTRY] };
const CLASSICAL = "Italian Game: Classical Variation";
const TWO_KNIGHTS = "Italian Game: Two Knights Defense";
const SICILIAN = "Italian Game: Sicilian Defense";

let n = 0;
function card(variation: string, p: Partial<Card> = {}): Card {
  const id = (++n).toString(16).padStart(12, "0");
  return { id, type: "trap_punish", entry: ENTRY, openingName: "Italian Game", variation,
    fen: "", side: "white", history: [], setupMove: null, solution: ["e2e4"], playable: [], baseId: null, works: true, source: "", ...p };
}
const many = (k: number, variation: string) => Array.from({ length: k }, () => card(variation));
function state(stability: number): CardState {
  const due = new Date("2026-12-20");
  return { ...createEmptyCard(due), stability, due, last_review: due, lastResult: "correct", introduced: due };
}

describe("buildStations", () => {
  test("motifs (puzzles) are not part of the path", () => {
    const cards = [...many(3, CLASSICAL), ...Array.from({ length: 5 }, () => card(TWO_KNIGHTS, { type: "motif" }))];
    expect(buildStations(cards, ENTRY, S).map(s => [s.name, s.cardIds.length])).toEqual([[CLASSICAL, 3]]);
  });
  test("a variation with 3 base cards is a station, the bigger one first", () => {
    const cards = [...many(3, CLASSICAL), ...many(4, TWO_KNIGHTS)];
    expect(buildStations(cards, ENTRY, S).map(s => [s.name, s.baseIds.length])).toEqual([[TWO_KNIGHTS, 4], [CLASSICAL, 3]]);
  });

  test("equal size goes by name", () => {
    const cards = [...many(3, TWO_KNIGHTS), ...many(3, CLASSICAL)];
    expect(buildStations(cards, ENTRY, S).map(s => s.name)).toEqual([CLASSICAL, TWO_KNIGHTS]);
  });

  test("a small sub-variation joins its parent station", () => {
    const cards = [...many(3, CLASSICAL), ...many(2, `${CLASSICAL}, Giuoco Pianissimo`)];
    expect(buildStations(cards, ENTRY, S)).toEqual([expect.objectContaining({ name: CLASSICAL, baseIds: cards.map(c => c.id) })]);
  });

  test("small variations without a parent go to the rare station, always last", () => {
    const cards = [...many(2, "Italian Game: Paris Defense"), ...many(3, CLASSICAL), ...many(1, "Italian Game: Rousseau Gambit")];
    const stations = buildStations(cards, ENTRY, S);
    expect(stations.map(s => [s.name, s.baseIds.length])).toEqual([[CLASSICAL, 3], [RARE, 3]]);
  });

  test("an opening with only small variations has exactly the rare station", () => {
    expect(buildStations(many(2, CLASSICAL), ENTRY, S).map(s => s.name)).toEqual([RARE]);
  });

  test("similar positions belong to the station of their base card", () => {
    const bases = many(3, CLASSICAL);
    const similar = card(TWO_KNIGHTS, { baseId: bases[0].id });
    const [station] = buildStations([...bases, similar], ENTRY, S);
    expect(station.baseIds).toEqual(bases.map(c => c.id));
    expect(station.cardIds).toContain(similar.id);
  });

  test("deselected variations and other openings are left out; duplicates count once", () => {
    const keep = many(3, CLASSICAL);
    const cards = [...keep, keep[0], ...many(4, TWO_KNIGHTS), card(CLASSICAL, { entry: "slav-defense-black" })];
    const s = { ...S, variations: { [ENTRY]: [CLASSICAL] } };
    expect(buildStations(cards, ENTRY, s).map(st => [st.name, st.cardIds.length])).toEqual([[CLASSICAL, 3]]);
  });
});

describe("stages", () => {
  const cards = many(3, CLASSICAL);
  const [station] = buildStations(cards, ENTRY, S);
  const all = (stability: number) => new Map(cards.map(c => [c.id, state(stability)]));

  test("open while a base card was never seen", () => {
    expect(stationStage(station, new Map([[cards[0].id, state(1)]]))).toBe("open");
  });
  test("learned, solid and mastered", () => {
    expect(stationStage(station, all(1))).toBe("learned");
    expect(stationStage(station, all(SOLID_STABILITY_DAYS))).toBe("solid");
    expect(stationStage(station, all(MASTERED_STABILITY_DAYS))).toBe("mastered");
  });
  test("an unseen similar position does not keep the station open but blocks solid", () => {
    const similar = card(CLASSICAL, { baseId: cards[0].id });
    const [st] = buildStations([...cards, similar], ENTRY, S);
    expect(stationStage(st, all(SOLID_STABILITY_DAYS))).toBe("learned");
  });
  test("badge follows the weakest station", () => {
    expect(badgeOf([])).toBeNull();
    expect(badgeOf(["learned", "open"])).toBeNull();
    expect(badgeOf(["learned", "mastered"])).toBe("bronze");
    expect(badgeOf(["solid", "mastered"])).toBe("silver");
    expect(badgeOf(["mastered", "mastered"])).toBe("gold");
  });
});

describe("pathView and ranks", () => {
  test("current is the first open station and moves on once its bases are seen", () => {
    const big = many(4, TWO_KNIGHTS), small = many(3, CLASSICAL);
    const cards = [...small, ...big];
    expect(pathView(cards, new Map(), S, ENTRY).current).toBe(0);
    const seen = new Map(big.map(c => [c.id, state(1)]));
    const view = pathView(cards, seen, S, ENTRY);
    expect(view.current).toBe(1);
    expect(view.stations.map(s => s.stage)).toEqual(["learned", "open"]);
  });

  test("counts include similar positions", () => {
    const bases = many(3, CLASSICAL);
    const cards = [...bases, card(CLASSICAL, { baseId: bases[0].id })];
    const states = new Map([[bases[0].id, state(SOLID_STABILITY_DAYS)], [bases[1].id, state(MASTERED_STABILITY_DAYS)]]);
    expect(pathView(cards, states, S, ENTRY).stations[0]).toMatchObject({ name: CLASSICAL, stage: "open", solid: 2, mastered: 1, total: 4, locked: false, unlockAt: null });
  });

  test("a similar position whose base is deselected never keeps its station open", () => {
    const base = card(TWO_KNIGHTS);
    const bases = many(3, CLASSICAL);
    const orphan = card(CLASSICAL, { baseId: base.id });
    const s = { ...S, variations: { [ENTRY]: [CLASSICAL] } };
    const view = pathView([base, ...bases, orphan], new Map(bases.map(c => [c.id, state(1)])), s, ENTRY);
    expect(view.current).toBeNull();
    expect(view.stations).toEqual([expect.objectContaining({ name: CLASSICAL, stage: "learned", total: 4 })]);
  });

  test("all learned: no current station; no cards: empty path", () => {
    const cards = many(3, CLASSICAL);
    expect(pathView(cards, new Map(cards.map(c => [c.id, state(1)])), S, ENTRY)).toMatchObject({ current: null, badge: "bronze" });
    expect(pathView([], new Map(), S, ENTRY)).toEqual({ stations: [], current: null, badge: null });
  });

  test("choosing variations opens their stations", () => {
    const cards = [...many(6, TWO_KNIGHTS), ...many(5, CLASSICAL), ...many(4, SICILIAN)];
    const settings = { ...S, strength: 800, variations: { [ENTRY]: [CLASSICAL] } };
    expect(pathView(cards, new Map(), settings, ENTRY).stations[0]).toMatchObject({ locked: false, unlockAt: null });
  });

  test("the scheduler rare fallback also opens the rare station in the path", () => {
    const cards = many(2, "Italian Game: Paris Defense");
    const settings = { ...S, strength: 800, newPerDay: 10 };
    expect(pathView(cards, new Map(), settings, ENTRY).stations[0]).toMatchObject({ locked: false, unlockAt: null });
    expect(buildSession(new Date("2026-12-12"), cards, new Map(), settings).map(c => c.id)).toEqual(cards.map(c => c.id));
  });

  test("the scheduler does not introduce cards from a locked station", () => {
    const cards = [...many(6, TWO_KNIGHTS), ...many(5, CLASSICAL), ...many(4, SICILIAN)];
    const settings = { ...S, strength: 800, newPerDay: 20 };
    const ranks = stationRanks(cards, settings);
    const lockedIds = new Set(cards.filter(c => ranks.get(c.id) === 2).map(c => c.id));
    expect(buildSession(new Date("2026-12-12"), cards, new Map(), settings).some(c => lockedIds.has(c.id))).toBe(false);
  });

  test("ranks give every card the index of its station within its opening", () => {
    const big = many(4, TWO_KNIGHTS), small = many(3, CLASSICAL);
    const similar = card(TWO_KNIGHTS, { baseId: small[0].id });
    const ranks = stationRanks([...small, ...big, similar], S);
    expect(big.map(c => ranks.get(c.id))).toEqual([0, 0, 0, 0]);
    expect([...small, similar].map(c => ranks.get(c.id))).toEqual([1, 1, 1, 1]);
  });
});

describe("Freischaltung: die nächste Station öffnet, wenn ein Viertel der letzten sitzt", () => {
  const TODAY = new Date("2026-12-12");
  const stage0 = many(8, TWO_KNIGHTS), stage1 = many(5, CLASSICAL), stage2 = many(4, SICILIAN);
  const cards = [...stage0, ...stage1, ...stage2];
  const settings = { ...S, newPerDay: 50, strength: 2400 };
  const sitting = (list: Card[]) => new Map(list.map(c => [c.id, state(SOLID_STABILITY_DAYS)]));
  const learning = (list: Card[]) => new Map(list.map(c => [c.id, state(1)]));
  const introduced = (states: Map<string, CardState>) => new Set(buildSession(TODAY, cards, states, settings).filter(c => !states.has(c.id)).map(c => c.id));

  test("at the start only the first station is open, whatever the strength", () => {
    const view = pathView(cards, new Map(), settings, ENTRY);
    expect(view.stations.map(st => st.locked)).toEqual([false, true, true]);
    expect(introduced(new Map())).toEqual(new Set(stage0.map(c => c.id)));
  });

  test("a locked station says how many cards of the one before still have to sit", () => {
    const view = pathView(cards, new Map([...learning(stage0.slice(1, 3)), ...sitting(stage0.slice(0, 1))]), settings, ENTRY);
    expect(view.stations[1]).toMatchObject({ locked: true, needSolid: 1 });
  });

  test("two of eight sitting cards open the second station, not the third", () => {
    const states = new Map([...learning(stage0.slice(2, 4)), ...sitting(stage0.slice(0, 2))]);
    const view = pathView(cards, states, settings, ENTRY);
    expect(view.stations.map(st => st.locked)).toEqual([false, false, true]);
    const fresh = introduced(states);
    expect(stage1.every(c => fresh.has(c.id))).toBe(true);
    expect(stage2.some(c => fresh.has(c.id))).toBe(false);
  });

  test("learning cards alone do not open the next station while the first still has new cards", () => {
    const states = learning(stage0.slice(0, 4));
    expect(pathView(cards, states, settings, ENTRY).stations[1].locked).toBe(true);
    expect(stage1.some(c => introduced(states).has(c.id))).toBe(false);
  });

  test("nothing new left in the open stations: the next one opens anyway, so nobody waits", () => {
    const states = learning(stage0);
    const fresh = introduced(states);
    expect(stage1.every(c => fresh.has(c.id))).toBe(true);
    expect(stage2.some(c => fresh.has(c.id))).toBe(false);
  });

  test("a station that was already started stays open for existing learners, with the ones before it", () => {
    const states = learning(stage2.slice(0, 1));
    expect(pathView(cards, states, settings, ENTRY).stations.map(st => st.locked)).toEqual([false, false, false]);
  });

  test("the rare branches come last, after every other station", () => {
    const rare = [card("Italian Game: Paris Defense")];
    const all = [...stage0, ...stage1, ...rare];
    const states = new Map([...sitting(stage0.slice(0, 2)), ...sitting(stage1.slice(0, 2))]);
    expect(pathView(all, states, settings, ENTRY).stations.map(st => [st.name === RARE, st.locked])).toEqual([[false, false], [false, false], [true, false]]);
    expect(pathView(all, sitting(stage0.slice(0, 2)), settings, ENTRY).stations.at(-1)).toMatchObject({ locked: true });
  });

  test("every opening counts for itself", () => {
    const other = Array.from({ length: 4 }, () => card(CLASSICAL, { entry: "slav-defense-black" }));
    const both = { ...settings, entries: [ENTRY, "slav-defense-black"] };
    const fresh = new Set(buildSession(TODAY, [...cards, ...other], new Map(), both).map(c => c.id));
    expect(other.every(c => fresh.has(c.id))).toBe(true);
    expect(stage1.some(c => fresh.has(c.id))).toBe(false);
  });
});
