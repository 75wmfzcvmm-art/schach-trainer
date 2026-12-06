/** Farbenfrohe Personen, die jeweils eine Eröffnung erklären (eigene Entwürfe, keine Karikaturen). */
import type { JSX } from "preact";
import { useState } from "preact/hooks";
import type { Side } from "../../core/types";

type Key = "luca" | "rosa" | "amelie" | "karl" | "oliver" | "ada" | "ida" | "fiona" | "sophie" | "mila" | "erik" | "arjun";

export const PERSONA_OF: Record<string, Key> = {
  "italian-game-white": "luca", "italian-game-black": "luca",
  "sicilian-defense-alapin-variation-white": "rosa", "sicilian-defense-black": "rosa",
  "french-defense-advance-variation-white": "amelie", "french-defense-black": "amelie",
  "caro-kann-defense-advance-variation-white": "karl", "caro-kann-defense-black": "karl",
  "london-system-white": "oliver",
  "queens-gambit-white": "ada",
  "queens-gambit-declined-black": "ida",
  "scotch-game-white": "fiona",
  "vienna-game-white": "sophie",
  "slav-defense-black": "mila",
  "scandinavian-defense-black": "erik",
  "kings-indian-defense-black": "arjun",
};

interface Persona { name: string; bg: string; skin: string; shirt: string }
export const PERSONAS: Record<Key, Persona> = {
  luca: { name: "Luca", bg: "#f07c55", skin: "#f1c19a", shirt: "#f7f3ea" },
  rosa: { name: "Rosa", bg: "#3fa7e0", skin: "#d9a273", shirt: "#ffd23f" },
  amelie: { name: "Amélie", bg: "#b9a0f2", skin: "#f6d2b8", shirt: "#f7f3ea" },
  karl: { name: "Karl", bg: "#35b9a8", skin: "#f3c9a7", shirt: "#3d6fd1" },
  oliver: { name: "Oliver", bg: "#8a9bb8", skin: "#7b4a2b", shirt: "#3b4252" },
  ada: { name: "Königin Ada", bg: "#f3a6c8", skin: "#c98e63", shirt: "#7b4fd6" },
  ida: { name: "Königin Ida", bg: "#7fd3ef", skin: "#f4cfb2", shirt: "#1f9e8f" },
  fiona: { name: "Fiona", bg: "#58b96f", skin: "#f8d7c0", shirt: "#2f6f46" },
  sophie: { name: "Sophie", bg: "#f7c948", skin: "#e8b38d", shirt: "#ef6f9a" },
  mila: { name: "Mila", bg: "#e75c70", skin: "#f6d3bd", shirt: "#fbf7ef" },
  erik: { name: "Erik", bg: "#6cb4dd", skin: "#f3cdb0", shirt: "#8a5a3c" },
  arjun: { name: "Arjun", bg: "#f59d3f", skin: "#9c653b", shirt: "#7d3fc4" },
};

const INK = "#2a2230";
const GOLD = "#f2c14e";

/** Gesicht: Augen, Lächeln, Wangen (alle Personen gleich freundlich). */
function Face({ beard }: { beard?: boolean }) {
  return (
    <g>
      <circle cx="28" cy="28.5" r="1.7" fill={INK} />
      <circle cx="36" cy="28.5" r="1.7" fill={INK} />
      <circle cx="28.6" cy="27.9" r=".55" fill="#fff" />
      <circle cx="36.6" cy="27.9" r=".55" fill="#fff" />
      <ellipse cx="25.5" cy="32.5" rx="2.2" ry="1.3" fill="#ff8a8a" opacity=".45" />
      <ellipse cx="38.5" cy="32.5" rx="2.2" ry="1.3" fill="#ff8a8a" opacity=".45" />
      {!beard && <path d="M28.5 33.6q3.5 3.4 7 0" fill="none" stroke={INK} stroke-width="1.5" stroke-linecap="round" />}
    </g>
  );
}

