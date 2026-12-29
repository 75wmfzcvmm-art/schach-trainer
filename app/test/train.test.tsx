import { act, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { Chess } from "chess.js";
import { describe, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import type { BoardProps } from "../src/ui/components/Board";
import { Train, type TrainDeps } from "../src/ui/screens/Train";
import { cardLine } from "../src/core/session";
import { setVoicePlayer } from "../src/core/voice";
import phrases from "../src/data/phrases.json";
import { motifIntro } from "../src/core/motifTheme";

const voice = { play: vi.fn((_s: string) => Promise.resolve()), stop: vi.fn() };
setVoicePlayer(voice);
import accentPhrases from "../src/data/phrases-accent.json";
// Gambi spricht bei Karten mit Landesbezug die Akzent-Fassung (z. B. „Sì, richtig!“) – beide gelten.
const ownTexts = (id: string) => Object.values(accentPhrases as Record<string, Record<string, string>>).map(m => m[id]).filter(Boolean);
const inCategory = (c: string, text: string) =>
  phrases.some(p => p.category === c && [p.text, ...ownTexts(p.id)].some(t => text.includes(t)));
import type { Card } from "../src/core/types";

const trap = example.cards[0] as Card;
let board: BoardProps;
function FakeBoard(p: BoardProps) {
  board = p;
  return <div data-testid="board" data-fen={p.fen} data-movable={p.movable ? "1" : "0"} />;
}
const move = (uci: string) => act(() => board.onMove!(uci.slice(0, 2), uci.slice(2, 4)));

function deps(over: Partial<TrainDeps> = {}): TrainDeps {
  return {
    grade: vi.fn(async () => ({ mastered: false })),
    threat: vi.fn(async () => ({ arrow: ["d8", "h4"] as [string, string], text: "Der Gegner droht Dh4." })),
    exists: () => true,
    onFinish: vi.fn(),
    replayMs: 5, replyMs: 1, nextMs: 1,
    Board: FakeBoard,
    ...over,
  };
}
const movable = () => screen.getByTestId("board").dataset.movable === "1";

describe("Train", () => {
  test("wartet vor dem Ende auf die letzte Bewertung und beendet nur einmal", async () => {
    let fertig!: (v: { mastered: boolean }) => void;
    const d = deps({ grade: () => new Promise(resolve => { fertig = resolve; }) });
    render(<Train cards={[trap]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
    const weiter = await screen.findByRole("button", { name: "Weiter" });
    fireEvent.click(weiter); fireEvent.click(weiter);
    expect(d.onFinish).not.toHaveBeenCalled();
    await act(async () => { fertig({ mastered: true }); });
    await waitFor(() => expect(d.onFinish).toHaveBeenCalledTimes(1));
    expect(d.onFinish).toHaveBeenCalledWith(expect.objectContaining({ newlyMastered: 1 }));
  });

  test("merkt die Wiederholung vor Abschluss einer Bewertung mit Fehler", async () => {
    let fertig!: (v: { mastered: boolean }) => void;
    const d = deps({ grade: () => new Promise(resolve => { fertig = resolve; }) });
    render(<Train cards={[trap]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    fireEvent.click(await screen.findByRole("button", { name: /Nochmal/ }));
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
    await screen.findByRole("button", { name: "Weiter" });
    fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
    await waitFor(() => expect(screen.getByRole("progressbar", { name: "1 von 3" })).toBeTruthy());
    expect(d.onFinish).not.toHaveBeenCalled();
    await act(async () => { fertig({ mastered: false }); });
  });

  test("beim Beenden während der Bewertung gibt es kein Sitzungsende", async () => {
    let fertig!: (v: { mastered: boolean }) => void;
    const d = deps({ grade: () => new Promise(resolve => { fertig = resolve; }) });
    render(<Train cards={[trap]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
    await screen.findByRole("button", { name: "Weiter" });
    fireEvent.click(screen.getByRole("button", { name: "Training beenden" }));
    await act(async () => { fertig({ mastered: true }); });
    expect(d.onFinish).not.toHaveBeenCalled();
  });

  test("zeigt nach schnellem „Weiter“ nicht die Erklärung der alten Karte", async () => {
    let fertig!: (v: { mastered: boolean }) => void;
    const d = deps({ explainMs: 0, grade: () => new Promise(resolve => { fertig = resolve; }) });
    render(<Train cards={[{ ...trap, explain: "ALTE ERKLÄRUNG" }, { ...trap, id: "zweite", explain: undefined }]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
    fireEvent.click(await screen.findByRole("button", { name: "Weiter" }));
    await act(async () => { fertig({ mastered: false }); await new Promise(r => setTimeout(r, 30)); });
    expect(screen.queryByText(/ALTE ERKLÄRUNG/)).toBeNull();
  });

  test("motif introductions follow theme priority", () => {
    expect(motifIntro(["fork", "pin"])).toBe("Finde die Gabel.");
    expect(motifIntro(["advantage", "mateIn2", "mateIn1"])).toBe("Matt in einem Zug – finde es.");
    expect(motifIntro(["mateIn3"])).toBe("Matt in 3 Zügen – finde es.");
    expect(motifIntro(["middlegame"])).toBeNull();
  });

  describe("unmerkliche Anpassung", () => {
    const ready = () => waitFor(() => expect(movable()).toBe(true));
    const miss = async (button: RegExp) => {
      move("d2d3");
      fireEvent.click(await screen.findByRole("button", { name: button }));
      await ready();
    };
    const solve = async () => {
      await ready();
      move("f3d4");
      await ready();
      move("e1g1");
    };
    const weiter = async () => fireEvent.click(await screen.findByRole("button", { name: "Weiter" }));
    // Zeichencodes: „A“ = 65 (keine Kontrollkarte), „B“ = 66 (durch 3 teilbar: Kontrollkarte)
    const named = (id: string, over: Partial<Card> = {}) => ({ ...trap, id, explain: undefined, ...over }) as Card;

    test("calm marks a new card right away, but not a control card", async () => {
      const first = render(<Train cards={[named("A")]} deps={deps({ tempo: "calm", isNew: () => true })} />);
      await ready();
      expect(board.hint).toEqual(["f3"]);
      first.unmount();
      render(<Train cards={[named("B")]} deps={deps({ tempo: "calm", isNew: () => true })} />);
      await ready();
      expect(board.hint).toEqual([]);
    });

    test("calm offers the move after two misses and marks the target square", async () => {
      render(<Train cards={[named("B")]} deps={deps({ tempo: "calm" })} />);
      await ready();
      await miss(/Nochmal \(2\/3\)/);
      expect(board.hint).toEqual(["f3"]);
      expect(screen.queryByRole("button", { name: "Zug zeigen" })).toBeNull();
      move("d2d3");
      expect(await screen.findByRole("button", { name: "Zug zeigen" })).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: /Nochmal \(3\/3\)/ }));
      await ready();
      expect(board.hint).toEqual(["f3", "d4"]);
    });

    test("medium does not offer the move after two misses", async () => {
      render(<Train cards={[named("B")]} deps={deps()} />);
      await ready();
      await miss(/Nochmal \(2\/3\)/);
      move("d2d3");
      await screen.findByRole("button", { name: /Nochmal \(3\/3\)/ });
      expect(screen.queryByRole("button", { name: "Zug zeigen" })).toBeNull();
    });

    test("fast helps only after the second miss", async () => {
      const d = deps({ tempo: "fast" });
      render(<Train cards={[named("B")]} deps={d} />);
      await ready();
      await miss(/Nochmal \(2\/3\)/);
      expect(board.hint).toEqual([]);
      await miss(/Nochmal \(3\/3\)/);
      expect(board.hint).toEqual(["f3"]);
      await solve();
      await waitFor(() => expect(d.grade).toHaveBeenCalledWith(expect.anything(), "playable", expect.any(Number), expect.objectContaining({ hinted: false, helped: true })));
    });

    test("a puzzle is never marked up front, even after two bad cards", async () => {
      render(<Train cards={[named("a"), named("b"), named("m", { type: "motif", themes: ["fork"] })]} deps={deps()} />);
      for (let i = 0; i < 2; i++) {
        await ready();
        await miss(/Nochmal/);
        await solve();
        await weiter();
      }
      await ready();
      expect(board.hint).toEqual([]);
    });

    test("opening and closing cards are logged as guided, the rest is not", async () => {
      const d = deps({ plan: { openingId: "a", closing: named("z"), encore: false } });
      render(<Train cards={[named("a"), named("b")]} deps={d} />);
      for (let i = 0; i < 3; i++) { await solve(); await weiter(); }
      await waitFor(() => expect(d.onFinish).toHaveBeenCalledWith(expect.objectContaining({ total: 3, correct: 3 })));
      expect(vi.mocked(d.grade).mock.calls.map(c => [c[0].id, c[3]?.guided])).toEqual([["a", true], ["b", false], ["z", true]]);
    });

    test("Blitze gibt es nur für die erste Wertung und mit der Serie, nicht für die Zugabe am Schluss", async () => {
      const credit = vi.fn(async (serie: number) => serie + 10);
      const d = deps({ credit, initialCombo: 2, plan: { encore: true } });
      render(<Train cards={[named("a"), named("b")]} deps={d} />);
      for (let i = 0; i < 2; i++) { await solve(); await weiter(); }
      await ready();
      await solve();                                   // Zugabe: keine Gutschrift
      await weiter();
      await waitFor(() => expect(d.onFinish).toHaveBeenCalled());
      expect(credit.mock.calls.map(c => c[0])).toEqual([3, 4]);
      expect(await screen.findByText(/14 Blitze gutgeschrieben/)).toBeTruthy();
    });

    test("nach einem Fehler gelöst gibt es Blitze mit Serie 0, die Wiederholung bringt keine neuen", async () => {
      const credit = vi.fn(async () => 1);
      render(<Train cards={[named("a")]} deps={deps({ credit, initialCombo: 5 })} />);
      await ready();
      await miss(/Nochmal/);
      await solve();
      await weiter();
      await solve();                                   // Wiederholung derselben Karte
      await screen.findByRole("button", { name: "Weiter" });
      expect(credit.mock.calls.map(c => (c as unknown[])[0])).toEqual([0]);
    });

    test("Lösung zeigen und selbst nachspielen bringt keine Blitze", async () => {
      const credit = vi.fn(async () => 1);
      const d = deps({ credit });
      render(<Train cards={[named("a")]} deps={d} />);
      await ready();
      move("d2d3");
      fireEvent.click(await screen.findByRole("button", { name: "Lösung zeigen" }));
      fireEvent.click(await screen.findByRole("button", { name: "Selbst nachspielen" }, { timeout: 2000 }));
      await solve();
      await waitFor(() => expect(d.grade).toHaveBeenCalledTimes(1));
      expect(credit).not.toHaveBeenCalled();
    });

    test("the encore is not graded and a miss there keeps the combo", async () => {
      const onCombo = vi.fn();
      const d = deps({ onCombo, plan: { encore: true } });
      render(<Train cards={[named("a"), named("b")]} deps={d} />);
      for (let i = 0; i < 2; i++) { await solve(); await weiter(); }
      await ready();
      await miss(/Nochmal/);
      await solve();
      await weiter();
      await waitFor(() => expect(d.onFinish).toHaveBeenCalledWith(expect.objectContaining({ total: 2, correct: 2 })));
      expect(d.grade).toHaveBeenCalledTimes(2);
      expect(onCombo.mock.calls.map(c => c[0])).toEqual([1, 2]);
    });
  });

  test("a motif announces its theme, not the opening plan", async () => {
    const motif = { ...trap, type: "motif", themes: ["fork", "middlegame"] } as Card;
    render(<Train cards={[motif]} deps={deps({ idea: () => ({ plan: "Plan: schnell rochieren.", variation: "Plan: schnell rochieren." }) })} />);
    await waitFor(() => expect(movable()).toBe(true));
    expect(screen.getByRole("status").textContent).toContain("Finde die Gabel.");
  });

  test("moves during replay are ignored", async () => {
    const d = deps({ replayMs: 30 });
    render(<Train cards={[trap]} deps={d} />);
    expect(movable()).toBe(false);
    move("f3d4");
    expect(d.grade).not.toHaveBeenCalled();
    await waitFor(() => expect(movable()).toBe(true), { timeout: 2000 });
  });

  test("skip jumps to task position", async () => {
    render(<Train cards={[trap]} deps={deps({ replayMs: 5000 })} />);
    fireEvent.click(screen.getByRole("button", { name: "Überspringen" }));
    await waitFor(() => expect(movable()).toBe(true));
    expect(screen.getByTestId("board").dataset.fen).toContain("2BnP3");
  });

  test("a solved card waits for Weiter, then the next card comes", async () => {
    const second = { ...example.cards[1], variation: "Zweite Karte" } as Card;
    const d = deps();
    render(<Train cards={[trap, second]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(d.grade).toHaveBeenCalledWith(trap, "correct", expect.any(Number), expect.objectContaining({ mistakes: 0, hinted: false, revealed: false })));
    await new Promise(r => setTimeout(r, 60));
    expect(screen.queryByText("Zweite Karte")).toBeNull();
    expect(screen.getByRole("progressbar", { name: "1 von 2" })).toBeTruthy();   // 2 Karten, beide gleich beim ersten Mal
    fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
    await waitFor(() => expect(screen.getByText("Zweite Karte")).toBeTruthy());
  });

  test("die Idee der Variante kommt nach dem Lösen, vorher sagt Gambi die Aufgabe", async () => {
    const idea = vi.fn(() => ({ plan: "Plan der Eröffnung.", variation: "Idee dieser Variante." }));
    render(<Train cards={[trap]} deps={deps({ idea })} />);
    await waitFor(() => expect(movable()).toBe(true));
    expect(screen.getByRole("status").textContent).not.toContain("Idee dieser Variante.");
    move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
    fireEvent.click(await screen.findByRole("button", { name: /Neu: Idee der Variante/ }));
    expect(await screen.findByText(/Idee dieser Variante\./)).toBeTruthy();
    expect(idea).toHaveBeenCalledWith(trap);
  });

  test("Warum? after solving explains the move and the plan", async () => {
    const why = vi.fn(async () => ["Jetzt droht Lxf7+ – das gewinnt einen Bauern."]);
    const idea = () => ({ plan: "Plan der Eröffnung.", variation: "Idee dieser Variante." });
    render(<Train cards={[trap]} deps={deps({ why, idea })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    fireEvent.click(await screen.findByRole("button", { name: /^Warum dieser Zug\?/ }));
    expect(await screen.findByText("Jetzt droht Lxf7+ – das gewinnt einen Bauern.")).toBeTruthy();
    // Zur Variante gibt es eine eigene Idee: Der allgemeine Plan steht nicht noch darunter. Neu heißt: gleich offen.
    expect(screen.getByText("Idee dieser Variante.").closest("details")!.open).toBe(true);
    expect(screen.queryByText("Plan der Eröffnung.")).toBeNull();
    const first = trap.solution[0];
    expect(why).toHaveBeenCalledWith(expect.any(String), first);
    expect(new Chess((why.mock.calls[0] as unknown as [string])[0]).moves({ verbose: true }).some(m => m.from + m.to === first.slice(0, 4))).toBe(true);
  });

  test("without engine or ideas there is no Warum button", async () => {
    render(<Train cards={[trap]} deps={deps()} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await screen.findByRole("button", { name: "Weiter" });
    expect(screen.queryByRole("button", { name: /^Warum dieser Zug\?/ })).toBeNull();
  });

  test("after solving you can step through all moves of the card", async () => {
    render(<Train cards={[trap]} deps={deps()} />);
    await waitFor(() => expect(movable()).toBe(true));
    expect(screen.queryByRole("button", { name: "Zug zurück" })).toBeNull();
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    const back = await screen.findByRole("button", { name: "Zug zurück" });
    const { startFen, moves } = cardLine(trap);
    const fenAfter = (n: number) => { const c = new Chess(startFen); for (const m of moves.slice(0, n)) c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }); return c.fen(); };
    fireEvent.click(back);
    await waitFor(() => expect(screen.getByTestId("board").dataset.fen).toBe(fenAfter(moves.length - 1)));
    expect(board.lastMove).toEqual([moves.at(-2)!.slice(0, 2), moves.at(-2)!.slice(2, 4)]);
    expect(movable()).toBe(true);   // nach dem Lösen frei weiterziehen (Entwurf 2026-12-08)
    fireEvent.click(screen.getByRole("button", { name: "Zum Anfang" }));
    await waitFor(() => expect(screen.getByTestId("board").dataset.fen).toBe(startFen));
    fireEvent.click(screen.getByRole("button", { name: "Zug vor" }));
    await waitFor(() => expect(screen.getByTestId("board").dataset.fen).toBe(fenAfter(1)));
    fireEvent.click(screen.getByRole("button", { name: "Zum Ende" }));
    await waitFor(() => expect(screen.getByTestId("board").dataset.fen).toBe(fenAfter(moves.length)));
  });

  test("wrong card shows threat then solution then practice", async () => {
    const d = deps();
    render(<Train cards={[trap]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    expect(await screen.findByText(/Der Gegner droht Dh4\./)).toBeTruthy();
    expect(board.arrows?.[0]).toMatchObject({ from: "d8", to: "h4" });
    fireEvent.click(screen.getByRole("button", { name: "Lösung zeigen" }));
    fireEvent.click(await screen.findByRole("button", { name: "Selbst nachspielen" }, { timeout: 2000 }));
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(d.grade).toHaveBeenCalledWith(trap, "wrong", expect.any(Number), expect.objectContaining({ mistakes: 0, hinted: false, revealed: true })));
    expect(d.grade).toHaveBeenCalledTimes(1);
  });

  test("wrong move while practising shows the solution again", async () => {
    const end = new Chess(trap.fen);
    for (const m of [trap.setupMove!, ...trap.solution]) end.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
    const d = deps();
    render(<Train cards={[trap]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    fireEvent.click(await screen.findByRole("button", { name: "Lösung zeigen" }));
    fireEvent.click(await screen.findByRole("button", { name: "Selbst nachspielen" }, { timeout: 2000 }));
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    const again = await screen.findByRole("button", { name: "Selbst nachspielen" }, { timeout: 2000 });
    expect(screen.getByTestId("board").dataset.fen!.split(" ")[0]).toBe(end.fen().split(" ")[0]);
    fireEvent.click(again);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(d.grade).toHaveBeenCalledWith(trap, "wrong", expect.any(Number), expect.objectContaining({ mistakes: 0, hinted: false, revealed: true })));
    expect(d.grade).toHaveBeenCalledTimes(1);
  });

  test("after two cards with mistakes the next card is logged as helped", async () => {
    const d = deps();
    const cards = ["a", "b", "c"].map(id => ({ ...trap, id, explain: undefined }) as Card);
    render(<Train cards={cards} deps={d} />);
    for (const card of cards) {
      await waitFor(() => expect(movable()).toBe(true));
      if (card.id !== "c") {
        move("d2d3");
        fireEvent.click(await screen.findByRole("button", { name: /Nochmal/ }));
        await waitFor(() => expect(movable()).toBe(true));
      }
      move("f3d4");
      await waitFor(() => expect(movable()).toBe(true));
      move("e1g1");
      await waitFor(() => expect(d.grade).toHaveBeenLastCalledWith(card, expect.anything(), expect.any(Number), expect.objectContaining({ hinted: card.id === "c" })));
      fireEvent.click(await screen.findByRole("button", { name: /Weiter/ }));
    }
  });

  test("a wrong move offers a retry; solving on the second try counts as hard, not as wrong", async () => {
    const d = deps();
    render(<Train cards={[trap]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    const taskFen = screen.getByTestId("board").dataset.fen;
    move("d2d3");
    expect(await screen.findByText(/Der Gegner droht Dh4\./)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Lösung zeigen" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Nochmal \(2\/3\)/ }));
    await waitFor(() => expect(movable()).toBe(true));
    expect(screen.getByTestId("board").dataset.fen).toBe(taskFen);
    expect(board.arrows ?? []).toHaveLength(0);
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(d.grade).toHaveBeenCalledWith(trap, "playable", expect.any(Number), expect.objectContaining({ mistakes: 1, hinted: false, helped: true, revealed: false })));
    expect(d.grade).toHaveBeenCalledTimes(1);
  });

  test("after three wrong tries the move is shown, then there are three fresh tries", async () => {
    const d = deps();
    render(<Train cards={[trap]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    fireEvent.click(await screen.findByRole("button", { name: /Nochmal \(2\/3\)/ }));
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    fireEvent.click(await screen.findByRole("button", { name: /Nochmal \(3\/3\)/ }));
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    expect(await screen.findByRole("button", { name: "Lösung zeigen" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Nochmal \(/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Zug zeigen" }));
    await waitFor(() => expect(movable()).toBe(true));
    expect(board.lastMove).toEqual([trap.solution[1].slice(0, 2), trap.solution[1].slice(2, 4)]);
    move("d2d3");
    expect(await screen.findByRole("button", { name: /Nochmal \(2\/3\)/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Nochmal \(2\/3\)/ }));
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(d.grade).toHaveBeenCalledWith(trap, "wrong", expect.any(Number), expect.objectContaining({ mistakes: 4, hinted: false, helped: true, revealed: true })));
  });

  test("Gambi announces the task and praises the solution with his voice", async () => {
    voice.play.mockClear();
    render(<Train cards={[trap]} deps={deps()} />);
    await waitFor(() => expect(movable()).toBe(true));
    expect(inCategory("start_trap_punish", screen.getByRole("status").textContent!)).toBe(true);
    expect(voice.play.mock.calls.at(-1)![0]).toMatch(/voice\/(it\/)?start_trap_punish-\d+\.mp3$/);
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(inCategory("correct", screen.getByRole("status").textContent!)).toBe(true));
    expect(voice.play.mock.calls.at(-1)![0]).toMatch(/voice\/(it\/)?correct-\d+\.mp3$/);
  });

  test("on a wrong try Gambi reacts and then names the threat", async () => {
    render(<Train cards={[trap]} deps={deps()} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Der Gegner droht Dh4."));
    // Die Drohung ersetzt den ersten Satz: nicht zweimal dasselbe.
    expect(screen.getByRole("status").textContent!.trim()).toBe("Der Gegner droht Dh4.");
  });

  test("after solving Gambi explains the trap of the card", async () => {
    const explained = { ...trap, explain: "Die Falle: Nach 3…Sd4? kommt 4.Sxd4!." } as Card;
    render(<Train cards={[explained]} deps={deps({ explainMs: 1 })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Die Falle: Nach 3…Sd4? kommt 4.Sxd4!."));
    expect(inCategory("explain_trap", screen.getByRole("status").textContent!)).toBe(true);
  });

  test("for a key move Gambi does not call the idea a trap", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const key = { ...trap, type: "key_move", explain: "Der Schlüsselzug ist 4.Sxd4." } as Card;
    render(<Train cards={[key]} deps={deps({ explainMs: 1 })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Der Schlüsselzug ist 4.Sxd4."));
    expect(screen.getByRole("status").textContent).not.toContain("Falle");
    expect(inCategory("explain", screen.getByRole("status").textContent!)).toBe(true);
    vi.restoreAllMocks();
  });

  test("while solving there is no eval bar and no engine work – it gives nothing away", async () => {
    const evaluate = vi.fn(async () => ({ whiteWin: 0.7, text: "+1,2", label: "Bewertung +1,2" }));
    render(<Train cards={[trap]} deps={deps({ evaluate })} />);
    await waitFor(() => expect(movable()).toBe(true));
    await new Promise(r => setTimeout(r, 20));
    expect(screen.queryByRole("meter")).toBeNull();
    expect(evaluate).not.toHaveBeenCalled();
  });

  test("after solving the eval bar appears below the board", async () => {
    const evaluate = vi.fn(async () => ({ whiteWin: 0.7, text: "+1,2", label: "Bewertung +1,2" }));
    render(<Train cards={[trap]} deps={deps({ evaluate, explainMs: 1 })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    const meter = await screen.findByRole("meter", { name: "Bewertung +1,2" });
    const boardEl = screen.getByTestId("board");
    expect(boardEl.compareDocumentPosition(meter) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  test("an engine error hides the eval bar and the card stays usable", async () => {
    render(<Train cards={[trap]} deps={deps({ explainMs: 1, evaluate: vi.fn(async () => { throw new Error("Stockfish antwortet nicht."); }) })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await screen.findByRole("button", { name: "Weiter" });
    await new Promise(r => setTimeout(r, 20));
    expect(screen.queryByRole("meter")).toBeNull();
  });

  test("the run of correct cards continues from the last session and a mistake resets it", async () => {
    const onCombo = vi.fn();
    render(<Train cards={[trap]} deps={deps({ initialCombo: 4, onCombo })} />);
    await waitFor(() => expect(movable()).toBe(true));
    expect(screen.getByLabelText("4 in Folge")).toBeTruthy();
    move("d2d3");                                                  // Fehler
    await screen.findByRole("button", { name: "Nochmal (2/3)" });
    expect(onCombo).toHaveBeenLastCalledWith(0);
    expect(screen.queryByLabelText(/in Folge$/)).toBeNull();
  });

  test("after solving, the stage and the next review are shown", async () => {
    const due = new Date(); due.setDate(due.getDate() + 6);
    render(<Train cards={[trap]} deps={deps({ grade: vi.fn(async () => ({ mastered: false, due, stage: "solid" as const })) })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    expect((await screen.findByTestId("next-review")).textContent).toBe("Sitzt, kommt in 6 Tagen wieder");
  });

  test("a card that comes back after a mistake does not add to the run again", async () => {
    const onCombo = vi.fn();
    render(<Train cards={[trap]} deps={deps({ onCombo, explainMs: 1 })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");                                                  // Fehler
    fireEvent.click(await screen.findByRole("button", { name: "Nochmal (2/3)" }));
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    fireEvent.click(await screen.findByRole("button", { name: "Weiter" }));
    await waitFor(() => expect(movable()).toBe(true));             // dieselbe Karte als Wiederholung
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await screen.findByRole("button", { name: "Weiter" });
    expect(onCombo).not.toHaveBeenCalledWith(1);
  });

  test("a solved card adds to the run carried over from the last session", async () => {
    const onCombo = vi.fn();
    render(<Train cards={[trap]} deps={deps({ initialCombo: 4, onCombo })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(onCombo).toHaveBeenLastCalledWith(5));
    expect(screen.getByLabelText("5 in Folge")).toBeTruthy();
  });

  test("the header says the task in plain words, without jargon or an empty combo", async () => {
    render(<Train cards={[trap, example.cards[1] as Card]} deps={deps()} />);
    await waitFor(() => expect(movable()).toBe(true));
    const head = document.querySelector(".train__head")!.textContent!;
    expect(head).not.toMatch(/Linie|Schlüsselzug|Motiv|am Zug/);
    expect(screen.queryByText("×0")).toBeNull();
    expect(screen.queryByText(/Ab Zug 1/)).toBeNull();
    expect(screen.queryByLabelText(/in Folge richtig/)).toBeNull();   // Punkte erst nach einem Fehler
  });

  test("in a line Gambi explains each of your moves as the answer to the opponent's move", async () => {
    const lineCard = example.cards[1] as Card;
    const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -";
    const E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -";
    const E5 = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -";
    const table: Record<string, { san: string; why?: string }> = {
      [`${START} e2e4`]: { san: "1.e4", why: "besetzt das Zentrum" },
      [`${E4} e7e5`]: { san: "1…e5", why: "besetzt das Zentrum" },
      [`${E5} g1f3`]: { san: "2.Sf3", why: "entwickelt den Springer" },
    };
    const note = vi.fn((fen: string, uci: string) => table[`${fen.split(" ").slice(0, 4).join(" ")} ${uci}`]);
    render(<Train cards={[lineCard]} deps={deps({ note })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("e2e4");
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("1.e4: besetzt das Zentrum."));
    await waitFor(() => expect(movable()).toBe(true));
    move("g1f3");
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Auf 1…e5 antwortest du mit 2.Sf3: entwickelt den Springer."));
  });

  test("other card types do not ask for move explanations", async () => {
    const note = vi.fn(() => ({ san: "4.Sxd4", why: "schlägt den Springer d4" }));
    render(<Train cards={[trap]} deps={deps({ note })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    expect(note).not.toHaveBeenCalled();
  });

  test("after solving you can play on freely and go back to the solution", async () => {
    const d = deps({ explainMs: 1 });
    render(<Train cards={[trap]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await screen.findByRole("button", { name: "Weiter" });
    await waitFor(() => expect(movable()).toBe(true));          // frei weiterziehen
    const solvedFen = screen.getByTestId("board").dataset.fen!;
    move("g8f6");                                                // Schwarz
    await waitFor(() => expect(screen.getByTestId("board").dataset.fen).toContain("5n2"));
    move("d2d3");                                                 // dann Weiß
    await waitFor(() => expect(screen.getByTestId("board").dataset.fen).toContain("3P4"));
    expect(d.grade).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Zurück zur Lösung" }));
    expect(screen.getByTestId("board").dataset.fen).toBe(solvedFen);
    expect(screen.queryByRole("button", { name: "Zurück zur Lösung" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
    // Gleich beim ersten Mal fehlerfrei → Karte ist fertig, die Sitzung endet
    await waitFor(() => expect(d.onFinish).toHaveBeenCalled());
  });

  test("a card with a mistake comes back and must be right twice in a row", async () => {
    const d = deps({ explainMs: 1 });
    render(<Train cards={[trap]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    fireEvent.click(await screen.findByRole("button", { name: "Nochmal (2/3)" }));
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    fireEvent.click(await screen.findByRole("button", { name: "Weiter" }));
    await waitFor(() => expect(movable()).toBe(true));
    expect(screen.getByLabelText("0 von 2 in Folge richtig")).toBeTruthy();
    expect(d.onFinish).not.toHaveBeenCalled();
  });

  test("after a miss the right piece's square gets a barely visible hint", async () => {
    render(<Train cards={[trap]} deps={deps()} />);
    await waitFor(() => expect(movable()).toBe(true));
    expect(board.hint ?? []).toEqual([]);                 // ohne Fehler keine Hilfe
    move("d2d3");
    fireEvent.click(await screen.findByRole("button", { name: "Nochmal (2/3)" }));
    await waitFor(() => expect(movable()).toBe(true));
    expect(board.hint).toEqual(["f3"]);                   // Springer f3 soll ziehen
  });

  test("the eval bar rates the freely played position", async () => {
    const evaluate = vi.fn(async () => ({ whiteWin: 0.5, text: "0,0", label: "Bewertung 0,0" }));
    render(<Train cards={[trap]} deps={deps({ evaluate, explainMs: 1 })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await screen.findByRole("button", { name: "Weiter" });
    await waitFor(() => expect(movable()).toBe(true));
    move("g8f6");
    await waitFor(() => expect(evaluate.mock.calls.some(c => String((c as unknown[])[0]).includes("5n2"))).toBe(true));
  });

  test("Gambi speaks with the accent of the card's opening", async () => {
    const { unmount } = render(<Train cards={[trap]} deps={deps()} />);
    await waitFor(() => expect(movable()).toBe(true));
    expect(voice.play.mock.calls.at(-1)![0]).toMatch(/voice\/it\//);
    unmount();
    await new Promise(r => setTimeout(r, 50));   // Preact räumt Effekte nach dem Zeichnen auf
    const { say } = await import("../src/core/voice");
    say("correct");
    expect(voice.play.mock.calls.at(-1)![0]).not.toMatch(/voice\/it\//);
  });

  test("every correct card in a row is reported for the leaderboard; a mistake starts over", async () => {
    const onCombo = vi.fn();
    const second = { ...example.cards[1], variation: "Zweite" } as Card;
    render(<Train cards={[trap, second]} deps={deps({ onCombo, explainMs: 1 })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    await waitFor(() => expect(onCombo).toHaveBeenCalledWith(1));
  });

  test("die angelegten Skins gelten für die eigene Seite der Karte", async () => {
    render(<Train cards={[trap]} deps={deps({ skinsWorn: { e2: "pawn-pirat" } })} />);
    await waitFor(() => expect(board.skins).toEqual({ side: trap.side, worn: { e2: "pawn-pirat" } }));
  });

  test("the card header shows the person of its opening", async () => {
    render(<Train cards={[trap]} deps={deps()} />);
    expect(await screen.findByRole("img", { name: /^Figur: Luca/ })).toBeTruthy();
  });

  test("fails variant shows pattern note after solving", async () => {
    const fails = { ...trap, works: false, baseId: "aaaaaaaaaaaa", pattern: "Nxe5" } as Card;
    render(<Train cards={[fails]} deps={deps({ nextMs: 5000 })} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4");
    await waitFor(() => expect(movable()).toBe(true));
    move("e1g1");
    expect(await screen.findByText(/Hier funktioniert Sxe5 nicht/)).toBeTruthy();
  });

  test("wrong cards repeat at end and session finishes", async () => {
    const second = { ...example.cards[1], variation: "Zweite Karte" } as Card;
    const d = deps();
    render(<Train cards={[trap, second]} deps={d} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("d2d3");
    fireEvent.click(await screen.findByRole("button", { name: "Lösung zeigen" }));
    fireEvent.click(await screen.findByRole("button", { name: "Selbst nachspielen" }, { timeout: 2000 }));
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
    fireEvent.click(await screen.findByRole("button", { name: "Weiter" }));
    expect(await screen.findByText("Zweite Karte")).toBeTruthy();
    await waitFor(() => expect(movable()).toBe(true));
    move("e2e4"); await waitFor(() => expect(movable()).toBe(true));
    move("g1f3"); await waitFor(() => expect(movable()).toBe(true));
    move("f1c4");
    fireEvent.click(await screen.findByRole("button", { name: "Weiter" }));
    expect(await screen.findByText("Italienische Partie: Blackburne-Kostić-Gambit")).toBeTruthy();
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
    fireEvent.click(await screen.findByRole("button", { name: "Weiter" }));
    // Weiter, bis jede Karte 3× hintereinander fehlerfrei war: Linie noch 2×, Falle noch 2×
    for (let round = 0; round < 4 && !(d.onFinish as ReturnType<typeof vi.fn>).mock.calls.length; round++) {
      await waitFor(() => expect(movable()).toBe(true));
      if (screen.queryByText("Zweite Karte")) {
        move("e2e4"); await waitFor(() => expect(movable()).toBe(true));
        move("g1f3"); await waitFor(() => expect(movable()).toBe(true));
        move("f1c4");
      } else {
        move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
      }
      fireEvent.click(await screen.findByRole("button", { name: "Weiter" }));
    }
    await waitFor(() => expect(d.onFinish).toHaveBeenCalled());
    const summary = (d.onFinish as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(summary).toMatchObject({ total: 2, correct: 1 });
    expect(d.grade).toHaveBeenCalledTimes(2);
  });
});

import { replayStepMs, replaySteps } from "../src/ui/screens/Train";

test("Vorspielen: bekannte Anfangszüge zügiger, die letzten zwei Züge in Ruhe", () => {
  const d = replaySteps(12);
  expect(d.slice(-2)).toEqual([800, 800]);                     // was gerade passiert ist, sieht man in Ruhe
  expect(Math.max(...d.slice(0, -2))).toBeLessThan(800);       // davor etwas schneller …
  expect(Math.min(...d.slice(0, -2))).toBeGreaterThanOrEqual(400); // … aber nicht zu schnell
  expect(d.reduce((a, b) => a + b, 0)).toBeLessThan(12 * 800);
  expect(replaySteps(2)).toEqual([800, 800]);
  expect(replaySteps(40).reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(12000);
});

test("plays short paths at a readable pace and long paths faster, within about 12 s", () => {
  expect(replayStepMs(4)).toBe(800);              // „Normal“: ruhiger als früher (350 ms)
  expect(replayStepMs(40) * 40).toBeLessThanOrEqual(12000);
  expect(replayStepMs(40)).toBeLessThan(800);
});

test("my mistake card shows what was played and links the game", async () => {
  const mine = { ...trap, type: "my_mistake", entry: "", gameUrl: "https://www.chess.com/game/live/7",
    mistake: { occurrences: [{ gameUrl: "https://www.chess.com/game/live/7", played: "d2d3", san: "d3" }, { gameUrl: "https://www.chess.com/game/live/8", played: "d2d3", san: "d3" }] } } as Card;
  render(<Train cards={[mine]} deps={deps()} />);
  expect(await screen.findByText("Du hast hier 2× d3 gespielt (2 Partien).")).toBeTruthy();
  expect(screen.getByRole("link", { name: /Partie ansehen/ }).getAttribute("href")).toBe("https://www.chess.com/game/live/7");
});

test("a second move during the opponent's reply is ignored", async () => {
  const d = deps({ replyMs: 200 });
  render(<Train cards={[trap]} deps={d} />);
  await waitFor(() => expect(movable()).toBe(true));
  const onMove = board.onMove!;
  act(() => { onMove("f3", "d4"); onMove("d2", "d3"); });
  await new Promise(r => setTimeout(r, 400));
  expect(screen.queryByText("Lösung zeigen")).toBeNull();
  move("e1g1");
  await waitFor(() => expect(d.grade).toHaveBeenCalledWith(trap, "correct", expect.any(Number), expect.objectContaining({ mistakes: 0, hinted: false, revealed: false })));
});
