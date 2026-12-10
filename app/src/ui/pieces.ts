/**
 * Eigener Figurensatz „Muster“ (eigene Zeichnung, frei von fremden Lizenzen), Raster 45 × 45.
 *
 * Stil (nach Tobias' Vorlage): klare Vektorfiguren mit dünner dunkelgrauer Kontur, flacher Farbe
 * und einem weichen Schattenband, das der Kontur auf der rechten Seite folgt; breiter flacher Sockel;
 * leichter Bodenschatten. Breite, runde Körper mit großem Kern, nur eine flache, schmale Plattform. Merkmale als Aussparungen (Schlitz der Mitra, Bögen der Königskrone).
 * Dame = nur Krone mit fünf Kugeln, König = Krone mit Kreuz, Bauer = Kugel mit Kragen.
 */
import type { Side } from "../core/types";

export type Role = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn";
export const ROLES: Role[] = ["king", "queen", "rook", "bishop", "knight", "pawn"];

/** Ein Teil der Figur; `shade` = bekommt das Schattenband. */
interface Part { d: string; shade?: boolean }

const BASE: Part = { d: "M10.2 36.2h24.6c.9 0 1.6.7 1.6 1.5s-.7 1.5-1.6 1.5H10.2c-.9 0-1.6-.7-1.6-1.5s.7-1.5 1.6-1.5z" };
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

/** Teile von hinten nach vorne. Große, runde Körper; flache, schmale Plattform. */
const PARTS: Record<Role, Part[]> = {
  pawn: [
    { d: "M18.4 21h8.2c.6 5.8 3.6 10.2 8.2 13.4 1 .7.5 2.2-.8 2.2H11c-1.3 0-1.8-1.5-.8-2.2 4.6-3.2 7.6-7.6 8.2-13.4z", shade: true },
    { d: "M17.2 17.8h10.6c1 0 1.8.8 1.8 1.8s-.8 1.8-1.8 1.8H17.2c-1 0-1.8-.8-1.8-1.8s.8-1.8 1.8-1.8z", shade: true },
    { d: circle(22.5, 11.8, 6.4), shade: true },
    BASE,
  ],
  rook: [
    { d: "M11 5.6h5.6v4.2H20V5.6h5v4.2h3.4V5.6H34c.6 0 1 .4 1 1v8.2c0 1-.5 1.8-1.4 2.2l-1.4.6.8 14.2c.1 1.4.9 2.6 2 3.4l.8.6H10.2l.8-.6c1.1-.8 1.9-2 2-3.4l.8-14.2-1.4-.6c-.9-.4-1.4-1.2-1.4-2.2V6.6c0-.6.4-1 1-1z", shade: true },
    BASE,
  ],
  knight: [
    { d: "M23.6 6.2c.6-1.2 1.2-2.4 1.4-3.6 1.7 1 2.8 2.6 3.2 4.3 5.8 2.2 9.4 8 9.4 15.8 0 5.6-1.5 10.2-3.4 13.9H13.6c.2-4.9 2.6-8.6 6.2-11 1.2-.9 1-2.4-.5-2.5-1.7 0-2.9 1-4.9 2.1-2.6 1.5-6.1 1-7.3-1.6-.8-1.8-.2-3.6 1-5.1 2.4-3 5.1-5.9 7.3-9.3 1.7-2.5 4.9-3.3 8.2-3z", shade: true },
    BASE,
  ],
  bishop: [
    { d: circle(22.5, 5.6, 2.8), shade: true },
    { d: "M22.5 8.2c6.4 3.8 10.6 9.2 10.6 15 0 4.4-2.4 7.6-4.6 10.4l2.2 3H14.3l2.2-3c-2.2-2.8-4.6-6-4.6-10.4 0-5.8 4.2-11.2 10.6-15zM27 10.6l-5.6 11 3.2 1.2 5-10z", shade: true },
    BASE,
  ],
  queen: [
    { d: "M11.8 36.6 8.8 17.8l6 6.6.8-11.6 4.8 9.6 2.1-12.6 2.1 12.6 4.8-9.6.8 11.6 6-6.6-3 18.8z", shade: true },
    { d: circle(8.8, 15.6, 2.6) }, { d: circle(15.6, 10.4, 2.5) }, { d: circle(22.5, 7.2, 2.7) }, { d: circle(29.4, 10.4, 2.5) }, { d: circle(36.2, 15.6, 2.6) },
    { d: "M11.8 31.4h21.4c1 0 1.6.9 1.3 1.8l-1.1 3.4H11.6l-1.1-3.4c-.3-.9.3-1.8 1.3-1.8z", shade: true },
    BASE,
  ],
  king: [
    { d: "M21 1.2h3V4h2.8v3H24v4.4h-3V7h-2.8V4H21z" },
    { d: "M22.5 12.6c-1.8-2.4-4.6-3.6-7.6-3.4-4.8.4-7.6 4.4-7 9.2.6 4.8 3.8 8.8 6.2 12.6l.4 5.6h16l.4-5.6c2.4-3.8 5.6-7.8 6.2-12.6.6-4.8-2.2-8.8-7-9.2-3-.2-5.8 1-7.6 3.4z"
      + "M14 16.4c2-.6 3.9.5 4.5 2.7l1.2 4-5.3.9c-1.2-1.4-2.1-3.3-1.9-5 .1-1.2.7-2.3 1.5-2.6z"
      + "M31 16.4c-2-.6-3.9.5-4.5 2.7l-1.2 4 5.3.9c1.2-1.4 2.1-3.3 1.9-5-.1-1.2-.7-2.3-1.5-2.6z", shade: true },
    BASE,
  ],
};

