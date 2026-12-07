/** Bewertung einer Stellung für den Balken neben dem Brett – aus Sicht von Weiß, je Stellung nur einmal gerechnet. */
import { Chess } from "chess.js";
import { evalText } from "./analysisNav";
import { winChance } from "./classify";
import type { EngineLine } from "./uci";

export interface Evaluation { whiteWin: number; text: string }

export function evaluationFrom(lines: EngineLine[], fen: string): Evaluation {
  const game = new Chess(fen);
  const whiteToMove = game.turn() === "w";
  if (game.isCheckmate()) return { whiteWin: whiteToMove ? 0 : 1, text: "#" };
  if (!lines.length || game.isDraw() || game.isStalemate()) return { whiteWin: 0.5, text: evalText({ cp: 0 }) };
  const { cp, mate } = lines[0];
  const stm = winChance(cp, mate);
  const flip = (v?: number) => (v === undefined ? undefined : whiteToMove ? v : -v);
  return { whiteWin: whiteToMove ? stm : 1 - stm, text: evalText({ cp: flip(cp), mate: flip(mate) }) };
}

export function makeEvaluator(analyse: (fen: string) => Promise<EngineLine[]>): (fen: string) => Promise<Evaluation> {
  const cache = new Map<string, Promise<Evaluation>>();
  return fen => {
    let hit = cache.get(fen);
    if (!hit) {
      hit = analyse(fen).then(lines => evaluationFrom(lines, fen));
      hit.catch(() => cache.delete(fen));
      cache.set(fen, hit);
    }
    return hit;
  };
}
