import { ChevronLeft, Map as MapIcon, Play } from "lucide-preact";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { journeyProgress, loadJourneyMemory, rememberJourney, type JourneyProgress, type PlaceStatus } from "../../core/journey";
import { loadSettings } from "../../core/settings";
import { getCards, getStates } from "../../data/db";
import type { Card, Side } from "../../core/types";
import { Button } from "../components/Button";
import { EmptyState, Sheet, Skeleton } from "../components/Feedback";
import { cardsText } from "../components/JourneyCard";
import { JourneyMap } from "../components/JourneyMap";
import { PlaceVariants } from "../components/PlaceVariants";
import { loadVariants, placeVariants, type PlaceVariant, type Variants } from "../variants";
import { legPart, placeArt, type JourneyData } from "../journeyMap";
import { loadJourney } from "../journeys";
import { journeyParam, navigate } from "../router";
import { startTraining } from "../training";

const ICON: Record<PlaceStatus, string> = {
  learned: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', solid: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/>',
  mastered: '<path d="M4 18h16M4 14L3 6l5 4 4-6 4 6 5-4-1 8z"/>', next: '<path d="M6 21V4h12l-3 4 3 4H6"/>', later: '<circle cx="12" cy="12" r="7"/>',
  locked: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};
const STAGE: Partial<Record<PlaceStatus, string>> = { learned: "Erreicht", solid: "Sitzt", mastered: "Gemeistert" };
const reachedState = (s: PlaceStatus) => s === "learned" || s === "solid" || s === "mastered";
const welcome = (p: JourneyData["places"][number]) => `Willkommen ${p.greet ?? `in ${p.name}`}!`;

interface Loaded { journey: JourneyData; progress: JourneyProgress; arrivedAt: number; cards: Card[] }

async function load(slug: string): Promise<Loaded | null> {
  const [journey, cards, states, settings, memory] = await Promise.all([loadJourney(slug), getCards(), getStates(), loadSettings(), loadJourneyMemory()]);
  if (!journey) return null;
  const memo = memory[slug] ?? { reached: 0, shown: 0 };
  const progress = journeyProgress(cards, states, settings, slug, journey.places.length, memo.reached);
  // Neu erreichte Orte nur einmal feiern; danach gilt „erreicht bleibt erreicht“
  const arrivedAt = progress.reached > memo.shown ? progress.reached - 1 : -1;
  await rememberJourney(slug, { reached: progress.reached, shown: progress.reached });
  return { journey, progress, arrivedAt, cards };
}

function subtitle(p: JourneyProgress, i: number): string {
  const place = p.places[i];
  return STAGE[place.status] ?? (place.status === "locked" ? `ab Spielstärke ${place.unlockAt}` : `noch ${cardsText(Math.max(0, place.at - p.seen))}`);
}

