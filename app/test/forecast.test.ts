import { expect, test } from "vitest";
import { createEmptyCard } from "ts-fsrs";
import { activityGrid, dueForecast, totalSolvedDays } from "../src/core/forecast";
import type { CardState } from "../src/core/state";

const stateWithDue = (due: Date | string) => {
  const empty = createEmptyCard(new Date(2026, 11, 10, 9));
  return { ...empty, due, lastResult: "correct" as const, introduced: new Date(2026, 11, 10, 9) } as unknown as CardState;
};

test("dueForecast groups overdue, today and upcoming local due dates", () => {
  const now = new Date(2026, 11, 10, 9);
  const states = [
    stateWithDue(new Date(2026, 11, 9, 23, 59)),
    stateWithDue(new Date(2026, 11, 10, 23, 59)),
    stateWithDue("2026-12-10T18:00:00"),
    stateWithDue(new Date(2026, 11, 11, 8)),
    stateWithDue(new Date(2026, 11, 16, 8)),
    stateWithDue(new Date(2026, 11, 17, 8)),
  ];
  expect(dueForecast(states, now)).toEqual([3, 1, 0, 0, 0, 0, 1]);
});

test("activityGrid starts on Monday and has the requested complete weeks", () => {
  const grid = activityGrid(["2026-12-07"], ["2026-12-08"], new Date(2026, 11, 10, 9));
  expect(grid).toHaveLength(4);
  expect(grid.every(week => week.length === 7)).toBe(true);
  expect(grid[0][0].day).toBe("2026-11-16");
  expect(grid[3].map(cell => cell.day)).toEqual([
    "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13",
  ]);
  expect(grid[3].map(cell => cell.state)).toEqual(["played", "frozen", "missed", "future", "future", "future", "future"]);
});

test("activityGrid handles Sunday as the last day of the current week", () => {
  const grid = activityGrid([], [], new Date(2026, 11, 13, 9), 4);
  expect(grid).toHaveLength(4);
  expect(grid[3].map(cell => cell.day)).toEqual([
    "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13",
  ]);
  expect(grid[3].map(cell => cell.state)).toEqual([...Array(6).fill("before"), "future"]);
});

test("days before the first training are not missed", () => {
  const grid = activityGrid(["2026-12-08", "2026-12-10"], [], new Date(2026, 11, 10, 9));
  expect(grid[3].map(cell => cell.state)).toEqual(["before", "played", "missed", "played", "future", "future", "future"]);
  expect(grid[0].every(cell => cell.state === "before")).toBe(true);
});

test("totalSolvedDays counts unique days", () => {
  const days = ["2026-12-10", "2026-12-09", "2026-12-10"];
  expect(totalSolvedDays(days)).toBe(2);
  expect(days).toEqual(["2026-12-10", "2026-12-09", "2026-12-10"]);
});
