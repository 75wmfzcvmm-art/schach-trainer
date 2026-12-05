import { useState } from "preact/hooks";
import type { MoveReview } from "../../core/review";
import { BADGES, type BadgeKind } from "./Badge";

const MARK: Partial<Record<string, BadgeKind>> = { blunder: "blunder", mistake: "mistake", miss: "miss", brilliant: "brilliant", great: "great" };

/** Bewertungsverlauf: Fläche = Gewinnchance von Weiß, antippbar. */
export function EvalGraph({ moves, startWhiteWin, current, onSelect }: { moves: Pick<MoveReview, "whiteWin" | "verdict" | "san" | "ply">[]; startWhiteWin: number; current: number; onSelect: (ply: number) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const pts = [startWhiteWin, ...moves.map(m => m.whiteWin)];
  const n = Math.max(1, pts.length - 1);
  const x = (i: number) => (i / n) * 100;
  const y = (w: number) => (1 - w) * 60;
  const curve = pts.map((w, i) => `${x(i).toFixed(2)},${y(w).toFixed(2)}`).join(" L");
  const indexAt = (e: MouseEvent) => {
    const r = (e.currentTarget as SVGElement).getBoundingClientRect();
    return Math.max(0, Math.min(n, Math.round(((e.clientX - r.left) / r.width) * n)));
  };
  const shown = hover ?? current;
  return (
    <div class="eval-graph">
      <svg viewBox="0 0 100 60" preserveAspectRatio="none" role="img" aria-label="Bewertungsverlauf der Partie"
        onClick={e => onSelect(indexAt(e as unknown as MouseEvent))}
        onPointerMove={e => setHover(indexAt(e as unknown as MouseEvent))} onPointerLeave={() => setHover(null)}>
        <rect width="100" height="60" class="eval-graph__black" />
        <path d={`M0,60 L${curve} L100,60 Z`} class="eval-graph__white" />
        <path d={`M${curve}`} class="eval-graph__line" vector-effect="non-scaling-stroke" />
        <line x1="0" x2="100" y1="30" y2="30" class="eval-graph__mid" vector-effect="non-scaling-stroke" />
        <line x1={x(shown)} x2={x(shown)} y1="0" y2="60" class="eval-graph__cursor" vector-effect="non-scaling-stroke" />
      </svg>
      {moves.map((m, i) => MARK[m.verdict] && (
        <span class="eval-graph__dot" style={{ left: `${x(i + 1)}%`, top: `${(y(m.whiteWin) / 60) * 100}%`, background: BADGES[MARK[m.verdict]!].color }} />
      ))}
      {hover !== null && hover > 0 && (
        <span class="eval-graph__tip" style={{ left: `${Math.min(80, Math.max(8, x(hover)))}%` }}>
          {Math.ceil(hover / 2)}{hover % 2 ? "." : "…"} {moves[hover - 1].san}
        </span>
      )}
    </div>
  );
}
