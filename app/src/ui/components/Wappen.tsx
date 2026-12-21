/** Eigene Wappen: Liga-Stufen (Holz bis Diamant), Fallen-Siegel und Seiten-Siegel im Sammelalbum. Reines SVG, keine Bilddateien. */

const TIERS = [
  { name: "Holz", rim: ["#d9a36a", "#7a4b22"], face: ["#b9824a", "#8a5a2c"], ink: "#4b2c10", glow: "#e6b98a" },
  { name: "Bronze", rim: ["#f0a768", "#9a4f1e"], face: ["#d0813f", "#a65a24"], ink: "#4d2108", glow: "#f6c08f" },
  { name: "Silber", rim: ["#f4f7fb", "#8d9aab"], face: ["#c9d3df", "#97a5b6"], ink: "#344457", glow: "#ffffff" },
  { name: "Gold", rim: ["#ffe58a", "#b9801a"], face: ["#f2bd3d", "#d79a1a"], ink: "#5a3a00", glow: "#fff1b3" },
  { name: "Diamant", rim: ["#d4f5ff", "#3a8fc2"], face: ["#78d5ff", "#3aa4de"], ink: "#0c3b5c", glow: "#ffffff" },
] as const;

/** Schildform, oben leicht gewölbt, unten spitz (Maße im 64×72-Feld). */
const SCHILD = "M32 3 C42 8 52 8 59 7 V36 C59 52 47 64 32 70 C17 64 5 52 5 36 V7 C12 8 22 8 32 3 Z";
const INNEN = "M32 9 C40 13 48 13 54 12.5 V36 C54 49 44 59 32 64.5 C20 59 10 49 10 36 V12.5 C16 13 24 13 32 9 Z";

function Zeichen({ tier, ink }: { tier: number; ink: string }) {
  const p = { fill: "none", stroke: ink, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" } as const;
  switch (tier) {
    case 0: // Holz: drei Bretter
      return <g {...p} stroke-width={3.5}><path d="M23 24v26M32 22v30M41 24v26" /><path d="M20 34h24M20 44h24" stroke-width={2} opacity=".55" /></g>;
    case 1: // Bronze: ein Winkel
      return <g {...p}><path d="M21 46l11-12 11 12" /></g>;
    case 2: // Silber: zwei Winkel
      return <g {...p}><path d="M21 34l11-10 11 10" /><path d="M21 46l11-10 11 10" /></g>;
    case 3: // Gold: Krone
      return <g fill={ink}><path d="M20 47l-2-19 9 9 5-12 5 12 9-9-2 19z" /><rect x="20" y="49" width="24" height="4" rx="1.5" /></g>;
    default: // Diamant: Edelstein
      return <g {...p} stroke-width={2.6}><path d="M23 29h18l5 7-14 17-14-17z" fill={ink} fill-opacity=".22" /><path d="M18 36h28M27 29l5 24 5-24M32 29l-5 7M32 29l5 7" /></g>;
  }
}

/** Wappen einer Liga-Stufe 0–4 (Holz, Bronze, Silber, Gold, Diamant). */
export function LigaWappen({ tier, size = 48, ...rest }: { tier: number; size?: number; class?: string }) {
  const t = Math.max(0, Math.min(TIERS.length - 1, tier));
  const c = TIERS[t];
  const id = `lw${t}`;
  return (
    <svg viewBox="0 0 64 72" width={size} height={size * 72 / 64} role="img" aria-label={`Wappen ${c.name}`} {...rest}>
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color={c.rim[0]} /><stop offset="1" stop-color={c.rim[1]} /></linearGradient>
        <linearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7" /><stop offset=".5" stop-color="#fff" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity=".28" /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={c.face[0]} /><stop offset="1" stop-color={c.face[1]} /></linearGradient>
      </defs>
      <path d={SCHILD} fill={`url(#${id}r)`} />
      <path d={INNEN} fill={`url(#${id}f)`} />
      <path d="M12 14c8 1 15 0 20-3 5 3 12 4 20 3v9c-14 3-27 3-40 0z" fill={c.glow} opacity=".28" />
      <g transform="translate(0 1.4)" opacity=".38"><Zeichen tier={t} ink={c.glow} /></g>
      <Zeichen tier={t} ink={c.ink} />
      <path d={INNEN} fill="none" stroke={`url(#${id}k)`} stroke-width="1.4" />
      <path d={SCHILD} fill="none" stroke={c.rim[1]} stroke-opacity=".55" stroke-width="1.2" />
    </svg>
  );
}

/** Siegel für eine gemeisterte Falle: goldener Ring, Bauer und kleiner Schnappfunke. */
export function FallenSiegel({ size = 56, ...rest }: { size?: number; class?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" {...rest}>
      <defs>
        <linearGradient id="fsr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe58a" /><stop offset="1" stop-color="#b9801a" /></linearGradient>
        <radialGradient id="fsf" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#2d4a78" /><stop offset="1" stop-color="#14233f" /></radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#fsr)" />
      <circle cx="32" cy="32" r="25" fill="url(#fsf)" />
      <path d="M32 14a6 6 0 0 1 3.6 10.8c2.2 1.2 3.4 3 3.4 5.2 0 1.7-.8 3.2-2.3 4.4L40 42H24l3.3-7.6C25.8 33.2 25 31.700 25 30c0-2.200 1.200-4 3.400-5.200A6 6 0 0 1 32 14z" fill="#ffe08a" />
      <rect x="21" y="44" width="22" height="4.500" rx="2" fill="#ffe08a" />
      <path d="M47 15l1.800 4.200 4.200 1.800-4.200 1.800L47 27l-1.800-4.200L41 21l4.200-1.800z" fill="#fff6cf" />
    </svg>
  );
}

/** Siegel für eine komplette Albumseite: Band mit Haken. */
export function SeitenSiegel({ size = 22, ...rest }: { size?: number; class?: string }) {
  return (
    <svg viewBox="0 0 48 56" width={size} height={size * 56 / 48} aria-hidden="true" {...rest}>
      <defs><linearGradient id="ssr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe58a" /><stop offset="1" stop-color="#c98d1d" /></linearGradient></defs>
      <path d="M14 36l-6 18 10-5 6 6 4-17zM34 36l6 18-10-5-6 6-4-17z" fill="#d94b4b" />
      <path d="M24 2l5 3.600 6-.200 1.800 5.800 5 3.400-2 5.600 2 5.600-5 3.400-1.800 5.800-6-.2L24 43l-5-3.600-6 .2-1.800-5.800-5-3.400 2-5.600-2-5.600 5-3.400L13 5.400l6 .2z" fill="url(#ssr)" />
      <path d="M15.500 23.500l5.500 5.500 11-11.500" fill="none" stroke="#5a3a00" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}
