/** Zugbewertung wie chess.com (Design §9.4): veröffentlichte Grenzen, eigene Sonderregeln. */
import { Chess, type Square } from "chess.js";
import { applyUci } from "./ids";

export type Verdict = "brilliant" | "great" | "best" | "excellent" | "good" | "book" | "inaccuracy" | "mistake" | "miss" | "blunder";

/** Gewinnchance 0..1 aus Sicht der Seite am Zug (Lichess-Formel); Matt = 1 bzw. 0. */
export function winChance(cp?: number, mate?: number): number {
  if (mate !== undefined) return mate > 0 ? 1 : 0;
  if (cp === undefined) return 0.5;
  return 1 / (1 + Math.exp(-0.00368208 * cp));
}

export interface ClassifyInput {
  loss: number;               // Gewinnchance Bestzug − gespielter Zug
  isBest: boolean;
  secondLoss?: number;        // wie viel der zweitbeste Zug verliert
  book: boolean;
  sacrifice: boolean;
  winAfter: number;           // Gewinnchance des Ziehenden nach dem Zug
  prevOpponentError: boolean; // Gegner hat direkt davor Fehler/Patzer gemacht
  recapture: boolean;         // schlägt gerade verlorenes Material zurück
}

export function classify(i: ClassifyInput): Verdict {
  if (i.book) return "book";
  if (i.loss <= 0.02 && i.sacrifice && i.winAfter >= 0.5) return "brilliant";
  if (i.isBest) return (i.secondLoss ?? 0) >= 0.1 && !i.recapture ? "great" : "best";
  if (i.loss <= 0.02) return "excellent";
  if (i.loss <= 0.05) return "good";
  if (i.loss <= 0.1) return "inaccuracy";
  if (i.prevOpponentError) return "miss";
  return i.loss <= 0.2 ? "mistake" : "blunder";
}

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function balance(game: Chess, side: "w" | "b"): number {
  let sum = 0;
  for (const row of game.board()) for (const p of row) if (p) sum += (p.color === side ? 1 : -1) * VALUE[p.type];
  return sum;
}

/** Opfer: nach bester Antwort UND eigenem Folgezug mindestens 2 Bauerneinheiten weniger als vorher. */
export function isSacrifice(fenBefore: string, move: string, pv: string[]): boolean {
  const game = new Chess(fenBefore);
  const side = game.turn();
  const before = balance(game, side);
  try {
    applyUci(game, move);
    for (const m of pv.slice(0, 2)) applyUci(game, m);
  } catch {
    return false;
  }
  return before - balance(game, side) >= 2;
}

/** Schlägt der Zug auf dem Feld zurück, auf dem der Gegner gerade gezogen/geschlagen hat? */
export function isRecapture(prevMove: string | undefined, fenBefore: string, move: string): boolean {
  if (!prevMove || move.slice(2, 4) !== prevMove.slice(2, 4)) return false;
  return !!new Chess(fenBefore).get(move.slice(2, 4) as Square);
}
