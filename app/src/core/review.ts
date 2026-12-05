/** Partieanalyse mit Stockfish: jede Stellung bewerten, jeden Zug einordnen (Design §9.4). */
import { Chess } from "chess.js";
import { gameAccuracy, moveAccuracy } from "./accuracy";
import { classify, isRecapture, isSacrifice, winChance, type Verdict } from "./classify";
import { ENGINE_VERSION } from "./engine";
import { epdOf } from "./ids";
import { sanOf, toGermanSan } from "./notation";
import type { Side } from "./types";
import type { EngineLine } from "./uci";

export interface Eval { cp?: number; mate?: number }
export interface MoveReview {
  ply: number; color: Side; uci: string; san: string; verdict: Verdict; loss: number; accuracy: number;
  best: string | null; bestSan: string | null; bestLine: string[];
  fenBefore: string; fenAfter: string;
  /** Bewertung nach dem Zug aus Sicht von Weiß; Matt auf dem Brett = { mate: 0 }. */
  evalWhite: Eval;
  /** Gewinnchance von Weiß nach dem Zug (0..1) für Balken und Verlauf. */
  whiteWin: number;
}
export interface Review { moves: MoveReview[]; accuracy: { white: number; black: number }; startWhiteWin: number; engineVersion: string }
export type Analyse = (fen: string) => Promise<EngineLine[]>;

const ERROR_VERDICTS: Verdict[] = ["mistake", "blunder", "miss"];

function stmWin(lines: EngineLine[], game: Chess): number {
  if (lines.length) return winChance(lines[0].cp, lines[0].mate);
  return game.isCheckmate() ? 0 : 0.5;
}

export async function reviewGame(pgn: string, analyse: Analyse, book: Set<string>, onProgress?: (fraction: number) => void): Promise<Review> {
  const game = new Chess();
  try {
    game.loadPgn(pgn);
  } catch {
    throw new Error("Die Partie lässt sich nicht lesen.");
  }
  const history = game.history({ verbose: true });
  if (!history.length) throw new Error("Die Partie lässt sich nicht lesen.");

  const replay = new Chess(history[0].before);
  const fens = [replay.fen()];
  for (const m of history) { replay.move(m.san); fens.push(replay.fen()); }

  const lines: EngineLine[][] = [];
  const wins: number[] = [];
  for (let i = 0; i < fens.length; i++) {
    const g = new Chess(fens[i]);
    lines[i] = g.isGameOver() ? [] : await analyse(fens[i]);
    wins[i] = stmWin(lines[i], g);
    onProgress?.((i + 1) / fens.length);
  }

  const moves: MoveReview[] = [];
  const accs: Record<Side, number[]> = { white: [], black: [] };
  let inBook = true;
  for (let i = 0; i < history.length; i++) {
    const m = history[i];
    const color: Side = m.color === "w" ? "white" : "black";
    const uci = m.from + m.to + (m.promotion ?? "");
    const best = lines[i][0]?.moves[0] ?? null;
    const winBest = lines[i].length ? wins[i] : 0.5;
    const winAfter = 1 - wins[i + 1];
    const loss = Math.max(0, winBest - winAfter);
    const isBest = best === uci;
    inBook = inBook && book.has(epdOf(fens[i + 1]));
    const second = lines[i][1];
    const verdict = classify({
      loss, isBest, book: inBook,
      secondLoss: second ? winBest - winChance(second.cp, second.mate) : undefined,
      sacrifice: isSacrifice(fens[i], uci, lines[i + 1][0]?.moves ?? []),
      winAfter,
      prevOpponentError: i > 0 && ERROR_VERDICTS.includes(moves[i - 1].verdict),
      recapture: isRecapture(i > 0 ? moves[i - 1].uci : undefined, fens[i], uci),
    });
    const accuracy = moveAccuracy(loss * 100, isBest || inBook);
    accs[color].push(accuracy);
    const after = new Chess(fens[i + 1]);
    const top = lines[i + 1][0];
    const whiteToMove = after.turn() === "w";
    const evalWhite: Eval = top
      ? (top.mate !== undefined ? { mate: whiteToMove ? top.mate : -top.mate } : { cp: whiteToMove ? top.cp : -(top.cp ?? 0) })
      : after.isCheckmate() ? { mate: 0 } : { cp: 0 };
    moves.push({
      ply: i + 1, color, uci, san: toGermanSan(m.san), verdict, loss, accuracy,
      best, bestSan: best ? sanOf(fens[i], best) : null, bestLine: lines[i][0]?.moves ?? [],
      fenBefore: fens[i], fenAfter: fens[i + 1], evalWhite,
      whiteWin: whiteToMove ? wins[i + 1] : 1 - wins[i + 1],
    });
  }
  const startWhiteWin = new Chess(fens[0]).turn() === "w" ? wins[0] : 1 - wins[0];
  return { moves, accuracy: { white: gameAccuracy(accs.white), black: gameAccuracy(accs.black) }, startWhiteWin, engineVersion: ENGINE_VERSION };
}
