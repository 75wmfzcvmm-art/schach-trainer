import { Award, Check, Circle, CircleDot, Crown, Lock } from "lucide-preact";
import { useLayoutEffect, useRef } from "preact/hooks";
import { germanName } from "../../core/names";
import type { ActiveEntry } from "../screens/Home";
import { OpeningCharacter } from "./OpeningCharacter";
import { ProgressRing } from "./ProgressRing";

import type { StationStage } from "../../core/path";

export const STAGE_TEXT: Record<StationStage, string> = { open: "offen", learned: "gelernt", solid: "sitzt", mastered: "gemeistert" };
const ICON: Record<StationStage, typeof Check> = { open: Circle, learned: Check, solid: CircleDot, mastered: Crown };
/** Der Eröffnungsname steht schon im Kopf – hier nur die Variante. */
const shortName = (name: string) => { const n = germanName(name); const i = n.indexOf(": "); return i < 0 ? n : n.slice(i + 2); };
const BADGE: Record<string, string> = { bronze: "Bronze", silver: "Silber", gold: "Gold" };

/** Scrollt nur den Streifen (nicht die Seite), bis das Ziel mittig steht – unabhängig von positionierten Eltern. */
export function centerIn(strip: HTMLElement, target: HTMLElement) {
  const offset = target.getBoundingClientRect().left - strip.getBoundingClientRect().left;
  strip.scrollLeft += offset - (strip.clientWidth - target.clientWidth) / 2;
}

export function PathStrip({ entry, onStation }: { entry: ActiveEntry; onStation: (index: number) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLElement | null)[]>([]);
  const path = entry.path ?? { stations: [], current: null, badge: null };
  useLayoutEffect(() => {
    const target = nodes.current[path.current ?? path.stations.length];
    if (strip.current && target) centerIn(strip.current, target);
  }, [path.current, path.stations.length]);

  if (!path.stations.length) return <div class="active-row path-fallback">
    <ProgressRing value={entry.total ? entry.mastered / entry.total : 0} label={`${entry.mastered} von ${entry.total} gemeistert`} size={40} stroke={5} />
    <div class="grow"><span class="active-row__name"><OpeningCharacter slug={entry.slug} color={entry.color} name={germanName(entry.name)} size={26} /> {germanName(entry.name)}</span><span class="faint">{entry.mastered} von {entry.total} gemeistert</span></div>
  </div>;

  return <div class="path-card">
    <div class="path-head">
      <span class="path-name"><OpeningCharacter slug={entry.slug} color={entry.color} name={germanName(entry.name)} size={26} />{germanName(entry.name)}</span>
      <span class={`path-badge path-badge--${path.badge ?? "none"}`} role="img" aria-label={`Abzeichen: ${path.badge ? BADGE[path.badge] : "noch keins"}`} />
    </div>
    <div class="path-viewport" ref={strip}>
      <div class="path-track">
        {path.stations.map((station, i) => <div class={`path-step${station.locked ? " path-step--locked" : ""}`} key={`${station.name}-${i}`}>
          {i > 0 && <span class="path-link" aria-hidden="true" />}
          <button ref={el => { nodes.current[i] = el; }} type="button" class={`path-node path-node--${station.stage}${path.current === i ? " path-node--current" : ""}${station.locked ? " path-node--locked" : ""}`} aria-label={station.locked ? `${germanName(station.name)}, gesperrt – frei ab Spielstärke ${station.unlockAt}` : `${germanName(station.name)}: ${STAGE_TEXT[station.stage]}`} aria-current={path.current === i ? "step" : undefined} onClick={() => onStation(i)}>
            {station.locked ? <Lock aria-hidden="true" /> : (() => { const Icon = ICON[station.stage]; return <Icon aria-hidden="true" />; })()}
          </button>
          {station.locked && <span class="path-lock-label">ab {station.unlockAt}</span>}
        </div>)}
        <div class="path-step path-step--badge"><span class="path-link" aria-hidden="true" /><span ref={el => { nodes.current[path.stations.length] = el; }} class={`path-goal path-badge--${path.badge ?? "none"}`} aria-hidden="true"><Award /></span></div>
      </div>
    </div>
    <p class="path-now">{path.current === null ? "Alle Stationen gelernt" : `Jetzt: ${shortName(path.stations[path.current].name)}`}</p>
  </div>;
}
