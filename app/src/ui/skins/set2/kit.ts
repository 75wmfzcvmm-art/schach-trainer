/* Baukasten der Skins (Entwurf docs/produkt/figuren/skins-2d/baukasten.js), Raster 45 × 45. Grundformen, Farben und Striche wie bei
   den eigenen Zugzy-Figuren (theme/pieces/), rein flächig ohne Schatten und Glanz. Köpfe größer als dort, damit man das Gesicht erkennt. */
import type { Side } from "../../../core/types";

/* body = Material der Figur (muss immer gut sichtbar bleiben), ink = Umriss, fein = Linien auf dem Körper, eye = Augen */
const SEITE = {
  white: { side: "white", hell: true, body: "#fffaf0", ink: "#17233d", fein: "#17233d", eye: "#17233d", backe: "#f6a9a0" },
  black: { side: "black", hell: false, body: "#282c39", ink: "#07090f", fein: "#c9d0df", eye: "#ffffff", backe: "#6b4a5c" },
};

const M = 22.5;
const rund = (v: number) => +v.toFixed(2);
/** Umriss, links und rechts gleich: start [r, y] oben, dann nach unten Linien [r, y] oder Kurven [r1, y1, r2, y2, r, y]; r = Abstand von der Mitte. */
function profil(start: number[], segs: number[][]): string {
  let d = `M${rund(M + start[0])} ${start[1]}`, p = start;
  const zurueck: string[] = [];
  for (const s of segs) {
    const seite = (k: number) => s.map((v, i) => (i % 2 ? v : rund(M + k * v)));
    const a = seite(1), b = seite(-1), alt = `${rund(M - p[0])} ${p[1]}`;
    d += (s.length === 2 ? "L" : "C") + a.join(" ");
    zurueck.unshift(s.length === 2 ? `L${alt}` : `C${b[2]} ${b[3]} ${b[0]} ${b[1]} ${alt}`);
    p = s.slice(-2);
  }
  return `${d}L${rund(M - p[0])} ${p[1]}${zurueck.join("")}z`;
}
/** Stich: von A über K nach B, in der Mitte b breit, an den Enden spitz */
function stich(x0: number, y0: number, kx: number, ky: number, x1: number, y1: number, b = 1.5): string {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * b, ny = dx / l * b;
  return `M${x0} ${y0}Q${rund(kx + nx)} ${rund(ky + ny)} ${x1} ${y1}Q${rund(kx - nx)} ${rund(ky - ny)} ${x0} ${y0}z`;
}
/** Rille quer über die Figur */
const ring = (r: number, y: number, b = 1.2) => stich(M - r, y, M, y, M + r, y, b);

/* Grundformen, für alle Teams gleich */
export const FORM = {
  sockel: profil([9.8, 35.5], [[11.2, 35.6, 11.6, 37.3, 10.5, 37.8], [12.1, 38.1, 12.5, 38.8, 12.5, 39.9], [12.5, 41.1, 11.8, 41.8, 10.7, 41.8]]),
  bauerLeib: profil([4.7, 24], [[5.1, 29.5, 6.4, 33.5, 9.8, 36.5]]),
  bauerKragen: profil([5.4, 24.3], [[8.3, 24.6, 8.3, 27.6, 5.2, 27.9]]),
  bauerKopf: "M22.5 6.5a9.7 9.7 0 1 0 0 19.4a9.7 9.7 0 1 0 0-19.4z",
  pferd: "M13.4 36.5C13.2 30.4 17.2 27.8 19.4 24.6C20.3 23.3 20.7 22.2 20.6 20.9C19 22.9 17 23.4 15.3 24C13.9 24.6 13.2 26.3 11.6 26.9C10.6 27.3 9.9 26.7 9.6 26.1C8.4 26.3 7.2 25.2 7.2 23.6C7.3 21.6 9.3 19.9 10.2 17.4C11 15.2 11.3 12.6 13.9 10.6C13.7 8.9 13.9 7.1 14.6 5.4C15.9 6.3 17 7.4 17.5 8.7C18 7.7 18.8 7 19.8 6.6C20.3 7.3 20.5 8 20.5 8.8C23.6 8.9 26.2 10 27.9 12C28.8 11.9 29.7 12.2 30.4 12.8C30.1 13.4 30 14 30.1 14.7C31.4 16.4 32.2 18.3 32.6 20.3C33.3 20.4 34 20.9 34.4 21.7C33.8 22.1 33.5 22.7 33.4 23.4C33.7 28 33 32.5 31.6 36.5z",
  laeuferLeib: profil([5, 26], [[5.2, 31, 6.4, 34.2, 9.8, 36.5]]),
  laeuferKragen: profil([5.4, 26.7], [[9.3, 27, 9.3, 30, 5.2, 30.3]]),
  mitra: profil([0, 5.5], [[5.6, 8.7, 10.2, 13.8, 10.2, 19.4], [10.2, 24, 8, 27, 4.8, 27.6]]),
  turmLeib: profil([8.4, 16], [[8, 25, 8.3, 32, 10, 36.5]]),
  zinnen: profil([0, 5.8], [[3.1, 5.8], [3.1, 9.4], [7, 9.4], [7, 5.8], [13.2, 5.8], [13.2, 13], [12.9, 15.8, 11, 17, 8.8, 18.2]]),
  gesichtK: profil([12.6, 23], [[12, 29.5, 10.4, 32, 9.8, 36.5]]),
  krone: profil([0, 7.5], [[.7, 12, 2, 15.7, 4.3, 17.7], [6.7, 15.3, 8.9, 11.9, 10.4, 8.5], [10.7, 12.5, 11.3, 16.5, 12.6, 19.4], [14.3, 18.6, 15.9, 17.3, 17.3, 15.3], [16.5, 19.8, 14, 22.5, 12.7, 26.2], [8, 25.1, 4, 24.7, 0, 24.7]]),
  haube: profil([0, 17], [[1.3, 13.3, 4.9, 10.3, 9.7, 10.2], [15, 10.1, 17.8, 13.9, 16.9, 18.3], [16.2, 21.8, 13.3, 23.5, 12.6, 26], [8, 24, 4, 23.3, 0, 23.3]]),
};
/** Kronenspitzen der Dame */
export const SPITZEN = [[5, 14.3], [12, 7.7], [22.5, 5.8], [33, 7.7], [40, 14.3]];

