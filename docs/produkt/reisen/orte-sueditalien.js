/* Orte der Reise „Italienisch mit Schwarz“ und der Springer als Reisender. Bauteile: zeichnungen.js */

/** Reihen von Häusern: [x, Boden, Breite, Höhe, Farbe] */
const houses = (list, options = () => ({})) => list.map(([x, b, w, h, c], i) => house(x, b, w, h, c, options(i))).join("");
const crenels = (x, y, n, step, w = 5, c = "stone") => range(n).map(i => rect(x + i * step, y - 5, w, 6, c)).join("");
/** Sonnenschirm mit rot-weißen Streifen. */
const parasol = (x, base, r = 10) => rect(x - .8, base - r * 1.5, 1.6, r * 1.5, "trunk")
  + shape(`M${x - r} ${base - r * 1.1}a${r} ${r * .95} 0 0 1 ${2 * r} 0z`, "accent")
  + shape(`M${x - r * .4} ${base - r * 1.1}Q${x - r * .36} ${base - r * 1.8} ${x} ${base - r * 2.05}Q${x + r * .36} ${base - r * 1.8} ${x + r * .4} ${base - r * 1.1}z`, "white");
/** Trullo: runder weißer Bau mit Kegeldach aus Steinringen. */
function trullo(x, base, w, wall, roof) {
  const cx = x + w / 2, eave = base - wall, half = w / 2 + 3, at = t => half * (1 - t);
  const rings = [.22, .44, .66].map(t => `<path d="M${n1(cx - at(t))} ${n1(eave - roof * t)}q${n1(at(t))} ${n1(5 * (1 - t))} ${n1(2 * at(t))} 0" fill="none" stroke="var(--rockD)" stroke-width="1.4"/>`).join("");
  return shape(`M${x} ${eave}h${w}v${wall}q${-w / 2} 5 ${-w} 0z`, "white") + shape(`M${x + w * .76} ${eave}h${w * .24}v${wall}l${-w * .24} 2z`, "shade")
    + shape(`M${cx - half} ${eave}L${cx} ${eave - roof}L${cx + half} ${eave}q${-half} 7 ${-2 * half} 0z`, "stoneD") + shape(`M${cx + half * .25} ${eave + 3}L${cx} ${eave - roof}L${cx + half} ${eave}q${-half * .4} 3 ${-half * .75} 3z`, "shade") + rings
    + shape(`M${cx - 4.500} ${eave - roof + 7}L${cx} ${eave - roof - 3}l4.500 10z`, "white") + `<circle cx="${cx}" cy="${eave - roof - 5}" r="3" ${f("white")}/>`
    + arch(cx - w * .13, base + 1, w * .26, wall * .68) + (w > 40 ? rect(x + 5, base - wall * .62, 5, 6, "win", 'rx="1"') : "");
}
/** Felsnadel mit Schattenseite. */
const needle = (x, base, w, h) => shape(`M${x} ${base}L${x + w * .22} ${base - h * .6}L${x + w * .42} ${base - h}L${x + w * .62} ${base - h * .93}L${x + w * .82} ${base - h * .45}L${x + w} ${base}z`, "rock")
  + shape(`M${x + w * .5} ${base}L${x + w * .56} ${base - h * .5}L${x + w * .5} ${base - h * .96}L${x + w * .62} ${base - h * .93}L${x + w * .82} ${base - h * .45}L${x + w} ${base}z`, "rockD");
const lemonTree = (x, base) => rect(x - 1, base - 7, 2, 7, "trunk") + `<circle cx="${x}" cy="${base - 11}" r="7" ${f("green")}/>` + [[-3, -13], [2, -9], [3, -14]].map(([a, b]) => `<circle cx="${x + a}" cy="${base + b}" r="1.700" ${f("w1")}/>`).join("");

