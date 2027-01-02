import { Sunrise } from "lucide-preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { say } from "../../core/voice";
import { Button } from "../components/Button";
import { Coach } from "../components/Coach";
import { Konfetti } from "../components/Effekte";
import { StreakFlame } from "../components/StreakFlame";
import { GeschenkKarte } from "../components/Geschenk";
import { navigate, openJourney } from "../router";
import { extras } from "../features";
import { getCards, getStates } from "../../data/db";
import { afterSession } from "../../core/feedback";
import { native } from "../../core/native";
import { bugAsk } from "../components/FehlerFenster";
import { neueErfolge } from "../components/ErfolgFeier";
import { ErinnerungKarte } from "../components/Erinnerung";
import { loadSettings } from "../../core/settings";
import { tomorrowPreview } from "../../core/tomorrow";
import { rememberJourney, type JourneyProgress } from "../../core/journey";
import { JourneyMap } from "../components/JourneyMap";
import { OrtAnkunft } from "../components/OrtAnkunft";
import { loadJourney } from "../journeys";
import type { JourneyData } from "../journeyMap";
import type { WayResult } from "../training";
import { arrival, worldLine } from "../welten";
import { cardsText } from "../components/JourneyCard";
import { heuteDran } from "../components/heuteDran";

/** Eine Welt der Runde mit geladener Reise. */
interface Welt { slug: string; journey: JourneyData; from: JourneyProgress; to: JourneyProgress }

/** Ausschnitt der Reise um das nächste Ziel (wie auf „Heute“). */
const wayView = (j: JourneyData, p: JourneyProgress) => {
  const cut = 206, next = j.places[Math.min(p.reached, j.places.length - 1)];
  return `0 ${Math.min(Math.max(0, next.art[1] - 14), j.height - cut)} 390 ${cut}`;
};

export interface SessionSummary {
  total: number; correct: number; ms: number; newlyMastered: number; streakBefore: number; streakAfter: number;
  /** Erster Tag und noch neue Karten da: „Noch eine Runde“ ist dann der Hauptknopf. */
  more?: boolean;
}

/**
 * Choreografie des Abschlusses (ms ab Einblenden): Gambi → Titel → Satz → Werte gestaffelt → Serie springt.
 * Die Abstände werden kürzer (Welle statt Takt). Der Knopf „Fertig“ ist von Anfang an da und bedienbar.
 */
export const DONE_TIMELINE = { coach: 0, title: 110, text: 230, stats: [290, 360, 410], streak: 450, streakJump: 560 } as const;
const at = (ms: number) => ({ "--d": `${ms}ms` });

/** Jede Runde zählt nur einmal, auch wenn die Seite neu aufgebaut wird. */
const gezaehlt = new WeakSet<SessionSummary>();
/** Bewertungsfrage erst, wenn der Erfolg zu sehen war. */
const RATING_DELAY = 1500;

const fmtTime = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const ruhig = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Zaehlwerte { prozent: number; richtig: number; gesamt: number; zeit: number; gemeistert: number }

