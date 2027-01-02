/** Hilfsfunktionen und Konstanten fürs Training. */
import { Chess } from "chess.js";
import { REPLAY_MS, REPLAY_TOTAL_MS } from "../../../core/config";
import { movesInText, squaresInText } from "../../../core/explainMoves";
import type { Card } from "../../../core/types";
import type { BlitzPunkt } from "../../components/BlitzFlug";
import { cell } from "../../components/boardModel";
import type { Arrow, WayFrame } from "../../explainWalk";

export const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Kurze Wege in lesbarem Tempo, lange schneller – zusammen etwa 6 s. */
export const replayStepMs = (n: number, base = REPLAY_MS, total = REPLAY_TOTAL_MS) => Math.min(base, total / Math.max(1, n));
/** Pausen je Zug beim Vorspielen: die bekannten Anfangszüge zügiger, die letzten zwei (was gerade passiert ist) in Ruhe. */
const CALM_PLIES = 2, EARLY_FACTOR = 0.6;
export function replaySteps(n: number, base = REPLAY_MS, total = REPLAY_TOTAL_MS): number[] {
  const calm = Math.min(n, CALM_PLIES), early = n - calm;
  const fast = Math.min(base * EARLY_FACTOR, Math.max(0, total - calm * base) / Math.max(1, early));
  return Array.from({ length: n }, (_, i) => (i < early ? Math.floor(fast) : base));
}

/** Pausen vor jedem Bild auf dem Weg zum Plan: zurück flott (höchstens gut 2 s), vor wie beim Vorspielen (höchstens etwa 6 s). */
export function wayTimes(way: WayFrame[], base = REPLAY_MS): number[] {
  const back = way.filter(f => f.back).length;
  const forth = replaySteps(way.length - back, base, base * 7.5);
  const quick = Math.min(base * 0.32, (base * 2.6) / Math.max(1, back));
  // Vor dem ersten Bild kurz warten, damit man Gambis Satz mitbekommt.
  return way.map((f, i) => Math.round(i === 0 ? base : f.back ? quick : forth[i - back]));
}

/** Zugmöglichkeiten der Seite am Zug – für das freie Weiterziehen nach dem Lösen. */
export function freeDests(fen: string): { color: "white" | "black"; dests: Map<string, string[]> } | null {
  const g = new Chess(fen);
  if (g.isGameOver()) return null;
  const dests = new Map<string, string[]>();
  for (const m of g.moves({ verbose: true })) dests.set(m.from, [...(dests.get(m.from) ?? []), m.to]);
  return { color: g.turn() === "w" ? "white" : "black", dests };
}

/** Freies Weiterziehen ab einer Stellung: je Zug die Stellung davor, damit „Zug zurück“ und „vorher → jetzt“ gehen. */
export interface FreePlay { fen: string; last: [string, string]; steps: { fen: string; uci: string }[] }

export function playFree(fen: string, from: string, to: string, before: FreePlay | null): { free: FreePlay; capture: boolean } | null {
  const g = new Chess(fen);
  try {
    const m = g.move({ from, to, promotion: "q" });
    const steps = before?.fen === fen ? before.steps : [];
    return { free: { fen: g.fen(), last: [from, to], steps: [...steps, { fen, uci: m.from + m.to + (m.promotion ?? "") }] }, capture: Boolean(m.captured) };
  } catch { return null; }
}

/** Letzten freien Zug zurücknehmen; null: wieder in der Karte. */
export function backFree(free: FreePlay): FreePlay | null {
  const steps = free.steps.slice(0, -1), last = steps.at(-1);
  return last ? { fen: free.steps.at(-1)!.fen, last: [last.uci.slice(0, 2), last.uci.slice(2, 4)], steps } : null;
}

export function after(fen: string, uci: string): { fen: string; capture: boolean } {
  const g = new Chess(fen);
  const move = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  const capture = !!move.captured;
  return { fen: g.fen(), capture };
}

/** Bildschirmpunkte für den Blitzflug: Mitte des Zielfelds → Mitte des Guthabens oben; null ohne Layout. */
export function blitzPunkte(square: string | undefined, seite: Card["side"]): { from: BlitzPunkt; to: BlitzPunkt } | null {
  if (!square || typeof document === "undefined") return null;
  const brett = document.querySelector<HTMLElement>(".train__brett");
  const konto = document.querySelector<HTMLElement>(".train__konto");
  if (!brett || !konto) return null;
  const b = brett.getBoundingClientRect();
  const k = konto.getBoundingClientRect();
  if (!b.width || !b.height || !k.width || !k.height) return null;
  const { col, row } = cell(square, seite);
  const from = { x: b.left + (col + 0.5) * (b.width / 8), y: b.top + (row + 0.5) * (b.height / 8) };
  const to = { x: k.left + k.width / 2, y: k.top + k.height / 2 };
  if ((from.x === 0 && from.y === 0) || (to.x === 0 && to.y === 0)) return null;
  return { from, to };
}

/** Pfeile und Felder aus einem Erklärtext: Züge erst in der aktuellen Stellung, sonst in der Aufgabe. */
export function marksFromText(text: string, currentFen: string, taskFen: string): { arrows: Arrow[]; focus: string[] } | null {
  const here = movesInText(currentFen, text);
  const moves = here.length ? here : movesInText(taskFen, text);
  const arrows = moves.map((m, i): Arrow => ({ from: m.slice(0, 2), to: m.slice(2, 4), color: i === 0 ? "green" : "blue" }));
  const last = moves.at(-1);
  const focus = [...new Set([...squaresInText(text), ...(last ? [last.slice(2, 4)] : [])])];
  return arrows.length || focus.length ? { arrows, focus } : null;
}

export const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