Object.assign(ART, {
  neapel: () => `
    <g ${f("white")} opacity=".85"><circle cx="88" cy="18" r="8"/><circle cx="98" cy="10" r="10"/><circle cx="111" cy="7" r="7"/></g>
    ${shape("M0 124C34 112 50 70 72 32l10 5 8-4 10 5 8-4C124 66 150 104 200 116V148H0z", "hill")}
    ${shape("M54 66C60 54 66 42 72 32l10 5 8-4 10 5 8-4c6 12 12 22 19 32l-12-5-9 10-11-12-9 13-10-11-7 8z", "rock")}${shape("M72 32l10 5 8-4 10 5 8-4-8 10H80z", "rockD")}
    ${houses([[2, 122, 22, 26, "w4"], [26, 120, 22, 30, "w3"], [50, 122, 22, 24, "w1"], [74, 120, 22, 30, "w2"], [98, 122, 22, 26, "w5"]], i => ({ roof: i % 2 ? "flat" : "gable", door: false }))}
    ${houses([[0, 140, 21, 32, "w1"], [21, 140, 21, 40, "w2"], [42, 140, 21, 34, "w3"], [63, 140, 21, 42, "w4"], [84, 140, 21, 33, "w1"], [105, 140, 19, 38, "w5"]], i => ({ roof: i % 2 ? "gable" : "flat" }))}
    ${rect(0, 139, 130, 8, "stoneD", 'rx="3"')}
    ${shape("M116 148l6-15 12-5h54l12 8v12z", "rock")}${shape("M150 148l8-17h10l-4 17zM180 148l4-16 10 2 4 14z", "rockD")}
    ${rect(142, 72, 46, 32, "stone")}${crenels(142, 72, 6, 8.2)}${rect(176, 72, 12, 32, "shade")}
    ${rect(126, 94, 70, 38, "stone")}${crenels(126, 94, 9, 8.100)}${rect(180, 94, 16, 38, "shade")}${rect(126, 102, 70, 2.500, "stoneD")}
    ${arch(150, 132, 14, 22)}${[134, 172, 184].map(x => arch(x, 120, 5, 10, "win")).join("")}${[150, 162, 174].map(x => arch(x, 90, 5, 9, "win")).join("")}
    ${rect(164, 52, 1.600, 20, "dark")}${shape("M165.500 52h14l-4 4.500 4 4.500h-14z", "accent")}
    ${smallBoat(22, 150, "accent")}${smallBoat(74, 151, "w5")}`,

  capri: () => `
    ${shape("M4 146C6 108 14 74 34 52C46 38 58 44 66 34C82 20 100 40 106 62C114 88 122 112 130 146z", "rock")}${shape("M72 146l8-38-10-22 14-24 12 30-6 22 14 32zM20 146l6-34 12 12-4 22z", "rockD")}
    ${shape("M12 92C20 66 32 48 44 46C54 44 58 42 66 34C82 20 100 40 106 62C96 58 90 70 80 62C70 56 62 78 48 72C34 68 26 92 12 92z", "leaf")}
    ${houses([[34, 70, 17, 18, "white"], [52, 64, 17, 20, "white"], [71, 60, 17, 18, "w3"]], () => ({ roof: "flat", cols: 1, door: false }))}
    ${pine(92, 64, 34, 13)}${pine(28, 80, 30, 11)}
    ${houses([[10, 138, 18, 24, "w1"], [28, 138, 18, 30, "white"], [46, 138, 18, 26, "w4"], [64, 138, 18, 31, "w3"], [82, 138, 18, 24, "w2"]], i => ({ roof: i % 2 ? "gable" : "flat" }))}
    ${shape("M0 148q4-12 20-11h84q22 0 28 11z", "stoneD")}
    ${needle(122, 148, 28, 58)}${needle(142, 150, 36, 88)}${arch(153, 150, 12, 24, "sea")}${needle(174, 148, 25, 68)}
    <path d="M118 150q8-4 16 0t16 0 16 0 16 0 16 0" fill="none" stroke="var(--foam)" stroke-width="3" stroke-linecap="round"/>${smallBoat(94, 152, "accent")}`,

  amalfi: () => `
    ${shape("M0 148C8 110 30 84 62 62C88 40 112 34 136 20C160 6 184 14 200 10V148z", "hill")}${shape("M120 148C130 96 160 70 200 56V148z", "leaf")}
    ${houses([[120, 48, 18, 20, "w3"], [140, 42, 18, 22, "white"], [160, 46, 18, 22, "w4"], [60, 82, 19, 22, "w1"], [44, 94, 19, 24, "w4"], [104, 66, 19, 22, "w2"], [124, 72, 19, 24, "w1"], [146, 70, 19, 24, "w5"]], i => ({ roof: i % 2 ? "flat" : "gable", door: false }))}
    ${houses([[26, 114, 20, 26, "w2"], [46, 118, 20, 26, "w3"], [10, 134, 20, 28, "w1"], [30, 138, 20, 26, "w4"], [128, 98, 20, 26, "w4"]], i => ({ roof: i % 2 ? "gable" : "flat", door: false }))}
    ${[[158, 92], [176, 88], [192, 86], [154, 112], [172, 108], [190, 106], [152, 132], [170, 128], [188, 126]].map(([x, y]) => lemonTree(x, y)).join("")}
    ${[[150, 92], [146, 112], [144, 132]].map(([x, y]) => `<path d="M${x} ${y}q24-5 ${200 - x}-6" fill="none" stroke="var(--stone)" stroke-width="3"/>`).join("")}
    ${rect(56, 50, 17, 70, "white")}${rect(68, 50, 5, 70, "shade")}${arch(60, 68, 8, 13)}${rect(54, 72, 21, 3, "stoneD")}${arch(60, 92, 8, 13)}${rect(54, 47, 21, 4, "stoneD")}${shape("M56 48a8.500 13 0 0 1 17 0z", "copper")}<circle cx="64.500" cy="33" r="2.600" ${f("gold")}/>
    ${rect(76, 74, 50, 46, "white")}${range(5).map(i => rect(76, 78 + i * 8, 50, 2.600, "brick")).join("")}${shape("M73 75l28-20 28 20z", "gold")}<circle cx="101" cy="68" r="4" ${f("win")}/>
    ${rect(90, 92, 22, 28, "w3")}${arch(93, 120, 16, 25)}${[79, 115].map(x => arch(x, 108, 7, 16, "win")).join("")}
    ${range(5).map(i => rect(84 - i * 3, 119 + i * 4, 34 + i * 6, 4.200, i % 2 ? "stoneD" : "white")).join("")}
    ${shape("M0 149v-9q60-5 100-2t100-2v13z", "stone")}${[14, 42, 148, 176].map(x => parasol(x, 146)).join("")}`,

  matera: () => `
    ${shape("M0 148C4 118 22 98 48 78C70 58 96 42 120 42C152 42 180 66 200 84V148z", "rock")}
    ${rect(116, 4, 14, 46, "w3")}${rect(126, 4, 4, 46, "shade")}${arch(119.500, 22, 7, 12)}${rect(114, 25, 18, 2.500, "stoneD")}${shape("M113 5l10-10 10 10z", "roof")}
    ${rect(82, 28, 36, 24, "white")}${shape("M79 29l21-11 21 11z", "roof")}<circle cx="100" cy="36" r="4" ${f("win")}/>${arch(96, 52, 8, 11)}
    ${[
      [[66, 68, 22, 20, "stone"], [88, 68, 20, 18, "w3"], [108, 68, 22, 21, "stoneD"], [130, 68, 21, 18, "w3"]],
      [[40, 88, 24, 22, "w3"], [64, 88, 22, 19, "stoneD"], [86, 88, 24, 22, "stone"], [110, 88, 22, 19, "w3"], [132, 88, 23, 22, "stone"], [155, 88, 21, 18, "w3"]],
      [[18, 108, 24, 21, "stone"], [42, 108, 23, 18, "w3"], [65, 108, 24, 22, "w3"], [89, 108, 22, 18, "stone"], [111, 108, 24, 22, "stoneD"], [135, 108, 22, 18, "w3"], [157, 108, 24, 21, "stone"], [181, 108, 19, 18, "w3"]],
      [[6, 126, 24, 20, "w3"], [30, 126, 22, 17, "stoneD"], [52, 126, 24, 20, "stone"], [76, 126, 23, 17, "w3"], [99, 126, 24, 20, "w3"], [123, 126, 22, 17, "stone"], [145, 126, 24, 20, "w3"], [169, 126, 24, 17, "stoneD"]],
    ].map((row, r) => row.map(([x, b, w, h, c], i) => rect(x, b - h, w, h, c) + rect(x + w * .8, b - h, w * .2, h, "shade") + rect(x - 1, b - h - 2, w + 2, 3.200, (i + r) % 5 === 1 ? "roof" : "white")
      + ((i + r) % 3 ? rect(x + 4, b - h + 5, 4, 6, "win") + arch(x + 11, b, 5, 9) : arch(x + w * .25, b, w * .42, 11))).join("")).join("")}
    ${shape("M0 148v-18q50-6 100-3t100 2v19z", "rock")}${[[8, 12], [32, 16], [60, 11], [84, 17], [114, 12], [140, 16], [168, 12]].map(([x, w]) => arch(x, 147, w, 14)).join("")}${bush(28, 148, 6)}${bush(108, 148, 7)}${bush(190, 148, 9)}`,

  alberobello: () => `
    ${shape("M0 148C10 112 50 102 100 102S190 110 200 148z", "hill")}${pine(16, 120, 50, 15)}${pine(184, 118, 46, 14)}
    ${trullo(34, 116, 32, 22, 34)}${trullo(70, 112, 34, 24, 40)}${trullo(108, 114, 32, 22, 36)}${trullo(142, 118, 30, 20, 32)}
    ${shape("M0 149C30 124 170 124 200 149z", "leaf")}
    ${trullo(6, 144, 44, 30, 44)}${trullo(58, 146, 50, 34, 52)}${trullo(116, 146, 42, 30, 42)}${trullo(162, 144, 34, 26, 36)}
    ${[52, 111, 160].map(x => rect(x - 3, 141, 7, 6, "roof", 'rx="1"') + `<circle cx="${x}" cy="138" r="4" ${f("green")}/><circle cx="${x + 2}" cy="136" r="1.700" ${f("accent")}/>`).join("")}
    ${shape("M0 150v-4h200v4z", "stone")}${range(13).map(i => rect(i * 16, 146, 1.200, 4, "stoneD")).join("")}`,

  polignano: () => `
    ${shape("M0 148l6-20 14-8 8-30 14-12h158v70z", "stone")}
    ${shape("M28 90l14-12h20l-8 24 8 22-12 24H34l8-28zM92 78h16l-6 30 10 18-4 22H92l4-26-8-18zM150 78h18l-4 26 10 20-6 24h-20l6-28-8-20z", "stoneD")}
    ${["M38 100h160v3H36z", "M30 120h170v3H28z"].map(d => shape(d, "stoneD")).join("")}
    ${[[66, 22, 22], [112, 28, 30], [172, 20, 22]].map(([x, w, h]) => arch(x, 148, w, h)).join("")}${[[74, 8, 10], [132, 9, 12], [184, 8, 10]].map(([x, w, h]) => arch(x, 116, w, h)).join("")}
    ${rect(126, 10, 14, 50, "white")}${rect(136, 10, 4, 50, "shade")}${arch(129.500, 28, 7, 12)}${rect(124, 31, 18, 2.500, "stoneD")}${shape("M123 11l10-11 10 11z", "roof")}
    ${houses([[60, 62, 20, 22, "w3"], [82, 60, 20, 24, "w4"], [104, 60, 20, 22, "w1"], [144, 60, 20, 24, "w3"], [166, 62, 20, 22, "w2"]], () => ({ roof: "flat", door: false }))}
    ${houses([[40, 80, 21, 26, "white"], [61, 80, 20, 32, "w3"], [81, 80, 21, 27, "white"], [102, 80, 20, 33, "white"], [122, 80, 21, 26, "w1"], [143, 80, 20, 33, "white"], [163, 80, 19, 27, "w3"], [182, 80, 18, 32, "white"]], i => ({ roof: i % 3 === 1 ? "gable" : "flat", door: false }))}
    ${[45, 86, 148, 186].map(x => rect(x, 74, 12, 1.800, "dark") + range(4).map(i => rect(x + i * 3.600, 74, 1, 6, "dark")).join("")).join("")}${rect(38, 79, 162, 3, "stoneD")}
    ${shape("M0 149l4-10q22-6 46 4l6 6z", "w3")}${parasol(16, 145, 8)}${parasol(36, 147, 8)}
    <path d="M52 149q8-4 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0" fill="none" stroke="var(--foam)" stroke-width="3" stroke-linecap="round"/>`,
});

