/* Team „Blumenwiese“ */
import { FORM, SPITZEN, type Zeichnung, type Kit } from "./kit";

/* Blüte als ein Kranz aus Blättern mit Mitte */
const bluete = (k: Kit, x: number, y: number, r: number, farbe: string, mitte = "#ffd23f", n = 5) => {
  const p = [...Array(n)].map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [+(x + Math.cos(a) * r * .62).toFixed(2), +(y + Math.sin(a) * r * .62).toFixed(2)]; });
  const kreis = (w: number) => p.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="${+(r * .5).toFixed(2)}" fill="${farbe}" ${w ? k.str(w) : ""}/>`).join("");
  return kreis(1.8) + kreis(0) + k.o(x, y, +(r * .42).toFixed(2), mitte, .8);
};
/* Blatt: beginnt bei x/y und zeigt in Richtung w (Grad, 0 = rechts) */
const blatt = (k: Kit, x: number, y: number, w: number, l: number, farbe: string, b = .42) =>
  `<g transform="translate(${x} ${y}) rotate(${w})">` + k.f(`M0 0C${l * .25}-${l * b} ${l * .7}-${l * b} ${l} 0C${l * .7} ${l * b} ${l * .25} ${l * b} 0 0z`, farbe, { w: 1.3, x: -1, y: -1 }) +
  k.l(`M${l * .2} 0H${l * .65}`, .7, "#2c6b2a") + "</g>";

export const WIESE = {
  "pawn-pilz": k => {
    const rot = k.c("#e23b30"), gruen = k.c("#5cae45"), weiss = k.c("#fffdf4");
    return k.bauer(gruen) + k.gesicht(22.5, 19) +
      k.f("M4.8 14.5C4.8 6.5 13 1.5 22.5 1.5S40.2 6.5 40.2 14.5c0 2.4-2.7 2.8-5.2 1.8Q22.5 10.5 10 16.3c-2.5 1-5.2.6-5.2-1.8z", rot,
        { in: [[12, 8.3, 2.8], [23.5, 4.6, 2.6], [33.5, 9.3, 3], [22, 11.2, 1.6], [6.5, 14.5, 1.8], [39, 15, 1.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${weiss}"/>`).join("") }) +
      k.glanz("M8.5 9.5q2-3.5 6-5");
  },
  "knight-waldross": k => {
    const a = k.c("#3f9e3a"), b = k.c("#8acb45");
    return blatt(k, 19, 9, -55, 9.5, b) + blatt(k, 24, 9.5, -35, 11, a) + blatt(k, 28.5, 13.5, -12, 11.5, b) + blatt(k, 30.5, 19, 5, 12.5, a) + blatt(k, 31, 25, 18, 12, b) + blatt(k, 31, 30, 34, 10.5, a) +
      k.koerper(FORM.pferd) + k.sockel() + k.pferdAuge() +
      blatt(k, 19, 7.8, 30, 6, a) +
      k.l("M19.5 26.5Q25 33.5 34 29", 3.6, k.ink) + k.l("M19.5 26.5Q25 33.5 34 29", 2, a) +
      blatt(k, 27, 31, 110, 5.5, b) +
      bluete(k, 20.5, 27.5, 3.6, k.c("#f0609a")) + bluete(k, 26.8, 30.8, 4, k.c("#ffd23f"), k.c("#c9631c")) + bluete(k, 33.2, 28.5, 3.5, k.c("#5aa8f0"));
  },
  "bishop-biene": k => {
    const ge = k.c("#ffca28"), sw = k.c("#343244");
    const fluegel = (x: number, y: number, w: number, rx: number, ry: number) => `<g transform="rotate(${w} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#aee3fb" fill-opacity=".88" ${k.str(1.4)}/>${k.glanz(`M${x - rx * .55} ${y - ry * .2}q${rx * .2}-${ry * .5} ${rx * .7}-${ry * .55}`, 1.2, .95)}</g>`;
    return fluegel(9, 22.5, 35, 8, 5) + fluegel(36, 22.5, -35, 8, 5) + fluegel(9.5, 31, -5, 6, 3.6) + fluegel(35.5, 31, 5, 6, 3.6) +
      k.laeufer(ge, { in: k.p("M0 29.3H45V32.5H0z", sw) + k.p("M0 35H45V38H0z", sw) }) +
      k.l("M18.5 8.5Q15.5 2.8 11 4M25.8 7.8Q29.5 2.8 34 4", 1.5, k.ink) + k.o(10.5, 4.2, 2, sw) + k.o(34.5, 4.2, 2, sw) +
      k.koerper(FORM.mitra) + k.gesicht(22.5, 21.3) +
      k.f("M22.5 5.5c5.6 3.8 8.9 7.7 10 11.5Q22.5 13.5 12.5 17c1.1-3.8 4.4-7.7 10-11.5z", ge, { in: k.p("M8 0H37V8.2Q22.5 7 8 8.2z", sw) + k.p("M8 14Q22.5 12 37 14v5Q22.5 17 8 19z", sw) }) +
      k.kerbe() + k.o(22.5, 4.8, 2.5, ge);
  },
  "rook-baumhaus": k => {
    const holz = k.c("#b5773f"), dunkel = k.c("#7a4a24"), a = k.c("#3f9e3a"), b = k.c("#79c142");
    return k.f("M9 5C5 3.5 1.5 6.5 3 10 0 12.5 1 17.5 5 18c-1 4 4.5 6.5 8 3.5l3-3h13l3 3c3.5 3 9 .5 8-3.5 4-.5 5-5.5 2-8 1.5-3.5-2-6.5-6-5-1-3-5.5-3-6.5 0H15.5c-1-3-5.5-3-6.5 0z", a) + k.l("M5.5 9.5q2-.5 3 1.5M39.5 9.5q-2-.5-3 1.5M5.5 15.5q2 0 3 1.5M39.5 15.5q-2 0-3 1.5", 1.2, b) +
      k.turm({ in: k.l("M16.5 16v21M28.5 16v21", 1.1, holz) + k.p("M0 16H45V19.5H0z", holz) + k.l("M0 19.5H45", 1.1, k.ink) }) +
      k.f(FORM.zinnen, k.body, { tief: k.hell ? .13 : .3, in: k.p("M0 14H45V22H0z", holz) + k.l("M0 14H45", 1.1, k.ink) + k.l("M12.4 9.5v4.5M22.5 9.5v4.5M32.6 9.5v4.5", 1.1, holz) }) +
      k.gesicht(22.5, 23.3) +
      k.f("M15 36.3v-4.5a3.3 3.3 0 0 1 6.6 0v4.5z", holz, { w: 1.3 }) + k.o(19.8, 33.3, .7, k.c("#ffd257"), 0) +
      k.l("M25.8 37.5L27 26M31 37.5L30.8 26M26.2 34h4.7M26.5 31h4.3M26.8 28h4", 1.4, k.hell ? dunkel : k.c("#d99a55")) +
      k.f("M7.5 13.5c2.5-2.5 5.5-1 5.5 1 2.5-.5 3.5 2.5 1.5 3.8 0 2.5-3.5 3-4.5 1-2.5 1.5-5.5-.5-4.5-2.8-1-1.5 0-3 2-3z", b, { w: 1.3 }) +
      k.f("M37.5 13c-2.5-2.5-5.5-1-5.5 1.2-2.5-.3-3.2 2.5-1.5 3.8.5 2.2 3.5 2.5 4.5.8 2.5 1.2 5-.8 4-2.8 1-1.5-.3-3.2-1.5-3z", b, { w: 1.3 }) +
      bluete(k, 10.5, 16, 2.2, k.c("#f0609a"));
  },
  "queen-blumen": k => {
    const gr = k.c("#4aa53c"), hellgr = k.c("#9ad24e");
    const farben = ["#f0609a", "#5aa8f0", "#fffdf4", "#a86be0", "#ff8a3d"];
    return k.kopfK() + k.gesicht(22.5, 29.5, { g: 4.3 }) + k.f(FORM.krone, gr) +
      k.l("M11 23.5Q16 17.5 22.5 22.5T34 23.5M13.5 19.5l2-5M31.5 19.5l-2-5", 1.3, hellgr) +
      SPITZEN.map(([x, y], i) => bluete(k, x, y + .3, 3.7, k.c(farben[i]), i === 2 ? "#ff8a3d" : "#ffd23f")).join("") +
      k.f("M" + [...Array(20)].map((_, i) => { const w = i * Math.PI / 10 - Math.PI / 2, r = i % 2 ? 5 : 6.8; return (22.5 + Math.cos(w) * r).toFixed(2) + " " + (20.5 + Math.sin(w) * r).toFixed(2); }).join("L") + "z", k.c("#ffcb1f"), { w: .9, x: -1, y: -1 }) +
      k.o(22.5, 20.5, 2.3, k.c("#8a4f22"), 1);
  },
  "king-wald": k => {
    const or = k.c("#ef8a22"), br = k.c("#a9541f"), ge = k.c("#f6c034"), gr = k.c("#6b9b34"), moos = k.c(k.hell ? "#86a94c" : "#9cc05a");
    const eichel = (x: number, y: number, w: number) => `<g transform="rotate(${w} ${x} ${y})">` + k.f(`M${x - 2.4} ${y}h4.8c0 3-1.2 4.6-2.4 5.2-1.2-.6-2.4-2.2-2.4-5.2z`, k.c("#d99a3e"), { w: 1.2, x: -1 }) + k.f(`M${x - 3.1} ${y + .6}c0-4.2 6.2-4.2 6.2 0z`, br, { w: 1.2 }) + "</g>";
    return k.kopfK() + k.f("M15 33.5q3.5-2.5 7.5 0 4-2.5 7.5 0 2.5 2.5-.8 3.8.3 3-3.2 2.9-.5 3-3.5 2.3-3-.7-3.5-2.3-3.5.1-3.2-2.9-3.3-1.3-.8-3.8z", moos, { w: 1.4 }) +
      k.l("M19.5 35.6q1.8.4 3-1 1.2 1.4 3 1", 1, k.ink) + k.gesicht(22.5, 29.3, { g: 4.5, mund: "", backen: false }) +
      k.kreuz(k.c("#ffc83d")) +
      k.f(FORM.haube, or, { in: k.p("M20 25C9 24 8 16 9 11c7 1 12 6 11 14z", gr) + k.p("M25 25c11-1 12-9 11-14-7 1-12 6-11 14z", gr) + k.l("M19 23.5L12 15M26 23.5L33 15", 1.1, ge) }) +
      k.l("M22.5 14v6", 1.4, k.ink) +
      k.f("M8.8 21Q22.5 17 36.2 21l-1.5 5.2Q22.5 22.6 10.3 26.2z", br, { w: 1.4 }) +
      blatt(k, 22.5, 20.8, -165, 8, gr) + blatt(k, 22.5, 20.8, -15, 8, gr) + eichel(22.5, 18.8, 0) +
      k.glanz("M8.5 17q.5-3 3.5-3.8");
  },
} satisfies Record<string, Zeichnung>;
