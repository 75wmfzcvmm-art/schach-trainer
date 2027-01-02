/** Farbenfrohe Personen, die jeweils eine Eröffnung erklären (eigene Entwürfe, keine Karikaturen). */
import type { JSX } from "preact";
import { useState } from "preact/hooks";
import type { Side } from "../../core/types";

type Key = "luca" | "rosa" | "amelie" | "karl" | "oliver" | "ada" | "ida" | "fiona" | "sophie" | "mila" | "erik" | "arjun"
  | "carmen" | "emma" | "leopold" | "jordi" | "juri" | "philippe" | "vesna" | "alexej" | "aaron" | "mieke" | "greta";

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
  "kings-indian-defense-black": "arjun", "kings-indian-attack-white": "arjun",
  "vienna-gambit-white": "sophie",
  "ruy-lopez-white": "carmen", "ruy-lopez-black": "carmen",
  "english-opening-white": "emma",
  "kings-gambit-white": "leopold",
  "catalan-opening-white": "jordi",
  "petrovs-defense-black": "juri",
  "philidor-defense-black": "philippe",
  "pirc-defense-black": "vesna",
  "alekhine-defense-black": "alexej",
  "nimzo-indian-defense-black": "aaron",
  "dutch-defense-black": "mieke",
  "grunfeld-defense-black": "greta",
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
  carmen: { name: "Carmen", bg: "#f9a66c", skin: "#dca57d", shirt: "#c8203a" },
  emma: { name: "Emma", bg: "#8fd0c4", skin: "#f8d9c4", shirt: "#27406f" },
  leopold: { name: "König Leopold", bg: "#b99be0", skin: "#f2cba9", shirt: "#a3182f" },
  jordi: { name: "Jordi", bg: "#7cc4e4", skin: "#d8a076", shirt: "#fbf7ef" },
  juri: { name: "Juri", bg: "#a9c3ec", skin: "#f6d3ba", shirt: "#2d5b8a" },
  philippe: { name: "Philippe", bg: "#e7a3c0", skin: "#f5d2b8", shirt: "#2f4aa0" },
  vesna: { name: "Vesna", bg: "#8ed3a0", skin: "#f3c9a6", shirt: "#2f74b5" },
  alexej: { name: "Alexej", bg: "#e0bd8f", skin: "#f1c8a8", shirt: "#46525e" },
  aaron: { name: "Aaron", bg: "#86bcc6", skin: "#e3b08a", shirt: "#c9653f" },
  mieke: { name: "Mieke", bg: "#86c8ec", skin: "#f9dcc8", shirt: "#f08a24" },
  greta: { name: "Greta", bg: "#bfe07c", skin: "#f6d4ba", shirt: "#fbf7ef" },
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

/** Krone mit Kugeln und Steinen; `gem` ist der große Stein. */
const Crown = ({ gem = "#d62839", side = "#2f6fd0" }: { gem?: string; side?: string }) => (
  <g stroke="#b8860b" stroke-linejoin="round">
    <path d="M21.4 18.8L19.8 8.6l5.8 4.4L32 5.4l6.4 7.6 5.8-4.4-1.6 10.2q-10.6-2.8-21.2 0z" fill={GOLD} stroke-width=".8" />
    <path d="M21.6 18.8q10.4-2.8 20.8 0l-.3 2q-10.1-2.6-20.2 0z" fill="#d99a22" stroke="none" />
    {[[19.8, 8.2, 1.3], [32, 5, 1.5], [44.2, 8.2, 1.3]].map(([x, y, r]) => <circle cx={x} cy={y} r={r} fill={GOLD} stroke-width=".5" />)}
    <g stroke="none"><circle cx="32" cy="14" r="1.7" fill={gem} /><circle cx="25.6" cy="15.6" r="1.1" fill={side} /><circle cx="38.4" cy="15.6" r="1.1" fill={side} /></g>
  </g>
);

