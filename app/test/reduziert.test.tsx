import { fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { leaderboardEnabled } from "../src/core/leaderboard";
import { resetDb } from "../src/data/db";
import { extras, sammlung, visibleView } from "../src/ui/features";
import { TabBar } from "../src/ui/components/TabBar";
import { HomeView, type HomeData } from "../src/ui/screens/Home";
import { SettingsScreen } from "../src/ui/screens/Settings";
import { ProgressView, type ProgressData } from "../src/ui/screens/Progress";
import { TrainActions } from "../src/ui/screens/train/TrainActions";
import { trainDeps } from "../src/ui/training";
import { CardSession } from "../src/core/session";
import type { Card } from "../src/core/types";
import example from "../../schema/fixtures/example-pack.json";

beforeEach(async () => { await resetDb(); extras.on = false; sammlung.on = false; });
afterEach(() => { sammlung.on = true; });

const home: HomeData = {
  streak: 4, due: 8, fresh: 10, unseen: 0, newPerDay: 10, backupDue: false,
  active: [{ slug: "italian-game-white", name: "Italian Game", color: "white", mastered: 1, total: 4 }],
  balance: 50, chest: { days: 5, need: 5, ready: true, opened: false },
  quests: { day: "2026-12-19", quests: [{ kind: "cards", n: 8, reward: 10, progress: 2, claimed: false }] },
};

test("ausgeblendete Ansichten führen nach Heute", () => {
  for (const v of ["shop", "album", "challenge"] as const) expect(visibleView(v)).toBe("home");
  expect(visibleView("journey")).toBe("journey");
});

test("Menü mit Rangliste, ohne Einstellungen", () => {
  render(<TabBar current="home" onSelect={() => {}} />);
  expect(screen.getAllByRole("button").map(b => b.textContent)).toEqual(leaderboardEnabled() ? ["Heute", "Eröffnungen", "Meine Partien", "Rangliste"] : ["Heute", "Eröffnungen", "Meine Partien"]);
});

test("Heute ohne Spielkram, mit Zahnrad", () => {
  render(<HomeView data={home} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onShop={vi.fn()} onProgress={vi.fn()} />);
  expect(screen.getByRole("button", { name: "50 Blitze, Rangliste öffnen" })).toBeTruthy();
  expect(screen.queryByText(/Heute noch|Truhe|Geschenk|Sammlung/)).toBeNull();
  expect(screen.getByRole("button", { name: "Einstellungen" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Fortschritt" })).toBeTruthy();
});

test("Zahnrad auch am ersten Tag", () => {
  render(<HomeView data={{ ...home, firstDay: true }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Einstellungen" })).toBeTruthy();
});

test("Fortschritt ohne Sammlung", () => {
  const data: ProgressData = {
    streak: 3, solvedDays: 12, mastered: 9, total: 120, forecast: [4, 2, 0, 5, 1, 0, 3], today: new Date(2026, 11, 10), grid: [], entries: [],
    review: { tage: [], trainingTage: 3, geloest: 5, neuGemeistert: 0, blitze: 7, staerksteEroeffnung: null, trainingTageVorwoche: 0, blitzeVorwoche: 0 },
    chest: { days: 5, need: 5, ready: true, opened: false }, album: { filled: 3, total: 10 },
  };
  render(<ProgressView data={data} onBack={vi.fn()} onReload={vi.fn()} />);
  expect(screen.getByRole("heading", { name: "Fortschritt" })).toBeTruthy();
  expect(screen.queryByText(/Sammelalbum|Truhe|Blitze/)).toBeNull();
});

test("Training mit Blitzen, ohne Skins, Karten-Serienschutz bleibt", async () => {
  const deps = await trainDeps();
  expect(deps.credit).toBeDefined();
  expect(deps.skinsWorn).toBeUndefined();
  expect(deps.shields).toBeDefined();
});

test("Tage-Schutz ist weg, Karten-Schutz bleibt", () => {
  const { container } = render(<HomeView data={{ ...home, streak: 4, freezes: 2, combo: 5, shields: 2 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(container.querySelector(".streak__schutz")).toBeNull();
  expect(screen.queryByRole("button", { name: /Tage in Folge/ })).toBeNull();
  expect(screen.getByRole("img", { name: "4 Tage in Folge" }).textContent).toContain("4 Tage");
  fireEvent.click(screen.getByRole("button", { name: "5 Karten in Folge richtig, 2 Serienschutz" }));
  expect(screen.getByRole("dialog", { name: "Serienschutz für deine Blitz-Serie" })).toBeTruthy();
});

test("Serienschutz-Abzeichen: Gesamtes Fortschritts-Kalender ohne Legende, Zelle „ausgelassen“", () => {
  const data = {
    streak: 3, solvedDays: 1, mastered: 0, total: 1, forecast: [], today: new Date(2026, 11, 10), entries: [],
    grid: [[{ day: "2026-12-09", state: "frozen" }]],
    review: { tage: [], trainingTage: 0, geloest: 0, neuGemeistert: 0, blitze: 0, staerksteEroeffnung: null, trainingTageVorwoche: 0, blitzeVorwoche: 0 },
    chest: { days: 0, need: 5, ready: false, opened: false }, album: { filled: 0, total: 0 },
  } as unknown as ProgressData;
  render(<ProgressView data={data} onBack={vi.fn()} onReload={vi.fn()} />);
  expect(screen.queryByText("Serienschutz")).toBeNull();
  expect(screen.getByRole("img", { name: /ausgelassen/ })).toBeTruthy();
  expect(screen.queryByRole("img", { name: /Serienschutz/ })).toBeNull();
});

test("gelöste Falle ohne „Freund herausfordern“", () => {
  const card = example.cards[0] as Card;
  const nichts = () => {};
  render(<TrainActions phase="solved" card={card} session={new CardSession(card)} tempo="medium" review={null} walk={null} step={null}
    canExplain={false} ideaNew={false} cardStart={0} onSkip={nichts} onSkipSolution={nichts} onReplayAgain={nichts} onRetry={nichts}
    onShowMove={nichts} onShowSolution={nichts} onGoWalk={nichts} onSkipWay={nichts} onEndWalk={nichts} onPractice={nichts} onNext={nichts} onOpenWhy={nichts} />);
  expect(screen.queryByRole("button", { name: /Freund/ })).toBeNull();
  expect(screen.getByRole("button", { name: "Weiter" })).toBeTruthy();
});

test("Settings: Sicherung mit Rangliste-Hinweis", async () => {
  render(<SettingsScreen />);
  expect(await screen.findByText("Gib die Datei nicht weiter: Sie enthält den Schlüssel zu deinem Ranglisten-Namen.")).toBeTruthy();
});

test("Tage-Serie erst ab einem Tag, ×N erst ab einer Karte oder mit Serienschutz", () => {
  const { rerender } = render(<HomeView data={{ ...home, streak: 0, combo: 0, shields: 0 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.queryByRole("img", { name: /in Folge/ })).toBeNull();
  expect(screen.queryByText("×0")).toBeNull();
  rerender(<HomeView data={{ ...home, streak: 1, combo: 0, shields: 1 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByRole("img", { name: "1 Tag in Folge" })).toBeTruthy();
  expect(screen.getByRole("button", { name: /Karten in Folge richtig/ })).toBeTruthy();
});

test("Tage-Serie bei einem Tag: „Tag in Folge“", () => {
  render(<HomeView data={{ ...home, streak: 1 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  const flamme = screen.getByRole("img", { name: /Tag in Folge/ });
  expect(flamme.textContent).toContain("Tag");
  expect(screen.getByText("Tag")).toBeTruthy();
});

test("Tage-Serie ab 100 Tagen: nur die Zahl, vorgelesen wird weiter alles", () => {
  render(<HomeView data={{ ...home, streak: 100 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getByRole("img", { name: "100 Tage in Folge" }).textContent!.trim()).toBe("100");
});

test("Multiplikator sitzt genau einmal neben „Training starten“, auch am ersten Tag", () => {
  for (const data of [{ ...home, combo: 1 }, { ...home, combo: 6, shields: 1, firstDay: true }]) {
    const { unmount } = render(<HomeView data={data} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
    const start = screen.getByRole("button", { name: /Training starten/ });
    const serien = screen.getAllByRole("button", { name: /Karten in Folge richtig/ });
    expect(serien).toHaveLength(1);
    expect(start.contains(serien[0])).toBe(false);
    expect(start.parentElement!.contains(serien[0])).toBe(true);
    expect(start.parentElement!.querySelectorAll("button")).toHaveLength(2);
    unmount();
  }
});

test("Multiplikator neben „Noch N neue Karten lernen“", () => {
  render(<HomeView data={{ ...home, due: 0, fresh: 0, unseen: 30, combo: 3 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  const weiter = screen.getByRole("button", { name: /neue Karten lernen/ });
  const serien = screen.getAllByRole("button", { name: /Karten in Folge richtig/ });
  expect(serien).toHaveLength(1);
  expect(weiter.parentElement!.contains(serien[0])).toBe(true);
});

test("Multiplikator in der Karte, wenn alles erledigt ist", () => {
  render(<HomeView data={{ ...home, due: 0, fresh: 0, unseen: 0, combo: 2 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} />);
  expect(screen.getAllByRole("button", { name: /Karten in Folge richtig/ })).toHaveLength(1);
});

test("Mit „Spielkram“ bleibt der Multiplikator im Kopf", () => {
  extras.on = true;
  render(<HomeView data={{ ...home, combo: 4 }} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onShop={vi.fn()} />);
  const serien = screen.getAllByRole("button", { name: /Karten in Folge richtig/ });
  expect(serien).toHaveLength(1);
  expect(screen.getByRole("button", { name: /Training starten/ }).parentElement!.contains(serien[0])).toBe(false);
  extras.on = false;
});

test("Shop, Skins und Album sind mit „Sammlung“ wieder erreichbar", async () => {
  sammlung.on = true;
  for (const v of ["shop", "album"] as const) expect(visibleView(v)).toBe(v);
  expect(visibleView("challenge")).toBe("home");
  const deps = await trainDeps();
  expect(deps.skinsWorn).toBeDefined();
  render(<HomeView data={home} onStart={vi.fn()} onBackup={vi.fn()} onOpenings={vi.fn()} onShop={vi.fn()} onProgress={vi.fn()} />);
  expect(screen.getByRole("button", { name: "50 Blitze, Shop öffnen" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Fortschritt & Sammlung" })).toBeTruthy();
});