/** Kopf, Hals, Ohren und Oberkörper in Hautton/Kleidung der Person. */
function Body({ p }: { p: Persona }) {
  return (
    <g>
      <path d="M10 66Q12 46 32 44Q52 46 54 66Z" fill={p.shirt} />
      <rect x="28" y="37" width="8" height="8.5" rx="3" fill={p.skin} />
      <circle cx="20.6" cy="29.5" r="2.6" fill={p.skin} />
      <circle cx="43.4" cy="29.5" r="2.6" fill={p.skin} />
      <ellipse cx="32" cy="28" rx="11" ry="12" fill={p.skin} />
    </g>
  );
}

const Crown = ({ y = 8, gem = "#e63946" }: { y?: number; gem?: string }) => (
  <g>
    <path d={`M22 ${y + 10}l1.5-9 4.5 5 4-7 4 7 4.5-5 1.5 9z`} fill={GOLD} stroke="#b8860b" stroke-width=".8" stroke-linejoin="round" />
    <circle cx="32" cy={y + 6.5} r="1.6" fill={gem} />
  </g>
);

/** Haare, Hüte und Erkennungszeichen je Person. */
function Details({ k, p }: { k: Key; p: Persona }): JSX.Element {
  switch (k) {
    case "luca": return (   // Strohhut mit rotem Band, braune Locken, rotes Halstuch
      <g>
        <path d="M27 44l5 6 5-6z" fill="#d62828" />
        {[22, 26, 30, 34, 38, 42].map((x, i) => <circle cx={x} cy={i % 2 ? 19 : 20.5} r="3.4" fill="#5b3a29" />)}
        <ellipse cx="32" cy="16.5" rx="15" ry="3.2" fill="#e9c46a" />
        <rect x="23.5" y="7.5" width="17" height="9.5" rx="2.4" fill="#e9c46a" />
        <rect x="23.5" y="12.5" width="17" height="3.2" fill="#d62828" />
      </g>
    );
    case "rosa": return (   // lange schwarze Haare, rote Blume, Zitronen-Ohrringe
      <g>
        <path d="M20 26q-2-12 12-12t12 12q-3-6-12-6t-12 6z" fill="#2b2118" />
        <path d="M20.5 26q-3 10 1 16M43.5 26q3 10-1 16" stroke="#2b2118" stroke-width="5" stroke-linecap="round" />
        {[0, 72, 144, 216, 288].map(a => <circle cx={42 + 2.3 * Math.cos(a * Math.PI / 180)} cy={17 + 2.3 * Math.sin(a * Math.PI / 180)} r="2" fill="#e63946" />)}
        <circle cx="42" cy="17" r="1.3" fill="#ffd23f" />
        <ellipse cx="20.6" cy="34" rx="1.4" ry="1.9" fill="#ffe14d" stroke="#d4a017" stroke-width=".5" />
        <ellipse cx="43.4" cy="34" rx="1.4" ry="1.9" fill="#ffe14d" stroke="#d4a017" stroke-width=".5" />
      </g>
    );
    case "amelie": return (   // Bob-Frisur, rote Baskenmütze, Ringelshirt
      <g>
        <path d="M14 52h36M13 57h38M12 62h40" stroke="#253a7a" stroke-width="2.6" />
        <path d="M20 32q-1-16 12-16t12 16v5q-4-3-4-10q-8-3-16 0q0 7-4 10z" fill="#1c1b22" />
        <ellipse cx="30" cy="15.5" rx="12" ry="4.6" fill="#d62839" transform="rotate(-10 30 15.5)" />
        <path d="M30 10.6l1-2.6" stroke="#d62839" stroke-width="1.8" stroke-linecap="round" />
      </g>
    );
    case "karl": return (   // Ritterhelm mit Federbusch, Schild auf der Brust, Sommersprossen
      <g>
        <path d="M27 50l5 1.8 5-1.8v4.5q0 4.5-5 6.5q-5-2-5-6.5z" fill="#ffd23f" stroke="#b8860b" stroke-width=".8" />
        <path d="M20 31q0-18 12-18t12 18h-3v-6H23v6z" fill="#c9d3df" stroke="#8796a8" stroke-width="1" />
        <path d="M32 13v12" stroke="#8796a8" stroke-width="1" />
        <path d="M32 13q2-8 9-9q-2 4-5 6q4-1 6 1q-5 1-10 2z" fill="#e63946" />
        <circle cx="26.5" cy="31.5" r=".5" fill="#b5651d" /><circle cx="28" cy="32.6" r=".5" fill="#b5651d" />
        <circle cx="36" cy="32.6" r=".5" fill="#b5651d" /><circle cx="37.5" cy="31.5" r=".5" fill="#b5651d" />
      </g>
    );
    case "oliver": return (   // Melone, Schnurrbart, rote Fliege, Anzug
      <g>
        <path d="M27.5 44.5L32 52l4.5-7.5z" fill="#f7f3ea" />
        <path d="M28 47.5l4 1.6-4 1.6zM36 47.5l-4 1.6 4 1.6z" fill="#e63946" />
        <path d="M22 22q-1-5 4-5h12q5 0 4 5" fill="#1d1b20" />
        <ellipse cx="32" cy="14.5" rx="9.5" ry="7.5" fill="#1d1b20" />
        <ellipse cx="32" cy="18.6" rx="14" ry="2.6" fill="#1d1b20" />
        <rect x="22.5" y="15" width="19" height="2" fill="#6b5b4b" />
        <path d="M27 32.4q2.5-1.6 5 0q2.5-1.6 5 0q-2.5 1.4-5 .4q-2.5 1-5-.4z" fill="#1d1b20" />
      </g>
    );
    case "ada": return (   // Königin mit Krone und Geschenk (das angebotene Bäuerchen)
      <g>
        <path d="M20 30q-3-14 12-14t12 14q-2 8 0 12q-4-6-3-14q-9-4-18 0q1 8-3 14q2-4 0-12z" fill="#8a3b12" />
        <Crown />
        <rect x="40" y="49" width="11" height="9" rx="1.5" fill="#e63946" />
        <rect x="44.7" y="49" width="1.6" height="9" fill={GOLD} />
        <path d="M45.5 49q-3-3-4 0zM45.5 49q3-3 4 0z" fill="none" stroke={GOLD} stroke-width="1.2" />
      </g>
    );
    case "ida": return (   // Königin mit Krone, hebt die Hand: „Nein danke!“
      <g>
        <path d="M21 26q-1-12 11-12t11 12q-3-5-11-5t-11 5z" fill="#d9c6a5" />
        <circle cx="32" cy="15" r="4.6" fill="#d9c6a5" />
        <Crown y={6} gem="#3fa7e0" />
        <ellipse cx="47" cy="50" rx="4" ry="4.6" fill={p.skin} />
        <path d="M44 47.5v-6M46 46.5v-7M48 46.5v-6.5M50 47.5v-5" stroke={p.skin} stroke-width="2" stroke-linecap="round" />
      </g>
    );
    case "fiona": return (   // rote Locken, Tartan-Mütze mit Bommel, Schal
      <g>
        <path d="M23 46h18v5H23z" fill="#c1272d" /><path d="M27 46v5M31 46v5M35 46v5M23 48.5h18" stroke="#1f5e3a" stroke-width="1" />
        {[21, 43].map(x => [24, 30, 36].map(y => <circle cx={x} cy={y} r="3.4" fill="#d9481f" />))}
        <ellipse cx="32" cy="17" rx="13.5" ry="5" fill="#1f7a45" />
        <path d="M21 17h22M26 12.5v9M32 12v10M38 12.5v9" stroke="#c1272d" stroke-width="1.1" />
        <circle cx="32" cy="10.5" r="3" fill="#c1272d" />
        <circle cx="27" cy="31.6" r=".5" fill="#c46a3a" /><circle cx="37" cy="31.6" r=".5" fill="#c46a3a" />
      </g>
    );
    case "sophie": return (   // Hochsteckfrisur, Perlenohrringe, Riesenrad-Anhänger
      <g>
        <path d="M21 27q-1-13 11-13t11 13q-2-6-11-6t-11 6z" fill="#6b3e26" />
        <circle cx="32" cy="12.5" r="5.5" fill="#6b3e26" />
        <circle cx="20.6" cy="33" r="1.3" fill="#fff" stroke="#ccc" stroke-width=".4" />
        <circle cx="43.4" cy="33" r="1.3" fill="#fff" stroke="#ccc" stroke-width=".4" />
        <path d="M27 45.5q5 5 10 0" fill="none" stroke={GOLD} stroke-width="1" />
        <circle cx="32" cy="52" r="3.4" fill="none" stroke={GOLD} stroke-width="1.2" />
        <path d="M32 48.6v6.8M28.6 52h6.8" stroke={GOLD} stroke-width=".9" />
      </g>
    );
    case "mila": return (   // Zöpfe, Blumenkranz, bestickte Bluse
      <g>
        <path d="M14 54h36" stroke="#d62839" stroke-width="2.4" stroke-dasharray="2 1.6" />
        <path d="M21 27q-1-13 11-13t11 13q-3-6-11-6t-11 6z" fill="#f2c94c" />
        <path d="M21.5 30q-3 9-1 16M42.5 30q3 9 1 16" stroke="#f2c94c" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 1.2" />
        {[[22, 19, "#e63946"], [26, 15.5, "#3fa7e0"], [32, 14, "#ffd23f"], [38, 15.5, "#e63946"], [42, 19, "#3fa7e0"]].map(([x, y, c]) => (
          <circle cx={x as number} cy={y as number} r="2.3" fill={c as string} stroke="#fff" stroke-width=".6" />
        ))}
      </g>
    );
    case "erik": return (   // Hörnerhelm, blonder Bart, Fellkragen
      <g>
        <path d="M18 48q14-6 28 0v4H18z" fill="#d9c3a0" />
        <path d="M21 31q1 13 11 14q10-1 11-14q-3 5-11 5t-11-5z" fill="#e3b04b" />
        <path d="M28.5 35.4q3.5 2.4 7 0" fill="none" stroke={INK} stroke-width="1.4" stroke-linecap="round" />
        <path d="M20 25q0-12 12-12t12 12z" fill="#9aa5b1" stroke="#6c7680" stroke-width=".8" />
        <path d="M20.5 22q-6-2-7-9q4 4 8 4zM43.5 22q6-2 7-9q-4 4-8 4z" fill="#f4ead2" stroke="#c8b78f" stroke-width=".8" />
        <path d="M20 24h24" stroke="#6c7680" stroke-width="1.6" />
      </g>
    );
    case "arjun": return (   // Königskrone, goldener Kragen, Elefant auf dem Hemd
      <g>
        <path d="M27 44.5q5 3.5 10 0" fill="none" stroke={GOLD} stroke-width="2" />
        <path d="M21 26q-1-12 11-12t11 12q-3-5-11-5t-11 5z" fill="#1f1a1d" />
        <Crown y={5} />
        <ellipse cx="33.5" cy="54" rx="5" ry="3.4" fill="#c5c9d1" />
        <circle cx="28.5" cy="52.5" r="2.6" fill="#c5c9d1" />
        <path d="M26.6 54q-1.4 2.4 0 4" stroke="#c5c9d1" stroke-width="1.4" stroke-linecap="round" fill="none" />
        <path d="M31 56.5v2.4M36 56.5v2.4" stroke="#c5c9d1" stroke-width="1.4" />
      </g>
    );
  }
}

