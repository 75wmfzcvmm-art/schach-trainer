import { act, fireEvent, render } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Sheet } from "../src/ui/components/Feedback";

const HEIGHT = 400;

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({
    x: 0, y: 0, top: 0, left: 0, right: 390, bottom: HEIGHT, width: 390, height: HEIGHT, toJSON: () => ({}),
  }) as DOMRect);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function setup() {
  const onClose = vi.fn();
  const view = render(<Sheet open onClose={onClose} title="Titel"><p>Inhalt</p></Sheet>);
  const sheet = view.container.querySelector<HTMLElement>(".sheet")!;
  const head = view.container.querySelector<HTMLElement>(".sheet__head")!;
  const backdrop = view.container.querySelector<HTMLElement>(".sheet-backdrop")!;
  return { onClose, sheet, head, backdrop };
}

const ptr = (clientY: number, extra: Record<string, unknown> = {}) => ({ pointerId: 1, isPrimary: true, pointerType: "touch", clientY, ...extra });
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

test("the sheet slides in: after mounting its state switches to open", async () => {
  const { sheet, backdrop } = setup();
  await act(async () => {});
  expect(sheet.dataset.state).toBe("open");
  expect(backdrop.dataset.state).toBe("open");
});

test("tapping the backdrop slides the sheet out and calls onClose only afterwards", async () => {
  const { onClose, sheet, backdrop } = setup();
  await act(async () => {});
  fireEvent.click(backdrop);
  expect(sheet.dataset.state).toBe("closing");
  wait(199);
  expect(onClose).not.toHaveBeenCalled();
  wait(1);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("the close button and Escape also slide out first", async () => {
  const { onClose, sheet } = setup();
  await act(async () => {});
  fireEvent.keyDown(window, { key: "Escape" });
  expect(sheet.dataset.state).toBe("closing");
  expect(onClose).not.toHaveBeenCalled();
  wait(200);
  expect(onClose).toHaveBeenCalledTimes(1);

  const second = setup();
  await act(async () => {});
  fireEvent.click(second.head.querySelector("button[aria-label='Schließen']")!);
  expect(second.sheet.dataset.state).toBe("closing");
  wait(200);
  expect(second.onClose).toHaveBeenCalledTimes(1);
});

test("the sheet follows the finger 1:1 while dragging down", async () => {
  const { sheet, head } = setup();
  await act(async () => {});
  fireEvent.pointerDown(head, ptr(100));
  wait(16);
  fireEvent.pointerMove(head, ptr(140));
  expect(sheet.style.transform).toBe("translate3d(0, 40px, 0)");
  expect(sheet.dataset.gesture).toBe("drag");
});

test("dragging up only gives a little (rubber band)", async () => {
  const { sheet, head } = setup();
  await act(async () => {});
  fireEvent.pointerDown(head, ptr(300));
  wait(16);
  fireEvent.pointerMove(head, ptr(200));
  const y = Number(/translate3d\(0, (-?[\d.]+)px, 0\)/.exec(sheet.style.transform)?.[1]);
  expect(y).toBeLessThan(0);
  expect(y).toBeGreaterThan(-40);
});

test("swiping down past a quarter of the height closes the sheet after the exit", async () => {
  const { onClose, sheet, head } = setup();
  await act(async () => {});
  fireEvent.pointerDown(head, ptr(100));
  for (const y of [140, 180, 220]) { wait(60); fireEvent.pointerMove(head, ptr(y)); }
  wait(300); // Finger steht still → keine Geschwindigkeit, nur die Strecke zählt (120 > 100)
  fireEvent.pointerUp(head, ptr(220));
  expect(sheet.dataset.state).toBe("closing");
  wait(199);
  expect(onClose).not.toHaveBeenCalled();
  wait(1);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("a short fast flick also closes the sheet", async () => {
  const { onClose, head } = setup();
  await act(async () => {});
  fireEvent.pointerDown(head, ptr(100));
  wait(16); fireEvent.pointerMove(head, ptr(110));
  wait(16); fireEvent.pointerMove(head, ptr(130));
  fireEvent.pointerUp(head, ptr(130));
  wait(200);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("a short slow swipe lets the sheet spring back and stay open", async () => {
  const { onClose, sheet, head } = setup();
  await act(async () => {});
  fireEvent.pointerDown(head, ptr(100));
  for (const y of [110, 120, 130]) { wait(200); fireEvent.pointerMove(head, ptr(y)); }
  fireEvent.pointerUp(head, ptr(130));
  expect(sheet.dataset.state).toBe("open");
  expect(sheet.style.transform).toBe("");
  expect(sheet.dataset.gesture).toBe("release");
  wait(1000);
  expect(onClose).not.toHaveBeenCalled();
});

test("a second finger is ignored", async () => {
  const { sheet, head } = setup();
  await act(async () => {});
  fireEvent.pointerDown(head, ptr(100));
  fireEvent.pointerDown(head, ptr(100, { pointerId: 2, isPrimary: false }));
  wait(16);
  fireEvent.pointerMove(head, ptr(400, { pointerId: 2, isPrimary: false }));
  expect(sheet.style.transform).toBe("translate3d(0, 0px, 0)");
});

test("the sheet API stays the same: open=false renders nothing", () => {
  const { container } = render(<Sheet open={false} onClose={() => {}}><p>x</p></Sheet>);
  expect(container.querySelector(".sheet")).toBeNull();
});

test("re-opening while sliding out turns the sheet around without unmounting", async () => {
  const onClose = vi.fn();
  const view = render(<Sheet open onClose={onClose}><p>x</p></Sheet>);
  await act(async () => {});
  view.rerender(<Sheet open={false} onClose={onClose}><p>x</p></Sheet>);
  const sheet = view.container.querySelector<HTMLElement>(".sheet")!;
  expect(sheet.dataset.state).toBe("closing");
  wait(100);
  view.rerender(<Sheet open onClose={onClose}><p>x</p></Sheet>);
  expect(view.container.querySelector(".sheet")).toBe(sheet);
  expect(sheet.dataset.state).toBe("open");
  wait(500);
  expect(view.container.querySelector(".sheet")).toBe(sheet);
  expect(onClose).not.toHaveBeenCalled();
});
