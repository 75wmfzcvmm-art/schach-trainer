/* Team „Weltall“ */
import { FORM, SPITZEN, type Zeichnung } from "./kit";

export const WELTALL = {
  "pawn-astronaut": k => {
    const anzug = k.c("#f3f5fa"), or = k.c("#ff8a1f"), blau = k.c("#6fd0fa");
    return k.f(FORM.bauerLeib, anzug, { in: k.p("M8 32.3H37V40H8z", or) + k.p("M15 24h15v4H15z", or) }) + k.sockel() +
      k.f("M18.6 28.2h7.8v5.6h-7.8z", k.c("#8fa0bd"), { w: 1.2 }) + k.o(20.8, 31, 1.2, k.c("#e2413a"), 0) + k.o(24.2, 31, 1.2, k.c("#4fd06a"), 0) +
      k.f("M22.5 2.8a12.2 12.2 0 1 1 0 24.4a12.2 12.2 0 1 1 0-24.4z", anzug) +
      k.f("M22.5 6a9.4 9.2 0 1 1 0 18.4a9.4 9.2 0 1 1 0-18.4z", blau, { w: 1.3 }) +
      k.koerper("M22.5 8.8a7.2 7 0 1 1 0 14a7.2 7 0 1 1 0-14z", { w: 1, x: -1, y: -.8 }) +
      k.gesicht(22.5, 15, { g: 3, r: 1.4 }) + k.glanz("M14.9 13.5q.8-4.2 4.8-6", 1.8, .95) +
      k.f("M8.8 12.5h2.6v6.5H8.8q-1.8-3.2 0-6.5z", or, { w: 1.3, x: -1 }) + k.f("M36.2 12.5h-2.6v6.5h2.6q1.8-3.2 0-6.5z", or, { w: 1.3, x: -1 });
  },
  "knight-roboter": k => {
    const me = k.c("#9fb2c9"), tu = k.c("#27e0cf"), ku = k.c("#f29a2e");
    const zahn = "M21.5 6.5l2.5-3.8 3.3 2.3-.5 1.6 3.7-1.5 2.4 3.2-1.4 1.3 4.1 0 1.3 3.8-1.9.8 3.6 1.9 0 4-2.1.1 2.3 3.1-2 3.5-4-1-4-10z";
    return k.l("M21 8V3.5", 3.4, k.ink) + k.l("M21 8V3.5", 1.3, me) + k.o(21, 3.2, 2.3, tu) + k.f(zahn, ku, { w: 1.4 }) +
      k.koerper(FORM.pferd, { in: k.p("M17 29.5Q27 33 38 28v5Q27 38 16.5 34.5z", me) + k.l("M17 29.5Q27 33 38 28M16.5 34.5Q27 38 38 33", 1.1, k.ink) }) + k.sockel() +
      k.f("M6 20.5l5.8-3.8 4.4 6.8-2.5 4.7q-5 1.5-7.6-1.7c-1-2.4-.8-4-.1-6z", me, { w: 1.3, x: -1 }) + k.o(9.3, 23.8, 1, k.ink, 0) + k.l("M9 27.6l4.8-1.7", 1.1, k.ink) +
      k.f("M13 10l5.6-2.6 5.5 4.6-1 3-9.8-1.5z", me, { w: 1.3, x: -1 }) +
      k.o(18, 15.8, 3.9, k.c("#3b4a66")) + `<circle cx="18" cy="15.8" r="2.6" fill="${tu}"/><circle cx="17.1" cy="14.8" r=".9" fill="#fff"/>` +
      k.o(26.5, 24, 3, me, 1.3) + k.o(26.5, 24, 1.1, k.c("#3b4a66"), 0) + k.o(25.5, 11, 1, me, .9) + k.o(29.8, 17, 1, me, .9) +
      "";
  },
  "bishop-alien": k => {
    const gr = k.c("#7ddb4a"), si = k.c("#c3cfe0"), pink = k.c("#ff6fb0");
    const auge = (x: number, dreh: number) => `<g transform="rotate(${dreh} ${x} 19.5)"><ellipse cx="${x}" cy="19.5" rx="2.7" ry="3.6" fill="#17233d"/><circle cx="${x - .8}" cy="18" r="1.1" fill="#fff"/><circle cx="${x + .9}" cy="21.2" r=".55" fill="#fff"/></g>`;
    const fuehler = "M15 12.5Q9 12 7.8 6.5M30 12.5Q36 12 37.2 6.5";
    return k.laeufer(k.body, { tief: k.hell ? .13 : .3, in: "" }) +
      k.l(fuehler, 3.8, k.ink) + k.l(fuehler, 1.6, gr) + k.o(7.8, 6, 2.5, pink) + k.o(37.2, 6, 2.5, pink) +
      k.f(FORM.mitra, gr) + auge(17.8, -16) + auge(27.2, 16) + k.l("M20.8 24.2q1.7 1.5 3.4 0", 1.1, "#17233d") + k.glanz("M15.5 14.5q1.7-3 4-4.8") +
      k.kerbe() + k.o(22.5, 4.8, 2.6, k.body) +
      k.f("M14.5 26q8 3.8 16 0l.8 3q-8.8 4-17.6 0z", si, { w: 1.3, x: -1 }) + k.o(22.5, 30, 1.9, k.c("#27e0cf"), 1.1);
  },
  "rook-rakete": k => {
    const rot = k.c("#e63b35"), si = k.c("#b9c6d9"), flosse = "M13.2 22.5C7.5 25.5 4.6 30 4.8 37L8.5 34 13 33.5z", flosse2 = "M31.8 22.5c5.7 3 8.6 7.5 8.4 14.5L36.5 34 32 33.5z";
    return k.turm() + k.f(flosse, rot, { w: 1.4, x: -1 }) + k.f(flosse2, rot, { w: 1.4, x: -1 }) +
      k.gesicht(22.5, 23, { g: 3.8 }) +
      k.f("M18.5 27.8h8l1 2.6h-10z", si, { w: 1.2, x: -1 }) +
      k.f("M18.3 30.4h8.4q.8 3.6-1.5 6l-1.2-.8q-1.5 2.8-3 0l-1.2.8q-2.3-2.4-1.5-6z", k.c("#ff8a1f"), { w: 1.3, x: -1 }) + k.p("M20.4 30.9h4.2q0 2.4-2.1 4-2.1-1.6-2.1-4z", "#ffe14d") +
      k.f(FORM.zinnen, k.body, { tief: k.hell ? .13 : .3, in: k.p("M0 16.3H45V22H0z", rot) }) +
      k.o(22.5, 13.9, 3.5, si) + k.o(22.5, 13.9, 2, k.c("#4cc3f5"), 0) +
      k.f("M18.2 9C18.5 5 20.5 2 22.5 1c2 1 4 4 4.3 8q-4.3 1.4-8.6 0z", rot, { w: 1.5, x: -1.2 }) + k.glanz("M20.4 7.5q.2-2.5 1.5-4", 1.2);
  },
  "queen-galaxie": k => {
    const nacht = k.c("#5a49c4"), ring = k.c("#ffd257");
    const farben = ["#ff8a4a", "#35d6c4", "#ff6fb0", "#35d6c4", "#ff8a4a"];
    const [mx, my] = [22.5, 5.8];
    return k.kopfK() + k.gesicht(22.5, 29.5, { g: 4.3 }) +
      k.f(FORM.krone, nacht, { in: k.p("M4 24C14 14 26 24 42 13v7C28 30 16 21 4 30z", k.c("#8d5fe0")) }) +
      k.stern(22.5, 21, 4.6, "#ffe27a") + k.stern(13, 21.5, 2.5, "#fff") + k.stern(32, 21.5, 2.5, "#fff") + k.o(17.5, 17.5, .7, "#fff", 0) + k.o(28, 17, .7, "#fff", 0) +
      SPITZEN.map(([x, y], i) => i === 2 ? "" : k.o(x, y, 2.7, k.c(farben[i]))).join("") +
      k.o(mx, my, 3, k.c("#ff6fb0")) +
      k.l(`M${mx - 2.6} ${my - .4}C${mx - 5.5} ${my + 1} ${mx - 3.5} ${my + 3} ${mx + .4} ${my + 1.5}S${mx + 5.5} ${my - 2.5} ${mx + 2.6} ${my - 1.3}`, 2.3, k.ink) +
      k.l(`M${mx - 2.6} ${my - .4}C${mx - 5.5} ${my + 1} ${mx - 3.5} ${my + 3} ${mx + .4} ${my + 1.5}S${mx + 5.5} ${my - 2.5} ${mx + 2.6} ${my - 1.3}`, 1.1, ring);
  },
  "king-sonne": k => {
    const go = k.c("#ffc21f"), or = k.c("#ff8a1f");
    /* kurze Strahlen rund um die Haube: [x, y, Richtung in Grad] */
    const strahl = ([x, y, w]: number[]) => `<g transform="translate(${x} ${y}) rotate(${w})">` + k.f("M-2.7 1.5L0-4.8 2.7 1.5z", or, { w: 1.2, x: -1 }) + "</g>";
    return k.kopfK() + k.gesicht(22.5, 30, { g: 4.5 }) +
      [[7.3, 14.5, -68], [11.8, 10.8, -30], [17.5, 11, -4], [27.5, 11, 4], [33.2, 10.8, 30], [37.7, 14.5, 68], [38.2, 21.5, 103], [6.8, 21.5, -103]].map(strahl).join("") +
      k.kreuz(go) + k.f(FORM.haube, go) + k.f("M8.8 21.8Q22.5 17.8 36.2 21.8l-1.5 5.6Q22.5 23.4 10.3 27.4z", or) +
      k.o(22.5, 19.2, 4.3, k.c("#fff06a"), 1.3) + k.o(22.5, 19.2, 1.9, or, 0) +
      k.glanz("M8.5 18q.3-3.8 4-5");
  },
} satisfies Record<string, Zeichnung>;
