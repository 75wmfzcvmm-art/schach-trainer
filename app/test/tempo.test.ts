import { beforeEach, expect, test } from "vitest";
import { resetDb } from "../src/data/db";
import { putMeta } from "../src/data/db";
import { nextTempo, tempoScore, loadTempo } from "../src/core/tempo";
import type { PracticeEntry } from "../src/core/practiceLog";

const card = (i: number, patch: Partial<PracticeEntry> = {}): PracticeEntry => ({ at: new Date(2026, 11, 13, i).toISOString(), id: String(i), type: "line", trick: false, isNew: i % 2 === 0, gapDays: i % 2 ? 2 : 0, mistakes: 0, hinted: false, revealed: false, ms: 1000, guided: false, ...patch });
beforeEach(async () => { await resetDb(); });

test("requires 15 qualifying cards and weights review and new cards", () => {
  expect(tempoScore(Array.from({ length: 14 }, (_, i) => card(i)))).toBeNull();
  const cards = [...Array.from({ length: 10 }, (_, i) => card(i, { isNew: false, gapDays: 2, mistakes: i === 9 ? 1 : 0 })), ...Array.from({ length: 10 }, (_, i) => card(i + 10, { isNew: true, gapDays: 0, mistakes: i >= 5 ? 1 : 0 }))];
  expect(tempoScore(cards)).toBeCloseTo(0.78);
  expect(tempoScore(cards.slice(0, 10).concat(cards.slice(0, 5)))).toBeCloseTo(14 / 15);
});

test("filters helped, guided, trick, motif, and non-spaced cards", () => {
  const base = Array.from({ length: 20 }, (_, i) => card(i));
  const filtered = base.map((c, i) => i < 6 ? { ...c, hinted: true } : i < 12 ? { ...c, guided: true } : i < 16 ? { ...c, trick: true } : i < 18 ? { ...c, type: "motif" as const } : { ...c, isNew: false, gapDays: 0 });
  expect(tempoScore(filtered)).toBeNull();
  expect(tempoScore(base.map(c => ({ ...c, ms: 30000 })))).toBe(1);
});

test("changes one level at the specified thresholds", () => {
  expect(nextTempo("medium", 0.619)).toBe("calm"); expect(nextTempo("medium", 0.62)).toBe("medium");
  expect(nextTempo("calm", 0.7)).toBe("medium"); expect(nextTempo("calm", 1)).toBe("medium");
  expect(nextTempo("medium", 0.88)).toBe("fast"); expect(nextTempo("fast", 0.8)).toBe("fast");
  expect(nextTempo("fast", 0.799)).toBe("medium"); expect(nextTempo("medium", null)).toBe("medium");
});

test("weniger als 15 Karten setzt schnelles Tempo auf mittel", () => {
  expect(nextTempo("fast", null)).toBe("medium");
});

test("updates once per local day and starts at medium", async () => {
  const today = new Date(2026, 11, 13, 12);
  expect(await loadTempo(today)).toBe("medium");
  expect(await loadTempo(new Date(2026, 11, 13, 20))).toBe("medium");
  expect(await loadTempo(new Date(2026, 11, 14, 12))).toBe("medium");
});

test("a steady 0.75 player stays at medium for 30 days", async () => {
  for (let day = 1; day <= 30; day++) {
    const now = new Date(2026, 10, day, 12);
    const cards = Array.from({ length: 20 }, (_, i) => card(i, {
      at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), i).toISOString(),
      isNew: i >= 10, gapDays: i < 10 ? 2 : 0,
      mistakes: i % 4 === 0 ? 1 : 0,
    }));
    await putMeta("practiceLog", { cards, sessions: [], views: {} });
    expect(await loadTempo(now)).toBe("medium");
  }
});