/** Springer, Blick nach rechts. Ursprung: Mitte des Sockels. */
const KNIGHT = `<g fill="#3a3350" stroke="#fffaf0" stroke-width="2" stroke-linejoin="round">
  <path d="M-12 0q0-7 5-10q-5-9 0-18q3-6 8-8l2-6 5 6q7 3 11 11l3 5q0 5-5 5l-9-2q-2 4 1 8q3 4 3 9z"/><path d="M-5 -13q-3-8 2-15" fill="none" stroke-width="1.600" stroke-linecap="round"/></g>
  <circle cx="8" cy="-28" r="2" fill="#fffaf0"/>`;
Object.assign(TRAVELLERS, {
  springerBoot: `<ellipse cx="0" cy="19" rx="30" ry="5" fill="var(--foam)" opacity=".7"/>
    <path d="M13 4V-46L33 0z" fill="#fffaf0" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/><path d="M17 -10h11M15 -22h8" stroke="#2f86e0" stroke-width="3"/><path d="M13 8V-49" stroke="#6b4a35" stroke-width="2.600" stroke-linecap="round"/>
    <g transform="translate(-10 7)">${KNIGHT}</g>
    <path d="M-30 5h62q-4 14-15 14h-32q-11 0-15-14z" fill="#2f86e0" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/><path d="M-27 9.500h56" stroke="#fffaf0" stroke-width="2.400"/>`,
  springerRoller: `<ellipse cx="0" cy="20" rx="31" ry="4" fill="#2a2230" opacity=".25"/>
    <g transform="translate(-9 1)">${KNIGHT}</g>
    <g stroke="#2a2230" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="-17" cy="12" r="7.500" fill="#4a4152"/><circle cx="20" cy="12" r="7.500" fill="#4a4152"/><circle cx="-17" cy="12" r="2.500" fill="#fffaf0"/><circle cx="20" cy="12" r="2.500" fill="#fffaf0"/>
    <path d="M16 -19l5 24" stroke-width="5"/><path d="M16 -19l5 24" stroke="#fffaf0" stroke-width="1.600"/><path d="M10 -20h8" fill="none" stroke-width="3.500"/>
    <path d="M-29 9q0-12 12-13h12q5 1 6 9h8l5-16q5 1 6 8l2 8q-10-2-13 7h-17q-2-9-9-9t-9 6z" fill="#d62828"/><rect x="-25" y="-5" width="23" height="5" rx="2.500" fill="#6b4a35"/><circle cx="20" cy="-16" r="3.500" fill="#ffe27a"/></g>`,
});
