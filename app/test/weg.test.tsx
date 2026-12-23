import { render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test } from "vitest";
import { journeyProgress, loadJourneyMemory } from "../src/core/journey";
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
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} loadWays={async () => [{ slug, from, to }]} />);
  await waitFor(() => expect(container.querySelector(".jmap")).not.toBeNull());
  expect(screen.getByRole("button", { name: "Fertig" })).toBeTruthy();
});

test("zwei Welten: je eine Karte mit eigenem Knopf", async () => {
  const other = "italian-game-white";
  const journey = (await loadJourney(slug))!;
  const otherJourney = (await loadJourney(other))!;
  const from = journeyProgress([], new Map(), DEFAULT_SETTINGS, slug, journey.places.length);
  const from2 = journeyProgress([], new Map(), DEFAULT_SETTINGS, other, otherJourney.places.length);
  const ways = [
    { slug, from, to: { ...from, seen: 1 } },
    { slug: other, from: from2, to: { ...from2, seen: 1 } },
  ];
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} loadWays={async () => ways} />);
  await waitFor(() => expect(container.querySelectorAll(".done__welt").length).toBe(2));
  expect(screen.getAllByRole("button", { name: "Karte ansehen" }).length).toBe(2);
});

test("neuer Ort wird genannt, wenn die Runde einen Ort gebracht hat", async () => {
  const journey = (await loadJourney(slug))!;
  const from = journeyProgress([], new Map(), DEFAULT_SETTINGS, slug, journey.places.length, 0);
  const to = journeyProgress([], new Map(), DEFAULT_SETTINGS, slug, journey.places.length, 1);
  expect(to.reached).toBeGreaterThan(from.reached);
  render(<SessionDone summary={summary} onClose={() => {}} loadWays={async () => [{ slug, from, to }]} />);
  const name = journey.places[to.reached - 1].name;
  await waitFor(() => expect(screen.getByText(name, { selector: ".ort-ankunft__name" })).toBeTruthy());
  expect(document.querySelector(".ort-ankunft")?.textContent).toContain("Neuer Ort erreicht");
  // in der Reise nicht noch einmal abspielen
  await waitFor(async () => expect((await loadJourneyMemory())[slug]?.shown).toBe(to.reached));
});

test("ohne neuen Ort nennt die Zeile die Karten bis zum nächsten Ort", async () => {
  const journey = (await loadJourney(slug))!;
  const from = journeyProgress([], new Map(), DEFAULT_SETTINGS, slug, journey.places.length);
  const to = { ...from, seen: 1 };
  const next = journey.places[to.reached].name;
  const karten = to.toNext === 1 ? "Karte" : "Karten";
  render(<SessionDone summary={summary} onClose={() => {}} loadWays={async () => [{ slug, from, to }]} />);
  await waitFor(() => expect(screen.getByText(`Noch ${to.toNext} ${karten} bis ${next}`)).toBeTruthy());
});

test("Runde ohne Reise: Abschluss ohne Weg, Knopf da", async () => {
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} loadWays={async () => []} />);
  await new Promise(r => setTimeout(r, 20));
  expect(container.querySelector(".jmap")).toBeNull();
  expect(screen.getByRole("button", { name: "Fertig" })).toBeTruthy();
});

test("ohne Spielkram kein Konfetti-Regen", () => {
  const { container } = render(<SessionDone summary={summary} onClose={() => {}} />);
  expect(container.querySelector(".konfetti--regen")).toBeNull();
});
