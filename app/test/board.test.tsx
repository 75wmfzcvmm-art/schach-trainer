import { fireEvent, render } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";

const api = {
  set: vi.fn(), setAutoShapes: vi.fn(), destroy: vi.fn(),
  getKeyAtDomPos: vi.fn(() => "e4"),
  board: "",
  getFen: vi.fn(() => api.board),
  state: { draggable: { current: undefined as undefined | { started: boolean } } },
};
vi.mock("chessground", () => ({ Chessground: vi.fn(() => api) }));
const { Board } = await import("../src/ui/components/Board");

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const AFTER = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
const dests = () => new Map([["e2", ["e3", "e4"]]]);
const fenCalls = () => api.set.mock.calls.filter(([c]) => "fen" in c);

beforeEach(() => {
  vi.clearAllMocks();
  api.state.draggable.current = undefined;
  // chessground-Nachbildung: das Brett zeigt, was zuletzt gesetzt wurde
  api.set.mockImplementation((c: { fen?: string }) => { if (c.fen) api.board = c.fen.split(" ")[0]; });
});

test("re-render with the same position does not reset the board (no cut animations or drags)", () => {
  const { rerender } = render(<Board fen={START} orientation="white" movable={{ color: "white", dests: dests() }} />);
  rerender(<Board fen={START} orientation="white" movable={{ color: "white", dests: dests() }} />);
  rerender(<Board fen={START} orientation="white" movable={{ color: "white", dests: dests() }} />);
  expect(fenCalls()).toHaveLength(1);
  expect(api.setAutoShapes).toHaveBeenCalledTimes(1);
});

test("locking the board updates movability without touching the position", () => {
  const { rerender } = render(<Board fen={START} orientation="white" movable={{ color: "white", dests: dests() }} />);
  rerender(<Board fen={START} orientation="white" movable={null} />);
  expect(fenCalls()).toHaveLength(1);
  const last = api.set.mock.calls.at(-1)![0];
  expect(last).not.toHaveProperty("fen");
  expect(last.movable.color).toBeUndefined();
});

test("a new position is passed to the board", () => {
  const { rerender } = render(<Board fen={START} orientation="white" movable={null} />);
  rerender(<Board fen={AFTER} orientation="white" movable={null} lastMove={["e2", "e4"]} />);
  expect(fenCalls().map(([c]) => c.fen)).toEqual([START, AFTER]);
});

test("while dragging, the square under the finger is highlighted", () => {
  const { container } = render(<Board fen={START} orientation="white" movable={{ color: "white", dests: dests() }} />);
  const wrap = container.querySelector(".board-wrap")!;
  const board = container.querySelector(".board") as HTMLElement;
  board.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 400, right: 400, bottom: 400, x: 0, y: 0, toJSON() {} });
  const hover = () => container.querySelector(".board-hover") as HTMLElement;
  fireEvent.pointerMove(wrap, { clientX: 210, clientY: 210 });
  expect(hover().hidden).toBe(true); // nicht am Ziehen
  board.appendChild(Object.assign(document.createElement("piece"), { className: "white pawn dragging" }));
  fireEvent.pointerMove(wrap, { clientX: 210, clientY: 210 }); // Feld e4 (Spalte 4, Zeile 4 von oben)
  expect(hover().hidden).toBe(false);
  // Zielkreis ist zwei Felder breit und mittig auf e4 (Feldecke 50 % minus halbes Feld)
  expect(hover().style.left).toBe("43.75%");
  expect(hover().style.top).toBe("43.75%");
  fireEvent.pointerUp(wrap);
  expect(hover().hidden).toBe(true);
});

test("a move the app did not accept snaps back on the next render", () => {
  const { rerender } = render(<Board fen={START} orientation="white" movable={{ color: "white", dests: dests() }} />);
  api.board = AFTER.split(" ")[0]; // chessground hat den (falschen) Zug schon ausgeführt
  rerender(<Board fen={START} orientation="white" movable={null} />);
  expect(fenCalls().map(([c]) => c.fen)).toEqual([START, START]);
});

test("the board follows the chosen animation speed", () => {
  const { rerender } = render(<Board fen={START} orientation="white" movable={null} animationMs={300} />);
  rerender(<Board fen={START} orientation="white" movable={null} animationMs={540} />);
  expect(api.set.mock.calls.some(([c]) => c.animation?.duration === 540)).toBe(true);
});

test("a board only for viewing lets the page scroll (no touch blocking, no interaction)", async () => {
  const { Chessground } = await import("chessground");
  render(<Board fen={START} orientation="white" movable={null} viewOnly />);
  const config = (Chessground as unknown as { mock: { calls: [unknown, { viewOnly?: boolean; blockTouchScroll?: boolean }][] } }).mock.calls.at(-1)![1];
  expect(config.viewOnly).toBe(true);
  expect(config.blockTouchScroll).toBe(false);
});

test("a hint shades the given squares only a little (unobtrusive)", () => {
  const { rerender } = render(<Board fen={START} orientation="white" movable={null} hint={["e2"]} />);
  const withHint = api.set.mock.calls.map(([c]) => c).filter(c => "highlight" in c).at(-1);
  expect([...withHint.highlight.custom.entries()]).toEqual([["e2", "hint"]]);
  rerender(<Board fen={START} orientation="white" movable={null} hint={[]} />);
  const cleared = api.set.mock.calls.map(([c]) => c).filter(c => "highlight" in c).at(-1);
  expect(cleared.highlight.custom.size).toBe(0);
});

test("a skinned piece is drawn as its costumed figure, and goes back to normal when the skin is gone", () => {
  const { container, rerender } = render(<Board fen={START} orientation="white" movable={null} />);
  const cg = container.querySelector(".board")!;
  const king = document.createElement("piece") as HTMLElement & { cgKey?: string };
  king.className = "white king"; king.cgKey = "e1"; cg.appendChild(king);
  const pawn = document.createElement("piece") as HTMLElement & { cgKey?: string };
  pawn.className = "white pawn"; pawn.cgKey = "h2"; cg.appendChild(pawn);
  rerender(<Board fen={START} orientation="white" movable={null} marks={[{ square: "e1", skin: "king-echter-koenig" }]} />);
  expect(king.dataset.skin).toBe("king-echter-koenig");
  expect(king.style.backgroundImage).toContain("data:image/svg+xml");
  expect(pawn.dataset.skin).toBeUndefined();
  rerender(<Board fen={START} orientation="white" movable={null} marks={[]} />);
  expect(king.dataset.skin).toBeUndefined();
  expect(king.style.backgroundImage).toBe("");
});

test("the big board draws its own coordinates above the pieces instead of chessground's", async () => {
  const { Chessground } = await import("chessground");
  const { container } = render(<Board fen={START} orientation="white" movable={null} />);
  expect((Chessground as unknown as { mock: { calls: [unknown, { coordinates: boolean }][] } }).mock.calls.at(-1)![1].coordinates).toBe(false);
  expect(container.querySelectorAll(".board-wrap .coord--file")).toHaveLength(8);
});
