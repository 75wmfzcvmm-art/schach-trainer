import { beforeEach, expect, test } from "vitest";
import { Chess } from "chess.js";
import { LESSONS, loadLessonsDone, markLessonDone } from "../src/core/lessons";
import { resetDb } from "../src/data/db";

beforeEach(async () => { await resetDb(); });

const legal = (fen: string, uci: string) => {
  const c = new Chess(fen);
  try { c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }); return true; } catch { return false; }
};

test("there are five lessons in the order of the design", () => {
  expect(LESSONS.map(l => l.id)).toEqual(["zentrum", "entwicklung", "koenig", "tempo", "dame"]);
});

test("every slide and task position is a valid position", () => {
  for (const l of LESSONS) {
    expect(l.slides.length, l.id).toBeGreaterThanOrEqual(3);
    expect(l.slides.length, l.id).toBeLessThanOrEqual(4);
    for (const s of [...l.slides.map(x => x.fen), l.task.fen]) expect(() => new Chess(s), `${l.id}: ${s}`).not.toThrow();
  }
});

test("every task move is legal, white moves, and the solution is accepted", () => {
  for (const { id, task } of LESSONS) {
    expect(new Chess(task.fen).turn(), id).toBe("w");
    for (const m of [...task.accept, ...Object.keys(task.wrong), task.solution]) expect(legal(task.fen, m), `${id}: ${m}`).toBe(true);
    expect(task.accept, id).toContain(task.solution);
    for (const w of Object.keys(task.wrong)) expect(task.accept, `${id}: ${w}`).not.toContain(w);
  }
});

test("texts stay short", () => {
  for (const l of LESSONS) {
    const texts = [...l.slides.flatMap(s => [s.title, s.text]), l.task.prompt, l.task.success, l.task.wrongDefault, ...Object.values(l.task.wrong)];
    for (const t of texts) expect(t.length, t).toBeLessThanOrEqual(220);
  }
});

test("a lesson is marked done once, even when finished twice", async () => {
  await markLessonDone("zentrum");
  await markLessonDone("zentrum");
  await markLessonDone("koenig");
  expect(await loadLessonsDone()).toEqual(["zentrum", "koenig"]);
});
