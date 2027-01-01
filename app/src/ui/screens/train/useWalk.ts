import { useEffect, useRef, useState } from "preact/hooks";
import type { Mood } from "../../components/Coach";
import { Chess } from "chess.js";
import { playSound } from "../../../core/audio";
import { REPLAY_MS } from "../../../core/config";
import { fenOf, lastTick, stepView, wayText, wayTo, type Arrow, type Line, type WalkStep, type WayFrame } from "../../explainWalk";
import { reducedMotion, wayTimes } from "./helpers";
import { hush, speak, voiceTurn } from "../../../core/voice";

/** Titel vor Gambis Text; „Und sonst?“ braucht kein zweites Satzzeichen. */
const heading = (title: string, mark: string) => (/[?!]$/.test(title) ? title : `${title}${mark}`);

/** Schritt i der Erklärung, `shown` = wie weit er gezeigt ist (`stepView`). `way`: Das Brett zieht noch dorthin (`at` = gezeigtes Bild, -1 = noch am Anfang). */
export interface Walk { steps: WalkStep[]; i: number; shown: number; way?: { start: string; last?: string; frames: WayFrame[]; times: number[]; at: number } }

/** Erklärung am Brett und die Markierungen der kurzen Erklärung nach dem Lösen. */
export function useWalk(stepMs: number | undefined, replayMs: number | undefined, setCoach: (value: { mood: Mood; text: string }) => void) {
  const [walk, setWalk] = useState<Walk | null>(null);
  /** Markierungen der kurzen Erklärung nach dem Lösen (Pfeile und genannte Felder). */
  const [explainMarks, setExplainMarks] = useState<{ arrows: Arrow[]; focus: string[] } | null>(null);
  const walkOpen = useRef(false);
  const walkTurn = useRef<number | undefined>(undefined);

  function endWalk() {
    hush(walkTurn.current);
    walkOpen.current = false;
    setWalk(null);
    setExplainMarks(null);
  }
  /**
   * Schritt i der Erklärung am Brett zeigen. Bei Plänen und guten Alternativen zieht das Brett zuerst von der gezeigten Stellung (`from`)
   * dorthin; erklärt wird, wenn die Stellung steht.
   */
  function goWalk(i: number, steps = walk?.steps ?? [], from?: Line) {
    const st = steps[i];
    if (!st) { endWalk(); return; }
    walkOpen.current = true;
    setExplainMarks(null);
    const frames = from && st.line ? wayTo(from, { start: new Chess().fen(), moves: st.line }) : [];
    // Nur ein Zug Abstand: kein eigener Weg, die Figur gleitet einfach.
    if (frames.length < 2) { arrive(steps, i); return; }
    const text = wayText(frames);
    void speak(text);
    walkTurn.current = voiceTurn();
    setCoach({ mood: "neutral", text: `${heading(st.title, ".")} ${text}` });
    setWalk({ steps, i, shown: 0, way: { start: fenOf(from!), last: from!.moves.at(-1), frames, times: wayTimes(frames, replayMs ?? REPLAY_MS), at: -1 } });
  }
  /** Die Stellung steht: Gambi liest den Teil vor, die Pfeile kommen nacheinander. */
  function arrive(steps: WalkStep[], i: number) {
    const st = steps[i];
    setWalk({ steps, i, shown: reducedMotion() ? lastTick(st) : Math.min(1, st.arrows.length) });
    void speak(st.text);
    walkTurn.current = voiceTurn();
    setCoach({ mood: "neutral", text: `${heading(st.title, ":")} ${st.text}` });
  }
  function resetWalk() {
    setWalk(null);
    walkOpen.current = false;
    setExplainMarks(null);
  }

  useEffect(() => {
    if (!walk?.way) return;
    const { frames, times, at } = walk.way;
    // Das letzte Bild steht noch einen Moment, bevor Gambi erklärt.
    const t = setTimeout(() => {
      const f = frames[at + 1];
      if (!f) { arrive(walk.steps, walk.i); return; }
      if (!f.back) playSound(f.capture ? "capture" : "move");
      setWalk({ ...walk, way: { ...walk.way!, at: at + 1 } });
    }, times[at + 1] ?? Math.round((replayMs ?? REPLAY_MS) * 0.6));
    return () => clearTimeout(t);
  }, [walk]);
  /** Weg nicht abwarten: gleich die Plan-Stellung zeigen. */
  const skipWay = () => { if (walk?.way) arrive(walk.steps, walk.i); };

  useEffect(() => {
    if (!walk || walk.way || walk.shown >= lastTick(walk.steps[walk.i])) return;
    const st = walk.steps[walk.i];
    const t = setTimeout(() => {
      const next = stepView(st, walk.shown + 1);
      if (next.fen !== stepView(st, walk.shown).fen) playSound("move");
      setWalk({ ...walk, shown: walk.shown + 1 });
    }, stepMs ?? 900);
    return () => clearTimeout(t);
  }, [walk]);

  return { walk, explainMarks, setExplainMarks, walkOpen, endWalk, goWalk, skipWay, resetWalk };
}
