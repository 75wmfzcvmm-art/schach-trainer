import { Chess } from "chess.js";
import { de, type Analyzer, type EngineLine } from "./analysis";
import type { GameRecord } from "./chesscom";
import { winChance, type Evaluation } from "./classify";
import { epd } from "./review";
import type { Card, Side } from "./types";

export interface OpeningRef { name: string; eco: string; fen: string }
export interface Occurrence { gameUrl: string; uci: string }
export interface RepeatedPosition { fen: string; side: Side; history: string[]; occurrences: Occurrence[] }

/** Ab diesem Verlust an erwarteten Punkten gilt ein Zug als Fehler (chess.com: > 0,10). */
const MISTAKE_LOSS = 0.1;
const UNIQUE_GAP_CP = 100;
const MAX_OWN = 3;
const DEPTH = 12;

const uciOf = (m: { from: string; to: string; promotion?: string }) => m.from + m.to + (m.promotion ?? "");

/** Stellungen vor eigenen Zügen, die in mindestens zwei verschiedenen Partien vorkamen. */
export function repeatedPositions(games: GameRecord[]): Map<string, RepeatedPosition> {
  const all = new Map<string, RepeatedPosition>();
  for (const g of games) {
    const b = new Chess();
    try { b.loadPgn(g.pgn); } catch { continue; }
    const own = g.userColor === "white" ? "w" : "b";
    const seen = new Set<string>();
    const history: string[] = [];
    for (const m of b.history({ verbose: true })) {
      const key = epd(m.before);
      if (m.color === own && !seen.has(key)) {
        seen.add(key);
        const entry = all.get(key) ?? { fen: m.before, side: g.userColor, history: [...history], occurrences: [] };
        entry.occurrences.push({ gameUrl: g.url, uci: uciOf(m) });
        all.set(key, entry);
      }
      history.push(uciOf(m));
    }
  }
  return new Map([...all].filter(([, p]) => new Set(p.occurrences.map(o => o.gameUrl)).size >= 2));
}

/** Letzter benannter Eröffnungsname entlang der Zugfolge. */
export function variationName(history: string[], openings: OpeningRef[]): { name: string; eco: string } {
  const byEpd = new Map(openings.map(o => [epd(o.fen), o]));
  const b = new Chess();
  let found: { name: string; eco: string } = { name: "Eigene Partien", eco: "" };
  for (const u of history) {
    try { b.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { break; }
    const o = byEpd.get(epd(b.fen()));
    if (o) found = { name: o.name, eco: o.eco };
  }
  return found;
}

const score = (l: EngineLine) => l.mate !== null ? (l.mate > 0 ? 10000 - l.mate : -10000 - l.mate) : (l.cp ?? 0);
const isUnique = (ls: EngineLine[]) => !ls[1] || score(ls[0]) - score(ls[1]) >= UNIQUE_GAP_CP;
const flip = (e: Evaluation): Evaluation => ({ cp: e.cp === null ? null : -e.cp, mate: e.mate === null ? null : -e.mate });

function play(fen: string, uci: string): string | null {
  try {
    const b = new Chess(fen);
    b.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return b.fen();
  } catch {
    return null;
  }
}

function sanDe(fen: string, uci: string): string {
  try {
    return de(new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san);
  } catch {
    return uci;
  }
}

async function cardId(key: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode("my_mistake|" + key));
  return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 12);
}

/** Lösung: Bestzug, verlängert solange der eigene Bestzug eindeutig ist (max. 3 eigene Züge). */
async function solutionFrom(fen: string, first: EngineLine[], eng: Analyzer): Promise<string[]> {
  const solution = [first[0].move];
  let line = first[0];
  let pos = play(fen, line.move);
  while (pos && solution.length < MAX_OWN * 2 - 1) {
    const reply = line.pv[1];
    const own = reply ? play(pos, reply) : null;
    if (!own || new Chess(own).isGameOver()) break;
    const ls = await eng.analyseMulti(own, DEPTH, 2);
    if (!ls[0] || !isUnique(ls) || !play(own, ls[0].move)) break;
    solution.push(reply, ls[0].move);
    line = ls[0];
    pos = play(own, line.move);
  }
  return solution;
}

