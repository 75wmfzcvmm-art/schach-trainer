/* Baukasten für Set 2 (Entwurf docs/produkt/figuren/set2.js), Raster 45 × 45. Umriss wie die normale Schachfigur,
   Verkleidung groß, Licht und Schatten in zwei Tönen. */
import type { Side } from "../../../core/types";

const lang = (c: string) => (c.length === 4 ? "#" + [...c.slice(1)].map(x => x + x).join("") : c);
const hex = (c: string) => [1, 3, 5].map(i => parseInt(lang(c).slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");

/* body = Material der Figur (muss immer gut sichtbar bleiben), ink = Umriss, fein = Linien auf dem Körper, eye = Augen */
const SEITE = {
  white: { side: "white", hell: true, body: "#fffaf0", ink: "#17233d", fein: "#17233d", eye: "#17233d", backe: "#f6a9a0" },
  black: { side: "black", hell: false, body: "#20232e", ink: "#000000", fein: "#b9c2d6", eye: "#ffffff", backe: "#6b4a5c" },
};

/* Grundformen, für alle Teams gleich */
export const FORM = {
  sockel: "M10.5 36.3h24c2.6 0 3.6 5.4.6 5.4H9.9c-3 0-2-5.4.6-5.4z",
  bauerLeib: "M12.3 36.5c.6-6.3 4.9-7.6 5.7-12.5h9c.8 4.9 5.1 6.2 5.7 12.5z",
  bauerKopf: "M22.5 6.5a9.7 9.7 0 1 0 0 19.4a9.7 9.7 0 1 0 0-19.4z",
  pferd: "M14.3 36.5c.2-6 5.8-7.6 6.7-12.3-2.4 1.9-4.3 1.9-6 3.3-2.3 2.6-7.3 2.2-8.7-1.2-1-2.6.7-5 2.7-7.5 2-2.6 2.3-6 4.3-8.7L12.7 3.7 18.6 7.2C29.5 6.4 35.8 16 34.3 36.5z",
  laeuferLeib: "M13 36.5c.4-5 4.3-6.5 5-10.5h9c.7 4 4.6 5.5 5 10.5z",
  mitra: "M22.5 5.5c7 4.8 10.3 9.7 10.3 14.3 0 5.2-4.5 7.7-10.3 7.7s-10.3-2.5-10.3-7.7c0-4.6 3.3-9.5 10.3-14.3z",
  turmLeib: "M12.2 36.5l1.6-20.5h17.4l1.6 20.5z",
  zinnen: "M9.3 17V5.8h6.2v3.7h3.9V5.8h6.2v3.7h3.9V5.8h6.2V17Q22.5 20.5 9.3 17z",
  gesichtK: "M10.3 25.5Q22.5 21.5 34.7 25.5c.3 4-2 6-1.7 11H12c.3-5-2-7-1.7-11z",
  krone: "M10 26.5L5.6 12.5 13 18.5 14.2 8.8 19.3 16.8 22.5 7 25.7 16.8 30.8 8.8 32 18.5 39.4 12.5 35 26.5Q22.5 23 10 26.5z",
  haube: "M22.5 14C18.5 8 5.3 9.3 5.7 18.8c.2 4.2 3.7 6.2 5.3 8.9Q22.5 24 34 27.7c1.6-2.7 5.1-4.7 5.3-8.9C39.7 9.3 26.5 8 22.5 14z",
};
/** Kronenspitzen der Dame */
export const SPITZEN = [[5.6, 11.5], [14.1, 7.8], [22.5, 5.8], [30.9, 7.8], [39.4, 11.5]];

interface FormOpt { w?: number; x?: number; y?: number; tief?: number; in?: string }
let nr = 0;

export function kit(side: Side) {
  const s = SEITE[side];
  /** Kostümfarbe: auf beiden Seiten gleich kräftig (Wunsch 16.12.) */
  const c = (farbe: string) => farbe;
  const str = (w = 1.5, farbe = s.ink) => `stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  /** Form mit Schatten rechts unten und Umriss. in: Zeichnung, die auf die Form zugeschnitten wird. Jede Form braucht eine eigene clipPath-ID. */
  const f = (d: string, fill: string, { w = 1.6, x = -2, y = -1.2, tief = .2, in: innen = "" }: FormOpt = {}) => {
    const id = `zs-z${nr++}`;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${fill}"/>${innen}` +
      `<path d="M-9-9H54V54H-9z${d}" fill="#0c1430" fill-opacity="${tief}" fill-rule="evenodd" transform="translate(${x} ${y})"/></g><path d="${d}" fill="none" ${str(w)}/>`;
  };
  /** Teil aus dem Material der Figur */
  const koerper = (d: string, o?: FormOpt) => f(d, s.body, { tief: s.hell ? .13 : .3, ...o });
  const sockel = () => koerper(FORM.sockel);
  /** Linie */
  const l = (d: string, w = 1.3, farbe = s.fein) => `<path d="${d}" fill="none" ${str(w, farbe)}/>`;
  /** Fläche ohne Umriss */
  const p = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
  /** Kugel mit Glanz */
  const o = (x: number, y: number, r: number, fill: string, w = 1.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${w ? str(w) : ""}/>${r > 1.5 ? `<circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .28}" fill="#fff" fill-opacity=".85"/>` : ""}`;
  const glanz = (d: string, w = 1.5, a = .75) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${a}" stroke-width="${w}" stroke-linecap="round"/>`;
  const stern = (x: number, y: number, r: number, fill = "#ffd257") => p(`M${x} ${y - r}l${r * .3} ${r * .7} ${r * .7} ${r * .3}-${r * .7} ${r * .3}-${r * .3} ${r * .7}-${r * .3}-${r * .7}-${r * .7}-${r * .3} ${r * .7}-${r * .3}z`, fill);
  /** g = halber Augenabstand */
  const gesicht = (x: number, y: number, { g = 3.5, mund = "lach", r = 1.5, backen = true }: { g?: number; mund?: "lach" | "ernst" | ""; r?: number; backen?: boolean } = {}) => {
    const auge = (v: number) => `<ellipse cx="${x + v * g}" cy="${y}" rx="${r}" ry="${r * 1.35}" fill="${s.eye}"/>${s.hell ? `<circle cx="${x + v * g - .4}" cy="${y - .7}" r=".5" fill="#fff"/>` : ""}`;
    return auge(-1) + auge(1) + (backen ? [-1, 1].map(v => `<ellipse cx="${x + v * (g + 2.2)}" cy="${y + 2.5}" rx="1.3" ry=".8" fill="${s.backe}"/>`).join("") : "") +
      (mund === "lach" ? l(`M${x - 1.3} ${y + 2.3}q1.3 1.4 2.6 0`, 1, s.eye) : mund === "ernst" ? l(`M${x - 1.1} ${y + 2.7}h2.2`, 1, s.eye) : "");
  };
  const pferdAuge = () => `<ellipse cx="16.6" cy="15.5" rx="1.5" ry="2.1" fill="${s.eye}"/>${s.hell ? `<circle cx="16.2" cy="14.7" r=".55" fill="#fff"/>` : ""}<ellipse cx="9" cy="24.2" rx=".8" ry="1" fill="${s.eye}"/>${l("M11.8 27.6q1.4-.3 2.2-1.3", 1, s.eye)}`;
  return {
    ...s, c, str, f, koerper, sockel, l, p, o, glanz, stern, gesicht, pferdAuge,
    /* Fertige Grundfiguren: kleid = Farbe des Kleids */
    bauer: (kleid: string, opt?: FormOpt) => f(FORM.bauerLeib, kleid, opt) + sockel() + koerper(FORM.bauerKopf),
    pferd: (opt?: FormOpt) => koerper(FORM.pferd, opt) + sockel() + pferdAuge(),
    /** Kopf (FORM.mitra) zeichnet jeder Skin selbst */
    laeufer: (kleid: string, opt?: FormOpt) => f(FORM.laeuferLeib, kleid, opt) + sockel(),
    /** Einschnitt der Mitra, Erkennungszeichen des Läufers (über die Mütze zeichnen) */
    kerbe: () => l("M28.6 8.3l-3.5 5.2", 1.9, s.ink),
    /** Zinnen (FORM.zinnen) zeichnet jeder Skin selbst */
    turm: (opt?: FormOpt) => koerper(FORM.turmLeib, opt) + sockel(),
    /** Dame und König: Gesicht unter der Krone */
    kopfK: (opt?: FormOpt) => koerper(FORM.gesichtK, opt) + sockel(),
    kreuz: (farbe: string, y = 0) => {
      const d = `M22.5 ${2.6 + y}v8.2M18.9 ${5.8 + y}h7.2`;
      return l(d, 5, s.ink) + l(d, 2.2, farbe);
    },
  };
}
export type Kit = ReturnType<typeof kit>;
export type Zeichnung = (k: Kit) => string;
