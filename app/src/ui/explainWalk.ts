import { Chess } from "chess.js";
import { movesInText, squaresInText } from "../core/explainMoves";
import type { Card } from "../core/types";

export type Arrow = { from: string; to: string; color: "red" | "green" | "blue" };
export type WalkStep = { title: string; text: string; fen: string; arrows: Arrow[]; focus: string[] };

const PARTS = [["why", "Warum", "green"], ["threat", "Was droht", "red"], ["caution", "Vorsicht", "red"], ["gain", "Was du davon hast", "green"]] as const;

/** Stellungen der Aufgabe: vor dem Lösungszug und nach jedem Zug der Lösung. */
function positions(taskFen: string, solution: string[]): string[] {
  const out = [taskFen];
  try {
    const c = new Chess(taskFen);
    for (const m of solution) { c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); out.push(c.fen()); }
  } catch { /* Rest der Lösung passt nicht: bis hier reicht */ }
  return out;
}

/** Erklärung Schritt für Schritt: je Teil die Stellung, in der seine Züge spielen, und Pfeile dafür.
 *  Der erste Zug eines Teils in der Farbe des Teils (Gefahr rot, gut grün), Folgezüge blau. */
export function buildWalk(taskFen: string, solution: string[], parts: NonNullable<Card["explainParts"]>): WalkStep[] {
  const fens = positions(taskFen, solution);
  return PARTS.filter(([k]) => parts[k]).map(([k, title, color]) => {
    const text = parts[k]!;
    const hit = fens.map(fen => ({ fen, moves: movesInText(fen, text) })).find(h => h.moves.length) ?? { fen: fens.at(-1)!, moves: [] };
    const arrows = hit.moves.map((m, i): Arrow => ({ from: m.slice(0, 2), to: m.slice(2, 4), color: i === 0 ? color : "blue" }));
    const last = hit.moves.at(-1);
    const focus = [...squaresInText(text), ...(last ? [last.slice(2, 4)] : [])];
    return { title, text, fen: hit.fen, arrows, focus: [...new Set(focus)] };
  });
}
