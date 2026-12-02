import { Chess, type Square } from "chess.js";
import type { Card, Side } from "./types";

export type PlayResult =
  | { status: "correct"; reply: string }
  | { status: "done" }
  | { status: "wrong"; rest: string[] }
  | { status: "playable"; rest: string[] }
  | { status: "illegal" };

/** Spielt eine Karte durch: eigener Zug → Prüfung → Gegenzug. */
export class CardSession {
  private board!: Chess;
  private idx = 0;
  private started = 0;

  constructor(readonly card: Card) {}

  start(): { fen: string; orientation: Side; autoMoves: string[] } {
    this.board = new Chess(this.card.fen);
    const autoMoves = this.card.setupMove ? [this.card.setupMove] : [];
    for (const m of autoMoves) this.apply(m);
    this.idx = 0;
    this.started = Date.now();
    return { fen: this.card.fen, orientation: this.card.side, autoMoves };
  }

  fen(): string {
    return this.board.fen();
  }

  elapsedMs(): number {
    return Date.now() - this.started;
  }

  /** Gibt die kanonische UCI-Schreibweise eines legalen Zugs zurück, sonst null. */
  normalise(uci: string): string | null {
    let from = uci.slice(0, 2), to = uci.slice(2, 4);
    const promo = uci.slice(4, 5).toLowerCase() || undefined;
    const piece = this.board.get(from as Square);
    if (piece?.type === "k") {
      const target = this.board.get(to as Square);
      if (target?.type === "r" && target.color === piece.color && from[1] === to[1]) {
        to = (to[0] > from[0] ? "g" : "c") + to[1];          // König auf eigenen Turm = Rochade
      }
    }
    const legal = this.board.moves({ verbose: true }).find(
      m => m.from === from && m.to === to && (m.promotion ?? undefined) === (promo ?? (m.promotion ? "q" : undefined)),
    );
    if (!legal) return null;
    return legal.from + legal.to + (legal.promotion ?? "");
  }

  play(input: string): PlayResult {
    const uci = this.normalise(input);
    if (!uci) return { status: "illegal" };
    const sol = this.card.solution;
    const expected = sol[this.idx];
    if (uci !== expected) {
      const probe = new Chess(this.board.fen());
      probe.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      if (probe.isCheckmate() && this.idx === sol.length - 1) {
        this.apply(uci);
        return { status: "done" };
      }
      if (this.idx === 0 && this.card.playable.includes(uci)) return { status: "playable", rest: sol.slice() };
      return { status: "wrong", rest: sol.slice(this.idx) };
    }
    this.apply(uci);
    this.idx++;
    if (this.idx >= sol.length) return { status: "done" };
    const reply = sol[this.idx];
    this.apply(reply);
    this.idx++;
    if (this.idx >= sol.length) return { status: "done" };
    return { status: "correct", reply };
  }

  private apply(uci: string): void {
    this.board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  }
}
