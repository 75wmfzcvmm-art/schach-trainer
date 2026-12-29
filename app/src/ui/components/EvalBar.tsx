import type { Side } from "../../core/types";

/** Senkrechter Bewertungsbalken; Weiß unten, wenn das Brett aus Sicht von Weiß gezeigt wird. */
/** text: kurz im Balken; label: ausgeschrieben für Bildschirmleser (nennt bei Matt die Seite). */
export function EvalBar({ whiteWin, text, label, orientation, horizontal }: { whiteWin: number; text: string; label?: string; orientation: Side; horizontal?: boolean }) {
  const pct = Math.round(Math.max(0.02, Math.min(0.98, whiteWin)) * 100);
  if (horizontal) {
    // Waagrechter Streifen über dem Brett: Weiß auf der Seite, auf der Weiß sitzt (links bei Weiß unten)
    return (
      <div class={`eval-hbar ${orientation === "black" ? "eval-hbar--flip" : ""}`} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label ?? `Bewertung ${text}`}>
        <div class="eval-hbar__white" style={{ transform: `scaleX(${pct / 100})` }} />
        <span class={`eval-hbar__text ${whiteWin >= 0.5 ? "" : "eval-hbar__text--dunkel"}`}>{text}</span>
      </div>
    );
  }
  return (
    <div class={`eval-bar ${orientation === "black" ? "eval-bar--flip" : ""}`} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label ?? `Bewertung ${text}`}>
      <div class="eval-bar__white" style={{ transform: `scaleY(${pct / 100})` }} />
      <span class={`eval-bar__text ${whiteWin >= 0.5 ? "eval-bar__text--white" : ""}`}>{text}</span>
    </div>
  );
}
