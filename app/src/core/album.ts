/** Sammelalbum: reine Berechnung der Seiten und Plätze aus Karten, Lernständen und Skin-Besitz. */
import { isMastered } from "./progress";
import type { Card } from "./types";
import type { CardState } from "./state";
import { SKINS } from "./skins";
import { germanName } from "./names";

export interface AlbumSlot { id: string; label: string; filled: boolean }
export interface AlbumPage { title: string; slots: AlbumSlot[]; filled: number; total: number }

/** Seiten: „Fallen“ je Eröffnung (trap_punish / trap_avoid, gefüllt = gemeistert) plus „Skins“ (alle Katalog-Skins, gefüllt = besessen). */
export function albumPages(cards: Card[], states: Map<string, CardState>, ownedSkins: string[]): AlbumPage[] {
  const owned = new Set(ownedSkins);

  // Fallen: gruppiert nach Eröffnung
  const fallenByEntry = new Map<string, Card[]>();
  for (const c of cards) {
    if (c.type === "trap_punish" || c.type === "trap_avoid") {
      const arr = fallenByEntry.get(c.entry) ?? [];
      arr.push(c);
      fallenByEntry.set(c.entry, arr);
    }
  }

  const fallenPages: AlbumPage[] = [];
  for (const cs of fallenByEntry.values()) {
    const slots: AlbumSlot[] = cs.map(c => ({
      id: c.id,
      label: c.variation || germanName(c.openingName),
      filled: isMastered(states.get(c.id)),
    }));
    fallenPages.push({
      title: germanName(cs[0].openingName),
      slots,
      filled: slots.filter(s => s.filled).length,
      total: slots.length,
    });
  }

  // Skins: alle aus dem Katalog
  const skinSlots: AlbumSlot[] = SKINS.map(s => ({
    id: s.id,
    label: s.name,
    filled: owned.has(s.id),
  }));
  const skinPage: AlbumPage = {
    title: "Skins",
    slots: skinSlots,
    filled: skinSlots.filter(s => s.filled).length,
    total: skinSlots.length,
  };

  return [...fallenPages, skinPage];
}

/** Ein Stand für Album und Fortschritt: Fallen, Skins und Errungenschaften zusammen. */
export function albumStand(pages: AlbumPage[], erfolge: { am?: string }[]): { filled: number; total: number } {
  return {
    filled: pages.reduce((s, p) => s + p.filled, 0) + erfolge.filter(e => e.am !== undefined).length,
    total: pages.reduce((s, p) => s + p.total, 0) + erfolge.length,
  };
}

/** Alles Gesammelte und nur die nächsten `n` offenen, damit die Seite keine Wand aus Fragezeichen ist. */
export function naechste<T>(items: T[], da: (t: T) => boolean, n: number): { zeigen: T[]; rest: number } {
  let offen = 0;
  const zeigen = items.filter(t => da(t) || ++offen <= n);
  return { zeigen, rest: items.length - zeigen.length };
}
