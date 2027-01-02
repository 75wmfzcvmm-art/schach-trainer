import { useLayoutEffect, useMemo, useRef } from "preact/hooks";
import type { JourneyProgress } from "../../core/journey";
import { mapSvg, measureStops, REVEAL_RADIUS, routeDistance, travellerAt, type JourneyData } from "../journeyMap";

export const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
function animate(ms: number, step: (t: number) => void, alive: () => boolean): Promise<void> {
  return new Promise(done => {
    const t0 = performance.now();
    const tick = (now: number) => {
      if (!alive()) return done();
      const t = Math.min(1, Math.max(0, (now - t0) / ms));
      step(easeOut(t));
      if (t < 1) requestAnimationFrame(tick); else done();
    };
    requestAnimationFrame(tick);
  });
}

/**
 * Karte mit Route, Zeichnungen und Reisendem. `arrivedAt`: dieser Ort wurde gerade erreicht –
 * Reisender fährt hin und die Zeichnung färbt sich ein (ohne Bewegung bei „Bewegung reduzieren“).
 */
export function JourneyMap({ journey, progress, view, id, arrivedAt = -1, onPosition, from: before }: {
  journey: JourneyData; progress: JourneyProgress; view: string; id: string; arrivedAt?: number;
  onPosition?: (y: number) => void;
  /** Stand vor der Runde: der Weg zeichnet sich von dort bis `progress` (900 ms, bei „weniger Bewegung“ sofort). */
  from?: JourneyProgress;
}) {
  const box = useRef<HTMLDivElement>(null);
  const shownReached = arrivedAt >= 0 ? arrivedAt : progress.reached;
  const html = useMemo(() => mapSvg(journey, view, id, shownReached), [journey, view, id, shownReached]);
  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    let alive = true;
    const { stops, total, pointAt } = measureStops(journey);
    const done = root.querySelector<SVGPathElement>("[data-done]");
    const boat = root.querySelector<SVGGElement>("[data-boat]");
    const place = (d: number, reached: number) => {
      const pt = pointAt(d);
      done?.setAttribute("stroke-dasharray", `${d} ${total + 1}`);
      if (done) done.style.opacity = d ? "1" : "0";
      if (boat) {
        const who = travellerAt(journey, reached);
        if (boat.dataset.who !== who) { boat.innerHTML = who; boat.dataset.who = who; }
        boat.setAttribute("transform", `translate(${pt.x} ${pt.y - 8}) scale(.92)`);
      }
      return pt;
    };
    // Nicht `onPosition?.(place(…).y)`: Ohne onPosition würde place gar nicht erst aufgerufen, Figur und Weg fehlten
    const setze = (y: number) => onPosition?.(y);
    const target = routeDistance(stops, progress);
    if (before && arrivedAt < 0 && !calm()) {
      const start = routeDistance(stops, before);
      setze(place(start, before.reached).y);
      void animate(900, t => place(start + (target - start) * t, before.reached), () => alive)
        .then(() => { if (alive) place(target, progress.reached); });
      return () => { alive = false; };
    }
    if (arrivedAt < 0 || calm()) {
      setze(place(target, progress.reached).y);
      return () => { alive = false; };
    }
    const from = arrivedAt ? stops[arrivedAt - 1] : 0;
    const port = stops[arrivedAt];
    const circle = root.querySelector(`[data-reveal="${arrivedAt}"]`);
    setze(place(from, arrivedAt).y);
    void (async () => {
      await animate(700, t => place(from + (port - from) * t, arrivedAt), () => alive);
      await animate(650, t => circle?.setAttribute("r", String(REVEAL_RADIUS * t)), () => alive);
      if (alive && target !== port) await animate(300, t => place(port + (target - port) * t, progress.reached), () => alive);
    })();
    return () => { alive = false; };
  }, [html, progress.seen, progress.reached, arrivedAt]);
  // Eigene Zeichnungen aus dem Repo (src/journeys), keine Eingaben von außen
  return <div class="jmap__svg" ref={box} dangerouslySetInnerHTML={{ __html: html }} />;
}
