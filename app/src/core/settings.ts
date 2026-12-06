import { getMeta, putMeta } from "../data/db";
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
};

export async function loadSettings(): Promise<Settings> {
  const saved = (await getMeta<Partial<Settings>>("settings")) ?? {};
  return { ...DEFAULT_SETTINGS, ...saved };
}

export const saveSettings = (s: Settings) => putMeta("settings", s);
