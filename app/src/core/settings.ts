import { getMeta, putMeta } from "../data/db";
import { DAILY_GOAL } from "./config";
import type { CardType } from "./types";

export interface Settings {
  experience: "beginner" | "known";
  strength: number;
  entries: string[];
  variations: Record<string, string[]>;
  newPerDay: number;
  /** Hilfe, neue Karten und Schwierigkeit ans Lerntempo anpassen; aus: nichts wird mitgeschrieben. */
  adaptive: boolean;
  types: CardType[];
  /** Version der aktivierten Kartentypen. */
  typesVersion: number;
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
  experience: "known",
  strength: 1200,
  entries: [],
  variations: {},
  newPerDay: 10,
  adaptive: true,
  types: ["trap_punish", "key_move", "motif", "line", "trap_avoid", "my_mistake"],
  typesVersion: 2,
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

/** Ältere Stände (ohne typesVersion) bekommen „Vorsicht, Falle“ einmalig dazu; wer es danach abschaltet, behält das. */
export function withCurrentTypes(saved: Partial<Settings>): Partial<Settings> {
  if (!Array.isArray(saved.types) || (saved.typesVersion ?? 0) >= 2) return saved;
  const types = saved.types.includes("trap_avoid") ? [...saved.types] : [...saved.types, "trap_avoid" as const];
  return { ...saved, types, typesVersion: 2 };
}

export async function loadSettings(): Promise<Settings> {
  const saved = (await getMeta<Partial<Settings>>("settings")) ?? {};
  const merged = { ...DEFAULT_SETTINGS, ...withCurrentTypes(saved) };
  return { ...merged, strength: Number.isFinite(saved.strength) ? Math.min(2400, Math.max(600, Math.round(saved.strength!))) : (merged.experience === "beginner" ? 800 : 1200) };
}

export async function saveSettings(s: Settings): Promise<void> {
  await putMeta("settings", s);
  void import("./sync").then(m => m.pushProgress()).catch(() => undefined);
}
