import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { DEFAULT_SETTINGS, type Settings } from "../src/core/settings";
import { journeyProgress, loadJourneyMemory, mergeJourneyMemory, PLACE_SHARES, rememberJourney, placeTargets } from "../src/core/journey";
import { MASTERED_STABILITY_DAYS } from "../src/core/config";
import { validatePack } from "../src/core/pack";
import type { CardState } from "../src/core/state";
import type { Card } from "../src/core/types";
import { resetDb } from "../src/data/db";

const JOURNEYS = resolve(process.cwd(), "src/journeys");
const packCards = (slug: string): Card[] =>
  validatePack(JSON.parse(readFileSync(resolve(process.cwd(), "public/packs", `${slug}.json`), "utf8"))).cards;
const settingsFor = (slug: string, cards: Card[]): Settings =>
  ({ ...DEFAULT_SETTINGS, entries: [slug], types: [...new Set(cards.map(c => c.type))] });
function state(stability: number): CardState {
  const d = new Date("2026-12-20");
  return { ...createEmptyCard(d), stability, due: d, last_review: d, lastResult: "correct", introduced: d };
}

describe("placeTargets", () => {
  test("uses the agreed shares, rounded up", () => {
    expect(placeTargets(44, 3)).toEqual([9, 25, 42]);
    expect(PLACE_SHARES[6]).toEqual([8, 20, 36, 54, 74, 95]);
  });
  test("a pack without base cards reaches no place", () => {
    expect(placeTargets(0, 3)).toEqual([1, 1, 1]);
    const p = journeyProgress([], new Map(), DEFAULT_SETTINGS, "x", 3);
    expect(p.reached).toBe(0);
    expect(p.places[0].status).toBe("next");
  });
  test("tiny packs keep every place within the cards that exist", () => {
    expect(placeTargets(3, 6)).toEqual([1, 2, 3, 3, 3, 3]);
    const t = placeTargets(4, 6);
    expect(t[0]).toBeGreaterThanOrEqual(1);
    expect(t.every((x, i) => i === 0 || x >= t[i - 1])).toBe(true);
  });
});

describe("journeyProgress on the real packs", () => {
  // Der Entwurf vom 2026-12-13 wurde mit derselben Regel berechnet: gleiche Zahlen beweisen, dass die App wie freigegeben rechnet.
  for (const file of readdirSync(JOURNEYS).filter(f => f.endsWith(".json"))) {
    const slug = file.slice(0, -5);
    test(slug, () => {
      const j = JSON.parse(readFileSync(resolve(JOURNEYS, file), "utf8")) as { places: unknown[]; draftTotal: number; draftAt: number[] };
      const cards = packCards(slug);
      const p = journeyProgress(cards, new Map(), settingsFor(slug, cards), slug, j.places.length);
      expect(p.total).toBe(j.draftTotal);
      expect(p.places.map(x => x.at)).toEqual(j.draftAt);
      expect(p.places.every(x => x.learn.length > 0)).toBe(true);
      expect(p.reached).toBe(0);
      expect(p.places[0].status).toBe("next");
    });
  }
});

describe("journeyProgress states", () => {
  const slug = "london-system-white";
  const cards = packCards(slug);
  const s = settingsFor(slug, cards);
  const order = () => journeyProgress(cards, new Map(), s, slug, 3).order;

  test("counts learned base cards and reaches places", () => {
    const states = new Map(order().slice(0, 20).map(id => [id, state(1)]));
    const p = journeyProgress(cards, states, s, slug, 3);
    expect(p.seen).toBe(20);
    expect(p.reached).toBe(1);
    expect(p.places.map(x => x.status)).toEqual(["learned", "next", "locked"]);
    expect(p.toNext).toBe(p.places[1].at - 20);
  });

  test("a place is mastered when all its cards are mastered", () => {
    const first = journeyProgress(cards, new Map(), s, slug, 3).places[0].at;
    const states = new Map(order().map((id, i) => [id, state(i < first ? MASTERED_STABILITY_DAYS : 1)]));
    expect(journeyProgress(cards, states, s, slug, 3).places[0].status).toBe("mastered");
  });

  test("reached stays reached when cards are forgotten", () => {
    const p = journeyProgress(cards, new Map(), s, slug, 3, 2);
    expect(p.reached).toBe(2);
    // Der dritte Ort gehört zur Stufe „Tiefe“ und ist ohne Lernstand noch zu.
    expect(p.places.map(x => x.status)).toEqual(["learned", "learned", "locked"]);
  });

  test("a place behind a locked station is locked until enough cards of the station before it sit", () => {
    const black = "italian-game-black";
    const bc = packCards(black);
    const p = journeyProgress(bc, new Map(), settingsFor(black, bc), black, 6);
    expect(p.places.at(-1)!.status).toBe("locked");
    expect(p.places.at(-1)!.needSolid).toBeGreaterThan(0);
  });
});

describe("memory", () => {
  beforeEach(async () => { await resetDb(); });
  test("only ever grows and merges by maximum", async () => {
    await rememberJourney("a", { reached: 2, shown: 1 });
    await rememberJourney("a", { reached: 1, shown: 2 });
    expect((await loadJourneyMemory()).a).toEqual({ reached: 2, shown: 2 });
    await mergeJourneyMemory({ a: { reached: 3, shown: 0 }, b: { reached: 1, shown: 1 }, bad: { reached: "x" } });
    expect(await loadJourneyMemory()).toEqual({ a: { reached: 3, shown: 2 }, b: { reached: 1, shown: 1 } });
  });
});
