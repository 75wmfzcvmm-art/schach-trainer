import { useEffect, useRef } from "preact/hooks";

/** Wischen schließt, wenn mehr als dieser Anteil der Höhe gezogen wurde … */
export const DISMISS_RATIO = 0.25;
/** … oder der Finger beim Loslassen schneller als das war (px/ms). */
export const DISMISS_VELOCITY = 0.11;
/** Nur die letzten Millisekunden vor dem Loslassen zählen für die Geschwindigkeit. */
const VELOCITY_WINDOW_MS = 100;
/** Größter Weg nach oben (px), den das Gummiband zulässt. */
const RUBBER_MAX = 64;
const RUBBER_FACTOR = 0.55;

interface Sample { y: number; t: number }
interface Drag { id: number | "touch"; startY: number; base: number; height: number; offset: number; samples: Sample[] }

export interface SheetDragOptions {
  active: boolean;
  sheet: { current: HTMLElement | null };
  backdrop: { current: HTMLElement | null };
  /** Finger setzt auf: ein laufendes Ausfahren wird abgefangen. */
  onGrab: () => void;
  /** Wischen war weit oder schnell genug. */
  onDismiss: () => void;
}

export interface SheetDragHandlers {
  onPointerDown: (e: PointerEvent) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerUp: (e: PointerEvent) => void;
  onPointerCancel: (e: PointerEvent) => void;
}

/** Widerstand jenseits des Anschlags: wächst immer langsamer, nie über `max`. */
export function rubberBand(overshoot: number, max = RUBBER_MAX): number {
  return (1 - 1 / ((overshoot * RUBBER_FACTOR) / max + 1)) * max;
}

export function releaseVelocity(samples: readonly Sample[], now: number): number {
  const recent = samples.filter(s => now - s.t <= VELOCITY_WINDOW_MS);
  if (recent.length < 2) return 0;
  const first = recent[0];
  const last = recent[recent.length - 1];
  const dt = last.t - first.t;
  return dt > 0 ? (last.y - first.y) / dt : 0;
}

export function shouldDismiss(offset: number, velocity: number, height: number): boolean {
  return offset > 0 && (offset > height * DISMISS_RATIO || velocity > DISMISS_VELOCITY);
}

/** Aktuelle senkrechte Verschiebung, auch mitten in einer laufenden Transition. */
function currentOffset(el: HTMLElement): number {
  const m = /matrix(3d)?\(([^)]+)\)/.exec(getComputedStyle(el).transform || "");
  if (!m) return 0;
  const values = m[2].split(",").map(Number);
  return (m[1] ? values[13] : values[5]) || 0;
}

const prefersReducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const isInteractive = (t: EventTarget | null) => t instanceof Element && !!t.closest("button, a, input, select, textarea");
const inHead = (t: EventTarget | null) => t instanceof Element && !!t.closest(".sheet__head");

/**
 * Wischen nach unten an einer Unterseite. Während der Finger liegt, folgt die Seite 1:1
 * (transform direkt am Element, kein State pro Bild); danach übernehmen CSS-Transitionen.
 * Griff/Kopf: Pointer-Events mit Capture. Inhalt: Touch-Events, nur wenn ganz oben gescrollt.
 */
function createGesture(opts: () => SheetDragOptions) {
  let drag: Drag | null = null;

  const apply = (d: Drag) => {
    const { sheet, backdrop } = opts();
    if (sheet.current) sheet.current.style.transform = `translate3d(0, ${d.offset}px, 0)`;
    if (backdrop.current) backdrop.current.style.opacity = String(Math.min(1, Math.max(0, 1 - d.offset / d.height)));
  };

  const begin = (y: number, id: Drag["id"]) => {
    const { sheet, backdrop, onGrab } = opts();
    const el = sheet.current;
    if (!el) return;
    const base = currentOffset(el);
    onGrab();
    drag = { id, startY: y, base, height: el.getBoundingClientRect().height || el.offsetHeight || 1, offset: base, samples: [{ y, t: performance.now() }] };
    el.dataset.gesture = "drag";
    if (backdrop.current) backdrop.current.dataset.gesture = "drag";
    apply(drag);
  };

  const move = (y: number) => {
    if (!drag) return;
    const raw = drag.base + (y - drag.startY);
    drag.offset = raw >= 0 ? raw : -rubberBand(-raw);
    drag.samples = [...drag.samples.slice(-9), { y, t: performance.now() }];
    apply(drag);
  };

  const end = (cancelled: boolean) => {
    const d = drag;
    drag = null;
    const { sheet, backdrop, onDismiss } = opts();
    const el = sheet.current;
    if (!d || !el) return;
    const now = performance.now();
    const velocity = releaseVelocity(d.samples, now);
    if (backdrop.current) backdrop.current.style.opacity = "";
    if (!cancelled && shouldDismiss(d.offset, velocity, d.height)) {
      // Bei „Bewegung reduzieren“ bleibt die Seite stehen, wo der Finger sie ließ, und blendet aus.
      if (!prefersReducedMotion()) el.style.transform = "";
      delete el.dataset.gesture;
      if (backdrop.current) delete backdrop.current.dataset.gesture;
      onDismiss();
      return;
    }
    el.dataset.gesture = "release";
    if (backdrop.current) backdrop.current.dataset.gesture = "release";
    el.style.transform = "";
  };

  const pointer: SheetDragHandlers = {
    onPointerDown(e) {
      if (drag || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0) || isInteractive(e.target)) return;
      try { (e.currentTarget as Element | null)?.setPointerCapture?.(e.pointerId); } catch { /* Zeiger schon weg */ }
      begin(e.clientY, e.pointerId);
    },
    onPointerMove(e) { if (drag?.id === e.pointerId) move(e.clientY); },
    onPointerUp(e) { if (drag?.id === e.pointerId) end(false); },
    onPointerCancel(e) { if (drag?.id === e.pointerId) end(true); },
  };

  /** Inhalt: zieht nur mit, wenn er ganz oben steht und der Finger nach unten geht. */
  const bindTouch = (el: HTMLElement) => {
    let pendingY: number | null = null;
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        pendingY = null;
        if (drag?.id === "touch") end(true);
        return;
      }
      pendingY = inHead(e.target) || isInteractive(e.target) ? null : e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      if (drag?.id === "touch") { e.preventDefault(); move(y); return; }
      if (pendingY === null || y === pendingY) return;
      if (y < pendingY || el.scrollTop > 0) { pendingY = null; return; } // normal scrollen
      e.preventDefault();
      begin(pendingY, "touch");
      move(y);
      pendingY = null;
    };
    const onEnd = () => { pendingY = null; if (drag?.id === "touch") end(false); };
    const onCancel = () => { pendingY = null; if (drag?.id === "touch") end(true); };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onCancel);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onCancel);
    };
  };

  return { pointer, bindTouch };
}

export function useSheetDrag(opts: SheetDragOptions): SheetDragHandlers {
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const gesture = useRef<ReturnType<typeof createGesture> | null>(null);
  if (!gesture.current) gesture.current = createGesture(() => optsRef.current);
  useEffect(() => {
    const el = opts.sheet.current;
    return opts.active && el ? gesture.current!.bindTouch(el) : undefined;
  }, [opts.active]);
  return gesture.current.pointer;
}
