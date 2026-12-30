import { ANIMATION_MS } from "../src/core/speed";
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
  test("erscheint bei combo 5 mit Siegel, Zahl und Band, ohne zweiten Ruf", async () => {
    setReducedMotion(false);
    const { container } = render(<Train cards={[trap]} deps={deps({ initialCombo: 4 })} />);
    await solve();
    await waitFor(() => expect(container.querySelector(".serie-feier__zahl")?.textContent).toContain("×5"), { timeout: 3000 });
    expect(container.querySelector(".serie-feier .feier__band")!.textContent).toBe("Serie");
    expect(container.querySelectorAll(".feier__funke")).toHaveLength(12);
    expect(container.textContent).not.toContain("in Folge!");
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

  test("Figuren gleiten mit eigener Kurve", () => {
    const css = readFileSync(`${process.cwd()}/src/ui/theme/board.css`, "utf8");
    expect(css).toMatch(/transition:\s*transform var\(--piece-ms, 80ms\) var\(--ease-piece\)/);
    // Eigene Ebene auch in Ruhe, sonst rückt die Figur nach dem Gleiten um einen Pixelbruchteil.
    expect(css).toMatch(/cg-board piece \{[^}]*will-change: transform/);
  });

  // Mit --ease-out stand die Figur ein Bild lang 1 px neben dem Feld und rückte dann nach.
  test("Figuren bremsen gleichmäßig und schleichen nicht am Ziel", () => {
    const tokens = readFileSync(`${process.cwd()}/src/ui/theme/tokens.css`, "utf8");
    const [x1, y1, x2, y2] = tokens.match(/--ease-piece:\s*cubic-bezier\(([^)]+)\)/)![1].split(",").map(Number);
    const at = (u: number, a: number, b: number) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * b + u ** 3;
    const ease = (t: number) => {
      let lo = 0, hi = 1;
      for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(m, x1, x2) < t) lo = m; else hi = m; }
      return at(lo, y1, y2);
    };
    // Bilder bei 60 Hz und „Normal“, Weg in Anteilen
    const frames = [0, 1, 2, 3, 4].map(i => ease((i * 1000) / 60 / ANIMATION_MS)).concat(1);
    const steps = frames.slice(1).map((v, i) => v - frames[i]);
    expect(steps[0]).toBeLessThan(0.5);
    for (let i = 1; i < steps.length; i++) expect(steps[i]).toBeLessThan(steps[i - 1]);
    expect(steps[steps.length - 1]).toBeGreaterThan(0.02);
  });
});
