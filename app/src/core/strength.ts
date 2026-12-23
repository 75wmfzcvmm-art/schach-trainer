import type { Card } from "./types";

export function clampStrength(n: number): number {
  return Math.min(2400, Math.max(600, Math.round(Number.isFinite(n) ? n : 600)));
}

export function expectedScore(strength: number, puzzleRating: number): number {
  return 1 / (1 + 10 ** ((puzzleRating - strength) / 400));
}

export function updateStrength(strength: number, puzzleRating: number, solved: boolean, k = 24): number {
  const expected = expectedScore(strength, puzzleRating);
  return clampStrength(strength + k * ((solved ? 1 : 0) - expected));
}

export function motifInRange(card: Pick<Card, "type" | "rating">, strength: number): boolean {
  return card.type !== "motif" || card.rating === undefined || (card.rating >= strength - 150 && card.rating <= strength + 250);
}
