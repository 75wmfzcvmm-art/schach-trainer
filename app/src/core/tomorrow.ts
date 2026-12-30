/** Vorschau auf morgen: wie viele Karten fällig werden und wie viele neu kommen (Design §7.5). */
import { buildSession } from "./scheduler";
import { germanName } from "./names";
import type { Card } from "./types";
import type { CardState } from "./state";
import type { Settings } from "./settings";

export interface TomorrowPreview {
  due: number;
  fresh: number;
  opening?: string;
}

/** Wie viele Karten morgen (Tagesende morgen, lokale Zeit) fällig sind und wie viele neu kommen. */
export function tomorrowPreview(now: Date, cards: Card[], states: Map<string, CardState>, s: Settings): TomorrowPreview {
  const endOfTomorrow = new Date(now);
  endOfTomorrow.setDate(endOfTomorrow.getDate() + 1);
  endOfTomorrow.setHours(23, 59, 59, 999);

  const tomorrow9am = new Date(now);
  tomorrow9am.setDate(tomorrow9am.getDate() + 1);
  tomorrow9am.setHours(9, 0, 0, 0);

  // Karten mit Lernstand, die morgen fällig werden (zwischen jetzt und Tagesende morgen)
  const known = new Set(cards.map(c => c.id));   // Lernstände entfernter Karten bleiben gespeichert, zählen aber nicht
  const due = [...states].filter(([id, st]) => {
    if (!known.has(id)) return false;
    const d = new Date(st.due).getTime();
    return d > now.getTime() && d <= endOfTomorrow.getTime();
  }).length;

  // Neue Karten ohne Lernstand, die in der morgigen Sitzung erscheinen
  const session = buildSession(tomorrow9am, cards, states, s);
  const freshCards = session.filter(c => !states.has(c.id));
  const fresh = freshCards.length;
  const opening = freshCards[0] ? germanName(freshCards[0].openingName) : undefined;

  return { due, fresh, opening };
}
