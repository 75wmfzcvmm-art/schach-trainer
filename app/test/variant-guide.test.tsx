import { fireEvent, render, screen } from "@testing-library/preact";
import { expect, test } from "vitest";
import { VariantGuide } from "../src/ui/components/VariantGuide";
import { parseVariants } from "../src/ui/variants";
import fixture from "./fixtures/variants-italian.json";

const v = parseVariants(fixture)!;

test("Landkarte zeigt, wo sich die Wege trennen, und führt zum Steckbrief", () => {
  render(<VariantGuide data={v} />);
  expect(screen.getByText("1.e4 e5 2.Sf3 Sc6 3.Lc4")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /3…Sf6.*Zweispringerspiel/ }));
  const open = document.querySelector("details[open]")!;
  expect(open.textContent).toMatch(/Schwarz greift sofort/);
});

test("Steckbrief mit vier Fragen; Verwechslung nur hinter einem Knopf", () => {
  render(<VariantGuide data={v} />);
  const card = document.getElementById("variante-giuoco-piano")!;
  for (const h of ["Worum geht es?", "Dein Ziel", "Was der Gegner will", "Die wichtigste Falle"]) expect(card.textContent).toContain(h);
  expect(screen.queryByText(/Nicht verwechseln mit dem Zweispringerspiel/)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Nicht verwechseln mit …" }));
  expect(screen.getByText(/Nicht verwechseln mit dem Zweispringerspiel/)).toBeTruthy();
});
