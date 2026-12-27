import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { getMeta, putMeta, resetDb } from "../src/data/db";
import { challengeLink } from "../src/core/challenge";
import { haptic, setVibrationEnabled } from "../src/core/haptics";
import { native, setNative, WEB_APP, type Native } from "../src/core/native";
import { installIos } from "../src/native/ios";
import { wipeAllData } from "../src/core/wipe";
import { downloadBackup, SICHERN_LABEL } from "../src/ui/backupActions";

const plugins = vi.hoisted(() => ({
  impact: vi.fn(),
  notification: vi.fn(),
  requestPermissions: vi.fn(),
  cancel: vi.fn(),
  schedule: vi.fn(),
}));

vi.mock("@capacitor/haptics", () => ({
  Haptics: { impact: plugins.impact, notification: plugins.notification },
  ImpactStyle: { Light: "LIGHT" },
  NotificationType: { Warning: "WARNING", Success: "SUCCESS" },
}));

vi.mock("@capacitor/local-notifications", () => ({
  LocalNotifications: {
    requestPermissions: plugins.requestPermissions,
    cancel: plugins.cancel,
    schedule: plugins.schedule,
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  plugins.impact.mockResolvedValue(undefined);
  plugins.notification.mockResolvedValue(undefined);
  plugins.requestPermissions.mockResolvedValue({ display: "granted" });
  plugins.cancel.mockResolvedValue(undefined);
  plugins.schedule.mockResolvedValue(undefined);
  setNative(null);
  setVibrationEnabled(true);
});

afterEach(() => {
  setNative(null);
  setVibrationEnabled(true);
  delete (navigator as { vibrate?: unknown }).vibrate;
  delete (navigator as { share?: unknown }).share;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const fakeNative = (over: Partial<Native> = {}): Native => ({
  haptic: vi.fn(),
  setReminder: vi.fn(async () => true),
  clearReminder: vi.fn(async () => undefined), askReview: vi.fn(),
  appleLogin: vi.fn(async () => ({ idToken: "", code: "" })),
  webLogin: vi.fn(async () => ""),
  vault: { get: async () => null, set: async () => undefined },
  ...over,
});

describe("iOS bridge", () => {
  test("installIos installs the native bridge without asking for notification permission", () => {
    installIos();
    expect(native()).not.toBeNull();
    expect(plugins.requestPermissions).not.toHaveBeenCalled();
  });

  test("setReminder asks first, then replaces the reminder with a daily notification", async () => {
    installIos();
    const order: string[] = [];
    plugins.requestPermissions.mockImplementation(async () => {
      order.push("permission");
      return { display: "granted" };
    });
    plugins.cancel.mockImplementation(async () => { order.push("cancel"); });
    plugins.schedule.mockImplementation(async () => { order.push("schedule"); });

    const ok = await native()!.setReminder("07:05");

    expect(ok).toBe(true);
    expect(order).toEqual(["permission", "cancel", "schedule"]);
    expect(plugins.cancel).toHaveBeenCalledWith({ notifications: [{ id: 1 }] });
    const calls = plugins.schedule.mock.calls as unknown[][];
    expect(calls).toHaveLength(1);
    const payload = calls[0][0] as { notifications: { id: number; schedule: { on: { hour: number; minute: number } } }[] };
    expect(payload.notifications).toHaveLength(1);
    expect(payload.notifications[0].id).toBe(1);
    expect(payload.notifications[0].schedule.on).toEqual({ hour: 7, minute: 5 });
  });

  test("setReminder returns false and changes nothing when permission is denied", async () => {
    installIos();
    plugins.requestPermissions.mockResolvedValue({ display: "denied" });

    expect(await native()!.setReminder("07:05")).toBe(false);
    expect(plugins.requestPermissions).toHaveBeenCalledTimes(1);
    expect(plugins.cancel).not.toHaveBeenCalled();
    expect(plugins.schedule).not.toHaveBeenCalled();
  });

  test("clearReminder cancels notification id 1", async () => {
    installIos();
    await native()!.clearReminder();
    expect(plugins.cancel).toHaveBeenCalledWith({ notifications: [{ id: 1 }] });
  });

  test("haptic maps kinds to the right Taptic feedback", async () => {
    installIos();
    const n = native()!;
    n.haptic("move");
    expect(plugins.impact).toHaveBeenCalledWith({ style: "LIGHT" });
    expect(plugins.notification).not.toHaveBeenCalled();

    n.haptic("error");
    expect(plugins.notification).toHaveBeenLastCalledWith({ type: "WARNING" });

    n.haptic("success");
    expect(plugins.notification).toHaveBeenLastCalledWith({ type: "SUCCESS" });
    await Promise.resolve();
  });

  test("a rejected haptic plugin promise is swallowed", async () => {
    installIos();
    plugins.impact.mockRejectedValueOnce(new Error("no taptic engine"));
    plugins.notification.mockRejectedValueOnce(new Error("no taptic engine"));

    expect(() => native()!.haptic("move")).not.toThrow();
    expect(() => native()!.haptic("success")).not.toThrow();
    await new Promise(r => setTimeout(r, 10));
  });
});

describe("haptics on the bridge", () => {
  test("uses the native bridge instead of navigator.vibrate", () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true, writable: true });
    const hapticImpl = vi.fn();
    setNative(fakeNative({ haptic: hapticImpl }));

    haptic("move");
    haptic("error");

    expect(hapticImpl.mock.calls).toEqual([["move"], ["error"]]);
    expect(vibrate).not.toHaveBeenCalled();
  });

  test("with vibration disabled neither bridge nor navigator.vibrate is called", () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true, writable: true });
    const hapticImpl = vi.fn();
    setNative(fakeNative({ haptic: hapticImpl }));
    setVibrationEnabled(false);

    haptic("move");
    haptic("success");

    expect(hapticImpl).not.toHaveBeenCalled();
    expect(vibrate).not.toHaveBeenCalled();
  });

  test("without a bridge it falls back to navigator.vibrate", () => {
    const vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true, writable: true });
    setNative(null);

    haptic("move");
    haptic("success");

    expect(vibrate.mock.calls).toEqual([[10], [[15, 30, 15, 30, 40]]]);
  });
});

