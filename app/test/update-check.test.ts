import { afterEach, expect, test, vi } from "vitest";
import { checkOnReturn, UPDATE_CHECK_MS } from "../src/ui/update";

let stop = () => {};
afterEach(() => { stop(); vi.restoreAllMocks(); });
const come = (state: DocumentVisibilityState) => {
  vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
  document.dispatchEvent(new Event("visibilitychange"));
};

test("coming back to the app looks for a new version, but not every few seconds", () => {
  let t = 0;
  const update = vi.fn(() => Promise.resolve({} as ServiceWorkerRegistration));
  stop = checkOnReturn({ update }, () => t);
  come("visible");
  expect(update).not.toHaveBeenCalled();          // gerade erst gestartet
  t = UPDATE_CHECK_MS;
  come("hidden");
  expect(update).not.toHaveBeenCalled();          // Weggehen zählt nicht
  come("visible");
  come("visible");
  expect(update).toHaveBeenCalledTimes(1);
  t += UPDATE_CHECK_MS;
  come("visible");
  expect(update).toHaveBeenCalledTimes(2);
});

test("being offline while checking is harmless", async () => {
  let t = 0;
  const update = vi.fn(() => Promise.reject(new TypeError("offline")));
  stop = checkOnReturn({ update }, () => t);
  t = UPDATE_CHECK_MS;
  come("visible");
  await Promise.resolve();
  expect(update).toHaveBeenCalledTimes(1);
});
