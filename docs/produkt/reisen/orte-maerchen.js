/* Märchen-Orte und Drachenläufer für die Reise-Karten. Bauteile: zeichnungen.js */

const maerchenBaum = (x, base, s = 1) => `
  <path d="M${x - 8*s} ${base}Q${x - 13*s} ${base - 24*s} ${x - 5*s} ${base - 48*s}Q${x - 11*s} ${base - 62*s} ${x - 2*s} ${base - 72*s}Q${x + 5*s} ${base - 61*s} ${x + 1*s} ${base - 49*s}Q${x + 13*s} ${base - 31*s} ${x + 7*s} ${base}z" ${f("trunk")}/>
  <path d="M${x - 18*s} ${base - 55*s}Q${x - 27*s} ${base - 77*s} ${x - 12*s} ${base - 84*s}Q${x - 5*s} ${base - 101*s} ${x + 7*s} ${base - 88*s}Q${x + 27*s} ${base - 89*s} ${x + 21*s} ${base - 70*s}Q${x + 27*s} ${base - 53*s} ${x + 10*s} ${base - 49*s}Q${x - 2*s} ${base - 42*s} ${x - 18*s} ${base - 55*s}z" ${f("green")}/>
  <path d="M${x - 14*s} ${base - 77*s}q${-13*s} ${-9*s} ${-7*s} ${-18*s}q${9*s} ${-8*s} ${17*s} 0q${16*s} ${-9*s} ${23*s} 4q${8*s} ${13*s} ${-7*s} 20q${-13*s} ${8*s} ${-26*s} -6z" ${f("leaf")}/>
  <ellipse cx="${x}" cy="${base - 60*s}" rx="${7*s}" ry="${5*s}" ${f("w3")}/><circle cx="${x - 2*s}" cy="${base - 61*s}" r="${1*s}" ${f("dark")}/><circle cx="${x + 2*s}" cy="${base - 61*s}" r="${1*s}" ${f("dark")}/>
  <path d="M${x - 2*s} ${base - 57*s}q${2*s} ${3*s} ${4*s} 0" fill="none" stroke="var(--dark)" stroke-width="${1*s}" stroke-linecap="round"/>`;

const maerchenPilz = (x, base, s = 1, cap = "w2") => `
  <path d="M${x - 4*s} ${base}q${-1*s} ${-8*s} ${-4*s} ${-12*s}q${-1*s} ${-8*s} ${8*s} ${-8*s}q${9*s} 0 ${8*s} 8q${-3*s} 4 ${-4*s} 12z" ${f("w3")}/>
  <path d="M${x - 13*s} ${base - 19*s}Q${x - 11*s} ${base - 31*s} ${x} ${base - 31*s}Q${x + 12*s} ${base - 31*s} ${x + 13*s} ${base - 19*s}Q${x + 2*s} ${base - 15*s} ${x - 13*s} ${base - 19*s}z" ${f(cap)}/>
  <circle cx="${x - 6*s}" cy="${base - 23*s}" r="${2*s}" ${f("white")}/><circle cx="${x + 3*s}" cy="${base - 26*s}" r="${1.7*s}" ${f("white")}/>
  <path d="M${x - 2*s} ${base}v${-6*s}q${2*s} -3 ${4*s} 0v${6*s}" ${f("open")}/>`;

