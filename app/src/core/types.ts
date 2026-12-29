/** Spiegelbild von generator/model.py (Paketformat v2, Design §7.9). */
export type CardType = "trap_punish" | "trap_avoid" | "key_move" | "motif" | "line" | "my_mistake";
export type Side = "white" | "black";

export const CARD_TYPES: CardType[] = ["trap_punish", "trap_avoid", "key_move", "motif", "line", "my_mistake"];

export interface MistakeOccurrence { gameUrl: string; played: string; san: string }

export interface Card {
  id: string;
  type: CardType;
  /** Slug des Katalog-Eintrags, bei my_mistake "". */
  entry: string;
  openingName: string;
  variation: string;
  /** Stellung vor setupMove (falls vorhanden), sonst Stellung mit `side` am Zug. */
  fen: string;
  side: Side;
  /** UCI-Züge ab Grundstellung bis `fen`. */
  history: string[];
  setupMove: string | null;
  /** UCI, beginnt mit eigenem Zug, dann abwechselnd. */
  solution: string[];
  /** Gleichwertige Alternativen je eigenem Zug (Index = eigener Zug), z. B. [[], ["d2d3"]]. */
  playable: string[][];
  baseId: string | null;
  works: boolean;
  /** Nur bei ähnlichen Stellungen: Musterzug in SAN, z. B. "Nxe5". */
  pattern?: string;
  /** Was ist hier die Falle bzw. die Idee? (ab Paketformat 4) */
  explain?: string;
  /** Dieselbe Erklärung in Teilen mit Überschriften (Warum, Was droht, Vorsicht, Was du davon hast). */
  explainParts?: { why: string; threat?: string | null; caution?: string | null; gain?: string | null } | null;
  /** Womit man diese Karte leicht verwechselt – hinter dem Knopf „Nicht verwechseln“. */
  mixup?: string | null;
  /** Merksatz wie von einem Trainer – Gambi sagt ihn nach dem Lösen (sonst `explainParts.why`). */
  tip?: string | null;
  source: string;
  gameUrl?: string | null;
  mistake?: { occurrences: MistakeOccurrence[] };
  /** Stufe der Reise (Namen in levels.ts); fehlt bei Eröffnungen ohne Stufen. */
  level?: 1 | 2 | 3;
  /** Lichess-Puzzle-Themen, nur bei Motiv-Karten. */
  themes?: string[];
  /** Lichess-Puzzle-Wertung, nur bei Motiv-Karten. */
  rating?: number;
}

export interface PackEntry { slug: string; name: string; color: Side }

export const PACK_VERSION = 4;
/** Diese Paketformate kann die App lesen (3 = ohne Erklärungen). */
export const PACK_VERSIONS: readonly number[] = [3, 4];

export interface Pack {
  version: 3;
  generated: string;
  entry: PackEntry;
  cards: Card[];
}

export interface PackIndexEntry extends PackEntry {
  /** Züge der Eröffnung ab Grundstellung (für das Mini-Brett). */
  moves: string[];
  counts: Partial<Record<CardType, number>>;
  generated: string;
  hash: string;
  /** Prüfwert der Erklärungsdatei notes/<slug>.json (fehlt: keine Erklärungen). */
  notes?: string;
}

export interface PackIndex { version: 2; entries: PackIndexEntry[] }
