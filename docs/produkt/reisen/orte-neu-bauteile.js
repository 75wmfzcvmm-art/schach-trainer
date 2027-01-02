/* Zusätzliche Bauteile für die Reisen vom Januar 2027 (orte-spanien.js bis orte-aljechin.js). Grundbauteile: zeichnungen.js */

/** Fensterraster: nx × ny Fenster ab (x, y) mit Abstand dx, dy. round = oben rund. */
const neuFenster = (x, y, nx, ny, dx, dy, w = 4, h = 7, { round = false, color = "win" } = {}) =>
  range(ny).flatMap(r => range(nx).map(c => round ? arch(x + c * dx, y + r * dy + h, w, h, color) : rect(x + c * dx, y + r * dy, w, h, color, 'rx=".6"'))).join("");
/** Dreieck (Dach oder Giebel) mit Schattenseite, Unterkante bei base. */
const neuGiebel = (x, base, w, h, color = "roof", shade = true) => shape(`M${n1(x)} ${n1(base)}L${n1(x + w / 2)} ${n1(base - h)}L${n1(x + w)} ${n1(base)}z`, color)
  + (shade ? shape(`M${n1(x + w / 2)} ${n1(base - h)}L${n1(x + w)} ${n1(base)}H${n1(x + w * .62)}z`, "shade") : "");
/** Mauerblock mit Schattenseite rechts. */
const neuBlock = (x, base, w, h, color, shade = .22) => rect(x, base - h, w, h, color) + rect(x + w * (1 - shade), base - h, w * shade, h, "shade");
/** Spitzhelm auf einem Turm der Breite w. */
const neuHelm = (cx, base, w, h, color = "roof") => shape(`M${n1(cx - w / 2)} ${n1(base)}L${n1(cx)} ${n1(base - h)}L${n1(cx + w / 2)} ${n1(base)}z`, color) + shape(`M${n1(cx)} ${n1(base - h)}L${n1(cx + w / 2)} ${n1(base)}H${n1(cx + w * .12)}z`, "shade");
const neuKnauf = (cx, base, h = 7) => rect(cx - .7, base - h, 1.4, h, "gold") + `<circle cx="${n1(cx)}" cy="${n1(base - h)}" r="1.7" ${f("gold")}/>`;
const neuFahne = (x, base, h = 14, color = "accent") => rect(x - .6, base - h, 1.2, h, "dark") + shape(`M${n1(x + .6)} ${n1(base - h)}h11l-3.500 3.200 3.500 3.200h-11z`, color);
/** Wasserstreifen am unteren Rand mit Wellenstrichen. */
const neuWasser = (y = 140, h = 10, dashes = 7) => rect(0, y, 200, h, "sea") + range(dashes).map(i => rect(6 + i * (186 / dashes) + (i % 2) * 5, y + 2.5 + (i % 3) * (h - 5) / 2, 15, 1.300, "foam", 'rx=".6"')).join("");
/** Laubbaum mit runder Krone. */
const neuBaum = (x, base, r = 9, h = 12) => rect(x - 1.3, base - h, 2.6, h, "trunk") + `<circle cx="${n1(x)}" cy="${n1(base - h - r * .7)}" r="${r}" ${f("green")}/><circle cx="${n1(x - r * .28)}" cy="${n1(base - h - r * .95)}" r="${n1(r * .62)}" ${f("leaf")}/>`;
/** Tanne mit drei Zweiglagen. */
const neuTanne = (x, base, h = 34) => rect(x - 1.3, base - h * .18, 2.6, h * .18, "trunk")
  + [[.16, .5, .30], [.38, .74, .24], [.6, 1, .18]].map(([a, b, w]) => shape(`M${n1(x - h * w)} ${n1(base - h * a)}L${n1(x)} ${n1(base - h * b)}L${n1(x + h * w)} ${n1(base - h * a)}z`, "green") + shape(`M${n1(x)} ${n1(base - h * b)}L${n1(x + h * w)} ${n1(base - h * a)}H${n1(x)}z`, "shade")).join("");
/** Palme mit gebogenem Stamm. */
const neuPalme = (x, base, h = 34) => shape(`M${x - 1.6} ${base}q2.500-${n1(h * .5)} 1-${h}h2.200q1.500 ${n1(h * .5)} 1 ${h}z`, "trunk")
  + [[-15, 3, -9, -8], [15, 3, 9, -8], [-12, -7, -5, -11], [12, -7, 5, -11], [-9, 10, -11, -2], [9, 10, 11, -2]].map(([a, b, c, d], i) => shape(`M${n1(x + .5)} ${base - h}q${c} ${d} ${a} ${b}q${n1(-a * .35)} ${n1(-b * .2 - 3)} ${-a} ${-b}z`, i % 2 ? "leaf" : "green")).join("");
