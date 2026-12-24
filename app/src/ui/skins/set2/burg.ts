/* Team „Burg“ – Muster für alle anderen Teams */
import { FORM, SPITZEN, type Zeichnung } from "./kit";

export const BURG = {
  "pawn-knappe": k => {
    const st = k.c("#b9c6d6"), bl = k.c("#2f74d0");
    return k.bauer(bl, { in: k.p("M22.5 20H40V40H22.5z", k.c("#f4c542")) }) + k.gesicht(22.5, 18.5) +
      k.f("M12.3 17C11 1.5 34 1.5 32.7 17L30 15.5Q22.5 12.5 15 15.5z", st) + k.f("M20.9 4h3.2v13.5l-1.6 1.7-1.6-1.7z", st, { w: 1.3 }) + k.glanz("M15.5 11q1-3.5 3-4.6") +
      k.f("M22.5 4.5C22 .5 28-.8 32 2.5 29.5 3 27 4 25.5 6z", k.c("#e2413a"), { w: 1.3 });
  },
  "knight-ritterross": k => {
    const st = k.c("#b9c6d6"), rot = k.c("#d8342c");
    return k.f("M18.5 8.5C17 .5 29-1.5 35 5c-2.5-.3-3.7.2-4.5 1.3 4.7 1.3 7 5.7 7 10-1.7-1.3-3-1.5-4.3-1 2 4 2.3 9 .8 14L27 14z", rot) +
      k.koerper(FORM.pferd, { in: k.p("M10 40L24 25Q32 27 38 24V40z", rot) + k.l("M19 30.5Q28 30 38 27.5", 1.7, k.c("#f4c542")) }) + k.sockel() + k.pferdAuge() +
      k.f("M13.6 9.6L19.6 8.4 22.8 13.3 21.5 18.3 14.9 24.2Q11.8 28 9 27.2C5.6 26 6 22.5 8.3 19.9 10.4 17.2 10.3 12.6 13.6 9.6z", st, { w: 1.4 }) + k.l("M13.7 17.2l4.8-2.7", 2.4, k.ink) + k.l("M9.2 24.2l2.6-2.2", 1.3, k.ink) + k.glanz("M14 11.8l3-1.5", 1.3);
  },
  "bishop-hofnarr": k => {
    const a = k.c("#8a4fd0"), b = k.c("#f4c542"), r = k.c("#e2413a");
    return k.laeufer(a, { in: k.p("M22.5 20H40V40H22.5z", b) }) +
      k.f("M14 16C8 14.5 4.5 18 5 24.5l3.5-1.5 4.5 1z", a) + k.f("M31 16c6-1.5 9.5 2 9 8.5L36.5 23l-4.5 1z", b) + k.o(5, 25.5, 2, b) + k.o(40, 25.5, 2, a) +
      k.koerper(FORM.mitra) + k.gesicht(22.5, 21.3) +
      k.f("M22.5 5.5c5.6 3.8 8.9 7.7 10 11.5Q22.5 13.5 12.5 17c1.1-3.8 4.4-7.7 10-11.5z", a, { in: k.p("M22.5 0H40V30H22.5z", b) }) + k.kerbe() + k.o(22.5, 4.5, 2.5, r) +
      k.f("M14.5 27.3l3.7 4.4 4.3-3 4.3 3 3.7-4.4q-8 2-16 0z", r, { w: 1.3 });
  },
  "rook-burgturm": k => {
    const gr = k.c("#4c9a5a"), holz = k.c("#a8703f");
    return k.turm({ in: k.l("M14 33h4M27.5 33.5h5M28.5 20.5h3", 1.2, k.hell ? "#b9b3a6" : "#525a70") }) + k.gesicht(22.5, 23) + k.f("M18.8 36.3v-3.8a3.7 3.7 0 0 1 7.4 0v3.8z", holz, { w: 1.3 }) + k.o(24.3, 34, .6, k.c("#f4c542"), 0) +
      k.f(FORM.zinnen, k.body, { tief: k.hell ? .13 : .3 }) + k.l("M13 13.5h3.5M27.5 14h4", 1.2, k.hell ? "#b9b3a6" : "#525a70") +
      k.f("M9 13c3.5-2.5 6 .5 5 3.2 3.5.3 3.5 4 .8 4.8 2.2 1.5 1.5 5-1 5 1.2 3-.3 5.5-2.3 5.5l.9-14z", gr, { w: 1.3 }) +
      k.l("M22.5 9.5V1", 1.5, k.ink) + k.f("M22.5 1c3-1.5 5 1.5 8.5 0v5c-3.5 1.5-5.5-1.5-8.5 0z", k.c("#e2413a"), { w: 1.2 });
  },
  "queen-rose": k => {
    const go = k.c("#f7c63c"), ro = k.c("#e2416a");
    return k.kopfK() + k.gesicht(22.5, 29.5, { g: 4.3 }) + k.f(FORM.krone, go) + k.glanz("M10.3 18.5l2 5") +
      SPITZEN.map(([x, y]) => k.o(x, y, 2.5, ro)).join("") +
      k.f("M22.5 17.3c3.5-1 5 2 3.3 4.2.6 2.6-2 4-3.3 2.6-1.3 1.4-3.9 0-3.3-2.6-1.7-2.2-.2-5.2 3.3-4.2z", ro, { w: 1.2 }) + k.l("M21 21.2q1.5-1.8 2.8 0-1 1.7-2.2.5", 1, k.c("#ffc2d2"));
  },
  "king-krone": k => {
    const go = k.c("#ffc83d"), rot = k.c("#d8342c"), bart = k.hell ? "#e9edf3" : "#c2cde2";
    return k.kopfK() + k.f("M22.5 32.3C20 30.8 16 31.5 14 33.5c1 4.7 4.5 7.6 8.5 8.7 4-1.1 7.5-4 8.5-8.7-2-2-6-2.7-8.5-1.2z", bart, { w: 1.4 }) + k.l("M19.5 35q1.8.4 3-1 1.2 1.4 3 1", 1, k.ink) + k.gesicht(22.5, 29.3, { g: 4.5, mund: "", backen: false }) +
      k.kreuz(go) + k.f(FORM.haube, rot) + k.f("M22.5 13.5c-3.3 1.8-3.3 6 0 9.5 3.3-3.5 3.3-7.7 0-9.5z", go, { w: 1.3 }) + k.f("M8.8 21.8Q22.5 17.8 36.2 21.8l-1.5 4.2Q22.5 22.4 10.3 26z", go) +
      k.o(22.5, 21.8, 1.6, k.c("#3aa0e8"), 1.1) + k.o(15, 22.7, 1.1, k.c("#fff"), 1) + k.o(30, 22.7, 1.1, k.c("#fff"), 1) + k.glanz("M8.5 17q.5-3 3.5-3.8");
  },
} satisfies Record<string, Zeichnung>;
