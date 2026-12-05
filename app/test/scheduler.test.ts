import { describe, expect, it } from "vitest";
import type { Card } from "../src/types";
import type { CardState } from "../src/db";
import { buildSession, grade } from "../src/scheduler";
import { DEFAULT_SETTINGS, type Settings } from "../src/settings";
import { updateRating } from "../src/rating";

const NOW = new Date("2026-12-03T08:00:00");
const mk = (id: string, extra: Partial<Card> = {}): Card => ({
  id, type: "trap_punish", openingEco: "C40", openingName: "Op", fen: "8/8/8/8/8/8/8/8 w - - 0 1", side: "white",
  setupMove: null, solution: ["a1a2"], playable: [], coreSquares: [], baseId: null, works: true,
  difficulty: 1500, source: "t", ...extra,
});
const S = (o: Partial<Settings> = {}): Settings => ({ ...DEFAULT_SETTINGS, openings: [], ...o });
const seen = (daysAgoDue: number): CardState => ({
  ...grade(undefined, "correct", 1000, S(), new Date(NOW.getTime() - 10 * 864e5)),
  due: new Date(NOW.getTime() - daysAgoDue * 864e5),
});

describe("buildSession", () => {
  it("due before new, sorted by due", () => {
    const cards = [mk("new1"), mk("d1"), mk("d2")];
    const states = new Map([["d1", seen(1)], ["d2", seen(3)]]);
    expect(buildSession(NOW, cards, states, S()).map(c => c.id)).toEqual(["d2", "d1", "new1"]);
  });

  it("respects newPerDay including cards introduced earlier today", () => {
    const cards = Array.from({ length: 30 }, (_, i) => mk("n" + i));
    expect(buildSession(NOW, cards, new Map(), S()).length).toBe(10);
    const today = grade(undefined, "correct", 1000, S(), new Date("2026-12-03T07:00:00"));
    const states = new Map([["n0", today], ["n1", today]]);
    expect(buildSession(NOW, cards, states, S()).filter(c => !states.has(c.id)).length).toBe(8);
  });

  it("filters by opening and type", () => {
    const cards = [mk("a"), mk("b", { openingName: "Other" }), mk("c", { type: "key_move" })];
    expect(buildSession(NOW, cards, new Map(), S({ openings: ["Op"], types: ["trap_punish"] })).map(c => c.id)).toEqual(["a"]);
  });

  it("variants only after base is known, one per base per day", () => {
    const cards = [mk("base"), mk("v1", { baseId: "base" }), mk("v2", { baseId: "base" })];
    expect(buildSession(NOW, cards, new Map(), S()).map(c => c.id)).toEqual(["base"]);
    const states = new Map([["base", seen(-5)]]);   // bekannt, nicht fällig
    const ids = buildSession(NOW, cards, states, S()).map(c => c.id);
    expect(ids.length).toBe(1);
    expect(["v1", "v2"]).toContain(ids[0]);
  });

  it("fail ratio about 15 percent over 200 new cards", () => {
    const cards: Card[] = [];
    const states = new Map<string, CardState>();
    for (let i = 0; i < 400; i++) {
      cards.push(mk("b" + i));
      states.set("b" + i, seen(-30));
      cards.push(mk("w" + i, { baseId: "b" + i, works: i % 4 !== 0 }));
    }
    const s = buildSession(NOW, cards, states, S({ newPerDay: 200 }));
    expect(s.length).toBe(200);
    const fails = s.filter(c => !c.works).length;
    expect(Math.abs(fails - 30)).toBeLessThanOrEqual(1);
  });

  it("motif cards outside rating range are skipped", () => {
    const cards = [mk("m1", { type: "motif", difficulty: 2400 }), mk("m2", { type: "motif", difficulty: 1500 })];
    expect(buildSession(NOW, cards, new Map(), S({ ratingRange: [1200, 1800] })).map(c => c.id)).toEqual(["m2"]);
  });
});

describe("grade", () => {
  it("wrong card comes back in the same session", () => {
    const st = grade(undefined, "wrong", 5000, S(), NOW);
    expect(st.lastResult).toBe("wrong");
    expect(st.due.getTime() - NOW.getTime()).toBeLessThan(15 * 60 * 1000);
    expect(buildSession(new Date(NOW.getTime() + 15 * 60 * 1000), [mk("x")], new Map([["x", st]]), S()).map(c => c.id)).toEqual(["x"]);
  });

  it("time mode downgrades slow correct", () => {
    const fast = grade(undefined, "correct", 5000, S({ timeMode: true, timeLimitSec: 20 }), NOW);
    const slow = grade(undefined, "correct", 30000, S({ timeMode: true, timeLimitSec: 20 }), NOW);
    expect(slow.due.getTime()).toBeLessThan(fast.due.getTime());
    const noTime = grade(undefined, "correct", 30000, S(), NOW);
    expect(noTime.due.getTime()).toBe(fast.due.getTime());
  });
});

describe("rating", () => {
  it("moves up on success and down on failure", () => {
    expect(updateRating(1200, 1200, "correct")).toBe(1212);
    expect(updateRating(1200, 1200, "wrong")).toBe(1188);
    expect(updateRating(1200, 1200, "playable")).toBe(1200);
  });
});

describe("opening matching", () => {
  it("selected variation includes sub-variations and the family's motif cards", () => {
    const cards = [
      mk("sub", { openingName: "Italian Game: Two Knights Defense" }),
      mk("motif", { type: "motif", openingName: "Italian Game" }),
      mk("other", { openingName: "Italian Gambit" }),
      mk("ruy", { type: "motif", openingName: "Ruy Lopez" }),
    ];
    const ids = buildSession(NOW, cards, new Map(), S({ openings: ["Italian Game"], newPerDay: 10 })).map(c => c.id);
    expect(ids.sort()).toEqual(["motif", "sub"]);
    const ids2 = buildSession(NOW, cards, new Map(), S({ openings: ["Italian Game: Two Knights Defense"] })).map(c => c.id);
    expect(ids2.sort()).toEqual(["motif", "sub"]);
  });
});

describe("motif family matching with special characters", () => {
  it("matches Lichess tag names", () => {
    const cards = [mk("g", { type: "motif", openingName: "Grunfeld Defense" }), mk("k", { type: "motif", openingName: "Kings Gambit Accepted" })];
    expect(buildSession(NOW, cards, new Map(), S({ openings: ["Grünfeld Defense: Exchange Variation", "King's Gambit Accepted"] })).map(c => c.id).sort()).toEqual(["g", "k"]);
  });
});

describe("my_mistake cards", () => {
  it("appear regardless of the chosen openings", () => {
    const cards = [mk("m", { type: "my_mistake", openingName: "Eigene Partien" }), mk("o", { openingName: "Other" })];
    expect(buildSession(NOW, cards, new Map(), S({ openings: ["Italian Game"] })).map(c => c.id)).toEqual(["m"]);
  });
  it("are on by default", () => {
    expect(DEFAULT_SETTINGS.types).toContain("my_mistake");
    expect(DEFAULT_SETTINGS.gameCount).toBe(30);
    expect(DEFAULT_SETTINGS.excludeBullet).toBe(false);
    expect(DEFAULT_SETTINGS.chesscomUser).toBe("");
  });
});

