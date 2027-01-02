/* Orte der Grünfeld-Reise: grüne Felder, Bergsee, Gipfelhütte. Bauteile: zeichnungen.js, orte-sueditalien.js, orte-neu-bauteile.js */
const alpenKuh = (x, base, s = 1) => `<g transform="translate(${x} ${base}) scale(${s})">${rect(-9, -12, 20, 9, "white", 'rx="3"')}${shape("M-4-12h7q0 5-3.500 5T-4-12zM6-5q4-1 5 2h-5z", "trunk")}${[-8, -4, 5, 9].map(a => rect(a, -4, 2, 4, "trunk")).join("")}${shape("M9-15l3-2 4 1 3 5-2 3h-5l-3-3z", "white")}${shape("M10-16l-3-1 3-1zM15-16l3-2-1 3z", "trunk")}<circle cx="14.500" cy="-12.500" r=".9" ${f("dark")}/>${rect(-10.500, -11, 1.300, 7, "trunk")}<circle cx="11" cy="-6" r="1.500" ${f("gold")}/></g>`;
/** Almhaus mit Steinsockel, Holzwand, Balkon und weitem Dach. */
const alpenHaus = (x, base, w, h, snow = false) => {
  const top = base - h, c = x + w / 2;
  return rect(x, base - h * .34, w, h * .34, "white") + rect(x, top, w, h * .68, "trunk") + shape(`M${x} ${top + .5}L${c} ${n1(top - w * .26)}L${x + w} ${top + .5}z`, "trunk") + rect(x + w * .8, top, w * .2, h, "shade")
    + range(Math.floor(w / 13)).map(i => rect(x + 6 + i * 13, top + 5, 6, 7, "lamp") + rect(x + 4.500 + i * 13, top + 5, 1.500, 7, "green") + rect(x + 12 + i * 13, top + 5, 1.500, 7, "green")).join("")
    + rect(x - 2, n1(base - h * .5), w + 4, 2, "rockD") + range(Math.floor(w / 4.200)).map(i => rect(x - 1 + i * 4.200, base - h * .5 + 1, 1.200, h * .15, "rockD")).join("") + range(Math.floor(w / 6)).map(i => `<circle cx="${n1(x + 3 + i * 6)}" cy="${n1(base - h * .5 - .5)}" r="2.100" ${f(i % 2 ? "accent" : "w4")}/>`).join("")
    + arch(c - 4, base, 8, h * .3, "dark") + rect(x + w * .12, base - h * .25, 6, 6, "win") + rect(x + w * .7, base - h * .25, 6, 6, "win")
    + shape(`M${n1(x - 7)} ${n1(top + 3.500)}L${c} ${n1(top - w * .36)}L${n1(x + w + 7)} ${n1(top + 3.500)}l-2.500 3L${c} ${n1(top - w * .36 + 6)}L${n1(x - 4.500)} ${n1(top + 6.500)}z`, snow ? "white" : "rockD");
};
Object.assign(ART, {
  gruenesfeld: () => `
    <circle cx="160" cy="26" r="13" ${f("lamp")}/><g ${f("white")} opacity=".9"><ellipse cx="46" cy="22" rx="20" ry="7"/><ellipse cx="36" cy="16" rx="11" ry="8"/></g>
    ${neuBerg(0, 34, 42, 78, 88, .3)}${neuBerg(122, 164, 44, 200, 88, .3)}
    ${shape("M0 88Q44 58 100 72T200 74V148H0z", "hill")}${shape("M0 108Q70 74 136 90T200 92V148H0z", "leaf")}
    ${range(6).map(i => `<path d="M${2 + i * 15} ${n1(122 - i * 4.200)}Q${38 + i * 15} ${n1(100 - i * 2)} ${92 + i * 20} ${n1(91 - i * .2)}" fill="none" stroke="var(--green)" stroke-width="2.400" opacity=".7"/>`).join("")}
    ${alpenHaus(112, 112, 52, 40)}${neuBlock(168, 112, 24, 22, "accent", .25)}${neuGiebel(164, 91, 32, 12, "rockD")}${rect(175, 99, 10, 13, "trunk")}<path d="M175 99l10 13M185 99l-10 13" stroke="var(--w3)" stroke-width="1.300"/>
    ${shape("M0 128Q50 108 104 114T200 110V148H0z", "green")}${shape("M118 112h16q-2 14-26 20t-26 16H56q2-18 30-24t32-12z", "w3")}
    ${alpenKuh(26, 128, 1.100)}${alpenKuh(64, 120, .85)}${alpenKuh(160, 136, 1.200)}
    ${rect(0, 134, 50, 2, "trunk")}${rect(0, 140, 50, 2, "trunk")}${[4, 18, 32, 46].map(x => rect(x, 130, 3, 17, "trunk")).join("")}${[[100, 142], [116, 145], [128, 140], [184, 143], [192, 139], [60, 144], [140, 146]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2" ${f(["white", "w1", "accent"][i % 3])}/>`).join("")}${neuBaum(188, 126, 9, 12)}`,

  bergsee: () => `
    ${neuBerg(0, 38, 20, 88, 98, .34)}${neuBerg(112, 162, 14, 200, 98, .34)}${neuBerg(46, 98, 2, 152, 98, .32)}
    ${shape("M0 96Q50 84 100 90T200 86V112H0z", "hill")}
    ${[[6, 32], [18, 38], [30, 30], [42, 34], [150, 32], [162, 38], [176, 34], [190, 40], [56, 26], [138, 26]].map(([x, h]) => neuTanne(x, 104, h)).join("")}
    ${shape("M0 102H200V148H0z", "sea")}${shape("M98 104L72 128H124z", "foam", 'opacity=".45"')}${shape("M162 104L146 120H178zM38 104L22 120H54z", "foam", 'opacity=".35"')}
    ${alpenHaus(84, 104, 34, 26)}${shape("M0 102Q30 98 62 103Q40 112 0 114zM200 102Q166 98 128 103Q156 114 200 116z", "leaf")}
    ${rect(112, 124, 50, 4, "trunk")}${[114, 128, 142, 156].map(x => rect(x, 126, 2.600, 14, "trunk")).join("")}${[118, 134, 150].map(x => rect(x, 117, 1.800, 7, "trunk")).join("")}${rect(112, 116.500, 50, 1.600, "trunk")}
    ${shape("M160 130L200 118V148H150z", "green")}${shape("M0 134Q26 126 52 148H0z", "green")}${shape("M60 134h32q-3 8-9 8H69q-6 0-9-8z", "accent")}${rect(61, 133, 30, 2, "white")}<path d="M70 131l-12 12M84 131l10 11" stroke="var(--trunk)" stroke-width="1.700" stroke-linecap="round"/>
    ${[[20, 122], [112, 142], [134, 134], [44, 130]].map(([x, y]) => rect(x, y, 16, 1.300, "foam", 'rx=".6"')).join("")}${[[170, 138], [184, 132], [192, 142], [12, 142], [26, 144]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.100" ${f(i % 2 ? "w1" : "white")}/>`).join("")}`,

  gipfelhuette: () => `
    ${shape("M0 148L26 92 44 100 78 40 90 48 106 6 124 42 138 36 166 92 180 84 200 124V148z", "rock")}${shape("M106 6L124 42 138 36 166 92 180 84 200 124V148H150L126 92 112 60z", "rockD")}
    ${shape("M106 6L90 48l6 6 6-9 7 10 6-8 9-5zM78 40L66 61l7 4 6-7 6 6 5-16zM138 36l-6 2.500 2 12 7-5 5 9 5-3zM26 92l-7 15 7 1 5-5 6 4 7-7zM180 84l-8 5 4 9 6-5 6 7z", "white")}
    ${rect(105, 0, 1.800, 12, "trunk")}${rect(101, 3, 10, 1.800, "trunk")}
    ${shape("M0 148Q40 112 96 116T200 128V148z", "white")}${shape("M120 117Q170 118 200 128V148H140z", "shade")}
    ${alpenHaus(60, 124, 58, 38, true)}${rect(104, 62, 6, 12, "rockD")}<g ${f("white")} opacity=".9"><circle cx="109" cy="57" r="3.500"/><circle cx="114" cy="50" r="4.500"/><circle cx="121" cy="44" r="3.500"/></g>${neuFahne(54, 124, 30)}
    <path d="M200 52L128 88L0 20" fill="none" stroke="var(--dark)" stroke-width="1.300"/>${rect(126.500, 88, 3, 34, "trunk")}${rect(122, 87, 12, 3, "trunk")}${rect(34.300, 38, 1.400, 9, "dark")}${rect(27, 46, 16, 14, "accent", 'rx="3"')}${rect(29, 49, 12, 6, "win")}
    ${rect(134, 120, 20, 2.500, "trunk")}${rect(136, 122, 2, 6, "trunk")}${rect(150, 122, 2, 6, "trunk")}${parasol(144, 127, 9)}${[[12, 146, 24], [28, 148, 20], [172, 142, 24], [188, 146, 28]].map(([x, b, h]) => neuTanne(x, b, h) + shape(`M${x - 2.500} ${n1(b - h * .88)}L${x} ${b - h}L${x + 2.500} ${n1(b - h * .88)}z`, "white")).join("")}
    <path d="M46 147L60 133M52 148L66 134" stroke="var(--accent)" stroke-width="1.800" stroke-linecap="round"/>`,
});
Object.assign(TRAVELLERS, {
  /* Schwarzer Springer auf dem grünen Traktor: passt zum Grünfeld */
  springerTraktor: neuSchatten(34, 22) + neuLinie(`<path d="M8-6h17q6 0 6 6v10H-6z" fill="#3f9a4f"/><path d="M12 0h15M12 4h15" fill="none" stroke="#ffe27a"/><path d="M20-6v-15h5v15z" fill="#4a4152"/><path d="M18-21h9" fill="none"/><path d="M-26 8q0-14 14-14H2l8 16z" fill="#3f9a4f"/>`) + neuFigur("springer", -10, -3, { dark: true }) + neuLinie(`<path d="M6-10l6 8" fill="none" stroke-width="2.600"/><path d="M-28 4q2-13 15-13t15 11" fill="none" stroke="#2a2230" stroke-width="5"/><path d="M-28 4q2-13 15-13t15 11" fill="none" stroke="#3f9a4f" stroke-width="2.600"/><circle cx="31" cy="0" r="2.200" fill="#ffe27a" stroke-width="1.400"/>` + neuRad(-14, 9, 13, "#4a4152") + `<circle cx="-14" cy="9" r="8" fill="#f2b544" stroke-width="1.500"/>` + `<circle cx="-14" cy="9" r="2.600" fill="#fffaf0" stroke-width="1.500"/>` + neuRad(23, 14, 8, "#4a4152")),
});
