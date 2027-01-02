/** Die besten Linien einer Stellung für die Anzeige unter dem Brett: Bewertung aus Sicht von Weiß, Züge in deutscher Kurzschreibweise. */
import { Chess } from "chess.js";
import { LINES } from "./config";
import type { AnalyseOptions } from "./engine";
import { evaluationFrom, type Evaluation } from "./evaluate";
import { formatMoves } from "./notation";
import type { EngineLine } from "./uci";

export interface TopLine extends Evaluation { /** Erster Zug und der Rest der Linie. */ first: string; rest: string }
/** end: Die Partie ist in dieser Stellung zu Ende, es gibt keine Linien. */
export interface TopLines { fen: string; depth: number; lines: TopLine[]; end?: "Matt" | "Remis" }

export function topLinesFrom(lines: EngineLine[], fen: string, depth: number): TopLines {
  return {
    fen, depth,
    lines: lines.slice(0, LINES.count).filter(l => l.moves.length).map(l => {
      const moves = l.moves.slice(0, LINES.plies);
      const first = formatMoves(moves.slice(0, 1), fen);
      return { ...evaluationFrom([l], fen), first, rest: formatMoves(moves, fen).slice(first.length).trim() };
    }),
  };
}

/** Beobachtet eine Stellung, bis `stop` gerufen wird. Meldet jeden genaueren Stand, zuletzt den fertigen. */
export type WatchLines = (fen: string, onUpdate: (t: TopLines) => void) => () => void;

export function makeWatchLines(analyse: (fen: string, opts: AnalyseOptions) => Promise<EngineLine[]>): WatchLines {
  const done = new Map<string, TopLines>();
  return (fen, onUpdate) => {
    const game = new Chess(fen);
    if (game.isGameOver()) {
      onUpdate({ fen, depth: 0, lines: [], end: game.isCheckmate() ? "Matt" : "Remis" });
      return () => undefined;
    }
    const hit = done.get(fen);
    if (hit) { onUpdate(hit); return () => undefined; }
    const abort = new AbortController();
    let latest: TopLines | null = null, shown = false;
    const show = (t: TopLines) => { if (!abort.signal.aborted) { shown = true; onUpdate(t); } };
    analyse(fen, {
      depth: LINES.depth, multipv: LINES.count, movetimeMs: LINES.movetimeMs, signal: abort.signal,
      onUpdate: (lines, depth) => {
        latest = topLinesFrom(lines, fen, depth);
        if (depth >= LINES.showFromDepth) show(latest);
      },
    }).then(() => {
      if (abort.signal.aborted || !latest) return;
      done.set(fen, latest);
      if (!shown) show(latest);
    }).catch(() => undefined);   // ohne Engine bleibt die Anzeige leer
    return () => abort.abort();
  };
}
