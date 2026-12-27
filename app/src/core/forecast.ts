import { dayKey } from './progress';
import type { CardState } from './state';

/** Fasse fällige Karten nach lokalem Kalendertag zusammen. */
export function dueForecast(states: Iterable<CardState>, now: Date, days = 7): number[] {
  const forecast = Array.from({ length: Math.max(0, Math.floor(days)) }, () => 0);
  if (forecast.length === 0) return forecast;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const last = new Date(today);
  last.setDate(last.getDate() + forecast.length - 1);
  const todayKey = dayKey(today);
  const lastKey = dayKey(last);

  for (const state of states) {
    const due = new Date(state.due);
    const key = dayKey(due);
    if (key < todayKey) forecast[0]++;
    else if (key <= lastKey) {
      const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
      const offset = Math.round((dueDay.getTime() - today.getTime()) / 86_400_000);
      if (offset >= 0 && offset < forecast.length) forecast[offset]++;
    }
  }
  return forecast;
}

/** Erzeuge ein Raster mit Wochen von Montag bis Sonntag bis einschließlich heute. Tage vor dem ersten Training (`before`) gelten nicht als ausgelassen, heute ohne Training steht noch offen. */
export function activityGrid(days: string[], frozen: string[], today: Date, weeks = 4): { day: string; state: 'played' | 'frozen' | 'missed' | 'before' | 'future' }[][] {
  const rowCount = Math.max(0, Math.floor(weeks));
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayKey = dayKey(todayDate);
  const mondayOffset = (todayDate.getDay() + 6) % 7;
  const first = new Date(todayDate);
  first.setDate(first.getDate() - mondayOffset - (rowCount - 1) * 7);
  const playedDays = new Set(days);
  const frozenDays = new Set(frozen);
  const start = [...days].sort()[0] ?? todayKey;

  return Array.from({ length: rowCount }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const date = new Date(first);
      date.setDate(first.getDate() + week * 7 + weekday);
      const day = dayKey(date);
      const state = playedDays.has(day) ? 'played'
        : frozenDays.has(day) ? 'frozen'
        : day >= todayKey ? 'future' : day < start ? 'before' : 'missed';
      return { day, state };
    }),
  );
}

/** Zähle die verschiedenen gelösten Tage. */
export function totalSolvedDays(days: string[]): number {
  return new Set(days).size;
}
