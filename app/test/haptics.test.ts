import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DEFAULT_SETTINGS, saveSettings } from "../src/core/settings";
import { ERROR_PATTERN, MOVE_PATTERN, SUCCESS_PATTERN, canVibrate, haptic, setVibrationEnabled, syncVibrationSetting } from "../src/core/haptics";
import { resetDb } from "../src/data/db";

let vibrate: ReturnType<typeof vi.fn>;

beforeEach(async () => {
  await resetDb();
  vibrate = vi.fn(() => true);
  Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true, writable: true });
  setVibrationEnabled(true);
});
afterEach(() => { delete (navigator as { vibrate?: unknown }).vibrate; });

test("each kind has its own short pattern", () => {
  expect(MOVE_PATTERN).toBe(10);
  expect(ERROR_PATTERN).toEqual([30, 40, 30]);
  expect(SUCCESS_PATTERN).toEqual([15, 30, 15, 30, 40]);
  haptic("move");
  haptic("error");
  haptic("success");
  expect(vibrate.mock.calls).toEqual([[10], [[30, 40, 30]], [[15, 30, 15, 30, 40]]]);
});

test("nothing vibrates when the setting is off", async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, vibration: false });
  await syncVibrationSetting();
  haptic("move");
  haptic("success");
  expect(vibrate).not.toHaveBeenCalled();
  setVibrationEnabled(true);
  haptic("move");
  expect(vibrate).toHaveBeenCalledTimes(1);
});

test("without navigator.vibrate nothing happens and canVibrate is false", () => {
  delete (navigator as { vibrate?: unknown }).vibrate;
  expect(canVibrate()).toBe(false);
  expect(() => haptic("error")).not.toThrow();
});

test("canVibrate is true when the device can vibrate", () => {
  expect(canVibrate()).toBe(true);
});

test("a throwing vibrate never breaks the training", () => {
  vibrate.mockImplementation(() => { throw new Error("blocked"); });
  expect(() => haptic("move")).not.toThrow();
});
