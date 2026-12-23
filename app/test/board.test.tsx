import { fireEvent, render } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import { Board, type BoardProps } from "../src/ui/components/Board";
import { applyMove, parseFen } from "../src/ui/components/boardModel";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const AFTER = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
const dests = () => new Map([["e2", ["e3", "e4"]]]);
const props = (over: Partial<BoardProps> = {}): BoardProps => ({ fen: START, orientation: "white", movable: { color: "white", dests: dests() }, ...over });

/** Brett 400×400 px an (0,0): Feld e2 hat die Mitte (225, 325), e4 (225, 225). */
function setup(over: Partial<BoardProps> = {}) {
  const r = render(<Board {...props(over)} />);
  const board = r.container.querySelector("cg-board") as HTMLElement;
  board.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 400, right: 400, bottom: 400, x: 0, y: 0, toJSON: () => ({}) });
  return { ...r, board };
}
const tap = (el: HTMLElement, x: number, y: number, id = 1) => {
  fireEvent.pointerDown(el, { button: 0, pointerId: id, clientX: x, clientY: y });
  fireEvent.pointerUp(el, { pointerId: id, clientX: x, clientY: y });
};
const pieceOn = (c: Element, sq: string) => c.querySelector(`piece[data-square="${sq}"]`);

test("tapping a piece and then its target square plays the move", () => {
  const onMove = vi.fn();
  const { board, container } = setup({ onMove });
  tap(board, 225, 325);
  expect(container.querySelectorAll("square.selected")).toHaveLength(1);
  expect(container.querySelectorAll("square.move-dest")).toHaveLength(2);
  tap(board, 225, 225, 2);
  expect(onMove).toHaveBeenCalledWith("e2", "e4");
});

test("a slightly wobbly tap keeps the piece selected", () => {
  const { board, container } = setup();
  fireEvent.pointerDown(board, { button: 0, pointerId: 1, clientX: 225, clientY: 325 });
  fireEvent.pointerMove(board, { pointerId: 1, clientX: 231, clientY: 329 });
  fireEvent.pointerUp(board, { pointerId: 1, clientX: 231, clientY: 329 });
  expect(container.querySelectorAll("square.selected")).toHaveLength(1);
  expect(container.querySelector("piece.dragging")).toBeNull();
});

test("dragging lifts the piece and dropping on a target plays the move", () => {
  const onMove = vi.fn();
  const { board, container } = setup({ onMove });
  fireEvent.pointerDown(board, { button: 0, pointerId: 1, clientX: 225, clientY: 325 });
  fireEvent.pointerMove(board, { pointerId: 1, clientX: 225, clientY: 270 });
  expect(container.querySelector("piece.dragging")).not.toBeNull();
  expect(container.querySelector("piece.ghost")).not.toBeNull();
  fireEvent.pointerUp(board, { pointerId: 1, clientX: 225, clientY: 225 });
  expect(onMove).toHaveBeenCalledWith("e2", "e4");
  expect(container.querySelector("piece.dragging")).toBeNull();
});

test("a move the app accepts shows the new position", () => {
  const { board, container, rerender } = setup();
  tap(board, 225, 325); tap(board, 225, 225, 2);
  rerender(<Board {...props({ fen: AFTER, movable: null })} />);
  expect(pieceOn(container, "e4")).not.toBeNull();
  expect(pieceOn(container, "e2")).toBeNull();
});

test("a move the app rejects snaps back on the next render", () => {
  const { board, container, rerender } = setup();
  tap(board, 225, 325); tap(board, 225, 225, 2);
  expect(pieceOn(container, "e4")).not.toBeNull();     // sofort gezeigt
  rerender(<Board {...props()} />);                      // App rendert, Stellung unverändert
  expect(pieceOn(container, "e2")).not.toBeNull();
  expect(pieceOn(container, "e4")).toBeNull();
});

test("re-rendering the same position keeps the piece elements (no restarted animation)", () => {
  const { container, rerender } = setup();
  const before = pieceOn(container, "e2");
  rerender(<Board {...props()} />);
  expect(pieceOn(container, "e2")).toBe(before);
});

test("a moved piece keeps its element so it glides to the new square", () => {
  const { container, rerender } = setup();
  const pawn = pieceOn(container, "e2");
  rerender(<Board {...props({ fen: AFTER })} />);
  expect(pieceOn(container, "e4")).toBe(pawn);
});

test("the moved piece glides above the others, castling lifts king and rook", () => {
  const before = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1";
  const { container, rerender } = setup({ fen: before, movable: null });
  expect(container.querySelectorAll("piece.moved")).toHaveLength(0);
  rerender(<Board {...props({ fen: "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R4RK1 b kq - 1 1", movable: null })} />);
  expect([...container.querySelectorAll<HTMLElement>("piece.moved")].map(p => p.dataset.square).sort()).toEqual(["f1", "g1"]);
  rerender(<Board {...props({ fen: "r3k2r/pppp1ppp/8/4p3/8/8/PPPPPPPP/R4RK1 w kq - 0 2", movable: null })} />);
  expect([...container.querySelectorAll<HTMLElement>("piece.moved")].map(p => p.dataset.square)).toEqual(["e5"]);
});