type Flag = "it" | "sicily" | "fr" | "gb" | "scotland" | "at" | "nordic" | "in";
const FLAG_OF: Partial<Record<Key, Flag>> = {
  luca: "it", rosa: "sicily", amelie: "fr", oliver: "gb", fiona: "scotland", sophie: "at", erik: "nordic", arjun: "in",
};

/** Vereinfachte Flaggen auf 15×10 (oben rechts als kleines Abzeichen). */
function FlagShape({ f }: { f: Flag }): JSX.Element {
  const tri = (a: string, b: string, c: string, vertical: boolean) => vertical
    ? <g><rect width="5" height="10" fill={a} /><rect x="5" width="5" height="10" fill={b} /><rect x="10" width="5" height="10" fill={c} /></g>
    : <g><rect width="15" height="3.34" fill={a} /><rect y="3.33" width="15" height="3.34" fill={b} /><rect y="6.66" width="15" height="3.34" fill={c} /></g>;
  switch (f) {
    case "it": return tri("#009246", "#ffffff", "#ce2b37", true);
    case "fr": return tri("#0055a4", "#ffffff", "#ef4135", true);
    case "at": return tri("#ed2939", "#ffffff", "#ed2939", false);
    case "in": return <g>{tri("#ff9933", "#ffffff", "#138808", false)}<circle cx="7.5" cy="5" r="1.4" fill="none" stroke="#000080" stroke-width=".6" /></g>;
    case "sicily": return <g><rect width="15" height="10" fill="#fcdd09" /><path d="M0 0h15L0 10z" fill="#e1201b" /></g>;
    case "scotland": return <g><rect width="15" height="10" fill="#005eb8" /><path d="M0 0l15 10M15 0L0 10" stroke="#fff" stroke-width="1.8" /></g>;
    case "nordic": return <g><rect width="15" height="10" fill="#006aa7" /><path d="M5.5 0v10M0 5h15" stroke="#fecc02" stroke-width="2" /></g>;
    case "gb": return (
      <g>
        <rect width="15" height="10" fill="#012169" />
        <path d="M0 0l15 10M15 0L0 10" stroke="#fff" stroke-width="2" />
        <path d="M0 0l15 10M15 0L0 10" stroke="#c8102e" stroke-width=".7" />
        <path d="M7.5 0v10M0 5h15" stroke="#fff" stroke-width="3" />
        <path d="M7.5 0v10M0 5h15" stroke="#c8102e" stroke-width="1.6" />
      </g>
    );
  }
}

