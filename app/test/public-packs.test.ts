import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";
import index from "../public/packs/index.json";
import { validatePack } from "../src/core/pack";

test("every published pack loads in the app and matches the index", () => {
  const published = index.entries.filter(e => e.hash);
  expect(published.length).toBeGreaterThan(0);
  for (const e of published) {
    const pack = validatePack(JSON.parse(readFileSync(resolve(process.cwd(), "public/packs", `${e.slug}.json`), "utf8")));
    const total = Object.values(e.counts).reduce((a: number, b) => a + (b as number), 0);
    expect(pack.cards.length, e.slug).toBe(total);
    expect(pack.cards.every(c => c.entry === e.slug), e.slug).toBe(true);
    expect(pack.cards.filter(c => !c.explain).map(c => c.id), `${e.slug}: Karten ohne Erklärung`).toEqual([]);
  }
});
