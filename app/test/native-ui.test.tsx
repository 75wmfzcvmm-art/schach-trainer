import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { REMINDER_META } from "../src/core/reminder";
import { setNative, type Native } from "../src/core/native";
import { dbAvailable, getMeta, putMeta, resetDb } from "../src/data/db";
import { ErinnerungEinstellung, ErinnerungKarte } from "../src/ui/components/Erinnerung";
import { Lizenzen } from "../src/ui/components/Lizenzen";
import { StorageNotice } from "../src/ui/components/StorageNotice";
import { toast } from "../src/ui/components/Feedback";
import { SettingsScreen } from "../src/ui/screens/Settings";
import { Onboarding } from "../src/ui/screens/Onboarding";

const mockCatalog = vi.hoisted(() => ({
  index: { version: 2, entries: [
    { slug: "italian-game-white", name: "Italian Game", color: "white", counts: {}, generated: "", hash: "h", moves: [] },
    { slug: "scandinavian-defense-black", name: "Scandinavian Defense", color: "black", counts: {}, generated: "", hash: "h", moves: [] },
  ] },
  active: [] as string[], pending: [] as string[], stats: {} as Record<string, never>, error: null as string | null,
  toggle: vi.fn(async (slug: string) => { mockCatalog.active = [...mockCatalog.active, slug]; }),
}));
vi.mock("../src/ui/useCatalog", () => ({ useCatalog: () => mockCatalog }));

vi.mock("../src/ui/components/Feedback", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/ui/components/Feedback")>()),
  toast: vi.fn(),
}));

const fakeNative = (over: Partial<Native> = {}): Native => ({
  haptic: vi.fn(),
  setReminder: vi.fn(async () => true),
  clearReminder: vi.fn(async () => undefined),
  askReview: vi.fn(),
  appleLogin: vi.fn(async () => ({ idToken: "", code: "" })),
  webLogin: vi.fn(async () => ""),
  vault: { get: async () => null, set: async () => undefined },
  ...over,
});

const KARTE = "Soll ich dich morgen erinnern?";
let createObjectURL: ReturnType<typeof vi.fn>;
let clickSpy: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  await resetDb();
  vi.clearAllMocks();
  mockCatalog.active = [];
  mockCatalog.toggle.mockClear();
  setNative(null);
  dbAvailable.value = true;
  createObjectURL = vi.fn(() => "blob:zugzy-test");
  URL.createObjectURL = createObjectURL as unknown as typeof URL.createObjectURL;
  URL.revokeObjectURL = vi.fn() as unknown as typeof URL.revokeObjectURL;
  clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
});

afterEach(() => {
  setNative(null);
  dbAvailable.value = true;
  clickSpy.mockRestore();
  vi.unstubAllGlobals();
});

describe("ErinnerungKarte native", () => {
  test("offers a notification reminder, schedules it and hides the card", async () => {
    const setReminder = vi.fn(async () => true);
    setNative(fakeNative({ setReminder }));
    render(<ErinnerungKarte />);

    expect(await screen.findByText(KARTE)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "In den Kalender" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Erinnere mich" }));

    await waitFor(() => expect(screen.queryByText(KARTE)).toBeNull());
    expect(setReminder).toHaveBeenCalledWith("19:00");
    const meta = await getMeta<{ time: string; at: string }>(REMINDER_META);
    expect(meta?.time).toBe("19:00");
    expect(meta?.at).toBeTruthy();
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(clickSpy).not.toHaveBeenCalled();
  });

  test("when notifications are denied a toast explains it, nothing is stored and the card stays", async () => {
    const setReminder = vi.fn(async () => false);
    setNative(fakeNative({ setReminder }));
    render(<ErinnerungKarte />);

    fireEvent.click(await screen.findByRole("button", { name: "Erinnere mich" }));

    await waitFor(() => expect(toast).toHaveBeenCalledWith("Mitteilungen sind aus. Erlaube sie in den iPhone-Einstellungen.", 5000));
    expect(await getMeta(REMINDER_META)).toBeUndefined();
    expect(screen.getByText(KARTE)).toBeTruthy();
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(clickSpy).not.toHaveBeenCalled();
  });
});

describe("ErinnerungEinstellung native", () => {
  test("turn on, turn off and change time", async () => {
    const setReminder = vi.fn(async () => true);
    const clearReminder = vi.fn(async () => undefined);
    setNative(fakeNative({ setReminder, clearReminder }));
    render(<ErinnerungEinstellung />);

    fireEvent.click(await screen.findByRole("button", { name: "Einschalten" }));
    expect(await screen.findByText("Jeden Tag um 19:00 Uhr.")).toBeTruthy();
    expect(setReminder).toHaveBeenCalledWith("19:00");
    expect(screen.getByRole("button", { name: "Ausschalten" })).toBeTruthy();
    await waitFor(async () => expect((await getMeta<{ time: string }>(REMINDER_META))?.time).toBe("19:00"));

    const input = screen.getByLabelText("Uhrzeit") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "07:30" } });
    const change = await screen.findByRole("button", { name: "Ändern" });
    fireEvent.click(change);

    await waitFor(() => expect(setReminder).toHaveBeenCalledWith("07:30"));
    expect(await screen.findByText("Jeden Tag um 07:30 Uhr.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ausschalten" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Ausschalten" }));
    await waitFor(() => expect(clearReminder).toHaveBeenCalledTimes(1));
    await waitFor(async () => expect(await getMeta(REMINDER_META)).toEqual({ off: true }));
    expect(await screen.findByRole("button", { name: "Einschalten" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Ausschalten" })).toBeNull();
  });

  test("changing the time when active shows Ändern and schedules the new time", async () => {
    await putMeta(REMINDER_META, { time: "19:00", at: "2026-12-01T06:00:00.000Z" });
    const setReminder = vi.fn(async () => true);
    setNative(fakeNative({ setReminder }));
    render(<ErinnerungEinstellung />);

    await waitFor(() => expect((screen.getByLabelText("Uhrzeit") as HTMLInputElement).value).toBe("19:00"));
    expect(await screen.findByText("Jeden Tag um 19:00 Uhr.")).toBeTruthy();
    const input = screen.getByLabelText("Uhrzeit") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "06:45" } });
    fireEvent.click(await screen.findByRole("button", { name: "Ändern" }));

    await waitFor(() => expect(setReminder).toHaveBeenCalledWith("06:45"));
    expect(await screen.findByText("Jeden Tag um 06:45 Uhr.")).toBeTruthy();
  });
});

