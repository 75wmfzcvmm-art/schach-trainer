import { MASTERED_STABILITY_DAYS } from './config';
import type { CardState, Result } from './state';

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

/** So oft hintereinander richtig, bis eine Karte als gelernt gefeiert wird. */
export const LEARNED_IN_ROW = 2;

/** Stufe, die im Training gefeiert wird. */
export type Milestone = 'learned' | 'solid' | 'mastered';

export const MILESTONE_LABEL: Record<Milestone, string> = { learned: 'Gelernt', solid: STAGE_LABEL.solid, mastered: STAGE_LABEL.mastered };

/** Wie oft hintereinander richtig. Ältere Lernstände ohne Zähler: Was schon sitzt, wurde sicher zweimal gelöst. */
export function rowOf(s?: CardState): number {
  if (!s) return 0;
  if (s.inRow !== undefined) return s.inRow;
  if (s.lastResult !== 'correct') return 0;
  return stageOf(s) === 'learning' ? 1 : LEARNED_IN_ROW;
}

/**
 * Was es nach einer gewerteten Lösung zu feiern gibt: beim zweiten Mal hintereinander richtig die erreichte Stufe,
 * danach jeder Aufstieg. Nie nach nur einer richtigen Lösung.
 */
export function milestone(before: CardState | undefined, next: CardState, result: Result): Milestone | null {
  const row = rowOf(next);
  if (result !== 'correct' || row < LEARNED_IN_ROW) return null;
  const stage = stageOf(next);
  if (row !== LEARNED_IN_ROW && stage === stageOf(before)) return null;
  if (stage === 'mastered' || stage === 'solid') return stage;
  return row === LEARNED_IN_ROW ? 'learned' : null;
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
