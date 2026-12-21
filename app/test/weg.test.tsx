import { render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test } from "vitest";
import { journeyProgress } from "../src/core/journey";
import { DEFAULT_SETTINGS } from "../src/core/settings";
import { extras } from "../src/ui/features";
import { SessionDone } from "../src/ui/screens/SessionDone";
import { loadJourney } from "../src/ui/journeys";

// Eigene Datei ohne Fake-Timer: der Reise-Import ist asynchron.
const slug = "queens-gambit-white";
const summary = { total: 4, correct: 3, ms: 60000, newlyMastered: 1, streakBefore: 1, streakAfter: 2 };

beforeEach(() => { extras.on = false; });
afterEach(() => { extras.on = true; });

test("Weg zeichnet sich am Rundenende, wenn die Runde eine Reise hat", async () => {
  const journey = (await loadJourney(slug))!;
  const from = journeyProgress([], new Map(), DEFAULT_SETTINGS, slug, journey.places.length);
  const to = { ...from, seen: 1 };
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} loadWay={async () => ({ slug, from, to })} />);
  await waitFor(() => expect(container.querySelector(".jmap")).not.toBeNull());
  expect(screen.getByRole("button", { name: "Fertig" })).toBeTruthy();
});

test("Runde ohne Reise: Abschluss ohne Weg, Knopf da", async () => {
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} loadWay={async () => null} />);
  await new Promise(r => setTimeout(r, 20));
  expect(container.querySelector(".jmap")).toBeNull();
  expect(screen.getByRole("button", { name: "Fertig" })).toBeTruthy();
});

test("ohne Spielkram kein Konfetti-Regen", () => {
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} />);
  expect(container.querySelector(".konfetti--regen")).toBeNull();
});
