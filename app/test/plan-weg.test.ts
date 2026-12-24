import { readFileSync, readdirSync } from "node:fs";
import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { fenOf, planWalk, wayText, wayTo } from "../src/ui/explainWalk";
import { wayTimes } from "../src/ui/screens/train/helpers";
import { parseVariants, plansFor } from "../src/ui/variants";
import { assignSkins } from "../src/ui/skins/wear";
import { parseFen, reconcile } from "../src/ui/components/boardModel";

const START = new Chess().fen();
const line = (s: string) => ({ start: START, moves: s.split(" ").filter(Boolean) });
const place = (fen: string) => fen.split(" ")[0];

test("Plan setzt die Karte fort: nur neue Züge vorwärts", () => {
  const way = wayTo(line("e2e4 e7e5"), line("e2e4 e7e5 g1f3 b8c6"));
  expect(way.map(f => [f.last, f.back])).toEqual([["g1f3", false], ["b8c6", false]]);
  expect(way.at(-1)!.fen).toBe(fenOf(line("e2e4 e7e5 g1f3 b8c6")));
  expect(wayText(way)).toBe("So geht es weiter:");
});

test("Plan zweigt früher ab: zurück bis zur Gabelung, dann vor", () => {
  const way = wayTo(line("e2e4 e7e5 g1f3 b8c6"), line("e2e4 e7e5 d2d4 e5d4"));
  expect(way.map(f => [f.back, f.moves.length, f.last])).toEqual([[true, 3, "g1f3"], [true, 2, "e7e5"], [false, 3, "d2d4"], [false, 4, "e5d4"]]);
  expect(way.map(f => f.capture)).toEqual([false, false, false, true]);
  expect(wayText(way)).toContain("zurück, dann");
});

test("Plan liegt vor dem Ende der Karte: nur zurück; gleiche Stellung: kein Weg", () => {
  const way = wayTo(line("e2e4 e7e5 g1f3"), line("e2e4"));
  expect(way.map(f => f.back)).toEqual([true, true]);
  expect(wayText(way)).toBe("Dafür gehen wir ein paar Züge zurück:");
  expect(wayTo(line("e2e4"), line("e2e4"))).toEqual([]);
});

test("andere Zugreihenfolge, gleiche Stellung: nichts wird zurückgenommen", () => {
  const way = wayTo(line("d2d4 d7d5 c2c4 e7e6 b1c3 g8f6"), line("d2d4 g8f6 c2c4 e7e6 b1c3 d7d5 c1g5"));
  expect(way.map(f => [f.last, f.back])).toEqual([["c1g5", false]]);
});

test("fremde Anfangsstellung oder kaputter Plan: kein Weg, das Brett springt wie bisher", () => {
  expect(wayTo({ start: "8/8/8/8/8/4k3/8/4K2R w - - 0 1", moves: [] }, line("e2e4"))).toEqual([]);
  expect(wayTo(line("e2e4"), line("e2e4 e2e4"))).toEqual([]);
});

test("Tempo: zurück flotter als vor, zusammen begrenzt", () => {
  const long = wayTo(line("e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6"), line("d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7"));
  const t = wayTimes(long, 800);
  expect(t).toHaveLength(16);
  expect(t[1]).toBeLessThan(t[8]);
  expect(t.reduce((a, b) => a + b, 0)).toBeLessThan(10000);
});

test("Schlagzug zurückgenommen: der Skin kommt auf der eigenen Figur wieder, nicht auf der Nachbarin", () => {
  const skins = { side: "white" as const, worn: { g1: "knight-einhorn" } };
  let men = parseFen(START), worn = assignSkins(men, skins);
  const step = (fen: string) => { const prev = men.map(m => m.id); men = reconcile(men, parseFen(fen)); worn = assignSkins(men, skins, worn, prev); };
  const holder = () => men.filter(m => worn.has(m.id)).map(m => m.square);
  const g = new Chess(), fens = [g.fen()];
  // Der Springer f3 wird auf e5 geschlagen, danach fällt noch ein Bauer.
  for (const m of ["Nf3", "Nc6", "Ne5", "Nxe5", "d4", "d5", "e4", "dxe4"]) { g.move(m); fens.push(g.fen()); }
  fens.slice(1).forEach(step);
  expect(holder()).toEqual([]);
  step(fens[7]);
  expect(holder()).toEqual([]);
  for (const f of [fens[6], fens[5], fens[4], fens[3]]) step(f);
  expect(holder()).toEqual(["e5"]);
});

test("alle echten Karten: jeder Weg führt Zug für Zug genau zur Plan-Stellung, nahe Pläne zuerst", () => {
  const root = `${process.cwd()}/public/`;
  let ways = 0;
  for (const f of readdirSync(`${root}packs`).filter(x => x !== "index.json")) {
    const { cards } = JSON.parse(readFileSync(`${root}packs/${f}`, "utf8"));
    const v = parseVariants(JSON.parse(readFileSync(`${root}notes/${f.replace(".json", ".variants.json")}`, "utf8")))!;
    // Jede achte Karte reicht für alle Dateien und hält den Test kurz.
    for (const c of cards.filter((_: unknown, i: number) => i % 8 === 0)) {
      const moves = [...c.history, ...(c.setupMove ? [c.setupMove] : []), ...c.solution];
      let from = { start: START, moves };
      for (const s of planWalk(plansFor(v, moves))) {
        const way = wayTo(from, { start: START, moves: s.line! });
        expect(place(way.at(-1)?.fen ?? fenOf(from)), `${c.id} ${s.title}`).toBe(place(s.fen));
        const firstForward = way.findIndex(x => !x.back);
        if (firstForward >= 0) expect(way.slice(firstForward).every(x => !x.back)).toBe(true);
        from = { start: START, moves: s.line! };
        ways++;
      }
    }
  }
  expect(ways).toBeGreaterThan(400);
}, 30000);
