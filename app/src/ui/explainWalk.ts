import { Chess } from "chess.js";
import { movesInText, squaresInText } from "../core/explainMoves";
import type { Card } from "../core/types";
import type { Plan } from "./variants";

export type Arrow = { from: string; to: string; color: "red" | "green" | "blue" };
export type WalkStep = { title: string; text: string; fen: string; arrows: Arrow[]; focus: string[]; plan?: boolean };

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
    // Nennt der Text eine Zugnummer („7.Sxe5“, „6…Sxd8“), zuerst die Stellung mit dieser Nummer und Seite am Zug.
    const num = /(\d+)\s*(\.{3}|…|\.)/.exec(text);
    const fits = (fen: string) => !num || (fen.split(" ")[5] === num[1] && fen.split(" ")[1] === (num[2] === "." ? "w" : "b"));
    const ordered = [...fens.filter(fits), ...fens.filter(f => !fits(f))];
    const hit = ordered.map(fen => ({ fen, moves: movesInText(fen, text) })).find(h => h.moves.length) ?? { fen: fens.at(-1)!, moves: [] };
    const arrows = hit.moves.map((m, i): Arrow => ({ from: m.slice(0, 2), to: m.slice(2, 4), color: i === 0 ? color : "blue" }));
    const last = hit.moves.at(-1);
    const focus = [...squaresInText(text), ...(last ? [last.slice(2, 4)] : [])];
    return { title, text, fen: hit.fen, arrows, focus: [...new Set(focus)] };
  });
}

/** Mittelspiel am Brett: je Plan ein Schritt mit Beispielstellung, grünen Pfeilen und Ringen. */
export function planWalk(plans: Plan[]): WalkStep[] {
  return plans.flatMap(p => {
    const c = new Chess();
    try { for (const m of p.zuege) c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); } catch { return []; }
    const arrows = p.pfeile.map((m): Arrow => ({ from: m.slice(0, 2), to: m.slice(2, 4), color: "green" }));
    return [{ title: p.titel, text: `${p.merksatz} ${p.text}`, fen: c.fen(), arrows, focus: p.ringe, plan: true }];
  });
}
