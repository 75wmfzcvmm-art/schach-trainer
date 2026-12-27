import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { currentGuideSteps, goTo, guideArt, guideSteps, selectorOf, type GuideStep } from "../guide";
import { Button } from "./Button";
import { Gambi } from "./Gambi";
import { MiniBoard } from "./MiniBoard";

interface Hole { x: number; y: number; w: number; h: number }

const PAD = 6;
const GAP = 14;
const EDGE = 12;
const find = (sel?: string) => (sel ? document.querySelector<HTMLElement>(sel) : null);
/** So lange wartet ein Schritt auf seine Seite, dann kommt die Karte ohne Ausschnitt. */
const WAIT_MS = 2500;

/** Ausschnitt um das erklärte Element, innerhalb des Bildschirms. */
function measure(sel?: string): Hole | null {
  const r = find(sel)?.getBoundingClientRect();
  if (!r || (r.width === 0 && r.height === 0)) return null;
  const x = Math.max(4, r.left - PAD), y = Math.max(4, r.top - PAD);
  return { x, y, w: Math.min(innerWidth - 4, r.right + PAD) - x, h: Math.min(innerHeight - 4, r.bottom + PAD) - y };
}

/** Text unter die Stelle, sonst darüber. Passt beides nicht (kleines Handy), wird der Ausschnitt gekürzt statt verdeckt. */
function arrange(h: Hole | null, height: number): { top: number; hole: Hole | null } {
  const room = innerHeight - height - EDGE;
  if (!h) return { top: Math.max(EDGE, room / 2), hole: null };
  const end = h.y + h.h;
  if (end + GAP <= room) return { top: end + GAP, hole: h };
  if (h.y - GAP - height >= EDGE) return { top: h.y - GAP - height, hole: h };
  const upper = room - GAP - h.y;                       // Text unten, oberer Teil der Stelle bleibt frei
  const from = Math.max(h.y, EDGE + height + GAP);      // Text oben, unterer Teil bleibt frei
  return upper >= end - from ? { top: room, hole: { ...h, h: Math.max(0, upper) } } : { top: EDGE, hole: { ...h, y: from, h: end - from } };
}

/**
 * Klick-Anleitung (kurz, je Seite oder durch die ganze App, siehe ui/guide.ts): öffnet nacheinander die Seiten, hebt die echten Stellen hervor, Gambi erklärt sie.
 * Tipps gehen nie zur App durch (sonst startet aus Versehen ein Training); ein Tipp auf die helle Stelle blättert weiter.
 */
