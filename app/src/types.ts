export type CardType = "trap_punish" | "trap_avoid" | "key_move" | "motif" | "line" | "my_mistake";
export type Side = "white" | "black";

/** Spiegel von generator/cards.py (JSON in camelCase). */
export interface Card {
  id: string;
  type: CardType;
  openingEco: string;
  openingName: string;
  /** Stellung vor setupMove (falls vorhanden), sonst Stellung mit `side` am Zug. */
  fen: string;
  side: Side;
  setupMove: string | null;
  /** UCI, beginnt mit eigenem Zug, dann abwechselnd. */
  solution: string[];
  playable: string[];
  coreSquares: string[];
  baseId: string | null;
  works: boolean;
  difficulty: number;
  source: string;
  /** Züge ab Grundstellung bis `fen` (fehlt bei älteren Dateien). */
  history?: string[];
  /** Genauer Variantenname. */
  variation?: string;
  gameUrl?: string | null;
  /** Nur bei "my_mistake": was du hier gespielt hast und in welchen Partien. */
  mistake?: { played: { uci: string; san: string; count: number }[]; games: string[] };
}

export interface CardFile {
  version: 1;
  generated: string;
  cards: Card[];
}
