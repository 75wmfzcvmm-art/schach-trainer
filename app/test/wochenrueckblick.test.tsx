import { render, screen } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import { Wochenrueckblick } from "../src/ui/components/Wochenrueckblick";
import { type WeekReview } from "../src/core/weekReview";

const review: WeekReview = {
  tage: [
    { key: "2026-12-14", label: "Mo", trainiert: true },
    { key: "2026-12-15", label: "Di", trainiert: false },
    { key: "2026-12-16", label: "Mi", trainiert: true },
    { key: "2026-12-17", label: "Do", trainiert: true },
    { key: "2026-12-18", label: "Fr", trainiert: false },
    { key: "2026-12-19", label: "Sa", trainiert: true },
    { key: "2026-12-20", label: "So", trainiert: false },
  ],
  trainingTage: 4,
  geloest: 25,
  neuGemeistert: 3,
  blitze: 450,
  staerksteEroeffnung: "Italienische Partie",
  trainingTageVorwoche: 2,
  blitzeVorwoche: 300,
};

/** Mock requestAnimationFrame so the counter reaches its target immediately. */
let now = performance.now();
vi.stubGlobal("performance", { now: () => now });
vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
  now += 1000;
  cb(now);
  return 0 as unknown as number;
});
vi.stubGlobal("cancelAnimationFrame", () => {});

test("shows the week card title, counts and comparison sentence", () => {
  render(<Wochenrueckblick review={review} />);
  expect(screen.getByRole("heading", { name: "Deine Woche" })).toBeTruthy();
  expect(screen.getByText("Karten gelöst")).toBeTruthy();
  expect(screen.getByText("Neu gemeistert")).toBeTruthy();
  expect(screen.getByText("Blitze gesammelt")).toBeTruthy();
  expect(screen.getByText("25")).toBeTruthy();
  expect(screen.getByText("3")).toBeTruthy();
  expect(screen.getByText("450")).toBeTruthy();
  expect(screen.getByText("2 Tage mehr als letzte Woche – stark!")).toBeTruthy();
  expect(screen.getByText(/Stärkste Eröffnung:/)).toBeTruthy();
  expect(screen.getByText("Italienische Partie")).toBeTruthy();
});

test("shows filled and unfilled day dots", () => {
  render(<Wochenrueckblick review={review} />);
  expect(screen.getAllByRole("img", { name: /Mo: trainiert/ })).toHaveLength(1);
  expect(screen.getAllByRole("img", { name: /Di: nicht trainiert/ })).toHaveLength(1);
  expect(screen.getAllByRole("img", { name: /Sa: trainiert/ })).toHaveLength(1);
});

test("shows equal comparison", () => {
  render(<Wochenrueckblick review={{ ...review, trainingTage: 2, trainingTageVorwoche: 2 }} />);
  expect(screen.getByText("Gleich viel wie letzte Woche.")).toBeTruthy();
});

test("shows less than last week", () => {
  render(<Wochenrueckblick review={{ ...review, trainingTage: 1, trainingTageVorwoche: 3 }} />);
  expect(screen.getByText("Letzte Woche warst du fleißiger – hol's dir zurück!")).toBeTruthy();
});

test("omits strongest opening when none", () => {
  render(<Wochenrueckblick review={{ ...review, staerksteEroeffnung: null }} />);
  expect(screen.queryByText(/Stärkste Eröffnung/)).toBeNull();
});
