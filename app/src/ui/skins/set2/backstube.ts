/* Team „Backstube“ */
import { FORM, SPITZEN, type Zeichnung } from "./kit";

/* gestreute Zuckerstreusel: [x, y, Winkel] */
const streusel = (liste: number[][], farben: string[]) => liste.map(([x, y, w], i) => `<path d="M${x - .9} ${y}h1.8" transform="rotate(${w} ${x} ${y})" stroke="${farben[i % farben.length]}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`).join("");

export const BACKSTUBE = {
  "pawn-koch": k => {
    const rot = k.c("#e2342c"), go = k.c("#f7c63c"), weiss = "#ffffff";
    return k.bauer(k.body, { tief: k.hell ? .13 : .3 }) +
      k.o(19.5, 32.7, 1.1, go, .9) + k.o(25.5, 32.7, 1.1, go, .9) +
      k.gesicht(22.5, 19) +
      k.f("M13.5 24.5Q22.5 28 31.5 24.5L30 28.5 26 29 22.5 34 19 29 15 28.5z", rot, { w: 1.3 }) +
      k.f("M13.5 14.5L12.8 11.8C7.5 12.5 5.5 5.5 10.5 3.8 12.5 3 14.5 3.5 15.5 4.5 17 0 28 0 29.5 4.5 30.5 3.5 32.5 3 34.5 3.8 39.5 5.5 37.5 12.5 32.2 11.8L31.5 14.5Q22.5 12 13.5 14.5z", weiss, { tief: .16, x: -2.5 }) +
      k.l("M15.5 4.5q1 2 .8 4M29.5 4.5q-1 2-.8 4M13.2 11Q22.5 8.8 31.8 11", 1.1, "#9aa6bd");
  },
  "knight-karussell": k => {
    const pink = k.c("#ff6fae"), tuerkis = k.c("#22c1bd"), watte = k.c("#ffa9d3"), go = k.c("#ffd257");
    const stange = "M28.5 36V7.6c0-5.2 8-5.2 8 0";
    return k.f("M18.5 7.5C20 3 26 3.5 27 7c4-2 8.5 1.5 7 5.5 4.5 0 6.5 5 3.5 8 4 2 3.5 8-.5 9 2 4-2 8-6 6L27 16z", watte, { in: k.l("M24 8q3-1 4 2M31 13q3 0 3.5 3M34.5 22q2 1 1.5 4", 1.3, "#fff") }) +
      k.koerper(FORM.pferd, { in: k.p("M15 30Q28 25.5 40 28.5V40H10z", tuerkis) + k.l("M15 30Q28 25.5 40 28.5", 2.2, pink) + [19, 23.5, 33].map(x => k.o(x, 33.2, 1.3, go, 0)).join("") }) +
      k.l(stange, 5.4, k.ink) + k.l(stange, 3, "#ffffff") + `<path d="${stange}" fill="none" stroke="${k.c("#e2342c")}" stroke-width="3" stroke-dasharray="2.6 3.2"/>` +
      k.sockel() + k.pferdAuge() +
      k.l("M9.8 18.5Q14 20.5 14.8 27M13.8 20.8Q23.5 18.5 21.8 8.8", 3.8, k.ink) + k.l("M9.8 18.5Q14 20.5 14.8 27M13.8 20.8Q23.5 18.5 21.8 8.8", 2, pink) +
      k.o(14, 20.6, 1.9, tuerkis, 1.1);
  },
  "bishop-eis": k => {
    const waffel = k.c("#e9962e"), naht = k.c("#9c5518"), erdb = k.c("#ff7fb0"), mint = k.c("#8fe3c4"), schoko = k.c("#8a4b2a"), kirsch = k.c("#e0243a");
    const raute = k.l("M8 30l12 12M14 26l16 16M22 25l14 14M37 30L25 42M31 26L15 42M23 25L9 39", 1.1, naht);
    return k.laeufer(waffel, { in: raute }) +
      k.koerper(FORM.mitra) + k.gesicht(22.5, 22.2) +
      k.f("M22.5 5.5c6 3.6 9.3 7.2 10.2 10.9.3 1.5-2.2 2-3.4.6-1.2 1.5-3.8 1.5-5-.4-1.2 1.8-4.2 1.8-5.4 0-1.2 1.7-3.8 1.8-4.8.2-1.3 1.3-2.1.3-1.8-1.1.9-3.8 4.2-6.7 10.2-10.2z", mint,
        { in: k.p("M5 0H40V11.5q-3 3-5.5.5-2.5 3-6 .5-3 3-6 .3-3 2.7-6 0-3 2.2-6-.5L5 13z", erdb) + k.p("M5 0H27V7q-1.5 3-3.5 1-1 4-3.5 2-1.5 3-4 1.2-2 1.3-3.5-.5L5 12z", schoko) +
            streusel([[14.5, 14, 30], [31, 14, -40], [22.5, 12, 70], [18, 8, -30], [26.5, 15, 10]], ["#fff", k.c("#ffd23f"), k.c("#2f8fe0")]) }) +
      k.l("M28.6 8.3l-3.5 5.2", 1.9, k.ink) +
      k.l("M23 3Q24 1 27.5 1.2", 1.3, k.hell ? "#3f7d2c" : "#2f5d22") + k.o(22.3, 4.2, 2.4, kirsch);
  },
  "rook-torte": k => {
    const guss = k.c("#ff6fae"), creme = k.c("#ffd98a"), schoko = k.c("#8a4b2a"), rot = k.c("#e0243a"), gruen = k.c("#4aa53c");
    const erdbeere = (x: number) => k.f(`M${x - 2.9} 3.6c0-2.8 5.8-2.8 5.8 0 0 2.2-1.9 4-2.9 4.6-1-.6-2.9-2.4-2.9-4.6z`, rot, { w: 1.2, x: -1 }) +
      k.p(`M${x - 2.3} 2.1l1.5-.4.8-1.3.8 1.3 1.5.4-1.3.8-1-.5-1 .5z`, gruen) + k.o(x - .9, 4.2, .45, "#fff", 0) + k.o(x + 1, 5.2, .45, "#fff", 0);
    return k.turm({ in: k.p("M0 29.5q3 1.8 5.6 0t5.6 0 5.6 0 5.7 0 5.6 0 5.6 0 5.6 0 5.7 0V33H0z", creme) + k.p("M0 33H45V37H0z", schoko) }) +
      k.f(FORM.zinnen, k.body, { tief: k.hell ? .13 : .3, in: k.p("M0 0H45V11.5h-6v2.7a1.9 1.9 0 0 1-3.8 0v-2.7h-4v3.8a2.1 2.1 0 0 1-4.2 0v-3.8h-3v1.8a1.9 1.9 0 0 1-3.8 0v-1.8h-4v3a2.1 2.1 0 0 1-4.2 0v-3H11v2.2a1.8 1.8 0 0 1-3.6 0v-2.2H0z", guss) +
        streusel([[11.5, 9, 20], [17.5, 10, -50], [23.5, 8.8, 60], [28.5, 10.3, 15], [34, 9, -35]], ["#fff", k.c("#ffd23f"), k.c("#4fd0e0")]) }) +
      k.gesicht(22.5, 24) +
      [12.4, 22.5, 32.6].map(x => `<g transform="translate(${x} 5.2) scale(.88) translate(${-x} -5.4)">${erdbeere(x)}</g>`).join("");
  },
  "queen-bonbon": k => {
    const pink = k.c("#ff5aa5"), mint = k.c("#5fdcb8"), lila = k.c("#9b6be8"), ge = k.c("#ffd23f");
    const lolli = (x: number, y: number, f: string) => k.o(x, y, 3.5, f, 1.3) + k.l(`M${x} ${y}q.9-.2.8.6-.5 1.2-1.8.3-1-1.6.6-2.6 2.3-.8 3 1.4.2 2.2-1.8 2.9`, .9, "#fff");
    return k.kopfK() + k.gesicht(22.5, 29.5, { g: 4.3 }) +
      k.f(FORM.krone, pink, { in: k.l("M2 14l14 16M14 8l16 20M26 6l16 20", 2.8, mint) }) +
      SPITZEN.map(([x, y], i) => lolli(x, y + .2, [mint, lila, ge, lila, mint][i])).join("") +
      k.f("M17.5 20.5L12.8 16.8q-1.5 3.7 0 7.4zM27.5 20.5L32.2 16.8q1.5 3.7 0 7.4z", ge, { w: 1.2 }) +
      k.f("M22.5 15.5c3.5 0 5.8 2.2 5.8 5s-2.3 5-5.8 5-5.8-2.2-5.8-5 2.3-5 5.8-5z", mint, { w: 1.3, in: k.l("M17 24L24 15M21 26l7-9", 2.2, "#fff") }) + k.glanz("M19 19q.8-1.6 2.5-2", 1.1);
  },
  "king-schoko": k => {
    const schoko = k.c("#9a552d"), bart = k.c(k.hell ? "#6e3718" : "#d18a4a"), glas = k.c("#fff0d2"), waffel = k.c("#f0a73a"), naht = k.c("#9c5518");
    return k.kopfK() + k.gesicht(22.5, 29.3, { g: 4.5, mund: "" }) +
      k.f("M22.5 33.6c-1.5-1.8-5-1.5-7 1.7 2.5 1.5 5.5 1.3 7-.3 1.5 1.6 4.5 1.8 7 .3-2-3.2-5.5-3.5-7-1.7z", bart, { w: 1 }) +
      k.kreuz(k.c("#ffc83d")) +
      k.f(FORM.haube, schoko, { in: k.p("M0 0H45V14q-3 1-5-.5-.5 3.5-2.7 3.5t-2.7-4q-2.6 1.5-5-.5-.5 3-2.6 3t-2.6-3q-1.9.8-3.7 0-.5 4.5-2.8 4.5t-2.8-4q-2.5 1.7-4.6 0-.5 3-2.5 3T5.5 13Q3 15 0 14z", glas) +
          streusel([[10.5, 13.5, 30], [15.5, 11.5, -40], [18, 15.8, 75], [27, 12, 20], [31.5, 15, -60], [34.5, 11.8, 45]], [k.c("#ff5fa2"), k.c("#f0a020"), k.c("#2fb4cc"), k.c("#ff5fa2")]) }) +
      k.l("M22.5 14v6", 1.4, k.ink) + k.glanz("M9 15.5q.8-3 3.8-4.3") +
      k.f("M8.8 21Q22.5 17 36.2 21l-1.5 5.2Q22.5 22.6 10.3 26.2z", waffel, { w: 1.4, in: k.l("M9 20l7 8M15 19l7 8M21 19l7 8M27 19l7 8M33 20l5 6M15 20l-6 7M22 19l-7 8M28 19l-7 8M34 20l-7 8M38 22l-4 5", .9, naht) });
  },
} satisfies Record<string, Zeichnung>;
