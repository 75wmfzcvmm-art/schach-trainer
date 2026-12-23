/* Team „Meer“ */
import { FORM, type Zeichnung } from "./kit";

export const MEER = {
  "pawn-pirat": k => {
    const rot = k.c("#e0352f"), bl = k.c("#2f74d0"), punkt = (x: number, y: number) => k.o(x, y, 1.2, "#fff", 0);
    return k.bauer("#f4f7fb", { in: k.p("M9 25.5h27v2.8H9zM9 31h27v3H9z", bl) }) + k.gesicht(22.5, 19, { backen: false, mund: "" }) + k.l("M19.3 22.6q1.2 1.3 2.4 0", 1, k.eye) +
      k.l("M13.5 12.5L32.5 22", 1.5, k.hell ? "#17233d" : "#c3cce0") +
      `<circle cx="26" cy="19" r="3.2" fill="${k.hell ? "#17233d" : "#000"}" stroke="${k.hell ? "#17233d" : "#c3cce0"}" stroke-width="1.2"/>` +
      k.f("M32 12c4-1 7 1 8.5 4.5l-4-.5.5 5c-3-1-4.5-4-5.5-6z", rot, { w: 1.3 }) +
      k.f("M12.3 15.5C9.5 1.5 35.5 1.5 32.7 15.5Q22.5 12 12.3 15.5z", rot, { in: punkt(17, 9.5) + punkt(23.5, 7) + punkt(28.5, 11) + punkt(22, 11.8) }) +
      k.o(33, 13.5, 2.4, rot);
  },
  "knight-seepferd": k => {
    const tq = k.c("#1fbfb8"), hg = k.c("#8ee8d8"), ko = k.c("#ff7a6b");
    return k.f("M22 7C30 1.5 36 6 37 10.5q5 0 5.5 5-.5 2-2 2.5 3.5 2.5 2.5 7-1 1.5-2.5 1.5 2.5 3.5 0 7.5-3.5 2.5-8.5.5L27 16z", tq) +
      k.l("M28 12l8-2.5M31 17.5l9-1M32 24l8.5 1M32 29.5l7 3.5", 1.2, "#0d6f73") +
      k.koerper(FORM.pferd, { in: k.p("M20 23C27 27 25 33 26 40H10C13 31 21 30 20 23z", hg) + k.l("M19.5 27.5q3 1.5 6 .5M17 31q4 2 8.5 .5M14 34.8q5 2 11.5 .2", 1.6, "#0d8f8a") + k.o(29, 22, 1.7, tq, 0) + k.o(31, 28, 1.4, tq, 0) + k.o(28.5, 33, 1.1, tq, 0) }) + k.sockel() + k.pferdAuge() +
      k.f("M14 10L13 2.5 17.5 6.8 20.5 1 22.8 7.2 28 3.5 26.5 10.8Q20 7.5 14 10z", ko, { w: 1.4 });
  },
  "bishop-krake": k => {
    const ko = k.c("#ff7a45"), dk = k.c("#d9481f");
    const arm = (d: string) => k.l(d, 6, k.ink) + k.l(d, 3.4, ko);
    const napf = (l: number[][]) => l.map(([x, y]) => k.o(x, y, .85, "#ffe3c4", 0)).join("");
    return k.sockel() +
      arm("M16 27C15 33 11 34 8 32.5S4.5 28 7.5 27") + arm("M29 27c1 6 5 7 8 5.5s3.5-4.5.5-5.5") +
      arm("M20 27c0 4 .5 7-2 9s-5 1-5-1") + arm("M25 27c0 4-.5 7 2 9s5 1 5-1") +
      napf([[13.8, 32.8], [9.3, 32.5], [31.2, 32.8], [35.7, 32.5], [19.8, 33], [17.5, 36], [25.2, 33], [27.5, 36]]) +
      k.koerper(FORM.mitra) + k.gesicht(22.5, 21.3) +
      k.f("M22.5 4.5c7 4.6 11 9.6 10.8 15.3 0 2.7-1 4.7-2.8 6 .5-5-1.5-9.3-8-9.3s-8.5 4.3-8 9.3c-1.8-1.3-2.8-3.3-2.8-6C11.5 14.1 15.5 9.1 22.5 4.5z", ko, { in: k.o(17.5, 13, 1.6, dk, 0) + k.o(22.5, 9.5, 1.3, dk, 0) + k.o(28.5, 14.5, 1.4, dk, 0) + k.o(23, 14, .9, dk, 0) }) +
      k.kerbe() + k.o(22.5, 4, 2.5, ko);
  },
  "rook-leuchtturm": k => {
    const rot = k.c("#e0352f"), ge = k.c("#ffd934"), bl = k.c("#2f9fe0");
    return k.turm({ in: k.p("M9 16h27v4H9zM9 28.5h27v4.5H9z", rot) }) + k.gesicht(22.5, 23.3) +
      k.f("M19.5 11V3.5h6V11z", ge, { w: 1.4, tief: .12 }) + k.f("M18 4q4.5-5.5 9 0z", rot, { w: 1.3 }) +
      k.f("M18 6L6.5 2.5v5.6z", ge, { w: 1, tief: 0 }) + k.f("M27 6L38.5 2.5v5.6z", ge, { w: 1, tief: 0 }) +
      `<g transform="matrix(1 0 0 .88 0 4.8)">${k.f(FORM.zinnen, k.body, { tief: k.hell ? .13 : .3, in: k.p("M8 12h29v4H8z", rot) })}</g>` +
      k.f("M8.5 37.5q2.5-4 5.5-1.5 2.5-2.5 4.5.5l1 2.5h-11zM26 37.5q2-3.5 5-1.5 3-3 5.5 1l.5 1.5h-11z", bl, { w: 1.1 });
  },
  "queen-meer": k => {
    const tq = k.c("#1fbfb8"), ko = k.c("#ff6f91"), mu = k.c("#ffc2b0");
    const koralle = (d: string) => k.l(d, 4, k.ink) + k.l(d, 2, ko);
    return k.kopfK() + k.gesicht(22.5, 29.5, { g: 4.3 }) +
      koralle("M7.5 17L4.2 8.5M5.6 12.2l3.2-1.4") + koralle("M14.5 14L12.5 5M13.4 9.2l3-1.6") + koralle("M22.5 13V3.5M22.5 8.5l3-2.5") + koralle("M30.5 14L32.5 5M31.6 9.2l-3-1.6") + koralle("M37.5 17L40.8 8.5M39.4 12.2l-3.2-1.4") +
      `<g transform="matrix(1 0 0 .78 0 5.8)">${k.f(FORM.krone, tq, { in: k.l("M9 21q3.4-3.5 6.8 0t6.8 0 6.8 0 6.8 0", 1.8, "#d9fbf6") })}</g>` +
      [[4.2, 8.5], [12.5, 5], [22.5, 3.5], [32.5, 5], [40.8, 8.5]].map(([x, y]) => k.o(x, y, 1.9, "#fdf6ff", 1.2)).join("") +
      k.f("M20 26.5l-.5-2C15 22 14 19 15.5 17.5q1.5-1 3 0 .8-2.3 4-2.3t4 2.3q1.5-1 3 0c1.5 1.5.5 4.5-4 7l-.5 2z", mu, { w: 1.3 }) +
      k.l("M22.5 24.5v-7.5M21 24.5l-3.5-5.5M24 24.5l3.5-5.5", 1, "#c9546a");
  },
  "king-neptun": k => {
    const bl = k.c("#2463c4"), tq = k.c("#35cfc4"), go = k.c("#ffc83d"), alge = k.c("#3fb98a");
    const kreuz = "M22.5 2.8v9M18 5.8v1.4h9V5.8";
    return k.kopfK() +
      k.f("M22.5 32C20 30.5 15.5 31 12.8 33.5c.2 2 1 3.3 2.4 4 .3 1.7 1.4 2.7 3 2.9.8 1.4 2.3 2.2 4.3 2.4 2-.2 3.5-1 4.3-2.4 1.6-.2 2.7-1.2 3-2.9 1.4-.7 2.2-2 2.4-4-2.7-2.5-7.2-3-9.7-1.5z", alge, { w: 1.4 }) +
      k.l("M18.7 36.5q-.6 1.7.5 3M26.3 36.5q.6 1.7-.5 3M22.5 37.5v3", 1.1, "#1c7256") + k.l("M19.5 34.7q1.8.4 3-1 1.2 1.4 3 1", 1, k.ink) +
      k.gesicht(22.5, 29, { g: 4.5, mund: "", backen: false }) +
      k.l(kreuz, 4.8, k.ink) + k.l(kreuz, 2.1, go) +
      k.f(FORM.haube, bl, { in: k.p("M4 17q3-4 6.5 0t6 0 6 0 6 0 6 0 6.5 0v4q-3 3-6.5 0t-6 0-6 0-6 0-6 0-6.5 0z", tq) }) +
      k.f("M22.5 10.5c3 3.5 5.5 6 5.5 8.5a5.5 4.8 0 0 1-11 0c0-2.5 2.5-5 5.5-8.5z", go, { w: 1.3 }) + k.l("M19.3 19.5q1.6-2 3.2 0t3.2 0", 1.3, "#1c5fa8") +
      k.f("M8.8 21.8Q22.5 17.8 36.2 21.8l-1.5 4.2Q22.5 22.4 10.3 26z", go) + k.o(22.5, 21.8, 1.7, tq, 1.1) + k.o(15, 22.7, 1.1, "#fff", 1) + k.o(30, 22.7, 1.1, "#fff", 1);
  },
} satisfies Record<string, Zeichnung>;
