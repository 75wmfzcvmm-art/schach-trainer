import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-preact";
import { useEffect, useState } from "preact/hooks";
import type { Side } from "../../core/types";
import { playClip } from "../../core/voice";
import guide from "../../data/guide.json";
import { Button } from "./Button";
import { MiniBoard } from "./MiniBoard";

export interface GuideMove { uci: string; san: string; goal: string; say: string }
export const GUIDE = guide as Record<string, { intro: string; moves: GuideMove[] }>;

const STEP_MS = 4200;

/** „So funktioniert sie“: Grundzüge einer Eröffnung Zug für Zug, mit dem Ziel jedes Zugs; Gambi liest vor. */
export function OpeningGuide({ slug, color }: { slug: string; color: Side }) {
  const g = GUIDE[slug];
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const total = g?.moves.length ?? 0;
  const go = (i: number) => {
    const n = Math.max(0, Math.min(total, i));
    setStep(n);
    playClip(`guide-${slug}-${n}`);
  };
  useEffect(() => {
    if (!auto) return;
    if (step >= total) { setAuto(false); return; }
    const t = setTimeout(() => go(step + 1), step === 0 ? 300 : STEP_MS);
    return () => clearTimeout(t);
  }, [auto, step]);
  if (!g) return null;
  const cur = step > 0 ? g.moves[step - 1] : null;
  return (
    <section class="guide" role="region" aria-label="So funktioniert die Eröffnung">
      <span class="eyebrow">So funktioniert sie</span>
      <div class="guide__body">
        <MiniBoard moves={g.moves.slice(0, step).map(m => m.uci)} orientation={color} label={`Stellung nach ${cur?.san ?? "dem Start"}`} size={150} />
        <div class="guide__text" aria-live="polite">
          {cur ? <><strong class="guide__san">{cur.san}</strong><p>{cur.goal}</p></> : <p>{g.intro}</p>}
        </div>
      </div>
      <div class="guide__nav">
        <button class="icon-btn" aria-label="Voriger Zug" disabled={step === 0} onClick={() => { setAuto(false); go(step - 1); }}><ChevronLeft /></button>
        <span class="guide__pos num">{step}/{total}</span>
        <button class="icon-btn" aria-label="Nächster Zug" disabled={step === total} onClick={() => { setAuto(false); go(step + 1); }}><ChevronRight /></button>
        <Button size="sm" icon={auto ? <Pause /> : <Play />} onClick={() => {
          if (auto) { setAuto(false); return; }
          if (step >= total) go(0); else playClip(`guide-${slug}-${step}`);
          setAuto(true);
        }}>{auto ? "Pause" : "Abspielen"}</Button>
      </div>
    </section>
  );
}
