import { beforeEach, expect, test, vi } from "vitest";
import { deleteAllLocalData, getMeta, putMeta, resetDb } from "../src/data/db";
import { exportBackup } from "../src/core/backup";
import { daysBetween, loadPracticeLog, logCard, withCard, withSession, readPracticeLog, type PracticeEntry, type PracticeLog } from "../src/core/practiceLog";

const now = new Date(2026, 11, 13, 12);
const entry = (id: string, day = "2026-12-13"): PracticeEntry => ({ at: `${day}T10:00:00`, id, type: "line", trick: false, isNew: true, gapDays: 0, mistakes: 0, hinted: false, revealed: false, ms: 1000, guided: false });
const empty: PracticeLog = { cards: [], sessions: [], views: {} };
beforeEach(async () => { await resetDb(); });

test("limits cards to 300 and removes entries older than 60 days", () => {
  const cards = Array.from({ length: 301 }, (_, i) => entry(String(i).padStart(3, "0"), "2026-12-13"));
  const result = withCard({ ...empty, cards }, entry("new"), now);
  expect(result.cards).toHaveLength(300);
  expect(result.cards.some(c => c.id === "000")).toBe(false);
  expect(withCard(empty, entry("old", "2026-10-01"), now).cards).toEqual([]);
});

test("begrenzt auch Sitzungen auf 300", () => {
  const sessions = Array.from({ length: 301 }, (_, i) => ({ at: "2026-12-13T10:00:00", ms: i, solved: 1, finished: true, afterGoal: false }));
  expect(withSession({ ...empty, sessions }, { ...sessions[0], ms: 302 }, now).sessions).toHaveLength(300);
});

test("Lesefehler lässt alte Einträge beim nächsten Schreibversuch stehen", async () => {
  const db = await import("../src/data/db");
  await putMeta("settings", { adaptive: true });
  await putMeta("practiceLog", { ...empty, cards: [entry("alt")] });
  const spy = vi.spyOn(db, "getMeta").mockRejectedValueOnce(new Error("Lesefehler"));
  await logCard(entry("verworfen"), now);
  await logCard(entry("neu"), now);
  spy.mockRestore();
  expect((await readPracticeLog(now)).cards.map(c => c.id)).toEqual(["alt", "neu"]);
});

test("deduplicates same card in one day but accepts it the next day", () => {
  const first = withCard(empty, entry("x"), now);
  expect(withCard(first, { ...entry("x"), mistakes: 5 }, now).cards).toHaveLength(1);
  expect(withCard(first, entry("x", "2026-12-14"), new Date(2026, 11, 14)).cards).toHaveLength(2);
});

test("serializes concurrent writes, tolerates corrupt storage, and clamps future dates", async () => {
  await Promise.all([logCard(entry("a")), logCard(entry("b"))]);
  expect((await loadPracticeLog()).cards.map(c => c.id).sort()).toEqual(["a", "b"]);
  await putMeta("practiceLog", "garbage");
  expect(await loadPracticeLog()).toEqual(empty);
  expect(daysBetween(new Date(2026, 11, 14), now)).toBe(0);
});

test("does not mutate inputs, excludes logs from backup, and wipes them", async () => {
  const source = structuredClone(empty);
  withCard(source, entry("x"), now);
  expect(source).toEqual(empty);
  await putMeta("practiceLog", { ...empty, cards: [entry("x")] });
  await putMeta("tempo", { day: "2026-12-13", level: "fast" });
  const backup = JSON.parse(await (await exportBackup()).text());
  expect(backup).not.toHaveProperty("practiceLog");
  expect(backup).not.toHaveProperty("tempo");
  await deleteAllLocalData();
  expect(await getMeta("practiceLog")).toBeUndefined();
  expect(await getMeta("tempo")).toBeUndefined();
});

test("counts a full day across the switch to summer time", () => {
  const zone = process.env.TZ;
  process.env.TZ = "Europe/Berlin";
  try { expect(daysBetween(new Date(2026, 2, 29, 9), new Date(2026, 2, 30, 9))).toBe(1); }   // der 29.3. hat nur 23 Stunden
  finally { if (zone === undefined) delete process.env.TZ; else process.env.TZ = zone; }
});
