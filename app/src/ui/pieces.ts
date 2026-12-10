/**
 * Eigener Figurensatz „Muster“ (eigene Zeichnung, frei von fremden Lizenzen), Raster 45 × 45.
 *
 * Gestaltungsregeln (Erkennbarkeit vor Schmuck):
 * - Jede Figur ist EINE Silhouette: Die Kontur läuft nur außen herum, keine Nähte zwischen Kopf, Kragen und Fuß.
 * - Pro Figur genau ein Erkennungsmerkmal, groß genug für ~40 px auf dem Handy:
 *   Bauer = Kugel, Turm = Zinnen, Läufer = spitze Mitra mit Schlitz, Springer = Pferdekopf,
 *   Dame = Krone mit Kugeln, König = Kreuz.
 * - Gemeinsamer Fuß, gemeinsame Grundlinie; Höhe nach Wert: Bauer < Turm/Läufer/Springer < Dame < König.
 * - Keine Gravurlinien, keine Kragen, keine Schnörkel: Details nur, wo sie das Merkmal tragen (Schlitz, Auge).
 * - Comic-Stil: dicke einheitliche Kontur, flache Farbe, harte Schattenseite – nichts Realistisches.
 */
import type { Side } from "../core/types";

export type Role = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn";
export const ROLES: Role[] = ["king", "queen", "rook", "bishop", "knight", "pawn"];

/** Gemeinsamer Fuß aller Figuren. */
const FOOT = `<rect x="9" y="35" width="27" height="5.2" rx="2.6"/>`;

/** Silhouette je Figur (Teile überlappen; die Kontur entsteht nur um die Vereinigung). */
const SHAPE: Record<Role, string> = {
  pawn: `<circle cx="22.5" cy="15.2" r="6"/>
    <path d="M19 19.5h7c.6 6 3.2 10.6 6.8 15.5H12.2C15.8 30.1 18.4 25.5 19 19.5z"/>${FOOT}`,
  rook: `<path d="M11 7h5.2v4.4h3.6V7h5.4v4.4h3.6V7H34v9.4l-3 2.4V31l3.2 4H10.8L14 31V18.8l-3-2.4z"/>${FOOT}`,
  bishop: `<circle cx="22.5" cy="6.6" r="2.7"/>
    <path d="M22.5 8.4c5.8 4 8.9 8.7 8.9 13.2 0 3.2-1.8 5.4-3.8 6.6h-10.2c-2-1.2-3.8-3.4-3.8-6.6 0-4.5 3.1-9.2 8.9-13.2z"/>
    <path d="M17.6 27.4h9.8c.6 3.2 2.6 5.8 5.2 7.6H12.4c2.6-1.8 4.6-4.4 5.2-7.6z"/>${FOOT}`,
  knight: `<path d="M23.4 6.2l2.4 3.6c6.4 1.5 9.4 7.6 9.4 15.4V35H14.6c0-4.7 2.2-7.8 5.7-10 1.2-.8 1-2.4-.4-2.4-1.6 0-2.8 1-4.7 2-2.2 1.2-4.9.6-5.9-1.5-.9-1.8-.3-3.7 1.2-5.3l6.3-6.7c.8-2.2 2-3.9 3.9-5.1z"/>${FOOT}`,
  queen: `<path d="M12.6 31 9.4 15.6l6.2 6.2.2-9.6 4.6 8 1.5-12.2 1.5 12.2 4.6-8 .2 9.6 6.2-6.2L32.4 31z"/>
    <circle cx="9.2" cy="13.8" r="2.5"/><circle cx="15.7" cy="10.6" r="2.4"/><circle cx="22.5" cy="6.2" r="2.6"/><circle cx="29.3" cy="10.6" r="2.4"/><circle cx="35.8" cy="13.8" r="2.5"/>
    <path d="M12.4 30h20.2l-1 5H13.4z"/>${FOOT}`,
  king: `<path d="M21 1.6h3v3h3v3h-3v4h-3v-4h-3v-3h3z"/>
    <path d="M13.4 29.6c-3.4-4-4.9-8.1-3.3-11.6 1.8-3.9 7.1-4.7 9.9-1.5.5-2.6 1.4-4.4 2.5-4.4s2 1.8 2.5 4.4c2.8-3.2 8.1-2.4 9.9 1.5 1.6 3.5.1 7.6-3.3 11.6z"/>
    <path d="M13.2 29.2h18.6l-1 5.8H14.2z"/>${FOOT}`,
};

/** Merkmal-Details (nur wo sie die Figur erkennbar machen). */
const DETAIL: Record<Role, string> = {
  pawn: ``,
  rook: ``,
  bishop: `<path d="M26.2 13.6l-4.8 5.4" stroke-width="2.2" stroke-linecap="round" fill="none"/>`,
  knight: `<circle cx="20.4" cy="15" r="1.6"/>`,
  queen: ``,
  king: ``,
};

const PALETTE: Record<Side, { body: string; shade: string; shine: string; edge: string; detail: string }> = {
  white: { body: "#fffaf1", shade: "#e6d7bf", shine: "#ffffff", edge: "#26211c", detail: "#26211c" },
  black: { body: "#45403b", shade: "#2b2724", shine: "#6d665e", edge: "#120f0d", detail: "#c9bfb2" },
};

/**
 * Inhalt ohne äußeres <svg> (auch Grundlage der Skins mit Kostüm).
 * Comic-Stil: dicke Kontur, flache Farbe, harte Schattenseite rechts (Cel-Shading), kein Verlauf.
 */
export function pieceInner(color: Side, role: Role): string {
  const p = PALETTE[color];
  const id = `m-${color}-${role}`;
  return `<defs><clipPath id="${id}"><path d="M27.5 0H45V45H31z"/></clipPath></defs>`
    // Kontur: dieselben Formen dahinter, dick nachgezogen → nur der äußere Rand bleibt sichtbar
    + `<g fill="${p.edge}" stroke="${p.edge}" stroke-width="3.6" stroke-linejoin="round">${SHAPE[role]}</g>`
    // Gleichfarbiger Hauch-Rand schließt die Haarlinien zwischen überlappenden Teilen
    + `<g fill="${p.body}" stroke="${p.body}" stroke-width="0.8">${SHAPE[role]}</g>`
    + `<g fill="${p.shade}" stroke="${p.shade}" stroke-width="0.8" clip-path="url(#${id})">${SHAPE[role]}</g>`
    + `<g fill="${p.detail}" stroke="${p.detail}">${DETAIL[role]}</g>`;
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
