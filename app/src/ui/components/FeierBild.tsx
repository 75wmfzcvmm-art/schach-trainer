/** Zeichnungen für die Feiern im Training: Stern, Band, Serien-Siegel, Strahlen und Funken. Farben: `--feier-*` in tokens.css. */
import type { ComponentChildren } from "preact";
import { useMemo } from "preact/hooks";
import { ruhig } from "./Blitz";

const punkte = (n: number, aussen: number, innen: number, cx = 50, cy = 50) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2, r = i % 2 ? innen : aussen;
    return [+(cx + r * Math.cos(a)).toFixed(2), +(cy + r * Math.sin(a)).toFixed(2)] as const;
  });
const pfad = (p: readonly (readonly [number, number])[]) => `M${p.map(q => q.join(" ")).join("L")}Z`;

const ECKEN = punkte(5, 38, 20, 50, 51);
const STERN = pfad(ECKEN);
const MULDE = pfad(punkte(5, 43, 23, 50, 51));
/** Schattenseiten der fünf Zacken: geben dem Stern Kanten wie geschliffen. */
const FACETTEN = ECKEN.filter((_, i) => i % 2 === 0).map((p, i) => pfad([p, ECKEN[i * 2 + 1], [50, 51]])).join("");

/** Goldener Stern, geschliffen und mit dicker Unterkante; `leer`: nur die Mulde. */
export function Stern({ leer = false }: { leer?: boolean }) {
  if (leer) return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d={MULDE} fill="var(--feier-mulde)" stroke="var(--feier-mulde-rand)" stroke-width="3" stroke-linejoin="round" />
    </svg>
  );
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs><linearGradient id="feier-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--feier-gold-1)" /><stop offset="1" stop-color="var(--feier-gold-2)" /></linearGradient></defs>
      <path d={STERN} transform="translate(0 5)" fill="var(--feier-gold-rand)" stroke="var(--feier-gold-rand)" stroke-width="17" stroke-linejoin="round" />
      <path d={STERN} fill="var(--feier-gold-rand)" stroke="var(--feier-gold-rand)" stroke-width="17" stroke-linejoin="round" />
      <path d={STERN} fill="url(#feier-gold)" stroke="url(#feier-gold)" stroke-width="9" stroke-linejoin="round" />
      <path d={FACETTEN} fill="var(--feier-gold-3)" opacity="0.55" />
      <path d="M39 33 L46 19" stroke="var(--feier-glanz)" stroke-width="6" stroke-linecap="round" />
      <circle cx="35.5" cy="40" r="3" fill="var(--feier-glanz)" />
    </svg>
  );
}

/** Band mit umgeschlagenen Enden und einem Wort. */
export function Band({ children }: { children: ComponentChildren }) {
  return (
    <svg viewBox="0 0 240 64" aria-hidden="true">
      <path d="M4 20 H46 V60 H4 L16 40 Z M236 20 H194 V60 H236 L224 40 Z" fill="var(--band-tief)" />
      <path d="M28 50 L46 50 V60 Z M212 50 L194 50 V60 Z" fill="var(--band-falte)" />
      <rect x="28" y="6" width="184" height="46" rx="7" fill="var(--band-tief)" />
      <rect x="28" y="4" width="184" height="43" rx="7" fill="var(--band)" />
      <rect x="33" y="8" width="174" height="2.5" rx="1.25" fill="var(--feier-glanz)" opacity="0.45" />
      <text x="120" y="35.5" text-anchor="middle" class="feier-wort">{children}</text>
    </svg>
  );
}

const ZACKEN = pfad(punkte(14, 47, 41));

/** Rundes Siegel mit Zackenrand, hinter der Serienzahl. */
export function SerienSiegel() {
  return (
    <svg viewBox="0 0 100 104" aria-hidden="true">
      <defs>
        <linearGradient id="feier-rand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--feier-gold-1)" /><stop offset="1" stop-color="var(--feier-gold-3)" /></linearGradient>
        <linearGradient id="feier-violett" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--feier-serie-1)" /><stop offset="1" stop-color="var(--feier-serie-2)" /></linearGradient>
      </defs>
      <path d={ZACKEN} transform="translate(0 4)" fill="var(--feier-gold-rand)" stroke="var(--feier-gold-rand)" stroke-width="4" stroke-linejoin="round" />
      <path d={ZACKEN} fill="url(#feier-rand)" stroke="var(--feier-gold-rand)" stroke-width="2" stroke-linejoin="round" />
      <circle cx="50" cy="50" r="36.5" fill="var(--feier-gold-rand)" />
      <circle cx="50" cy="51" r="35" fill="url(#feier-violett)" />
      <path d="M18 47 A32.5 32.5 0 0 1 82 47 C68 38 32 38 18 47 Z" fill="var(--feier-glanz)" opacity="0.2" />
    </svg>
  );
}

