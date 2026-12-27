import { act, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { Chess } from "chess.js";
import { expect, test, vi } from "vitest";
import type { BoardProps } from "../src/ui/components/Board";

let board: BoardProps;
vi.mock("../src/ui/components/Board", () => ({ Board: (p: BoardProps) => { board = p; return <div data-testid="board" data-movable={p.movable ? "1" : "0"} />; } }));
const { ErsteAufgabe, LOESUNG, PARTIE } = await import("../src/ui/screens/ErsteAufgabe");
const ready = () => waitFor(() => expect(screen.getByTestId("board").dataset.movable).toBe("1"));
const zug = (m: string) => act(() => board.onMove!(m.slice(0, 2), m.slice(2, 4)));

test("the built-in task is legal and really mate in one", () => {
  const g = new Chess();
  for (const m of [...PARTIE, LOESUNG]) g.move({ from: m.slice(0, 2), to: m.slice(2, 4) });
  expect(g.isCheckmate()).toBe(true);
});

test("a wrong move leads to a hint, then to an arrow, then to success", async () => {
  const onDone = vi.fn();
  render(<ErsteAufgabe onDone={onDone} zugMs={1} />);
  await ready();
  zug("h5e5");
  await ready();
  expect(screen.getByRole("status").textContent).toContain("f7");
  expect(board.focus).toEqual(["f7"]);
  zug("g1f3");
  await ready();
  expect(board.arrows).toEqual([{ from: "h5", to: "f7", color: "green" }]);
  zug(LOESUNG);
  expect(screen.getByRole("status").textContent).toContain("Schachmatt!");
  fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
  expect(onDone).toHaveBeenCalledTimes(1);
});
