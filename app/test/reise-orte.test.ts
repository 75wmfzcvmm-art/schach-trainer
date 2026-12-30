import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { journeyProgress } from "../src/core/journey";
import { DEFAULT_SETTINGS } from "../src/core/settings";
import type { Card } from "../src/core/types";
import { chipNames } from "../src/ui/components/PlaceVariants";
import { parseVariants, placeVariants } from "../src/ui/variants";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const way = (c: Card) => [...c.history, ...(c.setupMove ? [c.setupMove] : []), ...c.solution].join(" ");

test.each(readdirSync("src/journeys").map(f => f.slice(0, -5)))("%s: jeder Ort zeigt Linien, die man genau dort lernt", slug => {
  const cards = read(`public/packs/${slug}.json`).cards as Card[];
  const journey = read(`src/journeys/${slug}.json`);
  const entry = cards[0].entry;
  const p = journeyProgress(cards, new Map(), { ...DEFAULT_SETTINGS, entries: [entry] }, entry, journey.places.length);
  const at = placeVariants(parseVariants(read(`public/notes/${slug}.variants.json`))!, cards, p.order, p.places);
  const shown = at.map((items, i) => {
    const ids = new Set(p.order.slice(i ? p.places[i - 1].at : 0, p.places[i].at));
    const learned = cards.filter(c => ids.has(c.id)).map(way);
    expect(items.length, `Ort ${i + 1}`).toBeGreaterThan(0);
    for (const x of items) {
      expect(learned).toContain(x.line.join(" "));
      expect(x.text.trim()).not.toBe("");
    }
    expect(new Set(chipNames(items)).size).toBe(items.length);
    return items.map(x => x.line.join(" ")).sort().join("|");
  });
  expect(new Set(shown).size).toBe(shown.length);
});
