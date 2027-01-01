import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import month from "./fixtures/chesscom/month.json";
import { loadSettings } from "../src/core/settings";
import { resetDb } from "../src/data/db";
import { ToastHost } from "../src/ui/components/Feedback";
import { AnalyseScreen } from "../src/ui/screens/Analyse";
import { OpeningsScreen } from "../src/ui/screens/Openings";
import { setFetcher } from "../src/data/packs";

const ARCH = "https://api.chess.com/pub/player/organicnapkin/games/archives";
let calls: string[];

beforeEach(async () => {
  // Die Testpartien sind aus Dezember 2026: Der Monat muss noch laufen, sonst wird er aus dem Zwischenspeicher gelesen.
  vi.setSystemTime(new Date("2026-12-31T12:00:00Z"));
  await resetDb();
  calls = [];
  vi.stubGlobal("fetch", vi.fn(async (u: string) => {
    calls.push(String(u));
    if (String(u) === ARCH) return new Response(JSON.stringify({ archives: ["https://api.chess.com/pub/player/organicnapkin/games/2026/12"] }));
    return new Response(JSON.stringify(month));
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

test("asks for the chess.com name first, saves it normalised, loads games and lists them", async () => {
  render(<AnalyseScreen />);
  fireEvent.input(await screen.findByLabelText("Dein chess.com-Name"), { target: { value: "  OrganicNapkin " } });
  fireEvent.click(screen.getByRole("button", { name: "Partien laden" }));
  expect(await screen.findByText("gegen gegner1")).toBeTruthy();
  expect((await loadSettings()).chesscomUser).toBe("organicnapkin");
});

test("loads only once when the button is tapped twice", async () => {
  render(<AnalyseScreen />);
  fireEvent.input(await screen.findByLabelText("Dein chess.com-Name"), { target: { value: "organicnapkin" } });
  const b = screen.getByRole("button", { name: "Partien laden" });
  fireEvent.click(b);
  fireEvent.click(b);
  await screen.findByText("gegen gegner1");
  expect(calls.filter(c => c === ARCH)).toHaveLength(1);
});

test("shows a German error when loading fails", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
  render(<><AnalyseScreen /><ToastHost /></>);
  fireEvent.input(await screen.findByLabelText("Dein chess.com-Name"), { target: { value: "organicnapkin" } });
  fireEvent.click(screen.getByRole("button", { name: "Partien laden" }));
  expect(await screen.findByText("Keine Verbindung zu chess.com.")).toBeTruthy();
});

test("shows an error with a way back when the opening list cannot be loaded", async () => {
  setFetcher(async () => { throw new TypeError("Failed to fetch"); });
  render(<OpeningsScreen />);
  expect(await screen.findByText("Katalog nicht erreichbar")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Nochmal versuchen" })).toBeTruthy();
  await waitFor(() => expect(true).toBe(true));
});

test("the Analyse tab opens the page with my saved mistakes", async () => {
  render(<AnalyseScreen />);
  fireEvent.input(await screen.findByLabelText("Dein chess.com-Name"), { target: { value: "organicnapkin" } });
  fireEvent.click(screen.getByRole("button", { name: "Partien laden" }));
  await screen.findByText("gegen gegner1");
  fireEvent.click(screen.getByRole("button", { name: "Meine Fehler" }));
  expect(await screen.findByRole("heading", { name: "Meine Fehler" })).toBeTruthy();
  expect(screen.getByText("Noch keine eigenen Fehler")).toBeTruthy();
});
