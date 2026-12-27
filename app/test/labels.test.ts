import { expect, test } from "vitest";
import { taskSentence } from "../src/core/labels";
import type { Card } from "../src/core/types";

const c = (type: Card["type"], side: Card["side"] = "white", works = true) => ({ type, side, works }) as Card;

test("vor dem Zug sagt ein Satz, was gefragt ist", () => {
  expect(taskSentence(c("trap_punish"))).toBe("Schwarz patzt. Bestrafe den Fehler!");
  expect(taskSentence(c("trap_punish", "black"))).toBe("Weiß patzt. Bestrafe den Fehler!");
  expect(taskSentence(c("trap_avoid"))).toMatch(/Falle/);
  expect(taskSentence(c("key_move", "black"))).toBe("Finde den besten Zug für Schwarz.");
  expect(taskSentence(c("line"))).toMatch(/nächsten Züge/);
  expect(taskSentence(c("motif"))).toMatch(/stärksten Zug/);
  expect(taskSentence(c("my_mistake"))).toMatch(/deiner Partie/);
});

test("jeder Satz passt in eine Zeile, sonst springt das Brett nach dem Lösen", () => {
  for (const t of ["trap_punish", "trap_avoid", "key_move", "line", "motif", "my_mistake"] as const)
    for (const works of [true, false]) expect(taskSentence(c(t, "white", works)).length).toBeLessThanOrEqual(36);
});

test("wo der gewohnte Zug nicht klappt, verrät der Satz die Lösung nicht", () => {
  const s = taskSentence(c("trap_punish", "white", false));
  expect(s).toMatch(/üblicher Zug/);
  expect(s).not.toMatch(/Bestrafe/);
});
