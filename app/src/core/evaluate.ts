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

/**
 * Bewertung mit Zwischenspeicher: höchstens eine Rechnung zur Zeit, und wartet schon eine, ersetzt die neue
 * Stellung sie (bei schnellem Ziehen zählt nur die neueste) – so bleibt Stockfish frei für die Drohungsanzeige.
 */
export function makeEvaluator(analyse: (fen: string) => Promise<EngineLine[]>): (fen: string) => Promise<Evaluation> {
  const cache = new Map<string, Promise<Evaluation>>();
  let busy = false;
  let waiting: { fen: string; resolve: (e: Evaluation) => void; reject: (e: Error) => void } | null = null;
  const run = (fen: string): Promise<Evaluation> => {
    busy = true;
    const p = analyse(fen).then(lines => evaluationFrom(lines, fen));
    p.catch(() => cache.delete(fen)).finally(() => {
      busy = false;
      const w = waiting;
      waiting = null;
      if (w) run(w.fen).then(w.resolve, w.reject);
    });
    return p;
  };
  return fen => {
    const hit = cache.get(fen);
    if (hit) return hit;
    if (!busy) {
      const p = run(fen);
      cache.set(fen, p);
      return p;
    }
    if (waiting) {
      cache.delete(waiting.fen);
      waiting.reject(new Error("übersprungen"));
    }
    const p = new Promise<Evaluation>((resolve, reject) => { waiting = { fen, resolve, reject }; });
    p.catch(() => cache.delete(fen));
    cache.set(fen, p);
    return p;
  };
}
