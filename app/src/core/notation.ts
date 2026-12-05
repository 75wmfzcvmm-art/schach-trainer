import { Chess } from "chess.js";

const PIECES: Record<string, string> = { K: "K", Q: "D", R: "T", B: "L", N: "S" };

export function toGermanSan(san: string): string {
  return san.replace(/^[KQRBN]/, p => PIECES[p]).replace(/=([QRBN])/, (_, p) => `=${PIECES[p]}`);
}

/** „1. e4 e5 2. Sf3“; beginnt die Folge mit Schwarz: „12… Lxf7“. */
export function formatMoves(moves: string[], startFen?: string): string {
  const game = new Chess(startFen);
  const parts: string[] = [];
  for (const m of moves) {
    const white = game.turn() === "w";
    const n = game.moveNumber();
    const move = game.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
    if (white) parts.push(`${n}. ${toGermanSan(move.san)}`);
    else parts.push(parts.length ? toGermanSan(move.san) : `${n}… ${toGermanSan(move.san)}`);
  }
  return parts.join(" ");
}

export function sanOf(fen: string, uci: string): string {
  const game = new Chess(fen);
  return toGermanSan(game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san);
}
