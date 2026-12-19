/**
 * Wochen-Truhe: Wer an 5 von 7 Tagen einer Kalenderwoche (Mo–So, lokal) trainiert, darf sie öffnen.
 * Belohnung ist ein noch fehlender Skin oder 100 Blitze; alles bleibt auf dem Gerät.
 */
import { getMeta, putMeta } from "../data/db";
import { loadBlitze } from "./blitze";
import { dayKey, type Progress } from "./progress";
import { SKINS, loadSkins } from "./skins";

export const CHEST_NEED = 5;
export const CHEST_REWARD_BLITZE = 100;

export interface ChestStatus {
  /** Trainingstage in dieser Kalenderwoche (Mo–So, lokal) */
  days: number;
  need: number;
  ready: boolean;
  opened: boolean;
}

export type ChestReward =
  | { kind: "skin"; id: string; name: string }
  | { kind: "blitze"; n: number };

interface ChestMeta { week: string }

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, "0");

/** ISO-Kalenderwoche aus dem lokalen Datum, z. B. „2026-W51“. */
export function weekKey(now: Date): string {
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const weekday = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - weekday);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((d.getTime() - yearStart.getTime()) / DAY) + 1) / 7);
  return `${d.getUTCFullYear()}-W${pad(week)}`;
}

/** Die sieben lokalen Tage der Woche, in der `now` liegt (Montag bis Sonntag). */
function weekDays(now: Date): string[] {
  const offset = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
  return Array.from({ length: 7 }, (_, i) => dayKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
}

export async function chestStatus(now: Date, progress: Progress): Promise<ChestStatus> {
  const front = new Set(progress?.days ?? []);
  const days = weekDays(now).filter(day => front.has(day)).length;
  const meta = await getMeta<ChestMeta>("chest");
  const opened = meta?.week === weekKey(now);
  return { days, need: CHEST_NEED, ready: days >= CHEST_NEED && !opened, opened };
}

let kette: Promise<unknown> = Promise.resolve();

/** Öffnet die Truhe genau einmal pro Kalenderwoche; null, wenn sie (noch) nicht bereit ist. */
export function openChest(now = new Date()): Promise<ChestReward | null> {
  const next = kette.then(() => oeffnen(now));
  kette = next.catch(() => undefined);
  return next;
}

async function oeffnen(now: Date): Promise<ChestReward | null> {
  const progress = (await getMeta<Progress>("progress")) ?? { days: [] };
  if (!(await chestStatus(now, progress)).ready) return null;

  const skins = await loadSkins();
  const fehlend = SKINS.filter(s => !skins.owned.includes(s.id));
  let reward: ChestReward;

  if (fehlend.length > 0) {
    const skin = fehlend[Math.floor(Math.random() * fehlend.length)];
    await putMeta("skins", { ...skins, owned: [...skins.owned, skin.id] });
    reward = { kind: "skin", id: skin.id, name: skin.name };
  } else {
    const b = await loadBlitze();
    await putMeta("blitze", {
      ...b,
      guthaben: b.guthaben + CHEST_REWARD_BLITZE,
      gesamt: b.gesamt + CHEST_REWARD_BLITZE,
    });
    reward = { kind: "blitze", n: CHEST_REWARD_BLITZE };
  }

  await putMeta("chest", { week: weekKey(now) } satisfies ChestMeta);
  return reward;
}
