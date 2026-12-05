/** Stabile Karten-IDs, identisch zu generator/ids.py (Design §7.1.6). */
import { Chess } from "chess.js";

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
