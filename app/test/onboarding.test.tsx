import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { loadSettings } from "../src/core/settings";
import { resetDb } from "../src/data/db";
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

beforeEach(async () => {
  await resetDb(); mockCatalog.active = []; mockCatalog.toggle.mockClear();
});

async function toExperience(rating: (name: string) => Promise<number | null> = async () => null) {
  render(<Onboarding onDone={() => {}} rating={rating} />);
  fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
}

test("choosing beginner saves experience and selects the two recommendations", async () => {
  await toExperience();
  fireEvent.click(screen.getByRole("button", { name: "Ich fange gerade an" }));
  expect(await screen.findByText("Für Anfänger empfohlen: Italienische Partie (Weiß) und Skandinavische Verteidigung (Schwarz). Beide sind schon ausgewählt.")).toBeTruthy();
  await waitFor(() => expect(mockCatalog.toggle).toHaveBeenCalledTimes(2));
  await waitFor(async () => expect((await loadSettings()).experience).toBe("beginner"));
});

test("rating 800 marks beginner as primary and saves the username", async () => {
  await toExperience(async () => 800);
  fireEvent.click(screen.getByText("Mit chess.com-Namen einschätzen"));
  fireEvent.input(screen.getByLabelText("chess.com-Name"), { target: { value: "testuser" } });
  fireEvent.click(screen.getByRole("button", { name: "Einschätzen" }));
  await screen.findByText("Deine Schnellschach-Wertung: 800");
  expect(screen.getByRole("button", { name: "Ich fange gerade an" }).className).toContain("btn--primary");
  await waitFor(async () => expect((await loadSettings()).chesscomUser).toBe("testuser"));
  expect((await loadSettings()).strength).toBe(800);
});

test("a missing rating shows a short fallback", async () => {
  await toExperience();
  fireEvent.click(screen.getByText("Mit chess.com-Namen einschätzen"));
  fireEvent.input(screen.getByLabelText("chess.com-Name"), { target: { value: "unknown" } });
  fireEvent.click(screen.getByRole("button", { name: "Einschätzen" }));
  expect(await screen.findByText("Keine Wertung gefunden. Wähl einfach selbst.")).toBeTruthy();
});

test("in the opening step one tap selects, details sit behind the info button", async () => {
  await toExperience();
  fireEvent.click(screen.getByRole("button", { name: "Ich kenne schon ein paar" }));
  fireEvent.click(await screen.findByRole("button", { name: /Italienische Partie.*Weiß/ }));
  expect(mockCatalog.toggle).toHaveBeenCalledWith("italian-game-white");
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Infos zu Italienische Partie" }));
  expect(await screen.findByRole("dialog")).toBeTruthy();
});
