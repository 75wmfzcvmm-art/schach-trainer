import { useEffect, useState } from "preact/hooks";
import type { JourneyMemo, JourneyProgress } from "../../core/journey";
import { levelText } from "../../core/levels";
import { germanName } from "../../core/names";
import { legPart, type JourneyData } from "../journeyMap";
import { loadJourney } from "../journeys";
import { JourneyMap } from "./JourneyMap";

export const cardsText = (k: number) => `${k} ${k === 1 ? "Karte" : "Karten"}`;
const CUT_H = 206;

/** Kurzinfo zur Reise auf „Heute“: Kartenausschnitt um das nächste Ziel, Text und Balken. */
export function JourneyCard({ slug, name, progressFor, memo, onOpen }: {
  slug: string; name: string; progressFor: (places: number) => JourneyProgress; memo?: JourneyMemo; onOpen: () => void;
}) {
  const [journey, setJourney] = useState<JourneyData | null>(null);
  useEffect(() => { let on = true; loadJourney(slug).then(j => on && setJourney(j), () => undefined); return () => { on = false; }; }, [slug]);
  const title = germanName(name);
  if (!journey) return <div class="jcard jcard--loading" aria-hidden="true" />;
  const p = progressFor(journey.places.length);
  const n = journey.places.length, next = journey.places[Math.min(p.reached, n - 1)];
  const top = Math.min(Math.max(0, next.art[1] - 14), journey.height - CUT_H);
  const fresh = p.reached > (memo?.shown ?? 0) ? journey.places[p.reached - 1] : null;
  const ahead = p.places[p.reached], level = ahead?.level;
  const line = fresh ? `Angekommen ${fresh.greet ?? `in ${fresh.name}`}!` : p.reached >= n ? "Reise geschafft"
    : level && ahead.status === "locked" ? `Löse noch ${cardsText(ahead.needSolid || 1)} aus Stufe ${level - 1} richtig` : `Nächstes Ziel: ${next.name}, noch ${cardsText(p.toNext)}`;
  return <button type="button" class="jcard" onClick={onOpen}>
    <span class="jmap" data-journey={journey.theme ?? ""}>
      <JourneyMap journey={journey} progress={p} view={`0 ${top} 390 ${CUT_H}`} id={`h-${slug}`} />
    </span>
    <span class="jcard__text">
      <span class="jcard__name"><span>{title}</span><span class="jcard__count num">{p.reached} von {n} Orten</span></span>
      <span class="jcard__world">{level ? levelText(level) : journey.from}</span>
      <span class={`jcard__next${fresh ? " jcard__next--new" : ""}`}>{line}</span>
      <span class="jbar" aria-hidden="true"><i style={{ transform: `scaleX(${legPart(p)})` }} /></span>
    </span>
  </button>;
}
