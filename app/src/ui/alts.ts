// Auch gute Züge je Karte: zweit- und drittbester Zug (notes/<slug>.alts.json, erzeugt von generator/alts.py).
import type { Card } from "../core/types";
import { numberedMoves } from "../core/explainMoves";
import { getPublicJson } from "../data/packs";
import type { Arrow, WalkStep } from "./explainWalk";
import { playOut } from "./explainWalk";

/** `step` = der wievielte eigene Zug (ab 0), `equal` = genauso gut wie die Lösung (sonst fast so gut). */
export interface Alt { step: number; move: string; equal: boolean; text: string }
export type Alts = Map<string, Alt[]>;
export const MAX_ALTS = 2;

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isAlt = (x: unknown): x is Alt => isObj(x) && Number.isInteger(x.step) && (x.step as number) >= 0
  && typeof x.move === "string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(x.move)
  && typeof x.equal === "boolean" && typeof x.text === "string" && x.text.trim() !== "";

/** Prüft die Datei; kaputte Einträge fallen weg. */
export function parseAlts(x: unknown): Alts {
  const out: Alts = new Map();
  if (!isObj(x) || x.version !== 1 || !isObj(x.cards)) return out;
  for (const [id, list] of Object.entries(x.cards)) {
    const good = Array.isArray(list) ? list.filter(isAlt).slice(0, MAX_ALTS) : [];
    if (good.length) out.set(id, good);
  }
  return out;
}

/** Fehlt die Datei oder ist sie kaputt, bleibt die Erklärung wie bisher. */
export async function loadAlts(slug: string): Promise<Alts> {
  try { return parseAlts(await getPublicJson(`notes/${slug}.alts.json`)); } catch { return new Map(); }
}

export const altTitle = (a: Alt) => (a.equal ? "Genauso gut" : "Fast so gut");

/** Je guter Alternative ein Schritt: Das Brett geht zu der Stellung zurück und spielt den Zug. */
export function altWalk(card: Pick<Card, "history" | "setupMove" | "solution" | "playable">, alts: Alt[]): WalkStep[] {
  return alts.flatMap(a => {
    // Passt der Zug nicht (mehr) zur Karte, lieber weglassen.
    if (!card.playable[a.step]?.includes(a.move) || a.move === card.solution[2 * a.step]) return [];
    const line = [...card.history, ...(card.setupMove ? [card.setupMove] : []), ...card.solution.slice(0, 2 * a.step)];
    const one = playOut(line, [a.move]);
    if (!one) return [];
    // Nennt der Text auch die nächsten Züge („Nach 6.a4 und 6…exd4 spielst du 7.cxd4“), spielt das Brett sie mit.
    const named = numberedMoves(one[0], a.text);
    const play = named[0] === a.move ? named : [a.move];
    const arrows = play.map((m, i): Arrow => ({ from: m.slice(0, 2), to: m.slice(2, 4), color: i % 2 ? "blue" : "green" }));
    return [{ title: altTitle(a), text: a.text, fen: one[0], arrows, focus: [play.at(-1)!.slice(2, 4)], alt: true, line, play, fens: playOut(line, play)! }];
  });
}
