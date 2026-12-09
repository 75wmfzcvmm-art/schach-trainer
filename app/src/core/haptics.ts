/** Kurze Vibration als Bestätigung (nur wo `navigator.vibrate` existiert, z. B. Android). */
import { loadSettings } from "./settings";

export type HapticKind = "move" | "error" | "success";

/** Eigener richtiger Zug: ein kaum spürbares Tippen. */
export const MOVE_PATTERN = 10;
/** Fehlversuch: zwei kurze Stöße. */
export const ERROR_PATTERN: readonly number[] = [30, 40, 30];
/** Karte gelöst: kleiner Triller. */
export const SUCCESS_PATTERN: readonly number[] = [15, 30, 15, 30, 40];

const PATTERNS: Record<HapticKind, number | readonly number[]> = {
  move: MOVE_PATTERN,
  error: ERROR_PATTERN,
  success: SUCCESS_PATTERN,
};

let enabled = true;

export const setVibrationEnabled = (on: boolean): void => { enabled = on; };

export function canVibrate(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

export function haptic(kind: HapticKind): void {
  if (!enabled || !canVibrate()) return;
  try {
    navigator.vibrate(PATTERNS[kind] as VibratePattern);
  } catch {
    // Manche Browser verbieten Vibration ohne Nutzergeste – das Training läuft trotzdem weiter.
  }
}

/** Übernimmt die gespeicherte Einstellung „Vibration“. */
export async function syncVibrationSetting(): Promise<void> {
  setVibrationEnabled((await loadSettings()).vibration);
}
