import { signal } from "@preact/signals";
import { X } from "lucide-preact";
import type { ComponentChildren } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { useSheetDrag } from "./sheetGesture";

/** Ausfahren ist schneller als Einfahren (300 ms, siehe base.css). */
export const SHEET_EXIT_MS = 200;

type Phase = "enter" | "open" | "closing";

interface SheetProps { open: boolean; onClose: () => void; title?: string; children: ComponentChildren }

/**
 * Unterseite (Bottom Sheet). Fährt per CSS-Transition ein und aus (unterbrechbar),
 * lässt sich nach unten wegwischen. `onClose` kommt erst, wenn sie ganz draußen ist.
 */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const [mounted, setMounted] = useState(open);
  const [phase, setPhase] = useState<Phase>("enter");
  const sheetRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const phaseRef = useRef<Phase>(phase);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Zustand sofort auch ins DOM schreiben, damit Transition und Gestenende im selben Bild landen.
  const goTo = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
    for (const el of [sheetRef.current, backdropRef.current]) if (el) el.dataset.state = next;
    if (next === "open" && sheetRef.current) sheetRef.current.style.transform = "";
  };
  const slideOut = (after: () => void) => {
    clearTimeout(exitTimer.current);
    goTo("closing");
    exitTimer.current = setTimeout(after, SHEET_EXIT_MS);
  };
  const requestClose = () => {
    if (phaseRef.current === "closing") return;
    slideOut(() => { setMounted(false); onCloseRef.current(); });
  };
  const cancelClose = () => {
    if (phaseRef.current !== "closing") return;
    clearTimeout(exitTimer.current);
    goTo("open");
  };

  // Steuerung von außen über `open`: ausfahren und aushängen bzw. mitten im Ausfahren umkehren.
  useLayoutEffect(() => {
    if (open) {
      clearTimeout(exitTimer.current);
      if (!mounted) { phaseRef.current = "enter"; setPhase("enter"); setMounted(true); }
      else cancelClose();
    } else if (mounted && phaseRef.current !== "closing") {
      slideOut(() => setMounted(false));
    }
  }, [open]);

  // Einfahren: Startlage (unten) festschreiben, dann Zielzustand setzen → Transition läuft.
  useLayoutEffect(() => {
    if (!mounted || phase !== "enter") return;
    sheetRef.current?.getBoundingClientRect();
    goTo("open");
  }, [mounted, phase]);

  useEffect(() => () => clearTimeout(exitTimer.current), []);

  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && requestClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [mounted]);

  const drag = useSheetDrag({ active: mounted, sheet: sheetRef, backdrop: backdropRef, onGrab: cancelClose, onDismiss: requestClose });

  if (!mounted) return null;
  return (
    <>
      <div ref={backdropRef} class="sheet-backdrop" data-state={phase} onClick={requestClose} />
      <div ref={sheetRef} class="sheet" data-state={phase} role="dialog" aria-modal="true" aria-label={title}>
        <div class="sheet__head" {...drag}>
          <div class="sheet__grip" />
          <div class="sheet__bar">
            {title ? <h2 class="title-lg">{title}</h2> : <span />}
            <button type="button" class="icon-btn sheet__close" aria-label="Schließen" onClick={requestClose}><X aria-hidden="true" /></button>
          </div>
        </div>
        {children}
      </div>
    </>
  );
}

const toastText = signal<string | null>(null);
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export function toast(message: string, ms = 2800): void {
  toastText.value = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastText.value = null), ms);
}

export function ToastHost() {
  return toastText.value ? <div class="toast" role="status">{toastText.value}</div> : null;
}

export function Skeleton({ h = 18, w = "100%", r }: { h?: number; w?: number | string; r?: number }) {
  const px = (v?: number | string) => (typeof v === "number" ? `${v}px` : v);
  return <div class="skeleton" style={{ height: px(h), width: px(w), borderRadius: px(r) }} aria-hidden="true" />;
}

export function EmptyState({ icon, title, text, action }: { icon: ComponentChildren; title: string; text?: string; action?: ComponentChildren }) {
  return (
    <div class="empty">
      {icon}
      <h3 class="title-md">{title}</h3>
      {text && <p class="muted">{text}</p>}
      {action}
    </div>
  );
}
