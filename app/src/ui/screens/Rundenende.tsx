import type { ComponentProps } from "preact";
import { useEffect, useState } from "preact/hooks";
import { calm } from "../components/JourneyMap";
import { filmLaeuft, ReiseFilm, type FilmDaten } from "../components/ReiseFilm";
import { loadJourney } from "../journeys";
import type { WayResult } from "../training";
import { SessionDone, type SessionSummary } from "./SessionDone";

/** Länger als das darf das Laden der Karte den Endbildschirm nicht aufhalten. */
const LADEZEIT_MS = 600;
/** Jeder Film läuft nur einmal, auch wenn die Seite neu aufgebaut wird. */
const gezeigt = new WeakSet<SessionSummary>();

/** Reise für den Film: ein neuer Ort zuerst, sonst der längste Weg. null: Die Runde hat niemanden vorangebracht. */
export function filmReise(ways: WayResult[]): WayResult | null {
  const weiter = ways.filter(w => w.to.reached > w.from.reached || (w.to.seen > w.from.seen && w.to.toNext > 0));
  const rang = (w: WayResult) => (w.to.reached > w.from.reached ? 1e6 : 0) + w.to.seen - w.from.seen;
  return weiter.sort((a, b) => rang(b) - rang(a))[0] ?? null;
}

/** Nach der Runde: erst der Reisefilm im Vollbild, dann der Endbildschirm. */
export function Rundenende(props: ComponentProps<typeof SessionDone>) {
  const { summary, loadWays } = props;
  const [film, setFilm] = useState<(FilmDaten & { slug: string }) | "laden" | null>(() => (loadWays && !calm() && !gezeigt.has(summary) ? "laden" : null));
  const [gefilmt, setGefilmt] = useState<string | undefined>();
  useEffect(() => {
    if (film !== "laden" || !loadWays) return;
    gezeigt.add(summary);
    filmLaeuft.value = true;
    let offen = true;
    const weiter = (f: (FilmDaten & { slug: string }) | null) => {
      if (!offen) return;
      offen = false;
      clearTimeout(frist);
      if (!f) filmLaeuft.value = false;
      setFilm(f);
    };
    const frist = setTimeout(() => weiter(null), LADEZEIT_MS);
    void (async () => {
      const w = filmReise(await loadWays()), journey = w && await loadJourney(w.slug);
      weiter(w && journey ? { slug: w.slug, journey, from: w.from, to: w.to } : null);
    })().catch(() => weiter(null));
    return () => { if (offen) { offen = false; clearTimeout(frist); filmLaeuft.value = false; } };
  }, []);
  if (film === "laden") return <main class="screen screen--full" />;
  if (film) return <ReiseFilm journey={film.journey} from={film.from} to={film.to} onDone={() => { setGefilmt(film.slug); setFilm(null); }} />;
  return <SessionDone {...props} filmed={gefilmt} />;
}
