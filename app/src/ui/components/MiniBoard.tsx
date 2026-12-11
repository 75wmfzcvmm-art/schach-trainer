import { Chess } from "chess.js";
import type { Side } from "../../core/types";
import { focusCorners } from "../../core/squares";
import { BoardCoords } from "./BoardCoords";

type Sq = { color: Side; role: string } | null;
const ROLE: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

/** 64 Felder, Index = Reihe von oben (8→1) · 8 + Linie (a→h). */
export function boardFromMoves(moves: string[], fen?: string): Sq[] {
  const game = new Chess(fen);
  for (const m of moves) game.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
  return game.board().flat().map(p => (p ? { color: p.color === "w" ? "white" : "black", role: ROLE[p.type] } : null));
}

const squareName = (i: number) => `${"abcdefgh"[i % 8]}${8 - Math.floor(i / 8)}`;

export function MiniBoard({ moves, fen, orientation, label, size, focus = [] }: {
  moves: string[]; fen?: string; orientation: Side; label: string; size?: number;
  /** Felder, über die gerade gesprochen wird (Ring). */
  focus?: string[];
}) {
  const squares = boardFromMoves(moves, fen);
  const corners = focusCorners(focus, orientation);
  const order = orientation === "white" ? squares.map((_, i) => i) : squares.map((_, i) => 63 - i);
  return (
    <div class="cg-wrap mini-board" role="img" aria-label={label} style={size ? { width: `${size}px`, height: `${size}px`, flex: "none" } : undefined}>
      {order.map(i => {
        const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
        const p = squares[i];
        const name = squareName(i);
        return <div key={i} data-square={name} class={`mini-sq${dark ? " mini-sq--dark" : ""}${corners.has(name) ? ` mini-sq--focus ${corners.get(name)!.map(c => `r-${c}`).join(" ")}` : ""}`}>{p && <piece class={`${p.color} ${p.role}`} />}</div>;
      })}
      <BoardCoords orientation={orientation} />
    </div>
  );
}

declare module "preact" {
  namespace JSX {
    interface IntrinsicElements { piece: { class?: string } }
  }
}
