import { useEffect, useRef } from "preact/hooks";
import type { MoveReview } from "../../core/review";
import { Badge, type BadgeKind } from "./Badge";

/** In der Zugliste nur auffällige Züge markieren: Theorie, Ungenauigkeiten, Fehler und Patzer. */
const SHOW: Partial<Record<string, BadgeKind>> = { book: "book", inaccuracy: "inaccuracy", mistake: "mistake", blunder: "blunder" };

export function MoveList({ moves, current, onSelect }: { moves: Pick<MoveReview, "san" | "verdict" | "ply">[]; current: number; onSelect: (ply: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector(".move--on")?.scrollIntoView?.({ block: "nearest" }); }, [current]);
  const rows: [number, typeof moves][] = [];
  for (let i = 0; i < moves.length; i += 2) rows.push([i / 2 + 1, moves.slice(i, i + 2)]);
  return (
    <div class="move-list" ref={ref}>
      {rows.map(([n, pair]) => (
        <div class="move-row">
          <span class="move-row__n faint num">{n}.</span>
          {pair.map(m => (
            <button class={`move ${m.ply === current ? "move--on" : ""}`} onClick={() => onSelect(m.ply)}>
              <span>{m.san}</span>{SHOW[m.verdict] && <Badge kind={SHOW[m.verdict]!} />}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
