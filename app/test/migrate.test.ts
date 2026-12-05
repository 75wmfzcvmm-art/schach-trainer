import { beforeEach, expect, test } from "vitest";
import { openDB } from "idb";
import old from "./fixtures/old-backup.json";
import { cardId, mistakeId, taskEpd } from "../src/core/ids";
import { migrateOld, parseOldBackup, readOldIdb, runMigrationOnce } from "../src/core/migrate";
import { importBackup } from "../src/core/backup";
import { loadSettings } from "../src/core/settings";
import { getCards, getMeta, getState, resetDb } from "../src/data/db";
import type { PackIndexEntry } from "../src/core/types";

const entry = (slug: string, name: string, color: "white" | "black"): PackIndexEntry =>
  ({ slug, name, color, counts: {}, generated: "", hash: "h", moves: [] });
const CATALOG = [entry("italian-game-white", "Italian Game", "white"), entry("italian-game-black", "Italian Game", "black"),
  entry("caro-kann-defense-black", "Caro-Kann Defense", "black")];
const [keyCard, trapCard, mistakeCard] = old.cards as any[];
const NOW = new Date("2026-12-06T09:00:00Z");

beforeEach(async () => {
  await resetDb();
  for (const n of ["schach-cards", "schach-state", "schach-meta"]) indexedDB.deleteDatabase(n);
});

test("maps old state to new id by first own move", async () => {
  const r = await migrateOld(parseOldBackup(old), CATALOG, NOW);
  const id = await cardId("trap_punish", taskEpd(trapCard.fen, trapCard.setupMove), trapCard.solution[0]);
  expect(r.states.get(id)?.stability).toBe(4);
  expect(r.states.get(id)?.due).toEqual(new Date("2026-12-09T10:00:00.000Z"));
  expect(r.states.get(id)?.introduced).toBeInstanceOf(Date);
});

test("extended card becomes due now, artificial variants are skipped", async () => {
  const r = await migrateOld(parseOldBackup(old), CATALOG, NOW);
  const id = await cardId("key_move", taskEpd(keyCard.fen, keyCard.setupMove), keyCard.solution[0]);
  expect(r.states.get(id)?.due).toEqual(NOW);
  expect(r.states.size).toBe(3);
});

test("old mistake converted with occurrences not exceeding games", async () => {
  const r = await migrateOld(parseOldBackup(old), CATALOG, NOW);
  expect(r.mistakes).toHaveLength(1);
  const m = r.mistakes[0];
  expect(m.id).toBe(await mistakeId(taskEpd(mistakeCard.fen, null)));
  expect(m.entry).toBe("");
  expect(m.mistake!.occurrences).toHaveLength(2);
  expect(m.mistake!.occurrences.map(o => o.played)).toEqual(["f8c5", "f8c5"]);
  expect(r.states.get(m.id)).toBeTruthy();
});

test("settings mapped to catalog slugs", async () => {
  const r = await migrateOld(parseOldBackup(old), CATALOG, NOW);
  expect(r.settings).toMatchObject({ entries: ["italian-game-white", "caro-kann-defense-black"], chesscomUser: "tobias",
    newPerDay: 15, failRatio: 0.2, timeMode: true, timeLimitSec: 30, excludeBullet: true });
});

async function seedOldIdb() {
  const put = async (name: string, store: string, rows: [string, unknown][]) => {
    const db = await openDB(name, 1, { upgrade: d => { d.createObjectStore(store); } });
    for (const [k, v] of rows) await db.put(store, v, k);
    db.close();
  };
  await put("schach-cards", "cards", old.cards.map((c: any) => [c.id, c]));
  await put("schach-state", "state", old.state as [string, unknown][]);
  await put("schach-meta", "meta", old.meta as [string, unknown][]);
}

test("readOldIdb finds nothing without creating databases", async () => {
  expect(await readOldIdb()).toBeNull();
  expect((await indexedDB.databases()).map(d => d.name)).not.toContain("schach-state");
});

test("migration runs once and keeps old data", async () => {
  await seedOldIdb();
  expect(await runMigrationOnce(async () => CATALOG)).toBe(true);
  expect((await loadSettings()).entries).toEqual(["italian-game-white", "caro-kann-defense-black"]);
  expect(await getCards("")).toHaveLength(1);
  expect(await getMeta("migratedFromV1")).toBe(true);
  expect(await runMigrationOnce(async () => CATALOG)).toBe(false);
  expect(await readOldIdb()).not.toBeNull();
});

test("old backup file imports via same path", async () => {
  const report = await importBackup(old, async () => CATALOG);
  expect(report.states).toBe(3);
  expect(report.mistakes).toBe(1);
  const id = await cardId("trap_punish", taskEpd(trapCard.fen, trapCard.setupMove), trapCard.solution[0]);
  expect((await getState(id))?.stability).toBe(4);
});

import castling from "./fixtures/old-castling.json";

test("old castling notation (king takes rook) is normalised, broken cards are skipped", async () => {
  const [a, b] = castling.cards as any[];
  const r = await migrateOld(parseOldBackup(castling), CATALOG, NOW);
  const idA = await cardId("key_move", taskEpd(a.fen, a.setupMove), "e1g1");
  const idB = await cardId("key_move", taskEpd(b.fen, "e1g1"), b.solution[0]);
  expect(r.states.has(idA)).toBe(true);
  expect(r.states.has(idB)).toBe(true);
  expect(r.states.size).toBe(2);
  expect(r.report.some(l => l.includes("ffffffffffff"))).toBe(true);
});
