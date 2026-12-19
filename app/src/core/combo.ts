/** „Karten in Folge richtig“ über Sitzungen hinweg: zählt weiter, bis ein Fehler kommt. */
import { getMeta, putMeta } from "../data/db";
import { MAX_SHIELDS } from "./config";
import { dayKey } from "./progress";

const KEY = "combo";
const SHIELD_KEY = "comboShield";

/** Serienschutz für die Blitz-Serie; höchstens MAX_SHIELDS, ein Video je Tag. */
export type ComboShield = { count: number; videoDay?: string };

export async function loadCombo(): Promise<number> {
  return (await getMeta<number>(KEY)) ?? 0;
}

export async function saveCombo(combo: number): Promise<void> {
  await putMeta(KEY, combo);
}

export async function loadShields(): Promise<number> {
  return (await getMeta<ComboShield>(SHIELD_KEY))?.count ?? 0;
}

/** Einen Serienschutz verbrauchen; ohne Vorrat false. */
export async function useShield(): Promise<boolean> {
  const shield = (await getMeta<ComboShield>(SHIELD_KEY)) ?? { count: 0 };
  if (shield.count <= 0) return false;
  await putMeta(SHIELD_KEY, { ...shield, count: shield.count - 1 });
  return true;
}

/** Ein kurzes Video verdient einen Serienschutz – höchstens einer pro Tag und nicht über MAX_SHIELDS. */
export async function canEarnShieldByVideo(now = new Date()): Promise<boolean> {
  const shield = await getMeta<ComboShield>(SHIELD_KEY);
  return (shield?.count ?? 0) < MAX_SHIELDS && shield?.videoDay !== dayKey(now);
}

/** Nach vollem Video: einen Serienschutz gutschreiben und den Tag merken. Gibt die neue Anzahl zurück. */
export async function earnShieldByVideo(now = new Date()): Promise<number> {
  const shield = (await getMeta<ComboShield>(SHIELD_KEY)) ?? { count: 0 };
  const key = dayKey(now);
  if (shield.count >= MAX_SHIELDS || shield.videoDay === key) return shield.count;
  const count = Math.min(MAX_SHIELDS, shield.count + 1);
  await putMeta(SHIELD_KEY, { count, videoDay: key });
  return count;
}
