import type { Result } from "./db";

const K = 24;
export const START_RATING = 1200;

/** Elo-artiges internes Rating: Karte = Gegner mit ihrer Schwierigkeit. */
export function updateRating(r: number, cardDifficulty: number, result: Result): number {
  const expected = 1 / (1 + 10 ** ((cardDifficulty - r) / 400));
  const score = result === "correct" ? 1 : result === "playable" ? 0.5 : 0;
  return Math.round(r + K * (score - expected));
}

export const ratingKey = (opening: string, type: string) => `${opening}|${type}`;
