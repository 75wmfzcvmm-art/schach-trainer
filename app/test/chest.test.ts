import { beforeEach, expect, test, vi } from "vitest";
import { CHEST_REWARD_BLITZE, chestStatus, openChest, weekKey } from "../src/core/chest";
import { leer, loadBlitze } from "../src/core/blitze";
import { dayKey } from "../src/core/progress";
import { SKINS, loadSkins } from "../src/core/skins";
import { getMeta, putMeta, resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });

/** Die ersten `count` Tage (ab Montag) der lokalen Woche von `now`. */
function weekDays(now: Date, count: number): string[] {
  const offset = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
  return Array.from({ length: count }, (_, i) => dayKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
}

const jetzt = new Date(2026, 11, 16, 12); // Mittwoch, 16.12.2026
const naechsteWoche = new Date(2026, 11, 23, 12); // Mittwoch, 23.12.2026

async function setzeTage(tage: string[]) {
  await putMeta("progress", { days: tage });
}

test("4 Trainingstage reichen nicht, 5 machen die Truhe bereit", async () => {
  const vier = await chestStatus(jetzt, { days: weekDays(jetzt, 4) });
  expect(vier).toEqual({ days: 4, need: 5, ready: false, opened: false });
  const fuenf = await chestStatus(jetzt, { days: weekDays(jetzt, 5) });
  expect(fuenf).toEqual({ days: 5, need: 5, ready: true, opened: false });
});

test("Tage außerhalb der Kalenderwoche zählen nicht", async () => {
  const tage = [...weekDays(jetzt, 4), "2026-12-13", "2026-12-21"]; // Sonntag davor, Montag danach
  const status = await chestStatus(jetzt, { days: tage });
  expect(status.days).toBe(4);
  expect(status.ready).toBe(false);
});

test("eine Woche ist eine Kalenderwoche von Montag bis Sonntag", () => {
  expect(weekKey(new Date(2026, 11, 14, 0))).toBe("2026-W51"); // Montag
  expect(weekKey(new Date(2026, 11, 20, 23))).toBe("2026-W51"); // Sonntag
  expect(weekKey(new Date(2026, 11, 21, 0))).toBe("2026-W52"); // Montag danach
});

test("nicht bereit: Öffnen geht nicht und ändert nichts", async () => {
  await setzeTage(weekDays(jetzt, 4));
  expect(await openChest(jetzt)).toBeNull();
  expect(await getMeta("chest")).toBeUndefined();
  expect((await loadSkins()).owned).toEqual([]);
});

test("Skin-Belohnung: ein noch fehlender Skin wird zufällig gewählt, Besitz wie im Shop gespeichert", async () => {
  await setzeTage(weekDays(jetzt, 5));
  await putMeta("skins", { owned: ["pawn-koch"], worn: { e2: "pawn-koch" } });
  const zufall = vi.spyOn(Math, "random").mockReturnValue(0);
  try {
    const reward = await openChest(jetzt);
    expect(reward).toEqual({ kind: "skin", id: "pawn-knappe", name: "Knappe" });
    expect(await loadSkins()).toEqual({
      owned: ["pawn-koch", "pawn-knappe"],
      worn: { e2: "pawn-koch" },
    });
    expect((await loadBlitze()).guthaben).toBe(0);
    expect(await getMeta("chest")).toEqual({ week: "2026-W51" });
  } finally {
    zufall.mockRestore();
  }
});

test("sind alle Skins vorhanden, gibt es 100 Blitze", async () => {
  await setzeTage(weekDays(jetzt, 5));
  await putMeta("skins", { owned: SKINS.map(s => s.id), worn: { e2: "pawn-koch" } });
  await putMeta("blitze", { ...leer(), guthaben: 40, gesamt: 80 });
  const reward = await openChest(jetzt);
  expect(reward).toEqual({ kind: "blitze", n: CHEST_REWARD_BLITZE });
  expect(CHEST_REWARD_BLITZE).toBe(100);
  const b = await loadBlitze();
  expect(b.guthaben).toBe(140);
  expect(b.gesamt).toBe(180);
});

test("zweimal öffnen geht nicht", async () => {
  await setzeTage(weekDays(jetzt, 5));
  expect(await openChest(jetzt)).not.toBeNull();
  expect(await openChest(jetzt)).toBeNull();
  expect((await chestStatus(jetzt, { days: weekDays(jetzt, 5) })).opened).toBe(true);
  expect((await loadSkins()).owned).toHaveLength(1);
});

test("neue Woche: die Truhe ist wieder bereit und lässt sich erneut öffnen", async () => {
  await setzeTage(weekDays(jetzt, 5));
  expect(await openChest(jetzt)).not.toBeNull();
  await setzeTage(weekDays(naechsteWoche, 5));
  const status = await chestStatus(naechsteWoche, { days: weekDays(naechsteWoche, 5) });
  expect(status).toEqual({ days: 5, need: 5, ready: true, opened: false });
  expect(await openChest(naechsteWoche)).not.toBeNull();
  expect(await openChest(naechsteWoche)).toBeNull();
  expect((await loadSkins()).owned).toHaveLength(2);
});