test("castling and en passant move everything in one step", () => {
  const on = (fen: string, from: string, to: string) => new Set(applyMove(parseFen(fen), from, to).map(p => `${p.color[0]}${p.role}${p.square}`));
  const wk = on("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "e1", "g1");
  expect(wk).toEqual(new Set(["wkingg1", "wrookf1", "wrooka1", "bkinge8", "brooka8", "brookh8"]));
  const bq = on("r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1", "e8", "c8");
  expect(bq).toEqual(new Set(["wkinge1", "wrooka1", "wrookh1", "bkingc8", "brookd8", "brookh8"]));
  expect(on("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2", "e5", "d6")).toEqual(new Set(["wkinge1", "bkinge8", "wpawnd6"]));
  // Normaler Königsschritt lässt die Türme stehen
  expect(on("4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1", "e1", "f1")).toContain("wrookh1");
});

test("a locked board ignores taps and reports none", () => {
  const onMove = vi.fn();
  const { board, container } = setup({ movable: null, onMove });
  tap(board, 225, 325);
  expect(container.querySelector("square.selected")).toBeNull();
  expect(container.querySelector(".board-wrap")!.getAttribute("data-movable")).toBe("none");
});

test("hint and focus squares get their classes with rounded outer corners", () => {
  const { container } = setup({ hint: ["e2"], focus: ["d4", "e4"] });
  expect(container.querySelector("square.hint")).not.toBeNull();
  expect(container.querySelectorAll("square.focus")).toHaveLength(2);
  expect(container.querySelector("square.focus.r-tl")).not.toBeNull();
});

test("arrows in all three colors are drawn", () => {
  const arrows = (["red", "green", "blue"] as const).map(color => ({ from: "e2", to: "e4", color }));
  const { container } = setup({ arrows });
  expect(container.querySelectorAll(".board-arrows line")).toHaveLength(3);
});

test("check marks the king of the side to move", () => {
  const { container } = setup({ check: true });
  const sq = container.querySelector("square.check") as HTMLElement;
  expect(sq).not.toBeNull();
  expect(sq.style.transform).toBe((pieceOn(container, "e1") as HTMLElement).style.transform);
});

test("a view-only board lets the page scroll and cannot be moved", () => {
  const { board, container } = setup({ viewOnly: true });
  expect(board.classList.contains("view-only")).toBe(true);
  tap(board, 225, 325);
  expect(container.querySelector("square.selected")).toBeNull();
});

test("the big board draws its own coordinates", () => {
  const { container } = setup();
  expect(container.querySelectorAll(".board-wrap .coord--file")).toHaveLength(8);
});

/** Wird ein Element im DOM umgehängt, bricht der Browser seine laufende Bewegung ab: die Figur springt. */
const AFTER_E5 = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";
const AFTER_NF3 = "rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2";
const CASTLE_BEFORE = "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4";
const CASTLE_AFTER = "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4";
test.each([
  ["e2-e4", START, AFTER, "e2", "e4"],
  ["e7-e5", AFTER, AFTER_E5, "e7", "e5"],
  ["Sg1-f3", AFTER_E5, AFTER_NF3, "g1", "f3"],
  ["Rochade", CASTLE_BEFORE, CASTLE_AFTER, "e1", "g1"],
])("a move glides because no piece is re-attached to the board: %s", (_name, before, after, from, to) => {
  const { container, rerender } = render(<Board {...props({ fen: before, movable: null })} />);
  const man = pieceOn(container, from);
  const observer = new MutationObserver(() => {});
  observer.observe(container, { childList: true, subtree: true });

  rerender(<Board {...props({ fen: after, movable: null, lastMove: [from, to] })} />);

  const attached = observer.takeRecords().flatMap(r => [...r.addedNodes])
    .filter(n => n.nodeName.toLowerCase() === "piece").map(n => (n as HTMLElement).dataset.square);
  observer.disconnect();
  expect(attached).toEqual([]);
  expect(pieceOn(container, to)).toBe(man);
});

test("angelegte Skins erscheinen nur auf den eigenen Figuren und bleiben beim Ziehen bei ihrer Figur", () => {
  const skins = { side: "white" as const, worn: { e2: "pawn-pirat", d1: "queen-zauberin" } };
  const { container, rerender } = render(<Board {...props({ skins })} />);
  expect(pieceOn(container, "e2")?.getAttribute("data-skin")).toBe("pawn-pirat");
  expect(pieceOn(container, "d1")?.getAttribute("data-skin")).toBe("queen-zauberin");
  expect(pieceOn(container, "d1")?.querySelector("svg")).toBeTruthy();
  expect(pieceOn(container, "e7")?.getAttribute("data-skin")).toBeNull();
  expect(container.querySelectorAll("piece.skin")).toHaveLength(2);
  rerender(<Board {...props({ skins, fen: AFTER })} />);
  expect(pieceOn(container, "e4")?.getAttribute("data-skin")).toBe("pawn-pirat");
  expect(pieceOn(container, "e2")).toBeNull();
});

test("ohne Skins zeigt das Brett die gewohnten Figuren", () => {
  const { container } = render(<Board {...props()} />);
  expect(container.querySelectorAll("piece.skin")).toHaveLength(0);
  expect(container.querySelector("piece svg")).toBeNull();
});
