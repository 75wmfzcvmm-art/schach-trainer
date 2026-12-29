import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";
import index from "../public/packs/index.json";
import { hintFromStart } from "../src/core/adapt";
import { buildSession, grade } from "../src/core/scheduler";
import { planSession } from "../src/core/sessionPlan";
import { daysBetween } from "../src/core/practiceLog";
import { nextTempo, tempoScore } from "../src/core/tempo";
import { DEFAULT_SETTINGS } from "../src/core/settings";
import { validatePack } from "../src/core/pack";
import type { PracticeEntry } from "../src/core/practiceLog";
import type { CardState } from "../src/core/state";
import type { Card } from "../src/core/types";
import type { Tempo } from "../src/core/adapt";

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0x1_0000_0000;
  };
}

function publishedCards(): Card[] {
  return index.entries
    .filter(entry => entry.hash)
    .flatMap(entry => validatePack(JSON.parse(
      readFileSync(resolve(process.cwd(), "public/packs", `${entry.slug}.json`), "utf8"),
    )).cards);
}

interface Simulation {
  chance: number;
  stages: Tempo[];
  dueCounts: number[];
  switches: number;
  dueDays11To20: number;
  dueDays21To30: number;
}

function simulate(cards: Card[], chance: number, seed: number): Simulation {
  const random = seededRandom(seed);
  const settings = {
    ...DEFAULT_SETTINGS,
    entries: [...new Set(cards.map(card => card.entry))],
    newPerDay: 10,
    failRatio: DEFAULT_SETTINGS.failRatio,
    types: [...new Set(cards.map(card => card.type))],
  };
  const states = new Map<string, CardState>();
  const history: PracticeEntry[] = [];
  const stages: Tempo[] = [];
  const dueCounts: number[] = [];
  let tempo: Tempo = "medium";

  for (let day = 1; day <= 30; day++) {
    const now = new Date(2026, 10, day, 12);
    const built = buildSession(now, cards, states, settings, 0, tempo);
    const planned = planSession(built, states, now);
    const openingId = planned.openingId;
    const closingId = planned.closing?.id;
    const due = built.filter(card => {
      const state = states.get(card.id);
      return !!state && new Date(state.due) <= now;
    });
    dueCounts.push(due.length);
    stages.push(tempo);

    for (const card of [...planned.cards, ...(planned.closing ? [planned.closing] : [])]) {
      const previous = states.get(card.id);
      const isNew = !previous;
      const hinted = hintFromStart({
        card,
        tempo,
        isNew,
        firstPass: true,
        struggling: false,
      });
      const correct = random() < chance;
      const guided = card.id === openingId || card.id === closingId;
      const gapDays = previous?.last_review
        ? daysBetween(new Date(previous.last_review), now)
        : 0;
      const nextState = grade(previous, correct ? "correct" : "wrong", 3000, settings, now, hinted);
      states.set(card.id, nextState);
      history.push({
        at: now.toISOString(),
        id: card.id,
        type: card.type,
        trick: !card.works,
        isNew,
        gapDays,
        mistakes: correct ? 0 : 1,
        hinted,
        revealed: false,
        ms: 3000,
        guided,
      });
    }

    tempo = nextTempo(tempo, tempoScore(history));
  }

  let switches = 0;
  for (let day = 1; day < stages.length; day++) {
    if (stages[day] !== stages[day - 1]) switches++;
  }
  return {
    chance,
    stages,
    dueCounts,
    switches,
    dueDays11To20: dueCounts.slice(10, 20).reduce((sum, count) => sum + count, 0) / 10,
    dueDays21To30: dueCounts.slice(20, 30).reduce((sum, count) => sum + count, 0) / 10,
  };
}

function report(result: Simulation): string {
  const dailyStages = result.stages.map((stage, index) => `${index + 1}:${stage}`).join(" ");
  return [
    `${Math.round(result.chance * 100)} %: Stufe je Tag ${dailyStages}`,
    `fällige Karten Ø Tag 11–20 ${result.dueDays11To20.toFixed(2)}, Tag 21–30 ${result.dueDays21To30.toFixed(2)}`,
    `Stufenwechsel ${result.switches}`,
  ].join("; ");
}

test("30-Tage-Simulation hält die Zusagen für langsam, mittel und schnell ein", () => {
  const cards = publishedCards();
  expect(cards.length).toBeGreaterThan(0);
  // Mehrere Zufallsfolgen: eine einzelne könnte zufällig passen.
  const slowRuns: Simulation[] = [];
  const middleRuns: Simulation[] = [];
  for (let seed = 1; seed <= 10; seed++) {
    const [slow, middle, fast] = [0.45, 0.75, 0.95].map(chance => simulate(cards, chance, seed * 7919));
    const measurements = [slow, middle, fast].map(report).join("\n");
    expect(slow.stages.at(-1), measurements).toBe("calm");
    expect(fast.stages.at(-1), measurements).toBe("fast");
    for (const result of [slow, fast]) expect(result.switches, measurements).toBeLessThanOrEqual(4);
    slowRuns.push(slow);
    middleRuns.push(middle);
  }
  // In der Mitte kippt die Stufe öfter: ein unruhiger Lauf ist Zufall (gemessen 1–2 von 80), mehrere wären ein Fehler.
  expect(middleRuns.filter(r => r.switches > 4).length, middleRuns.map(report).join("\n")).toBeLessThanOrEqual(1);
  // Der Stau schwankt von Lauf zu Lauf; entscheidend ist, dass er im Schnitt nicht wächst.
  const mean = (runs: Simulation[], pick: (r: Simulation) => number) => runs.reduce((sum, r) => sum + pick(r), 0) / runs.length;
  expect(mean(middleRuns, r => r.switches)).toBeLessThanOrEqual(2.5);
  for (const runs of [slowRuns, middleRuns]) {
    expect(mean(runs, r => r.dueDays21To30)).toBeLessThanOrEqual(1.25 * mean(runs, r => r.dueDays11To20));
  }
}, 60_000);
