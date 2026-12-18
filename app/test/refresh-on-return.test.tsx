import { act, render } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import { useRefreshOnReturn } from "../src/ui/refreshOnReturn";

function Probe({ cb }: { cb: () => void }) { useRefreshOnReturn(cb); return null; }
const setVisible = (v: "visible" | "hidden") => {
  Object.defineProperty(document, "visibilityState", { value: v, configurable: true });
  document.dispatchEvent(new Event("visibilitychange"));
};

test("rechnet neu, wenn die App wieder sichtbar wird – nicht beim Verstecken", async () => {
  const cb = vi.fn();
  const { unmount } = render(<Probe cb={cb} />);
  await act(async () => {});
  setVisible("hidden");
  expect(cb).not.toHaveBeenCalled();
  setVisible("visible");
  expect(cb).toHaveBeenCalledTimes(1);
  act(() => unmount());
  setVisible("visible");
  expect(cb).toHaveBeenCalledTimes(1);
});
