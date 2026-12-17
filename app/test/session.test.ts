import { describe, expect, test } from "vitest";
import { Chess } from "chess.js";
import example from "../../schema/fixtures/example-pack.json";
import { CardSession, cardLine } from "../src/core/session";
import type { Card } from "../src/core/types";

const [trap, line] = example.cards as Card[];
const START = new Chess().fen();

describe("CardSession", () => {
  test("replay ends exactly in task position", () => {
    const s = new CardSession(trap);
    const r = s.start();
    expect(r.startFen).toBe(START);
    expect(r.replay).toEqual([...trap.history, "c6d4"]);
    const g = new Chess(trap.fen);
    g.move({ from: "c6", to: "d4" });
    expect(r.taskFen).toBe(g.fen());
    expect(r.orientation).toBe("white");
  });

  test("correct sequence auto replies until done", () => {
    const s = new CardSession(trap);
    s.start();
    const a = s.play("f3d4");
    expect(a).toMatchObject({ kind: "correct", reply: "e5d4", done: false });
    const b = s.play("e1g1");
    expect(b).toMatchObject({ kind: "correct", done: true });
    expect(s.result()).toBe("correct");
  });

  test("playable gives hard result and continues on the intended line", () => {
    const s = new CardSession({ ...trap, playable: [["f3e5"]] });
    s.start();
    const a = s.play("f3e5");
    expect(a.kind).toBe("playable");
    expect(a.reply).toBe("e5d4");
    expect(s.expected()).toBe("e1g1");
    s.play("e1g1");
    expect(s.result()).toBe("playable");
  });

  test("wrong move reports wrong and keeps position", () => {
    const s = new CardSession(trap);
    const { taskFen } = s.start();
    const r = s.play("d2d3");
    expect(r).toMatchObject({ kind: "wrong", done: false, fen: taskFen });
    expect(s.result()).toBe("wrong");
    s.play("f3d4");
    s.play("e1g1");
    expect(s.result()).toBe("wrong");
  });

  test("counts mistakes without moving on", () => {
    const s = new CardSession(trap);
    const { taskFen } = s.start();
    expect(s.mistakes).toBe(0);
    s.play("d2d3");
    s.play("d2d3");
    expect(s.mistakes).toBe(2);
    expect(s.fen()).toBe(taskFen);
    expect(s.play("f3d4").kind).toBe("correct");
  });

  test("mistakes count per move; revealing a move plays it and starts the next move fresh", () => {
    const s = new CardSession(trap);
    s.start();
    s.play("d2d3"); s.play("d2d3"); s.play("d2d3");
    expect(s.stepMistakes).toBe(3);
    const r = s.reveal();
    expect(r.applied).toBe("f3d4");
    expect(r.reply).toBe(trap.solution[1]);
    expect(r.done).toBe(false);
    expect(s.stepMistakes).toBe(0);
    expect(s.revealed).toBe(true);
    expect(s.expected()).toBe("e1g1");
    s.play("d2d3");
    expect(s.stepMistakes).toBe(1);
    expect(s.mistakes).toBe(4);
    expect(s.play("e1g1")).toMatchObject({ kind: "correct", done: true });
  });

  test("cardLine lists every move of a card from its start position", () => {
    const t = cardLine(trap);
    expect(t.startFen).toBe(new CardSession(trap).start().startFen);
    expect(t.moves).toEqual([...trap.history, ...(trap.setupMove ? [trap.setupMove] : []), ...trap.solution]);
    const lineCard = { ...trap, type: "line", history: [], setupMove: null, fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", solution: ["e2e4", "e7e5", "g1f3"] } as typeof trap;
    expect(cardLine(lineCard)).toEqual({ startFen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", moves: ["e2e4", "e7e5", "g1f3"] });
  });

  test("castling via rook square counts as correct", () => {
    const s = new CardSession(trap);
    s.start();
    s.play("f3d4");
    expect(s.play("e1h1")).toMatchObject({ kind: "correct", done: true });
  });

  test("promotion defaults to queen and matches solution", () => {
    const promo: Card = { ...trap, history: [], fen: "8/P6k/8/8/8/8/8/K7 w - - 0 1", setupMove: null, solution: ["a7a8q", "h7g6", "a8a1"] };
    const s = new CardSession(promo);
    s.start();
    expect(s.play("a7a8").kind).toBe("correct");
  });

  test("practice mode is ungraded and repeats until clean", () => {
    const s = new CardSession(trap).practice();
    s.start();
    expect(s.isPractice).toBe(true);
    expect(s.play("d2d3").kind).toBe("wrong");
    expect(s.play("f3d4").kind).toBe("correct");
  });

  test("line card for black starts after setup move", () => {
    const black: Card = { ...line, side: "black", setupMove: "e2e4", solution: ["e7e5", "g1f3", "b8c6"] };
    const r = new CardSession(black).start();
    expect(r.replay).toEqual(["e2e4"]);
    expect(r.orientation).toBe("black");
  });

  test("legal destinations for the board", () => {
    const s = new CardSession(trap);
    s.start();
    expect(s.dests().get("f3")).toContain("d4");
    expect(s.ownProgress()).toEqual({ done: 0, total: 2 });
  });
});

describe("CardSession edge cases from the old tests", () => {
  test("illegal move is ignored, not counted as wrong", () => {
    const s = new CardSession(trap);
    s.start();
    expect(s.play("a1a5").kind).toBe("illegal");
    expect(s.result()).toBe("correct");
    expect(s.play("f3d4").kind).toBe("correct");
  });

  test("any mating move is accepted on the last move", () => {
    const mate: Card = { ...trap, history: [], setupMove: null, fen: "6k1/5ppp/8/8/8/8/5PPP/RR4K1 w - - 0 1", solution: ["a1a8"] };
    const s = new CardSession(mate);
    s.start();
    expect(s.play("b1b8")).toMatchObject({ kind: "correct", done: true });
  });
});


describe("alternatives belong to their own step", () => {
  test("an alternative of a later step is wrong at step 1", () => {
    const s = new CardSession({ ...trap, playable: [[], ["d2d3"]] });
    s.start();
    expect(s.play("d2d3").kind).toBe("wrong");
  });
  test("an alternative is accepted only at its step", () => {
    const s = new CardSession({ ...trap, playable: [[], ["d2d3"]] });
    s.start();
    s.play("f3d4");
    expect(s.play("d2d3").kind).toBe("playable");
  });
  test("legacy flat playable lists are ignored", () => {
    const s = new CardSession({ ...trap, playable: ["f3e5"] as unknown as string[][] });
    s.start();
    expect(s.play("f3e5").kind).toBe("wrong");
  });
});

test("merkt sich die in der Aufgabe gespielten Züge samt Gegenantwort", () => {
  const s = new CardSession(example.cards[0] as Card);
  s.start();
  expect(s.played()).toEqual([]);
  s.play((example.cards[0] as Card).solution[0]);
  expect(s.played()).toEqual((example.cards[0] as Card).solution.slice(0, 2));
  s.start();
  expect(s.played()).toEqual([]);
});
