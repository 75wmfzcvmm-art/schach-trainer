import type { CardState } from "./state";
import type { Card } from "./types";

/** Anfang und Ende einer Einheit (Design „Unsichtbare Anpassung“, Teil 4). */
export const PLAN_MIN_CARDS = 4;
export interface SessionPlan { cards: Card[]; openingId?: string; closing?: Card; encore: boolean }

/** Kürzere Karten zuerst: alle Halbzüge (Vorspiel, Aufbauzug, Lösung), bei Gleichstand weniger Vorspiel (Linie ab Zug 1 zuerst). */
export function byLength(a: Card, b: Card): number {
  const plies = (c: Card) => c.history.length + (c.setupMove ? 1 : 0) + c.solution.length;
  return plies(a) - plies(b) || b.solution.length - a.solution.length;
}

/** Sicher: heute fällig, zuletzt nicht falsch; die stabilste Karte zuerst. */
export function safeCards(cards: Card[], states: Map<string, CardState>, now: Date): Card[] {
  return cards.map((card, index) => ({ card, index, state: states.get(card.id) }))
    .filter((item): item is typeof item & { state: CardState } => !!item.state && new Date(item.state.due) <= now && item.state.lastResult !== "wrong")
    .sort((a, b) => b.state.stability - a.state.stability || a.index - b.index)
    .map(item => item.card);
}

export function planSession(cards: Card[], states: Map<string, CardState>, now: Date): SessionPlan {
  if (cards.length < PLAN_MIN_CARDS) return { cards, encore: false };
  const safe = safeCards(cards, states, now);
  if (safe.length) {
    const [opening, closing] = safe;
    const rest = cards.filter(card => card !== opening && card !== closing);
    return { cards: [opening, ...rest], openingId: opening.id, closing, encore: !closing };
  }
  const fresh = cards.map((card, index) => ({ card, index }))
    .filter(({ card }) => !states.has(card.id))
    .sort((a, b) => byLength(a.card, b.card) || a.index - b.index);
  // Ein Puzzle oder eine Trick-Karte wäre kein leichter Einstieg.
  const preferred = (fresh.find(({ card }) => card.type !== "motif" && card.works) ?? fresh[0])?.card;
  if (!preferred) return { cards, encore: true };
  const rest = cards.filter(card => card !== preferred);
  // Ganz neuer Nutzer: nach der Startkarte kommt an Stelle zwei die erste Falle, die gewonnen werden kann.
  const trap = states.size === 0 && preferred.type !== "trap_punish"
    ? rest.find(card => card.type === "trap_punish" && card.works && card.solution.length <= 5) : undefined;
  const after = trap ? [trap, ...rest.filter(card => card !== trap)] : rest;
  return { cards: [preferred, ...after], openingId: preferred.id, encore: true };
}