export function Guide({ onClose, steps: all }: { onClose: () => void; steps?: GuideStep[] }) {
  // einmal beim Start, solange „Heute“ offen ist: Schritte auf „Heute“ ohne Element fallen weg
  const [steps] = useState(() => guideSteps(all ?? currentGuideSteps()));
  const [i, setI] = useState(0);
  const [hole, setHole] = useState<Hole | null>(null);
  const [top, setTop] = useState<number | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const step = steps[i];
  const last = i === steps.length - 1;
  const next = () => (last ? onClose() : setI(i + 1));
  const chapterEnd = () => { let j = i; while (j < steps.length - 1 && steps[j + 1].chapter === step.chapter) j++; return j; };
  const skipChapter = () => { const j = chapterEnd(); if (j >= steps.length - 1) onClose(); else setI(j + 1); };
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useLayoutEffect(() => {
    const sel = selectorOf(step);
    const moved = guideArt.value === "seite" ? false : goTo(step);   // Kapitel einer Seite: die Seite ist schon offen
    let stop = false, frame = 0, frames = 0;
    const place = () => {
      const at = arrange(measure(sel), card.current?.offsetHeight ?? 0);
      setHole(at.hole);
      setTop(at.top);
    };
    const show = () => {
      const el = find(sel);
      el?.closest("details:not([open])")?.setAttribute("open", "");   // zugeklappt lässt sich nichts zeigen
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.top < 0 || r.bottom > innerHeight - 80) el.scrollIntoView?.({ block: r.height > innerHeight * 0.45 ? "start" : "center" });
      }
      place();
      card.current?.focus({ preventScroll: true });
    };
    // Andere Seite: warten, bis sie ihr Element zeigt (Daten laden nach)
    const started = Date.now();
    const wait = () => {
      if (stop) return;
      // nach einem Seitenwechsel zwei Bilder abwarten, sonst findet die Auswahl noch die alte Seite (z. B. .panel--hero auf „Heute“)
      if (++frames > 2 && (!sel || find(sel) || Date.now() - started > WAIT_MS)) { show(); return; }
      frame = requestAnimationFrame(wait);
    };
    if (!moved && (!sel || find(sel))) show();
    else { place(); card.current?.focus({ preventScroll: true }); frame = requestAnimationFrame(wait); }   // erst mittig, dann an die Stelle
    // Bilder und Reisekarten laden nach, das Handy wird gedreht: neu messen
    const seen = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    seen?.observe(document.body);
    if (card.current) seen?.observe(card.current);
    addEventListener("resize", place);
    addEventListener("scroll", place, { passive: true });
    return () => { stop = true; cancelAnimationFrame(frame); seen?.disconnect(); removeEventListener("resize", place); removeEventListener("scroll", place); };
  }, [i]);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onCloseRef.current(); return; }
      if (e.key !== "Tab" || !card.current) return;
      // Fokus bleibt in der Anleitung
      const buttons = [...card.current.querySelectorAll<HTMLElement>("button")];
      const at = buttons.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      buttons[(at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
    };
    addEventListener("keydown", onKey);
    return () => { removeEventListener("keydown", onKey); before?.focus?.({ preventScroll: true }); };
  }, []);

  const inHole = (e: MouseEvent) => hole && e.clientX >= hole.x && e.clientX <= hole.x + hole.w && e.clientY >= hole.y && e.clientY <= hole.y + hole.h;
  const box = hole ? { left: `${hole.x}px`, top: `${hole.y}px`, width: `${hole.w}px`, height: `${hole.h}px` } : undefined;
  return (
    <div class="anleitung" onClick={e => { if (e.target !== card.current && !card.current?.contains(e.target as Node) && inHole(e)) next(); }}>
      {hole ? <div class="anleitung__hole" style={box} /> : <div class="anleitung__scrim" />}
      {hole && <div key={i} class="anleitung__ring" style={box} />}
      <div ref={card} class="anleitung__card" data-ziel={selectorOf(step) ? "ja" : undefined} role="dialog" aria-modal="true" aria-labelledby="anleitung-title" aria-describedby="anleitung-text" tabIndex={-1}
        style={{ top: `${top ?? 0}px`, visibility: top === null ? "hidden" : undefined }}>
        <div class="anleitung__top">
          <span class="faint"><span class="anleitung__chapter">{step.chapter}</span> {steps.length > 1 && <span class="num">{i + 1} von {steps.length}</span>}</span>
          {steps.length > 1 && <button type="button" class="anleitung__skip" aria-label="Anleitung überspringen" onClick={onClose}>Überspringen</button>}
        </div>
        <div class="anleitung__body">
          <Gambi mood={step.mood} size={64} />
          <div>
            <h2 id="anleitung-title" class="anleitung__title">{step.title}</h2>
            <p id="anleitung-text">{step.text}</p>
          </div>
        </div>
        {step.board && <div class="anleitung__board"><MiniBoard moves={["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"]} orientation="white" focus={["c4"]} label="Beispiel: Der Läufer zieht nach c4" size={168} /></div>}
        <div class="anleitung__nav">
          {i > 0 && <Button variant="secondary" onClick={() => setI(i - 1)}>Zurück</Button>}
          <Button variant="primary" class="anleitung__next" onClick={next}>{last ? "Fertig" : "Weiter"}</Button>
        </div>
        {chapterEnd() > i && chapterEnd() < steps.length - 1 && <button type="button" class="anleitung__kapitel" onClick={skipChapter}>Kapitel überspringen</button>}
      </div>
    </div>
  );
}
