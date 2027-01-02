import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Chess } from "chess.js";
import { createEmptyCard } from "ts-fsrs";
import { describe, expect, test } from "vitest";
import { applyUci } from "../src/core/ids";
import { journeyProgress, levelTargets, placeTargets } from "../src/core/journey";
import { LEVEL_RIGHT_SHARE, withCovered, withKnownStart } from "../src/core/levels";
import { validatePack } from "../src/core/pack";
import { buildStations, pathView } from "../src/core/path";
import { buildSession, grade, unseenCount } from "../src/core/scheduler";
import { CardSession, cardLine } from "../src/core/session";
import { DEFAULT_SETTINGS, type Settings } from "../src/core/settings";
import type { CardState, Result } from "../src/core/state";
import type { Card } from "../src/core/types";
import { entryStats } from "../src/ui/useCatalog";

const SLUG = "italian-game-white";
const pack = (slug: string) => validatePack(JSON.parse(readFileSync(resolve(process.cwd(), "public/packs", `${slug}.json`), "utf8"))).cards;
const cards = pack(SLUG);
const S: Settings = { ...DEFAULT_SETTINGS, entries: [SLUG], types: [...new Set(cards.map(c => c.type))], newPerDay: 5 };
const NOW = new Date("2026-12-29T12:00:00");
function state(lastResult: Result = "correct", days = 30, stability = 10): CardState {
  const then = new Date("2026-12-20T12:00:00");
  return { ...createEmptyCard(then), stability, due: new Date(NOW.getTime() + days * 86_400_000), last_review: then, lastResult, introduced: then };
}
const stations = buildStations(cards, SLUG, S);
const byId = new Map(cards.map(c => [c.id, c]));
const own = (c: Card) => (c.solution.length + 1) / 2;
// nachgetragene Varianten (source „zusatz“) haben keine kurze Linie in Stufe 1
const lines = (level: number) => cards.filter(c => c.type === "line" && c.level === level && c.source !== "zusatz");

describe("Stufen von Italienisch mit Weiß", () => {
  test("drei Stationen, jede Linie der Stufe 1 hat fünf Züge, jede längere hat ihren Anfang dort", () => {
    expect(stations.map(s => [s.name, s.baseIds.length])).toEqual([["Grundzüge", 18], ["Varianten", 43], ["Tiefe", 65]]);
    expect(lines(1).every(c => own(c) === 5)).toBe(true);
    for (const l of [...lines(2), ...lines(3)])
      expect(lines(1).filter(k => k.solution.every((m, i) => l.solution[i] === m)), l.id).toHaveLength(1);
  });

  test("am Anfang kommen nur Karten der Stufe 1, häufige Antworten zuerst, und eine Falle zum Gewinnen", () => {
    const first = buildSession(NOW, cards, new Map(), S);
    expect(first).toHaveLength(5);
    expect(first.every(c => c.level === 1)).toBe(true);
    expect(first.some(c => c.type === "trap_punish")).toBe(true);
    expect(byId.get(stations[0].baseIds[0])!.solution.slice(5, 9)).toEqual(["f8c5", "c2c3", "g8f6", "d2d3"]);
  });

  test("Stufe 2 bleibt zu, solange zu viele Karten zuletzt falsch waren, auch wenn alle gesehen sind", () => {
    const all = stations[0].cardIds, bases = stations[0].baseIds;
    const enough = Math.ceil(bases.length * LEVEL_RIGHT_SHARE);
    const make = (right: number) => new Map(all.map(id => [id, state(bases.indexOf(id) >= right ? "wrong" : "correct")]));
    const shut = pathView(cards, make(enough - 1), S, SLUG);
    expect(shut.stations.map(s => s.locked)).toEqual([false, true, true]);
    expect(shut.stations[1].needSolid).toBe(1);
    expect(buildSession(NOW, cards, make(enough - 1), S)).toEqual([]);
    expect(unseenCount(cards, make(enough - 1), S)).toBe(0);
    expect(pathView(cards, make(enough), S, SLUG).stations.map(s => s.locked)).toEqual([false, false, true]);
    const next = buildSession(NOW, cards, make(enough), S);
    expect(next.length).toBe(5);
    expect(next.every(c => c.level === 2)).toBe(true);
  });

  test("falsche Karten kommen mit der echten Bewertung am nächsten Tag wieder und öffnen dann Stufe 2", () => {
    const day = (n: number) => new Date(NOW.getTime() + n * 86_400_000);
    const states = new Map(stations[0].cardIds.map(id => [id, grade(undefined, stations[0].baseIds.indexOf(id) < 6 ? "wrong" : "correct", 5000, S, day(0))]));
    const wrong = [...states].filter(([, s]) => s.lastResult === "wrong").map(([id]) => id);
    expect(pathView(cards, states, S, SLUG).stations[1].locked).toBe(true);
    const next = buildSession(day(1), cards, states, S).map(c => c.id);
    expect(next).toEqual(expect.arrayContaining(wrong));
    for (const id of wrong) states.set(id, grade(states.get(id), "correct", 5000, S, day(1)));
    expect(pathView(cards, states, S, SLUG).stations[1].locked).toBe(false);
    expect(buildSession(day(1), cards, states, S).some(c => c.level === 2)).toBe(true);
  });

  test("eine noch nicht gesehene Karte hält die nächste Stufe zu", () => {
    const states = new Map(stations[0].baseIds.slice(1).map(id => [id, state()]));
    expect(pathView(cards, states, S, SLUG).stations[1]).toMatchObject({ locked: true, needSolid: 1 });
  });
});

