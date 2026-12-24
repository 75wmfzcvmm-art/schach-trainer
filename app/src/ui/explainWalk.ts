import { Chess } from "chess.js";
import { movesInText, squaresInText } from "../core/explainMoves";
import type { Card } from "../core/types";
import type { Plan } from "./variants";

export type Arrow = { from: string; to: string; color: "red" | "green" | "blue" };
export type WalkStep = { title: string; text: string; fen: string; arrows: Arrow[]; focus: string[]; plan?: boolean;
  /** Nur Pläne: Züge ab Grundstellung bis zur Stellung, damit das Brett dorthin ziehen kann. */
  line?: string[] };
/** Zugfolge auf dem Brett: Anfangsstellung und Züge. */
export type Line = { start: string; moves: string[] };
/** Ein Bild auf dem Weg zur Plan-Stellung: Stellung, letzter Zug und die Züge bis hierher. */
export type WayFrame = { fen: string; last?: string; moves: string[]; back: boolean; capture: boolean };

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
    return [{ title: p.titel, text: `${p.merksatz} ${p.text}`, fen: c.fen(), arrows, focus: p.ringe, plan: true, line: p.zuege }];
  });
}

/** Alle Stellungen einer Zugfolge (Anfang zuerst) und ob der Zug dorthin schlug; bricht bei einem unmöglichen Zug ab. */
function trail({ start, moves }: Line): { fen: string; capture: boolean }[] {
  const c = new Chess(start), out = [{ fen: c.fen(), capture: false }];
  try {
    for (const m of moves) {
      const r = c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
      out.push({ fen: c.fen(), capture: !!r.captured });
    }
  } catch { /* bis hier reicht */ }
  return out;
}
/** Letzte Stellung einer Zugfolge. */
export const fenOf = (line: Line) => trail(line).at(-1)!.fen;
/** Gleiche Stellung ohne die Zugzähler. */
const same = (fen: string) => fen.split(" ").slice(0, 4).join(" ");

/**
 * Weg von der Stellung auf dem Brett zu einer anderen Zugfolge: Züge zurück bis zur letzten gemeinsamen Stellung
 * (auch bei anderer Zugreihenfolge), dann die neuen Züge vor. Der kürzeste Weg gewinnt; leer ohne gemeinsame Stellung.
 */
export function wayTo(from: Line, to: Line): WayFrame[] {
  const a = trail(from), b = trail(to);
  if (b.length <= to.moves.length) return [];
  const at = new Map(b.map((p, j) => [same(p.fen), j]));
  let best: { i: number; j: number } | null = null;
  a.forEach((p, i) => {
    const j = at.get(same(p.fen));
    // Bei gleicher Länge lieber weniger zurücknehmen (größeres i).
    if (j !== undefined && (!best || i + j >= best.i + best.j)) best = { i, j };
  });
  if (!best) return [];
  const { i, j } = best as { i: number; j: number };
  const out: WayFrame[] = [];
  for (let k = a.length - 2; k >= i; k--) out.push({ fen: a[k].fen, last: from.moves[k - 1], moves: from.moves.slice(0, k), back: true, capture: false });
  for (let k = j + 1; k < b.length; k++) out.push({ fen: b[k].fen, last: to.moves[k - 1], moves: to.moves.slice(0, k), back: false, capture: b[k].capture });
  return out;
}

/** Was Gambi unterwegs sagt. */
export function wayText(way: WayFrame[]): string {
  if (!way.some(f => f.back)) return "So geht es weiter:";
  return way.some(f => !f.back) ? "Erst ein paar Züge zurück, dann geht es so weiter:" : "Dafür gehen wir ein paar Züge zurück:";
}
