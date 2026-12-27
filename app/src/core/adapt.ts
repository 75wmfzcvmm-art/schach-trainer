import { DEFAULT_SETTINGS } from "./settings";
import type { Card } from "./types";

/** Was sich je Lerntempo ändert (Design „Unsichtbare Anpassung“, Teil 3). Alle Werte sind erste Schätzungen. */
export type Tempo = "calm" | "medium" | "fast";

export const ADAPT = {
  calm: { newFactor: 0.6, failRatio: 0.10, startHintAfter: 1, targetHintAfter: 2, revealAfter: 2 },
  medium: { newFactor: 1, failRatio: 0.15, startHintAfter: 1, targetHintAfter: Infinity, revealAfter: 3 },
  fast: { newFactor: 1.3, failRatio: 0.25, startHintAfter: 2, targetHintAfter: Infinity, revealAfter: 3 },
} as const;
/** Ab so vielen Wiederholungen am Tag gibt es keine neuen Karten, sonst wächst der Stapel immer weiter. */
export const DUE_LIMIT: Record<Tempo, number> = { calm: 20, medium: 40, fast: Infinity };

export function newCardsPerDay(setting: number, tempo: Tempo): number {
  return setting === 0 ? 0 : Math.max(1, Math.round(setting * ADAPT[tempo].newFactor));
}

export function trickShare(setting: number, tempo: Tempo): number {
  return Math.abs(setting - DEFAULT_SETTINGS.failRatio) < 1e-6 ? ADAPT[tempo].failRatio : setting;
}

/** Jede dritte neue Karte bleibt ohne Sofort-Hilfe, sonst ließe sich das Lerntempo nicht mehr messen. */
export function isControlCard(id: string): boolean {
  return [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 3 === 0;
}

/** Neue Linien zeigt Gambi erst einmal vor: Sechs, sieben nie gesehene Züge kann niemand raten. Fallen und Motive bleiben Rätsel. */
export function showFirst(card: Card, isNew: boolean): boolean {
  return isNew && card.type === "line" && card.works;
}

export function hintFromStart(o: { card: Card; tempo: Tempo; isNew: boolean; firstPass: boolean; struggling: boolean }): boolean {
  if (o.card.type === "motif" || o.tempo === "fast") return false;
  if (o.tempo === "calm" && o.isNew && o.firstPass && o.card.type !== "my_mistake")
    return !isControlCard(o.card.id);
  return o.struggling;
}

export function hintSquares(move: string, stepMistakes: number, fromStart: boolean, tempo: Tempo): string[] {
  const rules = ADAPT[tempo];
  const squares: string[] = [];
  if (fromStart || stepMistakes >= rules.startHintAfter) squares.push(move.slice(0, 2));
  if (stepMistakes >= rules.targetHintAfter) squares.push(move.slice(2, 4));
  return squares;
}
