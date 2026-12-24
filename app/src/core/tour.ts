import { getMeta, putMeta } from "../data/db";
import { loadSettings } from "./settings";

/**
 * Version des Tutorials (Einstieg). Hochzählen, wenn es neu ist:
 * Dann sieht jeder – auch wer die App schon nutzt – es beim nächsten Öffnen einmal. Der Lernstand bleibt.
 * Fassung 2: Einstieg vom 11.12.2026 (Fragebogen, Spielstärke, Grundlagen, Dein Weg, Motive).
 */
export const TOUR_VERSION = 2;

/**
 * Eigene Version nur für das Vorstellungsvideo: Ein neues Video zeigt sich jedem einmal, ohne dass der Einstieg wiederholt wird.
 * Fassung 3: Video vom 23.12.2026 (Training mit Gambi, Warum? am Brett, Blitze, Reisen, Rangliste, Rundenende; neue Stimme).
 */
export const INTRO_VERSION = 3;
/**
 * Klick-Anleitung auf „Heute“ (ui/guide.ts). Hochzählen, wenn sie allen noch einmal gezeigt werden soll.
 * Fassung 1: 23.12.2026 (nur „Heute“). Fassung 2: 24.12.2026 (durch alle Seiten, in Kapiteln).
 */
export const GUIDE_VERSION = 2;
const VERSION = { introSeen: INTRO_VERSION, onboarded: TOUR_VERSION, guideSeen: GUIDE_VERSION } as const;
type TourKey = keyof typeof VERSION;

/**
 * Gesehene Version; früher wurde nur „true“ gespeichert, das war Version 1.
 * Wer schon Eröffnungen trainiert (auch aus der Zeit vor dem Tutorial), gilt ebenfalls als Version 1.
 */
async function seenVersion(key: TourKey): Promise<number> {
  const v = await getMeta<boolean | number>(key);
  if (v === true) return 1;
  if (typeof v === "number") return v;
  if (key === "guideSeen") return 0;   // neu für alle, auch für bisherige Nutzer
  return (await loadSettings()).entries.length ? 1 : 0;
}

export const needsTour = async (key: TourKey) => (await seenVersion(key)) < VERSION[key];
export const markTourSeen = (key: TourKey) => putMeta(key, VERSION[key]);
