/* Orte des Königsgambits: Ritterlager, Zugbrücke, Thronsaal. Bauteile: zeichnungen.js, orte-sueditalien.js, orte-neu-bauteile.js */
/** Rundzelt mit Streifen und Fahne; (cx, base) = Mitte unten. */
const koenigswegZelt = (cx, base, w, h, a, b, flag = "accent") => {
  const wall = h * .48, top = base - wall, half = w / 2;
  return range(6).map(i => rect(cx - half + i * w / 6, top, w / 6 + .2, wall, i % 2 ? b : a)).join("") + rect(cx + half * .6, top, half * .4, wall, "shade")
    + range(6).map(i => shape(`M${n1(cx - half * 1.120 + i * w * 1.120 / 6)} ${top + 1}L${cx} ${n1(base - h)}L${n1(cx - half * 1.120 + (i + 1) * w * 1.120 / 6)} ${top + 1}z`, i % 2 ? a : b)).join("") + shape(`M${cx} ${n1(base - h)}L${n1(cx + half * 1.120)} ${top + 1}H${n1(cx + half * .5)}z`, "shade")
    + range(6).map(i => shape(`M${n1(cx - half * 1.120 + i * w * 1.120 / 6)} ${top}h${n1(w * 1.120 / 6)}q-${n1(w * .093)} 9-${n1(w * 1.120 / 6)} 0z`, i % 2 ? a : b)).join("") + shape(`M${cx - w * .13} ${base}Q${cx - w * .09} ${n1(top + 8)} ${cx} ${n1(top + 6)}Q${cx + w * .09} ${n1(top + 8)} ${cx + w * .13} ${base}z`, "dark") + neuFahne(cx, base - h + 1, 14, flag);
};
const koenigswegSchild = (x, y, a, b) => shape(`M${x - 6} ${y}h12v8q0 6-6 9q-6-3-6-9z`, a) + shape(`M${x} ${y}h6v8q0 6-6 9z`, b) + rect(x - 1, y + 2, 2, 11, "gold") + rect(x - 4, y + 5, 8, 2, "gold");
Object.assign(ART, {
  ritterlager: () => `
    ${shape("M0 96Q44 70 96 82T200 76V148H0z", "hill")}${neuBlock(130, 84, 40, 24, "stone", .25)}${crenels(131, 60, 5, 8, 5, "stone")}${[[126, 34], [164, 38]].map(([x, h]) => neuBlock(x, 86, 12, h, "stone", .35) + neuHelm(x + 6, 86 - h, 16, 13, "roof")).join("")}
    ${[6, 20, 34, 50, 186, 196].map((x, i) => neuTanne(x, 96, 28 + (i % 3) * 5)).join("")}
    ${shape("M0 112Q60 96 120 102T200 98V148H0z", "leaf")}
    ${koenigswegZelt(44, 120, 42, 62, "w3", "sea", "sea")}${koenigswegZelt(160, 120, 44, 64, "w3", "w1", "gold")}${koenigswegZelt(102, 132, 60, 96, "white", "accent", "accent")}
    ${shape("M0 132Q70 124 130 130T200 128V148H0z", "green")}
    ${[[14, 124], [188, 122]].map(([x, y], i) => rect(x - .9, y - 30, 1.800, 50, "trunk") + shape(`M${x - 2.500} ${y - 29}l2.500-8 2.500 8z`, "stone") + koenigswegSchild(x, y, i ? "accent" : "sea", i ? "w3" : "w1")).join("")}
    ${rect(52, 138, 20, 3, "trunk", 'transform="rotate(14 62 139)"')}${rect(52, 138, 20, 3, "trunk", 'transform="rotate(-14 62 139)"')}${shape("M55 138q-2-8 4-12q0 4 3 2q1-5 5-8q0 6 3 9t-2 9z", "w1")}${shape("M59 138q-1-5 3-7q3 3 3 7z", "accent")}
    ${shape("M134 145v-9l4-3h15l4 3v9z", "trunk")}${rect(134, 137, 23, 2, "gold")}${rect(143.500, 137, 4, 5, "gold")}${[[34, 142], [92, 144], [118, 142], [172, 143], [24, 145]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2" ${f(["white", "w1", "accent"][i % 3])}/>`).join("")}`,

  zugbruecke: () => `
    ${shape("M0 116Q40 84 100 90T200 104V130H0z", "hill")}
    ${neuBlock(62, 84, 76, 48, "stone", .12)}${crenels(63, 36, 10, 7.600, 5, "stone")}${neuBlock(86, 40, 28, 28, "stone", .3)}${crenels(86, 12, 4, 7.300, 5, "stone")}${neuFahne(100, 12, 12)}${rect(97, 20, 6, 11, "win", 'rx="3"')}${neuFenster(69, 48, 2, 1, 9, 1, 4, 9, { round: true })}${neuFenster(119, 48, 2, 1, 9, 1, 4, 9, { round: true })}
    ${neuBlock(0, 128, 200, 52, "stone", .02)}${crenels(1, 76, 25, 8, 5, "stone")}${rect(0, 84, 200, 2.500, "stoneD")}
    ${[[4, 30, 86], [166, 30, 86], [52, 24, 74], [124, 24, 74]].map(([x, w, h]) => neuBlock(x, 130, w, h, "w3", .3) + rect(x - 2, 130 - h, w + 4, 4, "stoneD") + crenels(x - 1, 130 - h, 4, (w - 2) / 3.300, 5, "w3") + neuHelm(x + w / 2, 127 - h, w * .8, 20, "roof") + rect(x + w / 2 - 2, 142 - h, 4, 11, "open", 'rx="2"') + rect(x + w / 2 - 2, 168 - h, 4, 11, "open", 'rx="2"')).join("")}
    ${neuBlock(76, 130, 48, 58, "stone", .04)}${crenels(77, 72, 6, 8, 5, "stone")}${shape("M84 130V102Q84 88 100 82Q116 88 116 102V130z", "dark")}${range(5).map(i => rect(87 + i * 6, 90 - (i === 2 ? 5 : i % 4 ? 2 : -3), 1.600, 20, "stoneD")).join("")}${[96, 103].map(y => rect(85, y, 30, 1.600, "stoneD")).join("")}${koenigswegSchild(100, 74, "accent", "w1").replace(/^/, "")}
    ${shape("M0 126H200V148H0z", "sea")}${shape("M84 126H116L128 148H72z", "trunk")}${range(5).map(i => `<path d="M${84 - i * 2.400} ${130 + i * 4}H${116 + i * 2.400}" stroke="var(--rockD)" stroke-width="1.200"/>`).join("")}<path d="M86 104L74 146M114 104L126 146" stroke="var(--dark)" stroke-width="1.600" stroke-dasharray="3 1.500"/>
    ${[[10, 134], [40, 141], [56, 133], [140, 140], [160, 133], [176, 143]].map(([x, y]) => rect(x, y, 16, 1.400, "foam", 'rx=".7"')).join("")}${shape("M28 140q4-5 9-3l3-5q3 0 4 2l-3 1 0 5q-2 4-7 4-5 0-6-4z", "white")}${shape("M44 134l4 1-4 1z", "gold")}${bush(4, 130, 7)}${bush(196, 130, 7)}`,

  thronsaal: () => `
    ${shape("M4 148V46Q4 4 100 4T196 46V148z", "stone")}${shape("M14 148V50Q14 13 100 13T186 50V148z", "w3")}
    ${[[30, 54], [146, 54]].map(([x, y]) => shape(`M${x} ${y + 48}V${y}q0-14 12-20q12 6 12 20v48z`, "stoneD") + shape(`M${x + 2.500} ${y + 46}V${y + 1}q0-12 9.500-17q9.500 5 9.500 17v45z`, "win") + [0, 1, 2].map(i => shape(`M${x + 12} ${y - 10 + i * 16}l6 7-6 7-6-7z`, ["accent", "w1", "copper"][i])).join("") + rect(x + 11.300, y - 15, 1.400, 61, "stoneD")).join("")}
    ${[18, 64, 124, 170].map(x => rect(x, 38, 12, 102, "white") + rect(x + 8.500, 38, 3.500, 102, "shade") + rect(x - 2, 34, 16, 5, "gold") + rect(x - 2, 136, 16, 5, "stoneD")).join("")}
    ${[24, 176].map(x => shape(`M${x - 7} 48h14v30l-7 6-7-6z`, "accent") + shape(`M${x - 4} 62l0-5 2.500 2 1.500-3 1.500 3 2.500-2v5z`, "gold")).join("")}
    ${shape("M78 112V58Q78 34 100 28Q122 34 122 58V112z", "accent")}${shape("M84 112V60Q84 41 100 36Q116 41 116 60V112z", "brick")}${shape("M88 50l2-10 5 5 5-8 5 8 5-5 2 10z", "gold")}
    ${rect(86, 84, 28, 28, "gold")}${rect(89, 62, 22, 36, "accent", 'rx="5"')}${rect(84, 82, 6, 30, "gold", 'rx="2"')}${rect(110, 82, 6, 30, "gold", 'rx="2"')}${[87, 113].map(x => `<circle cx="${x}" cy="80" r="4" ${f("gold")}/>`).join("")}${rect(89, 96, 22, 6, "w4", 'rx="2"')}${shape("M84 64l2-9 4 4 3-8 7 7 7-7 3 8 4-4 2 9z", "gold")}
    ${rect(66, 112, 68, 6, "white")}${rect(58, 118, 84, 7, "stone")}${rect(50, 125, 100, 7, "white")}${rect(14, 132, 172, 16, "stoneD")}${range(11).map(i => range(2).map(r => (i + r) % 2 ? "" : rect(14 + i * 15.640, 132 + r * 8, 15.640, 8, "w3")).join("")).join("")}${shape("M88 112h24l10 36H78z", "accent")}${shape("M88 112h3L82 148h-4zM109 112h3l10 36h-4z", "gold")}
    ${[52, 148].map(x => rect(x - 1, 92, 2, 34, "gold") + rect(x - 7, 92, 14, 2, "gold") + [-6, 0, 6].map(d => rect(x + d - 1, 85, 2, 7, "white") + shape(`M${x + d} 79q3 4 0 6q-3-2 0-6z`, "lamp")).join("")).join("")}`,
});
Object.assign(TRAVELLERS, {
  /* Weißer König zu Pferd: Pferd vom Caro-Kann-Bauern */
  koenigPferd: TRAVELLERS.bauerPferd ? TRAVELLERS.bauerPferd.slice(0, TRAVELLERS.bauerPferd.indexOf('<g transform="translate(-.7 -8.700)')) + neuFigur("koenig", -6, -9, { s: .84 }) : "",
});
