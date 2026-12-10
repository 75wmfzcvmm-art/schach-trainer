import type { Result } from './state';

/** Die XP-Werte für Kartenantworten und neu gemeisterte Karten. */
export const XP = { clean: 10, helped: 5, mastered: 25 } as const;

/** Berechnet die Erfahrungspunkte für eine Kartenantwort. */
export function xpForCard(result: Result, opts: { helped: boolean; newlyMastered: boolean }): number {
  if (result === 'wrong') return 0;
  return (result === 'correct' && !opts.helped ? XP.clean : XP.helped) + (opts.newlyMastered ? XP.mastered : 0);
}

/** Gibt die für den nächsten Stufenaufstieg benötigten XP zurück. */
export function xpToNext(level: number): number {
  return 100 + (Math.max(1, level) - 1) * 50;
}

/** Ermittelt Stufe, Fortschritt innerhalb der Stufe und deren XP-Bedarf. */
export function levelFor(total: number): { level: number; into: number; needed: number } {
  let remaining = Number.isNaN(total) || total < 0 ? 0 : total;
  let level = 1;
  let needed = xpToNext(level);
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = xpToNext(level);
  }
  return { level, into: remaining, needed };
}

/** Berechnet die Anzahl der zwischen zwei XP-Ständen erreichten Stufen. */
export function levelUps(before: number, after: number): number {
  if (after <= before) return 0;
  return Math.max(0, levelFor(after).level - levelFor(before).level);
}
