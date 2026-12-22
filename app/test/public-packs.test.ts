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
}, 30000);

test("every published explanation file matches its check value and covers every move of every variation", async () => {
  const { createHash } = await import("node:crypto");
  const { Chess } = await import("chess.js");
  const { applyUci } = await import("../src/core/ids");
  const { noteKey } = await import("../src/data/notes");
  const withNotes = index.entries.filter(e => (e as { notes?: string }).notes);
  expect(withNotes.length).toBeGreaterThan(0);
  for (const e of withNotes) {
    const raw = readFileSync(resolve(process.cwd(), "public/notes", `${e.slug}.json`));
    expect(createHash("sha256").update(raw).digest("hex"), e.slug).toBe((e as { notes?: string }).notes);
    const notes = JSON.parse(raw.toString("utf8"));
    expect(notes.version).toBe(1);
    for (const v of notes.variations) {
      const g = new Chess();
      for (const m of v.moves) {
        expect(notes.notes[noteKey(g.fen(), m)], `${e.slug} ${v.name} ${m}`).toBeTruthy();
        applyUci(g, m);
      }
    }
  }
}, 30000);

test("ausgebaute Eröffnungen: jede Karte hat einen Merksatz, der kurze Teil nennt den Lösungszug, und es gibt Mittelspiel-Pläne", async () => {
  const { Chess } = await import("chess.js");
  const { movesInText } = await import("../src/core/explainMoves");
  const { parseVariants } = await import("../src/ui/variants");
  const done: string[] = [];
  for (const e of index.entries) {
    const pack = validatePack(JSON.parse(readFileSync(resolve(process.cwd(), "public/packs", `${e.slug}.json`), "utf8")));
    if (!pack.cards.some(c => c.tip)) continue;
    done.push(e.slug);
    expect(pack.cards.filter(c => !c.tip).map(c => `${e.slug}: ${c.id}`)).toEqual([]);
    const wrong = pack.cards.filter(c => c.type !== "line").filter(c => {
      const g = new Chess(c.fen);
      if (c.setupMove) g.move({ from: c.setupMove.slice(0, 2), to: c.setupMove.slice(2, 4) });
      return movesInText(g.fen(), c.explainParts!.why)[0] !== c.solution[0];
    });
    expect(wrong.map(c => `${e.slug} ${c.id}: ${c.explainParts!.why}`)).toEqual([]);
    const v = parseVariants(JSON.parse(readFileSync(resolve(process.cwd(), "public/notes", `${e.slug}.variants.json`), "utf8")));
    expect(v?.mittelspiel.length ?? 0, e.slug).toBeGreaterThanOrEqual(2);
  }
  expect(done).toContain("italian-game-white");
});
