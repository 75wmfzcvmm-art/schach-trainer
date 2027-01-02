import { useEffect, useRef, useState } from "preact/hooks";
import { formatMoves } from "../../../core/notation";
import type { TopLines, WatchLines } from "../../../core/topLines";
import type { LineChange } from "../../components/EngineLines";
import type { FreePlay } from "./helpers";

/** Beste Linien zur gezeigten Stellung (`fen` null: aus). `of` liefert den letzten bekannten Stand einer Stellung, für „vorher → jetzt“. */
export function useTopLines(watch: WatchLines | undefined, fen: string | null): { top: TopLines | null; of: (fen: string) => TopLines | undefined } {
  const [top, setTop] = useState<TopLines | null>(null);
  const known = useRef(new Map<string, TopLines>());
  useEffect(() => {
    if (!watch || !fen) { setTop(null); return; }
    return watch(fen, t => { known.current.set(t.fen, t); setTop(t); });
  }, [watch, fen]);
  return { top, of: f => known.current.get(f) };
}

/** Letzter freier Zug mit Bewertung davor und danach. `barBefore`: Wert des Bewertungsbalkens, falls dort noch keine Linien liefen. */
export function changeOf(free: FreePlay | null, top: TopLines | null, of: (fen: string) => TopLines | undefined, barBefore?: string): LineChange | null {
  const step = free?.steps.at(-1);
  if (!free || !step) return null;
  return {
    move: formatMoves([step.uci], step.fen),
    before: of(step.fen)?.lines[0]?.text ?? barBefore,
    after: top?.fen === free.fen ? top.lines[0]?.text ?? (top.end === "Matt" ? "#" : top.end ? "0,0" : undefined) : undefined,
  };
}
