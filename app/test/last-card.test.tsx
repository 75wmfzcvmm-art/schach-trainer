import { act, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import type { Card } from "../src/core/types";
import type { BoardProps } from "../src/ui/components/Board";
import { Train, type TrainDeps } from "../src/ui/screens/Train";

const trap = { ...(example.cards[0] as Card), tip: "MERKSATZ EINS" };
const second = { ...(example.cards[0] as Card), id: "zweite", tip: "MERKSATZ ZWEI" };
let board: BoardProps;
function FakeBoard(p: BoardProps) { board = p; return <div data-testid="board" data-movable={p.movable ? "1" : "0"} />; }
const move = (uci: string) => act(() => board.onMove!(uci.slice(0, 2), uci.slice(2, 4)));
const deps = (over: Partial<TrainDeps> = {}): TrainDeps => ({
  grade: vi.fn(async () => ({ mastered: false })),
  threat: vi.fn(async () => ({ arrow: ["d8", "h4"] as [string, string], text: "Dh4 droht." })),
  exists: () => true, onFinish: vi.fn(), replayMs: 1, replyMs: 1, explainMs: 0, Board: FakeBoard, ...over,
});
const ready = () => waitFor(() => expect(screen.getByTestId("board").dataset.movable).toBe("1"));
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
async function solve() { await ready(); move("f3d4"); await ready(); move("e1g1"); await screen.findByRole("button", { name: "Weiter" }); }

test("„Letzte Karte“ zeigt die vorige Karte, danach geht die Aufgabe an derselben Stelle weiter", async () => {
  const d = deps();
  render(<Train cards={[trap, second]} deps={d} />);
  await ready();
  expect(screen.queryByRole("button", { name: "Letzte Karte" })).toBeNull();   // noch keine vorige
  await solve();
  click("Weiter");
  await screen.findByRole("button", { name: "Letzte Karte" });
  await waitFor(() => expect(screen.queryByRole("button", { name: "Überspringen" })).toBeNull());
  move("f3d4"); await ready();
  const here = board.fen;
  click("Letzte Karte");
  expect(screen.getByText("MERKSATZ EINS")).toBeTruthy();
  const end = board.fen;
  click("Zug zurück");
  expect(board.fen).not.toBe(end);
  click("Zurück zur Aufgabe");
  expect(board.fen).toBe(here);
  expect(d.grade).toHaveBeenCalledTimes(1);
  move("e1g1");
  await screen.findByRole("button", { name: "Weiter" });
  await waitFor(() => expect(d.grade).toHaveBeenCalledTimes(2));
});

test("während des Vorspielens geöffnet: das Vorspiel beginnt danach neu", async () => {
  render(<Train cards={[trap, second]} deps={deps({ replayMs: 40 })} />);
  await solve();
  click("Weiter");
  fireEvent.click(await screen.findByRole("button", { name: "Letzte Karte" }));
  await act(async () => { await new Promise(r => setTimeout(r, 400)); });
  expect(screen.getByRole("button", { name: "Zurück zur Aufgabe" })).toBeTruthy();
  click("Zurück zur Aufgabe");
  expect(screen.getByRole("button", { name: "Überspringen" })).toBeTruthy();
  await solve();
});

test("kommt dieselbe Karte gleich wieder, gibt es den Knopf nicht (er verriete die Lösung)", async () => {
  render(<Train cards={[trap]} deps={deps()} />);
  await ready();
  move("d2d3");
  fireEvent.click(await screen.findByRole("button", { name: /Nochmal/ }));
  await solve();
  click("Weiter");
  await ready();
  expect(screen.queryByRole("button", { name: "Letzte Karte" })).toBeNull();
});
