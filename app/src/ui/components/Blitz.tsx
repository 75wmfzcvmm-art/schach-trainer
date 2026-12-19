/** Blitz-Symbol und Blitz-Zahlen. Der Blitz steht nur für Guthaben und gesammelte Blitze, nie für die Serie. */
import { useEffect, useRef } from "preact/hooks";

export const zahl = (n: number) => n.toLocaleString("de-DE", { useGrouping: "always" } as Intl.NumberFormatOptions);

export function BlitzIcon({ size }: { size?: number }) {
  return (
    <svg class="blitz-icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path d="M13.5 1.5L4 14h6.5L9.5 22.5 20 9.5h-7z" fill="var(--brass)" stroke="var(--brass-deep)" stroke-width="1.6" stroke-linejoin="round" />
    </svg>
  );
}

/** „⚡ 1.240“ mit vorgelesenem Wort „Blitze“. `gesprochen` überschreibt den vorgelesenen Wert (z. B. Endwert beim Hochzählen). */
export function BlitzZahl({ n, gesprochen, label = "Blitze", class: cls = "" }: { n: number; gesprochen?: number; label?: string; class?: string }) {
  return <span class={`blitz num ${cls}`} role="img" aria-label={`${zahl(gesprochen ?? n)} ${label}`}><BlitzIcon />{zahl(n)}</span>;
}

export const ruhig = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Serien-Rahmen um das Brett (Entwurf animation.html): lädt sich mit jeder richtigen Karte auf, 10 Karten sind eine volle Runde.
 * Bei 5 und jeder vollen Zehn kurzer Puls und Ruf „N in Folge!“.
 */
export function SerieRahmen({ serie }: { serie: number }) {
  const ruf = useRef<HTMLDivElement>(null);
  const puls = useRef<HTMLDivElement>(null);
  const vorher = useRef(serie);
  useEffect(() => {
    const alt = vorher.current;
    vorher.current = serie;
    if (serie <= alt || !(serie === 5 || (serie > 0 && serie % 10 === 0))) return;
    const r = ruf.current, p = puls.current;
    if (!r || !p || typeof r.animate !== "function") return;
    const still = ruhig();
    r.animate([
      { opacity: 0, transform: still ? "none" : "scale(.9)", easing: "cubic-bezier(.34,1.56,.64,1)" },
      { opacity: 1, transform: "none", offset: 0.2 },
      { opacity: 1, transform: "none", offset: 0.8 },
      { opacity: 0, transform: still ? "none" : "scale(.97)" },
    ], { duration: 1100 });
    p.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 800 });
  }, [serie]);
  const rest = serie ? 100 - Math.min(serie, 10) * 10 : 101;
  return (
    <>
      <svg class={`serie-rahmen${serie ? "" : " serie-rahmen--leer"}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <rect class="serie-rahmen__glut" x="0.9" y="0.9" width="98.2" height="98.2" pathLength="100" style={{ strokeDashoffset: rest }} />
        <rect class="serie-rahmen__glut serie-rahmen__kern" x="0.9" y="0.9" width="98.2" height="98.2" pathLength="100" style={{ strokeDashoffset: rest }} />
      </svg>
      <div class="serie-puls" ref={puls} aria-hidden="true" />
      <div class="serie-ruf" ref={ruf} aria-hidden="true"><div>{serie} in Folge!</div></div>
    </>
  );
}

/** „+N“ über dem Zielfeld, fliegt kurz hoch und verschwindet. square: Spalte/Zeile 0–7 aus Sicht des Bretts. */
export function BlitzPlus({ n, col, row }: { n: number; col: number; row: number }) {
  return (
    <div class="blitz-plus num" aria-hidden="true" style={{ left: `${Math.min(84, Math.max(2, col * 12.5 - 2))}%`, top: `${Math.max(0, (row - 1) * 12.5)}%` }}>
      <BlitzIcon />+{zahl(n)}
    </div>
  );
}
