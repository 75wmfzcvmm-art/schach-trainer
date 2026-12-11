import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";
import { IDEAS } from "../src/core/ideas-data";

type PackIndex = { entries: Array<{ slug: string }> };
type Pack = { cards: Array<{ variation: string }> };

const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;
const packsDir = resolve(process.cwd(), "public/packs");
const index = readJson<PackIndex>(resolve(packsDir, "index.json"));

test("every pack has a short plan", () => {
  for (const { slug } of index.entries) {
    expect(IDEAS[slug]?.plan, slug).toBeTruthy();
    expect(IDEAS[slug].plan.length, slug).toBeLessThanOrEqual(260);
  }
});

test("variation ideas match pack variations and stay short", () => {
  for (const { slug } of index.entries) {
    const pack = readJson<Pack>(resolve(packsDir, `${slug}.json`));
    const counts = new Map<string, number>();
    for (const { variation } of pack.cards) counts.set(variation, (counts.get(variation) ?? 0) + 1);

    const ideas = IDEAS[slug].variations;
    for (const [name, text] of Object.entries(ideas)) {
      expect(counts.has(name), `${slug}: unknown variation ${name}`).toBe(true);
      expect(text.length, `${slug}: ${name}`).toBeLessThanOrEqual(220);
    }
    for (const [name, count] of counts) {
      if (count >= 3) expect(ideas[name], `${slug}: missing ${name}`).toBeTruthy();
    }
  }
});
