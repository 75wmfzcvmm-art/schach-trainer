/** Logik einer Karte: Vorspiel, Zug prüfen, automatische Gegnerzüge (Design §9.2). */
import { Chess, type Square } from "chess.js";
import { applyUci } from "./ids";
import type { Result } from "./state";
import type { Card, Side } from "./types";

export interface PlayResult { kind: Result | "illegal"; reply?: string; done: boolean; fen: string; /** tatsächlich ausgeführter Zug */ applied?: string }

const ROOK_CASTLE: Record<string, string> = { e1h1: "e1g1", e1a1: "e1c1", e8h8: "e8g8", e8a8: "e8c8" };

/** Alle Züge einer Karte ab ihrer Startstellung (Vorspiel, Aufbauzug, Lösung) – zum Durchblättern nach dem Lösen. */
export function cardLine(card: Card): { startFen: string; moves: string[] } {
  const fromStart = card.type === "line" || card.history.length > 0;
  return {
    startFen: fromStart ? new Chess().fen() : card.fen,
    moves: [...(fromStart ? card.history : []), ...(card.setupMove ? [card.setupMove] : []), ...card.solution],
  };
}

export class CardSession {
  private game = new Chess();
  private step = 0;
  private moves: string[] = [];
  private outcome: Result = "correct";
  private misses = 0;
  private stepMiss = 0;
  private wasRevealed = false;
  readonly isPractice: boolean;

  constructor(readonly card: Card, practice = false) { this.isPractice = practice; }

  start(): { replay: string[]; startFen: string; taskFen: string; orientation: Side } {
    const fromStart = this.card.type === "line" || this.card.history.length > 0;
    const startFen = fromStart ? new Chess().fen() : this.card.fen;
    const replay = [...(fromStart ? this.card.history : []), ...(this.card.setupMove ? [this.card.setupMove] : [])];
    this.game = new Chess(startFen);
    for (const m of replay) applyUci(this.game, m);
    this.step = 0;
    this.moves = [];
    this.outcome = "correct";
    this.misses = 0;
    this.stepMiss = 0;
    this.wasRevealed = false;
    return { replay, startFen, taskFen: this.game.fen(), orientation: this.card.side };
  }

  /** Rochade über das Turmfeld und Umwandlung ohne Buchstabe auf die Lösungsschreibweise bringen. */
  private normalize(uci: string): string {
    const piece = this.game.get(uci.slice(0, 2) as Square);
    if (piece?.type === "k" && ROOK_CASTLE[uci]) return ROOK_CASTLE[uci];
    if (piece?.type === "p" && uci.length === 4 && (uci[3] === "8" || uci[3] === "1")) {
      const expected = this.expected();
      return expected?.startsWith(uci) ? expected : `${uci}q`;
    }
    return uci;
  }

  expected(): string | undefined { return this.card.solution[this.step]; }

  play(raw: string): PlayResult {
    const uci = this.normalize(raw);
    const expected = this.expected();
    if (!expected) return { kind: this.outcome, done: true, fen: this.game.fen() };
    if (!this.isLegal(uci)) return { kind: "illegal", done: false, fen: this.game.fen() };
    let kind: Result;
    let applied = expected;
    const last = this.step === this.card.solution.length - 1;
    if (uci === expected) kind = "correct";
    else if (last && this.givesMate(uci)) { kind = "correct"; applied = uci; }
    else if (this.alternatives().includes(uci)) kind = "playable";
    else {
      this.outcome = "wrong";
      this.misses++;
      this.stepMiss++;
      return { kind: "wrong", done: false, fen: this.game.fen() };
    }
    if (kind === "playable" && this.outcome === "correct") this.outcome = "playable";
    return { kind, ...this.advance(applied) };
  }

  /** Eigenen Zug und Gegenantwort ausführen; der nächste eigene Zug beginnt ohne Fehlversuche. */
  private advance(applied: string): Omit<PlayResult, "kind"> {
    applyUci(this.game, applied);
    this.step++;
    const reply = this.card.solution[this.step];
    if (reply) {
      applyUci(this.game, reply);
      this.step++;
    }
    this.moves = [...this.moves, applied, ...(reply ? [reply] : [])];
    this.stepMiss = 0;
    return { reply, done: this.step >= this.card.solution.length, fen: this.game.fen(), applied };
  }

  /** Nach zu vielen Fehlversuchen: richtigen Zug zeigen (wird ausgeführt), Karte gilt als nicht gelöst. */
  reveal(): PlayResult {
    const expected = this.expected();
    if (!expected) return { kind: this.outcome, done: true, fen: this.game.fen() };
    this.outcome = "wrong";
    this.wasRevealed = true;
    return { kind: "wrong", ...this.advance(expected) };
  }

  private givesMate(uci: string): boolean {
    const g = new Chess(this.game.fen());
    applyUci(g, uci);
    return g.isCheckmate();
  }

  /** Alternativen nur für den aktuellen eigenen Zug; alte, flache Listen (Format v2) zählen nicht. */
  private alternatives(): string[] {
    const step = this.card.playable?.[Math.floor(this.step / 2)];
    return Array.isArray(step) ? step : [];
  }

  private isLegal(uci: string): boolean {
    return this.game.moves({ verbose: true }).some(m => m.from + m.to + (m.promotion ?? "") === uci);
  }

  solution(): string[] { return this.card.solution; }
  /** In dieser Aufgabe schon gespielte Züge (eigene und Gegenantworten), für die Zugliste. */
  played(): string[] { return this.moves; }
  result(): Result { return this.outcome; }
  /** Fehlversuche in dieser Karte (die Stellung bleibt dabei stehen). */
  get mistakes(): number { return this.misses; }
  /** Fehlversuche beim aktuellen eigenen Zug. */
  get stepMistakes(): number { return this.stepMiss; }
  /** Wurde mindestens ein Zug gezeigt? */
  get revealed(): boolean { return this.wasRevealed; }
  practice(): CardSession { return new CardSession(this.card, true); }
  fen(): string { return this.game.fen(); }
  turn(): Side { return this.game.turn() === "w" ? "white" : "black"; }
  inCheck(): boolean { return this.game.inCheck(); }

  dests(): Map<string, string[]> {
    const out = new Map<string, string[]>();
    for (const m of this.game.moves({ verbose: true })) out.set(m.from, [...(out.get(m.from) ?? []), m.to]);
    return out;
  }

  ownProgress(): { done: number; total: number } {
    return { done: Math.ceil(this.step / 2), total: Math.ceil(this.card.solution.length / 2) };
  }
}
