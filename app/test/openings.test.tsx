import { TOUR_VERSION } from "../src/core/tour";
import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import notesFixture from "./fixtures/notes-italian.json";
import { resetDb, putMeta } from "../src/data/db";
import { setFetcher } from "../src/data/packs";
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from "../src/core/settings";
import { markOnboarded, shouldOnboard } from "../src/ui/screens/Onboarding";
import { OpeningsScreen } from "../src/ui/screens/Openings";
import { MiniBoard, boardFromMoves } from "../src/ui/components/MiniBoard";
import { setVoicePlayer } from "../src/core/voice";
import { vi } from "vitest";

const voice = { play: vi.fn((_s: string) => Promise.resolve()), stop: vi.fn() };
setVoicePlayer(voice);

const SLUG = "italian-game-white";
const index = { version: 2, entries: [
  { slug: SLUG, name: "Italian Game", color: "white", counts: { trap_punish: 1, line: 1 }, generated: "x", hash: "h", notes: "n1", moves: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"] },
  { slug: "slav-defense-black", name: "Slav Defense", color: "black", counts: {}, generated: "", hash: "", moves: ["d2d4", "d7d5", "c2c4", "c7c6"] },
] };

const twoVariations = { ...example, cards: example.cards.map(c => c.type === "line" ? { ...c, variation: "Italian Game: Two Knights Defense" } : c) };
let pack: unknown = example;

beforeEach(async () => {
  await resetDb();
  pack = example;
  setFetcher(async (url: RequestInfo | URL) => {
    if (String(url).includes("/notes/")) return new Response(JSON.stringify(notesFixture), { status: 200 });
    const name = String(url).split("/packs/")[1];
    const body = name === "index.json" ? index : pack;
    return new Response(JSON.stringify(body), { status: 200 });
  });
});

test("mini board places pieces from moves", () => {
  const b = boardFromMoves(["e2e4"]);
  expect(b[4 * 8 + 4]).toEqual({ color: "white", role: "pawn" }); // e4: Reihe 4 von oben (Index 4), Linie e
  render(<MiniBoard moves={["e2e4"]} orientation="white" label="Testbrett" />);
  expect(screen.getByLabelText("Testbrett").querySelectorAll("piece")).toHaveLength(32);
});

test("openings screen lists entries by color and marks unavailable", async () => {
  render(<OpeningsScreen />);
  expect(await screen.findByText("Italienische Partie")).toBeTruthy();
  expect(screen.getByText("Mit Weiß")).toBeTruthy();
  expect(screen.getByText("Mit Schwarz")).toBeTruthy();
  expect(screen.getByText("bald verfügbar")).toBeTruthy();
});

test("openings screen marks active entry immediately", async () => {
  render(<OpeningsScreen />);
  fireEvent.click(await screen.findByRole("button", { name: /Italienische Partie/ }));
  fireEvent.click(await screen.findByRole("button", { name: "Trainieren" }));
  expect(await screen.findByText("aktiv")).toBeTruthy();
  await waitFor(async () => expect((await loadSettings()).entries).toEqual([SLUG]));
});

test("after choosing an opening the sheet confirms it and closes with Fertig", async () => {
  render(<OpeningsScreen />);
  fireEvent.click(await screen.findByRole("button", { name: /Italienische Partie/ }));
  fireEvent.click(await screen.findByRole("button", { name: "Trainieren" }));
  expect(await screen.findByText("Wird trainiert")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Nicht mehr trainieren" })).toBeTruthy();
  fireEvent.click(await screen.findByRole("button", { name: "Fertig" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect((await loadSettings()).entries).toEqual([SLUG]);
});

test("variations: all by default, pick specific ones, back to all", async () => {
  pack = twoVariations;
  render(<OpeningsScreen />);
  fireEvent.click(await screen.findByRole("button", { name: /Italienische Partie/ }));
  fireEvent.click(await screen.findByRole("button", { name: "Trainieren" }));
  const all = await screen.findByRole("switch", { name: "Alle Varianten" });
  expect(all.getAttribute("aria-checked")).toBe("true");
  expect(screen.queryByRole("checkbox")).toBeNull();

  fireEvent.click(all);
  fireEvent.click(await screen.findByRole("checkbox", { name: "Zweispringerspiel im Nachzug" }));
  await waitFor(async () => expect((await loadSettings()).variations[SLUG]).toEqual(["Italian Game: Two Knights Defense"]));

  fireEvent.click(screen.getByRole("button", { name: "Fertig" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  fireEvent.click(screen.getByRole("button", { name: /Italienische Partie/ }));
  expect((await screen.findByRole("switch", { name: "Alle Varianten" })).getAttribute("aria-checked")).toBe("false");
  expect(((await screen.findByRole("checkbox", { name: "Zweispringerspiel im Nachzug" })) as HTMLInputElement).checked).toBe(true);

  fireEvent.click(screen.getByRole("switch", { name: "Alle Varianten" }));
  await waitFor(async () => expect((await loadSettings()).variations[SLUG]).toEqual([]));
  expect(screen.queryByRole("checkbox")).toBeNull();
});

test("tiles and the opening sheet show the opening's person", async () => {
  render(<OpeningsScreen />);
  await screen.findByText("Italienische Partie");
  expect(screen.getByRole("img", { name: "Figur: Luca erklärt Italienische Partie" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Italienische Partie/ }));
  await screen.findByRole("dialog");
  expect(screen.getAllByRole("img", { name: "Figur: Luca erklärt Italienische Partie" }).length).toBeGreaterThanOrEqual(2);
});

test("search filters entries", async () => {
  render(<OpeningsScreen />);
  await screen.findByText("Italienische Partie");
  fireEvent.input(screen.getByPlaceholderText("Eröffnung suchen"), { target: { value: "slav" } });
  expect(screen.queryByText("Italienische Partie")).toBeNull();
  expect(screen.getByText("Slawische Verteidigung")).toBeTruthy();
});

test("onboarding shown once per tour version, also to people who already use the app", async () => {
  expect(await shouldOnboard()).toBe(true);
  await markOnboarded();
  expect(await shouldOnboard()).toBe(false);
  await resetDb();
  await putMeta("onboarded", TOUR_VERSION - 1);                       // ältere Fassung durchlaufen
  await saveSettings({ ...DEFAULT_SETTINGS, entries: [SLUG] });
  expect(await shouldOnboard()).toBe(true);
  await markOnboarded();
  expect(await shouldOnboard()).toBe(false);
});

test("each opening explains its basic moves step by step, read aloud by Gambi", async () => {
  render(<OpeningsScreen />);
  fireEvent.click(await screen.findByRole("button", { name: /Italienische Partie/ }));
  const guide = await screen.findByRole("region", { name: "So funktioniert die Eröffnung" });
  expect(guide.textContent).toContain("Die Italienische Partie");
  expect(guide.textContent).toContain("Luca erklärt");
  fireEvent.click(screen.getByRole("button", { name: "Nächster Zug" }));
  expect(guide.textContent).toContain("1.e4");
  expect(guide.textContent).toContain("Du besetzt das Zentrum");
  expect(voice.play.mock.calls.at(-1)![0]).toMatch(/voice\/guide-italian-game-white-1\.mp3$/);
  fireEvent.click(screen.getByRole("button", { name: "Nächster Zug" }));
  expect(guide.textContent).toContain("1…e5");
  fireEvent.click(screen.getByRole("button", { name: "Voriger Zug" }));
  expect(guide.textContent).toContain("1.e4");
});

test("an opening with explanations offers to look at each variation", async () => {
  render(<OpeningsScreen />);
  fireEvent.click(await screen.findByRole("button", { name: /Italienische Partie/ }));
  expect(await screen.findByRole("heading", { name: "Varianten ansehen" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Giuoco Piano" }));
  expect(await screen.findByRole("region", { name: "Variante Giuoco Piano" })).toBeTruthy();
});

test("the opening sheet lists strengths and weaknesses", async () => {
  render(<OpeningsScreen />);
  fireEvent.click(await screen.findByRole("button", { name: /Italienische Partie/ }));
  expect(await screen.findByRole("heading", { name: "Stärken" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Schwächen" })).toBeTruthy();
});

test("people who trained before the tutorial existed count as version 1", async () => {
  await saveSettings({ ...DEFAULT_SETTINGS, entries: [SLUG] });
  expect(await shouldOnboard()).toBe(TOUR_VERSION > 1);
});

test("zeigt Grundlagen wiederholen, wenn alle Lektionen fertig sind", async () => {
  await resetDb();
  await putMeta("lessonsDone", ["zentrum", "entwicklung", "koenig", "tempo", "dame"]);
  render(<OpeningsScreen />);
  await waitFor(() => expect(screen.getByText("Grundlagen wiederholen")).toBeTruthy());
  expect(screen.getByRole("button", { name: "Wiederholen" })).toBeTruthy();
});

test("zeigt Grundlagen wiederholen nicht, wenn noch Lektionen offen sind", async () => {
  await resetDb();
  await putMeta("lessonsDone", ["zentrum", "entwicklung", "koenig", "tempo"]);
  render(<OpeningsScreen />);
  await waitFor(() => expect(screen.queryByText("Grundlagen wiederholen")).toBeNull());
});
