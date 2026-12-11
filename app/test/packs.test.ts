import { beforeEach, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import example from "../../schema/fixtures/example-pack.json";
import { activateEntry, deactivateEntry, fetchIndex, refreshPacks, setFetcher } from "../src/data/packs";
import { getCards, getMeta, getState, putState, resetDb } from "../src/data/db";
import { loadSettings } from "../src/core/settings";
import type { Card, PackIndex } from "../src/core/types";

const SLUG = "italian-game-white";
let files: Record<string, unknown>;

function serve() {
  setFetcher(async (url: RequestInfo | URL) => {
    const u = String(url);
    const name = u.includes("/notes/") ? `notes/${u.split("/notes/")[1]}`
      : u.includes("/motifs/") ? `motifs/${u.split("/motifs/")[1]}` : u.split("/packs/")[1];
    if (!(name in files)) return new Response("nicht da", { status: 404 });
    return new Response(JSON.stringify(files[name]), { status: 200 });
  });
}

const index = (hash: string): PackIndex => ({ version: 2, entries: [
  { slug: SLUG, name: "Italian Game", color: "white", counts: { trap_punish: 1, line: 1 }, generated: "x", hash, moves: ["e2e4"] },
] });

beforeEach(async () => {
  await resetDb();
  files = { "index.json": index("h1"), [`${SLUG}.json`]: example };
  serve();
});

test("fetchIndex returns entries", async () => {
  expect((await fetchIndex()).entries[0].slug).toBe(SLUG);
});

test("activate stores cards and adds slug to settings", async () => {
  expect(await activateEntry(SLUG)).toEqual({ added: 2 });
  expect(await getCards(SLUG)).toHaveLength(2);
  expect((await loadSettings()).entries).toEqual([SLUG]);
  expect(await getMeta(`pack:${SLUG}`)).toBe("h1");
});

test("deactivate keeps cards and states", async () => {
  await activateEntry(SLUG);
  await deactivateEntry(SLUG);
  expect((await loadSettings()).entries).toEqual([]);
  expect(await getCards(SLUG)).toHaveLength(2);
});

test("refresh replaces changed pack keeps states, removed cards deleted but state kept", async () => {
  await activateEntry(SLUG);
  const [trap, line] = example.cards as Card[];
  await putState(line.id, { ...createEmptyCard(new Date()), lastResult: "correct", introduced: new Date() });
  files["index.json"] = index("h2");
  files[`${SLUG}.json`] = { ...example, cards: [{ ...trap, playable: [["d2d3"]] }] };
  expect(await refreshPacks()).toEqual([SLUG]);
  const cards = await getCards(SLUG);
  expect(cards.map(c => c.id)).toEqual([trap.id]);
  expect(cards[0].playable).toEqual([["d2d3"]]);
  expect(await getState(line.id)).toBeTruthy();
  expect(await refreshPacks()).toEqual([]);
});

test("invalid pack shows German error and stores nothing", async () => {
  files[`${SLUG}.json`] = { ...example, version: 1 };
  await expect(activateEntry(SLUG)).rejects.toThrow(/Version/);
  expect(await getCards()).toHaveLength(0);
  expect((await loadSettings()).entries).toEqual([]);
});

test("offline gives German error", async () => {
  setFetcher(async () => { throw new TypeError("Failed to fetch"); });
  await expect(activateEntry(SLUG)).rejects.toThrow(/Internet/);
});

test("non-JSON pack response gives a German error", async () => {
  setFetcher(async () => new Response("<html>Fehler</html>", { status: 200 }));
  await expect(fetchIndex()).rejects.toThrow("Das Kartenpaket ist beschädigt.");
});

import { setFetchTimeout } from "../src/data/packs";

test("a hanging server times out with a German message", async () => {
  setFetchTimeout(50);
  setFetcher((_u, init) => new Promise((_ok, fail) => init?.signal?.addEventListener("abort", () => fail(new DOMException("aborted", "AbortError")))));
  await expect(fetchIndex()).rejects.toThrow(/Keine Antwort/);
  setFetchTimeout(15000);
});

test("activating and refreshing an opening also keeps its explanations on the device", async () => {
  const notes = { version: 1, entry: SLUG, variations: [{ name: "Italian Game", moves: ["e2e4"] }], notes: {} };
  files = { "index.json": { ...index("h1"), entries: [{ ...index("h1").entries[0], notes: "n1" }] }, [`${SLUG}.json`]: example,
    [`notes/${SLUG}.json`]: notes };
  await activateEntry(SLUG);
  expect((await getMeta<{ hash: string }>(`notes:${SLUG}`))?.hash).toBe("n1");
  files["index.json"] = { ...index("h1"), entries: [{ ...index("h1").entries[0], notes: "n2" }] };
  await refreshPacks();
  expect((await getMeta<{ hash: string }>(`notes:${SLUG}`))?.hash).toBe("n2");
});

test("motifs are merged into the opening and unchanged hashes are not fetched again", async () => {
  const motif = { ...example, cards: [{ ...example.cards[0], type: "motif", source: "lichess-puzzle:P1" }] };
  files["motifs/index.json"] = { [SLUG]: { hash: "m1", count: 1 } };
  files[`motifs/${SLUG}.json`] = motif;
  const seen: string[] = [];
  setFetcher(async (url: RequestInfo | URL) => {
    seen.push(String(url));
    const u = String(url);
    const name = u.includes("/motifs/") ? `motifs/${u.split("/motifs/")[1]}` : u.split("/packs/")[1];
    return name in files ? new Response(JSON.stringify(files[name]), { status: 200 }) : new Response("nicht da", { status: 404 });
  });
  await activateEntry(SLUG);
  expect((await getCards(SLUG)).map(c => c.type)).toContain("motif");
  const requests = seen.filter(url => url.includes(`/motifs/${SLUG}.json`)).length;
  await refreshPacks();
  expect(seen.filter(url => url.includes(`/motifs/${SLUG}.json`)).length).toBe(requests);
});

test("fehlender Motivindex oder fehlende Motivdatei lässt die Aktivierung weiterlaufen", async () => {
  await expect(activateEntry(SLUG)).resolves.toEqual({ added: 2 });
  files["motifs/index.json"] = { [SLUG]: { hash: "missing", count: 2 } };
  await expect(activateEntry(SLUG)).resolves.toEqual({ added: 0 });
  expect(await getCards(SLUG)).toHaveLength(2);
});
