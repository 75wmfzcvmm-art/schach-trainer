/** Kurzer Einblender „Tagesziel geschafft!“ mit Konfetti-Stoß – blockiert nichts, verschwindet nach ≤ 1,6 s. */
import { Trophy } from "lucide-preact";
import { useEffect } from "preact/hooks";
import { CELEBRATION_MS } from "../../core/celebration";
import { Confetti } from "./Confetti";

/** Kurzer Stoß statt des vollen Regens vom Sitzungsende (~1,1 s bei 60 Hz). */
const BURST_FRAMES = 70;
const BURST_COUNT = 48;

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface DailyCelebrationProps {
  onDone(): void;
}

export function DailyCelebration({ onDone }: DailyCelebrationProps) {
  const calm = prefersReducedMotion();
  useEffect(() => {
    const id = setTimeout(onDone, CELEBRATION_MS);
    return () => clearTimeout(id);
  }, []);
  return (
    <>
      {!calm && <Confetti frames={BURST_FRAMES} count={BURST_COUNT} />}
      <div class={`celebrate${calm ? " celebrate--calm" : ""}`} role="status" aria-live="polite">
        <span class="celebrate__icon" aria-hidden="true"><Trophy /></span>
        <span class="celebrate__text">Tagesziel geschafft!</span>
      </div>
    </>
  );
}
