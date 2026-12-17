import { expect, test } from "vitest";
import { taskSentence } from "../src/core/labels";
import type { Card } from "../src/core/types";

const c = (type: Card["type"], side: Card["side"] = "white", works = true) => ({ type, side, works }) as Card;

test("vor dem Zug sagt ein Satz, was gefragt ist", () => {
  expect(taskSentence(c("trap_punish"))).toBe("Schwarz hat gerade einen Fehler gemacht. Bestrafe ihn!");
  expect(taskSentence(c("trap_punish", "black"))).toBe("Weiß hat gerade einen Fehler gemacht. Bestrafe ihn!");
  expect(taskSentence(c("trap_avoid"))).toMatch(/Falle/);
  expect(taskSentence(c("key_move", "black"))).toBe("Finde den besten Zug für Schwarz.");
  expect(taskSentence(c("line"))).toMatch(/Eröffnung/);
  expect(taskSentence(c("motif"))).toMatch(/stärksten Zug/);
  expect(taskSentence(c("my_mistake"))).toMatch(/deiner Partie/);
});

test("wo der gewohnte Zug nicht klappt, verrät der Satz die Lösung nicht", () => {
  const s = taskSentence(c("trap_punish", "white", false));
  expect(s).toMatch(/genau hin/);
  expect(s).not.toMatch(/Bestrafe/);
});
