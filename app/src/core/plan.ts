import type { Settings } from "./settings";

export const MINUTE_CHOICES = [5, 10, 15] as const;
export type Minutes = typeof MINUTE_CHOICES[number];

const PLANS: Record<Minutes, { dailyGoal: number; newPerDay: number }> = {
  5: { dailyGoal: 10, newPerDay: 3 },
  10: { dailyGoal: 20, newPerDay: 5 },
  15: { dailyGoal: 30, newPerDay: 8 },
};

export function planFor(minutes: Minutes): { dailyGoal: number; newPerDay: number } {
  return { ...PLANS[minutes] };
}

export function minutesOf(s: Pick<Settings, "dailyGoal">): Minutes {
  const minutes = s.dailyGoal / 2;
  return MINUTE_CHOICES.reduce((closest, choice) =>
    Math.abs(choice - minutes) < Math.abs(closest - minutes) ? choice : closest, MINUTE_CHOICES[0]);
}

export function experienceFromRating(r: number): "beginner" | "known" {
  return r < 1000 ? "beginner" : "known";
}
