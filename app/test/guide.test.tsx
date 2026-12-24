import { fireEvent, render, screen } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { GUIDE_VERSION } from "../src/core/tour";
import { DEFAULT_SETTINGS, saveSettings } from "../src/core/settings";
import { getMeta, resetDb } from "../src/data/db";
import { Guide } from "../src/ui/components/Guide";
import { TabBar } from "../src/ui/components/TabBar";
import { extras } from "../src/ui/features";
import { GUIDE_STEPS, markGuided, shouldGuide } from "../src/ui/guide";
import { HomeView, type HomeData } from "../src/ui/screens/Home";

beforeEach(async () => { await resetDb(); extras.on = false; });
afterEach(() => { extras.on = true; });

const home: HomeData = {
  streak: 4, due: 8, fresh: 10, unseen: 0, newPerDay: 10, backupDue: false, balance: 50, combo: 3,
  lessons: { done: 0, total: 5 },
  active: [{ slug: "italian-game-white", name: "Italian Game", color: "white", mastered: 1, total: 4 }],
};
const noop = () => undefined;
const seite = (data: HomeData) => render(<><HomeView data={data} onStart={noop} onBackup={noop} onOpenings={noop} onShop={noop} onProgress={noop} /><TabBar current="home" onSelect={noop} /></>);
const titel = () => screen.getByRole("dialog").querySelector("h2")!.textContent;
const durchklicken = (onClose: () => void) => {
  render(<Guide onClose={onClose} />);
  const seen: (string | null)[] = [];
  for (let n = 0; n < 80; n++) {
    seen.push(titel());
    const fertig = screen.queryByRole("button", { name: "Fertig" });
    if (fertig) { fireEvent.click(fertig); break; }
    fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
  }
  return seen;
};

test("everyone sees the guide once, also people who already have openings", async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, entries: ["italian-game-white"] });
  expect(await shouldGuide()).toBe(true);
  await markGuided();
  expect(await getMeta("guideSeen")).toBe(GUIDE_VERSION);
  expect(await shouldGuide()).toBe(false);
});

test("the guide walks through every page of the app", () => {
  seite(home);
  const close = vi.fn();
  const seen = durchklicken(close);
  expect(seen).toEqual(expect.arrayContaining(["Dein Training", "So läuft eine Karte", "Karten in Folge", "Fortschritt & Sammlung", "Deine Tage", "Blitze und Shop", "Grundlagen", "Dein Weg", "Das Menü", "Warum?", "Runde geschafft", "Eröffnung suchen", "Meine Partien", "Deine Zahlen", "Sammelalbum", "Skins", "Lernplan", "Kartentypen", "Hilfe"]));
  expect(seen.filter(t => t === "Dein Weg")).toHaveLength(1);
  expect(close).toHaveBeenCalledTimes(1);
});

test("on the first day it leaves out what is not there yet", () => {
  seite({ ...home, firstDay: true });
  const seen = durchklicken(vi.fn());
  expect(seen).toContain("Dein Training");
  expect(seen).not.toContain("Blitze und Shop");
  expect(seen).not.toContain("Fortschritt & Sammlung");
});

test("skipping and Escape close it in any step, back goes one step back", () => {
  seite(home);
  const close = vi.fn();
  render(<Guide onClose={close} />);
  const first = titel();
  expect(screen.queryByRole("button", { name: "Zurück" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
  fireEvent.click(screen.getByRole("button", { name: "Zurück" }));
  expect(titel()).toBe(first);
  fireEvent.click(screen.getByRole("button", { name: "Anleitung überspringen" }));
  fireEvent.keyDown(window, { key: "Escape" });
  expect(close).toHaveBeenCalledTimes(2);
});

test("the guide says nothing about hidden extras", () => {
  expect(GUIDE_STEPS.map(s => s.title + s.text).join(" ")).not.toMatch(/Truhe|Geschenk|Tagesaufgabe|Wochenrückblick/);
});

test("every page of the app has its own chapter in the guide", () => {
  // Training und Rundenende erklärt das Kapitel „Training“ ohne echte Runde; Bausteine nur in der Entwicklung; Herausforderung gehört zu den Extras
  const ausnahmen = ["train", "done", "kit", "challenge"];
  const pages = ["home", "openings", "analyse", "ranking", "settings", "progress", "basics", "journey", "shop", "album"];
  const shown = new Set(GUIDE_STEPS.map(s => s.view ?? "home"));
  for (const p of pages) expect(shown, p).toContain(p);
  expect(GUIDE_STEPS.some(s => ausnahmen.includes(s.view ?? ""))).toBe(false);
  expect(GUIDE_STEPS.filter(s => s.chapter === "Training").map(s => s.title)).toEqual(expect.arrayContaining(["So läuft eine Karte", "Warum?", "Runde geschafft"]));
});
