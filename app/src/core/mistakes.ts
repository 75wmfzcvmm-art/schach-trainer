/** Karten aus eigenen Fehlern (Design §9.3). */
import { Chess } from "chess.js";
import type { GameSummary } from "./chesscom";
import { winChance } from "./classify";
import { MISTAKE_LOSS } from "./config";
import { toGermanSan } from "./notation";
import { applyUci, epdOf, mistakeId } from "./ids";
import type { Card, MistakeOccurrence, Side } from "./types";
import type { EngineLine } from "./uci";
import { stageOf, type Stage } from './stage';
import type { CardState } from './state';

export interface Played { uci: string; san: string; gameUrl: string }
export type MultiAnalyse = (fen: string) => Promise<EngineLine[]>;

const UNIQUE_CP = 100;
const MAX_OWN = 3;

export function toCp(l: EngineLine): number {
  if (l.mate !== undefined) return l.mate > 0 ? 10000 - l.mate : -10000 - l.mate;
  return l.cp ?? 0;
}

/** Letzter benannter Eröffnungsname entlang der Züge. */
export function variationOf(history: string[], names: Map<string, string>): string {
  const g = new Chess();
  let last = "";
  for (const m of history) {
    applyUci(g, m);
    last = names.get(epdOf(g.fen())) ?? last;
  }
  return last;
}

/** Bestzug, verlängert entlang der Hauptvariante, solange der eigene Bestzug eindeutig ist (≥ 100 cp), höchstens 3 eigene Züge. */
export async function mistakeCard(input: { history: string[]; fen: string; side: Side; played: Played[] }, analyse: MultiAnalyse, names: Map<string, string>): Promise<Card> {
  const game = new Chess(input.fen);
  const solution: string[] = [];
  let own = 0;
  while (own < MAX_OWN) {
    const lines = await analyse(game.fen());
    if (!lines.length) break;
    const [best, second] = lines;
    if (own > 0 && second && toCp(best) - toCp(second) < UNIQUE_CP) break;
    applyUci(game, best.moves[0]);
    solution.push(best.moves[0]);
    own++;
    if (own >= MAX_OWN || game.isGameOver()) break;
    const reply = best.moves[1] ?? (await analyse(game.fen()))[0]?.moves[0];
    if (!reply) break;
    applyUci(game, reply);
    solution.push(reply);
  }
  if (solution.length % 2 === 0) solution.pop();
  const variation = variationOf(input.history, names);
  const occurrences: MistakeOccurrence[] = input.played.map(p => ({ gameUrl: p.gameUrl, played: p.uci, san: p.san }));
  return {
    id: await mistakeId(epdOf(input.fen)), type: "my_mistake", entry: "",
    openingName: variation.split(":")[0] || "Eigene Partie", variation: variation || "Eigene Partie",
    fen: input.fen, side: input.side, history: input.history, setupMove: null, solution, playable: [],
    baseId: null, works: true, source: "chesscom", gameUrl: input.played[0]?.gameUrl ?? null, mistake: { occurrences },
  };
}

/** Gleiche Stellung erneut gefunden: Vorkommen je Partie einmal, Lernstand bleibt (gleiche ID). */
export function mergeMistake(existing: Card, incoming: Card): Card {
  const seen = new Set<string>();
  const occurrences = [...(existing.mistake?.occurrences ?? []), ...(incoming.mistake?.occurrences ?? [])]
    .filter(o => (seen.has(o.gameUrl) ? false : (seen.add(o.gameUrl), true)));
  return { ...existing, ...incoming, mistake: { occurrences } };
}


