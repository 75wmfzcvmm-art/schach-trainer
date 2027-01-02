import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { Chess } from "chess.js";
import { expect, test } from "vitest";
import guide from "../src/data/guide.json";
import index from "../public/packs/index.json";

type Guide = Record<string, { intro: string; moves: { uci: string; san: string; goal: string; say: string }[] }>;
const G = guide as Guide;

test("every opening in the catalog has an explanation of its basic moves", () => {
  for (const e of index.entries) {
    const g = G[e.slug];
    expect(g, e.slug).toBeTruthy();
    expect(g.intro.length, e.slug).toBeGreaterThan(30);
    expect(g.moves.map(m => m.uci), e.slug).toEqual(e.moves);   // genau die Grundzüge des Katalogs
    const c = new Chess();
    for (const m of g.moves) {
      expect(() => c.move({ from: m.uci.slice(0, 2), to: m.uci.slice(2, 4) }), `${e.slug} ${m.uci}`).not.toThrow();
      expect(m.goal.length, `${e.slug} ${m.san}`).toBeGreaterThan(15);
      expect(m.say).toContain(m.goal);
    }
  }
});

/** Neue Eröffnungen ohne Aufnahme (scripts/record_voice.py steht noch aus); danach hier streichen. Ohne Datei bleibt Gambi still. */
const NOT_RECORDED = new Set([
  "ruy-lopez-white", "ruy-lopez-black", "petrovs-defense-black", "kings-gambit-white",
  "catalan-opening-white", "nimzo-indian-defense-black", "grunfeld-defense-black", "dutch-defense-black",
  "pirc-defense-black", "alekhine-defense-black", "english-opening-white", "vienna-gambit-white",
  "philidor-defense-black", "kings-indian-attack-white",
]);

test("Gambi can read every explanation aloud", () => {
  for (const [slug, g] of Object.entries(G)) {
    if (NOT_RECORDED.has(slug)) continue;
    for (let i = 0; i <= g.moves.length; i++) {
      expect(existsSync(resolve(process.cwd(), "public/voice", `guide-${slug}-${i}.mp3`)), `${slug}-${i}`).toBe(true);
    }
  }
});

test("every opening names two or three strengths and weaknesses", () => {
  for (const [slug, g] of Object.entries(guide as Record<string, { pros?: string[]; cons?: string[] }>)) {
    for (const list of [g.pros, g.cons]) {
      expect(list?.length, slug).toBeGreaterThanOrEqual(2);
      expect(list!.length, slug).toBeLessThanOrEqual(3);
      for (const p of list!) expect(p.length, `${slug}: ${p}`).toBeLessThanOrEqual(110);
    }
  }
});
