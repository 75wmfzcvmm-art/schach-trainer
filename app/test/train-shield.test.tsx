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
  exists: () => true, onFinish: vi.fn(), replayMs: 5, replyMs: 1, Board: FakeBoard, ...over,
});
const mistake = async () => {
  await waitFor(() => expect(movable()).toBe(true));
  move("a2a3");
};

describe("Serienschutz für die Blitz-Serie", () => {
  test("mit Schild im Vorrat lässt sich die gerissene Serie wiederherstellen", async () => {
    const use = vi.fn(async () => true);
    const onCombo = vi.fn();
    render(<Train cards={[trap]} deps={deps({
      initialCombo: 5, onCombo,
      shields: { count: 1, canVideo: false, use, earnByVideo: vi.fn(async () => 1) },
    })} />);
    await waitFor(() => expect(screen.getByLabelText("5 in Folge")).toBeTruthy());
    await mistake();
    const button = await screen.findByRole("button", { name: "Serienschutz einsetzen (1)" });
    expect(screen.getByText("×5 Serie gerissen!")).toBeTruthy();
    expect(onCombo).toHaveBeenLastCalledWith(0);
    fireEvent.click(button);
    await waitFor(() => expect(use).toHaveBeenCalledTimes(1));
    expect(await screen.findByLabelText("5 in Folge")).toBeTruthy();
    expect(onCombo).toHaveBeenLastCalledWith(5);
    expect(screen.getByText("Serie gerettet!")).toBeTruthy();
  });

  test("unter 3 in Folge gibt es kein Rettungs-Banner", async () => {
    render(<Train cards={[trap]} deps={deps({
      initialCombo: 2,
      shields: { count: 1, canVideo: true, use: vi.fn(async () => true), earnByVideo: vi.fn(async () => 1) },
    })} />);
    await mistake();
    await screen.findByRole("button", { name: "Nochmal (2/3)" });
    expect(screen.queryByText(/Serie gerissen/)).toBeNull();
    expect(screen.queryByRole("button", { name: /Serienschutz einsetzen|Video ansehen und retten/ })).toBeNull();
  });

  test("ohne Schild und mit Video-Möglichkeit wird das Video angeboten", async () => {
    render(<Train cards={[trap]} deps={deps({
      initialCombo: 4,
      shields: { count: 0, canVideo: true, use: vi.fn(async () => false), earnByVideo: vi.fn(async () => 1) },
    })} />);
    await mistake();
    const button = await screen.findByRole("button", { name: "Video ansehen und retten" });
    expect(screen.getByText("×4 Serie gerissen!")).toBeTruthy();
    fireEvent.click(button);
    expect(screen.getByRole("dialog", { name: "Video für Serienschutz" })).toBeTruthy();
  });

  test("ohne Schild und ohne Video gibt es nur den Text", async () => {
    render(<Train cards={[trap]} deps={deps({
      initialCombo: 4,
      shields: { count: 0, canVideo: false, use: vi.fn(async () => false), earnByVideo: vi.fn(async () => 0) },
    })} />);
    await mistake();
    expect(await screen.findByText("×4 Serie gerissen!")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Serienschutz einsetzen|Video ansehen und retten/ })).toBeNull();
  });
});
