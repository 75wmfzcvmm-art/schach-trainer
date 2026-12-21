import { Chess } from "chess.js";
import type { CardType } from "../../../core/types";

/**
 * Feld, auf dem die Falle zuschnappt: die letzte Figur, die ein eigener Zug schlägt;
 * sonst bei Schach das Feld des gegnerischen Königs; sonst das Zielfeld des ersten eigenen Zugs.
 * Die Lösung wird als UCI-Züge übergeben, eigene Züge sind die mit dem Seitenrecht aus taskFen.
 */
export function trapSquare(taskFen: string, solution: string[]): string {
  const g = new Chess(taskFen);
  const own = g.turn();
  let capture: string | null = null;
  let firstTo: string | null = null;
  for (const uci of solution) {
    const isOwn = g.turn() === own;
    const m = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] ?? "q" });
    if (isOwn) {
      firstTo ??= m.to;
      if (m.captured) capture = m.to;
    }
  }
  if (capture) return capture;
  if (g.inCheck()) {
    for (const row of g.board()) for (const p of row) {
      if (p && p.type === "k" && p.color === g.turn()) return p.square;
    }
  }
  return firstTo ?? "a1";
}

/** Falle schnappt nur bei gelöster Falle zu: nicht geübt, Lösung nicht gezeigt. */
export function istFalleMoment(type: CardType, geuebt: boolean, loesungGezeigt: boolean): boolean {
  return type === "trap_punish" && !geuebt && !loesungGezeigt;
}

/** Gleitdauer des lösenden Zugs bei einer Falle (statt der Zuggeschwindigkeit). */
export const FALLE_GLEIT_MS = 450;
