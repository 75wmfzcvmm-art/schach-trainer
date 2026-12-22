import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-preact";
import { useEffect, useRef, useState } from "preact/hooks";
import type { Side } from "../../core/types";
import { playClip } from "../../core/voice";
import guide from "../../data/guide.json";
import { Button } from "./Button";
import { squaresIn } from "../../core/squares";
import { MiniBoard } from "./MiniBoard";
import { SquareText } from "./SquareText";
import { OpeningCharacter, personaName } from "./OpeningCharacter";

export interface GuideMove { uci: string; san: string; goal: string; say: string }
export const GUIDE = guide as Record<string, { intro: string; moves: GuideMove[]; pros?: string[]; cons?: string[] }>;

/** Pause nach jeder Ansage; ohne Stimme mindestens so lange stehen lassen, dass man den Text lesen kann. */
export interface GuideTiming { gapMs: number; minMs: number }
const TIMING: GuideTiming = { gapMs: 700, minMs: 3500 };
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/** „So funktioniert sie“: Grundzüge einer Eröffnung Zug für Zug, mit dem Ziel jedes Zugs; Gambi liest vor. */
export function OpeningGuide({ slug, color, name, timing = TIMING }: { slug: string; color: Side; name?: string; timing?: GuideTiming }) {
  const g = GUIDE[slug];
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  // Ende der gerade laufenden Ansage: erst danach geht es beim Abspielen weiter.
  const spoken = useRef<Promise<void>>(Promise.resolve());
  const total = g?.moves.length ?? 0;
  const speak = (n: number) => { spoken.current = playClip(`guide-${slug}-${n}`); };
  const go = (i: number) => {
    const n = Math.max(0, Math.min(total, i));
    setStep(n);
    speak(n);
  };
  useEffect(() => {
    if (!auto) return;
    if (step >= total) { setAuto(false); return; }
    let cancelled = false;
    void Promise.all([spoken.current.then(() => sleep(timing.gapMs)), sleep(timing.minMs)]).then(() => {
      if (!cancelled) go(step + 1);
    });
    return () => { cancelled = true; };
  }, [auto, step]);
  if (!g) return null;
  const cur = step > 0 ? g.moves[step - 1] : null;
  const said = cur ? cur.goal : g.intro;
  const focus = squaresIn(said);
  return (
    <section class="guide" role="region" aria-label="So funktioniert die Eröffnung">
      <div class="guide__head">
        <OpeningCharacter slug={slug} color={color} name={name} size={58} />
        <div class="guide__who">
          <span class="section-title">So funktioniert sie</span>
          <strong>{personaName(slug)} erklärt</strong>
        </div>
      </div>
      <div class="guide__text guide__bubble" aria-live="polite">
        {cur && <strong class="guide__san">{cur.san}</strong>}<p><SquareText text={said} /></p>
      </div>
      <div class="guide__board">
        <MiniBoard moves={g.moves.slice(0, step).map(m => m.uci)} orientation={color} label={`Stellung nach ${cur?.san ?? "dem Start"}${focus.length ? `, markiert: ${focus.join(", ")}` : ""}`} size={176} focus={focus} />
      </div>
      <div class="guide__nav">
        <button class="icon-btn" aria-label="Voriger Zug" disabled={step === 0} onClick={() => { setAuto(false); go(step - 1); }}><ChevronLeft /></button>
        <span class="guide__pos num">{step}/{total}</span>
        <button class="icon-btn" aria-label="Nächster Zug" disabled={step === total} onClick={() => { setAuto(false); go(step + 1); }}><ChevronRight /></button>
        <Button size="sm" icon={auto ? <Pause /> : <Play />} onClick={() => {
          if (auto) { setAuto(false); return; }
          if (step >= total) go(0); else speak(step);
          setAuto(true);
        }}>{auto ? "Pause" : "Abspielen"}</Button>
      </div>
      {g.pros?.length && g.cons?.length ? (
        <div class="guide__traits">
          <div class="guide__trait guide__trait--pro">
            <h3>Stärken</h3>
            <ul>{g.pros.map(t => <li>{t}</li>)}</ul>
          </div>
          <div class="guide__trait guide__trait--con">
            <h3>Schwächen</h3>
            <ul>{g.cons.map(t => <li>{t}</li>)}</ul>
          </div>
        </div>
      ) : null}
    </section>
  );
}
