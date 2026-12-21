import { useEffect } from "preact/hooks";

/** Dauer des Falle-Moments in ms (danach räumt der Aufrufer ihn ab). */
export const FALLE_MS = 900;

/**
 * Brett dunkelt ab, ein Lichtkreis liegt auf dem Fangfeld. Nur transform und opacity,
 * ohne Klicksperre. Der Zeitgeber endet mit dem Unmount (Kartenwechsel).
 */
export function FalleMoment({ col, row, onDone }: { col: number; row: number; onDone?: () => void }) {
  useEffect(() => {
    const id = setTimeout(() => onDone?.(), FALLE_MS);
    return () => clearTimeout(id);
  }, []);
  return (
    <>
      <span class="falle-moment__dunkel" aria-hidden="true" />
      <span
        class="falle-moment"
        aria-hidden="true"
        style={{ left: `${(col + 0.5) * 12.5}%`, top: `${(row + 0.5) * 12.5}%` }}
      />
    </>
  );
}