/** „×N“ als dicke goldene Zahl mit Unterkante. */
export function SerienZahl({ serie }: { serie: number }) {
  const text = `×${serie}`;
  const groesse = text.length <= 2 ? 104 : text.length === 3 ? 92 : 72;
  const y = 60 + groesse * 0.35;
  return (
    <svg viewBox="0 0 200 120" aria-hidden="true">
      <defs><linearGradient id="feier-zahl" gradientUnits="userSpaceOnUse" x1="0" y1={y - groesse * 0.72} x2="0" y2={y}><stop offset="0.1" stop-color="var(--feier-glanz)" /><stop offset="0.5" stop-color="var(--feier-gold-1)" /><stop offset="1" stop-color="var(--feier-gold-2)" /></linearGradient></defs>
      <g class="feier-zahl" font-size={groesse} text-anchor="middle">
        <text x="100" y={y + 6} class="feier-zahl__rand">{text}</text>
        <text x="100" y={y} class="feier-zahl__rand">{text}</text>
        <text x="100" y={y} fill="url(#feier-zahl)">{text}</text>
      </g>
    </svg>
  );
}

const STRAHLEN = Array.from({ length: 9 }, (_, i) => {
  const a = (i * 40 * Math.PI) / 180, b = ((i % 3 === 0 ? 8 : 5) * Math.PI) / 180, r = i % 2 ? 84 : 98;
  const p = (w: number) => `${(100 + r * Math.cos(w)).toFixed(1)} ${(100 + r * Math.sin(w)).toFixed(1)}`;
  return `M100 100L${p(a - b)}L${p(a + b)}Z`;
}).join("");

/** Weicher Schein, auf Wunsch mit wenigen, nach außen verblassenden Strahlen. */
export function Schein({ strahlen }: { strahlen: boolean }) {
  return (
    <span class="feier__schein">
      {strahlen && (
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <defs><radialGradient id="feier-strahl" gradientUnits="userSpaceOnUse" cx="100" cy="100" r="98"><stop offset="0.2" stop-color="var(--feier-gold-1)" stop-opacity="0.95" /><stop offset="1" stop-color="var(--feier-gold-1)" stop-opacity="0" /></radialGradient></defs>
          <path d={STRAHLEN} fill="url(#feier-strahl)" />
        </svg>
      )}
    </span>
  );
}

const FUNKE = "M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z";

/** Funken, die beim Aufschlag wegspritzen und dabei kleiner werden. Wege in Prozent der eigenen Bühne. */
export function Funken({ anzahl, ab, weite = 100 }: { anzahl: number; ab: number; weite?: number }) {
  const teile = useMemo(() => Array.from({ length: anzahl }, (_, i) => {
    const winkel = ((i + (Math.random() - 0.5) * 0.7) / anzahl) * Math.PI * 2 - Math.PI / 2;
    const weit = weite * (0.62 + Math.random() * 0.5);
    return { x: Math.cos(winkel) * weit, y: Math.sin(winkel) * weit, groesse: i % 3 === 0 ? 20 : i % 3 === 1 ? 12 : 8, stern: i % 3 !== 2, ms: 420 + Math.random() * 260 };
  }), [anzahl, weite]);
  if (ruhig()) return null;
  return (
    <>
      {teile.map((t, i) => (
        <span key={i} class="feier__funke" style={{ "--x": `${t.x.toFixed(1)}%`, "--y": `${t.y.toFixed(1)}%`, "--ab": `${ab}ms`, "--dauer": `${Math.round(t.ms)}ms` } as Record<string, string>}>
          <svg viewBox="0 0 20 20" style={{ width: `${t.groesse}%` }} aria-hidden="true">
            {t.stern ? <path d={FUNKE} fill={i % 2 ? "var(--feier-glanz)" : "var(--feier-gold-1)"} /> : <circle cx="10" cy="10" r="9" fill="var(--feier-gold-2)" />}
          </svg>
        </span>
      ))}
    </>
  );
}
