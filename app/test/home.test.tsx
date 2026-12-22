import { fireEvent, render, screen } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import { setLeaderboardConfig, setLeaderboardFetcher } from "../src/core/leaderboard";
import { backupDue, HomeView, type HomeData } from "../src/ui/screens/Home";
import { ToastHost } from "../src/ui/components/Feedback";

const base: HomeData = {
  streak: 4, due: 8, fresh: 10, unseen: 0, newPerDay: 10, backupDue: false,
  active: [{ slug: "italian-game-white", name: "Italian Game", color: "white", mastered: 12, total: 40 }],
};

test("shows the estimated minutes first, the card counts below, and starts", () => {
  const onStart = vi.fn();
  render(<HomeView data={base} onStart={onStart} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByText("etwa 14 Minuten")).toBeTruthy();      // 18 Karten, mit erwarteten Wiederholungen und Zugabe
  expect(screen.getByText("8 Wiederholungen und 10 neue Karten")).toBeTruthy();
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
  expect(screen.getByText("Stark! Für heute ist alles geschafft. Lust auf neue Karten?")).toBeTruthy();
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
});

test("the backup reminder is a small line with a text button, not a big panel", () => {
  const onBackup = vi.fn();
  const { unmount } = render(<HomeView data={base} onStart={vi.fn()} onBackup={onBackup} onOpenings={vi.fn()} />);
  expect(screen.queryByRole("button", { name: "Sichern" })).toBeNull();
  unmount();
  render(<HomeView data={{ ...base, backupDue: true }} onStart={vi.fn()} onBackup={onBackup} onOpenings={vi.fn()} />);
  const button = screen.getByRole("button", { name: "Sichern" });
  const line = button.closest(".backup-note")!;
  expect(line).toBeTruthy();
  expect(line.className).not.toContain("panel");
  expect(line.textContent).toMatch(/Sichere deinen Fortschritt/);
  expect(line.querySelectorAll("p, strong").length).toBeLessThanOrEqual(1);   // ein Satz, keine Überschrift
  fireEvent.click(button);
  expect(onBackup).toHaveBeenCalled();
});