/** Berg mit Schneehaube und Schattenseite: Spitze (x, y), Fuß von a bis b auf Höhe base. */
const neuBerg = (a, x, y, b, base, snow = .28) => {
  const l = t => [x + (a - x) * t, y + (base - y) * t], r = t => [x + (b - x) * t, y + (base - y) * t];
  const p = ([u, v]) => `${n1(u)} ${n1(v)}`, w = (b - a) * snow;
  return shape(`M${a} ${base}L${x} ${y}L${b} ${base}z`, "rock") + shape(`M${x} ${y}L${b} ${base}H${n1(x + (b - x) * .25)}L${n1(x + (b - x) * .06)} ${n1(y + (base - y) * .5)}z`, "rockD")
    + (snow ? shape(`M${x} ${y}L${p(l(snow))}l${n1(w * .2)}-4 ${n1(w * .16)} 7L${n1(x)} ${n1(y + (base - y) * snow * .72)}l${n1(w * .16)} 8 ${n1(w * .14)}-6L${p(r(snow))}z`, "white") : "");
};
/** Runde Kuppel mit Knauf. */
const neuKuppel = (cx, base, rx, h, color = "copper") => shape(`M${n1(cx - rx)} ${base}C${n1(cx - rx)} ${n1(base - h * .8)} ${n1(cx - rx * .4)} ${n1(base - h)} ${cx} ${n1(base - h)}S${n1(cx + rx)} ${n1(base - h * .8)} ${n1(cx + rx)} ${base}z`, color)
  + shape(`M${cx} ${n1(base - h)}C${n1(cx + rx * .4)} ${n1(base - h)} ${n1(cx + rx)} ${n1(base - h * .8)} ${n1(cx + rx)} ${base}H${n1(cx + rx * .4)}Q${n1(cx + rx * .5)} ${n1(base - h * .6)} ${cx} ${n1(base - h)}z`, "shade") + neuKnauf(cx, base - h + 1);

/** Schachfigur als Reisende: Mittelpunkt des Sockels bei (x, y). dark = schwarze Figur mit hellem Rand. */
function neuFigur(kind, x, y, { dark = false, s = 1, flip = false } = {}) {
  const fill = dark ? "#3a3350" : "#fffaf0", line = dark ? "#fffaf0" : "#2a2230", eye = (a, b) => `<circle cx="${a}" cy="${b}" r="1.5" fill="${line}" stroke="none"/>`;
  const body = `<path d="M-11 0q0-6 5-8l2.500-12h7l2.500 12q5 2 5 8z"/>`;
  const gold = d => `<path d="${d}" fill="#f2b544" stroke="#2a2230" stroke-width="1.700"/>`;
  const kinds = {
    bauer: body + `<rect x="-6.500" y="-22" width="13" height="4" rx="2"/><circle cx="0" cy="-30" r="9"/>` + eye(-3, -30.500) + eye(3, -30.500),
    laeufer: body + `<rect x="-6.500" y="-22" width="13" height="4" rx="2"/><path d="M0-45q-10 9-8 17q1 6 8 6t8-6q2-8-8-17z"/><circle cx="0" cy="-46" r="2.800"/><path d="M3-40l-4 8" fill="none"/>` + eye(-3, -28) + eye(3, -28),
    koenig: body + `<rect x="-7.500" y="-22" width="15" height="4" rx="2"/><circle cx="0" cy="-28.500" r="7.500"/>` + gold("M-7.500-33l-1.500-9 5 3.500 4-5.500 4 5.500 5-3.500-1.500 9z") + `<path d="M0-44v-9M-3.500-49.500h7" fill="none" stroke="#2a2230" stroke-width="4.400"/><path d="M0-43v-10M-3.500-49.500h7" fill="none" stroke="#f2b544" stroke-width="2.300"/>` + eye(-2.800, -28) + eye(2.800, -28),
    dame: body + `<rect x="-7" y="-22" width="14" height="4" rx="2"/><circle cx="0" cy="-28.500" r="7.500"/>` + gold("M-7-33l-2.500-9 4.500 4 1.500-7 3.500 5 3.500-5 1.500 7 4.500-4-2.500 9z") + eye(-2.800, -28) + eye(2.800, -28),
    springer: `<path d="M-12 0q0-7 5-10q-5-9 0-18q3-6 8-8l2-6 5 6q7 3 11 11l3 5q0 5-5 5l-9-2q-2 4 1 8q3 4 3 9z"/><path d="M-5 -13q-3-8 2-15" fill="none" stroke-width="1.600"/><circle cx="8" cy="-28" r="2" fill="${line}" stroke="none"/>`,
  };
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${kinds[kind]}</g>`;
}
const neuRad = (x, y, r, color = "#4a4152") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x}" cy="${y}" r="${n1(r * .36)}" fill="#fffaf0" stroke="none"/>`;
const neuSchatten = (rx = 33, y = 20) => `<ellipse cx="0" cy="${y}" rx="${rx}" ry="4.500" fill="#2a2230" opacity=".24"/>`;
const neuLinie = body => `<g stroke="#2a2230" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
/** Offenes Auto von der Seite, die Figur sitzt hinten. */
const neuCabrio = (figure, color, trim = "#fffaf0") => neuSchatten() + figure
  + neuLinie(`<path d="M8-4l6-11h3l-3 11z" fill="#d9eef4"/><path d="M-33 4q0-8 7-8h32q14 0 22 3q6 2 6 9v3q0 2-3 2h-61q-3 0-3-3z" fill="${color}"/><path d="M-31 5h64" fill="none" stroke="${trim}" stroke-width="2.400"/><path d="M-31-4q-3-5 1-7q5-1 6 7z" fill="${color}"/><path d="M8 -3v13" fill="none" stroke-width="1.300"/>`
    + `<circle cx="31" cy="2" r="2.600" fill="#ffe27a" stroke-width="1.500"/>` + neuRad(-19, 13, 7) + neuRad(20, 13, 7));
