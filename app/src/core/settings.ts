import { getMeta, putMeta } from "../data/db";
import { DAILY_GOAL } from "./config";
import type { CardType } from "./types";

export interface Settings {
  entries: string[];
  variations: Record<string, string[]>;
  newPerDay: number;
  types: CardType[];
  failRatio: number;
  timeMode: boolean;
  timeLimitSec: number;
  chesscomUser: string;
  gameCount: number;
  excludeBullet: boolean;
  sound: boolean;
  /** Gambi spricht (nur wenn auch Klang an ist). */
  gambiVoice: boolean;
  /** Zuggeschwindigkeit 1 (sehr langsam) bis 5 (sehr schnell). */
  moveSpeed: number;
  /** Bewertungsbalken neben dem Brett. */
  evalBar: boolean;
  /** Kurze Vibration bei Zug, Fehler und Erfolg (nur auf Geräten, die vibrieren können). */
  vibration: boolean;
  /** Gelöste Karten pro Tag bis zur Feier. */
  dailyGoal: number;
}

export const DEFAULT_SETTINGS: Settings = {
  entries: [],
  variations: {},
  newPerDay: 10,
  types: ["trap_punish", "key_move", "motif", "line", "my_mistake"],
  failRatio: 0.15,
  timeMode: false,
  timeLimitSec: 20,
  chesscomUser: "",
  gameCount: 100,
  excludeBullet: false,
  sound: true,
  gambiVoice: true,
  moveSpeed: 3,
  evalBar: true,
  vibration: true,
  dailyGoal: DAILY_GOAL,
};

export async function loadSettings(): Promise<Settings> {
  const saved = (await getMeta<Partial<Settings>>("settings")) ?? {};
  return { ...DEFAULT_SETTINGS, ...saved };
}

export const saveSettings = (s: Settings) => putMeta("settings", s);
