import { act, fireEvent, render, screen } from "@testing-library/preact";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { BoardProps } from "../src/ui/components/Board";
import { BasicsView } from "../src/ui/screens/Basics";
import { LESSONS } from "../src/core/lessons";
import { currentView, lessonParam, navigate } from "../src/ui/router";

let board: BoardProps;
vi.mock("../src/ui/components/Board", () => ({ Board: (props: BoardProps) => {
  board = props;
  return <div data-testid="board" data-fen={props.fen} data-view-only={props.viewOnly ? "1" : "0"} />;
} }));
const move = (uci: string) => act(() => board.onMove?.(uci.slice(0, 2), uci.slice(2, 4)));
const reachTask = () => { for (let i = 0; i < LESSONS[0].slides.length; i++) fireEvent.click(screen.getByRole("button", { name: "Weiter" })); };

beforeEach(() => { board = {} as BoardProps; });

describe("BasicsView", () => {
  test("shows five lessons and marks completed lessons", () => {
    render(<BasicsView done={["zentrum"]} onDone={vi.fn()} onBack={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Grundlagen" })).toBeTruthy();
    expect(screen.getByText("Fünf kurze Lektionen über die wichtigsten Eröffnungsregeln.")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /Das Zentrum|Figuren entwickeln|König in Sicherheit|Nicht zweimal dieselbe Figur|Die Dame nicht zu früh/ })).toHaveLength(5);
    expect(screen.getByLabelText("erledigt")).toBeTruthy();
  });

  test("steps through slides and solves a task", () => {
    const onDone = vi.fn();
    render(<BasicsView done={[]} start="zentrum" onDone={onDone} onBack={vi.fn()} />);
    reachTask();
    expect(screen.getByText(LESSONS[0].task.prompt)).toBeTruthy();
    expect(board.movable?.dests.get("e2")).toContain("e4");
    move("e2e4");
    expect(screen.getByText(LESSONS[0].task.success)).toBeTruthy();
    expect(onDone).toHaveBeenCalledWith("zentrum");
    expect(screen.getByRole("button", { name: "Nächste Lektion" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Zum Training" })).toBeTruthy();
  });

  test("shows task feedback, resets after wrong moves, and reveals solution after three", () => {
    render(<BasicsView done={[]} start="zentrum" onDone={vi.fn()} onBack={vi.fn()} />);
    reachTask();
    move("a2a3");
    expect(screen.getByText(LESSONS[0].task.wrong.a2a3)).toBeTruthy();
    expect(screen.getByTestId("board").getAttribute("data-fen")).toBe(LESSONS[0].task.fen);
    move("a2a3"); move("a2a3");
    expect(screen.getByText("So geht es: zieh den markierten Zug.")).toBeTruthy();
    expect(board.arrows).toContainEqual({ from: "e2", to: "e4", color: "green" });
  });

  test("the next lesson starts fresh at its first slide", () => {
    render(<BasicsView done={[]} start="zentrum" onDone={vi.fn()} onBack={vi.fn()} />);
    reachTask();
    move("e2e4");
    fireEvent.click(screen.getByRole("button", { name: "Nächste Lektion" }));
    expect(screen.getByText(`1 von ${LESSONS[1].slides.length}`)).toBeTruthy();
    expect(screen.getByText(LESSONS[1].slides[0].title)).toBeTruthy();
    expect(screen.queryByText(LESSONS[0].task.success)).toBeNull();
  });

  test("back button calls onBack", () => {
    const onBack = vi.fn();
    render(<BasicsView done={[]} onDone={vi.fn()} onBack={onBack} />);
    fireEvent.click(screen.getByRole("button", { name: "Zurück" }));
    expect(onBack).toHaveBeenCalled();
  });
});

test("router parses a lesson id while retaining the basics view", () => {
  act(() => { location.hash = "#/basics/koenig"; window.dispatchEvent(new HashChangeEvent("hashchange")); });
  expect(currentView.value).toBe("basics");
  expect(lessonParam()).toBe("koenig");
  navigate("home");
});
