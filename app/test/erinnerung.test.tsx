import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { REMINDER_META } from "../src/core/reminder";
import { getMeta, putMeta, resetDb } from "../src/data/db";
import { ErinnerungEinstellung, ErinnerungKarte, ladeErinnerungHerunter } from "../src/ui/components/Erinnerung";
import { toast } from "../src/ui/components/Feedback";

vi.mock("../src/ui/components/Feedback", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/ui/components/Feedback")>()),
  toast: vi.fn(),
}));

const KARTE = "Soll ich dich morgen erinnern?";
let createObjectURL: ReturnType<typeof vi.fn>;
let revokeObjectURL: ReturnType<typeof vi.fn>;
let clickSpy: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  await resetDb();
  vi.clearAllMocks();
  createObjectURL = vi.fn(() => "blob:zugzy-test");
  revokeObjectURL = vi.fn();
  URL.createObjectURL = createObjectURL as unknown as typeof URL.createObjectURL;
  URL.revokeObjectURL = revokeObjectURL as unknown as typeof URL.revokeObjectURL;
  clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
});

afterEach(() => { clickSpy.mockRestore(); });

describe("ErinnerungKarte", () => {
  test("zeigt die Karte, wenn noch keine Erinnerung gespeichert ist", async () => {
    render(<ErinnerungKarte />);
    expect(await screen.findByText(KARTE)).toBeTruthy();
    expect((screen.getByLabelText("Uhrzeit") as HTMLInputElement).value).toBe("19:00");
    expect(screen.getByRole("button", { name: "In den Kalender" })).toBeTruthy();
  });

  test("„Nein danke“ blendet die Karte aus und speichert { off: true }", async () => {
    render(<ErinnerungKarte />);
    fireEvent.click(await screen.findByRole("button", { name: "Nein danke" }));
    expect(screen.queryByText(KARTE)).toBeNull();
    await waitFor(async () => expect(await getMeta(REMINDER_META)).toEqual({ off: true }));
  });

  test("ist ausgeblendet, wenn schon eine Erinnerung gesetzt ist", async () => {
    await putMeta(REMINDER_META, { time: "07:30", at: "2026-12-01T06:00:00.000Z" });
    render(<ErinnerungEinstellung />);
    // Warten, bis die Einstellung die gespeicherte Uhrzeit übernommen hat: dann ist die Ladung abgeschlossen.
    await waitFor(() => expect((screen.getByLabelText("Uhrzeit") as HTMLInputElement).value).toBe("07:30"));
    render(<ErinnerungKarte />);
    await new Promise(r => setTimeout(r, 50));
    expect(screen.queryByText(KARTE)).toBeNull();
  });

  test("ist ausgeblendet, wenn „off“ gespeichert ist", async () => {
    await putMeta(REMINDER_META, { off: true });
    render(<ErinnerungKarte />);
    await new Promise(r => setTimeout(r, 50));
    expect(screen.queryByText(KARTE)).toBeNull();
  });

  test("„In den Kalender“ lädt die .ics herunter, speichert die Erinnerung und blendet aus", async () => {
    render(<ErinnerungKarte />);
    fireEvent.click(await screen.findByRole("button", { name: "In den Kalender" }));
    await waitFor(() => expect(screen.queryByText(KARTE)).toBeNull());
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0] as Blob;
    expect(blob.type).toBe("text/calendar");
    const text = await blob.text();
    expect(text).toContain("BEGIN:VCALENDAR");
    expect(text).toContain("RRULE:FREQ=DAILY");
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledWith("Termin erstellt – bestätige ihn in deinem Kalender.");
    const meta = await getMeta<{ time: string; at: string }>(REMINDER_META);
    expect(meta?.time).toBe("19:00");
    await waitFor(() => expect(revokeObjectURL).toHaveBeenCalledWith("blob:zugzy-test"), { timeout: 2500 });
  });
});

describe("ErinnerungEinstellung", () => {
  test("zeigt Zeile und Knopf; Herunterladen speichert die gewählte Uhrzeit", async () => {
    render(<ErinnerungEinstellung />);
    expect(screen.getByText("Tägliche Erinnerung")).toBeTruthy();
    expect(screen.getByText("Ein täglicher Termin in deinem Kalender.", { exact: false })).toBeTruthy();
    const input = screen.getByLabelText("Uhrzeit") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "08:15" } });
    fireEvent.click(screen.getByRole("button", { name: "Termin erstellen" }));
    await waitFor(async () => expect((await getMeta<{ time: string }>(REMINDER_META))?.time).toBe("08:15"));
  });
});

describe("ladeErinnerungHerunter", () => {
  test("setzt den Dateinamen zugzy-erinnerung.ics", async () => {
    let download = "";
    clickSpy.mockImplementation(function (this: HTMLAnchorElement) { download = this.download; });
    await ladeErinnerungHerunter("19:00");
    expect(download).toBe("zugzy-erinnerung.ics");
  });
});
