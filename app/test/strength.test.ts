import { expect, test } from "vitest";
import { clampStrength, expectedScore, motifInRange, updateStrength } from "../src/core/strength";

test("strength is rounded and bounded", () => {
  expect(clampStrength(599.8)).toBe(600);
  expect(clampStrength(2401)).toBe(2400);
  expect(clampStrength(1234.6)).toBe(1235);
});

test("expected score and rating update follow Elo", () => {
  expect(expectedScore(1200, 1200)).toBe(0.5);
  expect(updateStrength(1200, 1200, true)).toBe(1212);
  expect(updateStrength(1200, 1200, false)).toBe(1188);
});

test("motif range includes the edges and unrated motifs", () => {
  expect(motifInRange({ type: "motif", rating: 1050 }, 1200)).toBe(true);
  expect(motifInRange({ type: "motif", rating: 1450 }, 1200)).toBe(true);
  expect(motifInRange({ type: "motif", rating: 1049 }, 1200)).toBe(false);
  expect(motifInRange({ type: "motif" }, 1200)).toBe(true);
});
