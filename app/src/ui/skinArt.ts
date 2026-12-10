/**
 * Figuren-Skins als echte, veränderte Figuren: Grundfigur (eigener Satz, pieces.ts) plus Kostüm im selben 45 × 45-Raster.
 * Erste Fassung – einzelne Kostüme lassen sich später durch Grafiken eines Zeichners ersetzen,
 * ohne dass sich am Rest etwas ändert (nur die Datei hier).
 */
import type { Side } from "../core/types";
import { SKINS } from "../core/skins";
import { pieceInner, type Role } from "./pieces";
import { SKIN_PICTURES } from "./skinImages";

const ROLE_OF_SLOT: Record<string, string> = {
  king: "king", queen: "queen", "rook-a": "rook", "rook-h": "rook", "knight-b": "knight", "knight-g": "knight", "bishop-c": "bishop", "bishop-f": "bishop",
};
export const roleOfSlot = (slot: string): string => ROLE_OF_SLOT[slot] ?? "pawn";

const S = `stroke="#000" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"`;
/** Gesicht/Fläche auf schwarzen Figuren: hell, damit das Kostüm lesbar bleibt. */
const ink = (c: Side) => (c === "white" ? "#000" : "#fff");

type Costume = (c: Side) => string;

const COSTUMES: Record<string, Costume> = {
  // ---------- König ----------
  "king-weihnachtsmann": c => `
    <path d="M15 13 C16 5 24 1.5 31 6 C29 7 28 9 28.5 13 Z" fill="#d62828" ${S}/>
    <circle cx="31.5" cy="6" r="2.2" fill="#fff" ${S}/>
    <rect x="14" y="11.5" width="17" height="3.4" rx="1.7" fill="#fff" ${S}/>
    <path d="M17 26 C17 33 22.5 36 22.5 36 C22.5 36 28 33 28 26 C25.5 28 19.5 28 17 26 Z" fill="#fff" ${S}/>
    <path d="M19.5 24.8 q3 1.6 6 0" stroke="${ink(c)}" stroke-width="1" fill="none"/>`,
  // ---------- Dame ----------
  "queen-zauberin": () => `
    <path d="M14.5 11 L24 0.8 L30.5 11 Z" fill="#7b3fc4" ${S}/>
    <ellipse cx="22.5" cy="11" rx="10" ry="2.2" fill="#5a2a99" ${S}/>
    <path d="M21.5 5.5 l.6 1.3 1.4.1-1.1.9.4 1.4-1.3-.8-1.2.8.4-1.4-1.1-.9 1.4-.1z" fill="#ffd84a"/>
    <path d="M36 33 L41.5 19.5" stroke="#6b4423" stroke-width="1.8"/>
    <path d="M41.5 16.2 l.9 2 2.2.2-1.7 1.4.6 2.1-2-1.2-1.9 1.2.6-2.1-1.7-1.4 2.2-.2z" fill="#ffd84a" ${S}/>`,
  // ---------- Türme ----------
  "rook-a-burgturm": () => `
    <path d="M10 13 L22.5 3.5 L35 13 Z" fill="#c0392b" ${S}/>
    <path d="M22.5 3.5 V0.4" stroke="#000" stroke-width="1"/>
    <path d="M22.5 0.4 l5 1.5 -5 1.5z" fill="#2b7de9"/>
    <rect x="20" y="22" width="5" height="7" rx="2.5" fill="#6b4423" ${S}/>`,
  "rook-h-leuchtturm": () => `
    <path d="M14 19 h17 M13.5 26 h18 M13 33 h19" stroke="#d62828" stroke-width="3.2"/>
    <rect x="17.5" y="4" width="10" height="5.5" rx="1" fill="#ffe680" ${S}/>
    <path d="M16 4 L22.5 0.6 L29 4 Z" fill="#d62828" ${S}/>
    <path d="M17.5 6.6 L3 2 M17.5 6.6 L3 11 M27.5 6.6 L42 2 M27.5 6.6 L42 11" stroke="#ffd84a" stroke-width="1.3" opacity=".9"/>`,
  // ---------- Springer ----------
  "knight-b-ritter": () => `
    <path d="M12.5 11 C14 7 21 5.5 25 8.5 L26 17 C22 18.5 16 18 12 16.5 Z" fill="#b8c2cc" ${S}/>
    <path d="M13 13.3 h11.5" stroke="#000" stroke-width="1.6"/>
    <path d="M24.5 8 C27 2 33 1 36 3.5 C32 4 29 6 27.5 10 Z" fill="#d62828" ${S}/>`,
  "knight-g-einhorn": () => `
    <path d="M13.5 10.5 L7.5 0.5 L17 8.6 Z" fill="#ffd84a" ${S}/>
    <path d="M9.6 3.8 l3 1.4 M11.4 6.4 l2.6 1.2" stroke="#c9961a" stroke-width=".9"/>
    <path d="M24 8 C30 9 35 14 36 22" stroke="#ff5fa2" stroke-width="2.4" fill="none"/>
    <path d="M25 10.5 C30 12 34 16.5 34.6 23" stroke="#9b6bff" stroke-width="2.2" fill="none"/>
    <path d="M25.6 13.4 C29.5 15 32.4 19 33 24.5" stroke="#4cc3ff" stroke-width="2" fill="none"/>`,
  // ---------- Läufer ----------
  "bishop-c-zauberer": c => `
    <path d="M14.5 12 L23 0.6 L30.5 12 Z" fill="#2b5fd9" ${S}/>
    <ellipse cx="22.5" cy="12" rx="10.5" ry="2.3" fill="#1f449c" ${S}/>
    <circle cx="23" cy="6.5" r="1.1" fill="#ffd84a"/><circle cx="20.4" cy="9.4" r=".8" fill="#ffd84a"/><circle cx="25.7" cy="9.7" r=".7" fill="#ffd84a"/>
    <path d="M17.5 17 C17.5 25 22.5 29 22.5 29 C22.5 29 27.5 25 27.5 17 C25 18.8 20 18.8 17.5 17 Z" fill="#f2f2f2" ${S}/>
    <path d="M20 16.2 h5" stroke="${ink(c)}" stroke-width="1"/>`,
  "bishop-f-astronaut": () => `
    <circle cx="22.5" cy="14" r="10" fill="#9fd6ff" fill-opacity=".45" stroke="#cfd8e3" stroke-width="2.2"/>
    <path d="M16 9.5 q3-3.4 7-3.6" stroke="#fff" stroke-width="1.4" fill="none"/>
    <path d="M22.5 4 V1.6" stroke="#000" stroke-width="1"/><circle cx="22.5" cy="1.4" r="1.1" fill="#d62828"/>
    <rect x="14" y="31.2" width="17" height="3" rx="1" fill="#fff" ${S}/>
    <path d="M17 31.2 v3 M28 31.2 v3" stroke="#d62828" stroke-width="1"/>`,
  // ---------- Bauern ----------
  "pawn-a-pirat": c => `
    <path d="M12 11.5 C14 4 31 4 33 11.5 C29 10 16 10 12 11.5 Z" fill="#1d1d1d" stroke="#000" stroke-width="1"/>
    <path d="M11 11.8 C16 9.6 29 9.6 34 11.8 C29 13.4 16 13.4 11 11.8 Z" fill="#2a2a2a" stroke="#ffd84a" stroke-width=".8"/>
    <circle cx="22.5" cy="7.6" r="1.4" fill="#fff"/>
    <path d="M17.5 13.6 L27.5 16.2" stroke="${ink(c)}" stroke-width="1"/><ellipse cx="24.2" cy="15.2" rx="1.6" ry="1.2" fill="#000"/>
    <path d="M12.5 33 h20 M12 36.6 h21" stroke="#d62828" stroke-width="1.6"/>`,
  "pawn-b-koch": () => `
    <path d="M17.6 11 C14 11 13.5 4.8 17.8 4.8 C18 1.2 23 0.4 24.5 3 C27.4 1.5 31.5 4.5 28.8 7.2 C31.5 9 30 11.5 27.4 11 Z" fill="#fff" ${S}/>
    <rect x="17.6" y="10" width="9.8" height="3.4" fill="#fff" ${S}/>
    <path d="M18 24.5 L27 24.5 L29 39 H16 Z" fill="#fff" stroke="#000" stroke-width="1" opacity=".95"/>
    <path d="M20 22.5 L22.5 26 L25 22.5" fill="#d62828" stroke="#000" stroke-width=".8"/>`,
  "pawn-c-detektiv": () => `
    <path d="M15.6 11.8 C15.6 5.5 29.4 5.5 29.4 11.8 Z" fill="#a0703c" ${S}/>
    <path d="M14 11.8 h17" stroke="#6b4423" stroke-width="2"/>
    <path d="M18 8.2 h9 M17.4 10 h10.2" stroke="#6b4423" stroke-width=".7"/>
    <circle cx="35" cy="26" r="4.2" fill="#bfe6ff" fill-opacity=".6" stroke="#333" stroke-width="1.6"/>
    <path d="M32 29 L28.5 33" stroke="#6b4423" stroke-width="2.2"/>`,
  "pawn-d-fussballer": () => `
    <path d="M15.5 28 C17 27 28 27 29.5 28 L33 39.5 H12 Z" fill="#2b7de9" stroke="#000" stroke-width="1"/>
    <path d="M22.5 27.5 V39.5" stroke="#fff" stroke-width="2.6"/>
    <circle cx="36.5" cy="37" r="4.6" fill="#fff" ${S}/>
    <path d="M36.5 34.4 l2 1.5 -.8 2.4 h-2.4 l-.8-2.4z" fill="#000"/>`,
  "pawn-e-knappe": () => `
    <path d="M17.6 13 C17.6 7 27.4 7 27.4 13 Z" fill="#b8c2cc" ${S}/>
    <path d="M22.5 7.3 V13" stroke="#000" stroke-width=".9"/>
    <path d="M30 24 h9 v6 c0 5 -4.5 8 -4.5 8 c0 0 -4.5 -3 -4.5 -8 z" fill="#2b5fd9" ${S}/>
    <path d="M34.5 25 v12 M31 29.5 h7" stroke="#ffd84a" stroke-width="1.3"/>`,
  "pawn-f-italiener": c => `
    <ellipse cx="22.5" cy="9.6" rx="9" ry="1.8" fill="#e8c77a" ${S}/>
    <path d="M17.4 9.4 L18 5.6 H27 L27.6 9.4 Z" fill="#e8c77a" ${S}/>
    <path d="M18 7.6 H27" stroke="#d62828" stroke-width="1.4"/>
    <path d="M19.6 15.2 q1.5-1.4 2.9 0 q1.4-1.4 2.9 0" stroke="${ink(c)}" stroke-width="1.2" fill="none"/>
    <path d="M14.5 22.4 h5.4" stroke="#1f9d55" stroke-width="2.8"/><path d="M19.8 22.4 h5.4" stroke="#fff" stroke-width="2.8"/><path d="M25.1 22.4 h5.4" stroke="#d62828" stroke-width="2.8"/>
    <path d="M14.5 21 h16 M14.5 23.8 h16" stroke="#000" stroke-width=".5"/>`,
  "pawn-g-musiker": () => `
    <path d="M16.4 13 C16.4 5 28.6 5 28.6 13" stroke="#333" stroke-width="1.6" fill="none"/>
    <rect x="14.6" y="11" width="3.4" height="5" rx="1.4" fill="#d62828" ${S}/><rect x="27" y="11" width="3.4" height="5" rx="1.4" fill="#d62828" ${S}/>
    <path d="M27 29 L39.5 17.5" stroke="#6b4423" stroke-width="1.8"/>
    <path d="M24.5 28.5 c-3 -1.5 -6 1.5 -4 4 c-1 3 3 5.5 5.5 3.5 c3 1 5-2.5 3.5-4.5 c1.5-3 -2-5 -5-3z" fill="#e67e22" ${S}/>
    <circle cx="25.6" cy="32.4" r="1.1" fill="#000"/>`,
  "pawn-h-feuerwehrmann": () => `
    <path d="M16.2 12.2 C16.2 4.6 28.8 4.6 28.8 12.2 Z" fill="#d62828" ${S}/>
    <path d="M13.5 12.4 C17 11.2 28 11.2 31.5 12.4 L33 14 C27 13 18 13 12 14 Z" fill="#b71c1c" ${S}/>
    <path d="M22.5 5 V12" stroke="#7f1010" stroke-width="1.2"/>
    <path d="M20.6 7.4 h3.8 v3 l-1.9 1.2 -1.9-1.2z" fill="#ffd84a" stroke="#000" stroke-width=".6"/>
    <path d="M13.5 30.5 h18 M12.6 35.5 h19.8" stroke="#ffe14d" stroke-width="1.8"/>`,
};