describe("StorageNotice and Lizenzen", () => {
  test("StorageNotice uses the native wording when storage is unavailable", () => {
    setNative(fakeNative());
    dbAvailable.value = false;
    render(<StorageNotice />);

    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Speichern klappt gerade nicht.");
    expect(alert.textContent).toContain("Ist der Speicher voll?");
    expect(alert.textContent).not.toMatch(/Privates Surfen/);
  });

  test("Lizenzen opens a dialog and loads both license files", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      return {
        ok: true,
        text: async () => url.endsWith("engine/COPYING.txt") ? "GNU GPL TEXT" : "LICENSES TEXT",
      } as Response;
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<Lizenzen />);

    fireEvent.click(screen.getByRole("button", { name: "Lizenzen" }));
    expect(await screen.findByRole("dialog")).toBeTruthy();
    expect(await screen.findByText("LICENSES TEXT")).toBeTruthy();
    expect(screen.getByText("GNU GPL TEXT")).toBeTruthy();
    const urls = fetchMock.mock.calls.map(call => String(call[0]));
    expect(urls.some(u => u.endsWith("LICENSES.txt"))).toBe(true);
    expect(urls.some(u => u.endsWith("engine/COPYING.txt"))).toBe(true);
  });

  test("Lizenzen shows an error and retries loading", async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL): Promise<Response> => { throw new TypeError("offline"); });
    vi.stubGlobal("fetch", fetchMock);
    render(<Lizenzen />);

    fireEvent.click(screen.getByRole("button", { name: "Lizenzen" }));
    expect(await screen.findByText("Die Lizenztexte lassen sich gerade nicht laden.")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalled();

    fetchMock.mockImplementation(async (input: RequestInfo | URL): Promise<Response> => {
      const url = String(input);
      return {
        ok: true,
        text: async () => url.endsWith("engine/COPYING.txt") ? "GPL RETRY" : "LICENSES RETRY",
      } as Response;
    });
    fireEvent.click(screen.getByRole("button", { name: "Nochmal versuchen" }));
    expect(await screen.findByText("LICENSES RETRY")).toBeTruthy();
    expect(screen.getByText("GPL RETRY")).toBeTruthy();
  });
});

describe("Settings screen native", () => {
  test("contains no browser, home screen or download hints", async () => {
    setNative(fakeNative());
    const { container } = render(<SettingsScreen />);
    await screen.findByRole("heading", { name: "Das Wichtigste" });
    expect(screen.getByRole("button", { name: "Sicherung speichern" })).toBeTruthy();
    expect(container.textContent ?? "").not.toMatch(/Browser|Home-Bildschirm|privates Surfen|herunterladen/i);
  });
});

describe("Onboarding native", () => {
  async function chooseMinutes() {
    fireEvent.click(screen.getByRole("button", { name: "Ich kenne schon ein paar" }));
    fireEvent.click(await screen.findByRole("button", { name: /Weiter mit 1 Eröffnung/ }));
    await screen.findByRole("heading", { level: 1, name: "Wie viel Zeit hast du am Tag?" });
    fireEvent.click(screen.getByRole("button", { name: "10 Minuten, normal" }));
  }

  test("finishes after choosing minutes without asking to add it to the home screen", async () => {
    mockCatalog.active = ["italian-game-white"];
    setNative(fakeNative());
    const onDone = vi.fn();
    render(<Onboarding onDone={onDone} rating={async () => null} />);

    fireEvent.click(screen.getByRole("button", { name: "Überspringen" }));
    expect(screen.queryByText("Leg Zugzy auf deinen Home-Bildschirm")).toBeNull();
    await chooseMinutes();
    await waitFor(() => expect(onDone).toHaveBeenCalledWith("known"));
  });

  test("web shows the home screen step before any question, because progress stays with the installed app", async () => {
    mockCatalog.active = ["italian-game-white"];
    setNative(null);
    const onDone = vi.fn();
    render(<Onboarding onDone={onDone} rating={async () => null} />);

    fireEvent.click(screen.getByRole("button", { name: "Überspringen" }));
    expect(screen.getByText("Leg Zugzy auf deinen Home-Bildschirm")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Später" }));
    await chooseMinutes();
    await waitFor(() => expect(onDone).toHaveBeenCalledWith("known"));
  });

  test("the installed web app skips the home screen step", () => {
    setNative(null);
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("standalone"), addEventListener() {}, removeEventListener() {} }));
    render(<Onboarding onDone={vi.fn()} rating={async () => null} />);
    fireEvent.click(screen.getByRole("button", { name: "Überspringen" }));
    expect(screen.getByRole("heading", { name: "Wie gut kennst du Eröffnungen?" })).toBeTruthy();
    vi.unstubAllGlobals();
  });
});
