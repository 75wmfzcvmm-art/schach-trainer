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
  chesscomUser: string;
  gameCount: number;
  excludeBullet: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  openings: [],
  types: ["trap_punish", "key_move", "motif", "line", "my_mistake"],
  newPerDay: 10,
  failRatio: 0.15,
  timeMode: false,
  timeLimitSec: 20,
  ratingRange: [1200, 1800],
  side: "white",
  chesscomUser: "",
  gameCount: 30,
  excludeBullet: false,
};

export async function loadSettings(): Promise<Settings> {
  const saved = (await getMeta<Partial<Settings>>("settings")) ?? {};
  const s = { ...DEFAULT_SETTINGS, ...saved };
  // Einstellungen von vor der chess.com-Anbindung: neuen Kartentyp einschalten.
  if (saved.types && !("chesscomUser" in saved) && !s.types.includes("my_mistake")) s.types = [...s.types, "my_mistake"];
  return s;
}

export const saveSettings = (s: Settings) => putMeta("settings", s);
