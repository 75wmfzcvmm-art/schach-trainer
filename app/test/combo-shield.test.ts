import { beforeEach, expect, test } from "vitest";
import { MAX_SHIELDS } from "../src/core/config";
import { canEarnShieldByVideo, earnShieldByVideo, loadShields, useShield } from "../src/core/combo";
import { dayKey } from "../src/core/progress";
import { getMeta, putMeta, resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });

const at = (day: string) => new Date(`${day}T12:00:00`);

test("ein Video verdient genau einen Serienschutz für die Blitz-Serie pro Tag", async () => {
  const day = at("2026-12-12");
  expect(MAX_SHIELDS).toBe(2);
  expect(await loadShields()).toBe(0);
  expect(await canEarnShieldByVideo(day)).toBe(true);
  expect(await earnShieldByVideo(day)).toBe(1);
  expect(await loadShields()).toBe(1);
  expect((await getMeta<{ videoDay?: string }>("comboShield"))!.videoDay).toBe(dayKey(day));
  expect(await canEarnShieldByVideo(day)).toBe(false);
  expect(await earnShieldByVideo(day)).toBe(1);           // kein zweiter am selben Tag
});

test("am nächsten Tag ist wieder ein Video erlaubt, aber nie über zwei Schilde", async () => {
  await earnShieldByVideo(at("2026-12-12"));
  expect(await canEarnShieldByVideo(at("2026-12-13"))).toBe(true);
  expect(await earnShieldByVideo(at("2026-12-13"))).toBe(MAX_SHIELDS);
  expect(await canEarnShieldByVideo(at("2026-12-14"))).toBe(false);   // voll
  expect(await earnShieldByVideo(at("2026-12-14"))).toBe(MAX_SHIELDS);
});

test("volle Schilde erlauben kein weiteres Video, auch nicht am nächsten Tag", async () => {
  await putMeta("comboShield", { count: MAX_SHIELDS });
  expect(await canEarnShieldByVideo(at("2026-12-12"))).toBe(false);
  expect(await earnShieldByVideo(at("2026-12-12"))).toBe(MAX_SHIELDS);
  const s = await getMeta<{ videoDay?: string }>("comboShield");
  expect(s?.videoDay).toBeUndefined();
});

test("useShield verbraucht einen Schild und ist ohne Vorrat false", async () => {
  expect(await useShield()).toBe(false);
  expect(await loadShields()).toBe(0);
  await earnShieldByVideo(at("2026-12-12"));
  expect(await useShield()).toBe(true);
  expect(await loadShields()).toBe(0);
  expect(await useShield()).toBe(false);
});
