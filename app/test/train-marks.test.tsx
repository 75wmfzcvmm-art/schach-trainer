import { act, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { describe, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import type { BoardProps } from "../src/ui/components/Board";
import type { Card } from "../src/core/types";

vi.mock("../src/core/audio", async orig => ({ ...(await orig<object>()), playSound: () => undefined }));
const { Train } = await import("../src/ui/screens/Train");

const trap = example.cards[0] as Card;
let board: BoardProps;
function FakeBoard(p: BoardProps) { board = p; return <div data-testid="board" data-movable={p.movable ? "1" : "0"} />; }
const move = (uci: string) => act(() => board.onMove!(uci.slice(0, 2), uci.slice(2, 4)));
const movable = () => screen.getByTestId("board").dataset.movable === "1";
const deps = (over = {}) => ({
  grade: vi.fn(async () => ({ mastered: false })),
  threat: vi.fn(async () => ({ arrow: ["d8", "h4"] as [string, string], text: "Der Gegner droht Dh4." })),
  exists: () => true, onFinish: vi.fn(), replayMs: 5, replyMs: 1, nextMs: 1, Board: FakeBoard, ...over,
});
const solve = async () => {
  await waitFor(() => expect(movable()).toBe(true));
  move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
};

describe("Markierungen der kurzen Erklärung", () => {
  test("nach dem Lösen werden Felder und Züge aus dem Erklärtext markiert", async () => {
    const c = { ...trap, explainParts: { why: "4.Sxd4! nimmt zurück, danach steht der Springer auf d4." } } as Card;
    render(<Train cards={[c]} deps={deps({ explainMs: 1 })} />);
    await solve();
    await waitFor(() => expect(board.focus).toContain("d4"));
    expect(board.arrows).toContainEqual({ from: "f3", to: "d4", color: "green" });
  });

  test("beim Durchblättern verschwinden die Markierungen", async () => {
    const c = { ...trap, explainParts: { why: "4.Sxd4! nimmt zurück, danach steht der Springer auf d4." } } as Card;
    render(<Train cards={[c]} deps={deps({ explainMs: 1 })} />);
    await solve();
    await waitFor(() => expect(board.focus).toContain("d4"));
    fireEvent.click(await screen.findByRole("button", { name: "Zug zurück" }));
    await waitFor(() => expect(board.focus).toEqual([]));
    expect(board.arrows).toEqual([]);
  });
});
