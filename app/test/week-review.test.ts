import { expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { weekReview } from "../src/core/weekReview";
import type { Card } from "../src/core/types";
import type { CardState } from "../src/core/state";
import type { Blitze } from "../src/core/blitze";
import type { Progress } from "../src/core/progress";

const now = new Date("2026-12-19T12:00:00"); // Samstag

const state = (overrides: Partial<CardState> = {}): CardState =>
  ({ ...createEmptyCard(now), lastResult: "correct" as const, introduced: now, ...overrides } as CardState);

const card = (overrides: Partial<Card> = {}): Card =>
  ({ id: "x", entry: "e", openingName: "Öffnung", type: "motif" as const, fen: "start", side: "white", history: [], solution: [], playable: [], baseId: null, works: true, source: "s", ...overrides } as Card);

test("counts training days from progress.days", () => {
  const progress: Progress = { days: ["2026-12-15", "2026-12-17", "2026-12-19"] };
  const r = weekReview(now, new Map(), [], progress);
  expect(r.trainingTage).toBe(3);
  expect(r.tage.map(t => t.label)).toEqual(["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"]);
  expect(r.tage.find(t => t.key === "2026-12-15")?.trainiert).toBe(true);
  expect(r.tage.find(t => t.key === "2026-12-16")?.trainiert).toBe(false);
});

test("counts solved cards via last_review in the week", () => {
  const states = new Map([
    ["a", state({ last_review: new Date("2026-12-15T10:00:00") })],
    ["b", state({ last_review: new Date("2026-12-16T10:00:00") })],
    ["c", state({ last_review: new Date("2026-12-12T10:00:00") })], // Vorwoche
    ["d", state({})], // keine last_review
  ]);
  const cards = [card({ id: "a" }), card({ id: "b" }), card({ id: "c" }), card({ id: "d" })];
  const r = weekReview(now, states, cards, { days: [] });
  expect(r.geloest).toBe(2);
});

test("counts newly mastered cards (stability >= 21 and reviewed this week)", () => {
  const states = new Map([
    ["a", state({ stability: 30, last_review: new Date("2026-12-15T10:00:00") })], // gemeistert, in der Woche
    ["b", state({ stability: 10, last_review: new Date("2026-12-15T10:00:00") })], // nicht gemeistert
    ["c", state({ stability: 30, last_review: new Date("2026-12-12T10:00:00") })], // gemeistert, aber Vorwoche
  ]);
  const r = weekReview(now, states, [], { days: [] });
  expect(r.neuGemeistert).toBe(1);
});

test("sums blitze field g for this week and previous week", () => {
  const blitze: Blitze = {
    guthaben: 0, gesamt: 0,
    tage: {
      "2026-12-15": { g: 100, b: 100, k: 1 },
      "2026-12-16": { g: 50, b: 50, k: 1 },
      "2026-12-08": { g: 200, b: 200, k: 1 }, // Vorwoche
      "2026-12-09": { g: 50, b: 50, k: 1 },   // Vorwoche
    },
    stand: { ziel: 2, rest: 0, heute: 2 },
  };
  const r = weekReview(now, new Map(), [], { days: [] }, blitze);
  expect(r.blitze).toBe(150);
  expect(r.blitzeVorwoche).toBe(250);
});

test("works without blitze argument", () => {
  const r = weekReview(now, new Map(), [], { days: [] });
  expect(r.blitze).toBe(0);
  expect(r.blitzeVorwoche).toBe(0);
});

test("strongest opening by number of mastered cards", () => {
  const states = new Map([
    ["a", state({ stability: 30 })],
    ["b", state({ stability: 30 })],
    ["c", state({ stability: 30 })],
    ["d", state({ stability: 10 })],
  ]);
  const cards = [
    card({ id: "a", openingName: "Italienische Partie", entry: "e1" }),
    card({ id: "b", openingName: "Italienische Partie", entry: "e1" }),
    card({ id: "c", openingName: "Sizilianisch", entry: "e2" }),
    card({ id: "d", openingName: "Sizilianisch", entry: "e2" }),
  ];
  const r = weekReview(now, states, cards, { days: [] });
  expect(r.staerksteEroeffnung).toBe("Italienische Partie");
});

test("no strongest opening without mastered cards", () => {
  const r = weekReview(now, new Map(), [], { days: [] });
  expect(r.staerksteEroeffnung).toBeNull();
});

test("compares training days with previous week", () => {
  const progress: Progress = { days: ["2026-12-15", "2026-12-17", "2026-12-19", "2026-12-08", "2026-12-09"] };
  const r = weekReview(now, new Map(), [], progress);
  expect(r.trainingTage).toBe(3);
  expect(r.trainingTageVorwoche).toBe(2);
});
