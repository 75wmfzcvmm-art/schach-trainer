import { render } from "@testing-library/preact";
import { expect, test } from "vitest";
import { journeyProgress } from "../src/core/journey";
import { DEFAULT_SETTINGS } from "../src/core/settings";
import { JourneyMap } from "../src/ui/components/JourneyMap";
import { loadJourney } from "../src/ui/journeys";

test("a still map shows the traveller even without onPosition", async () => {
  const slug = "queens-gambit-white", j = (await loadJourney(slug))!;
  const p = { ...journeyProgress([], new Map(), DEFAULT_SETTINGS, slug, j.places.length), seen: 1 };
  const { container } = render(<JourneyMap journey={j} progress={p} view="0 0 390 206" id="t" />);
  expect(container.querySelector("[data-boat]")!.innerHTML).not.toBe("");
});
