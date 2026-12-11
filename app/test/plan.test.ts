import { expect, test } from "vitest";
import { experienceFromRating, MINUTE_CHOICES, minutesOf, planFor } from "../src/core/plan";

test("maps minutes to daily review and new card goals", () => {
  expect(MINUTE_CHOICES).toEqual([5, 10, 15]);
  expect(planFor(10)).toEqual({ dailyGoal: 20, newPerDay: 5 });
  expect(planFor(5)).toEqual({ dailyGoal: 10, newPerDay: 3 });
  expect(planFor(15)).toEqual({ dailyGoal: 30, newPerDay: 8 });
});

test("chooses the nearest minute tier, preferring the lower tier on ties", () => {
  expect(minutesOf({ dailyGoal: 25 })).toBe(10);
  expect(minutesOf({ dailyGoal: 7 })).toBe(5);
  expect(minutesOf({ dailyGoal: 40 })).toBe(15);
});

test("classifies rapid ratings", () => {
  expect(experienceFromRating(999)).toBe("beginner");
  expect(experienceFromRating(1000)).toBe("known");
});
