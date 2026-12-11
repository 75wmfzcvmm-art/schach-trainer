import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import notesFixture from "./fixtures/notes-italian.json";
import type { BoardProps } from "../src/ui/components/Board";
import { VariationExplorer } from "../src/ui/components/VariationViewer";
import type { Notes } from "../src/data/notes";

/** Ganzer Satz einer Erklärung – Feldnamen darin sind eigene Elemente. */
const sentence = (t: string) => screen.getByText((_, el) => el?.tagName === "P" && el.textContent === t);

function FakeBoard(p: BoardProps) {
  return <div data-testid="board" data-fen={p.fen} />;
}
const notes = notesFixture as Notes;

test("lists the variations and walks through one with explanations and warnings", async () => {
  render(<VariationExplorer notes={notes} color="white" name="Italian Game" Board={FakeBoard} />);
  expect(screen.getByRole("button", { name: "Zweispringerspiel im Nachzug" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Giuoco Piano" }));
  expect(screen.getByText("0/3")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Nächster Zug" }));
  expect(sentence("1.e4: besetzt das Zentrum und öffnet dem Läufer f1 den Weg.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Nächster Zug" }));
  expect(sentence("1…e5: besetzt das Zentrum.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Nächster Zug" }));
  expect(sentence("Auf 1…e5 antwortest du mit 2.Sf3: greift den Bauern e5 an und entwickelt den Springer.")).toBeTruthy();
  expect(screen.getByText(/Nicht 2\.d3 – der Bauer steht dann/)).toBeTruthy();
  expect(screen.getByTestId("board").dataset.fen).toContain("5N2");
  fireEvent.click(screen.getByRole("button", { name: "Alle Varianten" }));
  expect(screen.getByRole("button", { name: "Giuoco Piano" })).toBeTruthy();
});

test("play runs through the variation; the eval bar shows the evaluation", async () => {
  const evaluate = vi.fn(async () => ({ whiteWin: 0.55, text: "+0,3", label: "Bewertung +0,3" }));
  render(<VariationExplorer notes={notes} color="white" name="Italian Game" Board={FakeBoard} evaluate={evaluate} stepMs={5} />);
  fireEvent.click(screen.getByRole("button", { name: "Giuoco Piano" }));
  expect(await screen.findByRole("meter", { name: "Bewertung +0,3" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Abspielen" }));
  await waitFor(() => expect(screen.getByText("3/3")).toBeTruthy());
});
