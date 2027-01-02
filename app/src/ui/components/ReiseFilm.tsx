/** Reisefilm am Rundenende: Vollbild, die Figur fährt über die große Karte, danach kommt der Endbildschirm.
 *  Kamera startet nah an der Figur und gibt beim Fahren den Blick auf das nächste Ziel frei. Neuer Ort: Er wird farbig, Ring, Banner, Ton.
 *  Antippen überspringt. Bei „weniger Bewegung“ gibt es ihn nicht (Rundenende.tsx). */
import { signal } from "@preact/signals";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { playSound } from "../../core/audio";
import { haptic } from "../../core/haptics";
import type { JourneyProgress } from "../../core/journey";
import { artOverlay, legPart, mapSvg, measureStops, routeDistance, routeOverlay, travellerAt, type JourneyData } from "../journeyMap";
import { arrival } from "../welten";
import { cardsText } from "./JourneyCard";

/** Solange er läuft, warten andere Feiern (ErfolgFeier.tsx). */
export const filmLaeuft = signal(false);

/** Ablauf in ms. Ohne neuen Ort rund 3 Sekunden, mit neuem Ort gut 4. */
export const FILM = { start: 450, fahrt: 1600, halt: 950, ort: 700, ortHalt: 1350, aus: 300 } as const;
export const filmDauer = (ankunft: boolean) => FILM.start + FILM.fahrt + (ankunft ? FILM.ort + FILM.ortHalt : FILM.halt);

const NAH = 1.8, WEIT = 1.2, AM_ORT = 1.45;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export interface FilmDaten { journey: JourneyData; from: JourneyProgress; to: JourneyProgress }

/** Ausschnitt der Reise für den Film: nur so viel Karte, wie die Kamera sieht (eine ganze Reise wäre für alte Handys zu groß). */
export function filmAusschnitt(height: number, ys: number[], sicht: number): { top: number; h: number } {
  const top = Math.max(0, Math.floor(Math.min(...ys) - sicht)), bottom = Math.min(height, Math.ceil(Math.max(...ys) + sicht));
  return { top, h: bottom - top };
}

