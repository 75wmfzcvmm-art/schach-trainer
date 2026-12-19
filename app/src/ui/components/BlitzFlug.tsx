/** Blitzflug vom gelösten Feld zum Guthaben oben: Funkenkranz am Feld, Icons im Bogen zum Zähler (Spielgefühl). */
import { useEffect, useRef } from "preact/hooks";
import { BlitzIcon, ruhig } from "./Blitz";

export interface BlitzPunkt { x: number; y: number }

const DAUER_MS = 600;
const ABSTAND_VON_MS = 70;
const ABSTAND_BIS_MS = 35;
const FUNKEN = 8;

/** Startversätze der Icons: erstes bei 0 ms, Abstände von 70 ms auf 35 ms abnehmend. */
export function flugVersatz(anzahl: number): number[] {
  const versatz: number[] = [];
  const luecken = Math.max(1, anzahl - 1);
  let t = 0;
  for (let i = 0; i < anzahl; i++) {
    versatz.push(t);
    if (i < anzahl - 1) t += ABSTAND_VON_MS + (ABSTAND_BIS_MS - ABSTAND_VON_MS) * (i / Math.max(1, luecken - 1));
  }
  return versatz;
}

/**
 * Fliegt `n` Blitz-Icons vom Feld (`from`) zum Zähler (`to`), quadratische Kurve im Bogen, ease-in,
 * 600 ms je Icon, dabei von scale 1.2 auf 0.6. Meldet jedes gelandete Icon über `onLand(i)`, danach einmal `onDone()`.
 * Bei reduzierter Bewegung oder fehlendem Layout (0,0) wird sofort `onDone()` gemeldet, ohne Flug und ohne Funken.
 */
export function BlitzFlug({ n, from, to, onLand, onDone }: {
  n: number;
  from: BlitzPunkt;
  to: BlitzPunkt;
  onLand: (i: number) => void;
  onDone: () => void;
}) {
  const anzahl = Math.min(8, Math.max(3, Math.round(n)));
  const still = ruhig();
  const ungueltig = !from || !to
    || !Number.isFinite(from.x) || !Number.isFinite(from.y)
    || !Number.isFinite(to.x) || !Number.isFinite(to.y)
    || (from.x === 0 && from.y === 0) || (to.x === 0 && to.y === 0);
  const icons = useRef<(HTMLSpanElement | null)[]>([]);
  const landRef = useRef(onLand);
  const doneRef = useRef(onDone);
  landRef.current = onLand;
  doneRef.current = onDone;

  useEffect(() => {
    if (still || ungueltig) {
      doneRef.current();
      return;
    }
    const versatz = flugVersatz(anzahl);
    const gesamt = versatz[anzahl - 1] + DAUER_MS;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const laenge = Math.hypot(dx, dy) || 1;
    const ctrl = {
      x: (from.x + to.x) / 2 + (dx >= 0 ? 1 : -1) * Math.min(56, 24 + laenge * 0.08),
      y: Math.min(from.y, to.y) - Math.max(48, laenge * 0.2),
    };
    let start: number | null = null;
    let raf = 0;
    let aktiv = true;
    const gelandet = new Set<number>();

    const tick = (zeit: number) => {
      if (!aktiv) return;
      if (start === null) start = zeit;
      const t = zeit - start;
      for (let i = 0; i < anzahl; i++) {
        const roh = (t - versatz[i]) / DAUER_MS;
        const p = Math.max(0, Math.min(1, roh));
        const e = p * p; // ease-in: zum Ziel hin schneller
        const el = icons.current[i];
        if (el) {
          const mx = 1 - e;
          const x = mx * mx * from.x + 2 * mx * e * ctrl.x + e * e * to.x;
          const y = mx * mx * from.y + 2 * mx * e * ctrl.y + e * e * to.y;
          const s = 1.2 - 0.6 * e;
          el.style.opacity = roh >= 0 && p < 1 ? "1" : "0";
          el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${s})`;
        }
        if (p >= 1 && !gelandet.has(i)) {
          gelandet.add(i);
          landRef.current(i);
        }
      }
      if (t >= gesamt) {
        for (let i = 0; i < anzahl; i++) {
          if (!gelandet.has(i)) { gelandet.add(i); landRef.current(i); }
        }
        doneRef.current();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      aktiv = false;
      cancelAnimationFrame(raf);
    };
  }, [anzahl, from?.x, from?.y, to?.x, to?.y, still, ungueltig]);

  if (still || ungueltig) return null;

  const funken = Array.from({ length: FUNKEN }, (_, i) => {
    const winkel = (i / FUNKEN) * Math.PI * 2;
    const radius = 18 + (i % 3) * 5; // 18, 23, 28 px
    return { dx: Math.cos(winkel) * radius, dy: Math.sin(winkel) * radius };
  });

  return (
    <>
      <div class="blitz-funken" style={{ left: `${from.x}px`, top: `${from.y}px` }} aria-hidden="true">
        {funken.map((f, i) => (
          <i key={i} style={{ "--dx": `${f.dx.toFixed(1)}px`, "--dy": `${f.dy.toFixed(1)}px` }} />
        ))}
      </div>
      <div class="blitz-flug" aria-hidden="true">
        {Array.from({ length: anzahl }, (_, i) => (
          <span
            key={i}
            ref={el => { icons.current[i] = el; }}
            class="blitz-flug__icon"
            style={{ opacity: 0, transform: `translate3d(${from.x}px, ${from.y}px, 0) translate(-50%, -50%) scale(1.2)` }}
          >
            <BlitzIcon />
          </span>
        ))}
      </div>
    </>
  );
}
