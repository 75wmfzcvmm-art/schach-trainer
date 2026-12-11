import { getMeta, putMeta } from "../data/db";
import { loadSettings } from "./settings";

/**
 * Version von Vorstellungsvideo und Tutorial. Hochzählen, wenn beides neu ist:
 * Dann sieht jeder – auch wer die App schon nutzt – beides beim nächsten Öffnen einmal. Der Lernstand bleibt.
 * Fassung 2: Video vom 11.12.2026 (Fragebogen, Spielstärke, Grundlagen, Dein Weg, Motive). Nächste Fassung nur zusammen mit neuem Video.
 */
export const TOUR_VERSION = 2;

/**
 * Gesehene Version; früher wurde nur „true“ gespeichert, das war Version 1.
 * Wer schon Eröffnungen trainiert (auch aus der Zeit vor dem Tutorial), gilt ebenfalls als Version 1.
 */
async function seenVersion(key: string): Promise<number> {
  const v = await getMeta<boolean | number>(key);
  if (v === true) return 1;
  if (typeof v === "number") return v;
  return (await loadSettings()).entries.length ? 1 : 0;
}

export const needsTour = async (key: "introSeen" | "onboarded") => (await seenVersion(key)) < TOUR_VERSION;
export const markTourSeen = (key: "introSeen" | "onboarded") => putMeta(key, TOUR_VERSION);