/** Baut eine Karte für eine Stellung (auch für einmalige Fehler aus dem Analysemodus). */
export async function cardFromMistake(
  fen: string, history: string[], side: Side,
  played: { uci: string; san: string; count: number }[], games: string[],
  eng: Analyzer, openings: OpeningRef[], lines?: EngineLine[], badMoves: string[] = [],
): Promise<Card> {
  const ls = lines ?? await eng.analyseMulti(fen, DEPTH, 2);
  const v = variationName(history, openings);
  // Deine eigenen Fehlzüge sind nie „spielbar“, auch wenn die Engine sie knapp hinter dem Bestzug sieht.
  const playable = ls.slice(1).filter(l => score(ls[0]) - score(l) < UNIQUE_GAP_CP && !badMoves.includes(l.move)).map(l => l.move);
  return {
    id: await cardId(epd(fen)),
    type: "my_mistake",
    openingEco: v.eco,
    openingName: v.name,
    fen, side, setupMove: null,
    solution: await solutionFrom(fen, ls, eng),
    playable, coreSquares: [], baseId: null, works: true, difficulty: 1200,
    source: "chesscom",
    history, variation: v.name, gameUrl: games[0] ?? null,
    mistake: { played, games },
  };
}

export interface MistakeSearchOptions {
  /** Abbrechen: bisher gefundene Karten bleiben erhalten. */
  signal?: AbortSignal;
  /** Wird für jede gefundene Karte sofort aufgerufen (z. B. zum Speichern). */
  onCard?: (card: Card) => void | Promise<void>;
  /** Stellungen, in denen alle gespielten Züge im Eröffnungsbuch bleiben, werden übersprungen. */
  bookFens?: Set<string>;
}

/** Wiederholte Stellungen analysieren; Karte, wenn dort mindestens einmal ein Fehler/Patzer gespielt wurde. */
export async function buildMistakeCards(
  games: GameRecord[], eng: Analyzer, openings: OpeningRef[],
  onProgress?: (done: number, total: number) => void,
  opts: MistakeSearchOptions = {},
): Promise<Card[]> {
  const book = opts.bookFens ?? new Set<string>();
  const rep = [...repeatedPositions(games).values()].filter(p =>
    !p.occurrences.every(o => { const a = play(p.fen, o.uci); return a !== null && book.has(epd(a)); }));
  const cards: Card[] = [];
  let done = 0;
  for (const p of rep) {
    if (opts.signal?.aborted) break;
    const ls = await eng.analyseMulti(p.fen, DEPTH, 2);
    onProgress?.(++done, rep.length);
    const best = ls[0];
    if (!best || !play(p.fen, best.move)) continue;
    const winBefore = winChance(best);
    const counts = new Map<string, number>();
    for (const o of p.occurrences) counts.set(o.uci, (counts.get(o.uci) ?? 0) + 1);
    const losses = new Map<string, number>();
    for (const uci of counts.keys()) {
      if (uci === best.move) continue;
      if (ls[1]?.move === uci) { losses.set(uci, winBefore - winChance(ls[1])); continue; }
      const after = play(p.fen, uci);
      if (!after) continue;
      const b = new Chess(after);
      let e: Evaluation;
      if (b.isCheckmate()) e = { cp: null, mate: 1 };
      else if (b.isDraw()) e = { cp: 0, mate: null };
      else {
        if (opts.signal?.aborted) break;
        const r = (await eng.analyseMulti(after, DEPTH, 1))[0];
        e = flip(r ? { cp: r.cp, mate: r.mate } : { cp: 0, mate: null });
      }
      losses.set(uci, winBefore - winChance(e));
    }
    const bad = [...losses].filter(([, l]) => l > MISTAKE_LOSS).map(([u]) => u);
    if (!bad.length || opts.signal?.aborted) continue;
    const played = [...counts].map(([uci, count]) => ({ uci, san: sanDe(p.fen, uci), count }));
    const urls = [...new Set(p.occurrences.map(o => o.gameUrl))];
    const card = await cardFromMistake(p.fen, p.history, p.side, played, urls, eng, openings, ls, bad);
    cards.push(card);
    await opts.onCard?.(card);
  }
  return cards;
}
