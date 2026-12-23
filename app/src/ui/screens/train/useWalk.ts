import { useEffect, useRef, useState } from "preact/hooks";
import type { Mood } from "../../components/Coach";
import type { Arrow, WalkStep } from "../../explainWalk";
import { reducedMotion } from "./helpers";
import { hush, speak, voiceTurn } from "../../../core/voice";

/** Erklärung am Brett und die Markierungen der kurzen Erklärung nach dem Lösen. */
export function useWalk(stepMs: number | undefined, setCoach: (value: { mood: Mood; text: string }) => void) {
  /** Erklärung am Brett: Schritt i, davon schon `shown` Pfeile sichtbar. */
  const [walk, setWalk] = useState<{ steps: WalkStep[]; i: number; shown: number } | null>(null);
  /** Markierungen der kurzen Erklärung nach dem Lösen (Pfeile und genannte Felder). */
  const [explainMarks, setExplainMarks] = useState<{ arrows: Arrow[]; focus: string[] } | null>(null);
  const walkOpen = useRef(false);
  const walkTurn = useRef<number | undefined>(undefined);

  /** Schritt i der Erklärung am Brett zeigen: Gambi liest den Teil vor, die Pfeile kommen nacheinander. */
  function endWalk() {
    hush(walkTurn.current);
    walkOpen.current = false;
    setWalk(null);
    setExplainMarks(null);
  }
  function goWalk(i: number, steps = walk?.steps ?? []) {
    const st = steps[i];
    if (!st) { endWalk(); return; }
    walkOpen.current = true;
    setExplainMarks(null);
    setWalk({ steps, i, shown: reducedMotion() ? st.arrows.length : Math.min(1, st.arrows.length) });
    void speak(st.text);
    walkTurn.current = voiceTurn();
    setCoach({ mood: "neutral", text: `${st.title}: ${st.text}` });
  }
  function resetWalk() {
    setWalk(null);
    walkOpen.current = false;
    setExplainMarks(null);
  }

  useEffect(() => {
    if (!walk || walk.shown >= walk.steps[walk.i].arrows.length) return;
    const t = setTimeout(() => setWalk(w => w && { ...w, shown: w.shown + 1 }), stepMs ?? 900);
    return () => clearTimeout(t);
  }, [walk]);

  return { walk, explainMarks, setExplainMarks, walkOpen, endWalk, goWalk, resetWalk };
}
