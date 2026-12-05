import type { CardType, Side } from "./types";

export const TYPE_LABEL: Record<CardType, string> = {
  trap_punish: "Falle bestrafen",
  trap_avoid: "Falle vermeiden",
  key_move: "Schlüsselzug",
  motif: "Motiv",
  line: "Linie",
  my_mistake: "Meine Fehler",
};

export const SIDE_LABEL: Record<Side, string> = { white: "Weiß", black: "Schwarz" };