describe("challengeLink", () => {
  test("web link uses location.origin and the same hash as the native link", () => {
    setNative(null);
    const web = challengeLink("abc123", { tries: 2, seconds: 45 });
    setNative(fakeNative());
    const app = challengeLink("abc123", { tries: 2, seconds: 45 });

    expect(web.startsWith(location.origin)).toBe(true);
    expect(app.startsWith(`${WEB_APP}#/challenge/`)).toBe(true);
    expect(app).not.toContain("localhost");
    expect(app).not.toContain("capacitor");
    expect(new URL(web).hash).toBe(new URL(app).hash);
    expect(new URL(app).hash).toBe("#/challenge/abc123?t=2&s=45");
  });
});

describe("wipeAllData", () => {
  beforeEach(async () => { await resetDb(); });

  test("native clears the reminder and removes local data even if clearing the reminder fails", async () => {
    const clearReminder = vi.fn(async () => { throw new Error("notifications unavailable"); });
    setNative(fakeNative({ clearReminder }));
    await putMeta("settings", { dailyGoal: 30 });

    await wipeAllData();

    expect(clearReminder).toHaveBeenCalledTimes(1);
    expect(await getMeta("settings")).toBeUndefined();
  });

  test("web without a bridge still removes local data", async () => {
    setNative(null);
    await putMeta("settings", { dailyGoal: 30 });

    await wipeAllData();

    expect(await getMeta("settings")).toBeUndefined();
  });
});

describe("backupActions", () => {
  test("native shares a backup file instead of clicking a download link", async () => {
    setNative(fakeNative());
    const share = vi.fn(async (_data: ShareData) => undefined);
    Object.defineProperty(navigator, "share", { value: share, configurable: true, writable: true });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    await downloadBackup();

    expect(share).toHaveBeenCalledTimes(1);
    const data = share.mock.calls[0][0];
    expect(data.files).toHaveLength(1);
    const file = data.files![0];
    expect(file.name).toMatch(/^zugzy-sicherung-\d{4}-\d{2}-\d{2}\.json$/);
    const backup = JSON.parse(await file.text()) as { kind: string; version: number; settings: unknown };
    expect(backup.kind).toBe("muster-trainer-backup");
    expect(backup.version).toBe(2);
    expect(backup.settings).toBeTruthy();
    expect(click).not.toHaveBeenCalled();
  });

  test("native user abort resolves silently", async () => {
    setNative(fakeNative());
    const share = vi.fn(async () => { throw new DOMException("Abgebrochen", "AbortError"); });
    Object.defineProperty(navigator, "share", { value: share, configurable: true, writable: true });

    await expect(downloadBackup()).resolves.toBeUndefined();
    expect(share).toHaveBeenCalledTimes(1);
  });

  test("native share errors reject with a helpful German message", async () => {
    setNative(fakeNative());
    const share = vi.fn(async () => { throw new Error("kaputt"); });
    Object.defineProperty(navigator, "share", { value: share, configurable: true, writable: true });

    await expect(downloadBackup()).rejects.toThrow("Speichern hat nicht geklappt. Versuch es nochmal.");
  });

  test("backup label differs between native app and web", () => {
    setNative(fakeNative());
    expect(SICHERN_LABEL()).toBe("Sicherung speichern");
    setNative(null);
    expect(SICHERN_LABEL()).toBe("Sicherung herunterladen");
  });
});
