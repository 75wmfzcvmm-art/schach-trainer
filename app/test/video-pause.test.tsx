import { act, fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, expect, test, vi } from "vitest";
import { VideoPause, VIDEO_SECONDS } from "../src/ui/components/VideoPause";

afterEach(() => { vi.useRealTimers(); });

test("nach 15 s erscheint „Serienschutz erhalten!“ und „Super“ ruft onDone", () => {
  vi.useFakeTimers();
  const onDone = vi.fn();
  const onClose = vi.fn();
  render(<VideoPause onDone={onDone} onClose={onClose} />);
  expect(screen.getByRole("dialog", { name: "Video für Serienschutz" })).toBeTruthy();
  expect(screen.queryByText("Serienschutz erhalten!")).toBeNull();

  act(() => { vi.advanceTimersByTime(VIDEO_SECONDS * 1000); });

  expect(screen.getByText("Serienschutz erhalten!")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Super" }));
  expect(onDone).toHaveBeenCalledTimes(1);
  expect(onClose).not.toHaveBeenCalled();
});

test("Schließen vorher ruft onClose und nie onDone", () => {
  vi.useFakeTimers();
  const onDone = vi.fn();
  const onClose = vi.fn();
  render(<VideoPause onDone={onDone} onClose={onClose} />);

  act(() => { vi.advanceTimersByTime(6000); });
  fireEvent.click(screen.getByRole("button", { name: "Schließen" }));

  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onDone).not.toHaveBeenCalled();
});

test("die Untertitel wechseln alle 3 s", () => {
  vi.useFakeTimers();
  render(<VideoPause onDone={vi.fn()} onClose={vi.fn()} />);
  expect(screen.getByText("Gambi übt seinen Siegestanz …")).toBeTruthy();
  act(() => { vi.advanceTimersByTime(3000); });
  expect(screen.getByText("… und vergisst dabei die Rochade.")).toBeTruthy();
  act(() => { vi.advanceTimersByTime(3000); });
  expect(screen.getByText("Ein Springer springt. Gambi springt mit.")).toBeTruthy();
});

test("der Timer wird beim Unmount aufgeräumt", () => {
  vi.useFakeTimers();
  const onDone = vi.fn();
  const { unmount } = render(<VideoPause onDone={onDone} onClose={vi.fn()} />);
  unmount();
  act(() => { vi.advanceTimersByTime(VIDEO_SECONDS * 1000); });
  expect(onDone).not.toHaveBeenCalled();
});
