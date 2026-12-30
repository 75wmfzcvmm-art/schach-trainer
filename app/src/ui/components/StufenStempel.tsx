import { useEffect, useState } from "preact/hooks";
import { playSound } from "../../core/audio";
import { haptic } from "../../core/haptics";
import { MILESTONE_LABEL, type Milestone } from "../../core/stage";
import { Konfetti } from "./Effekte";

/** Dauer des Schriftzugs in ms (ohne Wartezeit davor), wie bei der Serien-Feier. */
export const STUFE_MS = 1400;

/**
 * Karte gelernt, sitzt oder gemeistert: großer Schriftzug mit Strahlenkranz und Konfetti über dem Brett,
 * wie „×5 Serie!“, nur in der Farbe der Stufe. Ohne Klicksperre und ohne eigene Höhe.
 */
export function StufenStempel({ art, delay = 0, still = false, onDone }: { art: Milestone; delay?: number; /** Standbild ohne Ton (Bauteilseite). */ still?: boolean; onDone?: () => void }) {
  const [da, setDa] = useState(still);
  useEffect(() => {
    if (still) return;
    // Schriftzug, Ton und Vibration kommen im selben Moment.
    const start = setTimeout(() => { setDa(true); playSound(art === "mastered" ? "done" : "capture"); haptic(art === "mastered" ? "success" : "move"); }, delay);
    const ende = setTimeout(() => onDone?.(), delay + STUFE_MS);
    return () => { clearTimeout(start); clearTimeout(ende); };
  }, []);
  return (
    <div class={`stufe stufe--${art}${still ? " stufe--still" : ""}`}>
      <span class="sr-only" role="status">Karte: {MILESTONE_LABEL[art]}</span>
      {da && (
        <div class="stufe__mitte" aria-hidden="true">
          <span class="serie-feier__kranz" />
          <span class="serie-feier__text">{MILESTONE_LABEL[art]}!</span>
        </div>
      )}
      {da && !still && <div class="stufe__konfetti"><Konfetti count={art === "mastered" ? 40 : 24} originX={0} originY={0} /></div>}
    </div>
  );
}
