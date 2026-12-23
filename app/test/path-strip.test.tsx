import { fireEvent, render, screen } from "@testing-library/preact";
import { expect, test, vi } from "vitest";
import { PathStrip } from "../src/ui/components/PathStrip";
import type { ActiveEntry } from "../src/ui/screens/Home";

const entry: ActiveEntry = {
  slug: "italian-game-white", name: "Italian Game", color: "white", mastered: 2, total: 5,
  path: { stations: [
    { name: "Italian Game: Classical Variation", stage: "learned", solid: 1, mastered: 0, total: 2, locked: false, unlockAt: null },
    { name: "Italian Game: Two Knights Defense", stage: "open", solid: 0, mastered: 0, total: 3, locked: false, unlockAt: null },
  ], current: 1, badge: "silver" },
};

test("renders German station labels, current step, badge and current station", () => {
  render(<PathStrip entry={entry} onStation={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Italienische Partie: Klassische Variante: gelernt" })).toBeTruthy();
  const current = screen.getByRole("button", { name: "Italienische Partie: Zweispringerspiel im Nachzug: offen" });
  expect(current.getAttribute("aria-current")).toBe("step");
  expect(screen.getByLabelText("Abzeichen: Silber")).toBeTruthy();
  expect(screen.getByText("Jetzt: Zweispringerspiel im Nachzug")).toBeTruthy();
});

test("clicking a station reports its index", () => {
  const onStation = vi.fn();
  render(<PathStrip entry={entry} onStation={onStation} />);
  fireEvent.click(screen.getByRole("button", { name: /Zweispringerspiel.*offen/ }));
  expect(onStation).toHaveBeenCalledWith(1);
});

test("shows no-current text and no-badge label", () => {
  render(<PathStrip entry={{ ...entry, path: { ...entry.path!, current: null, badge: null } }} onStation={vi.fn()} />);
  expect(screen.getByText("Alle Stationen gelernt")).toBeTruthy();
  expect(screen.getByLabelText("Abzeichen: noch keins")).toBeTruthy();
});

test("falls back to the progress row without stations", () => {
  render(<PathStrip entry={{ ...entry, path: { stations: [], current: null, badge: null } }} onStation={vi.fn()} />);
  expect(screen.getByText("2 von 5 gemeistert")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /offen|gelernt/ })).toBeNull();
});

test("only the next locked station names a number, later ones just wait for the one before", () => {
  const locked = { stage: "open" as const, solid: 0, mastered: 0, total: 4, locked: true, unlockAt: null };
  const stations = [entry.path!.stations[0], { ...locked, name: "Italian Game: Two Knights Defense", needSolid: 1 }, { ...locked, name: "Italian Game: Hungarian Defense", needSolid: 3 }];
  render(<PathStrip entry={{ ...entry, path: { stations, current: null, badge: null } }} onStation={vi.fn()} />);
  expect(screen.getByRole("button", { name: /Zweispringerspiel.*gesperrt, öffnet sich, sobald noch 1 Karte der Station davor sitzt$/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /gesperrt, öffnet sich nach der Station davor$/ })).toBeTruthy();
  expect(screen.getByText("noch 1")).toBeTruthy();
  expect(screen.queryByText("noch 3")).toBeNull();
});
