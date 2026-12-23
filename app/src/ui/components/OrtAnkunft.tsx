import { useEffect } from "preact/hooks";
import { playSound } from "../../core/audio";
import { calm } from "./JourneyMap";

/** Wann das Banner erscheint: nachdem die Figur angekommen und der Ort aufgedeckt ist (700 + 650 ms in JourneyMap). */
export const ANKUNFT_MS = 1350;

/** Ankunft an einem neuen Ort der Reise am Rundenende: goldenes Banner mit Funken und Ton. */
export function OrtAnkunft({ ort }: { ort: string }) {
  useEffect(() => {
    const t = setTimeout(() => playSound("done"), calm() ? 0 : ANKUNFT_MS);
    return () => clearTimeout(t);
  }, [ort]);
  return (
    <p class="ort-ankunft" role="status">
      <span class="ort-ankunft__funken" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
      <span class="ort-ankunft__klein">Neuer Ort erreicht</span>
      <span class="ort-ankunft__name">{ort}</span>
    </p>
  );
}