describe("schon gelernt vor den Stufen", () => {
  const long = lines(3).find(c => own(c) === 10)!;
  const short = lines(1).find(k => k.solution.every((m, i) => long.solution[i] === m))!;
  const states = new Map([[long.id, state()]]);

  test("die lange Linie zählt für die kurze, ohne etwas zu speichern oder fällig zu machen", async () => {
    expect(withCovered(cards, states).has(short.id)).toBe(true);
    expect(states.size).toBe(1);
    expect(buildSession(NOW, cards, states, { ...S, newPerDay: 200 }).map(c => c.id)).not.toContain(short.id);
    expect((await entryStats({ cards, states }))[SLUG].stages.new).toBe(cards.length - 2);
    const overdue = new Map([[long.id, state("correct", -3)]]);
    expect(buildSession(NOW, cards, overdue, { ...S, newPerDay: 0 }).map(c => c.id)).toEqual([long.id]);
  });

  test("kein erreichter Ort geht verloren", () => {
    // Alte Karten in der alten Reihenfolge: nach Variante, ohne die neuen kurzen Linien
    const fresh = new Set(lines(1).filter(c => [...lines(2), ...lines(3)].some(l => c.solution.every((m, i) => l.solution[i] === m))).map(c => c.id));
    const before = cards.filter(c => !fresh.has(c.id)).map(({ level: _, ...c }) => c as Card);
    const old = journeyProgress(before, new Map(), S, SLUG, 6);
    expect(old.total).toBe(111);   // eine seltene Abzweigung zählte nicht mit
    for (let k = 0; k <= old.order.length; k++) {
      const seen = new Map(old.order.slice(0, k).map(id => [id, state()]));
      expect(journeyProgress(cards, seen, S, SLUG, 6).reached, `${k} Karten`).toBeGreaterThanOrEqual(journeyProgress(before, seen, S, SLUG, 6).reached);
    }
  });
});

/** Seit Januar 2027, von Anfang an mit Stufen: Einen Lernstand von vor den Stufen gibt es hier nicht. */
const NEW_JOURNEYS = new Set([
  "ruy-lopez-white", "ruy-lopez-black", "kings-gambit-white",
  "vienna-gambit-white", "catalan-opening-white", "english-opening-white",
  "kings-indian-attack-white", "petrovs-defense-black", "philidor-defense-black",
  "pirc-defense-black", "alekhine-defense-black", "nimzo-indian-defense-black",
  "grunfeld-defense-black", "dutch-defense-black",
]);

