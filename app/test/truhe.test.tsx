import { fireEvent, render, screen } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { loadBlitze } from "../src/core/blitze";
import { dayKey } from "../src/core/progress";
import { SKINS } from "../src/core/skins";
import { putMeta, resetDb } from "../src/data/db";
import { HomeView, type HomeData } from "../src/ui/screens/Home";
import { Truhe } from "../src/ui/components/Truhe";

beforeEach(async () => { await resetDb(); });

const base: HomeData = {
  streak: 0, due: 0, fresh: 0, unseen: 0, newPerDay: 10, backupDue: false, hour: 9, active: [],
};

const weekDays = (now: Date, count: number) => {
  const offset = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
  return Array.from({ length: count }, (_, i) => dayKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
};

const view = (chest: NonNullable<HomeData["chest"]>, onReload?: () => void) => (
  <HomeView data={{ ...base, chest }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onReload={onReload} />
);

test("die Karte „Wochen-Truhe“ zeigt Fortschritt mit sieben Kästchen", () => {
  const { container } = render(<Truhe status={{ days: 3, need: 5, ready: false, opened: false }} />);
  expect(screen.getByRole("heading", { name: "Wochen-Truhe" })).toBeTruthy();
  expect(screen.getByText("3 von 5 Tagen")).toBeTruthy();
  expect(container.querySelectorAll(".truhe__tag")).toHaveLength(7);
  expect(container.querySelectorAll(".truhe__tag--an")).toHaveLength(3);
  expect(screen.queryByRole("button", { name: "Truhe öffnen" })).toBeNull();
});

test("auf „Heute“ erscheint die Truhe nur, wenn sie bereit ist und noch nicht geöffnet wurde", () => {
  const nichtBereit = render(view({ days: 3, need: 5, ready: false, opened: false }));
  expect(screen.queryByRole("heading", { name: "Wochen-Truhe" })).toBeNull();
  nichtBereit.unmount();

  const geoeffnet = render(view({ days: 5, need: 5, ready: true, opened: true }));
  expect(screen.queryByRole("heading", { name: "Wochen-Truhe" })).toBeNull();
  geoeffnet.unmount();

  render(view({ days: 5, need: 5, ready: true, opened: false }));
  expect(screen.getByRole("heading", { name: "Wochen-Truhe" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Truhe öffnen" })).toBeTruthy();
});

test("bei 5 Trainingstagen erscheint „Truhe öffnen“ und die Truhe wackelt", () => {
  const { container } = render(view({ days: 5, need: 5, ready: true, opened: false }));
  expect(screen.getByText("5 von 5 Tagen")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Truhe öffnen" })).toBeTruthy();
  expect(container.querySelector(".truhe__bild--wackeln")).toBeTruthy();
});

test("Öffnen zeigt die Blitz-Belohnung; „Super“ schließt und lädt die Startseite neu", async () => {
  await putMeta("progress", { days: weekDays(new Date(), 5) });
  await putMeta("skins", { owned: SKINS.map(s => s.id), worn: {} });
  const onReload = vi.fn();
  render(view({ days: 5, need: 5, ready: true, opened: false }, onReload));
  fireEvent.click(screen.getByRole("button", { name: "Truhe öffnen" }));
  expect(await screen.findByRole("dialog", { name: "Wochen-Truhe" })).toBeTruthy();
  expect(await screen.findByText("+100")).toBeTruthy();
  expect(screen.getByRole("img", { name: "100 Blitze" })).toBeTruthy();
  expect((await loadBlitze()).guthaben).toBe(100);
  fireEvent.click(screen.getByRole("button", { name: "Super" }));
  expect(onReload).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("dialog", { name: "Wochen-Truhe" })).toBeNull();
  expect(screen.getByText("Nächste Truhe ab Montag")).toBeTruthy();
});

test("Öffnen zeigt einen neuen Skin mit Bild", async () => {
  await putMeta("progress", { days: weekDays(new Date(), 5) });
  const zufall = vi.spyOn(Math, "random").mockReturnValue(0);
  try {
    render(view({ days: 5, need: 5, ready: true, opened: false }));
    fireEvent.click(screen.getByRole("button", { name: "Truhe öffnen" }));
    expect(await screen.findByRole("dialog", { name: "Wochen-Truhe" })).toBeTruthy();
    expect(await screen.findByText("Knappe")).toBeTruthy();
    expect(document.querySelector(".truhe-belohnung__skin svg")).toBeTruthy();
  } finally {
    zufall.mockRestore();
  }
});
