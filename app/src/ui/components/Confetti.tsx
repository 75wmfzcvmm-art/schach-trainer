import { useEffect, useRef } from "preact/hooks";

const COLORS = ["#f2b544", "#36d399", "#5aaeff", "#ff6b6b", "#ffd166"];

/** Volle Länge eines Konfetti-Regens in Bildern (~1,8 s bei 60 Hz). */
const FULL_FRAMES = 110;
const FULL_COUNT = 90;

interface ConfettiProps {
  /** Dauer in Bildern (kürzer für einen kleinen Stoß). */
  frames?: number;
  /** Anzahl der Schnipsel. */
  count?: number;
}

/** Dezentes Konfetti; entfällt bei „Bewegung reduzieren“. */
export function Confetti({ frames = FULL_FRAMES, count = FULL_COUNT }: ConfettiProps = {}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext?.("2d");
    if (!canvas || !ctx || matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const w = (canvas.width = canvas.offsetWidth * devicePixelRatio);
    const h = (canvas.height = canvas.offsetHeight * devicePixelRatio);
    const parts = Array.from({ length: count }, () => ({
      x: w / 2 + (Math.random() - 0.5) * w * 0.3, y: h * 0.35,
      vx: (Math.random() - 0.5) * 14 * devicePixelRatio, vy: (-Math.random() * 14 - 6) * devicePixelRatio,
      r: (Math.random() * 4 + 3) * devicePixelRatio, c: COLORS[Math.floor(Math.random() * COLORS.length)],
      a: Math.random() * Math.PI, va: (Math.random() - 0.5) * 0.3,
    }));
    let frame = 0;
    let id = 0;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.vy += 0.45 * devicePixelRatio; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.a += p.va;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
        ctx.globalAlpha = Math.max(0, 1 - frame / frames);
        ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      }
      if (++frame < frames) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas class="confetti" ref={ref} aria-hidden="true" />;
}
