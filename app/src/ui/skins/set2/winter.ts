/* Team „Winter“ */
import { FORM, SPITZEN, type Zeichnung, type Kit } from "./kit";

const flocke = (k: Kit, x: number, y: number, r: number, rand?: string) => {
  const d = [0, 60, 120].map(w => { const a = (w + 90) * Math.PI / 180, dx = +(Math.cos(a) * r).toFixed(2), dy = +(Math.sin(a) * r).toFixed(2); return `M${x - dx} ${y - dy}L${x + dx} ${y + dy}`; }).join("");
  return k.l(d, 3.2, rand) + k.l(d, 1.4, "#ffffff");
};
export const WINTER = {
  "pawn-schneemann": k => {
    const rot = k.c("#e2363a"), hut = k.hell ? "#2d3450" : "#56638c", kohle = k.hell ? "#2d3450" : "#e3e9f5";
    return k.bauer(k.body, { tief: k.hell ? .13 : .3 }) +
      k.o(22, 30.8, 1.3, kohle, 0) + k.o(22, 34.4, 1.3, kohle, 0) +
      k.gesicht(22.5, 15.5, { g: 4, mund: "" }) +
      [[18.6, 21.7], [20.8, 22.9], [23.4, 23.1]].map(([x, y]) => k.o(x, y, .75, k.eye, 0)).join("") +
      k.f("M21.8 17.2L29.3 19.4q.8.8-.3 1.1L21.5 20.6q-1.4-1.8.3-3.4z", k.c("#ff8a1f"), { w: 1.1, x: -.8, y: -.8 }) +
      k.f("M13 23.5q9.5 4.5 19 0l1 3.8q-10.5 5.2-21 0z", rot, { w: 1.4 }) + k.f("M26.5 28l5-1.5 2.8 8.8-5.3 1.4z", rot, { w: 1.3, x: -1 }) + k.l("M29.8 33.8l4-1.1", 1.2, "#fff") +
      k.f("M15.8 9.5L16.5 2.3q6-1.3 12 0l.7 7.2z", hut, { w: 1.4, in: k.p("M10 6H35V9.7H10z", k.c("#2f9e58")) }) +
      k.f("M11.8 9.3q10.7-2.6 21.4 0 .6 2.6-1.4 2.6-9.3-2-18.6 0-2 0-1.4-2.6z", hut, { w: 1.4, x: -.8, y: -.8 }) + k.glanz("M18.6 4v1.8", 1.2, .6);
  },
  "knight-rentier": k => {
    const horn = k.c("#c98a45"), rot = k.c("#d8342c"), gruen = k.c("#2f9e58"), go = k.c("#ffc83d");
    const geweih = "M22 10C23 5.5 28 4.5 36 5M26.5 5.8L25.5 2.6M31.5 4.8L35 2.6M32 5L37 10M16 9C12 9 8 7.5 6.5 3M9.3 6.8L4 8.5M11.5 8.3L12 2.8";
    return k.l(geweih, 4.6, k.ink) + k.l(geweih, 2.3, horn) +
      k.koerper(FORM.pferd, { in: k.p("M27 13q6 3 5.5 9-5 1-6.5-3z", k.c("#c98a45")) + k.p("M15 28.2Q27 34.5 40 24.5V31Q27 40 15 34z", rot) + k.l("M15 31.2Q27 37.5 40 28", 2.2, gruen) }) +
      k.sockel() + k.pferdAuge() +
      k.o(22, 33.5, 3.3, go) + k.l("M19.5 34.3h5", 1, k.ink) + k.o(22, 35.7, .8, k.ink, 0);
  },
  "bishop-tanne": k => {
    const gr = k.c("#2f9e58"), rot = k.c("#e2363a"), go = k.c("#ffd23f");
    return k.laeufer(k.body, { tief: k.hell ? .13 : .3 }) + k.koerper(FORM.mitra) + k.gesicht(22.5, 22 , { g: 3.8 }) +
      k.f("M22.5 9L35.8 20Q30 19.5 26.5 17.8 22.5 19.5 18.5 17.8 15 19.5 9.2 20z", gr, { w: 1.4 }) +
      k.f("M22.5 6L33.5 15.5Q22.5 12.5 11.5 15.5z", k.c("#3cb36a"), { w: 1 }) +
      k.f("M22.5 3L29.5 10.5Q22.5 8.5 15.5 10.5z", gr, { w: 1 }) +
      k.o(19.5, 11.8, 1.6, rot, .9) + k.o(14.5, 17.3, 1.7, go, .9) + k.o(20.5, 16.3, 1.7, k.c("#3aa0e8"), .9) + k.o(30.5, 17.3, 1.7, rot, .9) +
      k.l("M30 9.5L25 15.5", 2.7, k.ink) +
      k.f("M22.5 1.4l1.5 2.9 3.2.5-2.3 2.3.5 3.2-2.9-1.5-2.9 1.5.5-3.2-2.3-2.3 3.2-.5z", go, { w: 1.2, x: -.8, y: -.8 }) +
      k.f("M22.5 29.5L15 26.8v5.8zM22.5 29.5L30 26.8v5.8z", rot, { w: 1.3, x: -1 }) + k.o(22.5, 29.5, 2, rot, 1.2);
  },
  "rook-eisturm": k => {
    const eis = k.c("#8fd8f7"), schnee = "#ffffff", fuge = k.hell ? "#7fbfe0" : "#5d86ad";
    const haube = (x: number) => k.f(`M${x} 8q-.8-4.4 3.1-4.4t3.1 4.4q-1 1.5-2 .1-1.1 1.9-2.3 0-.9 1.2-1.9-.1z`, schnee, { w: 1.2, x: -.8, y: -.8, tief: .14 });
    return k.turm({ in: k.l("M10 30H35M16 30v6M29 30v6", 1.3, fuge) }) +
      k.gesicht(22.5, 24.5, { g: 4 }) +
      k.f("M18.5 36.3v-3.5a4 4 0 0 1 8 0v3.5z", k.c("#4cb4ee"), { w: 1.3 }) + k.l("M22.5 29.3v6.5M19 33.3h7", 1, "#e8f8ff") +
      k.f(FORM.zinnen, eis, { in: k.l("M16 12v5M29 12v5M9 11.5h6M30 11.5h6", 1, "#d9f4ff") }) +
      k.f("M9.4 16.2L11.2 26.5 13.8 18.5 15.8 21.3 17.8 18.3q4.7 1 9.4 0L29.2 21.3 31.2 18.5 33.8 26.5 35.6 16.2Q22.5 20 9.4 16.2z", eis, { w: 1.2, x: -1 }) +
      k.glanz("M11.8 20.5v4", 1, .9) + k.glanz("M32.7 20.5v4", 1, .9) +
      [9.8, 19.9, 30].map(haube).join("");
  },
  "queen-schnee": k => {
    const eis = k.c("#46bdee"), hell = k.c("#c9f1ff"), tuerkis = k.c("#2fd9d0");
    const kristall = ([x, y]: number[], i: number) => k.f(`M${x} ${y - (i === 2 ? 4.8 : 4)}l2.8 ${i === 2 ? 4.8 : 4}-2.8 ${i === 2 ? 4.8 : 4}-2.8-${i === 2 ? 4.8 : 4}z`, i % 2 ? tuerkis : hell, { w: 1.3, x: -1 });
    return k.kopfK() + k.gesicht(22.5, 29.5, { g: 4.3 }) +
      k.f(FORM.krone, eis, { in: k.p("M13 18.5L17 28H11zM32 18.5L28 28h6zM22.5 7l4 19h-8z", k.c("#7fd6f7")) }) +
      SPITZEN.map(kristall).join("") + flocke(k, 22.5, 19.5, 5.6, "#1d5f9e") + k.o(22.5, 19.5, 1.5, tuerkis, .8) +
      k.glanz("M10.3 18.5l2 5");
  },
  "king-winter": k => {
    const blau = k.c("#2f55d4"), pelz = k.hell ? "#ffffff" : "#e4eaf6", silber = k.c("#d5deec"), bart = k.hell ? "#bfe8ff" : "#9fd4f7";
    return k.kopfK() +
      k.f("M15.5 32.5Q22.5 30.5 29.5 32.5L28 36.8 26.5 35.5 25.5 39.8 24 37.8 22.5 42 21 37.8 19.5 39.8 18.5 35.5 17 36.8z", bart, { w: 1.3, x: -1 }) +
      k.l("M19.3 33.2q1.8.6 3.2-.8 1.4 1.4 3.2.8", 1, "#17233d") +
      k.gesicht(22.5, 29, { g: 4.5, mund: "", backen: false }) +
      k.kreuz(silber) + k.f(FORM.haube, blau) + flocke(k, 22.5, 15.6, 3.8, "#17307e") +
      k.f("M8 22.6q1.2-2.7 4-1.8 1.5-2.4 5-1.4 2-2 5.5-1t5.5 1q3.5-1 5 1.4 2.8-.9 4 1.8.8 2.4-1.5 3 .3 2.5-2.5 2.2Q22.5 23 12 26.8q-2.8.3-2.5-2.2-2.3-.6-1.5-2z", pelz, { w: 1.4, tief: .14 }) +
      [[13.5, 23.4], [19, 21.8], [26, 21.8], [31.5, 23.4]].map(([x, y]) => k.p(`M${x} ${y - 1.4}l1 1.4-1 1.6-1-1.6z`, "#2b3553")).join("") +
      k.glanz("M8.5 17q.5-3 3.5-3.8");
  },
  "king-weihnachtsmann": k => {
    const rot = k.c("#dd2f2f"), pelz = k.hell ? "#ffffff" : "#e4eaf6", bart = k.hell ? "#f4f6fb" : "#dfe5f2";
    return k.kopfK() + k.gesicht(22.5, 28.7, { g: 4.5, r: 1.3, mund: "", backen: false }) +
      `<g transform="translate(0 .9)">` +
      k.f("M11.5 29q3 2.7 6.5 2.3 2.2-1 4.5-.2 2.3-.8 4.5.2 3.5.4 6.5-2.3 3 2.1.8 4.2 1 2.6-2.3 3.1-.2 2.7-4 2.3-1.3 2.1-4 1-1.5 1-3 0-2.7 1.1-4-1-3.8.4-4-2.3-3.3-.5-2.3-3.1-2.2-2.1.8-4.2z", bart, { w: 1.4, tief: .14 }) +
      k.l("M15.5 34.8q1.5 1.3 3 .2M26.5 35q1.5 1.1 3-.2M21 37q1.5 1.1 3 0", 1.1, "#8d9ab5") +
      k.f("M22.5 32.2c-2-2-5.5-1.6-7 1.1 2.3 1.7 5.5 1.2 7-.3 1.5 1.5 4.7 2 7 .3-1.5-2.7-5-3.1-7-1.1z", pelz, { w: 1.1, x: -.8, y: -.8, tief: .14 }) +
      k.o(22.5, 31.4, 1.6, k.hell ? "#f6a9a0" : "#b9768c", 1) +
      "</g>" +
      k.kreuz(k.c("#ffc83d")) + k.f(FORM.haube, rot) +
      k.f("M27 10.5c8-3.5 15 2 15.5 12.5l-3.8.5C38 17 35 14.5 31 14.5z", rot, { w: 1.5, x: -1 }) + k.o(40.6, 25.2, 3.2, pelz) +
      k.f("M8 21q14.5-6 29 0 1.5 3-1.2 6-13.3-2.6-26.6 0-2.7-3-1.2-6z", pelz, { w: 1.4, tief: .14 }) +
      k.glanz("M8.5 17q.5-3 3.5-3.8");
  },
} satisfies Record<string, Zeichnung>;
