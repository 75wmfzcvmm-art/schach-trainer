/**
 * Eigener Figurensatz „Muster“ (eigene Zeichnung, frei von fremden Lizenzen):
 * schlicht und rund, weiche Schattierung, Raster 45 × 45 wie bei chessground.
 */
import type { Side } from "../core/types";

export type Role = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn";
export const ROLES: Role[] = ["king", "queen", "rook", "bishop", "knight", "pawn"];

const BASE = `<rect x="7" y="35.5" width="31" height="5.6" rx="2.8"/>`;

/** Umrisse je Figur (gefüllt mit der Körperfarbe): breit und kräftig, füllen das Feld. */
const SHAPE: Record<Role, string> = {
  pawn: `<path d="M22.5 5.2a6.8 6.8 0 0 1 4.8 11.6c2.3.7 3.8 2.2 4.1 4.2H13.6c.3-2 1.8-3.5 4.1-4.2a6.8 6.8 0 0 1 4.8-11.6z"/>
    <path d="M16.6 21h11.8c.8 5.6 3.4 10.2 6.6 14.5H10c3.2-4.3 5.8-8.9 6.6-14.5z"/>${BASE}`,
  rook: `<path d="M9 6.5h5.6v4.2h4.6V6.5h6.6v4.2h4.6V6.5H36v10l-4 3v10.5l4 5.5H9l4-5.5V19.5l-4-3z"/>${BASE}`,
  bishop: `<circle cx="22.5" cy="5" r="2.6"/>
    <path d="M22.5 7.4c6 4 9.4 8.6 9.4 13.4 0 3-1.5 5-3.5 6.1H16.6c-2-1.1-3.5-3.1-3.5-6.1 0-4.8 3.4-9.4 9.4-13.4z"/>
    <rect x="14" y="26.4" width="17" height="3.8" rx="1.9"/>
    <path d="M16 30.2h13c.8 2.4 2.6 4.1 5 5.3H11c2.4-1.2 4.2-2.9 5-5.3z"/>${BASE}`,
  queen: `<path d="M11.5 30.5 7.2 14.6l7 7.4.8-11.4 5.6 9.6 1.9-12.4 1.9 12.4 5.6-9.6.8 11.4 7-7.4-4.3 15.9z"/>
    <circle cx="7" cy="12.8" r="2.4"/><circle cx="14.6" cy="8.6" r="2.4"/><circle cx="22.5" cy="6.4" r="2.5"/><circle cx="30.4" cy="8.6" r="2.4"/><circle cx="38" cy="12.8" r="2.4"/>
    <path d="M11.5 30.3h22l-1.2 5.2H12.7z"/>${BASE}`,
  king: `<path d="M20.9 1.8h3.2v2.6h3v3.2h-3v3.8h-3.2V7.6h-3V4.4h3z"/>
    <path d="M22.5 11.2c-2.8 0-4.6 1.6-5.4 3.4-2.6-2.6-8.2-1.8-9.4 2.2-1.4 5 3 9.6 5.6 12.8h18.4c2.6-3.2 7-7.8 5.6-12.8-1.2-4-6.8-4.8-9.4-2.2-.8-1.8-2.6-3.4-5.4-3.4z"/>
    <path d="M12.8 29.4h19.4l-1.2 6.1H14z"/>${BASE}`,
  knight: `<path d="M24 5.2c8.6 1.2 13.4 8.4 13.4 17.6v12.7H13.4c.2-4.8 2.6-8.2 6.4-10.6 1.6-1 1.4-3-.4-3-2.2 0-3.4 1.4-5.6 2.6-2.4 1.2-5.2.6-6.4-1.4-1.3-2.2-.4-4.6 1.6-6.6l6.8-6.4c.8-2.4 2-4.2 4-5.4l.6-4.1z"/>${BASE}`,
};

/** Feine Linien/Akzente auf dem Körper (Gravur). */
const DETAIL: Record<Role, string> = {
  pawn: ``,
  rook: `<path d="M13 19.5h19M13 30h19"/>`,
  bishop: `<path d="M26 12.6l-4.6 5"/>`,
  queen: `<path d="M12.2 30.3h20.6"/>`,
  king: `<path d="M13.2 29.4h18.6"/>`,
  knight: `<circle cx="19.6" cy="13.2" r="1.4" stroke="none" fill="currentColor"/><path d="M27 8.6c4.2 2.4 6.4 7 6.4 13.2"/>`,
};

const PALETTE: Record<Side, { top: string; bottom: string; edge: string; detail: string; shine: string }> = {
  white: { top: "#ffffff", bottom: "#d9d2c6", edge: "#3b3733", detail: "#8f877b", shine: "rgba(255,255,255,.9)" },
  black: { top: "#615c57", bottom: "#2a2724", edge: "#151413", detail: "#8a837b", shine: "rgba(255,255,255,.18)" },
};

/** Inhalt ohne äußeres <svg> (für die Skins mit Kostüm). */
export function pieceInner(color: Side, role: Role): string {
  const p = PALETTE[color];
  const id = `g-${color}-${role}`;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${p.top}"/><stop offset="1" stop-color="${p.bottom}"/></linearGradient></defs>`
    + `<g fill="url(#${id})" stroke="${p.edge}" stroke-width="1.6" stroke-linejoin="round">${SHAPE[role]}</g>`
    + `<g fill="none" stroke="${p.detail}" stroke-width="1.3" stroke-linecap="round" color="${p.edge}">${DETAIL[role]}</g>`;
}

export function pieceSvg(color: Side, role: Role): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" width="45" height="45">${pieceInner(color, role)}</svg>`;
}

export const pieceUrl = (color: Side, role: Role): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(pieceSvg(color, role))}`;

/** CSS für chessground und die kleinen Bretter: alle 12 Figuren als Hintergrundbild. */
export function pieceCss(): string {
  return (["white", "black"] as Side[]).flatMap(c => ROLES.map(r =>
    `.cg-wrap piece.${r}.${c}{background-image:url("${pieceUrl(c, r)}")}`)).join("\n");
}

/** Einmal beim Start: Figuren-CSS in die Seite hängen. */
export function installPieces(doc: Document = document): void {
  if (doc.getElementById("muster-pieces")) return;
  const style = doc.createElement("style");
  style.id = "muster-pieces";
  style.textContent = pieceCss();
  doc.head.appendChild(style);
}
