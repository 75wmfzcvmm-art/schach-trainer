import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from "../src/core/settings";
import { exportBackup } from "../src/core/backup";
import { getMeta, putMeta, resetDb } from "../src/data/db";
import { logView } from "../src/core/practiceLog";
import { SettingsScreen } from "../src/ui/screens/Settings";

beforeEach(async () => { await resetDb(); });

test("changing value persists immediately", async () => {
  render(<SettingsScreen />);
  fireEvent.click(await screen.findByRole("button", { name: "Neue Karten pro Tag: mehr" }));
  await waitFor(async () => expect((await loadSettings()).newPerDay).toBe(11));
  fireEvent.click(screen.getByRole("switch", { name: "Zeitmodus" }));
  await waitFor(async () => expect((await loadSettings()).timeMode).toBe(true));
  fireEvent.click(screen.getByRole("switch", { name: "Falle vermeiden" }));
  await waitFor(async () => expect((await loadSettings()).types).not.toContain("trap_avoid"));
});

test("adaptive training switch appears below the new card limit and persists", async () => {
  render(<SettingsScreen />);
  await logView("analyse");
  await putMeta("tempo", { day: "2026-12-13", level: "calm" });
  expect(await getMeta("practiceLog")).toBeDefined();
  const toggle = await screen.findByRole("switch", { name: "Training an mich anpassen" });
  expect(toggle.parentElement?.textContent).toContain("Zugzy passt Tempo, Hilfen und Blitze an dein Training an.");
  fireEvent.click(toggle);
  await waitFor(async () => expect((await loadSettings()).adaptive).toBe(false));
  await waitFor(async () => expect(await getMeta("practiceLog")).toBeUndefined());
  expect(await getMeta("tempo")).toBeUndefined();
});

test("strength can be changed in steps of 100", async () => {
  render(<SettingsScreen />);
  fireEvent.click(await screen.findByRole("button", { name: "Spielstärke: mehr" }));
  await waitFor(async () => expect((await loadSettings()).strength).toBe(1300));
  expect(screen.getByText("Puzzles und neue Varianten richten sich danach. Steigt von selbst, wenn du gut löst.")).toBeTruthy();
});

test("limits are enforced", async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, newPerDay: 50, failRatio: 0 });
  render(<SettingsScreen />);
  fireEvent.click(await screen.findByRole("button", { name: "Neue Karten pro Tag: mehr" }));
  fireEvent.click(screen.getByRole("button", { name: "Trickaufgaben: weniger" }));
  await new Promise(r => setTimeout(r, 30));
  const s = await loadSettings();
  expect(s.newPerDay).toBe(50);
  expect(s.failRatio).toBe(0);
});

test("chess.com name is trimmed and lowercased", async () => {
  render(<SettingsScreen />);
  const input = await screen.findByLabelText("chess.com-Name");
  fireEvent.change(input, { target: { value: "  Tobias " } });
  await waitFor(async () => expect((await loadSettings()).chesscomUser).toBe("tobias"));
});

test("import shows report", async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, chesscomUser: "tobias" });
  const blob = await exportBackup();
  await resetDb();
  render(<SettingsScreen />);
  const input = await screen.findByLabelText("Sicherung laden");
  const file = new File([await blob.text()], "s.json", { type: "application/json" });
  fireEvent.change(input, { target: { files: [file] } });
  expect(await screen.findByText(/Sicherung geladen/)).toBeTruthy();
  await waitFor(async () => expect((await loadSettings()).chesscomUser).toBe("tobias"));
});

test("move speed can be set in five steps", async () => {
  render(<SettingsScreen />);
  expect(await screen.findByText("Normal")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Zugtempo: weniger" }));
  await waitFor(async () => expect((await loadSettings()).moveSpeed).toBe(2));
  expect(screen.getByText("Langsam")).toBeTruthy();
});

test("eval bar can be switched off", async () => {
  render(<SettingsScreen />);
  fireEvent.click(await screen.findByRole("switch", { name: "Bewertungsbalken" }));
  await waitFor(async () => expect((await loadSettings()).evalBar).toBe(false));
});

test("the vibration switch only shows on devices that can vibrate and persists", async () => {
  const vibrate = vi.fn(() => true);
  Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true, writable: true });
  try {
    render(<SettingsScreen />);
    fireEvent.click(await screen.findByRole("switch", { name: "Vibration" }));
    await waitFor(async () => expect((await loadSettings()).vibration).toBe(false));
  } finally {
    delete (navigator as { vibrate?: unknown }).vibrate;
  }
});

test("without vibration support there is no vibration switch", async () => {
  render(<SettingsScreen />);
  await screen.findByRole("switch", { name: "Klang" });
  expect(screen.queryByRole("switch", { name: "Vibration" })).toBeNull();
});

test("the daily goal can be set in steps of 5 within its limits", async () => {
  render(<SettingsScreen />);
  fireEvent.click(await screen.findByRole("button", { name: "Tagesziel: mehr" }));
  await waitFor(async () => expect((await loadSettings()).dailyGoal).toBe(15));
});

test("learning plan selects and saves daily minutes and opens basics", async () => {
  const { currentView } = await import("../src/ui/router");
  await saveSettings({ ...DEFAULT_SETTINGS, dailyGoal: 20 });
  render(<SettingsScreen />);
  expect(await screen.findByRole("heading", { name: "Lernplan" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "10 Min." }).getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "15 Min." }));
  await waitFor(async () => expect((await loadSettings())).toMatchObject({ dailyGoal: 30, newPerDay: 8 }));
  fireEvent.click(screen.getByRole("switch", { name: "Anfänger-Modus (Begriffe erklären)" }));
  await waitFor(async () => expect((await loadSettings()).experience).toBe("beginner"));
  fireEvent.click(screen.getByRole("button", { name: "Grundlagen ansehen" }));
  expect(currentView.value).toBe("basics");
});

test("the 'geht nicht' share explains itself in one short line", async () => {
  render(<SettingsScreen />);
  expect(await screen.findByText("Stellungen, die bekannt aussehen, in denen der gewohnte Zug aber nicht klappt. So viel Prozent deiner Karten.")).toBeTruthy();
});

test("data section offers deleting all data and chess.com field explains what is sent", async () => {
  render(<SettingsScreen />);
  expect(await screen.findByRole("button", { name: "Alle meine Daten löschen" })).toBeTruthy();
  const input = screen.getByLabelText("chess.com-Name");
  expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toMatch(/nur an chess.com geschickt.*nicht mit chess.com verbunden/);
});
