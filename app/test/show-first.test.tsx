import { act, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import { showFirst } from "../src/core/adapt";
import { INTRO_GAP, SessionQueue } from "../src/core/scheduler";
import type { Card } from "../src/core/types";
import type { BoardProps } from "../src/ui/components/Board";
import { Train, type TrainDeps } from "../src/ui/screens/Train";

const cards = example.cards as Card[];
const line = cards.find(c => c.type === "line")!;
const trap = cards.find(c => c.type === "trap_punish")!;
let board: BoardProps;
function FakeBoard(p: BoardProps) { board = p; return <div data-testid="board" data-movable={p.movable ? "1" : "0"} />; }
const deps = (over: Partial<TrainDeps> = {}): TrainDeps => ({
  grade: vi.fn(async () => ({ mastered: false })), threat: vi.fn(() => Promise.reject(new Error("ohne Engine"))),
  exists: () => true, onFinish: vi.fn(), replayMs: 5, replyMs: 1, explainMs: 1, isNew: () => true, Board: FakeBoard, ...over,
});
const ready = () => waitFor(() => expect(screen.getByTestId("board").dataset.movable).toBe("1"));
const own = (c: Card) => c.solution.filter((_, i) => i % 2 === 0);
async function solve(c: Card) {
  for (const m of own(c)) { await ready(); act(() => board.onMove!(m.slice(0, 2), m.slice(2, 4))); }
  await screen.findByRole("button", { name: "Weiter" });
}

test("only new lines are shown first, puzzles stay puzzles", () => {
  expect(showFirst(line, true)).toBe(true);
  expect(showFirst(line, false)).toBe(false);
  expect(showFirst(trap, true)).toBe(false);
});

test("a shown line comes back after a few other cards and counts in the progress", () => {
  const list = ["a", "b", "c", "d"].map(id => ({ ...line, id }));
  const q = new SessionQueue(list, { intro: c => c.id === "a" });
  expect(q.progress).toEqual({ done: 0, total: 5 });
  const a = q.next(() => true)!;
  q.recordIntro(a);
  const order: string[] = [];
  for (let c = q.next(() => true); c; c = q.next(() => true)) { order.push(c.id); expect(q.needsIntro(c)).toBe(false); q.record(c, true); }
  expect(order).toEqual(["b", "c", "a", "d"]);
  expect(order.indexOf("a")).toBe(INTRO_GAP);
  expect(q.progress).toEqual({ done: 5, total: 5 });
});

test("a new line is shown, copied without a grade and then asked for real", async () => {
  const d = deps();
  render(<Train cards={[line]} deps={d} />);
  expect(screen.getByRole("button", { name: "Kenn ich schon" })).toBeTruthy();
  await screen.findByText(/Jetzt du: Spiel es selbst nach/);
  await solve(line);
  expect(screen.getByText(/Gleich frage ich dich das ohne Hilfe/)).toBeTruthy();
  expect(d.grade).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
  await solve(line);
  await waitFor(() => expect(d.grade).toHaveBeenCalledTimes(1));
  expect(vi.mocked(d.grade).mock.calls[0][1]).toBe("correct");
  fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
  await waitFor(() => expect(d.onFinish).toHaveBeenCalledWith(expect.objectContaining({ total: 1, correct: 1 })));
});

test("a mistake while copying neither grades nor breaks the row", async () => {
  const onCombo = vi.fn();
  const d = deps({ initialCombo: 4, onCombo });
  render(<Train cards={[line]} deps={d} />);
  await ready();
  expect(board.hint).toEqual([]);                        // Nachspielen ohne Markierung
  act(() => board.onMove!("a2", "a3"));
  fireEvent.click(await screen.findByRole("button", { name: /Nochmal \(/ }));
  await ready();
  expect(board.hint).toEqual([own(line)[0].slice(0, 2)]); // erst nach einem Fehler
  await solve(line);
  expect(onCombo).not.toHaveBeenCalled();
  expect(d.grade).not.toHaveBeenCalled();
});

test("“Kenn ich schon” asks and grades right away", async () => {
  const d = deps();
  render(<Train cards={[line]} deps={d} />);
  fireEvent.click(screen.getByRole("button", { name: "Kenn ich schon" }));
  await solve(line);
  await waitFor(() => expect(d.grade).toHaveBeenCalledTimes(1));
});

test("a tip marks the piece, then the target, and counts as help", async () => {
  const d = deps({ isNew: () => false });
  render(<Train cards={[trap]} deps={d} />);
  await ready();
  const first = trap.solution[0];
  fireEvent.click(screen.getByRole("button", { name: "Tipp" }));
  await waitFor(() => expect(board.focus).toEqual([first.slice(0, 2)]));
  fireEvent.click(screen.getByRole("button", { name: "Noch ein Tipp" }));
  await waitFor(() => expect(board.focus).toEqual([first.slice(0, 2), first.slice(2, 4)]));
  await solve(trap);
  await waitFor(() => expect(d.grade).toHaveBeenCalledWith(trap, "playable", expect.any(Number), expect.objectContaining({ hinted: true, mistakes: 0 })));
});
