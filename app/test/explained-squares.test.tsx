import { fireEvent, render, screen } from "@testing-library/preact";
import { beforeEach, expect, test } from "vitest";
import notesFixture from "./fixtures/notes-italian.json";
import type { BoardProps } from "../src/ui/components/Board";
import { OpeningGuide } from "../src/ui/components/OpeningGuide";
import { VariationExplorer } from "../src/ui/components/VariationViewer";
import { setVoiceEnabled } from "../src/core/voice";
import type { Notes } from "../src/data/notes";

beforeEach(() => setVoiceEnabled(false, true));
const marked = (c: Element) => [...c.querySelectorAll(".sq-ref")].map(e => e.textContent);

test("the guide rings the squares Gambi talks about and marks them in the text", () => {
  const { container } = render(<OpeningGuide slug="italian-game-white" color="white" />);
  for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole("button", { name: "Nächster Zug" }));
  // 3.Lc4: „Dein Läufer zielt auf f7 …“
  expect(container.querySelector('[data-square="f7"]')!.classList.contains("mini-sq--focus")).toBe(true);
  expect(container.querySelectorAll(".mini-sq--focus")).toHaveLength(1);
  expect(marked(container)).toEqual(["f7"]);
  expect(screen.getByRole("img", { name: /^Stellung nach/ }).getAttribute("aria-label")).toBe("Stellung nach 3.Lc4, markiert: f7");
});

function FakeBoard(p: BoardProps) {
  return <div data-testid="board" data-focus={(p.focus ?? []).join(",")} />;
}

test("the variation viewer rings only squares from the explanation, not from the move names", () => {
  const { container } = render(<VariationExplorer notes={notesFixture as Notes} color="white" name="Italian Game" Board={FakeBoard} />);
  fireEvent.click(screen.getByRole("button", { name: "Giuoco Piano" }));
  for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: "Nächster Zug" }));
  // „Auf 1…e5 antwortest du mit 2.Sf3: greift den Bauern e5 an …“ – nur das e5 der Erklärung zählt
  expect(screen.getByTestId("board").dataset.focus).toBe("e5");
  expect(marked(container)).toEqual(["e5"]);
  expect(container.querySelector(".viewer__text p")!.textContent).toBe("Auf 1…e5 antwortest du mit 2.Sf3: greift den Bauern e5 an und entwickelt den Springer.");
});
