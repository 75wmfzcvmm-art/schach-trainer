import { beforeEach, expect, test } from "vitest";
import old from "./fixtures/old-backup.json";
import { loadSettings } from "../src/core/settings";
import { getMeta, resetDb } from "../src/data/db";
import { setFetcher } from "../src/data/packs";
import { startup } from "../src/ui/startup";

const INDEX = { version: 2, entries: [{ slug: "italian-game-white", name: "Italian Game", color: "white", counts: {}, generated: "", hash: "h", moves: [] }] };

async function seedOld() {
  const put = (name: string, store: string, rows: [string, unknown][]) => new Promise<void>(ok => {
    const r = indexedDB.open(name, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(store);
    r.onsuccess = () => { const tx = r.result.transaction(store, "readwrite"); for (const [k, v] of rows) tx.objectStore(store).put(v, k); tx.oncomplete = () => { r.result.close(); ok(); }; };
  });
  await put("schach-cards", "cards", (old.cards as { id: string }[]).map(c => [c.id, c]));
  await put("schach-state", "state", old.state as [string, unknown][]);
  await put("schach-meta", "meta", old.meta as [string, unknown][]);
}

beforeEach(async () => {
  await resetDb();
  for (const n of ["schach-cards", "schach-state", "schach-meta"]) indexedDB.deleteDatabase(n);
});

test("startup migrates but does not wait for pack downloads", async () => {
  await seedOld();
  setFetcher(async u => (String(u).endsWith("index.json") ? new Response(JSON.stringify(INDEX)) : new Promise<Response>(() => {})));
  const t0 = Date.now();
  await startup();
  expect(Date.now() - t0).toBeLessThan(1000);
  expect(await getMeta("migratedFromV1")).toBe(true);
  expect((await loadSettings()).entries).toEqual(["italian-game-white"]);
});
