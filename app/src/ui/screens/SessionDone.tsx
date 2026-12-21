import { Trophy } from "lucide-preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { say } from "../../core/voice";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { Konfetti } from "../components/Effekte";
import { ProgressRing } from "../components/ProgressRing";
import { StreakFlame } from "../components/StreakFlame";
import { GeschenkKarte } from "../components/Geschenk";
import { navigate } from "../router";
import { extras } from "../features";
import { getCards, getStates } from "../../data/db";
import { loadSettings } from "../../core/settings";
import { tomorrowPreview } from "../../core/tomorrow";
import type { JourneyProgress } from "../../core/journey";
import { JourneyMap } from "../components/JourneyMap";
import { loadJourney } from "../journeys";
import type { JourneyData } from "../journeyMap";
import type { WayResult } from "../training";

/** Ausschnitt der Reise um das nächste Ziel (wie auf „Heute“). */
const wayView = (j: JourneyData, p: JourneyProgress) => {
  const cut = 206, next = j.places[Math.min(p.reached, j.places.length - 1)];
  return `0 ${Math.min(Math.max(0, next.art[1] - 14), j.height - cut)} 390 ${cut}`;
};

export interface SessionSummary {
  total: number; correct: number; ms: number; newlyMastered: number; streakBefore: number; streakAfter: number;
}

/**
 * Choreografie des Abschlusses (ms ab Einblenden): Pokal → Titel → Gambi → Werte gestaffelt → Serie springt.
 * Die Abstände werden kürzer (Welle statt Takt). Der Knopf „Fertig“ ist von Anfang an da und bedienbar.
 */
export const DONE_TIMELINE = { trophy: 0, title: 110, coach: 190, text: 230, stats: [290, 360, 410], streak: 450, streakJump: 560 } as const;
const at = (ms: number) => ({ "--d": `${ms}ms` });

const fmtTime = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const ruhig = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Zaehlwerte { prozent: number; richtig: number; gesamt: number; zeit: number; gemeistert: number }