describe("Orte und Stufen", () => {
  test("jede Stufe endet an einem Ort, der letzte liegt bei 95 %", () => {
    expect(levelTargets([18, 34, 62], 6).map(x => [x.at, x.level])).toEqual([[9, 1], [18, 1], [35, 2], [52, 2], [81, 3], [109, 3]]);
    expect(levelTargets([10, 14, 30], 3).map(x => x.at)).toEqual([10, 24, 52]);
    expect(levelTargets([10, 14, 30], 4).map(x => x.level)).toEqual([1, 2, 3, 3]);
  });
  test("alle Reisen: drei Stufen, und niemand verliert einen Ort", () => {
    const index = JSON.parse(readFileSync(resolve(process.cwd(), "public/packs/index.json"), "utf8")) as { entries: { slug: string }[] };
    for (const { slug } of index.entries) {
      // Eröffnungen ohne Landkarte zeigen Kreise
      if (!existsSync(resolve(process.cwd(), "src/journeys", `${slug}.json`))) continue;
      const places = (JSON.parse(readFileSync(resolve(process.cwd(), "src/journeys", `${slug}.json`), "utf8")) as { places: unknown[] }).places.length;
      const now = pack(slug), s: Settings = { ...S, entries: [slug], types: [...new Set(now.map(c => c.type))] };
      const first = buildStations(now, slug, s)[0];
      expect(first.name, slug).toBe("Grundzüge");
      expect(first.baseIds.length, slug).toBeLessThanOrEqual(25);
      expect(buildSession(NOW, now, new Map(), s).every(c => c.level === 1), slug).toBe(true);
      if (NEW_JOURNEYS.has(slug)) continue;
      const shortest = Math.min(...now.filter(c => c.type === "line").map(c => c.solution.length));
      const isStart = (c: Card) => c.type === "line" && c.level === 1 && now.some(l => l.type === "line" && l.level !== 1 && l.setupMove === c.setupMove && c.solution.every((m, i) => l.solution[i] === m));
      const before = now.filter(c => !isStart(c)).map(({ level: _, ...c }) => c as Card);
      const order = journeyProgress(before, new Map(), s, slug, places).order;
      expect(shortest, slug).toBeGreaterThan(2);
      for (let k = 0; k <= order.length; k++) {
        const seen = new Map(order.slice(0, k).map(id => [id, state()]));
        expect(journeyProgress(now, seen, s, slug, places).reached, `${slug}, ${k} Karten`).toBeGreaterThanOrEqual(journeyProgress(before, seen, s, slug, places).reached);
      }
    }
  }, 30000);

  test("alle Reisen, auch mit Schwarz: bekannter Anfang läuft vor, der Rest ist spielbar", () => {
    const index = JSON.parse(readFileSync(resolve(process.cwd(), "public/packs/index.json"), "utf8")) as { entries: { slug: string }[] };
    for (const { slug } of index.entries) {
      const cards = pack(slug), lines = cards.filter(c => c.type === "line");
      const known = new Map(lines.filter(c => c.level === 1).map(c => [c.id, state()]));
      let shortened = 0;
      for (const c of lines.filter(l => l.level !== 1)) {
        const k = withKnownStart(c, cards, known);
        if (k === c) continue;
        shortened++;
        expect(k.id).toBe(c.id);
        expect(k.solution.length % 2, c.id).toBe(1); // beginnt und endet mit einem eigenen Zug
        expect(k.solution.length, c.id).toBeGreaterThanOrEqual(3);
        expect([...k.history, k.setupMove, ...k.solution], c.id).toEqual([...(c.setupMove ? [c.setupMove] : []), ...c.solution]);
        const game = new Chess(k.fen);
        applyUci(game, k.setupMove!);
        expect(game.turn(), c.id).toBe(slug.endsWith("-black") ? "b" : "w");
        for (const m of k.solution) applyUci(game, m);
      }
      expect(shortened, slug).toBeGreaterThan(0);
    }
  });

  test("Eröffnungen ohne Stufen bleiben, wie sie sind", () => {
    const slug = "london-system-white", other = pack(slug).map(({ level: _, ...c }) => c as Card);
    const p = journeyProgress(other, new Map(), { ...S, entries: [slug] }, slug, 3);
    expect(p.places.map(x => x.at)).toEqual(placeTargets(p.total, 3));
    expect(p.places.every(x => x.level === undefined)).toBe(true);
    expect(withKnownStart(other.find(c => c.type === "line")!, other, new Map())).toBe(other.find(c => c.type === "line"));
  });
});

describe("bekannter Anfang", () => {
  const known = new Map(lines(1).map(c => [c.id, state()]));

  test("das Brett spielt ihn vor, gefragt sind nur die neuen Züge, die Stellung bleibt dieselbe", () => {
    for (const l of [...lines(2), ...lines(3)]) {
      const c = withKnownStart(l, cards, known);
      expect(c.id).toBe(l.id);
      expect(cardLine(c).moves, l.id).toEqual(cardLine(l).moves);
      expect(own(c), l.id).toBe(Math.max(2, own(l) - 5));
      const s = new CardSession(c), start = s.start();
      expect([...start.replay, ...c.solution]).toEqual(l.solution);
      // „Letzte Karte“ rechnet die Aufgabenstellung aus der ganzen Zugfolge zurück
      const g = new Chess();
      for (const m of cardLine(c).moves.slice(0, -c.solution.length)) applyUci(g, m);
      expect(g.fen()).toBe(start.taskFen);
      while (s.expected()) s.play(s.expected()!);
      expect(s.result()).toBe("correct");
      expect(withKnownStart(c, cards, known)).toBe(c);
    }
  });

  test("beim Wiederholen und ohne Vorwissen kommt die ganze Linie", () => {
    const l = lines(2)[0];
    expect(withKnownStart(l, cards, new Map([...known, [l.id, state()]]))).toBe(l);
    expect(withKnownStart(l, cards, new Map())).toBe(l);
  });

  test("mit Schwarz gehört der erste weiße Zug zum Vorspiel", () => {
    const line = (id: string, solution: string[], level: 1 | 2): Card => ({ ...cards[0], id, type: "line", side: "black", level, baseId: null,
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", history: [], setupMove: "e2e4", solution, playable: [] });
    const a = line("a", ["c7c6", "d2d4", "d7d5"], 1), b = line("b", ["c7c6", "d2d4", "d7d5", "e4e5", "c8f5", "g1f3", "e7e6"], 2);
    const c = withKnownStart(b, [a, b], new Map([["a", state()]]));
    expect(c).toMatchObject({ history: ["e2e4", "c7c6", "d2d4", "d7d5"], setupMove: "e4e5", solution: ["c8f5", "g1f3", "e7e6"] });
    expect(new CardSession(c).start().orientation).toBe("black");
  });
});
