/** Stabile Karten-IDs, identisch zu generator/ids.py (Design §7.1.6). */
import { Chess, type Square } from "chess.js";

async function sha(...parts: string[]): Promise<string> {
  const data = new TextEncoder().encode(parts.join("|"));
  const digest = await crypto.subtle.digest("SHA-1", data);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 12);
}

/** EPD wie python-chess: en passant nur, wenn ein Schlag dorthin wirklich möglich ist. */
export function epdOf(fen: string): string {
  const [board, turn, castling, ep] = fen.trim().split(/\s+/);
  let epField = "-";
  if (ep && ep !== "-") {
    const possible = new Chess(fen).moves({ verbose: true }).some(m => m.isEnPassant() && m.to === ep);
    if (possible) epField = ep;
  }
  return [board, turn, castling || "-", epField].join(" ");
}

export function applyUci(game: Chess, uci: string): void {
  game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
}

export function taskEpd(fen: string, setupMove: string | null): string {
  const game = new Chess(fen);
  if (setupMove) applyUci(game, setupMove);
  return epdOf(game.fen());
}

export const cardId = (type: string, epd: string, firstMove: string) => sha(type, epd, firstMove);
/** Linie: alle Züge ab Grundstellung (Vorzug + Lösung). */
export const lineId = (moves: string[]) => sha("line", ...moves);
export const mistakeId = (epd: string) => sha("my_mistake", epd);

const ROOK_CASTLE: Record<string, string> = { e1h1: "e1g1", e1a1: "e1c1", e8h8: "e8g8", e8a8: "e8c8" };

/** Rochade in der Lichess-Schreibweise „König schlägt eigenen Turm“ (e1h1) auf Standard-UCI (e1g1) bringen. */
export function normalizeCastling(fen: string, uci: string): string {
  const target = ROOK_CASTLE[uci];
  if (!target) return uci;
  const g = new Chess(fen);
  const king = g.get(uci.slice(0, 2) as Square);
  const rook = g.get(uci.slice(2, 4) as Square);
  return king?.type === "k" && rook?.type === "r" && rook.color === king.color ? target : uci;
}

/** Zugfolge ab `fen` mit normalisierten Rochaden. */
export function normalizeLine(fen: string, moves: string[]): string[] {
  const g = new Chess(fen);
  return moves.map(m => { const n = normalizeCastling(g.fen(), m); applyUci(g, n); return n; });
}
