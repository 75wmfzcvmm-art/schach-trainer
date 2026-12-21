import { act, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, describe, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import type { BoardProps } from "../src/ui/components/Board";
import type { Card } from "../src/core/types";
import { readFileSync } from "node:fs";
import { Konfetti, RichtigRing } from "../src/ui/components/Effekte";
import { flammenGroesse, StreakFlame } from "../src/ui/components/StreakFlame";
import { Train } from "../src/ui/screens/Train";

function setReducedMotion(on: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true, writable: true,
    value: (q: string) => ({ matches: on && q.includes("prefers-reduced-motion"), media: q, addEventListener() {}, removeEventListener() {} }),
  });
}

afterEach(() => {
  delete (window as { matchMedia?: unknown }).matchMedia;
});

describe("Konfetti", () => {
  test("rendert count Teilchen", () => {
    setReducedMotion(false);
    const { container } = render(<Konfetti count={7} originX={120} originY={80} />);
    expect(container.querySelectorAll(".konfetti__teil")).toHaveLength(7);
  });

  test("rendert bei reduzierter Bewegung nichts", () => {
    setReducedMotion(true);
    const { container } = render(<Konfetti count={7} originX={120} originY={80} />);
    expect(container.querySelectorAll(".konfetti__teil")).toHaveLength(0);
    expect(container.firstChild).toBeNull();
  });
});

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

describe("Serien-Feier", () => {
  test("erscheint bei combo 5 mit „×5 Serie!“", async () => {
    setReducedMotion(false);
    const { container } = render(<Train cards={[trap]} deps={deps({ initialCombo: 4 })} />);
    await solve();
    expect(await screen.findByText("×5 Serie!")).toBeTruthy();
    expect(container.querySelectorAll(".konfetti__teil")).toHaveLength(24);
  });

  test("erscheint nicht bei combo 4", async () => {
    setReducedMotion(false);
    const { container } = render(<Train cards={[trap]} deps={deps({ initialCombo: 3 })} />);
    await solve();
    await screen.findByRole("button", { name: "Weiter" });
    // Gambi sagt bei Serien manchmal selbst „Was für eine Serie!“ – geprüft wird nur die Feier.
    expect(container.querySelector(".serie-feier")).toBeNull();
  });
});

describe("Welle, Flamme, Figuren (Task 7)", () => {
  test("RichtigRing zeichnet zusätzlich eine brettweite Welle", () => {
    const { container } = render(<RichtigRing col={3} row={4} />);
    expect(container.querySelector(".richtig-ring")).not.toBeNull();
    expect(container.querySelector(".richtig-welle")).not.toBeNull();
  });

  test("flammenGroesse wächst bis 30 Tage und dann nicht weiter", () => {
    expect(flammenGroesse(0)).toBe(1);
    expect(flammenGroesse(10)).toBeCloseTo(1.1);
    expect(flammenGroesse(90)).toBeCloseTo(1.3);
  });

  test("die Flamme trägt ihre Größe als --wuchs", () => {
    const { container } = render(<StreakFlame days={10} />);
    expect((container.querySelector(".streak__flamme") as HTMLElement).style.getPropertyValue("--wuchs")).toBe("1.1");
  });

  test("Figuren gleiten standardmäßig 140 ms mit ease-out", () => {
    const css = readFileSync(`${process.cwd()}/src/ui/theme/board.css`, "utf8");
    expect(css).toMatch(/transition:\s*transform var\(--piece-ms, 140ms\) var\(--ease-out\)/);
    expect(css).not.toMatch(/--piece-ms, 80ms/);
  });
});
