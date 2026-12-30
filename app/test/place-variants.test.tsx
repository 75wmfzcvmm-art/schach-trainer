import { act, fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, expect, test, vi } from "vitest";
import { moveNames, PlaceVariants, STEP_MS } from "../src/ui/components/PlaceVariants";
import { parseVariants, type PlaceVariant } from "../src/ui/variants";
import fixture from "./fixtures/variants-italian.json";

const v = parseVariants(fixture)!;
const items: PlaceVariant[] = v.variants.map(x => ({ id: x.id, variant: x, line: x.match[0], text: x.ziel }));
afterEach(() => vi.useRealTimers());

test("Zugnamen mit Nummer und deutschen Figuren", () => {
  expect(moveNames(["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"])).toEqual(["1.e4", "1…e5", "2.Sf3", "2…Sc6", "3.Lc4"]);
});

test("Brett zeigt die Variante, der Satz zur Linie, Falle erst auf Knopfdruck", () => {
  render(<PlaceVariants items={items} orientation="white" />);
  expect(screen.getByRole("img", { name: "Stellung nach 3…Lc5" })).toBeTruthy();
  expect(screen.getByText("Ruhige Italienische")).toBeTruthy();
  expect(screen.getByText(/Mit c3 und d4/)).toBeTruthy();
  expect(screen.queryByText(/Schlag nicht zu früh/)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Achtung, Falle" }));
  expect(screen.getByText(/Schlag nicht zu früh/)).toBeTruthy();
  // Worum, Gegner und Verwechslung stehen nicht im Blatt
  expect(screen.queryByText(/Beide Seiten entwickeln/)).toBeNull();
});

test("Umschalten und Blättern", () => {
  render(<PlaceVariants items={items} orientation="white" />);
  fireEvent.click(screen.getByRole("button", { name: "3…Sf6" }));
  expect(screen.getByRole("button", { name: "3…Sf6" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("Zweispringerspiel")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Voriger Zug" }));
  expect(screen.getByRole("img", { name: "Stellung nach 3.Lc4" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Nächster Zug" }).hasAttribute("disabled")).toBe(false);
});

test("Abspielen beginnt am Anfang und läuft bis zum letzten Zug", () => {
  vi.useFakeTimers();
  render(<PlaceVariants items={[items[0]]} orientation="black" />);
  expect(screen.queryByRole("group")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Abspielen" }));
  expect(screen.getByRole("img", { name: "Stellung nach Grundstellung" })).toBeTruthy();
  act(() => { vi.advanceTimersByTime(STEP_MS); });
  expect(screen.getByRole("img", { name: "Stellung nach 1.e4" })).toBeTruthy();
  for (let i = 0; i < 6; i++) act(() => { vi.advanceTimersByTime(STEP_MS); });
  expect(screen.getByRole("img", { name: "Stellung nach 3…Lc5" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Abspielen" })).toBeTruthy();
});