interface Spec { move: string; also: string[] }
/** Stellungen aus den Paketen: der verlangte Zug und die Züge, die dort „auch gut“ sind. Motive sind Puzzle aus fremden Partien und zählen nicht. */
function packMoves(cards: Card[]): Map<string, Spec> {
  const out = new Map<string, Spec>();
  for (const c of cards) {
    if (c.type === "my_mistake" || c.type === "motif") continue;
    const game = new Chess(c.fen);
    if (c.setupMove) applyUci(game, c.setupMove);
    c.solution.forEach((m, i) => {
      if (i % 2 === 0) {
        const epd = epdOf(game.fen()), also = c.playable[i / 2] ?? [];
        if (!out.has(epd)) out.set(epd, { move: m, also });
      }
      applyUci(game, m);
    });
  }
  return out;
}

/**
 * Eine Stellung, eine Lösung – auch bei eigenen Fehlern: Verlangt ein Paket in derselben Stellung einen anderen Zug
 * als die Engine, gilt der Zug aus dem Paket, und die Karte endet dort. „Auch gut“ ist, was im Paket auch gut ist. Hat man so einen Zug
 * gespielt, war es kein Fehler: Die Karte fällt weg. Nur berechnet, nie gespeichert.
 */
export function agreeWithPacks(cards: Card[]): Card[] {
  if (!cards.some(c => c.type === "my_mistake")) return cards;
  const moves = packMoves(cards);
  return cards.flatMap(c => {
    if (c.type !== "my_mistake") return [c];
    const game = new Chess(c.fen);
    if (c.setupMove) applyUci(game, c.setupMove);
    let solution = c.solution, known = false;
    const playable: string[][] = [];
    for (let i = 0; i < c.solution.length; i++) {
      if (i % 2 === 0) {
        const pack = moves.get(epdOf(game.fen()));
        playable.push(pack?.also ?? c.playable[i / 2] ?? []);
        known ||= !!pack;
        if (pack && pack.move !== c.solution[i]) { solution = [...c.solution.slice(0, i), pack.move]; break; }
      }
      applyUci(game, c.solution[i]);
    }
    if (!known) return [c];
    const fine = [solution[0], ...playable[0]];
    const occurrences = (c.mistake?.occurrences ?? []).filter(o => !fine.includes(o.played));
    return occurrences.length ? [{ ...c, solution, playable, mistake: { occurrences } }] : [];
  });
}

interface Spot { fen: string; history: string[]; side: Side; plays: Played[] }
const stmWin = (lines: EngineLine[], game: Chess) => (lines.length ? winChance(lines[0].cp, lines[0].mate) : game.isCheckmate() ? 0 : 0.5);

export function summaryText(found: number, games: number): string {
  if (!found) return `Keine wiederholten Fehler in ${games} Partien gefunden – stark!`;
  return `${found} ${found === 1 ? "wiederholte Fehlerstelle" : "wiederholte Fehlerstellen"} in ${games} Partien gefunden`;
}

/** Stellungen vor eigenen Zügen sammeln (je Partie einmal), nur aus ≥ 2 Partien. */
function collectSpots(games: GameSummary[]): Spot[] {
  const spots = new Map<string, Spot>();
  for (const g of games) {
    const game = new Chess();
    try { game.loadPgn(g.pgn); } catch { continue; }
    const replay = new Chess();
    const seen = new Set<string>();
    const history: string[] = [];
    for (const m of game.history({ verbose: true })) {
      const mine = (m.color === "w") === (g.myColor === "white");
      if (mine) {
        const epd = epdOf(replay.fen());
        if (!seen.has(epd)) {
          seen.add(epd);
          const spot = spots.get(epd) ?? { fen: replay.fen(), history: [...history], side: g.myColor, plays: [] };
          spot.plays.push({ uci: m.from + m.to + (m.promotion ?? ""), san: toGermanSan(m.san), gameUrl: g.url });
          spots.set(epd, spot);
        }
      }
      replay.move(m.san);
      history.push(m.from + m.to + (m.promotion ?? ""));
    }
  }
  return [...spots.values()].filter(s => new Set(s.plays.map(p => p.gameUrl)).size >= 2).sort((a, b) => b.plays.length - a.plays.length);
}

