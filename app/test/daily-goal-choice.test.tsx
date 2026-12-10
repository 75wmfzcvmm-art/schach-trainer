import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { loadSettings } from "../src/core/settings";
import { resetDb } from "../src/data/db";
import { DailyGoalChoice } from "../src/ui/components/DailyGoalChoice";

beforeEach(async () => { await resetDb(); });

test("on the first start you pick how much to train per day", async () => {
  const onChosen = vi.fn();
  render(<DailyGoalChoice onChosen={onChosen} />);
  expect(screen.getByRole("button", { name: /5 Karten.*3 Min/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /10 Karten.*5 Min/ })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /20 Karten.*10 Min/ }));
  await waitFor(() => expect(onChosen).toHaveBeenCalled());
  expect((await loadSettings()).dailyGoal).toBe(20);
});