/** Blüte mit fünf Blättern. */
const Blossom = ({ x, y, c, r = 1, heart = "#ffd23f" }: { x: number; y: number; c: string; r?: number; heart?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${r})`}>
    {[0, 72, 144, 216, 288].map(a => <ellipse cx="0" cy="-1.7" rx="1.4" ry="1.7" fill={c} transform={`rotate(${a})`} />)}
    <circle r="1.1" fill={heart} />
  </g>
);

/** Zwei geflochtene Zöpfe über den Schultern. */
const Braids = ({ hair, line, ribbon }: { hair: string; line: string; ribbon: string }) => (
  <g>
    {[[19.9, 36.2], [19.3, 40.4], [19.7, 44.6], [44.1, 36.2], [44.7, 40.4], [44.3, 44.6]].map(([x, y]) => <ellipse cx={x} cy={y} rx="2.6" ry="2.5" fill={hair} stroke={line} stroke-width=".6" />)}
    <path d="M17.7 46.8h4.2v1.8h-4.2zM42.1 46.8h4.2v1.8h-4.2z" fill={ribbon} />
  </g>
);

/** Was hinter Kopf und Schultern liegt: volles Haar, Zöpfe, Mützenklappen. */
function Behind({ k }: { k: Key }): JSX.Element | null {
  switch (k) {
    case "luca": return <path d="M20.4 21c-1.2 4-1 7.4 0 10.2 3 3.6 20.2 3.6 23.2 0 1-2.8 1.2-6.2 0-10.2z" fill="#55341f" />;
    case "rosa": return <path d="M18.6 28C16.8 16.5 23 11.4 32 11.4S47.2 16.5 45.4 28c1.6 6 3.4 12 1.4 19-2.6 2.6-6.8 2-8.8-.5H26c-2 2.5-6.2 3.1-8.8.5-2-7-.2-13 1.4-19z" fill="#2a1d18" />;
    case "amelie": return <path d="M18.2 35C15.8 21 21 12 32 12s16.2 9 13.8 23c-.5 2.8-3.8 3.2-5.2 1.2H23.4c-1.4 2-4.7 1.6-5.2-1.2z" fill="#1d1a24" />;
    case "karl": return <path d="M18.6 26c-.6 7 .6 13.5 3.8 18h19.2c3.2-4.5 4.4-11 3.8-18z" fill="#8f9dae" />;
    case "oliver": return <path d="M20.4 21c-1.2 4-1 7.4 0 10.2 3 3.6 20.2 3.6 23.2 0 1-2.8 1.2-6.2 0-10.2z" fill="#1f1a1c" />;
    case "ada": return <path d="M18.4 28C16.8 16 23 11.4 32 11.4S47.2 16 45.6 28c.8 6 1.8 13 .6 20H17.8c-1.2-7-.2-14 .6-20z" fill="#7a3314" />;
    case "ida": return <g fill="#cfa85c"><path d="M19.8 22c-1.4 5-1.2 9.4.6 13 3 4.2 20.2 4.2 23.2 0 1.8-3.6 2-8 .6-13z" /><circle cx="19.8" cy="36" r="2.6" /><circle cx="44.2" cy="36" r="2.6" /><circle cx="21.2" cy="39.6" r="2" /><circle cx="42.8" cy="39.6" r="2" /></g>;
    case "fiona": return <g fill="#c23d17">{[[19.5, 24, 4.6], [17.8, 30, 4.6], [18.2, 36, 4.6], [20.6, 41.5, 4.2]].map(([x, y, r]) => <g><circle cx={x} cy={y} r={r} /><circle cx={64 - x} cy={y} r={r} /></g>)}</g>;
    case "sophie": return <g><circle cx="32" cy="10.6" r="6.4" fill="#5f3520" /><path d="M28.4 11.6q.4-4 4-4 3.2.2 3.2 3t-2.8 2.8-2.2-2.2" fill="none" stroke="#8a5535" stroke-width=".9" stroke-linecap="round" /><path d="M20.4 21c-1.2 4-1 7.4 0 10.2 3 3.6 20.2 3.6 23.2 0 1-2.8 1.2-6.2 0-10.2z" fill="#5f3520" /></g>;
    case "mila": return <path d="M19.8 20c-1.8 5.6-1.6 10.6.4 14.4 3 4.4 20.6 4.4 23.6 0 2-3.8 2.2-8.8.4-14.4z" fill="#d9a53a" />;
    case "erik": return <path d="M20 20c-2.8 8-2.8 17 .2 24 1.4 2.4 5 2.4 7 1h9.6c2 1.4 5.6 1.4 7-1 3-7 3-16 .2-24z" fill="#c48d33" />;
    case "arjun": return <path d="M20.4 21c-1.2 4-1 7.4 0 10.2 3 3.6 20.2 3.6 23.2 0 1-2.8 1.2-6.2 0-10.2z" fill="#1f1a1d" />;
    case "carmen": return <g><path d="M19.2 29C17.4 17 23 11.5 32 11.5S46.6 17 44.8 29c-.6 4.6-2 7-4 8.6-5 2.6-12.6 2.6-17.6 0-2-1.6-3.4-4-4-8.6z" fill="#2a1c1f" /><circle cx="44.5" cy="37" r="5.2" fill="#2a1c1f" /><path d="M41.8 35q3-1.8 5.6.6M41.6 38.2q3-1.6 5.8.4" fill="none" stroke="#4b3438" stroke-width=".9" stroke-linecap="round" /></g>;
    case "emma": return <path d="M17.6 39C14.8 23 20 11.4 32 11.4S49.2 23 46.4 39c-.3 2-3.4 2.8-5.4 1.6L39 38H25l-2 2.6c-2 1.2-5.1.4-5.4-1.6z" fill="#dfa94a" />;
    case "leopold": return <path d="M20 20c-2.4 7-2.4 15 .4 20.6 1.4 2 4.6 2 6.6 1h10c2 1 5.2 1 6.6-1C46.4 35 46.4 27 44 20z" fill="#6f4223" />;
    case "jordi": return <path d="M20.4 21c-1.2 4-1 7.4 0 10.2 3 3.6 20.2 3.6 23.2 0 1-2.8 1.2-6.2 0-10.2z" fill="#2a1f1c" />;
    case "juri": return <path d="M19.6 19C16 26 16 33.6 18.4 38.4c1.2 2 4.2 1.6 4.8-.6L24 34h16l.8 3.8c.6 2.2 3.6 2.6 4.8.6C48 33.6 48 26 44.4 19z" fill="#9c6b43" />;
    case "philippe": return <g><path d="M40 38c5 1 6.4 5 5.4 10.6-.5 2.6-3.6 2.4-3.8 0-.3-4-1.4-6.6-4-8z" fill="#e3e8f0" stroke="#c3ccd9" stroke-width=".6" /><path d="M43.2 40.8l5.4-2.6v5zM43.2 40.8l-4.6-2.8-.2 5z" fill="#1f3277" /></g>;
    case "vesna": return <path d="M20.2 21c-1.6 5-1.4 9.6.6 13.2 3 4.4 19.4 4.4 22.4 0 2-3.6 2.2-8.2.6-13.2z" fill="#6a3b1f" />;
    case "alexej": return <path d="M20.8 20.6c-.9 3-.8 5.6-.2 8 3 3 19.8 3 22.8 0 .6-2.4.7-5-.2-8z" fill="#a46c38" />;
    case "aaron": return <g fill="#33221b"><circle cx="21.4" cy="19" r="4.6" /><circle cx="42.6" cy="19" r="4.6" /><circle cx="19.8" cy="24.4" r="3.6" /><circle cx="44.2" cy="24.4" r="3.6" /><circle cx="27" cy="13.6" r="5.2" /><circle cx="37" cy="13.6" r="5.2" /><circle cx="32" cy="12.2" r="5" /></g>;
    case "mieke": return <path d="M19.2 24c-1 5-.6 10 .6 13h24.4c1.2-3 1.6-8 .6-13z" fill="#e5b13f" />;
    case "greta": return <path d="M19.8 20c-1.8 5.6-1.6 10.6.4 14.4 3 4.4 20.6 4.4 23.6 0 2-3.8 2.2-8.8.4-14.4z" fill="#a8471f" />;
    default: return null;
  }
}

/** Haare, Hüte und Erkennungszeichen je Person. */
function Details({ k, p }: { k: Key; p: Persona }): JSX.Element {
  switch (k) {
    case "luca": return (   // Gondoliere-Strohhut mit rotem Band, braune Wellen, geknotetes Halstuch
      <g>
        <path d="M24.4 46.2l7.6 6.4 7.6-6.4 2.6 1.8-10.2 9.6-10.2-9.6z" fill="#fff" stroke="#ddd6c6" stroke-width=".6" stroke-linejoin="round" />
        <path d="M26 44.2q6 4.4 12 0l1.8 3q-7.8 5.8-15.6 0z" fill="#d62828" /><path d="M31 50.2l-4.4 7.6 4-1.2.8-5.6zM33 50.2l4.4 7.6-4-1.2-.8-5.6z" fill="#b71f22" /><ellipse cx="32" cy="50" rx="2" ry="1.7" fill="#d62828" />
        <path d="M20.7 27.6c-.6-3.6 0-6.4 1.6-8.6h19.4c1.6 2.2 2.2 5 1.6 8.6-1-3.2-2.6-5-4.6-5.4-1.4 1.8-3.4 1.6-4.7.4-1.8 1.6-4.6 1.6-6.4 0-2.4.4-5 1.6-6.9 5z" fill="#6b4329" />
        <path d="M24.4 22.6q1.6-1 2.8-.4M36 21.6q1.6.8 2.8.2" fill="none" stroke="#8d5f3e" stroke-width=".8" stroke-linecap="round" />
        <path d="M15.4 18c0-2.2 7.4-3.4 16.6-3.4s16.6 1.2 16.6 3.4-7.4 3.4-16.6 3.4S15.4 20.2 15.4 18z" fill="#eac872" /><path d="M16 19.2q16 4 32 0-3 2.2-16 2.2t-16-2.2z" fill="#c99f45" />
        <path d="M23 17V8.8q0-1.8 1.8-1.8h14.4q1.8 0 1.8 1.8V17q-9 2-18 0z" fill="#f1d384" /><path d="M23 12.4q9 1.6 18 0V17q-9 2-18 0z" fill="#d62828" />
        <path d="M25.4 9.4h4M31 8.8h5M27.4 10.8h5M36 10.4h3M18.4 17.4h3M43 17.6h3" stroke="#cda64f" stroke-width=".7" stroke-linecap="round" />
      </g>
    );
    case "rosa": return (   // lange dunkle Wellen, Hibiskusblüte, Zitronen-Ohrringe, Sommerkleid
      <g>
        <path d="M19.4 48q12.6 9 25.2 0l2.4 3.2q-15 11-30 0z" fill="#fff0a8" /><path d="M19 52.4l2.4 2 2.6-.6 2.2 2.2 2.8-.8 3 1.4 3-1.4 2.8.8 2.2-2.2 2.6.6 2.4-2" fill="none" stroke="#f0a81c" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" />
        <path d="M20.6 30C19 19 24 14.4 31 14.4c8 0 13.8 4.6 12.4 15.6-.8-4.2-3-7.2-6.4-9-4.4-.2-7.8-1.4-10.2-3.6-1.2 4.8-4.4 7.6-6.2 12.6z" fill="#3a2922" />
        <path d="M28.4 16.8q5 2.8 10 3.2M31 15.4q5 1 8.6 3.4" fill="none" stroke="#64493c" stroke-width=".8" stroke-linecap="round" />
        <path d="M18.8 31c-1.8 5-2.4 10-.8 15.5 2.2 1 4.2.4 5-1.5-2-4.5-2.4-9-1.2-13zM45.2 31c1.8 5 2.4 10 .8 15.5-2.2 1-4.2.4-5-1.5 2-4.5 2.4-9 1.2-13z" fill="#3a2922" />
        <path d="M44 23.6q3 .6 4 3.4-3 .4-4.6-1.6z" fill="#3c8a4c" /><Blossom x={42} y={20.5} c="#ee3d58" r={1.5} /><path d="M42 20.5l2.6 1.8" stroke="#ffd23f" stroke-width=".8" stroke-linecap="round" />
        {[20.8, 43.2].map(x => <g><path d={`M${x} 33.2v-1.4q1.6-.6 2 .6-1 .8-2 .8z`} fill="#4c9a4f" /><ellipse cx={x} cy="35.2" rx="1.6" ry="2.1" fill="#ffe14d" stroke="#d4a017" stroke-width=".5" /></g>)}
      </g>
    );
    case "amelie": return (   // schwarzer Bob mit Pony, rote Baskenmütze, Ringelshirt, Halstuch
      <g>
        <path d="M17.8 50q14.2 5 28.4 0M13.9 54.5q18.1 5 36.2 0M11.8 59q20.2 5 40.4 0" fill="none" stroke="#27407f" stroke-width="2.3" />
        <path d="M25.8 44.2q6.2 4 12.4 0l1.4 3.2q-7.6 4.6-15.2 0z" fill="#d62839" /><path d="M27.4 48.4l-5 5.8 5.4-1 2.6-4z" fill="#b01f30" /><circle cx="28.6" cy="48.2" r="1.8" fill="#d62839" />
        <path d="M20.7 30.5C19.4 20 23.8 15.4 32 15.4S44.6 20 43.3 30.5c-.5-3-1.2-5-2.3-6.6q-9 2-18 0c-1.1 1.6-1.8 3.6-2.3 6.6z" fill="#2b2735" />
        <path d="M26.5 18.5l-.6 4.8M31 18v5.8M35.5 18.2l.4 5.4" stroke="#4d475c" stroke-width=".8" stroke-linecap="round" />
        <path d="M18.4 17.8c-2.8-4.4 2.2-9.6 10.8-10.6 9.2-1 17.2 2 16.6 7.4-.3 2.8-3 3.9-5.9 3.4q-9-2.2-17.8.9c-1.6.5-3 .1-3.7-1.1z" fill="#d62839" />
        <path d="M21.4 18.9q9.2-3.3 18.6-.9" fill="none" stroke="#a51a2a" stroke-width="1.3" stroke-linecap="round" /><path d="M23 12.4q3-2.8 7.6-3.2" fill="none" stroke="#f0707c" stroke-width="1" stroke-linecap="round" />
        <path d="M31.4 7.3l.9-2.7" stroke="#a51a2a" stroke-width="1.7" stroke-linecap="round" />
      </g>
    );
    case "karl": return (   // Ritter: Helm mit offenem Visier und Federbusch, Kettenkragen, Wappenrock
      <g>
        <path d="M26.6 52.5h10.8V58q0 4.8-5.4 7-5.4-2.2-5.4-7z" fill="#ffd23f" stroke="#b8860b" stroke-width=".8" /><path d="M32 53v11.4M27 57h10" stroke="#d62839" stroke-width="2" />
        <path d="M21.4 44.4q10.6 5.6 21.2 0l4.4 5q-15 8.2-30 0z" fill="#b6c1ce" stroke="#8796a8" stroke-width=".6" />
        <path d="M21 48.2q1-1.4 2 0t2 .8 2 .8 2 .4 2 .2 2-.2 2-.4 2-.8 2-.8 2-.8M23.4 45.8q1-1 2 .2t2 .6 2 .4 2 .2 2-.2 2-.4 2-.6 2-.4" fill="none" stroke="#7c8b9c" stroke-width=".7" />
        <path d="M33 9.5C31 4.6 35 1.2 40.6 2.2c5.4 1 8.6 5.2 8 10.4-2.4-3-4.8-4-7.4-3.7 1.2.8 1.7 1.9 1.6 3.2-2.8-2.4-6-3.2-9.8-2.6z" fill="#e63946" /><path d="M34.4 8.4q5-3.4 11 .4" fill="none" stroke="#a81d2a" stroke-width=".8" stroke-linecap="round" />
        <path d="M18.2 22.5h5.4c-.9 5.8 0 10.5 2.2 14.8-5-1-8-7.3-7.6-14.8zM45.8 22.5h-5.4c.9 5.8 0 10.5-2.2 14.8 5-1 8-7.3 7.6-14.8z" fill="#c3cdd8" stroke="#8796a8" stroke-width=".7" stroke-linejoin="round" />
        <path d="M19.8 23.5C19 12.6 24.2 8.2 32 8.2s13 4.4 12.2 15.3q-12.2-4.6-24.4 0z" fill="#d7dfe8" stroke="#8796a8" stroke-width=".8" /><path d="M24 17q.6-4.6 4-6.2" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" />
        <path d="M30.8 8.2h2.4v11.6h-2.4z" fill="#a9b7c6" /><path d="M19 20.6q13-5.6 26 0l-.5 4.6q-12.5-5-25 0z" fill="#a9b7c6" stroke="#8796a8" stroke-width=".7" />
        {[21.8, 26.8, 32, 37.2, 42.2].map((x, i) => <circle cx={x} cy={[22.2, 20.6, 20, 20.6, 22.2][i]} r=".8" fill="#eef3f8" />)}
        {[[26, 31], [27.4, 32.2], [36.6, 32.2], [38, 31]].map(([x, y]) => <circle cx={x} cy={y} r=".45" fill="#b5651d" />)}
      </g>
    );
    case "oliver": return (   // Londoner mit Melone, gezwirbeltem Schnurrbart, Weste und Fliege
      <g>
        <path d="M26.4 44.8L32 49l5.6-4.2 2 1.8L32 62l-7.6-15.4z" fill="#fff" /><path d="M25.4 46L32 58.5 38.6 46l3 2L35 66h-6l-6.6-18z" fill="#7a3040" /><path d="M26.4 44.8L32 49l5.6-4.2 1.6 1.4L32 57.5l-7.2-11.3z" fill="#fff" />
        <path d="M24.4 45.8L29.8 66H20zM39.6 45.8L34.2 66H44z" fill="#2a303d" /><circle cx="32" cy="60.5" r=".8" fill="#f2c14e" />
        <path d="M32 49.6l-4.8-2.6q-1.2 2.6 0 5.2zM32 49.6l4.8-2.6q1.2 2.6 0 5.2z" fill="#d62839" /><circle cx="32" cy="49.6" r="1.3" fill="#a51a2a" />
        <path d="M43 56.5l1.4-2 1.6 1.4 1.6-1 .4 2.6z" fill="#fff" />
        <path d="M20.7 27.5c-.4-3 .2-5.4 1.4-7.5h19.8c1.2 2.1 1.8 4.5 1.4 7.5-.9-2.4-2-3.9-3.4-4.5H24.1c-1.4.6-2.5 2.1-3.4 4.5z" fill="#1f1a1c" />
        <path d="M22.4 17.5C21.6 9 25.6 5.6 32 5.6S42.4 9 41.6 17.5z" fill="#2c2a33" /><path d="M25.6 12q.6-3 3.4-4" fill="none" stroke="#5d5a69" stroke-width="1.2" stroke-linecap="round" /><path d="M22.3 14.4q9.7 2 19.4 0l.1 3.4q-9.8 2-19.6 0z" fill="#8b6f52" />
        <path d="M15.8 17.6c1.6-1.8 4.4-1.5 6.4-.3q9.8 2.2 19.6 0c2-1.2 4.8-1.5 6.4.3-1 3-4.2 4.2-7.4 3.9q-8.8 1.2-17.6 0c-3.2.3-6.4-.9-7.4-3.9z" fill="#2c2a33" />
        <path d="M32 32.3c-1.4-1.1-3.2-1-4.3.1-1 1-2.4 1-3.5 0 .2 2.2 2.9 3.2 5.1 2.5 1.2-.4 2.1-1 2.7-1.8.6.8 1.5 1.4 2.7 1.8 2.2.7 4.9-.3 5.1-2.5-1.1 1-2.5 1-3.5 0-1.1-1.1-2.9-1.2-4.3-.1z" fill="#1f1a1c" />
        <path d="M29.4 36.2q2.6 1.8 5.2 0" fill="none" stroke="#2b1712" stroke-width="1.3" stroke-linecap="round" />
      </g>
    );
    case "ada": return (   // Königin mit langem Haar, Krone, Halskette und einem Geschenk in der Hand
      <g>
        <path d="M19.6 47.8q12.4 10 24.8 0l2.6 3q-15 12-30 0z" fill="#f2c14e" /><path d="M21.4 48.6q10.6 7.6 21.2 0" fill="none" stroke="#fff3c9" stroke-width=".8" />
        <path d="M26.6 44.4q5.4 5 10.8 0" fill="none" stroke="#fff" stroke-width="1.3" stroke-dasharray=".1 1.7" stroke-linecap="round" /><path d="M32 47.4l1.6 2-1.6 2.2-1.6-2.2z" fill="#2fb7a8" />
        <path d="M32 15.4C26 13.4 20 17.6 20.4 30c1-4 2.6-6.4 5-8 2.8-1.8 5.2-3.6 6.6-6.6zM32 15.4c6-2 12 2.2 11.6 14.6-1-4-2.6-6.4-5-8-2.8-1.8-5.2-3.6-6.6-6.6z" fill="#9c481d" />
        <path d="M18.7 29c-1.3 6-1.9 12-1 18 2 .8 4 .4 5-1-1.6-5-2-10.5-1-15.5zM45.3 29c1.3 6 1.9 12 1 18-2 .8-4 .4-5-1 1.6-5 2-10.5 1-15.5z" fill="#9c481d" /><path d="M19.6 33q-.8 6-.2 11M44.4 33q.8 6 .2 11" fill="none" stroke="#c46a35" stroke-width=".8" stroke-linecap="round" />
        <Crown gem="#2fb7a8" side="#d62839" />
        <path d="M39 51.5h12V61q-6 2-12 0z" fill="#e63946" /><path d="M37.8 48.6h14.4v3.6H37.8z" fill="#f2566a" /><path d="M43.8 48.6h2.4v13h-2.4z" fill="#ffe08a" />
        <path d="M45 48.6c-1.4-3.4-5.4-4-5.4-1.8 0 1.5 3 1.9 5.4 1.8zM45 48.6c1.4-3.4 5.4-4 5.4-1.8 0 1.5-3 1.9-5.4 1.8z" fill="#ffe08a" stroke="#d99a22" stroke-width=".6" />
      </g>
    );
    case "ida": return (   // Königin mit hochgestecktem Haar und Krone, hebt die Hand: „Nein danke!“
      <g>
        <path d="M22.4 46.8q9.6 8 19.2 0l3 2.6-2.6 2.6-2.4-1-2.2 2.6-2.6-1-2.8 2-2.8-2-2.6 1-2.2-2.6-2.4 1-2.6-2.6z" fill="#fff" stroke="#cfe6e2" stroke-width=".5" />
        <path d="M26.8 44.4q5.2 4.6 10.4 0" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray=".1 1.9" stroke-linecap="round" /><circle cx="32" cy="48" r="1.3" fill="#3fa7e0" stroke="#f2c14e" stroke-width=".6" />
        <path d="M20.7 28.4C19.6 19 24.6 15 32 15s12.4 4 11.3 13.4c-1.5-4-4.9-6.2-11.3-6.2s-9.8 2.2-11.3 6.2z" fill="#e6c479" /><path d="M24.6 22.6q1-3 3.4-4.6M39.4 22.6q-1-3-3.4-4.6M32 21.4v-3" fill="none" stroke="#c2994a" stroke-width=".8" stroke-linecap="round" />
        <Crown gem="#3fa7e0" side="#fff" />
        {[20.8, 43.2].map(x => <path d={`M${x} 32.6l1.3 2.2-1.3 1.9-1.3-1.9z`} fill="#3fa7e0" stroke="#f2c14e" stroke-width=".4" />)}
        <path d="M41.8 55.5h10.4l1.4 10H40.4z" fill="#17796e" /><rect x="41.2" y="53.6" width="11.6" height="3" rx="1.5" fill="#f2c14e" />
        <g fill={p.skin} stroke="#d8a583" stroke-width=".5">
          {[[43, 40.4], [45.3, 38.8], [47.6, 39.2], [49.9, 41]].map(([x, y]) => <rect x={x - 1.15} y={y} width="2.3" height="9" rx="1.15" />)}
          <path d="M42.6 51.2l-2.8-3.4q-1-1.5.2-2.2 1.1-.5 2 .7l1.6 2z" />
          <path d="M41.9 46.8h9.1v4.4q0 3.4-4.5 3.4t-4.6-3.4z" stroke="none" />
        </g>
        <path d="M43.4 50q2.6 1.6 5.6 0" fill="none" stroke="#d8a583" stroke-width=".6" stroke-linecap="round" />
      </g>
    );
    case "fiona": return (   // rote Locken, Schottenmütze mit Bommel, karierter Schal
      <g>
        <path d="M36.6 48.5l6.4-1.7 2.2 13.2-6 1.4z" fill="#a31f26" /><path d="M38.8 48.4l2.4 12.4M37.4 53l6.2-1.5M38.2 57.5l6.3-1.5" stroke="#f2c14e" stroke-width=".7" />
        <path d="M22.2 44.4q9.8 5.2 19.6 0l1.8 4.8q-11.6 6.6-23.2 0z" fill="#c1272d" /><path d="M25.6 46l-.8 5M29.6 47l-.4 5.3M34.4 47l.4 5.3M38.4 46l.8 5" stroke="#1f5e3a" stroke-width="1.2" /><path d="M21.4 47.2q10.6 5.8 21.2 0" fill="none" stroke="#f2c14e" stroke-width=".7" />
        <g fill="#e0562a">{[[20, 27, 3], [19, 32, 3.1], [19.8, 37, 2.9], [24.6, 22.4, 2.7], [28.8, 21.2, 2.7]].map(([x, y, r]) => <g><circle cx={x} cy={y} r={r} /><circle cx={64 - x} cy={y} r={r} /></g>)}<circle cx="32" cy="21" r="2.3" /></g>
        <g fill="none" stroke="#f58a5c" stroke-width=".8" stroke-linecap="round"><path d="M18.6 26q1.4-1.5 2.8 0M17.6 31q1.4-1.5 2.8 0M18.6 36q1.3-1.4 2.6 0M42.6 26q1.4-1.5 2.8 0M43.6 31q1.4-1.5 2.8 0M42.8 36q1.3-1.4 2.6 0M27.6 21q1.2-1.2 2.4 0M34 21q1.2-1.2 2.4 0" /></g>
        <path d="M17.4 16.8C16.2 10.8 23 7.6 32 7.6s15.8 3.2 14.6 9.2c-.6 2.9-4 3.7-6.8 3.3q-7.8-1.1-15.6 0c-2.8.4-6.2-.4-6.8-3.3z" fill="#21804a" />
        <path d="M25 8.4q-2.4 5-1.8 11.7M32 7.6v11.8M39 8.4q2.4 5 1.8 11.7M18.2 13.4q13.8-3.6 27.6 0" fill="none" stroke="#c1272d" stroke-width="1.3" /><path d="M28.4 7.8q-1 5-.8 11.8M35.6 7.8q1 5 .8 11.8M17.6 16.4q14.4-3.4 28.8 0" fill="none" stroke="#f2c14e" stroke-width=".5" />
        <path d="M20.6 18.7q11.4-2.4 22.8 0v2.3q-11.4-2.2-22.8 0z" fill="#155c33" /><circle cx="32" cy="6.4" r="3.2" fill="#d8343b" /><path d="M30.4 5.4q1.6-1.4 3.2 0" fill="none" stroke="#f28b8f" stroke-width=".8" stroke-linecap="round" />
        {[[25.4, 31], [27, 32], [37, 32], [38.6, 31]].map(([x, y]) => <circle cx={x} cy={y} r=".45" fill="#c46a3a" />)}
      </g>
    );
    case "sophie": return (   // Wiener Ballabend: Hochsteckfrisur mit Sternen, Perlen, Riesenrad-Anhänger
      <g>
        <path d="M18.6 48.4q13.4 9.6 26.8 0l2.6 3.4q-16 11.6-32 0z" fill="#fbd3df" /><path d="M17.4 52.4q14.6 9.6 29.2 0" fill="none" stroke="#fff" stroke-width="1.1" stroke-dasharray="1.6 1.4" stroke-linecap="round" />
        <path d="M26.4 44.8q5.6 6.4 11.2 0" fill="none" stroke="#f2c14e" stroke-width=".9" />
        <circle cx="32" cy="52.4" r="3.7" fill="#fff6d8" stroke="#d99a22" stroke-width="1" /><path d="M32 48.7v7.4M28.3 52.4h7.4M29.4 49.8l5.2 5.2M34.6 49.8l-5.2 5.2" stroke="#d99a22" stroke-width=".6" />
        {[0, 60, 120, 180, 240, 300].map(a => <circle cx={32 + 3.7 * Math.cos(a * Math.PI / 180)} cy={52.4 + 3.7 * Math.sin(a * Math.PI / 180)} r=".8" fill="#d62839" />)}
        <path d="M20.7 29C19.4 18.6 24.4 14.4 32 14.4S44.6 18.6 43.3 29c-.8-3.8-2.4-6.2-4.8-7.6-3.8.6-7.8 0-10.2-2.6-1.8 3.4-5.6 5-7.6 10.2z" fill="#764629" />
        <path d="M29.6 17.6q4 2.2 8.4 1.8M32 16q4 .4 7 2.4M22.8 22.4q1.2-3 3.4-4.6" fill="none" stroke="#a06a45" stroke-width=".8" stroke-linecap="round" />
        <path d="M21 31q-1.6 3-.4 6M43 31q1.6 3 .4 6" fill="none" stroke="#764629" stroke-width="1.1" stroke-linecap="round" />
        {[[24, 17.4, 1], [27.8, 14, 1.2], [36.2, 14, 1.2]].map(([x, y, r]) => <path transform={`translate(${x} ${y}) scale(${r})`} d="M0-2.4L.6-.6 2.4 0 .6.6 0 2.4-.6.6-2.4 0-.6-.6z" fill="#fff" stroke="#f2c14e" stroke-width=".3" />)}
        {[20.7, 43.3].map(x => <g><circle cx={x} cy="33" r=".9" fill="#f2c14e" /><circle cx={x} cy="35.2" r="1.5" fill="#fff" stroke="#cfc6c0" stroke-width=".4" /></g>)}
      </g>
    );
    case "mila": return (   // Blumenkranz mit Blättern, blonde Zöpfe, bestickte Bluse
      <g>
        <path d="M28 46.5h8V66h-8z" fill="#fff" stroke="#e8dfd0" stroke-width=".5" /><path d="M32 48.6l2.4 2.7-2.4 2.7-2.4-2.7zM32 55l2.4 2.7-2.4 2.7-2.4-2.7z" fill="#d62839" /><path d="M32 50.1l1.1 1.2-1.1 1.2-1.1-1.2zM32 56.5l1.1 1.2-1.1 1.2-1.1-1.2z" fill="#fff" />
        <path d="M28 47v19M36 47v19" stroke="#27568b" stroke-width="1" stroke-dasharray="1.2 1" /><path d="M14.6 57l2.4-2 2.4 2 2.4-2 2.4 2M39.8 57l2.4-2 2.4 2 2.4-2 2.4 2" fill="none" stroke="#d62839" stroke-width="1.2" stroke-linejoin="round" />
        <path d="M27 44.6q5 4.2 10 0" fill="none" stroke="#d62839" stroke-width="1.7" stroke-dasharray=".1 2" stroke-linecap="round" />
        <Braids hair="#f0c04f" line="#c9952b" ribbon="#d62839" />
        <path d="M32 16C26 14 20 18 20.5 28.6c1.2-3.4 2.8-5.4 5.2-6.8 2.8-1.6 5-3 6.3-5.8zM32 16c6-2 12 2 11.5 12.6-1.2-3.4-2.8-5.4-5.2-6.8-2.8-1.6-5-3-6.3-5.8z" fill="#f0c04f" /><path d="M24.4 20q2.8-1 4.6-2.8M39.6 20q-2.8-1-4.6-2.8" fill="none" stroke="#cf9a2c" stroke-width=".8" stroke-linecap="round" />
        <path d="M20.4 20.5Q24 13.5 32 13.2t11.6 7.3" fill="none" stroke="#3f8f4f" stroke-width="2" stroke-linecap="round" /><path d="M22.6 15.4l-2.4-2.2 3.4.4zM28.6 12.4l-.8-3 2.6 2.2zM35.4 12.4l.8-3-2.6 2.2zM41.4 15.4l2.4-2.2-3.4.4z" fill="#58ab62" />
        <Blossom x={20.8} y={19.6} c="#e63946" r={1.05} /><Blossom x={25.2} y={15.4} c="#3f8fe0" r={1.1} /><Blossom x={32} y={13} c="#fff" r={1.35} /><Blossom x={38.8} y={15.4} c="#e63946" r={1.1} /><Blossom x={43.2} y={19.6} c="#3f8fe0" r={1.05} />
      </g>
    );
    case "erik": return (   // Wikinger: Helm mit Hörnern, geflochtener Bart, Fellumhang
      <g>
        {[17.5, 22, 26.5, 37.5, 42, 46.5].map((x, i) => <circle cx={x} cy={[51, 48.8, 48, 48, 48.8, 51][i]} r="3.5" fill="#cdb48f" />)}
        {[19.6, 24.2, 39.8, 44.4].map(x => <circle cx={x} cy="51.8" r="2.9" fill="#e4d0ae" />)}
        <path d="M20.7 28.4c-.2 9.8 4.6 17.6 11.3 17.6s11.5-7.8 11.3-17.6c-1 3-2.6 4.4-4.9 4.2-2-1.8-4.4-1.8-6.4-.6-2-1.2-4.4-1.2-6.4.6-2.3.2-3.9-1.2-4.9-4.2z" fill="#e3b04b" />
        <path d="M28.8 35.4q3.2 2.6 6.4 0" fill="#fff" stroke="#8a5a1c" stroke-width="1" stroke-linejoin="round" /><path d="M25 37q.4 3.6 2.6 6M39 37q-.4 3.6-2.6 6M30 39.4q.2 2.6 1 4.2M34 39.4q-.2 2.6-1 4.2" fill="none" stroke="#bd8829" stroke-width=".8" stroke-linecap="round" />
        <ellipse cx="32" cy="47.6" rx="2.8" ry="2.3" fill="#e3b04b" stroke="#bd8829" stroke-width=".6" /><path d="M29.9 49.4h4.2v2h-4.2z" fill="#8796a8" /><path d="M30.2 51.4h3.6L32 56z" fill="#e3b04b" stroke="#bd8829" stroke-width=".5" />
        <path d="M21 17.8c-5.8 1-10.2-3-9.8-10.4 2 3.8 5.4 5.2 10.4 4.8zM43 17.8c5.8 1 10.2-3 9.8-10.4-2 3.8-5.4 5.2-10.4 4.8z" fill="#f6ecd4" stroke="#bfa878" stroke-width=".7" stroke-linejoin="round" /><path d="M17.6 12.2l-1.4 5M46.4 12.2l1.4 5" stroke="#bfa878" stroke-width=".9" />
        <path d="M20.2 22.5C19.6 11.6 24.6 7.8 32 7.8s12.4 3.8 11.8 14.7z" fill="#a9b4c0" stroke="#6c7680" stroke-width=".8" /><path d="M24 15.5q.8-3.8 3.8-5.2" fill="none" stroke="#dfe6ee" stroke-width="1.3" stroke-linecap="round" />
        <path d="M30.3 7.8h3.4v13h-3.4z" fill="#c98f3c" /><path d="M19.6 19.4q12.4-3.4 24.8 0l-.2 4q-12.2-3.6-24.4 0z" fill="#c98f3c" stroke="#8f5f1e" stroke-width=".6" />
        {[22.6, 27.2, 32, 36.8, 41.4].map((x, i) => <circle cx={x} cy={[20.5, 19.7, 19.4, 19.7, 20.5][i]} r=".8" fill="#ffe3a6" />)}<circle cx="32" cy="12.6" r=".8" fill="#ffe3a6" />
      </g>
    );
    case "arjun": return (   // junger König mit Krone, bestickter Kragen, kleiner Elefant
      <g>
        <path d="M27 43.8q5 3.6 10 0l1 4.2q-6 4-12 0z" fill="#63299f" stroke="#f2c14e" stroke-width=".8" /><path d="M32 49.5V66" stroke="#f2c14e" stroke-width="2.6" /><path d="M32 51.5v14" stroke="#fff3c9" stroke-width="1" stroke-dasharray=".1 2.4" stroke-linecap="round" />
        <path d="M21.4 49.4q-1 8 1.6 16" fill="none" stroke="#f2c14e" stroke-width=".9" stroke-dasharray="1.8 1.2" />
        <path d="M20.7 28.2C19.6 18.8 24.4 15 32 15s12.4 3.8 11.3 13.2c-1.1-3.2-2.7-5.2-4.9-6-4 1-9 .8-12.8 0-2.2.8-3.8 2.8-4.9 6z" fill="#2b2428" />
        <Crown gem="#2fa36b" side="#d62839" />
        <circle cx="38.9" cy="49.6" r="4" fill="#a7b2c4" /><circle cx="50.3" cy="49.6" r="4" fill="#a7b2c4" /><circle cx="39.1" cy="49.8" r="2.3" fill="#f0b6c0" /><circle cx="50.1" cy="49.8" r="2.3" fill="#f0b6c0" />
        <g transform="translate(-2.2 -1)"><path d="M40.8 64q0-7 6-7t6 7z" fill="#bdc7d6" /><circle cx="46.8" cy="51.4" r="5.3" fill="#c6cfdd" />
        <path d="M43.2 47.6q3.6-2.6 7.2 0l-3.6 2.8z" fill="#f2c14e" stroke="#b8860b" stroke-width=".4" /><circle cx="46.8" cy="48" r=".8" fill="#d62839" />
        <circle cx="44.6" cy="51.4" r=".8" fill={INK} /><circle cx="49" cy="51.4" r=".8" fill={INK} />
        <path d="M46.8 52.6q.2 4 .2 5.2 0 2-1.8 1.8" fill="none" stroke="#9aa6ba" stroke-width="2.6" stroke-linecap="round" /><path d="M46.8 52.6q.2 4 .2 5.2 0 2-1.8 1.8" fill="none" stroke="#c6cfdd" stroke-width="1.7" stroke-linecap="round" /></g>
      </g>
    );
    case "carmen": return (   // Flamenco: Mittelscheitel, tiefer Knoten, Rose, Kreolen, gepunktetes Kleid
      <g>
        <path d="M12 66c0-9 4-15.4 9-17.8 3.2 3.6 6.8 5.2 11 5.2s7.8-1.6 11-5.2c5 2.4 9 8.8 9 17.8z" fill="#c8203a" />
        <path d="M20.4 48.6c3 4.4 7 6.2 11.6 6.2s8.6-1.8 11.6-6.2c1.4.6 2.4 1.4 3.2 2.4-3.4 5.4-8.6 8-14.8 8S20.6 56.4 17.2 51c.8-1 1.8-1.8 3.2-2.4z" fill="#e5415a" />
        {[[19, 57], [24.5, 61.5], [32, 62.5], [39.5, 61.5], [45, 57]].map(([x, y]) => <circle cx={x} cy={y} r="1.1" fill="#fff" opacity=".9" />)}
        <path d="M32 15.4C26 13.4 20 17.6 20.4 28.6c1-3.4 2.6-5.6 5-7.2 2.8-1.8 5.2-3.2 6.6-6zM32 15.4c6-2 12 2.2 11.6 13.2-1-3.4-2.6-5.6-5-7.2-2.8-1.8-5.2-3.2-6.6-6z" fill="#2a1c1f" />
        <path d="M24 18.8q3.4-2.4 6.4-2.8M40 18.8q-3.4-2.4-6.4-2.8" fill="none" stroke="#5a3f45" stroke-width=".8" stroke-linecap="round" />
        <g transform="translate(22.6 18.4)">
          {[0, 72, 144, 216, 288].map(a => <ellipse cx="0" cy="-2.3" rx="1.9" ry="2.3" fill="#e0233f" transform={`rotate(${a})`} />)}
          <circle r="1.8" fill="#a50f2a" /><path d="M-.9 0q.9-1 1.8 0" fill="none" stroke="#f38a9b" stroke-width=".5" />
          <path d="M-3 2.6q-2.6.2-3.2 2.4 2.6.4 3.8-1.4z" fill="#3c8a4c" />
        </g>
        <circle cx="20.6" cy="34.6" r="1.9" fill="none" stroke="#f2c14e" stroke-width="1" /><circle cx="43.4" cy="34.6" r="1.9" fill="none" stroke="#f2c14e" stroke-width="1" />
      </g>
    );
    case "emma": return (   // blonder Bob mit Seitenpony und Haarreif, Blazer mit gestreifter Krawatte
      <g>
        <path d="M26.8 44.4L32 50l5.2-5.6 2.4 2.2L32 60l-7.6-13.4z" fill="#fff" />
        <path d="M30.4 50h3.2l-.6 2.2L34.6 62 32 65l-2.6-3L31 52.2z" fill="#c8203a" /><path d="M30.4 55.6l3.4-1.6M30 59.4l4.2-2" stroke="#f2c14e" stroke-width=".9" />
        <path d="M24.4 46.2L32 61l-3 5H20zM39.6 46.2L32 61l3 5h9z" fill="#1d3159" />
        <path d="M20.8 29.4C19.8 18.6 25 14 32.4 14c7.4 0 12 5 10.9 15.2-.9-4-2.7-6.6-5.3-8.2-3.4 3.6-10.6 3.2-17.2 8.4z" fill="#f0c462" />
        <path d="M25.4 21.6q5.6-.8 10-3.6M23.6 24.2q3-1.6 6-2" fill="none" stroke="#d29a3a" stroke-width=".8" stroke-linecap="round" />
        <path d="M20 19.4C23 13.6 27 11.8 32 11.8s9 1.8 12 7.6" fill="none" stroke="#c8203a" stroke-width="2" stroke-linecap="round" />
      </g>
    );
    case "leopold": return (   // König: gepflegter Bart, Krone, Hermelinkragen mit Spange
      <g>
        <path d="M17.6 48.4C21.4 45 26 43.6 27.6 43.4L32 47l4.4-3.6c1.6.2 6.2 1.6 10 5l2.8 6.2C44 58 38 59 32 59s-12-1-17.2-4.4z" fill="#fbf7ef" />
        {[[20.5, 51.5], [25.5, 49.5], [25, 54.8], [39, 54.8], [38.5, 49.5], [43.5, 51.5]].map(([x, y]) => <path d={`M${x} ${y}l.8 2.2h-1.6z`} fill="#2a2230" />)}
        <circle cx="32" cy="52.6" r="2.6" fill="#f2c14e" stroke="#b8860b" stroke-width=".7" /><circle cx="32" cy="52.6" r="1" fill="#2f6fd0" />
        <path d="M20.8 28.4c0 8.6 4.6 13.8 11.2 13.8s11.2-5.2 11.2-13.8c-1 3-2.6 4.4-4.8 4.2-2-1.8-4.4-1.8-6.4-.6-2-1.2-4.4-1.2-6.4.6-2.2.2-3.8-1.2-4.8-4.2z" fill="#7d4b29" />
        <path d="M28.8 35.4q3.2 2.6 6.4 0" fill="#fff" stroke="#3d2314" stroke-width="1" stroke-linejoin="round" />
        <path d="M21 25.6C21 20 25 17.6 32 17.6s11 2.4 11 8c-2.6-3-6.2-4.2-11-4.2s-8.4 1.2-11 4.2z" fill="#7d4b29" />
        <Crown />
      </g>
    );
    case "jordi": return (   // Barretina: rote Mütze, die zur Seite fällt; Weste und rote Schärpe
      <g>
        <path d="M11 66c0-9 3.4-15 9.4-18.2L27 66zM53 66c0-9-3.4-15-9.4-18.2L37 66z" fill="#3c4a63" />
        <path d="M27.4 44.4L32 48.8l4.6-4.4 2 2-4 6L32 49.6l-2.6 2.8-4-6z" fill="#fff" stroke="#d8d2c4" stroke-width=".5" />
        <circle cx="32" cy="55" r=".8" fill="#b9b2a3" /><circle cx="32" cy="59" r=".8" fill="#b9b2a3" />
        <path d="M20.6 27.4c-.4-3 .2-5.4 1.8-7h19.2c1.6 1.6 2.2 4 1.8 7-1-2.4-2.2-3.8-3.8-4.4H24.4c-1.6.6-2.8 2-3.8 4.4z" fill="#2a1f1c" />
        <path d="M20.2 20.6C18.8 11.6 24 6.8 32.6 7c8.4.2 14.6 4 17.2 11.4 1.4 4.2-.4 8.2-3.6 8.4-2 .2-2.8-1.8-2.4-4.2.2-1.2.2-1.8-.2-2.6z" fill="#d9262e" />
        <path d="M37 9.6c5 1.6 8.4 5 9.8 10.2M30 9q-4.6.8-6.6 4.6" fill="none" stroke="#a81822" stroke-width="1" stroke-linecap="round" />
        <path d="M19.8 19.2q12.2-3.8 24.4 0l-.2 4.2q-12-3.6-24 0z" fill="#241d1f" />
      </g>
    );
    case "juri": return (   // Fellmütze mit Klappen, Wollmantel mit Fellkragen
      <g>
        <path d="M30.6 52h2.8v14h-2.8z" fill="#21456b" /><circle cx="36" cy="57" r="1" fill="#f2c14e" /><circle cx="36" cy="62" r="1" fill="#f2c14e" />
        {[18.5, 23, 27.5, 32, 36.5, 41, 45.5].map((x, i) => <circle cx={x} cy={[50.5, 48.4, 47.8, 48.6, 47.8, 48.4, 50.5][i]} r="3.4" fill="#b98557" />)}
        {[20.8, 25.2, 29.8, 34.2, 38.8, 43.2].map(x => <circle cx={x} cy="51.4" r="2.8" fill="#cf9f70" />)}
        <path d="M21 19.6C20.4 11 25 7.4 32 7.4S43.6 11 43 19.6z" fill="#35618f" /><path d="M32 7.4v8M26 9.4q-2 3-2 7M38 9.4q2 3 2 7" fill="none" stroke="#21456b" stroke-width=".8" />
        <path d="M19.6 21.6c-1-3.4 1-6.8 4-7.4 1.4-1.6 3.8-1.8 5.2-.8 1.8-1.2 4.6-1.2 6.4 0 1.4-1 3.8-.8 5.2.8 3 .6 5 4 4 7.4-.4 1.6-2.4 2-3.6 1.2-5.8-1.8-11.8-1.8-17.6 0-1.2.8-3.2.4-3.6-1.2z" fill="#b98557" />
        <path d="M23.6 19.2q1-1.8 2.6-2M29.4 18.2q1.2-1.6 3-1.6M36.4 18.4q1.6-1 2.8.2" fill="none" stroke="#e0b88c" stroke-width="1" stroke-linecap="round" />
      </g>
    );
    case "philippe": return (   // Musiker am Hof: gepuderte Perücke mit Rollen, Spitzenjabot, Goldborte
      <g>
        <path d="M24.4 45.8L30 66h-5L20 48zM39.6 45.8L34 66h5l5-18z" fill="#f2c14e" />
        <path d="M27.4 43.8q4.6 3.6 9.2 0l1.2 4.4q-5.8 3-11.6 0z" fill="#fff" stroke="#d5dbe5" stroke-width=".5" />
        <path d="M28.2 48.6q3.8 2 7.6 0l1.6 5.2q-1.4 1.4-2.8.4-1.2 1.4-2.6.2-1.4 1.2-2.6-.2-1.4 1-2.8-.4zM29.4 54.6q2.6 1.4 5.2 0l1 4.4q-1.8 1.4-3.6.2-1.8 1.2-3.6-.2z" fill="#fff" stroke="#d5dbe5" stroke-width=".5" />
        <path d="M20.6 26.8C18.4 14.8 23.6 8.6 32 8.6s13.6 6.2 11.4 18.2c-1.2-4.8-5-7.4-11.4-7.4s-10.2 2.6-11.4 7.4z" fill="#f4f6fa" stroke="#c9d1de" stroke-width=".6" />
        <path d="M26 18.6q.6-5 4.4-7.8M32 18.2v-8M38 18.6q-.6-5-4.4-7.8" fill="none" stroke="#c9d1de" stroke-width=".8" stroke-linecap="round" />
        {[[19.4, 25.6], [19, 30.2], [19.6, 34.8], [44.6, 25.6], [45, 30.2], [44.4, 34.8]].map(([x, y]) => (
          <g><ellipse cx={x} cy={y} rx="3.4" ry="2.5" fill="#f4f6fa" stroke="#c9d1de" stroke-width=".6" /><ellipse cx={x} cy={y} rx="1.3" ry=".9" fill="#d5dce8" /></g>
        ))}
      </g>
    );
    case "vesna": return (   // Bergsteigerin: Strickmütze mit Bommel, Zopf über der Schulter, Jacke
      <g>
        <path d="M26 44.6l6 5.4 6-5.4 4 2.6-6.4 6.2L32 51l-3.6 2.4-6.4-6.2z" fill="#245c91" /><path d="M32 51v15" stroke="#f2c14e" stroke-width="1.2" />
        <path d="M20.6 28.8c-.6-3.6 0-6.4 1.6-8.4h19.6c1.6 2 2.2 4.8 1.6 8.4-1.4-3.2-4-5.2-7.4-5.4-2.8 2-10.8 1-15.4 5.4z" fill="#7d4a29" />
        {[[44.8, 36.5, 3], [45.6, 41, 2.9], [45.2, 45.4, 2.7], [44, 49.4, 2.4]].map(([x, y, r]) => <ellipse cx={x} cy={y} rx={r} ry="2.7" fill="#7d4a29" stroke="#5a3118" stroke-width=".6" />)}
        <path d="M41.8 51.8h4v2h-4z" fill="#e4572e" /><path d="M42.2 53.8q1.6 4 .2 5 3 .2 3-5z" fill="#7d4a29" />
        <path d="M20.2 19.4C20 10.8 25 7.6 32 7.6s12 3.2 11.8 11.8z" fill="#e4572e" />
        <path d="M22.4 14.6l2.4-2.6 2.4 2.6 2.4-2.6 2.4 2.6 2.4-2.6 2.4 2.6 2.4-2.6 2.4 2.6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linejoin="round" />
        <rect x="19.2" y="17.4" width="25.6" height="4.6" rx="2.3" fill="#f7efe2" /><path d="M23 18v3.4M26.6 18v3.4M30.2 18v3.4M33.8 18v3.4M37.4 18v3.4M41 18v3.4" stroke="#d8cbb4" stroke-width=".7" />
        <circle cx="32" cy="6.4" r="3.4" fill="#f7efe2" /><path d="M30.4 5.6q1.6-1.6 3.2 0" fill="none" stroke="#d8cbb4" stroke-width=".7" />
      </g>
    );
    case "alexej": return (   // Seitenscheitel, Anzug mit Einstecktuch, auf der Schulter seine Katze
      <g>
        <path d="M27 44.4L32 49.6l5-5.2 2 2L32 58l-7-11.6z" fill="#fff" /><path d="M30.6 49.8h2.8l1 9.6L32 63l-2.4-3.6z" fill="#27568b" />
        <path d="M25 46.4L32 60l-3.4 6H21zM39 46.4L32 60l3.4 6H43z" fill="#37424c" /><path d="M19.6 55.2l4-1.2.4 2.6-4 .8z" fill="#c8203a" />
        <path d="M20.7 27.4C19.6 17.8 24 13.6 31 13.6c8.4 0 13.4 4 12.3 13.8-.8-3-2-5-3.7-6.2-5.6.6-10.2-.6-12.8-3-1.4 3.8-4 6-6.1 9.2z" fill="#a46c38" />
        <path d="M27.4 17.8q5-2.4 11 .2M30 15.6q4.6-.8 8.6 1.2" fill="none" stroke="#7d4e24" stroke-width=".8" stroke-linecap="round" />
        <path d="M39.6 62c-.6-6.4 2.2-10 7.2-10s8.4 3.6 8 10z" fill="#f0a04b" />
        <path d="M42 41.4l.4 5M52.4 41.4l-.6 5" stroke="#f0a04b" stroke-width="0" />
        <path d="M41.6 47.4l.2-6.4 4 2.8h3l4-2.8.2 6.4c.2 4-2.4 6.4-5.7 6.4s-5.9-2.4-5.7-6.4z" fill="#f0a04b" />
        <path d="M42.8 43.2l1.8 1.4-1.6 1.6zM51.8 43.2L50 44.6l1.6 1.6z" fill="#f7cfa4" />
        <path d="M47.3 44v2M45.6 44.4l.4 1.6M49 44.4l-.4 1.6" stroke="#c46f1e" stroke-width=".8" stroke-linecap="round" />
        <ellipse cx="45.2" cy="48.2" rx=".8" ry="1.1" fill="#2a2230" /><ellipse cx="49.4" cy="48.2" rx=".8" ry="1.1" fill="#2a2230" />
        <path d="M46.6 49.8h1.4l-.7.8z" fill="#d6556b" /><path d="M47.3 50.6q-1 1.2-1.9.5M47.3 50.6q1 1.2 1.9.5" fill="none" stroke="#2a2230" stroke-width=".5" stroke-linecap="round" />
      </g>
    );
    case "aaron": return (   // dunkle Locken, runde Brille, Rollkragen unter offener Jacke
      <g>
        <path d="M26.4 43.6q5.6 3 11.2 0l.8 5q-6.4 3.4-12.8 0z" fill="#b2532f" /><path d="M28.6 45.2v4.4M32 45.8v4.4M35.4 45.2v4.4" stroke="#8f3f22" stroke-width=".7" />
        <path d="M11 66c0-9 3.6-15.4 10.4-18.4L27.6 66zM53 66c0-9-3.6-15.4-10.4-18.4L36.4 66z" fill="#2f3f57" /><path d="M21.4 47.6l4 3.4-1.4 5-4-6zM42.6 47.6l-4 3.4 1.4 5 4-6z" fill="#22304a" />
        <g fill="#45302a">{[[22.4, 20, 3.2], [25.6, 17, 3.6], [30, 15.4, 3.7], [34.6, 15.4, 3.7], [38.8, 17, 3.6], [41.8, 20, 3.2]].map(([x, y, r]) => <circle cx={x} cy={y} r={r} />)}</g>
        <g fill="none" stroke="#6b4c40" stroke-width=".8" stroke-linecap="round"><path d="M24.4 16.4q1.4-1.6 2.8-.4M28.8 14.2q1.6-1.4 3 0M34 14.2q1.6-1.2 3 .2M38.4 16.6q1.4-1 2.4.6M26.4 11.6q1.4-1.2 2.8 0M34.8 11.4q1.4-1.2 2.8 0" /></g>
        <g fill="#fff" fill-opacity=".22" stroke="#3b2f2a" stroke-width="1"><circle cx="27.6" cy="28.4" r="3.9" /><circle cx="36.4" cy="28.4" r="3.9" /></g>
        <path d="M31.5 28q.5-.6 1 0M23.7 27.8l-2.7-.8M40.3 27.8l2.7-.8" fill="none" stroke="#3b2f2a" stroke-width="1" stroke-linecap="round" />
      </g>
    );
    case "mieke": return (   // weiße Spitzenhaube mit Flügeln, blonde Zöpfe, Schürze mit Tulpe
      <g>
        <path d="M22 66V53q0-3 3-3h14q3 0 3 3v13z" fill="#fff" /><path d="M25 50l1.4-5.6M39 50l-1.4-5.6" stroke="#fff" stroke-width="2.6" stroke-linecap="round" />
        <path d="M32 64v-5" stroke="#2f8a4f" stroke-width="1.2" /><path d="M32 62q-3-.4-3.4-3 2.8.2 3.4 3zM32 62q3-.4 3.4-3-2.8.2-3.4 3z" fill="#2f8a4f" /><path d="M28.8 53l1.7 1.3L32 52.2l1.5 2.1 1.7-1.3v3.6q0 2.8-3.2 2.8t-3.2-2.8z" fill="#e0233f" />
        {[[19.6, 36], [19, 40], [19.4, 44], [44.4, 36], [45, 40], [44.6, 44]].map(([x, y]) => <ellipse cx={x} cy={y} rx="2.5" ry="2.4" fill="#f0c04f" stroke="#cf9a2c" stroke-width=".6" />)}
        <path d="M17.6 46h4v1.8h-4zM42.4 46h4v1.8h-4z" fill="#27568b" />
        <path d="M21 26.4C21.2 20 25.4 17 32 17s10.8 3 11 9.4c-3-3.6-7-5-11-5.8-4 .8-8 2.2-11 5.8z" fill="#f0c04f" />
        <path d="M19.4 24.4C17.8 13 23.4 7 32 7s14.2 6 12.6 17.4c-2.2-4.6-6.4-6.8-12.6-6.8s-10.4 2.2-12.6 6.8z" fill="#fff" stroke="#c9d6e6" stroke-width=".7" />
        <path d="M19.6 24.2c-4.4 1.4-8.2-.6-9.4-5 3 1.4 6.2.8 9-1.4zM44.4 24.2c4.4 1.4 8.2-.6 9.4-5-3 1.4-6.2.8-9-1.4z" fill="#fff" stroke="#c9d6e6" stroke-width=".7" stroke-linejoin="round" />
        {[21.4, 24.8, 28.4, 32, 35.6, 39.2, 42.6].map((x, i) => <circle cx={x} cy={[20.4, 17.6, 15.9, 15.4, 15.9, 17.6, 20.4][i]} r=".8" fill="#a9c4e4" />)}
      </g>
    );
    case "greta": return (   // Filzhut mit Kordel und Feder, rotbraune Zöpfe, grünes Mieder
      <g>
        <path d="M21.4 66l1.8-14.6 4.6-3.2L32 54l4.2-5.8 4.6 3.2L42.6 66z" fill="#2f7d4f" /><path d="M29 56.4l6 2.6M35 56.4L29 59M29 60.6l6 2.6M35 60.6l-6 2.6" stroke="#f2c14e" stroke-width=".8" />
        <Braids hair="#bb5426" line="#8c3814" ribbon="#c8203a" />
        <path d="M21 27.6C20.4 21.6 24.6 18 32 18s11.6 3.6 11 9.6c-2.4-3.8-6.4-5.4-11-5.8-4.6.4-8.6 2-11 5.8z" fill="#bb5426" />
        <path d="M22.4 18.4C22 11 25.4 6.6 29 7.4c2 .4 4 .4 6 0 3.6-.8 7 3.6 6.6 11z" fill="#3c8f5c" /><path d="M30 8q2 1.6 4 0" fill="none" stroke="#256b40" stroke-width=".9" stroke-linecap="round" />
        <path d="M22.3 15.4q9.7 2.6 19.4 0l.1 3q-9.8 2.2-19.6 0z" fill="#f2c14e" />
        <path d="M16.4 18.6q15.6 3.6 31.2 0 1.4 2.2-1.6 3Q32 24.6 18 21.6q-3-.8-1.6-3z" fill="#2f7d4f" />
        <path d="M40.4 16.6C41 9.8 44.6 5.4 50.4 4c.4 5.8-3 10.8-8.4 13z" fill="#fbf7ef" stroke="#cfd6df" stroke-width=".6" /><path d="M41.4 16.4q4-5.4 7.8-10.8" fill="none" stroke="#b9c2ce" stroke-width=".7" />
      </g>
    );
  }
}

type Flag = "it" | "sicily" | "fr" | "gb" | "scotland" | "at" | "nordic" | "in" | "es" | "nl";
const FLAG_OF: Partial<Record<Key, Flag>> = {
  luca: "it", rosa: "sicily", amelie: "fr", oliver: "gb", fiona: "scotland", sophie: "at", erik: "nordic", arjun: "in",
  carmen: "es", emma: "gb", philippe: "fr", mieke: "nl",
};

/** Vereinfachte Flaggen auf 15×10 (oben rechts als kleines Abzeichen). */
function FlagShape({ f }: { f: Flag }): JSX.Element {
  const tri = (a: string, b: string, c: string, vertical: boolean) => vertical
    ? <g><rect width="5" height="10" fill={a} /><rect x="5" width="5" height="10" fill={b} /><rect x="10" width="5" height="10" fill={c} /></g>
    : <g><rect width="15" height="3.34" fill={a} /><rect y="3.33" width="15" height="3.34" fill={b} /><rect y="6.66" width="15" height="3.34" fill={c} /></g>;
  switch (f) {
    case "it": return tri("#009246", "#ffffff", "#ce2b37", true);
    case "fr": return tri("#0055a4", "#ffffff", "#ef4135", true);
    case "nl": return tri("#ae1c28", "#ffffff", "#21468b", false);
    case "es": return <g><rect width="15" height="10" fill="#aa151b" /><rect y="2.5" width="15" height="5" fill="#f1bf00" /></g>;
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
  const beard = k === "erik" || k === "leopold" || k === "oliver";
  return (
    <svg class={`opening-character opening-character--${color}`} viewBox="0 0 64 64" width={`${size}px`} height={`${size}px`}
      role="img" aria-label={`Figur: ${p.name} erklärt ${name ?? "diese Eröffnung"}`}>
      <defs><clipPath id={clip}><circle cx="32" cy="32" r="30" /></clipPath></defs>
      <circle cx="32" cy="32" r="30" fill={p.bg} />
      <g clip-path={`url(#${clip})`}>
        <Behind k={k} />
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
