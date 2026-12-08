import { describe, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { DEFAULT_SETTINGS, type Settings } from "../src/core/settings";
import { buildSession, grade, matchesSelection, SessionQueue, unseenCount } from "../src/core/scheduler";
import type { CardState } from "../src/core/state";
import type { Card } from "../src/core/types";

const NOW = new Date("2026-12-05T12:00:00");
const S: Settings = { ...DEFAULT_SETTINGS, entries: ["italian-game-white"] };

let n = 0;
function card(p: Partial<Card> = {}): Card {
  const id = (++n).toString(16).padStart(12, "0");
  return { id, type: "trap_punish", entry: "italian-game-white", openingName: "Italian Game", variation: "Italian Game",
    fen: "", side: "white", history: [], setupMove: null, solution: ["e2e4"], playable: [], baseId: null, works: true, source: "", ...p };
}
function st(due: Date, introduced = new Date("2026-12-01T10:00:00"), last?: Date): CardState {
  return { ...createEmptyCard(due), due, last_review: last ?? introduced, lastResult: "correct", introduced };
}

test("selection: entry, variation, type, my_mistake always", () => {
  expect(matchesSelection(card(), S)).toBe(true);
  expect(matchesSelection(card({ entry: "slav-defense-black" }), S)).toBe(false);
  expect(matchesSelection(card({ type: "trap_avoid" }), S)).toBe(false);
  expect(matchesSelection(card({ type: "my_mistake", entry: "" }), S)).toBe(true);
  const v = { ...S, variations: { "italian-game-white": ["Italian Game: Two Knights Defense"] } };
  expect(matchesSelection(card({ variation: "Italian Game: Two Knights Defense, Fried Liver Attack" }), v)).toBe(true);
  expect(matchesSelection(card({ variation: "Italian Game: Giuoco Piano" }), v)).toBe(false);
});

test("due before new", () => {
  const due = card(), fresh = card(), later = card();
  const states = new Map([[due.id, st(new Date("2026-12-05T08:00:00"))], [later.id, st(new Date("2026-12-09T08:00:00"))]]);
  expect(buildSession(NOW, [fresh, due, later], states, S).map(c => c.id)).toEqual([due.id, fresh.id]);
});

test("new budget respects introduced today", () => {
  const cards = Array.from({ length: 12 }, () => card());
  const states = new Map(cards.slice(0, 4).map(c => [c.id, st(new Date("2026-12-08"), new Date("2026-12-05T09:00:00"))]));
  expect(buildSession(NOW, cards, states, S)).toHaveLength(6);
});

test("new cards are shared between the active openings", () => {
  const italian = Array.from({ length: 10 }, () => card());
  const alapin = Array.from({ length: 10 }, () => card({ entry: "sicilian-defense-alapin-variation-white" }));
  const s = { ...S, newPerDay: 4, entries: ["italian-game-white", "sicilian-defense-alapin-variation-white"] };
  const picked = buildSession(NOW, [...italian, ...alapin], new Map(), s);
  expect(picked.filter(c => c.entry === "italian-game-white")).toHaveLength(2);
  expect(picked.filter(c => c.entry === "sicilian-defense-alapin-variation-white")).toHaveLength(2);
});

test("extra new cards go beyond the daily limit", () => {
  const cards = Array.from({ length: 20 }, () => card());
  const states = new Map(cards.slice(0, 10).map(c => [c.id, st(new Date("2026-12-08"), new Date("2026-12-05T09:00:00"))]));
  expect(buildSession(NOW, cards, states, S)).toHaveLength(0);
  expect(buildSession(NOW, cards, states, S, 5)).toHaveLength(5);
  expect(unseenCount(cards, states, S)).toBe(10);
  expect(unseenCount(cards, states, { ...S, entries: [] })).toBe(0);
});

test("duplicate ids from two entries count once", () => {
  const c = card();
  expect(buildSession(NOW, [c, { ...c, entry: "scotch-game-white" }], new Map(), { ...S, entries: [...S.entries, "scotch-game-white"] })).toHaveLength(1);
});

test("similar only after base and one per base per day", () => {
  const base = card();
  const v1 = card({ baseId: base.id }), v2 = card({ baseId: base.id });
  expect(buildSession(NOW, [base, v1, v2], new Map(), S).map(c => c.id)).toEqual([base.id]);
  const states = new Map([[base.id, st(new Date("2026-12-09"))]]);
  expect(buildSession(NOW, [base, v1, v2], states, S).map(c => c.id)).toEqual([v1.id]);
});

test("fail ratio about 15 percent over 100 cards", () => {
  const bases = Array.from({ length: 100 }, () => card());
  const variants = bases.flatMap(b => [card({ baseId: b.id, works: true }), card({ baseId: b.id, works: false })]);
  const states = new Map(bases.map(b => [b.id, st(new Date("2026-12-09"))]));
  const picked = buildSession(NOW, [...bases, ...variants], states, { ...S, newPerDay: 100 });
  const fails = picked.filter(c => !c.works).length;
  expect(picked).toHaveLength(100);
  expect(fails).toBeGreaterThanOrEqual(13);
  expect(fails).toBeLessThanOrEqual(17);
});

describe("grade", () => {
  test("wrong is Again and due soon, correct later", () => {
    const wrong = grade(undefined, "wrong", 1000, S, NOW);
    const right = grade(undefined, "correct", 1000, S, NOW);
    expect(wrong.lastResult).toBe("wrong");
    expect(right.due.getTime()).toBeGreaterThan(wrong.due.getTime());
    expect(right.introduced).toEqual(NOW);
  });
  test("time mode slow correct is hard", () => {
    const fast = grade(undefined, "correct", 1000, { ...S, timeMode: true }, NOW);
    const slow = grade(undefined, "correct", 30000, { ...S, timeMode: true }, NOW);
    const hard = grade(undefined, "playable", 1000, S, NOW);
    expect(slow.due.getTime()).toBe(hard.due.getTime());
    expect(fast.due.getTime()).toBeGreaterThan(slow.due.getTime());
  });
});

describe("SessionQueue – wie Karteikarten: 3× in Folge richtig", () => {
  const all = () => true;
  test("a card comes back after one round until it was right three times in a row", () => {
    const [a, b] = [card(), card()];
    const q = new SessionQueue([a, b]);
    const order: string[] = [];
    for (let c = q.next(all); c; c = q.next(all)) { order.push(c === a ? "a" : "b"); q.record(c, true); }
    expect(order).toEqual(["a", "b", "a", "b", "a", "b"]);
  });
  test("a mistake starts the count again", () => {
    const a = card();
    const q = new SessionQueue([a]);
    const results = [true, true, false, true, true, true];
    let n = 0;
    for (let c = q.next(all); c; c = q.next(all)) q.record(c, results[n++]);
    expect(n).toBe(6);
  });
  test("progress counts every attempt still needed", () => {
    const [a, b] = [card(), card()];
    const q = new SessionQueue([a, b]);
    expect(q.progress).toEqual({ done: 0, total: 6 });
    const c = q.next(all)!; q.record(c, true);
    expect(q.progress).toEqual({ done: 1, total: 6 });
    const d = q.next(all)!; q.record(d, false);       // Fehler: wieder 3 nötig → Gesamt wächst um 1
    expect(q.progress).toEqual({ done: 2, total: 7 });
  });
});

describe("SessionQueue", () => {
  test("wrong cards repeat at end", () => {
    const [a, b] = [card(), card()];
    const q = new SessionQueue([a, b]);
    expect(q.next(() => true)?.id).toBe(a.id);
    q.record(a, false);
    expect(q.next(() => true)?.id).toBe(b.id);
    q.record(b, true);
    expect(q.next(() => true)?.id).toBe(a.id);
  });
  test("session skips card removed by pack update", () => {
    const [a, b] = [card(), card()];
    const q = new SessionQueue([a, b]);
    expect(q.next(id => id !== a.id)?.id).toBe(b.id);
    expect(q.progress.total).toBe(3);
  });
});