test("the daily goal sits at the bottom of the training card", () => {
  render(<HomeView data={{ ...base, daily: { solved: 7, goal: 10 } }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  const goal = screen.getByRole("progressbar", { name: "Tagesziel: 7 von 10" });
  const start = screen.getByRole("button", { name: /Training starten/ });
  const card = start.closest(".panel--hero")!;
  expect(goal.closest(".panel--hero")).toBe(card);
  expect(start.compareDocumentPosition(goal) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  const line = goal.closest(".daily")!;
  expect(line.textContent).toContain("7/10");
  expect(line.querySelector(".row")).toBeNull();   // Beschriftung, Balken und Zahl in einer Zeile
});

test("the leaderboard is no longer on the home screen", async () => {
  setLeaderboardConfig({ url: "https://test.supabase.co", key: "public-key" });
  setLeaderboardFetcher(vi.fn(async () => new Response("[]", { status: 200 })));
  try {
    render(<HomeView data={base} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
    await new Promise(r => setTimeout(r, 50));
    expect(screen.queryByText(/Rangliste/)).toBeNull();
    expect(screen.queryByLabelText("Dein Name für die Rangliste")).toBeNull();
  } finally {
    setLeaderboardConfig({ url: undefined, key: undefined });
  }
});

test("active entries show mastered of total under Dein Weg", () => {
  render(<HomeView data={base} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByText("12 von 40 gemeistert")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Dein Weg" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "4 Tage Serie, 0 Serienschutz" })).toBeTruthy();
  expect(screen.getAllByRole("img", { name: /^Figur: / }).length).toBeGreaterThan(0);
});

test("clicking a station opens its sheet", () => {
  const data = { ...base, active: [{ ...base.active[0], path: { stations: [{ name: "Italian Game: Classical Variation", stage: "learned" as const, solid: 2, mastered: 1, total: 3, locked: false, unlockAt: null }], current: null, badge: "bronze" as const } }] };
  render(<HomeView data={data} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "Italienische Partie: Klassische Variante: gelernt" }));
  expect(screen.getByRole("dialog", { name: "Italienische Partie: Klassische Variante" })).toBeTruthy();
  expect(screen.getByText("2 von 3 sitzen")).toBeTruthy();
});

test("locked stations show a lock, an accessible label and the strength hint", () => {
  const data = { ...base, active: [{ ...base.active[0], path: { stations: [
    { name: "Italian Game: Classical Variation", stage: "open" as const, solid: 0, mastered: 0, total: 3, locked: true, unlockAt: 1400 },
  ], current: null, badge: null } }] };
  render(<><HomeView data={data} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} /><ToastHost /></>);
  const button = screen.getByRole("button", { name: "Italienische Partie: Klassische Variante, gesperrt, frei ab Spielstärke 1400" });
  expect(button.querySelector("svg")).toBeTruthy();
  fireEvent.click(button);
  expect(screen.getByRole("status").textContent).toBe("Wird frei ab Spielstärke 1400. Deine Stärke steigt, wenn du Puzzles löst. Du kannst sie auch in den Einstellungen höher stellen.");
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

test("die Kopfzeile hat nur drei Anzeigen: Flamme, Serie und Blitze", () => {
  const { container } = render(<HomeView data={{ ...base, freezes: 2, combo: 7, shields: 1, balance: 1240 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onShop={vi.fn()} />);
  const badges = container.querySelector(".home__badges")!;
  expect(badges.children).toHaveLength(3);
  const flamme = screen.getByRole("button", { name: "4 Tage Serie, 2 Serienschutz" });
  const serie = screen.getByRole("button", { name: "7 Karten in Folge richtig, 1 Serienschutz" });
  const blitz = screen.getByRole("button", { name: "1.240 Blitze, Shop öffnen" });
  expect([...badges.children]).toEqual([flamme, serie, blitz]);
  expect(serie.textContent).toBe("×71");
  expect(serie.querySelector(".home__schutz-badge")?.textContent).toBe("1");
  expect(screen.queryByLabelText("2 Serienschutz für deine Tage-Serie")).toBeNull();
  expect(screen.queryByLabelText("1 Serienschutz für Blitz-Serie")).toBeNull();
});

test("die Flamme zeigt den Tages-Serienschutz als kleines Abzeichen nur wenn vorhanden", () => {
  const { container, unmount } = render(<HomeView data={{ ...base, freezes: 1 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  const flamme = screen.getByRole("button", { name: "4 Tage Serie, 1 Serienschutz" });
  expect(flamme.querySelector(".streak__schutz")?.textContent).toBe("1");
  unmount();

  const zweite = render(<HomeView data={{ ...base, freezes: 0 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByRole("button", { name: "4 Tage Serie, 0 Serienschutz" })).toBeTruthy();
  expect(zweite.container.querySelector(".streak__schutz")).toBeNull();
  expect(container).toBeTruthy();
});

test("Klick auf die Flamme öffnet das Blatt mit „Serienschutz für deine Tage-Serie“", () => {
  render(<HomeView data={{ ...base, freezes: 1 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "4 Tage Serie, 1 Serienschutz" }));
  expect(screen.getByRole("dialog", { name: "Serienschutz für deine Tage-Serie" })).toBeTruthy();
  expect(screen.getByText("Deine Serie: 4 Tage")).toBeTruthy();
  expect(screen.getByText("Verpasst du einen Tag, rettet ein Serienschutz deine Serie automatisch. Du musst nichts tun.")).toBeTruthy();
  expect(screen.getByText("Du bekommst einen für jede 7 Tage am Stück, höchstens 2 auf Vorrat.")).toBeTruthy();
  expect(screen.getByText("Du hast gerade 1.")).toBeTruthy();
});

test("Klick auf die Serie öffnet das Blatt mit „Serienschutz für deine Blitz-Serie“", () => {
  render(<HomeView data={{ ...base, combo: 5, shields: 2 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "5 Karten in Folge richtig, 2 Serienschutz" }));
  expect(screen.getByRole("dialog", { name: "Serienschutz für deine Blitz-Serie" })).toBeTruthy();
  expect(screen.getByText("Deine Serie: ×5 in Folge")).toBeTruthy();
  expect(screen.getByText("Machst du nach mindestens 3 richtigen Karten in Folge einen Fehler, kannst du ihn einsetzen. Dann bleibt deine Serie und du sammelst weiter mehr Blitze.")).toBeTruthy();
  expect(screen.getByText("Einen bekommst du einmal am Tag für ein kurzes Video auf dieser Seite, höchstens 2 auf Vorrat.")).toBeTruthy();
  expect(screen.getByText("Du hast gerade 2.")).toBeTruthy();
});

test("Serienschutz für die Blitz-Serie steht als Abzeichen an der Serie, nur wenn vorhanden", () => {
  const { unmount } = render(<HomeView data={{ ...base, combo: 7, shields: 2 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  const serie = screen.getByRole("button", { name: "7 Karten in Folge richtig, 2 Serienschutz" });
  expect(serie.querySelector(".home__schutz-badge")?.textContent).toBe("2");
  unmount();
  render(<HomeView data={{ ...base, combo: 7, shields: 0 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  const ohne = screen.getByRole("button", { name: "7 Karten in Folge richtig, 0 Serienschutz" });
  expect(ohne.querySelector(".home__schutz-badge")).toBeNull();
});

test("die Serie steht immer in der Kopfzeile, bei 0 gedimmt als ×0", () => {
  const { unmount } = render(<HomeView data={{ ...base, combo: 7 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByRole("button", { name: "7 Karten in Folge richtig, 0 Serienschutz" }).textContent).toBe("×7");
  unmount();
  render(<HomeView data={{ ...base, combo: 0 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  const serie = screen.getByRole("button", { name: "0 Karten in Folge richtig, 0 Serienschutz" });
  expect(serie.textContent).toBe("×0");
  expect(serie.className).toContain("combo-home--leer");
});

test("Serienschutz per Video wird nur als schlichte Zeile angeboten, wenn heute noch möglich und kein Schutz da ist", () => {
  const onVideo = vi.fn();
  const { unmount } = render(<HomeView data={{ ...base, canVideo: true }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onVideo={onVideo} />);
  expect(screen.getByText("Serienschutz für ein kurzes Video")).toBeTruthy();
  const button = screen.getByRole("button", { name: "Ansehen" });
  expect(button.closest(".panel")).toBeNull();
  fireEvent.click(button);
  expect(onVideo).toHaveBeenCalledTimes(1);
  unmount();

  const mitSchutz = render(<HomeView data={{ ...base, canVideo: true, shields: 1 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onVideo={vi.fn()} />);
  expect(screen.queryByText("Serienschutz für ein kurzes Video")).toBeNull();
  expect(screen.queryByRole("button", { name: "Ansehen" })).toBeNull();
  mitSchutz.unmount();

  render(<HomeView data={base} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onVideo={vi.fn()} />);
  expect(screen.queryByText("Serienschutz für ein kurzes Video")).toBeNull();
  expect(screen.queryByRole("button", { name: "Ansehen" })).toBeNull();
});

test("the home screen leads to progress & collection from inside the training card", () => {
  const onProgress = vi.fn();
  render(<HomeView data={base} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onProgress={onProgress} />);
  const button = screen.getByRole("button", { name: "Fortschritt & Sammlung" });
  expect(button.closest(".panel--hero")).toBeTruthy();
  fireEvent.click(button);
  expect(onProgress).toHaveBeenCalled();
});

test("unfinished basics are offered below training and open on click", () => {
  const onBasics = vi.fn();
  render(<HomeView data={{ ...base, lessons: { done: 2, total: 5 } }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onBasics={onBasics} />);
  expect(screen.getByText("Grundlagen: 2 von 5")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Weiter lernen" }));
  expect(onBasics).toHaveBeenCalled();
});

test("completed basics are hidden", () => {
  render(<HomeView data={{ ...base, lessons: { done: 5, total: 5 } }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.queryByText(/Grundlagen:/)).toBeNull();
});

test("die Serie heißt „×7“ ohne Blitz; der Blitz zeigt das Guthaben und öffnet den Shop", () => {
  const onShop = vi.fn();
  render(<HomeView data={{ ...base, combo: 7, balance: 1240 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onShop={onShop} />);
  const serie = screen.getByRole("button", { name: "7 Karten in Folge richtig, 0 Serienschutz" });
  expect(serie.textContent).toBe("×7");
  expect(serie.querySelector("svg")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "1.240 Blitze, Shop öffnen" }));
  expect(onShop).toHaveBeenCalled();
});

test("vor dem ersten Training kündigt „Heute“ das Startgeschenk an", async () => {
  const { resetDb } = await import("../src/data/db");
  await resetDb();
  render(<HomeView data={{ ...base, balance: 0 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onShop={vi.fn()} />);
  expect(await screen.findByText("Dein Startgeschenk wartet")).toBeTruthy();
  expect(screen.getByText("Löse dein erstes Training, dann darfst du es öffnen.")).toBeTruthy();
});

test("nach dem ersten Training lässt sich das Geschenk genau einmal öffnen", async () => {
  const { resetDb } = await import("../src/data/db");
  const { creditCard, loadBlitze } = await import("../src/core/blitze");
  await resetDb();
  await creditCard(1);
  render(<HomeView data={{ ...base, balance: 3 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onShop={vi.fn()} />);
  fireEvent.click(await screen.findByRole("button", { name: "Geschenk öffnen" }));
  const buttons = await screen.findAllByRole("button", { name: "Geschenk öffnen" });
  fireEvent.click(buttons.at(-1)!);
  expect(await screen.findByText("Für jede gelöste Karte. Je länger deine Serie, desto mehr.")).toBeTruthy();
  expect((await loadBlitze()).guthaben).toBe(103);
});
