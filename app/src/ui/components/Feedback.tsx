import { signal } from "@preact/signals";
import type { ComponentChildren } from "preact";
import { useEffect } from "preact/hooks";

/** Unterseite (Bottom Sheet). */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ComponentChildren }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div class="sheet-backdrop" onClick={onClose} />
      <div class="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div class="sheet__grip" />
        {title && <h2 class="title-lg" style={{ marginBottom: "12px" }}>{title}</h2>}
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
