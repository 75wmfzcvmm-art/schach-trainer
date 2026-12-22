import { render, screen } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import type { JourneyData } from "../src/ui/journeyMap";
import { JourneyCard } from "../src/ui/components/JourneyCard";

const journey: JourneyData = {
  key: "sicilian",
  title: "Sicilian Defense",
  side: "black",
  from: "Von Palermo zum Ätna",
  height: 600,
  start: [0, 0],
  legs: [],
  coast: "",
  islands: [],
  hills: [],
  waves: [],
  places: [
    { id: "palermo", name: "Palermo", art: [0, 0, 100], pier: [0, 0], chip: [0, 0], fact: "" },
    { id: "cefalu", name: "Cefalù", art: [0, 0, 100], pier: [0, 0], chip: [0, 0], fact: "" },
  ],
  art: {},
  travellers: {},
};

vi.mock("../src/ui/journeys", () => ({
  loadJourney: vi.fn(async () => journey),
}));

test("Reise-Karte nennt die Welt", async () => {
  const { container } = render(<JourneyCard
    slug="x"
    name="Sicilian Defense"
    progressFor={() => ({
      total: 10,
      seen: 2,
      reached: 0,
      toNext: 1,
      places: [
        { at: 3, status: "next", learn: [], unlockAt: null },
        { at: 9, status: "later", learn: [], unlockAt: null },
      ],
      order: [],
    })}
    onOpen={() => {}}
  />);
  expect(await screen.findByText("Von Palermo zum Ätna")).toBeTruthy();
  expect(container.querySelector(".jcard__world")).not.toBeNull();
});
