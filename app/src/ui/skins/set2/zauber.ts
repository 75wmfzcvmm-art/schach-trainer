/* Team „Zauberwald“ */
import { FORM, type Zeichnung } from "./kit";

export const ZAUBER = {
  "pawn-lehrling": k => {
    const gr = k.c("#3fae62"), go = k.c("#ffd257"), ho = k.c("#a8703f");
    return k.bauer(gr, { in: k.p("M9 31.5h27v2.8H9z", go) }) + k.gesicht(22.5, 19) +
      k.f("M13.5 13.5C17 9.5 18 3 25 2.5c5-.3 10.5 2 12.5 7.5-3.5-2.5-6-2.5-8-1 1 1.5 2 3 2.5 4.5z", gr, { w: 1.5 }) +
      k.f("M9 16.5C13 11 32 11 36 16.5Q22.5 13.5 9 16.5z", gr, { w: 1.5 }) + k.stern(21.5, 8.8, 3.3, go) +
      k.l("M33 36L38.5 25", 3.6, k.ink) + k.l("M33 36L38.5 25", 1.6, ho) + k.f("M39 19.5l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z", go, { w: 1, tief: .1 });
  },
  "knight-einhorn": k => {
    const ro = k.c("#ff77b7"), li = k.c("#a76be8"), go = k.c("#ffc83d");
    const locke = (x: number, y: number, r: number, c: string) => k.f(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, c, { w: 1.4 }) + k.l(`M${x - r * .35} ${y + r * .3}q${r * .1}-${r * .8} ${r * .75}-${r * .5}`, 1, k.ink);
    return locke(23.5, 7.5, 4.5, ro) + locke(30, 11.5, 5.2, li) + locke(34.5, 19, 5.4, ro) + locke(36, 27.5, 5.2, li) + locke(35.5, 34.5, 4, ro) +
      k.pferd() +
      k.f("M16 7.5c5-2.5 10.5-.5 11 4.5-2-1.5-3.5-1.5-4.5-1 1 2 .8 4-.5 5.5-.5-3.5-3-6.5-6-9z", li, { w: 1.3 }) +
      k.f("M10.3 13.5L1.5 1.5 15.3 9.3Q13.5 12.8 10.3 13.5z", go, { w: 1.4 }) + k.l("M6.2 7.8l3.2-2M9 11.5l3.5-2.3", 1.1, k.ink);
  },
  "bishop-zauberer": k => {
    const bl = k.c("#3567d6"), go = k.c("#ffc83d"), bart = k.hell ? "#e4e9f2" : "#c2cde2";
    return k.laeufer(bl) + k.koerper(FORM.mitra) + k.gesicht(22.5, 21.3, { mund: "", backen: false }) +
      k.f("M22.5 4.5c6 4 9.8 8.4 11 13.5Q22.5 13.5 11.5 18c1.2-5.1 5-9.5 11-13.5z", bl) + k.f("M12.6 14.8Q22.5 10.8 32.4 14.8l1.3 3.6Q22.5 14 11.3 18.4z", go, { w: 1.3 }) +
      k.stern(19.5, 9.8, 2.7) + k.kerbe() + k.o(22.5, 3.9, 2.5, go) +
      k.f("M15.5 24.5Q19 23 22.5 25 26 23 29.5 24.5c1 2.5 .5 4.5-1 6 0 1.5-.5 2-1.5 2.5-.5 3-2 5-4.5 7-2.5-2-4-4-4.5-7-1-.5-1.5-1-1.5-2.5-1.5-1.5-2-3.5-1-6z", bart, { w: 1.4, tief: .12 }) +
      k.l("M18.5 26.5q2 .8 4-1 2 1.8 4 1", 1.1, "#17233d") + k.l("M20 30q.3 3 1.5 4.5M25 30q-.3 3-1.5 4.5", 1, "#8d9ab5");
  },
  "rook-zauberturm": k => {
    const vi = k.c("#8a4fd0"), li = k.c("#e6b8ff"), tq = k.c("#46d3e0"), rot = k.c("#e2413a"), stein = k.hell ? "#b9b3a6" : "#525a70";
    const kristall = (x: number, c: string, h: number, n: number) => k.f(`M${x - 2.6} 7L${x - 2.9 + n} ${h + 2.8} ${x + n} ${h} ${x + 2.9 + n} ${h + 2.8} ${x + 2.6} 7z`, c, { w: 1.2 });
    const pilz = (x: number, y: number, r: number) => k.f(`M${x - 1.3} ${y}h2.6l.5 ${r + 1}h-3.6z`, "#f4e9d0", { w: 1 }) + k.f(`M${x - r} ${y + .5}C${x - r} ${y - r * 1.3} ${x + r} ${y - r * 1.3} ${x + r} ${y + .5}z`, rot, { w: 1.2 }) + k.o(x - r * .35, y - r * .35, .9, "#fff", 0) + k.o(x + r * .45, y - .2, .65, "#fff", 0);
    return k.turm({ in: k.l("M27 31.5h4M14 19.8h4M28 20.5h3", 1.2, stein) }) + k.gesicht(22.5, 23) +
      k.f("M19 36.3v-4.3q3.5-5 7 0v4.3z", vi, { w: 1.3 }) + k.p("M20.8 35.8v-3.3q1.7-2.6 3.4 0v3.3z", li) +
      `<g transform="rotate(-4 22.5 17)">` + kristall(12.4, vi, 1.5, -1) + kristall(22.5, tq, .8, .3) + kristall(32.6, vi, 2, 1) +
      k.f(FORM.zinnen, k.body, { tief: k.hell ? .13 : .3, in: k.p("M8 15.5L37 13v8H8z", vi) }) +
      `<circle cx="22.5" cy="13" r="5" fill="#e6b8ff" fill-opacity=".4"/>` +
      k.f("M19.5 15.5v-3.5q3-4.5 6 0v3.5z", li, { w: 1.3 }) + k.l("M22.5 10v5.5", .9, "#5b2f96") + `</g>` +
      pilz(11.5, 33.5, 4.2) + pilz(34.5, 35.5, 3);
  },
  "queen-zauberin": k => {
    const vi = k.c("#8a4fd0"), go = k.c("#ffc83d"), pink = k.c("#ff77b7");
    const stern5 = (x: number, y: number, r: number) => "M" + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r; return `${(x + q * Math.cos(a)).toFixed(2)} ${(y + q * Math.sin(a)).toFixed(2)}`; }).join("L") + "z";
    return k.kopfK() + k.gesicht(22.5, 29.5, { g: 4.3 }) + [[5.6, 11.5], [13.8, 8], [22.5, 5.6], [31.2, 8], [39.4, 11.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffe680" fill-opacity=".35"/>`).join("") + k.f(FORM.krone, vi) +
      k.f("M9 23Q22.5 19 36 23l-1 3.5Q22.5 23 10 26.5z", go, { w: 1.3 }) +
      [[5.6, 11.5], [13.8, 8], [22.5, 5.6], [31.2, 8], [39.4, 11.5]].map(([x, y]) => k.f(stern5(x, y, 4.4), go, { w: 1.1, tief: .12 })).join("") +
      k.f("M22.5 13.5l4.3 5.3-4.3 6.2-4.3-6.2z", pink, { w: 1.3 }) + k.glanz("M20.2 18.5l2-2.5", 1.2);
  },
  "king-drache": k => {
    const gr = k.c("#3fa85a"), hg = k.c("#8fd46a"), go = k.c("#ffc83d"), horn = k.c("#f4e3b5"), orange = k.c("#f29a3a");
    const schuppe = (x: number, y: number) => k.l(`M${x - 2.8} ${y}q2.8 3.8 5.6 0`, 1.4, "#1e6b39");
    return k.kopfK() + k.gesicht(22.5, 29, { g: 4.5, mund: "", backen: false }) +
      k.l("M17.5 33q5 2 10 0", 1.2, k.eye) + k.f("M18.2 33.2l1.4 3.4 1.6-2.8z", "#fff", { w: .8, tief: 0 }) + k.f("M23.8 33.8l1.6 2.8 1.4-3.4z", "#fff", { w: .8, tief: 0 }) +
      k.kreuz(go) +
      k.f("M8.5 18C3 18 .8 13 2 7.5c1.8 4.2 4.5 5.5 9 5.8z", horn, { w: 1.3 }) + k.f("M36.5 18c5.5 0 7.7-5 6.5-10.5-1.8 4.2-4.5 5.5-9 5.8z", horn, { w: 1.3 }) +
      k.f("M7.5 15L7 8.5 12.5 11.5z", orange, { w: 1.3 }) + k.f("M11.5 12.5L14.5 5.5 18.5 12z", orange, { w: 1.3 }) + k.f("M26.5 12L30.5 5.5 33.5 12.5z", orange, { w: 1.3 }) + k.f("M32.5 11.5L38 8.5 37.5 15z", orange, { w: 1.3 }) +
      k.f(FORM.haube, gr, { in: [[11, 14.5], [16.2, 17.5], [8.5, 19.5], [34, 14.5], [28.8, 17.5], [36.5, 19.5]].map(([x, y]) => schuppe(x, y)).join("") }) +
      k.f("M22.5 11.5l4 6-4 8-4-8z", hg, { w: 1.3 }) +
      k.f("M8.8 21.8Q22.5 17.8 36.2 21.8l-1.5 4.2Q22.5 22.4 10.3 26z", orange) + k.o(22.5, 21.8, 1.7, go, 1.1) + k.o(15.5, 22.7, 1.1, go, 1) + k.o(29.5, 22.7, 1.1, go, 1);
  },
} satisfies Record<string, Zeichnung>;
