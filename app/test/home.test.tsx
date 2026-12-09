import { fireEvent, render, screen } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import { backupDue, HomeView, type HomeData } from "../src/ui/screens/Home";

const base: HomeData = {
  streak: 4, due: 8, fresh: 10, unseen: 0, newPerDay: 10, backupDue: false, hour: 9,
  active: [{ slug: "italian-game-white", name: "Italian Game", color: "white", mastered: 12, total: 40 }],
};

test("shows the estimated minutes first, the card counts below, and starts", () => {
  const onStart = vi.fn();
  render(<HomeView data={base} onStart={onStart} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByLabelText("etwa 9 Minuten")).toBeTruthy();       // 18 Karten à 30 s
  expect(screen.getByText("8 Wiederholungen · 10 neu")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Training starten/ }));
  expect(onStart).toHaveBeenCalled();
});

test("start disabled with reason when nothing due", () => {
  render(<HomeView data={{ ...base, due: 0, fresh: 0 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.queryByRole("button", { name: /Training starten/ })).toBeNull();
  expect(screen.getByText(/Alles erledigt/)).toBeTruthy();
});

test("daily limit reached: offers more new cards instead of 'all done'", () => {
  const onMore = vi.fn();
  render(<HomeView data={{ ...base, due: 0, fresh: 0, unseen: 117 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onMore={onMore} />);
  expect(screen.queryByText(/Alles erledigt/)).toBeNull();
  expect(screen.getByText(/Tageslimit von 10 neuen Karten/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Noch 10 neue Karten lernen" }));
  expect(onMore).toHaveBeenCalled();
});

test("no active entries leads to openings", () => {
  const onOpenings = vi.fn();
  render(<HomeView data={{ ...base, active: [], due: 0, fresh: 0 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={onOpenings} />);
  fireEvent.click(screen.getByRole("button", { name: /Eröffnung wählen/ }));
  expect(onOpenings).toHaveBeenCalled();
});

test("backup reminder after 7 days", () => {
  const now = new Date("2026-12-12T10:00:00Z");
  expect(backupDue(undefined, "2026-12-04", now)).toBe(true);
  expect(backupDue(undefined, "2026-12-10", now)).toBe(false);
  expect(backupDue("2026-12-06T10:00:00Z", "2026-12-01", now)).toBe(false);
  expect(backupDue("2026-12-04T10:00:00Z", "2026-12-01", now)).toBe(true);
  expect(backupDue(undefined, undefined, now)).toBe(false);
  render(<HomeView data={{ ...base, backupDue: true }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByText(/Sichere deinen Fortschritt/)).toBeTruthy();
});

test("active entries show mastered of total", () => {
  render(<HomeView data={base} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByText("12 von 40 gemeistert")).toBeTruthy();
  expect(screen.getByLabelText("Serie: 4 Tage")).toBeTruthy();
  expect(screen.getAllByRole("img", { name: /^Figur: / }).length).toBeGreaterThan(0);
});

import { dbAvailable } from "../src/data/db";
import { StorageNotice } from "../src/ui/components/StorageNotice";

test("storage notice appears only when saving is impossible", () => {
  dbAvailable.value = true;
  const { container } = render(<StorageNotice />);
  expect(container.textContent).toBe("");
  dbAvailable.value = false;
  render(<StorageNotice />);
  expect(screen.getByText(/Speichern gerade nicht möglich/)).toBeTruthy();
  dbAvailable.value = true;
});

test("the daily goal shows today's correct cards", () => {
  render(<HomeView data={{ ...base, daily: { solved: 3, goal: 10 } }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByRole("progressbar", { name: "Tagesziel: 3 von 10" })).toBeTruthy();
});

test("a reached daily goal is celebrated, also when nothing is left to train", () => {
  render(<HomeView data={{ ...base, due: 0, fresh: 0, daily: { solved: 12, goal: 10 } }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByText("Tagesziel geschafft")).toBeTruthy();
});

test("streak freezes in stock are shown next to the flame", () => {
  const { unmount } = render(<HomeView data={{ ...base, freezes: 1 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByLabelText("1 Serienschutz")).toBeTruthy();
  unmount();
  render(<HomeView data={{ ...base, freezes: 0 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.queryByLabelText(/Serienschutz/)).toBeNull();
});

test("the run of correct cards in a row is shown next to the flame, also between sessions", () => {
  const { unmount } = render(<HomeView data={{ ...base, combo: 7 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByLabelText("7 Karten in Folge richtig")).toBeTruthy();
  unmount();
  render(<HomeView data={{ ...base, combo: 0 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.queryByLabelText(/Karten in Folge richtig/)).toBeNull();
});
