/**
 * Lange Eröffnungslinien in kurze Abschnitte teilen, damit eine Karte eine kurze Aufgabe bleibt.
 * Jeder Abschnitt spielt die Züge davor automatisch vor und kommt erst, wenn der vorige gelernt ist.
 */
import { Chess } from "chess.js";
import { applyUci } from "./ids";
import type { Card } from "./types";

export const MAX_OWN_MOVES_PER_PART = 3;

const ownMoveCount = (solution: string[]) => Math.ceil(solution.length / 2);

/** n eigene Züge gleichmäßig auf möglichst wenige Abschnitte verteilen, größere zuerst (10 → 3, 3, 2, 2). */
function partSizes(n: number): number[] {
  const parts = Math.ceil(n / MAX_OWN_MOVES_PER_PART);
  const base = Math.floor(n / parts);
  return Array.from({ length: parts }, (_, i) => base + (i < n % parts ? 1 : 0));
}

/** Stabile 12-stellige Hex-ID; der erste Abschnitt behält die ID der Linie (und damit den Lernstand). */
const partId = (lineId: string, index: number) =>
  index === 0 ? lineId : `${lineId.slice(0, 10)}${index.toString(16).padStart(2, "0")}`;

function fenAfter(moves: string[]): string {
  const game = new Chess();
  for (const m of moves) applyUci(game, m);
  return game.fen();
}

function splitLine(card: Card): Card[] {
  const sizes = partSizes(ownMoveCount(card.solution));
  if (sizes.length < 2) return [card];
  const lead = card.setupMove ? [card.setupMove] : [];
  const parts: Card[] = [];
  let ownDone = 0;
  sizes.forEach((size, i) => {
    const start = ownDone * 2;                       // Index des ersten eigenen Zugs dieses Abschnitts
    const end = i === sizes.length - 1 ? card.solution.length : start + size * 2 - 1;
    const history = i === 0 ? card.history : [...card.history, ...lead, ...card.solution.slice(0, start - 1)];
    const { explain, ...rest } = card;
    parts.push({
      ...rest,
      id: partId(card.id, i),
      fen: i === 0 ? card.fen : fenAfter(history),
      history,
      setupMove: i === 0 ? card.setupMove : card.solution[start - 1],
      solution: card.solution.slice(start, end),
      playable: card.playable.slice(ownDone, ownDone + size),
      ...(i > 0 ? { after: parts[i - 1].id } : {}),
      ...(i === sizes.length - 1 && explain !== undefined ? { explain } : {}),
    });
    ownDone += size;
  });
  return parts;
}

/** Linien mit mehr als MAX_OWN_MOVES_PER_PART eigenen Zügen werden zu Abschnitten; alles andere bleibt unverändert. */
export function splitLines(cards: Card[]): Card[] {
  return cards.flatMap(c => (c.type === "line" ? splitLine(c) : [c]));
}
