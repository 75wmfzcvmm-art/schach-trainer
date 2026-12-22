import { useEffect, useState } from "preact/hooks";
import type { Card } from "../../../core/types";
import { planWalk, type WalkStep } from "../../explainWalk";
import { loadVariants, plansFor, type Variants } from "../../variants";

const cache = new Map<string, Promise<Variants | null>>();
const variantsOf = (slug: string) => {
  if (!cache.has(slug)) cache.set(slug, loadVariants(slug));
  return cache.get(slug)!;
};
/** Nur für Tests: geladene Steckbriefe vergessen. */
export const forgetMittelspiel = () => cache.clear();

/** Mittelspiel-Pläne zur Variante der Karte als Schritte am Brett (leer, solange nichts geladen ist). */
export function useMittelspiel(card: Card | null | undefined): WalkStep[] {
  const [steps, setSteps] = useState<WalkStep[]>([]);
  useEffect(() => {
    setSteps([]);
    if (!card) return;
    let live = true;
    const moves = [...card.history, ...(card.setupMove ? [card.setupMove] : []), ...card.solution];
    variantsOf(card.entry).then(v => { if (live && v) setSteps(planWalk(plansFor(v, moves))); }, () => {});
    return () => { live = false; };
  }, [card?.id]);
  return steps;
}
