import { act, fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { Chess } from "chess.js";
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test, vi } from "vitest";
import example from "../../schema/fixtures/example-pack.json";
import { movesInText, numberedMoves } from "../src/core/explainMoves";
import type { Card } from "../src/core/types";
import { setFetcher } from "../src/data/packs";
import { altWalk, parseAlts } from "../src/ui/alts";
import type { BoardProps } from "../src/ui/components/Board";
import { buildWalk, lastTick, stepView } from "../src/ui/explainWalk";
import { Train } from "../src/ui/screens/Train";
import { forgetAlts } from "../src/ui/screens/train/useAlts";
import { forgetMittelspiel } from "../src/ui/screens/train/useMittelspiel";

const trap = example.cards[0] as Card;
const place = (fen: string) => fen.split(" ")[0];
const root = `${process.cwd()}/public/`;

describe("nummerierte Züge", () => {
  const start = new Chess().fen();
  test("nur eine lückenlose Folge ab der Stellung wird gespielt", () => {
    expect(numberedMoves(start, "Nach 1.e4 und 1…e5 spielst du 2.Sf3.")).toEqual(["e2e4", "e7e5", "g1f3"]);
    expect(numberedMoves(start, "Statt 1.d4 spielst du 1.e4.")).toEqual([]);
    expect(numberedMoves(start, "Nach 1.e4 kommt 2.Sf3.")).toEqual([]);
    expect(numberedMoves(start, "Der Bauer e4 steht gut.")).toEqual([]);
  });
});

test("Erklärschritt: erst der Pfeil, dann zieht die Figur; Drohungen werden nur gezeigt", () => {
  const [why, threat] = buildWalk(new Chess().fen(), ["e2e4"], { why: "1.e4 besetzt die Mitte.", threat: "Danach drohst du 1.d4." });
  expect(place(stepView(why, 1).fen)).toBe(place(new Chess().fen()));
  expect(stepView(why, 1).focus).toEqual([]);
  expect(place(stepView(why, lastTick(why)).fen)).toBe("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR");
  expect(stepView(why, lastTick(why)).focus).toEqual(["e4"]);
  expect(threat.play).toBeUndefined();
});

test("eigene Züge grün, die des Gegners blau", () => {
  const [why] = buildWalk(new Chess().fen(), ["e2e4", "e7e5"], { why: "Gegen 1.e4 spielst du 1…e5." }, "black");
  expect(why.arrows.map(a => a.color)).toEqual(["blue", "green"]);
});

test("kaputte Einträge fallen weg, höchstens zwei je Karte", () => {
  const good = { step: 0, move: "e2e4", equal: true, text: "1.e4 ist gut." };
  const a = parseAlts({ version: 1, cards: { x: [good, { ...good, move: "zz" }, good, good], y: [{}], z: 3 } });
  expect([...a.keys()]).toEqual(["x"]);
  expect(a.get("x")).toHaveLength(2);
  expect(parseAlts(null).size).toBe(0);
});

test("nennt der Text die nächsten Züge, spielt das Brett sie mit", () => {
  const card = { history: [], setupMove: null, solution: ["e2e4"], playable: [["d2d4", "c2c4"]] };
  const [a, b, ...rest] = altWalk(card, [
    { step: 0, move: "d2d4", equal: true, text: "Nach 1.d4 und 1…d5 spielst du 2.c4." },
    { step: 0, move: "c2c4", equal: true, text: "1.c4 greift d5 an." },
    { step: 0, move: "a2a4", equal: true, text: "1.a4 gehört nicht zur Karte." }]);
  expect(a.play).toEqual(["d2d4", "d7d5", "c2c4"]);
  expect(a.arrows.map(x => x.color)).toEqual(["green", "blue", "green"]);
  expect(b.play).toEqual(["c2c4"]);
  expect(rest).toEqual([]);
});

test("alle echten Karten: jeder gute Zug lässt sich auf dem Brett zeigen und steht im Text", () => {
  let n = 0;
  for (const f of readdirSync(`${root}packs`).filter(x => x !== "index.json")) {
    const cards: Card[] = JSON.parse(readFileSync(`${root}packs/${f}`, "utf8")).cards;
    const alts = parseAlts(JSON.parse(readFileSync(`${root}notes/${f.replace(".json", ".alts.json")}`, "utf8")));
    for (const c of cards) {
      const mine = alts.get(c.id) ?? [];
      const steps = altWalk(c, mine);
      expect(steps.length, c.id).toBe(mine.length);
      for (const s of steps) { expect(movesInText(s.fen, s.text)[0], `${c.id}: ${s.text}`).toBe(s.play![0]); n++; }
    }
  }
  expect(n).toBeGreaterThan(500);
}, 30000);