export function SessionDone({ summary, onClose, onMore, loadTomorrow, loadWays, filmed }: { /** Reise, die der Reisefilm eben gezeigt hat: Ihre Karte steht schon fertig da. */ filmed?: string; summary: SessionSummary; onClose: () => void; onMore?: () => void | Promise<void>; loadTomorrow?: () => Promise<{ due: number; fresh: number; opening?: string }>; loadWays?: () => Promise<WayResult[]> }) {
  const [days, setDays] = useState(summary.streakBefore);
  const [startet, setStartet] = useState(false);
  // Reisen der Runde: je Welt zeichnet sich der Weg vom Stand davor bis zum Stand jetzt.
  const [ways, setWays] = useState<Welt[]>([]);
  useEffect(() => {
    if (!loadWays) return;
    let cancelled = false;
    (async () => {
      try {
        const ws = await loadWays();
        const geladen = await Promise.all(ws.map(async w => {
          const journey = await loadJourney(w.slug).catch(() => null);
          return journey ? { slug: w.slug, journey, from: w.from, to: w.to } : null;
        }));
        const welten = geladen.filter((w): w is Welt => w !== null);
        if (!cancelled) setWays(welten);
        // Ankunft hier gezeigt: in der Reise nicht noch einmal abspielen
        for (const w of welten) if (arrival(w.journey, w.from, w.to)) void rememberJourney(w.slug, { reached: w.to.reached, shown: w.to.reached }).catch(() => {});
      } catch {
        // Ohne Reisen bleibt der Abschluss wie er ist
      }
    })();
    return () => { cancelled = true; };
  }, [loadWays]);
  const [cheer] = useState(() => say("session_done"));
  useEffect(() => {
    if (gezaehlt.has(summary)) return;
    gezaehlt.add(summary);
    // Kurz warten: Eine neue Errungenschaft erscheint zuerst, dann wird nicht nach der Bewertung gefragt.
    setTimeout(() => {
      void afterSession(summary, new Date(), !!native() && !neueErfolge.value.length).then(ask => {
        if (ask === "rating") native()?.askReview();
        else if (ask === "bug") bugAsk.value = true;
      }).catch(() => undefined);
    }, native() ? RATING_DELAY : 0);
  }, [summary]);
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
      <div class="done__coach" style={at(DONE_TIMELINE.coach)}><Coach mood="cheer" size={96} text={cheer} /></div>
      <h1 class="title-xl done__title done__title--pop" style={at(DONE_TIMELINE.title)}>Sitzung geschafft!</h1>
      <p class="muted done__text" style={at(DONE_TIMELINE.text)}>{rate === 1 ? "Alles richtig." : rate >= 0.8 ? "Fast alles richtig." : rate >= 0.5 ? "Was gehakt hat, kommt bald wieder." : "Schwere Runde. Die Karten kommen bald wieder."}</p>
      <div class="werte">
        <div class="done__stat" style={at(DONE_TIMELINE.stats[0])}>
          <span class="werte__zahl num">{werte.prozent} %</span>
          <span class="faint">{werte.richtig} von {werte.gesamt} richtig</span>
        </div>
        <div class="done__stat" style={at(DONE_TIMELINE.stats[1])}><span class="werte__zahl num">{fmtTime(werte.zeit)}</span><span class="faint">Minuten</span></div>
        {summary.newlyMastered > 0 && <div class="done__stat" style={at(DONE_TIMELINE.stats[2])}><span class="werte__zahl num">{werte.gemeistert}</span><span class="faint">neu gemeistert</span></div>}
      </div>
      {ways.map((w, i) => {
        const line = worldLine(w.slug, w.journey, w.to);
        const neu = arrival(w.journey, w.from, w.to);
        return (
          <section class="done__welt" aria-label={line.title} key={w.slug}>
            <div class="done__welt-kopf">
              <p class="done__welt-titel">{line.title}</p>
              <span class="num">{line.reached} von {line.places} Orten</span>
            </div>
            <div class="jmap done__way" data-journey={w.journey.theme ?? ""}>
              <JourneyMap journey={w.journey} progress={w.to} from={w.slug === filmed ? undefined : w.from} arrivedAt={neu && w.slug !== filmed ? w.to.reached - 1 : -1} view={wayView(w.journey, w.to)} id={`done-way-${i}`} />
            </div>
            {neu ? <OrtAnkunft ort={neu} still={w.slug === filmed} />
              : line.next ? <p class="done__welt-next">Noch {cardsText(line.toNext)} bis {line.next}</p>
              : <p class="done__welt-next">Reise geschafft</p>}
            <Button variant="secondary" size="sm" onClick={() => openJourney(w.slug)}>Karte ansehen</Button>
          </section>
        );
      })}
      {summary.streakAfter > 0 && <div class={`done__streak ${days !== summary.streakBefore ? "done__streak--up" : ""}`} style={at(DONE_TIMELINE.streak)}><StreakFlame days={days} /><span class="muted">{days === 1 ? "Tag" : "Tage"} in Folge</span></div>}
      {tomorrow && (
        <div class={`tomorrow-card ${tomorrowShow ? "tomorrow-card--show" : ""}`} aria-label="Morgen wartet">
          <Sunrise aria-hidden="true" />
          <div class="tomorrow-card__text">
            {tomorrow.due === 0 && tomorrow.fresh === 0 ? (
              <span class="tomorrow-card__sub">Morgen steht nichts an. Du kannst neue Karten lernen.</span>
            ) : (
              <>
                <span class="tomorrow-card__head">
                  {`Morgen: ${heuteDran(tomorrow.due, tomorrow.fresh)}${tomorrow.opening ? ` (${tomorrow.opening})` : ""}`}
                </span>
                {summary.streakAfter > 0 && (
                  <span class="tomorrow-card__sub">Komm morgen wieder, sonst reißt deine Serie.</span>
                )}
              </>
            )}
          </div>
        </div>
      )}
      <ErinnerungKarte />
      {extras.on && <GeschenkKarte announce={false} onShop={() => navigate("shop")} />}
      {/* Bleibt unten stehen: Reisen und Morgen-Karte schieben die Knöpfe sonst weit unter den Rand. */}
      <div class="done__knoepfe">
        {summary.more && onMore && (
          <Button variant="primary" size="lg" disabled={startet} onClick={() => { setStartet(true); void Promise.resolve(onMore()).finally(() => setStartet(false)); }}>Noch eine Runde</Button>
        )}
        <Button variant={summary.more && onMore ? "secondary" : "primary"} size="lg" onClick={onClose}>Fertig</Button>
      </div>
    </main>
  );
}

async function defaultLoadTomorrow(): Promise<{ due: number; fresh: number; opening?: string }> {
  const [cards, states, settings] = await Promise.all([getCards(), getStates(), loadSettings()]);
  return tomorrowPreview(new Date(), cards, states, settings);
}
