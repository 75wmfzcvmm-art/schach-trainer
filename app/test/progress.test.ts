import { beforeEach, expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { dayKey, isMastered, masteredCount, recordSolved, streak } from "../src/core/progress";
import { getMeta, resetDb } from "../src/data/db";
import type { Card } from "../src/core/types";

beforeEach(async () => { await resetDb(); });

test("streak counts consecutive days and survives open today", () => {
  expect(streak(["2026-12-03", "2026-12-04"], "2026-12-05")).toBe(2);
  expect(streak(["2026-12-03", "2026-12-04", "2026-12-05"], "2026-12-05")).toBe(3);
  expect(streak(["2026-12-01", "2026-12-03"], "2026-12-05")).toBe(0);
  expect(streak([], "2026-12-05")).toBe(0);
});

test("recordSolved stores local day once", async () => {
  const d = new Date("2026-12-05T23:30:00");
  await recordSolved(d);
  await recordSolved(d);
  expect(await getMeta("progress")).toEqual({ days: [dayKey(d)] });
});

test("mastered at stability 21", () => {
  const s = (stability: number) => ({ ...createEmptyCard(new Date()), stability, lastResult: "correct" as const, introduced: new Date() });
  expect(isMastered(s(21))).toBe(true);
  expect(isMastered(s(20.9))).toBe(false);
  const cards = [{ id: "a" }, { id: "b" }, { id: "a" }] as Card[];
  expect(masteredCount(cards, new Map([["a", s(30)], ["b", s(3)]]))).toBe(1);
});