/** Einfache Linien (eine Strecke oder ein Bogen je M) als Stiche mit spitzen Enden; null, wenn die Linie nicht so einfach ist. */
function alsStich(d: string, w: number): string | null {
  const out: string[] = [];
  for (const t of d.match(/M[^M]+/g) ?? []) {
    const m = t.match(/^M\s*(-?[\d.]+)[ ,]*(-?[\d.]+)\s*([lLqQhHvV])([^a-zA-Z]+)$/);
    if (!m) return null;
    const x = +m[1], y = +m[2], art = m[3].toLowerCase(), z = (m[4].match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    const X = art === m[3] ? x : 0, Y = art === m[3] ? y : 0;   // klein geschrieben = relativ
    let p: number[];
    if (art === "l" && z.length === 2) p = [(x + X + z[0]) / 2, (y + Y + z[1]) / 2, X + z[0], Y + z[1]];
    else if (art === "q" && z.length === 4) p = [X + z[0], Y + z[1], X + z[2], Y + z[3]];
    else if (art === "h" && z.length === 1) p = [(x + X + z[0]) / 2, y, X + z[0], y];
    else if (art === "v" && z.length === 1) p = [x, (y + Y + z[0]) / 2, x, Y + z[0]];
    else return null;
    out.push(stich(x, y, p[0], p[1], p[2], p[3], w * 1.15));
  }
  return out.join("");
}

/** tief, x und y (früher Schatten) stehen noch in den Zeichnungen, wirken aber nicht mehr. */
interface FormOpt { w?: number; x?: number; y?: number; tief?: number; in?: string }
let nr = 0;

export function kit(side: Side) {
  const s = SEITE[side];
  /** Kostümfarbe: auf beiden Seiten gleich kräftig (Wunsch 16.12.) */
  const c = (farbe: string) => farbe;
  const str = (w = 1.5, farbe = s.ink) => `stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  /** Form: eine Farbe und Umriss. in: Zeichnung, die auf die Form zugeschnitten wird (braucht eine eigene clipPath-ID). */
  const f = (d: string, fill: string, { w = 1.6, in: innen = "" }: FormOpt = {}) => {
    if (!innen) return `<path d="${d}" fill="${fill}" ${str(w)}/>`;
    const id = `zs-z${nr++}`;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${innen}</g><path d="${d}" fill="none" ${str(w)}/>`;
  };
  /** Teil aus dem Material der Figur */
  const koerper = (d: string, o?: FormOpt) => f(d, s.body, o);
  /** Fläche ohne Umriss */
  const p = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
  /** Fertiger Stich */
  const st = (d: string, farbe = s.fein) => p(d, farbe);
  const sockel = () => koerper(FORM.sockel) + st(ring(9.6, 38, 1));
  /** Linie: dünne einfache laufen spitz aus */
  const l = (d: string, w = 1.3, farbe = s.fein) => {
    const spitz = w <= 1.5 && alsStich(d, w);
    return spitz ? st(spitz, farbe) : `<path d="${d}" fill="none" ${str(w, farbe)}/>`;
  };
  const o = (x: number, y: number, r: number, fill: string, w = 1.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${w ? str(w) : ""}/>`;
  /** Früher Glanzlicht; die Figuren sind jetzt rein flächig, darum absichtlich leer. */
  const glanz = (_d: string, _w?: number, _a?: number) => "";
  const stern = (x: number, y: number, r: number, fill = "#ffd257") => p(`M${x} ${y - r}l${r * .3} ${r * .7} ${r * .7} ${r * .3}-${r * .7} ${r * .3}-${r * .3} ${r * .7}-${r * .3}-${r * .7}-${r * .7}-${r * .3} ${r * .7}-${r * .3}z`, fill);
  /** g = halber Augenabstand */
  const gesicht = (x: number, y: number, { g = 3.5, mund = "lach", r = 1.5, backen = true }: { g?: number; mund?: "lach" | "ernst" | ""; r?: number; backen?: boolean } = {}) => {
    const auge = (v: number) => `<ellipse cx="${x + v * g}" cy="${y}" rx="${r}" ry="${r * 1.35}" fill="${s.eye}"/>`;
    return auge(-1) + auge(1) + (backen ? [-1, 1].map(v => `<ellipse cx="${x + v * (g + 2.2)}" cy="${y + 2.5}" rx="1.3" ry=".8" fill="${s.backe}"/>`).join("") : "") +
      (mund === "lach" ? st(stich(x - 1.9, y + 2.2, x, y + 4.2, x + 1.9, y + 2.2, 1), s.eye) : mund === "ernst" ? l(`M${x - 1.5} ${y + 2.7}h3`, 1, s.eye) : "");
  };
  /** Auge, Nüster, Maul und Kiefer wie beim eigenen Springer */
  const pferdAuge = () => st("M13.3 15.6C14.1 13.7 16 13.2 17.5 14.2C17.1 16.3 15.1 17 13.3 15.6zM8.9 23.4C9 22.5 9.7 22 10.4 22.2C10.4 23 9.8 23.6 8.9 23.4z" +
    stich(9.5, 26.1, 11, 25.7, 12.3, 24.4, .8) + stich(19.3, 14.8, 21.3, 18.3, 17.8, 21.2, 1.2), s.hell ? s.eye : s.fein);
  return {
    ...s, c, str, f, koerper, s: st, sockel, l, p, o, glanz, stern, gesicht, pferdAuge,
    /* Fertige Grundfiguren: kleid = Farbe des Kleids */
    bauer: (kleid: string, opt?: FormOpt) => f(FORM.bauerLeib, kleid, opt) + sockel() + f(FORM.bauerKragen, kleid) + koerper(FORM.bauerKopf),
    pferd: (opt?: FormOpt) => koerper(FORM.pferd, opt) + sockel() + pferdAuge(),
    /** Kopf (FORM.mitra) zeichnet jeder Skin selbst */
    laeufer: (kleid: string, opt?: FormOpt) => f(FORM.laeuferLeib, kleid, opt) + sockel() + f(FORM.laeuferKragen, kleid),
    /** Einschnitt der Mitra, Erkennungszeichen des Läufers (über die Mütze zeichnen) */
    kerbe: () => st("M28 9.1C26.2 10.8 24.9 12.8 24.3 15.4C26.1 13.6 27.8 12.3 29.7 11.3z", s.ink),
    /** Zinnen (FORM.zinnen) zeichnet jeder Skin selbst */
    turm: (opt?: FormOpt) => koerper(FORM.turmLeib, opt) + sockel(),
    /** Dame und König: Gesicht unter der Krone */
    kopfK: (opt?: FormOpt) => koerper(FORM.gesichtK, opt) + sockel(),
    /** Kreuz wie beim eigenen König, steckt zwischen den Kronenflügeln */
    kreuz: (farbe: string, y = 0) =>
      f(`M20.1 ${1.7 + y}q2.4 .8 4.8 0q-.8 1.6-.8 3q1.6 0 3.2-.8q-.7 2.3 0 4.6q-1.6-.8-3.2-.8l.3 11.3h-3.8l.3-11.3q-1.6 0-3.2 .8q.7-2.3 0-4.6q1.6 .8 3.2 .8q0-1.4-.8-3z`, farbe, { w: 1.5 }),
  };
}
export type Kit = ReturnType<typeof kit>;
export type Zeichnung = (k: Kit) => string;