describe("im Training", () => {
  let board: BoardProps;
  function FakeBoard(p: BoardProps) { board = p; return <div data-testid="board" data-movable={p.movable ? "1" : "0"} />; }
  const movable = () => screen.getByTestId("board").dataset.movable === "1";
  const move = (uci: string) => act(() => board.onMove!(uci.slice(0, 2), uci.slice(2, 4)));
  const line = [...trap.history, ...(trap.setupMove ? [trap.setupMove] : [])];
  const before = line.reduce((g, m) => { g.move({ from: m.slice(0, 2), to: m.slice(2, 4) }); return g; }, new Chess());
  const card = { ...trap, playable: [["d2d3", "e1g1"]], explainParts: { why: "4.Sxd4! nimmt den Bauern zurück." } } as Card;
  const start = async (alts: unknown) => {
    setFetcher(async url => String(url).includes(".alts.") ? new Response(JSON.stringify(alts)) : new Response("", { status: 404 }));
    forgetAlts(); forgetMittelspiel();
    render(<Train cards={[card]} deps={{ grade: vi.fn(async () => ({ mastered: false })), threat: vi.fn(async () => ({ arrow: ["d8", "h4"] as [string, string], text: "" })), exists: () => true, onFinish: vi.fn(), replayMs: 5, replyMs: 1, nextMs: 1, explainMs: 1, walkStepMs: 1, Board: FakeBoard }} />);
    await waitFor(() => expect(movable()).toBe(true));
    move("f3d4"); await waitFor(() => expect(movable()).toBe(true)); move("e1g1");
    fireEvent.click(await screen.findByRole("button", { name: /^Warum dieser Zug\?/ }));
  };

  test("nach der Erklärung kommen die guten Züge einzeln, das Brett spielt sie", async () => {
    await start({ version: 1, cards: { [trap.id]: [
      { step: 0, move: "d2d3", equal: true, text: "4.d3 deckt deinen Bauern e4." }, { step: 0, move: "e1g1", equal: false, text: "4.0-0 bringt deinen König in Sicherheit." }] } });
    fireEvent.click(await screen.findByRole("button", { name: "Auch gut (2/3)" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Genauso gut: 4.d3 deckt"));
    const d3 = new Chess(before.fen()); d3.move("d3");
    await waitFor(() => expect(place(board.fen)).toBe(place(d3.fen())));
    fireEvent.click(screen.getByRole("button", { name: "Noch ein Zug (3/3)" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Fast so gut: 4.0-0"));
    const oo = new Chess(before.fen()); oo.move("O-O");
    await waitFor(() => expect(place(board.fen)).toBe(place(oo.fen())));
    fireEvent.click(screen.getByRole("button", { name: "Alles lesen" }));
    expect(screen.getByText("Andere Züge", { selector: "summary" })).toBeTruthy();
    expect(screen.getAllByText("Auch gut:").length).toBeGreaterThan(0);
  });

  test("selbst weiterziehen beendet die Erklärung und beginnt in der gezeigten Stellung", async () => {
    await start({ version: 1, cards: { [trap.id]: [{ step: 0, move: "d2d3", equal: true, text: "4.d3 deckt deinen Bauern e4." }] } });
    fireEvent.click(await screen.findByRole("button", { name: "Auch gut (2/2)" }));
    const d3 = new Chess(before.fen()); d3.move("d3");
    await waitFor(() => expect(place(board.fen)).toBe(place(d3.fen())));
    move("a7a6"); d3.move("a6");
    await waitFor(() => expect(place(board.fen)).toBe(place(d3.fen())));
    expect(screen.queryByRole("button", { name: "Fertig" })).toBeNull();
  });

  test("ohne ähnlich gute Züge bleibt alles wie bisher", async () => {
    await start({ version: 1, cards: {} });
    expect(await screen.findByRole("button", { name: "Fertig" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Auch gut/ })).toBeNull();
  });
});
