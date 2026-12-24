/* Team „Stadt“ – vier Bauern */
import { FORM, type Zeichnung } from "./kit";

export const STADT = {
  "pawn-feuerwehr": k => {
    const rot = k.c("#e22f27"), blau = k.c("#2f5fb5"), gelb = k.c("#ffe04a"), go = k.c("#ffc83d");
    return k.f("M13 11C9.5 16 9 21 5.5 25.5q6 1.5 11-2.5z", k.c("#b81f1f"), { w: 1.4 }) +
      k.bauer(blau, { in: k.p("M0 29.3H45V32.6H0z", gelb) + k.p("M0 30.5H45V31.4H0z", "#d5dbe6") + k.l("M22.5 24v12", 1.1) }) +
      k.gesicht(22.5, 19.2) +
      k.f("M10.5 14.5C10.5 5 16 2 22.5 2S34.5 5 34.5 14.5L40 15q2.5 3-1.5 3.5Q22.5 10.5 6.5 18.5q-4-.5-1.5-3.5z", rot) +
      k.f("M20.3 2.3q2.2-2.5 4.4 0l-.5 5h-3.4z", go, { w: 1.2 }) +
      k.f("M18.5 5.8h8c0 4.5-1.8 6.5-4 7.5-2.2-1-4-3-4-7.5z", go, { w: 1.3 }) + k.p("M22.5 7.3l.8 1.6 1.7.3-1.2 1.2.3 1.8-1.6-.9-1.6.9.3-1.8L20 9.2l1.7-.3z", rot) +
      k.glanz("M12.5 11q.8-4 4.5-6");
  },
  "pawn-detektiv": k => {
    const mantel = k.c("#d6b06c"), kragen = k.c("#b78a48"), braun = k.c("#2f7f73"), karo = k.c("#8fd0b8"), go = k.c("#ffc83d");
    const muster = k.l("M13 0v20M18 0v20M23 0v20M28 0v20M33 0v20M0 5.5h45M0 10.5h45", 1.1, karo);
    return k.bauer(mantel, { in: k.p("M15 26L22.5 33 30 26V22H15z", kragen) + k.p("M19.8 26L22.5 30.3 25.2 26z", "#fffaf0") + k.p("M8 33.7H37V36H8z", braun) }) +
      k.gesicht(22.5, 18.5, { mund: "" }) + k.l("M18.6 22.3q1.2 1.2 2.4 0", 1, k.eye) +
      k.f("M12.5 13C12.5 1.5 32.5 1.5 32.5 13Q22.5 10.5 12.5 13z", braun, { in: muster }) +
      k.f("M14 9.5C10 9.5 6 11 4.5 14.5q5.5 0 11.5-1.5z", braun) + k.f("M31 9.5c4 0 8 1.5 9.5 5q-5.5 0-11.5-1.5z", braun) +
      k.f("M22.5 4.5C19 .5 14.5 2 17 5zM22.5 4.5c3.5-4 8-2.5 5.5.5z", braun, { w: 1.2 }) + k.o(22.5, 4.5, 1.5, go, 1) +
      k.l("M31 22.5l6.5 7.5", 5, k.ink) + k.l("M31 22.5l6.5 7.5", 2.4, k.c("#d8433b")) +
      `<circle cx="28" cy="18.8" r="4.6" fill="${k.hell ? "#d9f1ff" : "#3b5570"}"/><ellipse cx="27.2" cy="18.6" rx="1.8" ry="2.5" fill="${k.eye}"/>` + k.o(26.6, 17.5, .8, "#fff", 0) +
      `<circle cx="28" cy="18.8" r="4.6" fill="none" ${k.str(3.4)}/><circle cx="28" cy="18.8" r="4.6" fill="none" stroke="${go}" stroke-width="1.5"/>`;
  },
  "pawn-fussball": k => {
    const gruen = k.c("#27a84a"), band = k.c("#ff8a1f"), weiss = "#ffffff";
    const trikot = "M17.5 24.5h10L36 28.5 33.8 32.8 31.5 32 33 36.5H12L13.5 32 11.2 32.8 9 28.5z";
    return k.f(trikot, gruen) + k.sockel() + k.koerper(FORM.bauerKopf) +
      k.l("M19.5 25.8q3 2.5 6 0", 1.5, weiss) +
      `<g fill="none" stroke="${weiss}" stroke-width="1.7"><circle cx="21" cy="30" r="1.7"/><circle cx="21" cy="33.7" r="2.1"/></g>` +
      k.gesicht(22.5, 19) +
      k.f("M15 9.5L13.5 4.5 18 5.5 19 1.5 23 4.5 28.5 1 28 5 32.5 4.5 30 9.5z", k.c("#8a5326"), { w: 1.4 }) +
      k.f("M13.4 11.5Q22.5 6.5 31.6 11.5L32.3 15Q22.5 10.5 12.7 15z", band, { w: 1.4 }) +
      k.o(33, 36.8, 5.5, weiss, 1.5) +
      k.p("M33 34.3l2.4 1.7-.9 2.8h-3l-.9-2.8z", k.ink) + k.l("M33 34.3v-2.8M35.4 36l2.8-.9M34.5 38.8l1.7 2.5M31.5 38.8l-1.7 2.5M30.6 36l-2.8-.9", 1, k.ink);
  },
  "pawn-musik": k => {
    const lila = k.c("#8a4fd0"), pink = k.c("#ff4f9a"), hell = k.c("#ffc2da"), ge = k.c("#ffd23f");
    const note = "M38 10V2.8q.8 2 3.5 3 1.5 1 .7 3";
    return k.bauer(lila) + k.l("M19 25.5l3.5 3.5 3.5-3.5", 1.5, k.c("#d9c2ff")) +
      k.gesicht(22.5, 18.5) +
      k.l("M11.5 16C10.5 3 34.5 3 33.5 16", 5.2, k.ink) + k.l("M11.5 16C10.5 3 34.5 3 33.5 16", 2.7, pink) +
      [[11.5, 1], [33.5, -1]].map(([x, s]) => k.f(`M${x - 3.8} 15.5c0-2.5 1.7-3.5 3.8-3.5s3.8 1 3.8 3.5v7c0 2.5-1.7 3.5-3.8 3.5s-3.8-1-3.8-3.5z`, pink, { w: 1.5 }) + k.l(`M${x - s * 1.3} 16v6`, 1.6, hell)).join("") +
      k.l(note, 3.8, k.ink) + k.l(note, 1.9, ge) + `<ellipse cx="36.2" cy="10.2" rx="2.6" ry="2" transform="rotate(-20 36.2 10.2)" fill="${ge}" ${k.str(1.2)}/>`;
  },
} satisfies Record<string, Zeichnung>;