/** Kleine Merkmale, die gezeichnet statt ausgespart werden. */
const MARKS: Record<Role, string> = {
  pawn: "", rook: "", bishop: "", queen: "", king: "",
  knight: `<ellipse cx="19.4" cy="14" rx="1.4" ry="1.6"/>`,
};

const PALETTE: Record<Side, { body: string; shade: string; edge: string }> = {
  white: { body: "#f6f6f4", shade: "#d3d3d0", edge: "#3a3a3a" },
  black: { body: "#525252", shade: "#3b3b3b", edge: "#242424" },
};

/** Breite des Schattenbands (Raster-Einheiten). */
const SHADE_BAND = 2.6;

/** Inhalt ohne äußeres <svg> (auch Grundlage der Skins mit Kostüm). */
export function pieceInner(color: Side, role: Role): string {
  const p = PALETTE[color];
  let out = `<ellipse cx="22.5" cy="40.4" rx="14.5" ry="1.7" fill="#000" fill-opacity=".14"/>`;
  PARTS[role].forEach((part, i) => {
    const id = `c-${color}-${role}-${i}`;
    if (part.shade) {
      // Schattenband: Teil in Schattenfarbe, darüber derselbe Teil nach links versetzt in Körperfarbe,
      // auf die eigene Form beschnitten → rechts bleibt ein Band, das der Kontur folgt.
      out += `<clipPath id="${id}"><path d="${part.d}" clip-rule="evenodd"/></clipPath>`
        + `<path d="${part.d}" fill="${p.shade}" fill-rule="evenodd"/>`
        + `<g clip-path="url(#${id})"><path d="${part.d}" fill="${p.body}" fill-rule="evenodd" transform="translate(${-SHADE_BAND} 0)"/></g>`;
    } else {
      out += `<path d="${part.d}" fill="${p.body}" fill-rule="evenodd"/>`;
    }
    out += `<path d="${part.d}" fill="none" stroke="${p.edge}" stroke-width="1.5" stroke-linejoin="round"/>`;
  });
  if (MARKS[role]) out += `<g fill="${p.edge}">${MARKS[role]}</g>`;
  return out;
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