/** Wiederholte Fehler finden und jede Karte sofort melden (Design §9.3). Abbrechbar. */
export async function findRepeatedMistakes(games: GameSummary[], analyse: MultiAnalyse, data: { book: Set<string>; names: Map<string, string> },
  opts: { onCard(c: Card): Promise<void>; onProgress?(done: number, total: number): void; signal?: AbortSignal }): Promise<{ found: number; games: number }> {
  const spots = collectSpots(games).filter(s => s.plays.some(p => {
    const g = new Chess(s.fen);
    applyUci(g, p.uci);
    return !data.book.has(epdOf(g.fen()));
  }));
  let found = 0;
  for (let i = 0; i < spots.length; i++) {
    if (opts.signal?.aborted) break;
    const s = spots[i];
    opts.onProgress?.(i, spots.length);
    const lines = await analyse(s.fen);
    if (!lines.length) continue;
    const winBest = winChance(lines[0].cp, lines[0].mate);
    const losses = new Map<string, number>();
    for (const uci of new Set(s.plays.map(p => p.uci))) {
      if (uci === lines[0].moves[0]) { losses.set(uci, 0); continue; }
      if (lines[1]?.moves[0] === uci) { losses.set(uci, winBest - winChance(lines[1].cp, lines[1].mate)); continue; }
      const g = new Chess(s.fen);
      applyUci(g, uci);
      const after = g.isGameOver() ? [] : await analyse(g.fen());
      losses.set(uci, winBest - (1 - stmWin(after, g)));
    }
    const bad = s.plays.filter(p => (losses.get(p.uci) ?? 0) > MISTAKE_LOSS);
    if (!bad.length || opts.signal?.aborted) continue;
    await opts.onCard(await mistakeCard({ history: s.history, fen: s.fen, side: s.side, played: bad }, analyse, data.names));
    found++;
  }
  opts.onProgress?.(spots.length, spots.length);
  return { found, games: games.length };
}

/** „Du hast hier 2× Sd4 gespielt (3 Partien).“ – leer für andere Karten. */
export function mistakeSummary(c: Card): string {
  if (c.type !== "my_mistake" || !c.mistake?.occurrences.length) return "";
  const occ = c.mistake.occurrences;
  const bySan = new Map<string, number>();
  for (const o of occ) bySan.set(o.san, (bySan.get(o.san) ?? 0) + 1);
  const moves = [...bySan.entries()].map(([san, n]) => `${n}× ${san}`).join(", ");
  const games = new Set(occ.map(o => o.gameUrl)).size;
  return `Du hast hier ${moves} gespielt (${games} ${games === 1 ? "Partie" : "Partien"}).`;
}

export interface MistakeRow { card: Card; times: number; games: number; stage: Stage; lastGameUrl?: string }

/** Erstellt sortierte Übersichtszeilen für eigene Fehler. */
export function mistakeRows(cards: Card[], states: Map<string, CardState>): MistakeRow[] {
  return cards.filter(card => card.type === 'my_mistake').map(card => {
    const occurrences = card.mistake?.occurrences ?? [];
    return {
      card,
      times: occurrences.length,
      games: new Set(occurrences.map(occurrence => occurrence.gameUrl)).size,
      stage: stageOf(states.get(card.id)),
      lastGameUrl: occurrences.at(-1)?.gameUrl ?? card.gameUrl ?? undefined,
    };
  }).sort((a, b) => Number(a.stage === 'mastered') - Number(b.stage === 'mastered')
    || b.times - a.times || b.games - a.games || a.card.id.localeCompare(b.card.id));
}

/** Zählt Fehlerzeilen insgesamt und nach offenem beziehungsweise gemeistertem Stand. */
export function mistakeStats(rows: MistakeRow[]): { total: number; open: number; mastered: number } {
  const mastered = rows.filter(row => row.stage === 'mastered').length;
  return { total: rows.length, open: rows.length - mastered, mastered };
}
