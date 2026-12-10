/**
 * Eigener Figurensatz „Muster“ (eigene Zeichnung, frei von fremden Lizenzen), Raster 45 × 45.
 *
 * Stil (nach Tobias' Vorlage): klare Vektorfiguren mit dünner dunkelgrauer Kontur, flacher Farbe
 * und einem weichen Schattenband, das der Kontur auf der rechten Seite folgt; breiter flacher Sockel;
 * leichter Bodenschatten. Merkmale als Aussparungen (Schlitz der Mitra, Bögen der Königskrone).
 * Dame = nur Krone mit fünf Kugeln, König = Krone mit Kreuz, Bauer = Kugel mit Kragen.
 */
import type { Side } from "../core/types";

export type Role = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn";
export const ROLES: Role[] = ["king", "queen", "rook", "bishop", "knight", "pawn"];

/** Ein Teil der Figur; `shade` = bekommt das Schattenband. */
interface Part { d: string; shade?: boolean }

const BASE: Part = { d: "M10.4 34h24.2c1 0 1.8.8 1.8 1.8v3.2c0 1-.8 1.8-1.8 1.8H10.4c-1 0-1.8-.8-1.8-1.8v-3.2c0-1 .8-1.8 1.8-1.8z" };
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

/** Teile von hinten nach vorne. */
const PARTS: Record<Role, Part[]> = {
  pawn: [
    { d: "M18.8 22.6h7.4c.4 5.8 3 10.2 7.6 13.6 1.1.8.6 2.6-.8 2.6H12c-1.4 0-1.9-1.8-.8-2.6 4.6-3.4 7.2-7.8 7.6-13.6z", shade: true },
    { d: "M17.7 19.6h9.6c.9 0 1.7.8 1.7 1.7s-.8 1.7-1.7 1.7h-9.6c-.9 0-1.7-.8-1.7-1.7s.8-1.7 1.7-1.7z", shade: true },
    { d: circle(22.5, 14, 5.4), shade: true },
  ],
  rook: [
    { d: "M11.5 6.6h5.4v4.2h3V6.6h5.2v4.2h3V6.6h5.4v8.6c0 .9-.5 1.6-1.2 2l-1 .6.9 16.2H13.3l.9-16.2-1-.6c-.7-.4-1.2-1.1-1.2-2z", shade: true },
    BASE,
  ],
  knight: [
    { d: "M24 7.6c.6-1.1 1.2-2.3 1.4-3.5 1.5 1 2.5 2.5 2.9 4.1 5.2 2 8.5 7.4 8.5 14.6 0 4.8-1.3 8.6-3.2 11.6H15.4c.2-4.2 2.4-7.3 5.4-9.5 1.1-.8 1-2.3-.4-2.4-1.6 0-2.7 1-4.4 2-2.4 1.4-5.5.9-6.6-1.5-.7-1.6-.2-3.2.9-4.6 2.3-2.8 4.7-5.5 6.7-8.6 1.5-2.2 4-2.6 7-2.2z", shade: true },
    BASE,
  ],
  bishop: [
    { d: circle(22.5, 6.8, 2.6), shade: true },
    // Mitra mit durchgehendem Schlitz (Aussparung, evenodd)
    { d: "M22.5 9.2c5.4 3.6 9 8.6 9 14 0 4.6-2.6 8-4.6 10.8h-8.8c-2-2.8-4.6-6.2-4.6-10.8 0-5.4 3.6-10.4 9-14zM26.2 11 21.6 21.2l2.9.9 4.1-9.4z", shade: true },
    BASE,
  ],
  queen: [
    { d: "M12 34 9.4 17.4l5.8 6.8.6-11.6 4.6 9.6 2.1-12.4 2.1 12.4 4.6-9.6.6 11.6 5.8-6.8L33 34z", shade: true },
    { d: circle(9.3, 15.6, 2.4) }, { d: circle(15.8, 10.8, 2.4) }, { d: circle(22.5, 8, 2.5) }, { d: circle(29.2, 10.8, 2.4) }, { d: circle(35.7, 15.6, 2.4) },
    BASE,
  ],
  king: [
    { d: "M21.2 2.6h2.6v2.8h2.8V8h-2.8v3.6h-2.6V8h-2.8V5.4h2.8z" },
    // Krone mit zwei Bögen als Aussparung (evenodd)
    { d: "M22.5 13c-1.6-2.2-4.2-3.4-7-3.2-4.2.4-6.8 4-6.2 8.2.6 4.4 3.4 8.2 5.4 11.8l.5 4.2h14.6l.5-4.2c2-3.6 4.8-7.4 5.4-11.8.6-4.2-2-7.8-6.2-8.2-2.8-.2-5.4 1-7 3.2z"
      + "M14.4 16.8c1.7-.5 3.4.5 4 2.4l1.1 3.6-4.8.7c-1.1-1.3-1.9-2.9-1.7-4.4.1-1.1.6-2 1.4-2.3z"
      + "M30.6 16.8c-1.7-.5-3.4.5-4 2.4l-1.1 3.6 4.8.7c1.1-1.3 1.9-2.9 1.7-4.4-.1-1.1-.6-2-1.4-2.3z", shade: true },
    BASE,
  ],
};

/** Kleine Merkmale, die gezeichnet statt ausgespart werden. */
const MARKS: Record<Role, string> = {
  pawn: "", rook: "", bishop: "", queen: "", king: "",
  knight: `<ellipse cx="19.8" cy="14.6" rx="1.3" ry="1.5"/>`,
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
  let out = `<ellipse cx="22.5" cy="41.4" rx="15.5" ry="2.2" fill="#000" fill-opacity=".16"/>`;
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
