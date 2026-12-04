import { getMeta, putMeta } from "./db";
import type { CardType, Side } from "./types";

export interface Settings {
  openings: string[];
  types: CardType[];
  newPerDay: number;
  failRatio: number;
  timeMode: boolean;
  timeLimitSec: number;
  ratingRange: [number, number];
  side: Side;
}

export const DEFAULT_SETTINGS: Settings = {
  openings: [],
  types: ["trap_punish", "key_move", "motif", "line"],
  newPerDay: 10,
  failRatio: 0.15,
  timeMode: false,
  timeLimitSec: 20,
  ratingRange: [1200, 1800],
  side: "white",
};

export async function loadSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...((await getMeta<Partial<Settings>>("settings")) ?? {}) };
}

export const saveSettings = (s: Settings) => putMeta("settings", s);
