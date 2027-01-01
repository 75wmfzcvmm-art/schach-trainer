import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/preact";
import { describe, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import type { BoardProps } from "../src/ui/components/Board";
import type { Card } from "../src/core/types";
import phrases from "../src/data/phrases.json";
import accent from "../src/data/phrases-accent.json";

const sounds: string[] = [];
vi.mock("../src/core/audio", async orig => ({ ...(await orig<object>()), playSound: (s: string) => { sounds.push(s); } }));
const { Train } = await import("../src/ui/screens/Train");
const { setFetcher } = await import("../src/data/packs");
const { forgetMittelspiel } = await import("../src/ui/screens/train/useMittelspiel");
const { describeThreat } = await import("../src/core/threat");

const trap = example.cards[0] as Card;
let board: BoardProps;
function FakeBoard(p: BoardProps) { board = p; return <div data-testid="board" data-movable={p.movable ? "1" : "0"} />; }
const move = (uci: string) => act(() => board.onMove!(uci.slice(0, 2), uci.slice(2, 4)));
const movable = () => screen.getByTestId("board").dataset.movable === "1";
const deps = (over = {}) => ({
  grade: vi.fn(async () => ({ mastered: false })),
  threat: vi.fn(async () => ({ arrow: ["d8", "h4"] as [string, string], text: "Der Gegner droht Dh4." })),
  exists: () => true, onFinish: vi.fn(), replayMs: 5, replyMs: 1, nextMs: 1, Board: FakeBoard, ...over,
});
const solve = async () => {
  await waitFor(() => expect(movable()).toBe(true));
  move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
};

describe("Erklärung mit Überschriften", () => {
  test("Gambi sagt nach dem Lösen nur den kurzen Teil, das Blatt hinter Warum? klappt den Rest ein", async () => {
    const c = { ...trap, explain: "LANG", explainParts: { why: "Kurz: Sxd4!", threat: "Danach droht Lxf7+.", caution: "Nicht d3 spielen.", gain: "Du gewinnst einen Bauern." }, mixup: "Nicht verwechseln mit Sxe5." } as Card;
    render(<Train cards={[c]} deps={deps({ explainMs: 1 })} />);
    await solve();
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Kurz: Sxd4!"));
    expect(screen.getByRole("status").textContent).not.toContain("LANG");
    fireEvent.click(await screen.findByRole("button", { name: /^Warum dieser Zug\?/ }));
    // „Alles lesen“ kommt erst am letzten Schritt, damit Gambis Text Platz hat.
    expect(screen.queryByRole("button", { name: "Alles lesen" })).toBeNull();
    for (const name of [/^Und sonst\?/, /^Nächster Schritt/, /^Nächster Schritt/]) fireEvent.click(screen.getByRole("button", { name }));
    fireEvent.click(screen.getByRole("button", { name: "Alles lesen" }));
    const blatt = within(screen.getByRole("dialog"));
    expect(blatt.getByText("Kurz: Sxd4!")).toBeTruthy();
    // Nur zwei zugeklappte Gruppen, darin alle Teile; Leeres steht nicht da.
    const gruppen = [...screen.getByRole("dialog").querySelectorAll("details")];
    expect(gruppen.map(g => [g.querySelector("summary")!.textContent, g.open])).toEqual([["Andere Züge", false], ["So geht’s weiter", false]]);
    expect(gruppen[0].textContent).toContain("Nicht d3 spielen.");
    expect(gruppen[0].textContent).toContain("Nicht verwechseln: Nicht verwechseln mit Sxe5.");
    expect(gruppen[1].textContent).toContain("Danach droht Lxf7+.");
    expect(gruppen[1].textContent).toContain("Du gewinnst einen Bauern.");
    expect(blatt.queryByText("Auch gut:")).toBeNull();
    expect(blatt.queryByText("Plan:")).toBeNull();
  });
});

describe("Erklärung am Brett", () => {
  test("zeigt die Teile nacheinander mit Pfeilen, Folgezüge kommen nach und nach", async () => {
    const c = { ...trap, explainParts: { why: "4.Sxd4! nimmt den Bauern zurück.", caution: "4.d3? sieht ruhig aus, aber nach 4…Lc5 steht Schwarz gut." } } as Card;
    render(<Train cards={[c]} deps={deps({ explainMs: 1, walkStepMs: 1 })} />);
    await solve();
    fireEvent.click(await screen.findByRole("button", { name: /^Warum dieser Zug\?/ }));
    await waitFor(() => expect(board.arrows).toEqual([{ from: "f3", to: "d4", color: "green" }]));
    expect(screen.getByRole("status").textContent).toContain("nimmt den Bauern zurück");
    fireEvent.click(screen.getByRole("button", { name: /^Und sonst\?/ }));
    expect(screen.getByRole("status").textContent).toContain("Und sonst? 4.d3?");
    await waitFor(() => expect(board.arrows).toHaveLength(2));
    expect(board.arrows![0]).toEqual({ from: "d2", to: "d3", color: "red" });
    await waitFor(() => expect(board.focus).toEqual(["c5"]));
    // Das Brett hat beide Züge gespielt.
    expect(board.lastMove).toEqual(["f8", "c5"]);
    fireEvent.click(screen.getByRole("button", { name: "Fertig" }));
    expect(board.arrows).toEqual([]);
    expect(screen.getByRole("button", { name: "Weiter" })).toBeTruthy();
  });
});

describe("Fehler aus dem Rundgang", () => {
  test("nach einem richtigen Zwischenzug lobt Gambi kurz", async () => {
    render(<Train cards={[trap]} deps={deps()} />);
    await waitFor(() => expect(movable()).toBe(true));
    const vorher = screen.getByRole("status").textContent;
    move("f3d4");
    await waitFor(() => expect(screen.getByRole("status").textContent).not.toBe(vorher));
    const lob = phrases.filter(p => p.category === "correct").flatMap(p => [p.text, ...Object.values(accent as Record<string, Record<string, string>>).map(m => m[p.id]).filter(Boolean)]);
    expect(lob.some(t => screen.getByRole("status").textContent!.includes(t))).toBe(true);
  });

  test("Doppeltipp auf „Weiter“ überspringt keine Karte", async () => {
    const zweite = { ...trap, id: "zwei", variation: "Zweite Karte" } as Card;
    const dritte = { ...trap, id: "drei", variation: "Dritte Karte" } as Card;
    render(<Train cards={[trap, zweite, dritte]} deps={deps()} />);
    await solve();
    const weiter = await screen.findByRole("button", { name: "Weiter" });
    fireEvent.click(weiter); fireEvent.click(weiter);
    await waitFor(() => expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Zweite Karte/));
  });

  test("beim Vorspielen der Lösung gibt es „Überspringen“, danach auch „Weiter“", async () => {
    render(<Train cards={[trap, { ...trap, id: "zwei", variation: "Zweite Karte" } as Card]} deps={deps({ replyMs: 400 })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    fireEvent.click(await screen.findByRole("button", { name: "Lösung zeigen" }));
    fireEvent.click(await screen.findByRole("button", { name: "Überspringen" }));
    expect(await screen.findByRole("button", { name: "Selbst nachspielen" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
    await waitFor(() => expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Zweite Karte/));
  });

  test("lösender Zug: nur der Erfolgston (bei Falle „trap“); nach gezeigter Lösung kein Erfolgston", async () => {
    sounds.length = 0;
    render(<Train cards={[trap]} deps={deps()} />);
    await solve();
    await screen.findByRole("button", { name: "Weiter" });
    expect(sounds.slice(-2)).not.toContain("move");
    // Falle gelöst: der Fallenschlag ersetzt den Erfolgston (falle.test.tsx).
    expect(sounds.at(-1)).toBe("trap");
  });

  test("nach gezeigter Lösung und Nachspielen kein Erfolgston", async () => {
    render(<Train cards={[trap]} deps={deps()} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    fireEvent.click(await screen.findByRole("button", { name: "Lösung zeigen" }));
    fireEvent.click(await screen.findByRole("button", { name: "Selbst nachspielen" }, { timeout: 2000 }));
    sounds.length = 0;
    await solve();
    await screen.findByRole("button", { name: "Weiter" });
    expect(sounds).not.toContain("correct");
  });

  test("die einfache Gegnerantwort wiederholt Gambis „Der Gegner hat eine Antwort“ nicht", () => {
    const t = describeThreat("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1", [{ moves: ["e7e5"], cp: 0 } as never]);
    expect(t.text).not.toMatch(/Der Gegner/);
  });
});

describe("Merksatz und Mittelspiel", () => {
  const plans = {
    slug: trap.entry, landkarte: [],
    variants: [{ id: "v", name: "V", match: [trap.history], worum: "w", ziel: "z", gegner: "g", falle: "f" }],
    mittelspiel: [
      { id: "d4", titel: "Bauernhebel d4", merksatz: "Öffne die Mitte erst, wenn dein König sicher ist.", text: "Mit d4 greifst du e5 an.", zuege: ["e2e4", "e7e5"], pfeile: ["d2d4"], ringe: ["e5"], varianten: ["v"] },
      { id: "kaputt", titel: "x", merksatz: "y", text: "z", zuege: ["e2e5"] },
    ],
  };

  test("Gambi sagt den Merksatz, Pfeile kommen aus dem kurzen Teil; am Ende geht es ins Mittelspiel", async () => {
    setFetcher(async () => new Response(JSON.stringify(plans)));
    forgetMittelspiel();
    const c = { ...trap, tip: "Nimm, was dir angeboten wird.", explainParts: { why: "4.Sxd4! nimmt zurück." } } as Card;
    render(<Train cards={[c]} deps={deps({ explainMs: 1, walkStepMs: 1 })} />);
    await solve();
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Nimm, was dir angeboten wird."));
    fireEvent.click(await screen.findByRole("button", { name: /^Warum dieser Zug\?/ }));
    await waitFor(() => expect(board.arrows).toEqual([{ from: "f3", to: "d4", color: "green" }]));
    fireEvent.click(await screen.findByRole("button", { name: "Mittelspiel" }));
    await waitFor(() => expect(board.arrows).toEqual([{ from: "d2", to: "d4", color: "green" }]));
    expect(board.fen).toMatch(/^rnbqkbnr\/pppp1ppp\/8\/4p3\/4P3\//);
    expect(screen.getByRole("status").textContent).toContain("Bauernhebel d4");
    expect(screen.queryByRole("button", { name: "Mittelspiel" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Fertig" }));
    expect(screen.getByRole("button", { name: "Weiter" })).toBeTruthy();
  });

  const openPlans = async (over = {}, zuege = ["e2e4", "e7e5"]) => {
    setFetcher(async () => new Response(JSON.stringify({ ...plans, mittelspiel: [{ ...plans.mittelspiel[0], zuege }] })));
    forgetMittelspiel();
    const c = { ...trap, explainParts: { why: "4.Sxd4! nimmt zurück." } } as Card;
    const view = render(<Train cards={[c]} deps={deps({ explainMs: 1, walkStepMs: 1, ...over })} />);
    await solve();
    fireEvent.click(await screen.findByRole("button", { name: /^Warum dieser Zug\?/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Mittelspiel" }));
    return view;
  };

  test("Mittelspiel: das Brett zieht Zug für Zug zur Plan-Stellung, erklärt wird erst dort", async () => {
    await openPlans({ replayMs: 30 });
    const seen: string[] = [];
    await waitFor(() => {
      const f = board.fen.split(" ")[0];
      if (seen.at(-1) !== f) seen.push(f);
      if (!board.arrows?.length) {
        expect(board.focus ?? []).toEqual([]);
        expect(screen.getByRole("status").textContent).not.toContain("Mit d4 greifst du");
        expect(board.movable).toBeNull();
      }
      expect(board.arrows).toEqual([{ from: "d2", to: "d4", color: "green" }]);
    }, { interval: 4, timeout: 4000 });
    expect(seen.length).toBeGreaterThan(3);
    expect(seen.at(-1)).toBe("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR");
    expect(screen.getByRole("status").textContent).toContain("Mit d4 greifst du e5 an.");
  });

  test("Mittelspiel: Überspringen zeigt sofort die Plan-Stellung, Beenden stoppt den Weg", async () => {
    const view = await openPlans({ replayMs: 60 });
    fireEvent.click(await screen.findByRole("button", { name: "Überspringen" }));
    expect(board.fen).toMatch(/^rnbqkbnr\/pppp1ppp\/8\/4p3\/4P3\//);
    expect(screen.getByRole("button", { name: "Fertig" })).toBeTruthy();
    view.unmount();

    await openPlans({ replayMs: 60 });
    const end = board.fen;
    fireEvent.click(await screen.findByRole("button", { name: "Beenden" }));
    await new Promise(r => setTimeout(r, 200));
    expect(screen.queryByRole("button", { name: "Überspringen" })).toBeNull();
    expect(screen.getByRole("button", { name: "Weiter" })).toBeTruthy();
    expect(board.fen).not.toMatch(/^rnbqkbnr\/pppp1ppp/);
    expect(end).toBeTruthy();
  });

  test("das Blatt zeigt den Merksatz und den Knopf zum Mittelspiel", async () => {
    setFetcher(async () => new Response(JSON.stringify(plans)));
    forgetMittelspiel();
    const c = { ...trap, tip: "Nimm, was dir angeboten wird.", explainParts: { why: "Ohne Zug im Text." } } as Card;
    render(<Train cards={[c]} deps={deps({ explainMs: 1 })} />);
    await solve();
    fireEvent.click(await screen.findByRole("button", { name: /^Warum dieser Zug\?/ }));
    expect(screen.getByText("Nimm, was dir angeboten wird.")).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: "Mittelspiel" }));
    await waitFor(() => expect(board.arrows).toEqual([{ from: "d2", to: "d4", color: "green" }]));
  });
});
