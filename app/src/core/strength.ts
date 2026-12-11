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

export function unlockedStationCount(strength: number): number {
  if (strength < 1000) return 2;
  if (strength < 1200) return 4;
  if (strength < 1400) return 6;
  if (strength < 1600) return 10;
  return Infinity;
}

export function rareUnlocked(strength: number): boolean { return strength >= 1600; }
