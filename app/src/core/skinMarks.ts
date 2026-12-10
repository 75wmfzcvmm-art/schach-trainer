/** Platzhalter-Zeichen der Figuren-Skins: auf welchem Feld steht gerade welche eigene Figur mit Skin? */
import { Chess } from "chess.js";
import { slotsAfter } from "./pieceSlots";
import type { PieceSlot } from "./skins";
import type { Side } from "./types";

const START = new Chess().fen();
/** Nur Stellung, Zugrecht und Rochaderechte vergleichen (Zugzähler sind egal). */
const placement = (fen: string) => fen.split(" ").slice(0, 3).join(" ");

export interface SkinMark { square: string; emoji: string }

/**
 * Sucht die gezeigte Stellung in der Zugfolge der Karte und verfolgt die eigenen Figuren bis dorthin.
 * Stellungen außerhalb der Zugfolge (falscher Zug, freies Weiterziehen) bekommen keine Zeichen.
 */
export function skinMarks(line: { startFen: string; moves: string[] }, fen: string, side: Side, emojis: Partial<Record<PieceSlot, string>>): SkinMark[] {
  if (!Object.keys(emojis).length || placement(line.startFen) !== placement(START)) return [];
  const target = placement(fen);
  const g = new Chess();
  let k = placement(g.fen()) === target ? 0 : -1;
  for (let i = 0; k < 0 && i < line.moves.length; i++) {
    const m = line.moves[i];
    try { g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); } catch { return []; }
    if (placement(g.fen()) === target) k = i + 1;
  }
  if (k < 0) return [];
  const out: SkinMark[] = [];
  for (const [square, slot] of slotsAfter(line.moves.slice(0, k), side)) {
    const emoji = emojis[slot];
    if (emoji) out.push({ square, emoji });
  }
  return out;
}
