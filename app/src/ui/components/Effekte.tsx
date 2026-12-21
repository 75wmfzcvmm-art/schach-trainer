/** Spieleffekte im Stil Candy Crush / Block Blast: Konfetti, Serien-Feier und goldener Ring. */
import { useMemo } from "preact/hooks";

const ruhig = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Farben ausschließlich aus theme/tokens.css. */
const FARBEN = [
  "var(--brass)",
  "var(--mint)",
  "var(--sky)",
  "var(--coral)",
  "var(--brass-deep)",
  "var(--mint-deep)",
  "var(--sky-deep)",
];

interface Teilchen {
  x: number;
  y: number;
  dx: number;
  dy: number;
  rot: number;
  delay: number;
  dauer: number;
  breite: number;
  hoehe: number;
  farbe: string;
}

export interface KonfettiProps {
  count: number;
  originX: number;
  originY: number;
  /** Regen von oben über die ganze Breite statt Stoß aus einem Punkt. */
  regen?: boolean;
  /** Breite des Regens (Standard: Fensterbreite). */
  streuung?: number;
}

/**
 * Konfetti aus CSS-Variablen (--dx --dy --rot --delay): ein Stoß aus (originX, originY)
 * oder ein Regen von oben über die Bildschirmbreite. Bei reduzierter Bewegung: nichts.
 */
export function Konfetti({ count, originX, originY, regen = false, streuung }: KonfettiProps) {
  const teilchen = useMemo<Teilchen[]>(() => {
    const anzahl = Math.max(0, Math.round(count));
    const breite = streuung ?? (typeof window !== "undefined" ? window.innerWidth : 390);
    const hoehe = typeof window !== "undefined" ? window.innerHeight : 780;
    return Array.from({ length: anzahl }, () => {
      const farbe = FARBEN[Math.floor(Math.random() * FARBEN.length)];
      const w = 5 + Math.random() * 5;
      const h = 8 + Math.random() * 7;
      const rot = (Math.random() - 0.5) * 900;
      if (regen) {
        return {
          x: originX + Math.random() * Math.max(0, breite),
          y: originY,
          dx: (Math.random() - 0.5) * 80,
          dy: hoehe * (0.8 + Math.random() * 0.35),
          rot,
          delay: Math.random() * 350,
          dauer: 1200 + Math.random() * 600,
          breite: w,
          hoehe: h,
          farbe,
        };
      }
      const winkel = Math.random() * Math.PI * 2;
      const kraft = 55 + Math.random() * 105;
      const vx = Math.cos(winkel) * kraft;
      const vy = Math.sin(winkel) * kraft - 35;
      const fall = 95 + Math.random() * 80;
      return {
        x: originX,
        y: originY,
        dx: vx,
        dy: Math.max(18, vy + fall),
        rot,
        delay: Math.random() * 80,
        dauer: 900 + Math.random() * 400,
        breite: w,
        hoehe: h,
        farbe,
      };
    });
  }, [count, originX, originY, regen, streuung]);

  if (ruhig()) return null;

  return (
    <div class={`konfetti${regen ? " konfetti--regen" : ""}`} aria-hidden="true">
      {teilchen.map((t, i) => (
        <i
          key={i}
          class="konfetti__teil"
          style={{
            left: `${t.x}px`,
            top: `${t.y}px`,
            width: `${t.breite.toFixed(1)}px`,
            height: `${t.hoehe.toFixed(1)}px`,
            background: t.farbe,
            "--dx": `${t.dx.toFixed(1)}px`,
            "--dy": `${t.dy.toFixed(1)}px`,
            "--rot": `${Math.round(t.rot)}deg`,
            "--delay": `${Math.round(t.delay)}ms`,
            "--dur": `${Math.round(t.dauer)}ms`,
          }}
        />
      ))}
    </div>
  );
}

/** Großer Schriftzug „×N Serie!“ mit goldenem Strahlenkranz und Konfetti-Stoß aus der Brettmitte. */
export function SerieFeier({ serie, originX, originY }: { serie: number; originX: number; originY: number }) {
  return (
    <>
      <div class="serie-feier" style={{ left: `${originX}px`, top: `${originY}px` }} aria-hidden="true">
        <span class="serie-feier__kranz" />
        <span class="serie-feier__text">×{serie} Serie!</span>
      </div>
      <Konfetti count={24} originX={originX} originY={originY} />
    </>
  );
}

/** Goldener Ring, der vom Zielfeld aus pulsiert, dazu eine leise Welle über das ganze Brett (innerhalb .train__brett). */
export function RichtigRing({ col, row }: { col: number; row: number }) {
  const style = { left: `${(col + 0.5) * 12.5}%`, top: `${(row + 0.5) * 12.5}%` };
  return (
    <>
      <span class="richtig-ring" aria-hidden="true" style={style} />
      <span class="richtig-welle" aria-hidden="true" style={style} />
    </>
  );
}
