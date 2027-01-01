import { expect, test } from "vitest";
import { buildWalk } from "../src/ui/explainWalk";
import { Chess } from "chess.js";

const c = new Chess();
"e2e4 e7e5 g1f3 b8c6 f1c4 h7h6 d2d4 e5d4 e1g1 g8f6 e4e5 f6e4".split(" ").forEach(m => c.move({ from: m.slice(0, 2), to: m.slice(2, 4) }));
const TASK = c.fen();

test("baut je Teil einen Schritt mit Pfeilen in der passenden Stellung", () => {
  const steps = buildWalk(TASK, ["f1e1"], { why: "7.Te1 greift den Springer e4 an.", caution: "7.De2? sieht verlockend aus, aber nach 7…Sg5 ist dein Vorteil weg.", gain: "Unterm Strich gewinnst du einen Bauern." });
  expect(steps.map(s => s.title)).toEqual(["Warum", "Und sonst?", "Was du davon hast"]);
  expect(steps[0].arrows).toEqual([{ from: "f1", to: "e1", color: "green" }]);
  expect(steps[0].focus).toEqual(["e4", "e1"]);
  expect(steps[1].arrows).toEqual([{ from: "d1", to: "e2", color: "red" }, { from: "e4", to: "g5", color: "blue" }]);
  expect(steps[1].focus).toEqual(["g5"]);
  expect(steps[2].arrows).toEqual([]);
});

test("Linien-Karte: die Zugnummer im Text wählt die Stellung, nicht die erste, in der der Zug legal wäre", () => {
  const line = "e2e4 e7e5 g1f3 b8c6 f1c4 h7h6 d2d4 d7d6 d4e5 d6e5 d1d8 c6d8 f3e5".split(" ");
  const steps = buildWalk(new Chess().fen(), line, { why: "7.Sxe5 schlägt den Bauern e5, obwohl 6…Sxd8 den Bauern f7 deckt." });
  expect(steps[0].arrows[0]).toEqual({ from: "f3", to: "e5", color: "green" });
  expect(steps[0].fen.split(" ")[5]).toBe("7");
  expect(steps[0].fen.startsWith("r1bnkbnr/")).toBe(true);
});