export function ReiseFilm({ journey: j, from, to, onDone }: FilmDaten & { onDone: () => void }) {
  const ort = arrival(j, from, to);
  /** Ziel der Fahrt: der neue Ort, sonst der nächste. */
  const ziel = ort ? to.reached - 1 : Math.min(to.reached, j.places.length - 1);
  const neu = Math.max(0, to.seen - from.seen);
  /** Karten bis zum Ziel vor der Runde, damit die Zahl herunterzählt. */
  const vorher = ort ? Math.max(0, to.places[ziel].at - from.seen) : to.toNext + neu;
  const nachher = ort ? 0 : to.toNext;
  const buehne = useRef<HTMLDivElement>(null), kamera = useRef<HTMLDivElement>(null), tafel = useRef<HTMLElement>(null), strecke = useRef<HTMLDivElement>(null), balken = useRef<HTMLElement>(null);
  const [rest, setRest] = useState(vorher);
  const [da, setDa] = useState(false);
  const [aus, setAus] = useState(false);
  const fertig = useRef(false);
  const ende = (sofort = false) => {
    if (fertig.current) return;
    fertig.current = true;
    if (sofort) { onDone(); return; }
    setAus(true);
    setTimeout(onDone, FILM.aus);
  };

  const mass = useMemo(() => {
    const W = Math.min(innerWidth || 390, 560), H = innerHeight || 844, { stops, total, pointAt } = measureStops(j);
    const a = routeDistance(stops, from), b = ort ? stops[ziel] : routeDistance(stops, to);
    const art = j.places[ziel].art, mitte = { x: art[0] + art[2] / 2, y: art[1] + art[2] * .45 };
    const s = W / 390, cut = filmAusschnitt(j.height, [pointAt(a).y, pointAt(b).y, mitte.y], H / s);
    return { W, H, s, cut, a, b, total, pointAt, mitte };
  }, [j]);
  const html = useMemo(() => {
    const view = `0 ${mass.cut.top} 390 ${mass.cut.h}`;
    return { karte: mapSvg(j, view, "film", ort ? ziel : from.reached), ort: ort ? artOverlay(j, ziel, view) : "", weg: routeOverlay(j, view) };
  }, [j, mass]);

  useLayoutEffect(() => {
    const { W, H, s, cut, a, b, total, pointAt, mitte } = mass;
    const paths = strecke.current?.querySelectorAll<SVGPathElement>("path") ?? [], figur = strecke.current?.querySelector<SVGGElement>("g[data-boat]");
    if (figur) figur.innerHTML = travellerAt(j, from.reached);
    // Die Karte reicht bis unter die runden Ecken der Tafel
    const unten = Math.max(0, (tafel.current?.offsetHeight ?? 190) - 24);
    // Über dem Anfang der Reise geht es einfarbig weiter, damit der erste Ort nicht am oberen Rand klebt (ein Fluss würde dort abreißen)
    const oben = cut.top === 0 && !j.rivers?.length ? H * .2 : 0;
    const setze = (fahrt: number, amOrt: number, ms: number) => {
      const t = ease(fahrt), d = mix(a, b, t), pt = pointAt(d);
      for (const p of paths) { p.setAttribute("stroke-dasharray", `${d} ${total + 1}`); p.style.opacity = d ? "" : "0"; }
      // Die Figur wippt nur beim Fahren
      const tempo = Math.sin(Math.PI * fahrt), wippen = Math.sin(ms / 95) * tempo;
      figur?.setAttribute("transform", `translate(${pt.x} ${pt.y - 8 - Math.abs(wippen) * 2.5}) rotate(${wippen * 3.5}) scale(1)`);
      if (balken.current) balken.current.style.transform = `scaleX(${mix(ort ? legPart(from) : to.reached > from.reached ? 0 : legPart(from), ort ? 1 : legPart(to), t)})`;
      setRest(Math.max(ort ? 1 : 0, Math.round(mix(vorher, nachher, t))));
      const o = ease(amOrt), z = mix(mix(NAH, WEIT, t), AM_ORT, o);
      // Blick: erst auf der Figur, am Ende zwischen Figur und Ziel, bei der Ankunft auf dem Ort
      const fx = mix(mix(pt.x, (pt.x + mitte.x) / 2, t), mitte.x, o), fy = mix(mix(pt.y, (pt.y + mitte.y) / 2, t), mitte.y + 20, o);
      const k = s * z, tx = clamp(W / 2 - fx * k, W - 390 * k, 0), ty = clamp((H - unten) / 2 - (fy - cut.top) * k, Math.min(0, H - unten - cut.h * k), oben);
      if (kamera.current) kamera.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${z / NAH})`;
    };
    setze(0, 0, 0);
    let raf = 0, t0: number | null = null, angekommen = false;
    const tick = (now: number) => {
      t0 ??= now;
      const ms = now - t0, fahrt = clamp((ms - FILM.start) / FILM.fahrt), amOrt = ort ? clamp((ms - FILM.start - FILM.fahrt) / FILM.ort) : 0;
      setze(fahrt, amOrt, ms);
      if (ort && fahrt === 1 && !angekommen) { angekommen = true; setDa(true); playSound("done"); haptic("success"); }
      if (ms >= filmDauer(Boolean(ort))) { ende(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Im Hintergrund steht requestAnimationFrame still: Der Film darf den Endbildschirm nie aufhalten.
    const notaus = setTimeout(() => ende(true), filmDauer(Boolean(ort)) + 2500);
    return () => { cancelAnimationFrame(raf); clearTimeout(notaus); };
  }, [mass]);

  useEffect(() => {
    filmLaeuft.value = true;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") ende(); };
    addEventListener("keydown", onKey);
    return () => { filmLaeuft.value = false; removeEventListener("keydown", onKey); };
  }, []);

  const hoehe = mass.cut.h * mass.s * NAH, breite = mass.W * NAH, [ax, ay, aw] = j.places[ziel].art;
  const prozent = (x: number, von: number) => `${(x / von) * 100}%`;
  return (
    <main class={`screen--full reisefilm${aus ? " reisefilm--aus" : ""}`} aria-label={`Deine Reise: ${j.from}`} onClick={() => ende()}>
      <div class={`jmap reisefilm__welt${j.coast.startsWith("M-20") ? "" : " reisefilm__welt--meer"}`} data-journey={j.theme ?? ""}>
        <div class="reisefilm__buehne" ref={buehne} style={{ width: `${mass.W}px` }}>
          <div class="reisefilm__kamera" ref={kamera} style={{ width: `${breite}px`, height: `${hoehe}px` }}>
            <div class="jmap__svg reisefilm__karte" dangerouslySetInnerHTML={{ __html: html.karte }} />
            {ort && (
              <div class={`reisefilm__ort${da ? " reisefilm__ort--da" : ""}`}
                style={{ "--ox": prozent(ax + aw / 2, 390), "--oy": prozent(ay - mass.cut.top + aw * .55, mass.cut.h) }}>
                <div class="jmap__svg" dangerouslySetInnerHTML={{ __html: html.ort }} />
              </div>
            )}
            {ort && da && <span class="reisefilm__ring" aria-hidden="true" style={{ left: prozent(ax + aw / 2, 390), top: prozent(ay - mass.cut.top + aw * .45, mass.cut.h), width: prozent(aw, 390) }} />}
            <div class="jmap__svg reisefilm__strecke" ref={strecke} dangerouslySetInnerHTML={{ __html: html.weg }} />
          </div>
        </div>
      </div>
      <button class="reisefilm__weiter" onClick={e => { e.stopPropagation(); ende(); }}>Überspringen</button>
      <section ref={tafel} class={`reisefilm__tafel${da ? " reisefilm__tafel--da" : ""}`}>
        <p class="reisefilm__neu">{neu ? `${cardsText(neu)} weiter` : j.from}</p>
        {da && ort
          ? <p class="reisefilm__name" key="ort">{ort}</p>
          : <p class="reisefilm__rest" key="rest"><span class="num reisefilm__zahl">{rest}</span> {rest === 1 ? "Karte" : "Karten"} bis {j.places[ziel].name}</p>}
        <span class="jbar" aria-hidden="true"><i ref={balken} /></span>
        <p class="reisefilm__orte">{da ? "Neuer Ort erreicht" : `${ort ? from.reached : to.reached} von ${j.places.length} Orten`}</p>
      </section>
      <p class="sr-only" role="status">{ort ? `Neuer Ort erreicht: ${ort}` : `Noch ${cardsText(nachher)} bis ${j.places[ziel].name}`}</p>
    </main>
  );
}