const cache = new Map<string, string>();

/** Bauern etwas kleiner als die Figuren, damit die Größen auf dem Brett stimmen. */
const PAWN_SCALE = 0.8;
/** Rand im Feld (wie bei den normalen Figuren), Raster 45. */
const PAD = 2.5;

/** Fertiges Bild als Figur: eingepasst, waagerecht mittig, unten bündig. Für beide Farben gleich. */
function pictureSvg(src: string, ratio: number, scale: number): string {
  const box = (45 - 2 * PAD) * scale;
  const w = ratio >= 1 ? box : box * ratio;
  const h = ratio >= 1 ? box / ratio : box;
  const x = (45 - w) / 2, y = 45 - PAD - h;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" width="45" height="45"><image href="${src}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Bild (data-URL) der verkleideten Figur; null für unbekannte Skins. */
export function skinImage(skinId: string, color: Side): string | null {
  const key = `${skinId}:${color}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const skin = SKINS.find(s => s.id === skinId);
  if (!skin) return null;
  const picture = SKIN_PICTURES[skinId];
  if (picture) {
    const url = pictureSvg(picture.src, picture.ratio, roleOfSlot(skin.slot) === "pawn" ? PAWN_SCALE : 1);
    cache.set(key, url);
    return url;
  }
  const costume = COSTUMES[skinId];
  if (!costume) return null;
  const base = pieceInner(color, roleOfSlot(skin.slot) as Role);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" width="45" height="45">${base}${costume(color)}</svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  cache.set(key, url);
  return url;
}

/** Für Tests: welche Skins haben (noch) kein Kostüm? */
export const missingCostumes = (): string[] => SKINS.filter(s => !COSTUMES[s.id] && !SKIN_PICTURES[s.id]).map(s => s.id);
