import { act, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { describe, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import type { BoardProps } from "../src/ui/components/Board";
import { Train, type TrainDeps } from "../src/ui/screens/Train";
import { trapSquare } from "../src/ui/screens/train/falle";
import { FalleMoment } from "../src/ui/components/FalleMoment";
import type { Card } from "../src/core/types";

test("Feld der geschlagenen Figur", () => expect(trapSquare("4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1", ["d1d5"])).toBe("d5"));
test("ohne Schlag bei Schach der König", () => expect(trapSquare("4k3/8/8/8/8/8/8/R3K3 w - - 0 1", ["a1a8"])).toBe("e8"));
test("sonst das erste Zielfeld", () => expect(trapSquare("4k3/8/8/8/8/8/8/R3K3 w - - 0 1", ["a1a4"])).toBe("a4"));

const trap = example.cards[0] as Card;
let board: BoardProps;
function FakeBoard(p: BoardProps) {
  board = p;
  return <div data-testid="board" data-fen={p.fen} data-movable={p.movable ? "1" : "0"} />;
}
const move = (uci: string) => act(() => board.onMove!(uci.slice(0, 2), uci.slice(2, 4)));
const movable = () => screen.getByTestId("board").dataset.movable === "1";
function deps(over: Partial<TrainDeps> = {}): TrainDeps {
  return {
    grade: vi.fn(async () => ({ mastered: false })),
    threat: vi.fn(async () => ({ arrow: ["d8", "h4"] as [string, string], text: "Der Gegner droht Dh4." })),
    exists: () => true,
    onFinish: vi.fn(),
    replayMs: 5, replyMs: 1, nextMs: 1,
    Board: FakeBoard,
    ...over,
  };
}
async function falleGeloest(d: TrainDeps, card: Card = trap) {
  render(<Train cards={[card]} deps={d} />);
  await waitFor(() => expect(movable()).toBe(true));
  move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
  await screen.findByRole("button", { name: "Weiter" });
}

describe("Falle-Moment", () => {
  test("Falle gelöst → Effekt da, nach Weiter weg", async () => {
    const d = deps();
    await falleGeloest(d);
    expect(document.querySelector(".falle-moment")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
    await waitFor(() => expect(document.querySelector(".falle-moment")).toBeNull());
  });

  test("Effekt meldet nach 900 ms das Ende, vorher nicht", () => {
    vi.useFakeTimers();
    try {
      const done = vi.fn();
      render(<FalleMoment col={3} row={4} onDone={done} />);
      const el = document.querySelector(".falle-moment") as HTMLElement;
      expect(el.getAttribute("aria-hidden")).toBe("true");
      expect(el.style.left).toBe("43.75%");
      expect(el.style.top).toBe("56.25%");
      act(() => { vi.advanceTimersByTime(899); });
      expect(done).not.toHaveBeenCalled();
      act(() => { vi.advanceTimersByTime(1); });
      expect(done).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  test("Linien-Karte → nie da", async () => {
    await falleGeloest(deps(), { ...trap, type: "line" });
    expect(document.querySelector(".falle-moment")).toBeNull();
  });
});