/* Pilzhaus: Stiel mit Tür und Fenstern, Hut als volle Halbkuppel mit Lamellen-Unterseite. (cx, cy) = Mitte der Hutunterkante. */
function pilzHaus(cx, cy, rx, h, cap, stemW, windows, spots) {
  const ry = 6, base = 148, sx = cx - stemW / 2, ex = cx + stemW / 2, fl = stemW * 0.22;
  const stem = shape(`M${n1(sx)} ${cy}Q${n1(sx - 1)} ${n1(cy + (base - cy) * 0.6)} ${n1(sx - fl)} ${base}H${n1(ex + fl)}Q${n1(ex + 1)} ${n1(cy + (base - cy) * 0.6)} ${n1(ex)} ${cy}z`, "w3")
    + shape(`M${n1(cx + stemW * 0.2)} ${cy}Q${n1(ex + 1)} ${n1(cy + (base - cy) * 0.6)} ${n1(ex + fl)} ${base}H${n1(cx + stemW * 0.3)}Q${n1(cx + stemW * 0.34)} ${n1(cy + (base - cy) * 0.6)} ${n1(cx + stemW * 0.2)} ${cy}z`, "shade");
  const dw = stemW * 0.5, door = arch(cx - dw / 2, base, dw, 24, "trunk") + arch(cx - dw / 2 + 2, base, dw - 4, 22, "roof")
    + `<circle cx="${n1(cx + dw / 4)}" cy="${base - 10}" r="1.200" ${f("gold")}/>` + rect(cx - dw / 2 - 1, base - 1.500, dw + 2, 1.500, "stoneD");
  const win = windows.map(y => `<circle cx="${cx}" cy="${y}" r="6" ${f("trunk")}/><circle cx="${cx}" cy="${y}" r="4.500" ${f("win")}/>`
    + `<path d="M${cx - 4.500} ${y}h9M${cx} ${y - 4.500}v9" stroke="var(--trunk)" stroke-width="1.100"/>` + rect(cx - 8, y + 6, 16, 2.200, "trunk", 'rx="1"')).join("");
  const belt = rect(sx - 1, cy + 8, stemW + 2, 2.600, "trunk");
  const lam = [-0.8, -0.55, -0.3, -0.05, 0.2, 0.45, 0.7].map(t => `<path d="M${n1(cx + t * rx * 0.25)} ${cy + 1}L${n1(cx + t * rx * 0.96)} ${n1(cy + ry * Math.sqrt(1 - 0.9 * t * t))}" stroke="var(--stoneD)" stroke-width=".9"/>`).join("");
  const under = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${f("w3")}/><ellipse cx="${cx}" cy="${cy + 1}" rx="${rx * 0.98}" ry="${ry * 0.8}" ${f("shade")}/>` + lam;
  const dome = shape(`M${cx - rx} ${cy + 1}A${rx} ${h} 0 0 1 ${cx + rx} ${cy + 1}Q${cx} ${cy + 7} ${cx - rx} ${cy + 1}z`, cap)
    + shape(`M${n1(cx + rx * 0.55)} ${n1(cy - h * 0.8)}A${rx} ${h} 0 0 1 ${cx + rx} ${cy + 1}Q${cx + rx * 0.5} ${cy + 5} ${n1(cx + rx * 0.2)} ${cy + 4}Q${n1(cx + rx * 0.8)} ${n1(cy - h * 0.3)} ${n1(cx + rx * 0.55)} ${n1(cy - h * 0.8)}z`, "shade", 'opacity=".35"');
  const sp = spots.map(([dx, dy, r]) => `<ellipse cx="${n1(cx + dx * rx)}" cy="${n1(cy + dy * h)}" rx="${r}" ry="${n1(r * 0.8)}" ${f("white")}/>`).join("");
  return stem + belt + door + win + under + dome + sp;
}
const pilzFarn = (x, base, s = 1, dir = 1) => `<path d="M${x} ${base}Q${x + 2 * s * dir} ${base - 12 * s} ${x + 9 * s * dir} ${base - 18 * s}Q${x + 3 * s * dir} ${base - 8 * s} ${x + 2 * s * dir} ${base}zM${x} ${base}Q${x - 3 * s * dir} ${base - 10 * s} ${x - 9 * s * dir} ${base - 14 * s}Q${x - 3 * s * dir} ${base - 5 * s} ${x - 1 * s * dir} ${base}zM${x} ${base}Q${x + 5 * s * dir} ${base - 5 * s} ${x + 13 * s * dir} ${base - 6 * s}Q${x + 6 * s * dir} ${base - 1 * s} ${x} ${base}z" ${f("green")}/>`;
const pilzKamin = (x, y, w, h) => rect(x, y, w, h, "brick") + rect(x - 1.500, y - 2.500, w + 3, 3.500, "roof", 'rx="1"') + rect(x + w * 0.7, y, w * 0.3, h, "shade");
const pilzLaterne = (x, base, h) => rect(x - 1, base - h, 2, h, "dark") + rect(x - 4, base - h - 8, 8, 8, "lamp", 'rx="1.500"') + rect(x - 5, base - h - 10, 10, 2.500, "dark", 'rx="1"') + `<circle cx="${x}" cy="${base - h - 4}" r="1.800" ${f("gold")}/>`;
const pilzZaun = (x0, n, y) => rect(x0 - 2, y + 4, n * 6 + 2, 2.200, "trunk") + rect(x0 - 2, y + 11, n * 6 + 2, 2.200, "trunk")
  + range(n).map(i => shape(`M${x0 + i * 6} ${y + 15}V${y + 3}L${x0 + 2 + i * 6} ${y}L${x0 + 4 + i * 6} ${y + 3}V${y + 15}z`, "w3")).join("");

Object.assign(ART, {
  pilzdorf: () => `
    ${shape("M0 134Q40 124 80 132T200 128V148H0z", "hill")}
    ${pilzFarn(8, 148, 1.2)}${pilzFarn(192, 148, 1.2, -1)}${pilzFarn(74, 148, 0.9, -1)}${pilzFarn(128, 148, 0.9)}
    ${pilzKamin(17, 26, 7, 20)}${pilzKamin(176, 22, 7, 20)}
    <g ${f("white")} opacity=".9"><circle cx="19" cy="19" r="3"/><circle cx="15" cy="12" r="4"/><circle cx="20" cy="5" r="3.200"/><circle cx="181" cy="14" r="3"/><circle cx="186" cy="8" r="3.800"/><circle cx="181" cy="3" r="2.600"/></g>
    ${pilzHaus(34, 70, 28, 32, "w2", 26, [104], [[-0.4, -0.55, 3.400], [0.25, -0.7, 2.800], [0.6, -0.25, 3], [-0.75, -0.15, 2.200], [0, -0.2, 2]])}
    ${pilzHaus(166, 66, 28, 34, "w4", 26, [100], [[-0.5, -0.5, 3.400], [0.15, -0.75, 3], [0.55, -0.3, 3.200], [-0.2, -0.2, 2.200], [0.8, -0.12, 2]])}
    ${pilzHaus(100, 50, 34, 44, "accent", 34, [78, 112], [[-0.55, -0.5, 4.500], [0.1, -0.8, 4], [0.55, -0.45, 4.200], [-0.2, -0.3, 2.800], [0.85, -0.12, 2.400], [-0.85, -0.12, 2.600]])}
    ${pilzZaun(48, 4, 128)}${pilzZaun(124, 4, 128)}
    ${pilzLaterne(70, 146, 26)}${pilzLaterne(131, 146, 26)}
    ${[[22, 146], [52, 146], [86, 146], [114, 146], [146, 146], [180, 146]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y + 1}" rx="${i % 2 ? 9 : 11}" ry="3" ${f(i % 2 ? "stoneD" : "stone")}/>`).join("")}
    ${[[58, "accent"], [143, "w1"], [14, "w4"]].map(([x, c]) => rect(x - 2, 139, 4, 8, "w3") + shape(`M${x - 6} 140a6 6 0 0 1 12 0z`, c) + `<circle cx="${x - 2}" cy="136" r="1" ${f("white")}/>`).join("")}
    ${[[10, 144], [40, 146], [158, 145], [190, 145]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.500" ${f("w3")}/>`).join("")}`,
});
Object.assign(ART, {
  drachenberg: () => {
    const top = x => 80 - 23 * Math.sqrt(Math.max(0, 1 - ((x - 110) / 44) ** 2));
    const spikes = [80, 88, 96, 104, 112, 120, 128, 136, 144].map(x => { const y = top(x) + 2; return shape(`M${n1(x - 4)} ${n1(y)}L${n1(x)} ${n1(y - 10)}L${n1(x + 4)} ${n1(y)}z`, "gold"); }).join("");
    const stripes = [86, 96, 106, 116, 126, 136].map(x => { const h = 12 * Math.sqrt(1 - ((x - 110) / 34) ** 2) - 2; return `<path d="M${x} ${n1(90 - h)}Q${x + 3} 90 ${x} ${n1(90 + h)}" fill="none" stroke="var(--gold)" stroke-width="3" stroke-linecap="round"/>`; }).join("");
    const coin = ([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.6" ${f(c)}/>`;
    return `
    ${shape("M-14 112L14 52 84 112z", "hill")}${shape("M14 52L84 112H40z", "rockD")}${shape("M14 52L7 66 11 64 15 71 19 64 23 67z", "white")}
    ${shape("M88 112L160 4 208 112z", "rock")}${shape("M160 4L208 112H146z", "rockD")}${shape("M160 4L148 24 153 22 157 31 162 23 167 30 171 22z", "white")}${shape("M160 4L171 22 167 30 162 23 164 14z", "shade")}
    ${shape("M2 148L6 124Q14 104 40 100H168Q192 102 198 124L200 148z", "rock")}
    ${shape("M2 148L6 124 20 112 34 124 28 148zM60 148L72 122 90 116 96 148zM148 148L156 122 176 112 192 120 200 148z", "rockD")}
    ${rect(30, 98, 140, 4, "stone", 'rx="2"')}
    <path d="M12 130l10 4M44 120l10 6M160 128l10-6M180 134l8 4" fill="none" stroke="var(--stone)" stroke-width="1.6" stroke-linecap="round"/>
    ${shape("M96 148V134Q96 114 118 114T140 134V148z", "dark")}${shape("M100 148V135Q100 119 118 119T136 135V148z", "open")}
    ${shape("M100 148q8-9 18-6t18 6z", "dark")}
    ${rect(110, 134, 20, 12, "trunk")}${shape("M109 135Q109 126 120 126T131 135z", "copper")}${rect(109, 134, 22, 2.4, "gold")}${rect(118, 135, 4, 5, "gold")}${rect(110, 144, 20, 2.4, "gold")}
    ${shape("M100 148Q104 138 113 142L111 148zM129 148L132 141Q138 139 136 148z", "gold")}
    ${[[104, 145, "gold"], [133, 145, "copper"], [103, 140, "gold"], [135, 141, "gold"]].map(coin).join("")}
    ${[[93, 147], [87, 147], [142, 147]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.600" ${f("gold")}/>`).join("")}
    <path d="M148 88Q186 84 189 108Q192 126 180 138" fill="none" stroke="var(--green)" stroke-width="11" stroke-linecap="round"/>
    <path d="M180 138Q176 143 172 146" fill="none" stroke="var(--green)" stroke-width="7" stroke-linecap="round"/>
    ${shape("M163 148L172 138 180 149z", "gold")}
    ${[[160, 86, 7], [172, 88, 7], [182, 96, 6]].map(([x, y, h]) => shape(`M${x - 3} ${y}L${x + 1} ${y - h}L${x + 4} ${y + 2}z`, "gold")).join("")}
    ${shape("M84 62L64 8Q72 22 82 34Q90 14 100 2Q108 18 114 32Q126 20 152 8Q146 30 136 40Q140 52 134 62z", "w5")}
    <path d="M104 62L66 12M104 62L100 5M104 62L150 12M92 36l10 22M122 34l-14 24" fill="none" stroke="var(--green)" stroke-width="3" stroke-linecap="round"/>
    <path d="M70 76Q54 74 47 56Q42 46 40 36" fill="none" stroke="var(--green)" stroke-width="15" stroke-linecap="round"/>
    <ellipse cx="110" cy="80" rx="44" ry="23" ${f("green")}/>
    <ellipse cx="108" cy="90" rx="34" ry="12" ${f("w1")}/>${stripes}
    ${spikes}
    <ellipse cx="82" cy="101" rx="10" ry="6" ${f("green")}/><ellipse cx="136" cy="101" rx="10" ry="6" ${f("green")}/>
    ${[76, 82, 88, 130, 136, 142].map(x => `<circle cx="${x}" cy="105" r="2" ${f("w3")}/>`).join("")}
    <circle cx="40" cy="31" r="13.500" ${f("green")}/>
    <ellipse cx="25" cy="37" rx="14" ry="8" ${f("leaf")}/>
    ${shape("M33 20L30 4 41 17zM44 19L50 5 51 23z", "w1")}
    <circle cx="14" cy="35" r="1.600" ${f("dark")}/><circle cx="19" cy="34" r="1.200" ${f("dark")}/>
    <path d="M13 42Q24 47 38 41" fill="none" stroke="var(--dark)" stroke-width="1.800" stroke-linecap="round"/>
    <circle cx="42" cy="27" r="5" ${f("white")}/><circle cx="40.500" cy="27.500" r="2.600" ${f("dark")}/><circle cx="39.800" cy="26.600" r=".9" ${f("white")}/>
    <g ${f("white")}><circle cx="8" cy="27" r="3.200"/><circle cx="5" cy="19" r="4.200"/><circle cx="10" cy="11" r="3.400"/></g>`;
  },
});
/* Schlankes Turmchen mit sehr spitzem Dach: (cx, top) = Mitte der Mauerkrone, w = Breite, h = Dachhöhe. */
function wolkenTurm(cx, top, w, h, cc, roofC) {
  const x = cx - w / 2, base = 124, rows = Math.max(1, Math.floor((base - top - 16) / 16));
  return rect(x, top, w, base - top, cc) + rect(x + w * 0.7, top, w * 0.3, base - top, "shade")
    + rect(x - 1.500, top - 1, w + 3, 3, "stoneD", 'rx="1"')
    + range(rows).map(r => arch(cx - 2.200, top + 13 + r * 16, 4.400, 8, "win")).join("")
    + rect(x - 1, base - 8, w + 2, 8, "stone")
    + shape(`M${x - 3} ${top}L${cx} ${top - h}L${x + w + 3} ${top}z`, roofC) + shape(`M${cx} ${top - h}L${x + w + 3} ${top}H${cx}z`, "shade", 'opacity=".4"')
    + `<circle cx="${cx}" cy="${top - h - 1}" r="1.800" ${f("gold")}/>`;
}
const wolkenStern = (x, y, r, c) => `<path d="M${x} ${y - r}L${n1(x + r * 0.3)} ${n1(y - r * 0.3)}L${x + r} ${y}L${n1(x + r * 0.3)} ${n1(y + r * 0.3)}L${x} ${y + r}L${n1(x - r * 0.3)} ${n1(y + r * 0.3)}L${x - r} ${y}L${n1(x - r * 0.3)} ${n1(y - r * 0.3)}z" ${f(c)}/>`;

Object.assign(ART, {
  wolkenschloss: () => `
    ${[[90, "accent", 12], [80, "gold", 9], [72, "green", 8], [64, "w5", 8]].map(([r, c, w]) => `<path d="M${100 - r} 124A${r} ${r} 0 0 1 ${100 + r} 124" fill="none" stroke="var(--${c})" stroke-width="${w}"/>`).join("")}
    ${[[14, 36, 5, "gold"], [30, 12, 4, "white"], [62, 16, 3, "gold"], [140, 14, 3.500, "white"], [172, 10, 5, "gold"], [188, 38, 4, "white"], [8, 66, 3, "white"], [196, 70, 3, "gold"]].map(([x, y, r, c]) => wolkenStern(x, y, r, c)).join("")}
    ${shape("M2 118Q10 108 20 114Q26 104 38 108Q48 100 58 108Q66 104 74 112H126Q134 104 142 108Q152 100 162 108Q174 104 180 114Q190 108 198 118V140H2z", "white")}
    ${rect(8, 96, 184, 28, "w3")}${rect(8, 116, 184, 8, "stone")}${rect(8, 94, 184, 3, "stone")}${range(23).map(i => rect(10 + i * 8, 89, 4.500, 6, "white")).join("")}${range(23).map(i => rect(10 + i * 8, 89, 1.500, 6, "shade")).join("")}
    ${range(7).map(i => arch(24 + i * 24 + (i > 3 ? 8 : 0), 112, 4.400, 9, "win")).join("")}
    ${wolkenTurm(14, 74, 16, 26, "w3", "roof")}${wolkenTurm(38, 54, 16, 28, "w4", "dark")}${wolkenTurm(62, 66, 16, 26, "w3", "w4")}
    ${wolkenTurm(138, 62, 16, 26, "w3", "w4")}${wolkenTurm(162, 50, 16, 28, "w4", "roof")}${wolkenTurm(186, 76, 16, 26, "w3", "dark")}
    ${rect(74, 62, 52, 62, "white")}${rect(72, 116, 56, 8, "stone")}${rect(110, 62, 16, 62, "shade")}${rect(72, 60, 56, 3.500, "stoneD", 'rx="1"')}${range(7).map(i => rect(73 + i * 8.800, 55, 5, 6, "white")).join("")}${range(7).map(i => rect(73 + i * 8.800, 55, 1.500, 6, "shade")).join("")}
    ${rect(90, 30, 20, 30, "w3")}${rect(102, 30, 8, 30, "shade")}${rect(88, 28, 24, 3.500, "stoneD", 'rx="1"')}
    ${shape("M86 29L100 4 114 29z", "w4")}${shape("M100 4L114 29H100z", "shade", 'opacity=".4"')}<circle cx="100" cy="3.500" r="2.400" ${f("gold")}/>
    ${[44, 54].map(y => arch(97.800, y + 7, 4.400, 9, "win")).join("")}
    ${arch(80, 90, 6, 13, "win")}${arch(114, 90, 6, 13, "win")}<circle cx="100" cy="76" r="5" ${f("gold")}/><circle cx="100" cy="76" r="3.400" ${f("win")}/>
    ${arch(90, 124, 20, 30, "stoneD")}${arch(92.500, 124, 15, 27, "dark")}${[96, 100, 104].map(x => rect(x, 98, 1, 26, "stoneD")).join("")}${rect(92, 106, 16, 1.200, "stoneD")}${rect(92, 114, 16, 1.200, "stoneD")}
    ${[[12, 138, 11], [26, 132, 15], [46, 133, 16], [68, 135, 15], [90, 137, 14], [110, 137, 15], [132, 135, 16], [154, 133, 16], [174, 132, 15], [188, 138, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y + 3}" r="${r}" ${f("shade")}/>`).join("")}
    ${[[12, 138, 11], [26, 132, 15], [46, 133, 16], [68, 135, 15], [90, 137, 14], [110, 137, 15], [132, 135, 16], [154, 133, 16], [174, 132, 15], [188, 138, 11], [38, 140, 9], [80, 142, 7], [120, 141, 8], [166, 140, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${f("white")}/>`).join("")}`,
});
/* Zauberwald: drei Riesenbäume mit Wurzeln, Hängebrücken, Leuchtkugeln, Leuchtpilze, Bach. */
function waldStamm(x, wb, wt, top) {
  const l = x - wb / 2, r = x + wb / 2;
  return `<path d="M${n1(l - 16)} 148Q${n1(l - 2)} 142 ${n1(l + 2)} 126Q${n1(x - wt / 2 - 4)} 108 ${n1(x - wt / 2)} 92Q${n1(x - wt / 2 + 3)} 74 ${n1(x - wt / 2 + 1)} ${top}H${n1(x + wt / 2 - 1)}Q${n1(x + wt / 2 - 3)} 74 ${n1(x + wt / 2)} 92Q${n1(x + wt / 2 + 4)} 108 ${n1(r - 2)} 126Q${n1(r + 2)} 142 ${n1(r + 16)} 148Q${n1(r + 4)} 146 ${n1(x + wb * 0.22)} 142L${n1(x)} 148L${n1(x - wb * 0.22)} 142Q${n1(l - 4)} 146 ${n1(l - 16)} 148z" ${f("trunk")}/>`
    + `<path d="M${n1(x + wt * 0.12)} ${top}H${n1(x + wt / 2 - 1)}Q${n1(x + wt / 2 - 3)} 74 ${n1(x + wt / 2)} 92Q${n1(x + wt / 2 + 4)} 108 ${n1(r - 2)} 126Q${n1(r + 2)} 142 ${n1(r + 16)} 148Q${n1(r + 4)} 146 ${n1(x + wb * 0.22)} 142Q${n1(x + wb * 0.2)} 110 ${n1(x + wt * 0.12)} ${top}z" ${f("dark")} opacity=".22"/>`
    + `<path d="M${n1(x - wt * 0.25)} ${top + 6}q-3 14 0 26M${n1(x + wt * 0.05)} ${top + 24}q3 16 0 28M${n1(x - wt * 0.3)} 112q-2 10 1 18" fill="none" stroke="var(--dark)" stroke-width="1.200" stroke-linecap="round" opacity=".3"/>`;
}
const waldKrone = list => [["green", 0, 0, 1], ["leaf", -2.500, -3, 0.74], ["w5", -6, -7, 0.36]].map(([c, dx, dy, k]) => list.map(([x, y, r]) => `<circle cx="${n1(x + dx * r / 20)}" cy="${n1(y + dy * r / 20)}" r="${n1(r * k)}" ${f(c)}/>`).join("")).join("");
function waldBruecke(x0, y0, x1, y1, sag) {
  const pt = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t)];
  const line = (dy, w) => `<path d="M${x0} ${n1(y0 + dy)}Q${n1((x0 + x1) / 2)} ${n1((y0 + y1) / 2 + 2 * sag + dy)} ${x1} ${n1(y1 + dy)}" fill="none" stroke="var(--dark)" stroke-width="${w}" stroke-linecap="round"/>`;
  const n = 9, planks = range(n).map(i => { const [x, y] = pt((i + 0.5) / n); return rect(x - 2.400, y - 1.200, 4.800, 2.800, "w3", 'rx=".6"'); }).join("");
  const posts = range(n + 1).filter(i => i % 3 === 0).map(i => { const [x, y] = pt(i / n); return `<path d="M${n1(x)} ${n1(y)}V${n1(y - 11)}" stroke="var(--dark)" stroke-width="1.100"/>`; }).join("");
  const hang = range(n + 1).map(i => { const [x, y] = pt(i / n); return `<path d="M${n1(x)} ${n1(y)}V${n1(y - 11)}" stroke="var(--dark)" stroke-width=".7"/>`; }).join("");
  return hang + line(-11, 1.200) + line(0.600, 1.400) + planks + posts + rect(x0 - 1.500, y0 - 14, 3, 18, "rockD", 'rx="1"') + rect(x1 - 1.500, y1 - 14, 3, 18, "rockD", 'rx="1"');
}
function waldPilz(x, base, r, cap) {
  const h = r * 0.8;
  return `<circle cx="${x}" cy="${n1(base - h * 2.1)}" r="${n1(r * 1.25)}" ${f("gold")} opacity=".2"/>`
    + shape(`M${x - r * 0.3} ${base}Q${x - r * 0.2} ${base - h} ${x - r * 0.35} ${n1(base - h * 1.8)}H${n1(x + r * 0.35)}Q${n1(x + r * 0.2)} ${base - h} ${n1(x + r * 0.3)} ${base}z`, "w3")
    + shape(`M${x - r} ${n1(base - h * 1.7)}Q${x - r} ${n1(base - h * 3.2)} ${x} ${n1(base - h * 3.2)}Q${x + r} ${n1(base - h * 3.2)} ${x + r} ${n1(base - h * 1.7)}Q${x} ${n1(base - h * 1.2)} ${x - r} ${n1(base - h * 1.7)}z`, cap)
    + [[-0.45, -2.600, 0.2], [0.1, -2.900, 0.22], [0.5, -2.300, 0.17]].map(([dx, dy, k]) => `<circle cx="${n1(x + dx * r)}" cy="${n1(base + dy * h)}" r="${n1(r * k)}" ${f("win")}/>`).join("");
}

Object.assign(ART, {
  zauberwald: () => `
    ${shape("M0 132Q50 122 100 130T200 126V148H0z", "hill")}
    ${waldStamm(32, 44, 26, 52)}${waldStamm(168, 44, 26, 52)}
    ${waldStamm(100, 56, 36, 40)}
    ${waldKrone([[10, 42, 22], [34, 30, 24], [60, 38, 22], [24, 58, 22], [52, 60, 20], [70, 52, 14], [84, 34, 20], [100, 26, 22], [120, 32, 22], [100, 50, 22], [72, 66, 12], [128, 62, 14], [148, 36, 20], [172, 30, 24], [192, 42, 18], [158, 58, 20], [184, 60, 18], [140, 54, 14]])}
    ${waldBruecke(47, 92, 84, 96, 7)}${waldBruecke(116, 98, 153, 90, 7)}
    ${shape("M88 148V132a12 12 0 0 1 24 0v16z", "dark")}${shape("M91 148V133a9 9 0 0 1 18 0v15z", "w1")}${rect(99.200, 130, 1.600, 18, "trunk")}<circle cx="106" cy="140" r="1.200" ${f("gold")}/>
    ${[90, 110].map(x => `<circle cx="${x}" cy="94" r="7.500" ${f("dark")}/><circle cx="${x}" cy="94" r="6" ${f("win")}/><path d="M${x - 6} 94h12M${x} 88v12" stroke="var(--trunk)" stroke-width="1.300"/>`).join("")}
    ${shape("M30 114a10 8 0 0 1 20 0z", "trunk")}
    <ellipse cx="32" cy="94" rx="13" ry="14" ${f("w3")} opacity=".25"/>
    <ellipse cx="27" cy="90" rx="3.600" ry="4.200" ${f("white")}/><ellipse cx="38" cy="90" rx="3.600" ry="4.200" ${f("white")}/><circle cx="28" cy="91" r="2" ${f("dark")}/><circle cx="39" cy="91" r="2" ${f("dark")}/>
    <path d="M22 83Q27 80 31 83M35 83Q39 80 43 83" fill="none" stroke="var(--dark)" stroke-width="1.500" stroke-linecap="round"/>
    <path d="M30 94q2 3 4 0" fill="none" stroke="var(--dark)" stroke-width="1.200" stroke-linecap="round"/><path d="M24 99Q32 108 41 99" fill="none" stroke="var(--dark)" stroke-width="1.800" stroke-linecap="round"/>
    <circle cx="22" cy="97" r="2.400" ${f("accent")} opacity=".45"/><circle cx="43" cy="97" r="2.400" ${f("accent")} opacity=".45"/>
    ${pilzFarn(72, 146, 1, -1)}${pilzFarn(130, 146, 1)}${pilzFarn(4, 146, 1.100)}${pilzFarn(196, 146, 1.100, -1)}
    ${waldPilz(16, 146, 11, "w4")}${waldPilz(58, 146, 8, "accent")}${waldPilz(80, 146, 6, "w2")}${waldPilz(122, 146, 7, "w1")}${waldPilz(142, 146, 11, "accent")}${waldPilz(184, 146, 12, "w4")}
    ${[[12, 36], [36, 22], [60, 34], [24, 56], [52, 56], [84, 30], [104, 14], [124, 28], [100, 54], [150, 34], [172, 22], [190, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" ${f("gold")} opacity=".35"/><circle cx="${x}" cy="${y}" r="4" ${f("win")}/><circle cx="${x - 1}" cy="${y - 1}" r="1.400" ${f("white")}/>`).join("")}
    <path d="M0 148Q22 142 44 148T88 148T132 148T176 148T200 147V150H0z" ${f("sea")}/>
    <path d="M6 148q10-3 20 0M60 149q10-3 20 0M118 149q10-3 20 0M162 148q10-3 20 0" fill="none" stroke="var(--foam)" stroke-width="1.500" stroke-linecap="round"/>`,
});
Object.assign(TRAVELLERS, {
  laeuferDrache: `<ellipse cx="0" cy="22" rx="30" ry="4.500" fill="var(--foam)" opacity=".7"/>
    <g stroke="#2a2230" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-16 3Q-27 8-29-3" fill="none" stroke-width="9"/>
      <path d="M-16 3Q-27 8-29-3" fill="none" stroke="#4fae6a" stroke-width="5"/>
      <path d="M-33-2L-28-15-24-3z" fill="#f2d48a"/>
      <rect x="-20" y="6" width="7" height="12" rx="3.500" fill="#3f9a59"/><rect x="-12" y="7" width="7" height="12" rx="3.500" fill="#4fae6a"/>
      <rect x="5" y="7" width="7" height="12" rx="3.500" fill="#3f9a59"/><rect x="13" y="6" width="7" height="12" rx="3.500" fill="#4fae6a"/>
      <path d="M2-9L8-44Q15-33 22-42Q27-28 34-31Q32-14 16-9z" fill="#83d596"/>
      <path d="M8-10L8-44M11-10L22-42M14-10L34-31" fill="none" stroke="#3f9a59" stroke-width="2.200"/>
      <ellipse cx="-2" cy="1" rx="22" ry="11" fill="#4fae6a"/>
      <ellipse cx="0" cy="6" rx="17" ry="5.500" fill="#f2d48a" stroke="none"/>
      <ellipse cx="-2" cy="1" rx="22" ry="11" fill="none"/>
      <path d="M14-1Q19-5 21-8" fill="none" stroke-width="11.500"/><path d="M14-1Q19-5 21-8" fill="none" stroke="#4fae6a" stroke-width="7.500"/>
      <path d="M14-15L9-24 19-19zM21-16L22-25 27-15z" fill="#f2d48a"/>
      <circle cx="22" cy="-8" r="9" fill="#4fae6a"/><ellipse cx="28" cy="-5" rx="6" ry="4.500" fill="#83d596"/>
      <circle cx="23.500" cy="-11" r="3.400" fill="#fffaf0"/><circle cx="24.500" cy="-11" r="1.500" fill="#2a2230" stroke="none"/>
      <circle cx="31" cy="-7" r="1" fill="#2a2230" stroke="none"/><path d="M25-1q4 2 8 0" fill="none" stroke-width="1.300"/>
    </g>
    <g transform="translate(-14 -11.500) scale(.8)" stroke="#fffaf0" stroke-width="2.200" stroke-linejoin="round" fill="#3a3350">
      <path d="M-11 4q1-9 5-13q2-5 2-9h8q0 4 2 9q4 4 5 13z"/><path d="M0-41q-10 9-8 18q1 6 8 6t8-6q2-9-8-18z"/><circle cx="0" cy="-42.500" r="3"/><path d="M2.500-35l-4 8" fill="none" stroke-linecap="round"/>
      <g fill="#fffaf0" stroke="none"><circle cx="-1.500" cy="-23" r="1.400"/><circle cx="5" cy="-23" r="1.400"/></g>
    </g>`,
});