export function JourneyScreen() {
  const slug = journeyParam() ?? "";
  const [data, setData] = useState<Loaded | null | undefined>(undefined);
  const [arrived, setArrived] = useState(-1);
  const [sheet, setSheet] = useState<number | null>(null);
  const [variants, setVariants] = useState<Variants | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => { void loadVariants(slug).then(setVariants); }, [slug]);
  useEffect(() => { load(slug).then(d => { setData(d); setArrived(d?.arrivedAt ?? -1); }, () => setData(null)); }, [slug]);
  const atPlace = useMemo(() => data && variants ? placeVariants(variants, data.cards, data.progress.order, data.progress.places) : null, [data, variants]);

  if (data === undefined) return <main class="screen stack"><Skeleton h={40} w="60%" /><Skeleton h={420} r={26} /></main>;
  if (!data) return <main class="screen stack"><EmptyState icon={<MapIcon />} title="Diese Reise gibt es nicht" text="Wähle eine Eröffnung auf „Heute“." action={<Button variant="primary" onClick={() => navigate("home")}>Zurück zu Heute</Button>} /></main>;

  const { journey, progress: p } = data;
  const n = journey.places.length, next = journey.places[p.reached];
  const centre = (y: number) => {
    const s = scroller.current;
    if (!s) return;
    const scale = s.clientWidth / 390;
    s.scrollTo({ top: y * scale - s.clientHeight / 2, behavior: "instant" as ScrollBehavior });
  };
  const pc = (v: number, t: number) => `${(v / t) * 100}%`;

  return <main class="journey jmap" data-journey={journey.theme ?? ""}>
    <header class="journey__top">
      <button type="button" class="journey__back" aria-label="Zurück zu Heute" onClick={() => navigate("home")}><ChevronLeft aria-hidden="true" /></button>
      <div><h1 class="journey__title">{journey.title} {journey.side}</h1><p class="journey__sub">{journey.from}: {p.reached} von {n} Orten</p></div>
    </header>
    <div class="journey__scroll" ref={scroller}>
      <div class="journey__map">
        <JourneyMap journey={journey} progress={p} view={`0 0 390 ${journey.height}`} id="m" arrivedAt={arrived} onPosition={y => centre(arrived >= 0 ? journey.places[arrived].pier[1] - 70 : y)} />
        {journey.places.map((place, i) => {
          const [x, y, w] = place.art, left = Math.min(x, place.chip[0]), right = Math.max(x + w, place.chip[0] + 150), bottom = place.chip[1] + 50;
          const st = p.places[i].status;
          return <button type="button" key={place.id} class={`jplace jplace--${st}${i === arrived ? " jplace--stamped" : ""}`}
            style={{ left: pc(left, 390), top: pc(y, journey.height), width: pc(Math.min(390, right) - left, 390), height: pc(bottom - y, journey.height) }}
            onClick={() => setSheet(i)}>
            <span class="jchip" style={place.chip[0] > 200 ? { right: 0, bottom: 0 } : { left: `${place.chip[0] - left}px`, bottom: 0 }}>
              <span class={`jmark jmark--${st}`}><svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICON[st] }} /></span>
              <span><b>{place.name}</b><small>{subtitle(p, i)}</small></span>
            </span>
          </button>;
        })}
      </div>
    </div>
    <section class={`journey__next${arrived >= 0 ? " journey__next--arrived" : ""}`} aria-label="Nächstes Ziel" aria-live="polite">
      {arrived >= 0 ? <>
        <p class="journey__headline">{welcome(journey.places[arrived])}</p>
        <p class="journey__note">{next ? `Nächstes Ziel: ${next.name}, noch ${cardsText(p.toNext)}.` : "Du hast die ganze Reise geschafft."}</p>
        <Button variant="primary" size="lg" block onClick={() => setArrived(-1)}>Weiterreisen</Button>
      </> : !next ? <>
        <p class="journey__headline">Reise geschafft</p>
        <p class="journey__note">Alle Orte sind erreicht. Wiederholen hält sie frisch.</p>
        <Button variant="secondary" size="lg" block onClick={() => navigate("home")}>Zurück zu Heute</Button>
      </> : <>
        <div class="journey__row"><p class="journey__headline">Nächstes Ziel: {next.name}</p><p class="journey__count">noch {cardsText(p.toNext)}</p></div>
        <span class="jbar" aria-hidden="true"><i style={{ transform: `scaleX(${legPart(p)})` }} /></span>
        <Button variant="primary" size="lg" block icon={<Play />} onClick={() => void startTraining(slug)}>Training starten</Button>
      </>}
    </section>
    {sheet !== null && <PlaceSheet journey={journey} progress={p} index={sheet} variants={atPlace?.[sheet] ?? []}
      orientation={slug.endsWith("-black") ? "black" : "white"} onClose={() => setSheet(null)} />}
  </main>;
}

function PlaceSheet({ journey, progress: p, index, variants, orientation, onClose }: {
  journey: JourneyData; progress: JourneyProgress; index: number; variants: PlaceVariant[]; orientation: Side; onClose: () => void;
}) {
  const place = journey.places[index], info = p.places[index], done = reachedState(info.status);
  const text: Record<PlaceStatus, string> = {
    learned: "Erreicht: Alle Karten dieser Etappe kennst du.", solid: "Sitzt: Du kannst die Karten dieser Etappe sicher.",
    mastered: "Gemeistert: Diese Etappe vergisst du nicht mehr.", next: `Dein nächstes Ziel: noch ${cardsText(Math.max(0, info.at - p.seen))}.`,
    later: `Kommt später: noch ${cardsText(Math.max(0, info.at - p.seen))}.`,
    locked: `Öffnet sich ab Spielstärke ${info.unlockAt}, oder wenn du alles andere gelernt hast.`,
  };
  return <Sheet open onClose={onClose} title={place.name}>
    <div class={`jsheet jmap${variants.length ? " jsheet--compact" : ""}`} data-journey={journey.theme ?? ""}>
      <div class="jsheet__frame" dangerouslySetInnerHTML={{ __html: placeArt(journey, index, done) }} />
      <p class="jsheet__state">{text[info.status]}</p>
      <h3>{done ? "Hier hast du gelernt" : "Auf dem Weg lernst du"}</h3>
      {variants.length ? <PlaceVariants items={variants} orientation={orientation} /> : <ul>{info.learn.map(l => <li key={l}>{l}</li>)}</ul>}
      {done && <p>{place.fact}</p>}
    </div>
  </Sheet>;
}
