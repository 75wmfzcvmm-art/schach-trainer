import { describe, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { DEFAULT_SETTINGS, type Settings } from "../src/core/settings";
import { buildSession, grade, matchesSelection, REPEATS_AFTER_MISTAKE, SessionQueue, unseenCount } from "../src/core/scheduler";
import type { CardState } from "../src/core/state";
import type { Card } from "../src/core/types";

const NOW = new Date("2026-12-05T12:00:00");
const S: Settings = { ...DEFAULT_SETTINGS, entries: ["italian-game-white"], strength: 2400 };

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
  expect(matchesSelection(card({ type: "trap_avoid" }), S)).toBe(true);
  expect(matchesSelection(card({ type: "trap_avoid" }), { ...S, types: S.types.filter(t => t !== "trap_avoid") })).toBe(false);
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

test("new motifs stay within the strength band and are ordered near strength plus 50", () => {
  const outside = card({ type: "motif", rating: 1000 });
  const farther = card({ type: "motif", rating: 1300 });
  const closer = card({ type: "motif", rating: 1240 });
  const selected = buildSession(NOW, [outside, farther, closer], new Map(), { ...S, strength: 1200, newPerDay: 10 });
  expect(selected.map(c => c.id)).toEqual([closer.id, farther.id]);
});

test("station lock holds later stations while repetitions remain allowed", () => {
  const classical = Array.from({ length: 3 }, () => card({ variation: "Italian Game: Classical Variation" }));
  const knights = Array.from({ length: 4 }, () => card({ variation: "Italian Game: Two Knights Defense" }));
  const rare = card({ variation: "Italian Game: Paris Defense" });
  const low = { ...S, strength: 600, newPerDay: 20 };
  const newCards = buildSession(NOW, [...classical, ...knights, rare], new Map(), low);
  expect(newCards).not.toContain(rare);
  const repeated = buildSession(NOW, [rare], new Map([[rare.id, st(new Date("2026-12-01"))]]), low);
  expect(repeated).toEqual([rare]);
});

test("fallback releases a station when every new card is otherwise locked", () => {
  const cards = [card({ variation: "Italian Game: Paris Defense" })];
  expect(buildSession(NOW, cards, new Map(), { ...S, strength: 600 })).toEqual(cards);
});

test("chosen variations bypass strength station locks", () => {
  const rare = card({ variation: "Italian Game: Paris Defense" });
  expect(buildSession(NOW, [rare], new Map(), { ...S, strength: 600, variations: { [rare.entry]: [rare.variation] } })).toEqual([rare]);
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
  test("assisted correct is hard but stays marked correct", () => {
    const assisted = grade(undefined, "correct", 1000, S, NOW, true);
    const unassisted = grade(undefined, "correct", 1000, S, NOW);
    expect(assisted.lastResult).toBe("correct");
    expect(assisted.due.getTime()).toBeLessThan(unassisted.due.getTime());
  });
});

test("calm backlog still honors extra new cards without over-introducing", () => {
  const cards = Array.from({ length: 60 }, () => card());
  const states = new Map(cards.slice(0, 20).map(c => [c.id, st(new Date("2026-12-05T08:00:00"))]));
  const six = cards.slice(20, 26).map(c => [c.id, st(new Date("2026-12-08"), NOW)] as const);
  for (const [id, state] of six) states.set(id, state);
  expect(buildSession(NOW, cards, states, { ...S, newPerDay: 10 }, 10, "calm").filter(c => !states.has(c.id))).toHaveLength(10);
  const sixteen = cards.slice(20, 36).map(c => [c.id, st(new Date("2026-12-08"), NOW)] as const);
  for (const [id, state] of sixteen) states.set(id, state);
  expect(buildSession(NOW, cards, states, { ...S, newPerDay: 10 }, 20, "calm").filter(c => !states.has(c.id))).toHaveLength(10);
});

test("Zusatzbudget am vollen Tag rechnet Einführung seit erster Wahl", () => {
  const cards = Array.from({ length: 80 }, () => card());
  const states = new Map(cards.slice(0, 20).map(c => [c.id, st(new Date("2026-12-05T08:00:00"))]));
  for (const c of cards.slice(20, 25)) states.set(c.id, st(new Date("2026-12-08"), NOW));
  expect(buildSession(NOW, cards, states, { ...S, newPerDay: 10 }, 10, "calm", 0).filter(c => !states.has(c.id))).toHaveLength(5);
  expect(buildSession(NOW, cards, states, { ...S, newPerDay: 10 }, 10, "calm", 10).filter(c => !states.has(c.id))).toHaveLength(10);
});

test("medium pauses new cards from 40 reviews on, also after working through them", () => {
  const cards = Array.from({ length: 80 }, () => card());
  const due = (n: number) => new Map(cards.slice(0, n).map(c => [c.id, st(new Date("2026-12-05T08:00:00"))]));
  const fresh = (states: Map<string, CardState>, extra = 0) =>
    buildSession(NOW, cards, states, { ...S, newPerDay: 10 }, extra).filter(c => !states.has(c.id)).length;
  expect(fresh(due(39))).toBe(10);
  expect(fresh(due(40))).toBe(0);
  expect(buildSession(NOW, cards, due(40), { ...S, newPerDay: 10 })).toHaveLength(40);   // Wiederholungen fehlen nie
  expect(fresh(due(40), 10)).toBe(10);                                                   // „Noch 10 neue“ gilt trotzdem
  const worked = new Map([...due(40)].map(([id, s]) => [id, { ...s, due: new Date("2027-01-05"), last_review: NOW }]));
  expect(fresh(worked)).toBe(0);
});

describe("SessionQueue – sitzt sie gleich, ist sie fertig; nach einem Fehler 2× in Folge", () => {
  const all = () => true;
  test("a card solved without mistake on the first try leaves the session", () => {
    const [a, b] = [card(), card()];
    const q = new SessionQueue([a, b]);
    const order: string[] = [];
    for (let c = q.next(all); c && order.length < 20; c = q.next(all)) { order.push(c === a ? "a" : "b"); q.record(c, true); }
    expect(order).toEqual(["a", "b"]);
  });
  test("after a mistake the card must be right twice in a row", () => {
    const a = card();
    const q = new SessionQueue([a]);
    const results = [false, true, false, true, true];
    let n = 0;
    for (let c = q.next(all); c && n < 20; c = q.next(all)) q.record(c, results[n++] ?? true);
    expect(n).toBe(5);
  });
  test("needed tells how many clean answers in a row a card needs", () => {
    const a = card();
    const q = new SessionQueue([a]);
    expect(q.needed(a.id)).toBe(1);
    q.record(q.next(all)!, false);
    expect(q.needed(a.id)).toBe(REPEATS_AFTER_MISTAKE);
  });
  test("progress counts every attempt still needed", () => {
    const [a, b] = [card(), card()];
    const q = new SessionQueue([a, b]);
    expect(q.progress).toEqual({ done: 0, total: 2 });
    const c = q.next(all)!; q.record(c, true);
    expect(q.progress).toEqual({ done: 1, total: 2 });
    const d = q.next(all)!; q.record(d, false);       // Fehler: jetzt 2 in Folge nötig → Gesamt wächst um 2
    expect(q.progress).toEqual({ done: 2, total: 4 });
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
    expect(q.progress.total).toBe(1);
  });
  test("closing is counted from the start, runs last, and may be deleted", () => {
    const [a, b, close] = [card(), card(), card()]; const q = new SessionQueue([a, b], { closing: close });
    expect(q.progress.total).toBe(3); expect(q.next(() => true)).toBe(a); q.record(a, true); expect(q.next(() => true)).toBe(b); q.record(b, true);
    expect(q.next(id => id !== close.id)).toBeUndefined();
  });
  test("encore repeats first clean first-pass card, never last, and cannot repeat after wrong", () => {
    const [a, b] = [card(), card()]; const q = new SessionQueue([a, b], { encore: true });
    q.record(q.next(() => true)!, true); q.record(q.next(() => true)!, true);
    const encore = q.next(() => true)!; expect(encore).toBe(a); expect(q.isEncore).toBe(true); q.record(encore, false); expect(q.next(() => true)).toBeUndefined(); expect(q.progress.done).toBeLessThanOrEqual(q.progress.total);
  });
  test("the closing card comes after all repeats and the bar is full only at the very end", () => {
    const [a, b, close] = [card(), card(), card()];
    const q = new SessionQueue([a, b], { closing: close });
    const played: string[] = [];
    for (let c = q.next(() => true); c; c = q.next(() => true)) {
      expect(q.progress.done).toBeLessThan(q.progress.total);
      q.record(c, !(c === a && !played.includes(a.id)));
      played.push(c.id);
    }
    expect(played).toEqual([a.id, b.id, a.id, a.id, close.id]);
    expect(q.progress.done).toBe(q.progress.total);
  });
  test("the encore counts in the bar while it is being played", () => {
    const [a, b] = [card(), card()];
    const q = new SessionQueue([a, b], { encore: true });
    expect(q.progress.total).toBe(3);
    q.record(q.next(() => true)!, true);
    q.record(q.next(() => true)!, true);
    q.next(() => true);
    expect(q.progress).toEqual({ done: 2, total: 3 });
  });
  test("comfort card is chosen ahead of a missed card and original array is untouched", () => {
    const [a, b, c] = [card(), card(), card()]; const input = [a, b, c]; const q = new SessionQueue(input, { comfort: rest => rest[0] });
    q.record(q.next(() => true)!, false); expect(q.next(() => true)).toBe(b); expect(q.isComfort).toBe(true); expect(input).toEqual([a, b, c]);
  });
});

describe("path order", () => {
  const BIG = "Italian Game: Two Knights Defense", SMALL = "Italian Game: Classical Variation";
  test("new cards come from the first station before the next", () => {
    const small = Array.from({ length: 3 }, () => card({ variation: SMALL }));
    const big = Array.from({ length: 4 }, () => card({ variation: BIG }));
    const session = buildSession(NOW, [...small, ...big], new Map(), { ...S, newPerDay: 5 });
    // Die zweite Station öffnet erst, wenn ein Viertel der ersten sitzt – auch wenn heute noch Platz wäre.
    expect(session.map(c => c.variation)).toEqual([BIG, BIG, BIG, BIG]);
  });

  test("once the first station is seen, its similar positions do not block the next station", () => {
    const big = Array.from({ length: 3 }, () => card({ variation: BIG }));
    const small = Array.from({ length: 3 }, () => card({ variation: SMALL }));
    const states = new Map(big.map(c => [c.id, st(new Date("2026-12-09"))]));
    const similar = card({ variation: BIG, baseId: big[0].id });
    const session = buildSession(NOW, [...big, similar, ...small], states, { ...S, newPerDay: 1 });
    expect(session.map(c => c.id)).toEqual([small[0].id]);
  });

  test("two openings stay interleaved", () => {
    const a = Array.from({ length: 3 }, () => card({ variation: BIG }));
    const b = Array.from({ length: 3 }, () => card({ entry: "slav-defense-black", variation: "Slav Defense" }));
    const s = { ...S, entries: ["italian-game-white", "slav-defense-black"], newPerDay: 2 };
    expect(buildSession(NOW, [...a, ...b], new Map(), s).map(c => c.entry)).toEqual(["italian-game-white", "slav-defense-black"]);
  });
});

test("neue Karten: innerhalb einer Station kommen die kürzesten zuerst (Vorspiel + Aufbauzug + Lösung)", () => {
  const plies = (k: number) => Array.from({ length: k }, () => "e2e4");
  const long = card({ history: plies(11), setupMove: "e2e4", solution: plies(5) });
  const line = card({ type: "line", solution: plies(15) });
  const short = card({ history: plies(5), setupMove: "e2e4", solution: plies(3) });
  const sameLength = card({ history: plies(3), solution: plies(12) });
  const picked = buildSession(NOW, [long, line, sameLength, short], new Map(), S);
  // Bei gleicher Gesamtlänge weniger Vorspiel zuerst (Linie ab Zug 1 vor Falle)
  expect(picked.map(c => c.id)).toEqual([short.id, line.id, sameLength.id, long.id]);
});
