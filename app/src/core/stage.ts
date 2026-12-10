import { MASTERED_STABILITY_DAYS } from './config';
import type { CardState } from './state';

export const SOLID_STABILITY_DAYS = 7;

export type Stage = 'new' | 'learning' | 'solid' | 'mastered';

export const STAGE_LABEL: Record<Stage, string> = {
  new: 'Neu',
  learning: 'Lernen',
  solid: 'Sitzt',
  mastered: 'Gemeistert',
};

/** Ermittelt anhand der Stabilität die Lernstufe einer Karte. */
export function stageOf(s?: CardState): Stage {
  if (!s) return 'new';
  if (s.stability >= MASTERED_STABILITY_DAYS) return 'mastered';
  if (s.stability >= SOLID_STABILITY_DAYS) return 'solid';
  return 'learning';
}

/** Zählt eindeutige Karten-IDs je Lernstufe. */
export function stageCounts(ids: string[], states: Map<string, CardState>): Record<Stage, number> {
  const counts: Record<Stage, number> = { new: 0, learning: 0, solid: 0, mastered: 0 };
  for (const id of new Set(ids)) counts[stageOf(states.get(id))] += 1;
  return counts;
}

/** Formatiert den Abstand bis zur Fälligkeit in lokalen Kalendertagen. */
export function nextReviewText(due: Date, now: Date): string {
  const localDay = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((localDay(due) - localDay(now)) / 86_400_000);
  if (days <= 0) return 'heute';
  if (days === 1) return 'morgen';
  if (days < 14) return `in ${days} Tagen`;
  return `in ${Math.round(days / 7)} Wochen`;
}
