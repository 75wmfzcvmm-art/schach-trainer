import { useEffect, useState } from "preact/hooks";
import type { Card } from "../../../core/types";
import { altWalk, loadAlts, type Alts } from "../../alts";
import type { WalkStep } from "../../explainWalk";

const cache = new Map<string, Promise<Alts>>();
const altsOf = (slug: string) => {
  if (!cache.has(slug)) cache.set(slug, loadAlts(slug).then(a => { if (!a.size) cache.delete(slug); return a; }));
  return cache.get(slug)!;
};
/** Nur für Tests: geladene Dateien vergessen. */
export const forgetAlts = () => cache.clear();

/** Zweit- und drittbester Zug der Karte als Schritte am Brett (leer, wenn es keine ähnlich guten gibt). */
export function useAlts(card: Card | null | undefined): WalkStep[] {
  const [steps, setSteps] = useState<WalkStep[]>([]);
  useEffect(() => {
    setSteps([]);
    if (!card?.entry || !card.playable?.some(p => p.length)) return;
    let live = true;
    void altsOf(card.entry).then(a => { if (live) setSteps(altWalk(card, a.get(card.id) ?? [])); });
    return () => { live = false; };
  }, [card?.id]);
  return steps;
}
