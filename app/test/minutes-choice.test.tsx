import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { loadSettings } from "../src/core/settings";
import { resetDb } from "../src/data/db";
import { MinutesChoice } from "../src/ui/components/MinutesChoice";

beforeEach(async () => { await resetDb(); });

test("10 minutes saves the matching daily plan", async () => {
  const onChosen = vi.fn();
  render(<MinutesChoice onChosen={onChosen} />);
  fireEvent.click(screen.getByRole("button", { name: "10 Minuten, normal" }));
  await waitFor(() => expect(onChosen).toHaveBeenCalled());
  expect((await loadSettings()).dailyGoal).toBe(20);
  expect((await loadSettings()).newPerDay).toBe(5);
  expect(screen.getByText("Am besten jeden Tag, dann bleibt es hängen.")).toBeTruthy();
});
