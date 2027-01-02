import { act, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { journeyProgress, type JourneyProgress } from "../src/core/journey";
import { DEFAULT_SETTINGS } from "../src/core/settings";
import { ERFOLGE } from "../src/core/erfolge";
import { ErfolgFeier, neueErfolge } from "../src/ui/components/ErfolgFeier";
import { filmAusschnitt, filmDauer, filmLaeuft } from "../src/ui/components/ReiseFilm";
import { extras } from "../src/ui/features";
import { loadJourney } from "../src/ui/journeys";
import { filmReise, Rundenende } from "../src/ui/screens/Rundenende";

const slug = "queens-gambit-white";
const fresh = () => ({ total: 4, correct: 3, ms: 60000, newlyMastered: 1, streakBefore: 1, streakAfter: 2 });
const stand = async (seen: number, reached: number, toNext: number): Promise<JourneyProgress> => {
  const j = (await loadJourney(slug))!;
  return { ...journeyProgress([], new Map(), DEFAULT_SETTINGS, slug, j.places.length), seen, reached, toNext };
};
const ruhe = (on: boolean) => vi.stubGlobal("matchMedia", (q: string) => ({ matches: on && q.includes("reduce"), addEventListener() {}, removeEventListener() {} }));

beforeEach(() => { extras.on = false; ruhe(false); });
afterEach(() => { extras.on = true; filmLaeuft.value = false; neueErfolge.value = []; vi.unstubAllGlobals(); });

test("first the journey in full screen, then the end screen", async () => {
  const from = await stand(2, 0, 7), to = await stand(7, 0, 2);
  const { container } = render(<Rundenende summary={fresh()} onClose={() => {}} loadWays={async () => [{ slug, from, to }]} />);
  await waitFor(() => expect(container.querySelector(".reisefilm")).not.toBeNull());
  expect(screen.queryByText("Sitzung geschafft!")).toBeNull();
  expect(screen.getByText("5 Karten weiter")).toBeTruthy();
  await waitFor(() => expect(screen.getByText("Sitzung geschafft!")).toBeTruthy(), { timeout: filmDauer(false) + 2000 });
  expect(container.querySelector(".reisefilm")).toBeNull();
  await waitFor(() => expect(filmLaeuft.value).toBe(false));
}, 10000);

test("a tap skips the film, and it runs only once per round", async () => {
  const from = await stand(2, 0, 7), to = await stand(7, 0, 2), summary = fresh(), ways = async () => [{ slug, from, to }];
  const { unmount } = render(<Rundenende summary={summary} onClose={() => {}} loadWays={ways} />);
  fireEvent.click(await screen.findByRole("button", { name: "Überspringen" }));
  await waitFor(() => expect(screen.getByRole("button", { name: "Fertig" })).toBeTruthy());
  unmount();
  render(<Rundenende summary={summary} onClose={() => {}} loadWays={ways} />);
  expect(screen.getByRole("button", { name: "Fertig" })).toBeTruthy();
});

test("a new place is announced in the film and then stands still on the end screen", async () => {
  const from = await stand(2, 0, 7), to = await stand(9, 1, 5), name = (await loadJourney(slug))!.places[0].name;
  const { container } = render(<Rundenende summary={fresh()} onClose={() => {}} loadWays={async () => [{ slug, from, to }]} />);
  await waitFor(() => expect(screen.getByText(name, { selector: ".reisefilm__name" })).toBeTruthy(), { timeout: 5000 });
  fireEvent.click(container.querySelector(".reisefilm")!);
  await waitFor(() => expect(container.querySelector(".ort-ankunft--still")?.textContent).toContain(name));
}, 10000);

test("no film with reduced motion, without progress or when loading takes too long", async () => {
  const from = await stand(7, 0, 2), to = await stand(9, 1, 5);
  ruhe(true);
  const a = render(<Rundenende summary={fresh()} onClose={() => {}} loadWays={async () => [{ slug, from, to }]} />);
  expect(a.container.querySelector(".done")).not.toBeNull();
  a.unmount(); ruhe(false);
  const b = render(<Rundenende summary={fresh()} onClose={() => {}} loadWays={async () => [{ slug, from, to: from }]} />);
  await waitFor(() => expect(b.container.querySelector(".done")).not.toBeNull());
  b.unmount();
  const c = render(<Rundenende summary={fresh()} onClose={() => {}} loadWays={() => new Promise(() => {})} />);
  await waitFor(() => expect(c.container.querySelector(".done")).not.toBeNull());
  expect(filmLaeuft.value).toBe(false);
});

test("a new place comes first, otherwise the longest way", async () => {
  const null_ = await stand(0, 0, 9), drei = await stand(3, 0, 6), fuenf = await stand(5, 0, 4), ort = await stand(1, 1, 8);
  expect(filmReise([{ slug: "a", from: null_, to: drei }, { slug: "b", from: null_, to: fuenf }])!.slug).toBe("b");
  expect(filmReise([{ slug: "b", from: null_, to: fuenf }, { slug: "c", from: null_, to: ort }])!.slug).toBe("c");
  expect(filmReise([{ slug: "a", from: drei, to: drei }])).toBeNull();
});

test("other celebrations wait for the film", () => {
  filmLaeuft.value = true;
  neueErfolge.value = [ERFOLGE[0]];
  const { container } = render(<ErfolgFeier />);
  expect(container.querySelector(".erfolg-feier")).toBeNull();
  act(() => { filmLaeuft.value = false; });
  expect(container.querySelector(".erfolg-feier")).not.toBeNull();
});

test("the film draws only the part of the map the camera sees", () => {
  expect(filmAusschnitt(3000, [1000, 1200], 800)).toEqual({ top: 200, h: 1800 });
  expect(filmAusschnitt(900, [100, 200], 800)).toEqual({ top: 0, h: 900 });
});