let nextId = 0;

export function OpeningCharacter({ slug, color, size = 44, name }: { slug: string; color: Side; size?: number; name?: string }) {
  const [clip] = useState(() => `oc-clip-${++nextId}`);
  const k = PERSONA_OF[slug] ?? "karl";
  const p = PERSONAS[k];
  const beard = k === "erik";
  return (
    <svg class={`opening-character opening-character--${color}`} viewBox="0 0 64 64" width={`${size}px`} height={`${size}px`}
      role="img" aria-label={`Figur: ${p.name} erklärt ${name ?? "diese Eröffnung"}`}>
      <defs><clipPath id={clip}><circle cx="32" cy="32" r="30" /></clipPath></defs>
      <circle cx="32" cy="32" r="30" fill={p.bg} />
      <g clip-path={`url(#${clip})`}>
        <Body p={p} />
        <Face beard={beard} />
        <Details k={k} p={p} />
      </g>
      <circle cx="32" cy="32" r="30.5" fill="none" stroke={color === "white" ? "#fbf7ef" : "#1e314f"} stroke-width="3" />
      {FLAG_OF[k] && (
        <g class="opening-character__flag" data-flag={FLAG_OF[k]} transform="translate(43 3)">
          <rect x="-1.2" y="-1.2" width="17.4" height="12.4" rx="2.4" fill="#fff" />
          <svg x="0" y="0" width="15" height="10" viewBox="0 0 15 10" overflow="hidden"><FlagShape f={FLAG_OF[k]!} /></svg>
        </g>
      )}
      {slug.includes("advance") && (
        <g class="opening-character__advance">
          <circle cx="52" cy="52" r="8.5" fill={GOLD} stroke="#fff" stroke-width="2" />
          <path d="M52 56.5v-8.5M48.4 51.4l3.6-3.6 3.6 3.6" fill="none" stroke="#2b1b00" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        </g>
      )}
    </svg>
  );
}

export const personaName = (slug: string) => PERSONAS[PERSONA_OF[slug] ?? "karl"].name;
