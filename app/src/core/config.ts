/** App-Konstanten an einer Stelle (Design §11, §9). */
export const MASTERED_STABILITY_DAYS = 21;
export const DAILY_GOAL = 10;
export const MAX_FREEZES = 2;
/** Serienschutz für die Blitz-Serie: höchstens so viele auf Vorrat. */
export const MAX_SHIELDS = 2;
/** Ab dieser Serie lohnt sich der Serienschutz nach einem Fehler. */
export const MIN_RESCUE_COMBO = 3;
/** Grobe Dauer einer Karte für „ca. N Min.“ (Startseite, Tagesziel-Auswahl). */
export const SECONDS_PER_CARD = 30;
/** Erfahrungswert: so viele Karten gehen beim ersten Versuch schief – jede kommt dann noch zweimal. */
export const EXPECTED_MISS_SHARE = 0.25;
const REPEATS_PER_MISS = 2;
/** Minuten für eine Sitzung: erste Versuche, die erwarteten Wiederholungen nach Fehlern und die Zugabe am Schluss; neue Karten (`fresh`) werden erst vorgespielt und nachgespielt. */
export const estimateMinutes = (cards: number, fresh = 0): number => {
  if (cards <= 0) return 0;
  const attempts = cards * (1 + EXPECTED_MISS_SHARE * REPEATS_PER_MISS) + 1 + fresh;
  return Math.max(1, Math.round((attempts * SECONDS_PER_CARD) / 60));
};
export const BACKUP_REMINDER_DAYS = 7;
export const ENGINE = { depth: 12, multipv: 2, movetimeMs: 2000, timeoutMs: 20000 } as const;
/** Bewertungsbalken: kurz rechnen, damit das Training flüssig bleibt. */
export const EVAL = { depth: 12, movetimeMs: 300 } as const;
/** Die drei besten Linien beim freien Weiterspielen: Die Anzeige wird mit jeder Tiefe genauer, flache Tiefen flackern nur. */
export const LINES = { count: 3, depth: 18, movetimeMs: 3000, showFromDepth: 8, plies: 10 } as const;
export const REPLAY_MS = 800;        // Grundwerte = Zuggeschwindigkeit „Normal“ (core/speed.ts)
export const REPLAY_TOTAL_MS = 12000;
export const REPLY_DELAY_MS = 650;
/** Versuche je Karte, bevor nur noch die Lösung bleibt. */
export const ATTEMPTS = 3;
export const MISTAKE_LOSS = 0.1;
export const RETRY_ACCEPT_LOSS = 0.05;
export const LIMITS = {
  newPerDay: [0, 50], failRatio: [0, 0.5], timeLimitSec: [5, 120], gameCount: [10, 200], dailyGoal: [5, 50],
} as const;
