import { fireEvent, render, screen } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import { ProgressView, type ProgressData } from "../src/ui/screens/Progress";
import { navigate } from "../src/ui/router";

vi.mock("../src/ui/router", () => ({ navigate: vi.fn() }));

const grid = [0, 1, 2, 3].map(w => Array.from({ length: 7 }, (_, d) => ({
  day: `2026-11-${String(16 + w * 7 + d).padStart(2, "0")}`,
  state: (w === 3 && d > 2 ? "future" : d === 1 ? "missed" : d === 4 ? "frozen" : "played") as "played" | "missed" | "frozen" | "future",
})));

const data: ProgressData = {
  streak: 3, solvedDays: 12, mastered: 9, total: 120,
  forecast: [4, 2, 0, 5, 1, 0, 3],
  today: new Date(2026, 11, 10, 9),
  grid,
  entries: [{ slug: "italian-game-white", name: "Italian Game", color: "white", stages: { new: 50, learning: 30, solid: 12, mastered: 4 } }],
  review: {
    tage: [], trainingTage: 0, geloest: 0, neuGemeistert: 0, blitze: 0,
    staerksteEroeffnung: null, trainingTageVorwoche: 0, blitzeVorwoche: 0,
  },
  chest: { days: 5, need: 5, ready: true, opened: false },
  album: { filled: 3, total: 10 },
};

test("the progress page shows totals, the week ahead and the openings by stage", () => {
  render(<ProgressView data={data} onBack={() => {}} onReload={() => {}} />);
  expect(screen.getByRole("heading", { name: "Fortschritt & Sammlung" })).toBeTruthy();
  expect(screen.getByLabelText("12 Tage trainiert")).toBeTruthy();
  expect(screen.getByLabelText("9 von 120 Karten gemeistert")).toBeTruthy();
  expect(screen.getByLabelText("3 Tage in Folge")).toBeTruthy();
  expect(screen.getByLabelText("heute: 4 Karten")).toBeTruthy();
  expect(screen.getByLabelText("morgen: 2 Karten")).toBeTruthy();
  expect(screen.getByLabelText("Sa: 0 Karten")).toBeTruthy();     // 10.12.2026 ist ein Donnerstag
  expect(screen.getByText("Italienische Partie")).toBeTruthy();
  expect(screen.getByLabelText("4 gemeistert, 12 sitzen, 30 lernen, 50 neu")).toBeTruthy();
});

test("the progress page shows the album card with counts and opens the album", () => {
  const nav = navigate as unknown as ReturnType<typeof vi.fn>;
  render(<ProgressView data={data} onBack={() => {}} onReload={() => {}} />);
  const karte = screen.getByRole("button", { name: /3 von 10 gesammelt/ });
  expect(karte).toBeTruthy();
  expect(screen.getByText("Sammelalbum")).toBeTruthy();
  fireEvent.click(karte);
  expect(nav).toHaveBeenCalledWith("album");
});

test("the progress page explains the learning stages", () => {
  render(<ProgressView data={data} onBack={() => {}} onReload={() => {}} />);
  expect(screen.getByText("Was bedeuten die Stufen?")).toBeTruthy();
  expect(screen.getByText("Sitzt sicher. Kommt erst in 3 Wochen oder später wieder.")).toBeTruthy();
});

test("the calendar marks trained, protected and missed days", () => {
  render(<ProgressView data={data} onBack={() => {}} onReload={() => {}} />);
  expect(screen.getAllByLabelText(/: trainiert$/).length).toBeGreaterThan(0);
  expect(screen.getAllByLabelText(/: Serienschutz$/).length).toBe(3);
  expect(screen.getAllByLabelText(/: nicht trainiert$/).length).toBe(4);
});

test("back leaves the page", () => {
  const onBack = vi.fn();
  render(<ProgressView data={data} onBack={onBack} onReload={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Zurück" }));
  expect(onBack).toHaveBeenCalled();
});

test("loadProgress counts days, mastery and the cards due this week", async () => {
  const { resetDb, putMeta, putState, putCards } = await import("../src/data/db");
  const { createEmptyCard } = await import("ts-fsrs");
  const example = (await import("../../schema/fixtures/example-pack.json")).default;
  const { loadProgress } = await import("../src/ui/screens/Progress");
  await resetDb();
  const now = new Date(2026, 11, 10, 9);
  const [c1, c2] = example.cards as never[] as import("../src/core/types").Card[];
  await putCards([c1, c2]);
  await putMeta("progress", { days: ["2026-12-08", "2026-12-09", "2026-12-10"], frozen: [] });
  const tomorrow = new Date(2026, 11, 11, 9);
  await putState(c1.id, { ...createEmptyCard(now), due: tomorrow, stability: 30, lastResult: "correct", introduced: now });
  const d = await loadProgress(now);
  expect(d.solvedDays).toBe(3);
  expect(d.streak).toBe(3);
  expect(d.mastered).toBe(1);
  expect(d.forecast.slice(0, 2)).toEqual([0, 1]);
});

test("before the first round there is a sentence and a button instead of zeros", () => {
  render(<ProgressView data={{ ...data, solvedDays: 0, streak: 0, mastered: 0 }} onBack={() => {}} onReload={() => {}} />);
  expect(screen.getByRole("button", { name: "Training starten" })).toBeTruthy();
  expect(screen.queryByText("Letzte 4 Wochen")).toBeNull();
});
