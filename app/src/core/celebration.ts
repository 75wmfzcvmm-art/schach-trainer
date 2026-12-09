/** Tagesziel-Feier: höchstens einmal am Tag, mit der Karte, die das Ziel erreicht. */
import { getMeta, putMeta } from "../data/db";
import { dailyProgress, dayKey } from "./progress";

/** Merker in Meta: Tag (YYYY-MM-DD), an dem zuletzt gefeiert wurde. */
export const CELEBRATED_KEY = "dailyCelebrated";
/** Gesamtdauer der Feier (Einblender + Konfetti). */
export const CELEBRATION_MS = 1600;

/** true genau einmal am Tag, sobald das Tagesziel erreicht ist – und merkt sich den Tag. */
export async function claimDailyCelebration(now: Date = new Date()): Promise<boolean> {
  const { solved, goal } = await dailyProgress(now);
  if (solved < goal) return false;
  const day = dayKey(now);
  if ((await getMeta<string>(CELEBRATED_KEY)) === day) return false;
  await putMeta(CELEBRATED_KEY, day);
  return true;
}
