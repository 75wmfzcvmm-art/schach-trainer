/** Stufen einer Reise: erst kurze Linien, dann Varianten, dann Tiefe. Die Stufe steht als `level` an der Karte (generator/levels.py). */
import { Chess } from "chess.js";
import { applyUci } from "./ids";
import { byLength } from "./sessionPlan";
import type { CardState } from "./state";
import type { Card } from "./types";

export const LEVEL_NAMES = { 1: "Grundzüge", 2: "Varianten", 3: "Tiefe" } as const;
export type Level = keyof typeof LEVEL_NAMES;
/** „Stufe 1: Grundzüge“ */
export const levelText = (level: Level) => `Stufe ${level}: ${LEVEL_NAMES[level]}`;
/** Die nächste Stufe geht auf, wenn alle Grundkarten gesehen und so viele davon zuletzt nicht falsch waren. */
export const LEVEL_RIGHT_SHARE = 0.8;

const startsWith = (line: string[], start: string[]) => start.length <= line.length && start.every((m, i) => line[i] === m);
const isLine = (c: Card) => c.type === "line" && c.level !== undefined;
/** Alle Züge einer Linie ab der Grundstellung. */
const way = (c: Card) => [...(c.setupMove ? [c.setupMove] : []), ...c.solution];

/**
 * Lernstände, bei denen eine kurze Linie als gelernt gilt, sobald eine längere mit demselben Anfang geübt ist.
 * Nur berechnet, nie gespeichert – fällige Karten und Tageslimit rechnen mit den echten Ständen.
 */
export function withCovered(cards: Card[], states: Map<string, CardState>): Map<string, CardState> {
  const open = cards.filter(c => isLine(c) && !states.has(c.id));
  if (!open.length) return states;
  const seen = cards.filter(c => isLine(c) && states.has(c.id));
  const out = new Map(states);
  for (const c of open) {
    const best = seen.filter(l => l.entry === c.entry && startsWith(way(l), way(c)))
      .map(l => states.get(l.id)!).sort((a, b) => b.stability - a.stability)[0];
    if (best) out.set(c.id, best);
  }
  return out;
}

/** Reihenfolge innerhalb einer Stufe: kürzeste zuerst, bei gleicher Länge der Anfang, zu dem die meisten Linien gehören. */
export function levelCompare(cards: Card[]): (a: Card, b: Card) => number {
  const lines = cards.filter(isLine);
  const shortest = new Map<string, number>();
  for (const l of lines) shortest.set(l.entry, Math.min(shortest.get(l.entry) ?? Infinity, l.solution.length));
  const start = (c: Card) => `${c.entry} ${c.setupMove ?? ""} ${c.solution.slice(0, shortest.get(c.entry)).join(" ")}`;
  const count = new Map<string, number>();
  for (const l of lines) count.set(start(l), (count.get(start(l)) ?? 0) + 1);
  const common = (c: Card) => isLine(c) ? count.get(start(c)) ?? 0 : 0;
  return (a, b) => byLength(a, b) || common(b) - common(a);
}

/** So viele eigene Züge bleiben mindestens übrig, wenn das Brett den bekannten Anfang spielt. */
const MIN_NEW_MOVES = 2;

/**
 * Neue Linie, deren Anfang schon bekannt ist: Das Brett spielt ihn als Vorspiel, gefragt sind nur die neuen Züge.
 * Gleiche ID, also derselbe Lernstand; beim Wiederholen kommt wieder die ganze Linie.
 */
export function withKnownStart(card: Card, cards: Card[], states: Map<string, CardState>): Card {
  if (!isLine(card) || card.history.length || states.has(card.id)) return card;
  let same = 0;
  for (const l of cards) {
    if (!isLine(l) || l.entry !== card.entry || l.setupMove !== card.setupMove || !states.has(l.id)) continue;
    let k = 0;
    while (k < card.solution.length && card.solution[k] === l.solution[k]) k++;
    same = Math.max(same, k);
  }
  // Der Gegnerzug, der vom Bekannten abweicht, gehört noch zum Vorspiel: Gefragt ist die Antwort darauf.
  const known = Math.min(same + (same % 2), card.solution.length - (2 * MIN_NEW_MOVES - 1));
  if (known < 2) return card;
  const before = [...(card.setupMove ? [card.setupMove] : []), ...card.solution.slice(0, known)];
  const setupMove = before.pop()!;
  const game = new Chess(card.fen);
  for (const m of before) applyUci(game, m);
  return { ...card, fen: game.fen(), history: before, setupMove, solution: card.solution.slice(known), playable: card.playable.slice(known / 2) };
}
