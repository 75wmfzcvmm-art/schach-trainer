import { act, render, screen } from "@testing-library/preact";
import { afterEach, describe, expect, test, vi } from "vitest";
import { BlitzFlug } from "../src/ui/components/BlitzFlug";
import { BlitzZahl } from "../src/ui/components/Blitz";

function setReducedMotion(on: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true, writable: true,
    value: (q: string) => ({ matches: on && q.includes("prefers-reduced-motion"), media: q, addEventListener() {}, removeEventListener() {} }),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  delete (window as { matchMedia?: unknown }).matchMedia;
});

const from = { x: 120, y: 320 };
const to = { x: 210, y: 36 };

function framesMock() {
  let frames: FrameRequestCallback[] = [];
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", vi.fn((cb: FrameRequestCallback) => { frames.push(cb); return ++id; }));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  return {
    get offen() { return frames.length > 0; },
    step(dt: number) {
      const f = frames;
      frames = [];
      for (const cb of f) cb(dt);
    },
  };
}

describe("BlitzFlug", () => {
  test("n=5 rendert 5 Icons und 8 Funken", () => {
    setReducedMotion(false);
    framesMock();
    const { container } = render(<BlitzFlug n={5} from={from} to={to} onLand={() => undefined} onDone={() => undefined} />);
    expect(container.querySelectorAll(".blitz-flug__icon")).toHaveLength(5);
    expect(container.querySelectorAll(".blitz-funken i")).toHaveLength(8);
  });

  test("mit gemocktem requestAnimationFrame: onLand 5×, onDone 1×", () => {
    setReducedMotion(false);
    const raf = framesMock();
    const onLand = vi.fn();
    const onDone = vi.fn();
    render(<BlitzFlug n={5} from={from} to={to} onLand={onLand} onDone={onDone} />);
    let zeit = 0;
    for (let i = 0; i < 200 && raf.offen; i++) {
      zeit += 16;
      act(() => raf.step(zeit));
    }
    expect(onLand).toHaveBeenCalledTimes(5);
    expect(onLand.mock.calls.map(c => c[0])).toEqual([0, 1, 2, 3, 4]);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  test("reduzierte Bewegung: sofort onDone, keine Icons und keine Funken", () => {
    setReducedMotion(true);
    const onLand = vi.fn();
    const onDone = vi.fn();
    const { container } = render(<BlitzFlug n={5} from={from} to={to} onLand={onLand} onDone={onDone} />);
    expect(container.querySelectorAll(".blitz-flug__icon")).toHaveLength(0);
    expect(container.querySelectorAll(".blitz-funken")).toHaveLength(0);
    expect(onLand).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  test("ohne Layout (0,0): Flug übersprungen, onDone sofort", () => {
    setReducedMotion(false);
    framesMock();
    const onLand = vi.fn();
    const onDone = vi.fn();
    const { container } = render(<BlitzFlug n={5} from={{ x: 0, y: 0 }} to={{ x: 0, y: 0 }} onLand={onLand} onDone={onDone} />);
    expect(container.querySelectorAll(".blitz-flug__icon")).toHaveLength(0);
    expect(onLand).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  test("BlitzZahl spricht den Endwert, zeigt aber den Zwischenwert", () => {
    setReducedMotion(false);
    render(<BlitzZahl n={3} gesprochen={5} label="Blitze Guthaben" />);
    expect(screen.getByLabelText("5 Blitze Guthaben").textContent).toBe("3");
  });
});
