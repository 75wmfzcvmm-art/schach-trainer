import { expect, test } from 'vitest';
import { createEmptyCard } from 'ts-fsrs';
import { nextReviewText, stageCounts, stageOf } from '../src/core/stage';
import type { CardState } from '../src/core/state';

const state = (stability: number): CardState => ({
  ...createEmptyCard(new Date()), stability, lastResult: 'correct', introduced: new Date(),
});

test('stage follows stability boundaries and missing states are new', () => {
  expect(stageOf()).toBe('new');
  expect(stageOf(state(6.9))).toBe('learning');
  expect(stageOf(state(7))).toBe('solid');
  expect(stageOf(state(20.9))).toBe('solid');
  expect(stageOf(state(21))).toBe('mastered');
});

test('stageCounts counts each id once', () => {
  const states = new Map<string, CardState>([
    ['learn', state(2)], ['solid', state(7)], ['master', state(21)],
  ]);
  expect(stageCounts(['new', 'learn', 'solid', 'master', 'learn', 'new'], states)).toEqual({
    new: 1, learning: 1, solid: 1, mastered: 1,
  });
});

test('nextReviewText uses whole local calendar days', () => {
  const now = new Date(2026, 11, 10, 9);
  const atDay = (days: number, hour = 9) => new Date(2026, 11, 10 + days, hour);
  expect(nextReviewText(atDay(0, 23), now)).toBe('heute');
  expect(nextReviewText(atDay(1), now)).toBe('morgen');
  expect(nextReviewText(atDay(2), now)).toBe('in 2 Tagen');
  expect(nextReviewText(atDay(13), now)).toBe('in 13 Tagen');
  expect(nextReviewText(atDay(14), now)).toBe('in 2 Wochen');
  expect(nextReviewText(atDay(20), now)).toBe('in 3 Wochen');
  expect(nextReviewText(atDay(30), now)).toBe('in 4 Wochen');
});