export function SessionDone({ summary, onClose, loadTomorrow, loadWay }: { summary: SessionSummary; onClose: () => void; loadTomorrow?: () => Promise<{ due: number; fresh: number; opening?: string }>; loadWay?: () => Promise<WayResult | null> }) {
  const [days, setDays] = useState(summary.streakBefore);
  // Reise der Runde: der Weg zeichnet sich vom Stand davor bis zum Stand jetzt.
  const [way, setWay] = useState<{ journey: JourneyData; from: JourneyProgress; to: JourneyProgress } | null>(null);
  useEffect(() => {
    if (!loadWay) return;
    let cancelled = false;
    (async () => {
      try {
        const w = await loadWay();
        if (!w) return;
        const journey = await loadJourney(w.slug);
        if (journey && !cancelled) setWay({ journey, from: w.from, to: w.to });
      } catch {
        // Ohne Reise bleibt der Abschluss wie er ist
      }
    })();
    return () => { cancelled = true; };
  }, [loadWay]);
  const [cheer] = useState(() => say("session_done"));
  useEffect(() => {
    if (summary.streakAfter === summary.streakBefore) return;
    const t = setTimeout(() => setDays(summary.streakAfter), DONE_TIMELINE.streakJump);
    return () => clearTimeout(t);
  }, [summary]);
  const [tomorrow, setTomorrow] = useState<{ due: number; fresh: number; opening?: string } | null>(null);
  const [tomorrowShow, setTomorrowShow] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const data = await (loadTomorrow ?? defaultLoadTomorrow)();
        if (!cancelled) setTomorrow(data);
      } catch {
        // Fehler beim Laden still ignorieren – Karte wird nicht gezeigt
      }
    };
    run();
    return () => { cancelled = true; };
  }, [loadTomorrow]);
  useEffect(() => {
    if (tomorrow !== null) {
      const t = setTimeout(() => setTomorrowShow(true), 50);
      return () => clearTimeout(t);
    }
  }, [tomorrow]);
  const rate = summary.total ? summary.correct / summary.total : 0;
  const ziel: Zaehlwerte = {
    prozent: Math.round(rate * 100),
    richtig: summary.correct,
    gesamt: summary.total,
    zeit: summary.ms,
    gemeistert: summary.newlyMastered,
  };
  const summaryKey = `${summary.total}|${summary.correct}|${summary.ms}|${summary.newlyMastered}|${summary.streakBefore}|${summary.streakAfter}`;
  const [werte, setWerte] = useState<Zaehlwerte>(() => (ruhig() ? ziel : { prozent: 0, richtig: 0, gesamt: 0, zeit: 0, gemeistert: 0 }));
  const zaehlKey = useRef<string | null>(null);
  // Zahlen einmal je Zusammenfassung in 700 ms von 0 hochzählen (ease-out); erneutes Rendern startet nicht neu.
  useEffect(() => {
    if (zaehlKey.current === summaryKey) return;
    zaehlKey.current = summaryKey;
    if (ruhig()) { setWerte(ziel); return; }
    let start: number | null = null;
    let raf = 0;
    let live = true;
    const tick = (jetzt: number) => {
      if (!live) return;
      if (start === null) start = jetzt;
      const t = Math.min(1, Math.max(0, (jetzt - start) / 700));
      const e = 1 - Math.pow(1 - t, 3);
      setWerte({
        prozent: Math.round(ziel.prozent * e),
        richtig: Math.round(ziel.richtig * e),
        gesamt: Math.round(ziel.gesamt * e),
        zeit: Math.round(ziel.zeit * e),
        gemeistert: Math.round(ziel.gemeistert * e),
      });
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    setWerte({ prozent: 0, richtig: 0, gesamt: 0, zeit: 0, gemeistert: 0 });
    raf = requestAnimationFrame(tick);
    return () => { live = false; cancelAnimationFrame(raf); };
  }, [summaryKey]);
  return (
    <main class="screen screen--full done">
      {extras.on && <Konfetti count={40} originX={0} originY={0} regen />}
      <div class="done__trophy" style={at(DONE_TIMELINE.trophy)}><Trophy aria-hidden="true" /></div>
      <h1 class="title-xl done__title done__title--pop" style={at(DONE_TIMELINE.title)}>Sitzung geschafft!</h1>
      <div class="done__coach" style={at(DONE_TIMELINE.coach)}><Coach mood="cheer" text={cheer} /></div>
      <p class="muted done__text" style={at(DONE_TIMELINE.text)}>{rate >= 0.8 ? "Starke Leistung – die Muster sitzen." : rate >= 0.5 ? "Gut gemacht. Was hakt, kommt bald wieder." : "Dranbleiben – genau dafür ist das Training da."}</p>
      <div class="done__stats">
        <div class="done__stat" style={at(DONE_TIMELINE.stats[0])}>
          <ProgressRing value={werte.prozent / 100} size={64} stroke={7} label="Trefferquote" text={`${werte.prozent}%`} />
          <span class="faint">{werte.richtig} von {werte.gesamt} richtig</span>
        </div>
        <div class="done__stat" style={at(DONE_TIMELINE.stats[1])}><span class="done__big num">{fmtTime(werte.zeit)}</span><span class="faint">Zeit</span></div>
        <div class="done__stat" style={at(DONE_TIMELINE.stats[2])}><span class="done__big num">{werte.gemeistert}</span><span class="faint">neu gemeistert</span></div>
      </div>
      {way && <div class="jmap done__way" data-journey={way.journey.theme ?? ""}>
        <JourneyMap journey={way.journey} progress={way.to} from={way.from} view={wayView(way.journey, way.to)} id="done-way" />
      </div>}
      <div class={`done__streak ${days !== summary.streakBefore ? "done__streak--up" : ""}`} style={at(DONE_TIMELINE.streak)}><StreakFlame days={days} /><span class="muted">Tage in Folge</span></div>
      {tomorrow && (
        <div class={`tomorrow-card ${tomorrowShow ? "tomorrow-card--show" : ""}`} aria-label="Morgen wartet">
          <span aria-hidden="true">🌅</span>
          <div class="tomorrow-card__text">
            {tomorrow.due === 0 && tomorrow.fresh === 0 ? (
              <span class="tomorrow-card__sub">Morgen ist frei – oder lern ein paar neue Karten.</span>
            ) : (
              <>
                <span class="tomorrow-card__head">
                  Morgen: {tomorrow.due} {tomorrow.due === 1 ? "Wiederholung" : "Wiederholungen"} ·
                  {tomorrow.fresh} neue {tomorrow.fresh === 1 ? "Karte" : "Karten"}
                  {tomorrow.opening ? ` (${tomorrow.opening})` : ""}
                </span>
                {summary.streakAfter > 0 && (
                  <span class="tomorrow-card__sub">Komm morgen wieder, sonst reißt deine Serie.</span>
                )}
              </>
            )}
          </div>
        </div>
      )}
      {extras.on && <GeschenkKarte announce={false} onShop={() => navigate("shop")} />}
      <Button variant="primary" size="lg" block onClick={onClose}>Fertig</Button>
    </main>
  );
}

async function defaultLoadTomorrow(): Promise<{ due: number; fresh: number; opening?: string }> {
  const [cards, states, settings] = await Promise.all([getCards(), getStates(), loadSettings()]);
  return tomorrowPreview(new Date(), cards, states, settings);
}
