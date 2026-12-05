import { Chess } from "chess.js";
import type { Analyzer, EngineLine } from "./analysis";
import { baseVerdict, gameAccuracy, moveAccuracy, winChance, type Evaluation, type Verdict } from "./classify";

export interface MoveReview {
  ply: number;
  fenBefore: string;
  uci: string;
  san: string;
  mover: "white" | "black";
  verdict: Verdict;
  loss: number;
  best: string;
  bestSan: string;
  winBefore: number;
  winAfter: number;
  /** Bewertung nach dem Zug aus Sicht des Ziehenden. */
  evalAfter: Evaluation;
}

export interface GameReview {
  moves: MoveReview[];
  accuracy: { white: number; black: number };
}

/** Stellung ohne Zugzähler: Figuren, Zugrecht, Rochade, en passant. */
export const epd = (fen: string) => fen.split(" ").slice(0, 4).join(" ");

export const bookFenSet = (openings: { fen: string }[]) => new Set(openings.map(o => epd(o.fen)));

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** Materialbilanz aus Sicht von `color`. */
function balance(fen: string, color: "w" | "b"): number {
  let sum = 0;
  for (const row of new Chess(fen).board()) for (const sq of row) {
    if (sq) sum += (sq.color === color ? 1 : -1) * VALUE[sq.type];
  }
  return sum;
}

function sanOf(fen: string, uci: string): string {
  try {
    return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
  } catch {
    return uci;
  }
}

function applyUci(fen: string, uci: string): string | null {
  try {
    const b = new Chess(fen);
    b.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return b.fen();
  } catch {
    return null;
  }
}

const flip = (e: Evaluation): Evaluation => ({ cp: e.cp === null ? null : -e.cp, mate: e.mate === null ? null : -e.mate });

/** Endstellung: Bewertung aus Sicht der Seite am Zug, ohne Engine. */
function terminalEval(b: Chess): Evaluation | null {
  if (b.isCheckmate()) return { cp: null, mate: -1 };
  if (b.isDraw() || b.isStalemate()) return { cp: 0, mate: null };
  return null;
}

/** Analysiert eine Partie Zug für Zug und bewertet jeden Zug angelehnt an chess.com. */
export async function reviewGame(
  pgn: string, eng: Analyzer, bookFens: Set<string>,
  onProgress?: (done: number, total: number) => void,
): Promise<GameReview> {
  const game = new Chess();
  try {
    game.loadPgn(pgn);
  } catch {
    return { moves: [], accuracy: { white: 100, black: 100 } };
  }
  const history = game.history({ verbose: true });
  if (!history.length) return { moves: [], accuracy: { white: 100, black: 100 } };

  const fens = [history[0].before, ...history.map(m => m.after)];
  const lines: (EngineLine[] | null)[] = [];
  const evals: Evaluation[] = [];
  const total = fens.filter(f => terminalEval(new Chess(f)) === null).length;
  let done = 0;
  for (const fen of fens) {
    const term = terminalEval(new Chess(fen));
    if (term) { lines.push(null); evals.push(term); continue; }
    const ls = await eng.analyseMulti(fen, 12, 2);
    lines.push(ls);
    evals.push(ls[0] ? { cp: ls[0].cp, mate: ls[0].mate } : { cp: 0, mate: null });
    onProgress?.(++done, total);
  }

  const moves: MoveReview[] = [];
  const accs: Record<"white" | "black", number[]> = { white: [], black: [] };
  let inBook = true;
  history.forEach((m, i) => {
    const mover = m.color === "w" ? "white" : "black";
    const uci = m.from + m.to + (m.promotion ?? "");
    const before = lines[i] ?? [];
    const bestLine = before[0];
    const winBefore = winChance(evals[i]);
    const evalAfter = flip(evals[i + 1]);
    const winAfter = winChance(evalAfter);
    const isBest = bestLine?.move === uci;
    const loss = isBest ? 0 : Math.max(0, winBefore - winAfter);
    let verdict = baseVerdict(loss, isBest);

    inBook = inBook && bookFens.has(epd(m.after));
    if (inBook) {
      verdict = "book";
    } else if (loss <= 0.02 && winAfter >= 0.5 && isSacrifice(m.before, m.after, lines[i + 1], m.color)) {
      verdict = "brilliant";
    } else if (isBest && before[1] && winBefore - winChance(before[1]) >= 0.1) {
      verdict = "great";
    } else if ((verdict === "mistake" || verdict === "blunder") && moves.length) {
      const prev = moves[moves.length - 1].verdict;
      if (prev === "mistake" || prev === "blunder" || prev === "miss") verdict = "miss";
    }

    accs[mover].push(moveAccuracy(winBefore * 100, winAfter * 100));
    moves.push({
      ply: i + 1, fenBefore: m.before, uci, san: m.san, mover, verdict, loss,
      best: bestLine?.move ?? uci, bestSan: bestLine ? sanOf(m.before, bestLine.move) : m.san,
      winBefore, winAfter, evalAfter,
    });
  });
  return { moves, accuracy: { white: gameAccuracy(accs.white), black: gameAccuracy(accs.black) } };
}

/**
 * Opfer: nach der besten Antwort des Gegners UND deinem besten Folgezug (z. B. Zurückschlagen)
 * stehst du materiell ≥ 2 Bauerneinheiten schlechter als vorher. Ein Abtausch ist damit kein Opfer.
 */
function isSacrifice(before: string, after: string, replyLines: EngineLine[] | null, color: "w" | "b"): boolean {
  const pv = replyLines?.[0]?.pv ?? [];
  const reply = pv[0];
  if (!reply) return false;
  const afterReply = applyUci(after, reply);
  if (!afterReply) return false;
  const followUp = pv[1] ? applyUci(afterReply, pv[1]) : null;
  return balance(before, color) - balance(followUp ?? afterReply, color) >= 2;
}
