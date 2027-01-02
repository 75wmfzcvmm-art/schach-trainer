import { beforeEach, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import example from "../../schema/fixtures/example-pack.json";
import { exportBackup, importBackup } from "../src/core/backup";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../src/core/settings";
import { getCards, getMeta, getState, putCards, putMeta, putState, resetDb } from "../src/data/db";
import type { Card } from "../src/core/types";

const mistake: Card = { ...(example.cards[0] as Card), id: "abcdefabcdef", type: "my_mistake", entry: "",
  mistake: { occurrences: [{ gameUrl: "https://www.chess.com/game/live/1", played: "f3e5", san: "Nxe5" }] } };
const state = (d: string, result: "correct" | "wrong" = "correct") =>
  ({ ...createEmptyCard(new Date(d)), last_review: new Date(d), lastResult: result, introduced: new Date(d) });

beforeEach(async () => { await resetDb(); });

test("backup roundtrip keeps states, mistakes, settings and progress", async () => {
  await putCards([mistake, example.cards[1] as Card]);
  await putState("aaaaaaaaaaaa", state("2026-12-04T10:00:00Z"));
  await saveSettings({ ...DEFAULT_SETTINGS, entries: ["italian-game-white"], chesscomUser: "tobias" });
  await putMeta("progress", { days: ["2026-12-04"] });
  const json = JSON.parse(await (await exportBackup()).text());
  expect(json.kind).toBe("muster-trainer-backup");
  expect(json.version).toBe(2);
  await resetDb();
  const report = await importBackup(json);
  expect(report).toEqual({ states: 1, mistakes: 1, settings: true });
  expect((await getState("aaaaaaaaaaaa"))?.last_review).toBeInstanceOf(Date);
  expect((await getCards()).map(c => c.id)).toEqual([mistake.id]);
  expect((await loadSettings()).chesscomUser).toBe("tobias");
});

test("import merges instead of overwriting newer state", async () => {
  await putState("aaaaaaaaaaaa", state("2026-12-04T10:00:00Z", "correct"));
  const json = JSON.parse(await (await exportBackup()).text());
  await putState("aaaaaaaaaaaa", state("2026-12-05T10:00:00Z", "wrong"));
  await saveSettings({ ...DEFAULT_SETTINGS, entries: ["slav-defense-black"] });
  json.settings.entries = ["italian-game-white"];
  await importBackup(json);
  expect((await getState("aaaaaaaaaaaa"))?.lastResult).toBe("wrong");
  expect((await loadSettings()).entries.sort()).toEqual(["italian-game-white", "slav-defense-black"]);
});

test("damaged entries are skipped, the rest is still imported", async () => {
  await putState("aaaaaaaaaaaa", state("2026-12-04T10:00:00Z"));
  const json = JSON.parse(await (await exportBackup()).text());
  await resetDb();
  json.states.push(null, ["bbbbbbbbbbbb", null]);
  json.mistakes = [null, { type: "my_mistake" }, mistake];
  delete json.settings.entries;
  expect(await importBackup(json)).toEqual({ states: 1, mistakes: 1, settings: true });
  expect((await getCards()).map(c => c.id)).toEqual([mistake.id]);
  expect(Array.isArray((await loadSettings()).entries)).toBe(true);
});

test("unknown file gives German error", async () => {
  await expect(importBackup({ foo: 1 })).rejects.toThrow(/Sicherung/);
});

test("rescue file from the startup guard imports new and old data", async () => {
  const old = (await import("./fixtures/old-backup.json")).default as unknown as { cards: unknown[]; state: [string, unknown][]; meta: [string, unknown][] };
  const rescue = {
    kind: "muster-trainer-rescue", version: 1, exported: "2026-12-06T10:00:00Z",
    databases: {
      "muster-trainer": {
        states: [["aaaaaaaaaaaa", state("2026-12-05T10:00:00Z")]],
        cards: [[`:${mistake.id}`, mistake]],
        meta: [["settings", { ...DEFAULT_SETTINGS, chesscomUser: "neu" }], ["progress", { days: ["2026-12-05"] }],
          ["lessonsDone", ["gabel"]], ["journeys", { italienisch: { reached: 3, shown: 2 } }], ["skins", { owned: ["pawn-knappe"], worn: {} }],
          ["blitze", { guthaben: 40, gesamt: 90, tage: {}, stand: {} }], ["player", { id: "p1", secret: "s1", name: "Tobias" }],
          ["lbBlockiert", [{ id: "11111111-1111-4111-8111-111111111111", name: "Grob" }]]],
      },
      "schach-cards": { cards: old.cards.map((c: any) => [c.id, c]) },
      "schach-state": { state: old.state },
      "schach-meta": { meta: old.meta },
    },
  };
  const report = await importBackup(JSON.parse(JSON.stringify(rescue)), async () => []);
  expect(report.states).toBeGreaterThanOrEqual(4);
  expect(await getState("aaaaaaaaaaaa")).toBeTruthy();
  expect((await getCards("")).map(c => c.id)).toContain(mistake.id);
  expect((await loadSettings()).chesscomUser).toBe("neu");
  expect(await getMeta("lessonsDone")).toEqual(["gabel"]);
  expect(await getMeta("journeys")).toEqual({ italienisch: { reached: 3, shown: 2 } });
  expect(await getMeta("skins")).toEqual({ owned: ["pawn-knappe"], worn: {} });
  expect(await getMeta("blitze")).toMatchObject({ guthaben: 40, gesamt: 90 });
  expect(await getMeta("player")).toMatchObject({ id: "p1", secret: "s1" });
  expect(await getMeta("lbBlockiert")).toMatchObject([{ name: "Grob" }]);
});

test("restore keeps streak protection and today's count (own and from the file)", async () => {
  await putMeta("progress", { days: ["2026-12-03"], frozen: ["2026-12-02"], freezes: 2, today: { day: "2026-12-10", solved: 4 } });
  const json = JSON.parse(await (await exportBackup()).text());
  expect(json.progress.freezes).toBe(2);
  // anderes Gerät: eigener Stand, weniger Schutz
  await resetDb();
  await putMeta("progress", { days: ["2026-12-09"], frozen: ["2026-12-01"], freezes: 1, today: { day: "2026-12-10", solved: 7 } });
  await importBackup(json);
  const p = await getMeta<{ days: string[]; frozen: string[]; freezes: number; today: { day: string; solved: number } }>("progress");
  expect(p?.days).toEqual(["2026-12-03", "2026-12-09"]);
  expect(p?.frozen).toEqual(["2026-12-01", "2026-12-02"]);
  expect(p?.freezes).toBe(2);
  expect(p?.today).toEqual({ day: "2026-12-10", solved: 7 });
});

test("restore takes today's count from the file when the device has none for that day", async () => {
  await putMeta("progress", { days: ["2026-12-10"], today: { day: "2026-12-10", solved: 5 } });
  const json = JSON.parse(await (await exportBackup()).text());
  await resetDb();
  await putMeta("progress", { days: ["2026-12-08"], freezes: 1, today: { day: "2026-12-08", solved: 3 } });
  await importBackup(json);
  const p = await getMeta<{ freezes: number; today: { day: string; solved: number } }>("progress");
  expect(p?.today).toEqual({ day: "2026-12-10", solved: 5 });
  expect(p?.freezes).toBe(1);
});

test("restoring an old backup without the trap cards switch turns them on like any old setting", async () => {
  const old = { ...DEFAULT_SETTINGS, types: ["trap_punish", "line"] } as Record<string, unknown>;
  delete old.typesVersion;
  await importBackup({ kind: "muster-trainer-backup", version: 2, exported: "2026-12-01T00:00:00Z", states: [], mistakes: [], settings: old, progress: { days: [] } });
  expect((await loadSettings()).types).toEqual(["trap_punish", "line", "trap_avoid"]);
});

test("a new backup where trap cards were switched off keeps them off", async () => {
  await importBackup({ kind: "muster-trainer-backup", version: 2, exported: "2026-12-01T00:00:00Z", states: [], mistakes: [], settings: { ...DEFAULT_SETTINGS, types: ["line"] }, progress: { days: [] } });
  expect((await loadSettings()).types).toEqual(["line"]);
});

test("finished lessons travel with the backup and are merged on restore", async () => {
  const { markLessonDone, loadLessonsDone } = await import("../src/core/lessons");
  await markLessonDone("zentrum");
  const json = JSON.parse(await (await exportBackup()).text());
  expect(json.lessonsDone).toEqual(["zentrum"]);
  await resetDb();
  await markLessonDone("dame");
  await importBackup(json);
  expect([...(await loadLessonsDone())].sort()).toEqual(["dame", "zentrum"]);
});

test("an old backup without lessons leaves finished lessons alone", async () => {
  const { markLessonDone, loadLessonsDone } = await import("../src/core/lessons");
  await markLessonDone("tempo");
  await importBackup({ kind: "muster-trainer-backup", version: 2, exported: "2026-12-01T00:00:00Z", states: [], mistakes: [], settings: { ...DEFAULT_SETTINGS }, progress: { days: [] } });
  expect(await loadLessonsDone()).toEqual(["tempo"]);
});

test("reached journey places travel with the backup and never shrink on restore", async () => {
  const { rememberJourney, loadJourneyMemory } = await import("../src/core/journey");
  await rememberJourney("london-system-white", { reached: 2, shown: 2 });
  const json = JSON.parse(await (await exportBackup()).text());
  expect(json.journeys).toEqual({ "london-system-white": { reached: 2, shown: 2 } });
  await resetDb();
  await rememberJourney("london-system-white", { reached: 3, shown: 1 });
  await importBackup(json);
  expect(await loadJourneyMemory()).toEqual({ "london-system-white": { reached: 3, shown: 2 } });
});

test("Blitze, Guthaben und gekaufte Skins gehen mit in die Sicherung und kommen zurück", async () => {
  const { creditCard, oeffneGeschenk, loadBlitze } = await import("../src/core/blitze");
  const { buy, loadSkins } = await import("../src/core/skins");
  await creditCard(3, new Date("2026-12-04T12:00:00"));
  await oeffneGeschenk();
  await putMeta("blitze", { ...(await loadBlitze()), guthaben: 900, gesamt: 1500 });
  expect(await buy("e2", "pawn-knappe")).not.toBeNull();
  const json = JSON.parse(await (await exportBackup()).text());
  await resetDb();
  await importBackup(json);
  const b = await loadBlitze();
  expect(b.guthaben).toBe(500);
  expect(b.gesamt).toBe(1500);
  expect(b.geschenk).toBe(true);
  expect(Object.keys(b.tage)).toEqual(["2026-12-04"]);
  expect(await loadSkins()).toEqual({ owned: ["pawn-knappe"], worn: { e2: "pawn-knappe" } });
});

test("Wiederherstellen einer alten Sicherung ohne Blitze lässt den Stand unverändert", async () => {
  const { creditCard, loadBlitze } = await import("../src/core/blitze");
  const json = JSON.parse(await (await exportBackup()).text());
  delete json.blitze; delete json.skins;
  await creditCard(1, new Date("2026-12-04T12:00:00"));
  const before = await loadBlitze();
  await importBackup(json);
  expect(await loadBlitze()).toEqual(before);
});
