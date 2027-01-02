/* Orte der Russischen Reise: Sankt Petersburg, Moskau, Baikalsee. Bauteile: zeichnungen.js, orte-sueditalien.js, orte-neu-bauteile.js */
/** Zwiebelkuppel mit Streifen oder Rauten; (cx, base) = Mitte unten. */
const russlandZwiebel = (cx, base, r, h, a, b, style = 0) => {
  const d = `M${n1(cx - r * .62)} ${base}C${n1(cx - r * 1.500)} ${n1(base - h * .34)} ${n1(cx - r * .8)} ${n1(base - h * .62)} ${cx} ${n1(base - h)}C${n1(cx + r * .8)} ${n1(base - h * .62)} ${n1(cx + r * 1.500)} ${n1(base - h * .34)} ${n1(cx + r * .62)} ${base}z`;
  const deco = [
    [-.62, 0, .62].map(k => `<path d="M${n1(cx + k * r * .7)} ${base - .5}C${n1(cx + k * r * 1.500)} ${n1(base - h * .34)} ${n1(cx + k * r * .6)} ${n1(base - h * .62)} ${cx} ${n1(base - h + 1)}" fill="none" stroke="var(--${b})" stroke-width="${n1(r * .26)}"/>`).join(""),
    [.16, .36, .55].map((t, i) => rect(cx - r * [.9, .86, .5][i], base - h * t - 1, r * [1.800, 1.720, 1][i], 2.200, b, 'rx="1"')).join(""),
    [[0, .28], [-.5, .2], [.5, .2], [-.34, .46], [.34, .46], [0, .6]].map(([x, t]) => shape(`M${n1(cx + x * r)} ${n1(base - h * t - 3)}l${n1(r * .24)} 3-${n1(r * .24)} 3-${n1(r * .24)}-3z`, b)).join(""),
  ][style];
  return shape(d, a) + deco + rect(cx - r * .66, base - 1.500, r * 1.320, 3, "gold") + rect(cx - .7, base - h - 7, 1.400, 8, "gold") + rect(cx - 2.600, base - h - 5, 5.200, 1.300, "gold");
};
Object.assign(ART, {
  petersburg: () => `
    ${houses([[0, 128, 24, 44, "w5"], [24, 128, 22, 50, "w1"], [156, 128, 22, 48, "w4"], [178, 128, 22, 42, "w3"]], () => ({ roof: "flat", cols: 2 }))}
    ${neuBlock(60, 128, 84, 44, "w1", .05)}${rect(57, 82, 90, 4, "white")}${neuGiebel(84, 82, 36, 12, "white", false)}${[64, 76, 88, 100, 112, 124, 136].map(x => rect(x - 1.500, 86, 3, 42, "white")).join("")}${neuFenster(67.500, 91, 6, 2, 12, 18, 6, 12, { round: true })}
    ${neuBlock(122, 84, 17, 18, "w1", .25)}${rect(120, 64, 21, 3, "white")}${arch(127, 84, 7, 13, "win")}${neuKuppel(130.500, 65, 8, 11, "copper")}
    ${neuBlock(70, 84, 22, 20, "w1", .25)}${rect(68, 62, 26, 3, "white")}<circle cx="81" cy="73" r="5" ${f("white")}/><circle cx="81" cy="73" r="3.800" ${f("dark")}/><path d="M81 73v-3M81 73h2" stroke="var(--white)" stroke-width=".9"/>${neuBlock(74, 62, 14, 13, "w1", .25)}${rect(72.500, 48, 17, 2.500, "white")}${arch(78.500, 62, 5, 9, "open")}${shape("M75 48q0-7 6-8q6 1 6 8z", "copper")}${shape("M79.500 41L81 3l1.500 38z", "gold")}${shape("M78 8l3-5 3 5-3 1z", "gold")}
    ${rect(0, 126, 200, 8, "brick")}${rect(0, 124, 200, 3, "stoneD")}${range(7).map(i => shape(`M${10 + i * 28} 134v-7h10v7z`, "rockD")).join("")}${shape("M88 134V118Q100 108 112 118V134z", "stone")}${arch(95, 134, 10, 14, "dark")}
    ${neuWasser(134, 14, 8)}${shape("M20 139h34l-5 7H27z", "dark")}${rect(36, 112, 1.600, 27, "trunk")}${shape("M38 113q12 10 12 23H38zM35 116q-9 8-10 20h10z", "white")}${neuFahne(36.500, 113, 6)}
    ${[54, 148].map(x => neuBaum(x, 128, 7, 9)).join("")}`,

  moskau: () => `
    ${neuBlock(0, 134, 50, 36, "brick", .05)}${range(6).map(i => shape(`M${1 + i * 8.400} 99v-7l2.800 2.500 2.800-2.500v7z`, "brick")).join("")}${neuBlock(152, 134, 48, 36, "brick", .05)}${range(6).map(i => shape(`M${153 + i * 8} 99v-7l2.800 2.500 2.800-2.500v7z`, "brick")).join("")}
    ${neuBlock(8, 134, 24, 66, "brick", .28)}${rect(6, 66, 28, 3, "white")}<circle cx="20" cy="80" r="7" ${f("gold")}/><circle cx="20" cy="80" r="5.500" ${f("dark")}/><path d="M20 80v-4M20 80h3" stroke="var(--gold)" stroke-width="1.200"/>${neuBlock(12, 66, 16, 15, "brick", .28)}${arch(16.500, 66, 7, 11, "white")}${neuHelm(20, 51, 20, 28, "green")}${shape("M20 15l1.500 4h4l-3 2.500 1 4-3.500-2.500-3.500 2.500 1-4-3-2.500h4z", "accent")}
    ${[[62, 40, 17], [138, 40, 17]].map(([x, h, w]) => neuBlock(x - w / 2, 116, w, h, "brick", .3) + range(3).map(i => arch(x - w / 2 + 1.300 + i * 5, 90, 3.800, 10, "white")).join("")).join("")}
    ${neuBlock(74, 116, 52, 50, "brick", .1)}${[[78, 15], [93, 15], [108, 15]].map(([x, w]) => shape(`M${x} 84q0-10 ${w / 2}-13q${w / 2} 3 ${w / 2} 13z`, "white") + shape(`M${x + 2.500} 84q0-8 ${w / 2 - 2.500}-10q${w / 2 - 2.500} 2 ${w / 2 - 2.500} 10z`, "copper")).join("")}${neuFenster(82, 92, 4, 1, 11, 1, 5, 14, { round: true, color: "win" })}
    ${shape("M88 68L96 32h8l8 36z", "brick")}${shape("M104 32l8 36h-8l-3-36z", "shade")}${[40, 50, 60].map((y, i) => rect(95 - i * 2, y, 10 + i * 4, 2, "white")).join("")}${russlandZwiebel(100, 32, 7, 19, "gold", "lamp", 0)}
    ${russlandZwiebel(62, 76, 11, 30, "sea", "white", 0)}${russlandZwiebel(138, 76, 11, 30, "green", "w1", 1)}
    ${[[78, 20, 24], [122, 20, 24]].map(([x, w, h]) => neuBlock(x - 7, 84, 14, h, "w3", .3) + rect(x - 8, 60, 16, 2.500, "brick") + arches(x - 5, 78, 2, 5.500, 4, 11)).join("")}${russlandZwiebel(78, 60, 9, 24, "accent", "w3", 2)}${russlandZwiebel(122, 60, 9, 24, "w1", "sea", 1)}
    ${[[50, 24], [150, 24]].map(([x, h]) => neuBlock(x - 7, 118, 14, h, "w3", .3) + arches(x - 5, 112, 2, 5.500, 4, 11)).join("")}${russlandZwiebel(50, 94, 9, 23, "copper", "accent", 2)}${russlandZwiebel(150, 94, 9, 23, "w2", "white", 0)}
    ${neuBlock(40, 134, 120, 20, "white", .04)}${arches(44, 134, 10, 11.600, 8, 15, "brick")}${rect(38, 112, 124, 3, "copper")}
    ${rect(0, 133, 200, 15, "stoneD")}${range(8).map(i => range(2).map(r => rect(4 + i * 25 + r * 12, 137 + r * 5, 12, 1.300, "stone")).join("")).join("")}${[174, 190].map(x => neuTanne(x, 138, 26)).join("")}`,

  baikal: () => `
    ${neuBerg(0, 38, 30, 86, 92, .4)}${neuBerg(116, 162, 26, 200, 92, .4)}${neuBerg(48, 100, 12, 156, 92, .38)}
    ${shape("M0 90Q60 82 110 88T200 84V104H0z", "white")}${[[8, 30], [20, 36], [32, 28], [170, 32], [184, 38], [196, 30], [156, 26]].map(([x, h]) => neuTanne(x, 102, h) + shape(`M${x - 3} ${n1(102 - h * .86)}L${x} ${102 - h}L${x + 3} ${n1(102 - h * .86)}z`, "white")).join("")}
    ${shape("M0 100Q100 92 200 100V148H0z", "sea")}${shape("M0 100Q100 92 200 100V106Q140 100 96 106T0 108z", "foam")}
    <g stroke="var(--white)" fill="none" stroke-width="1.700" stroke-linejoin="round"><path d="M10 124l24-8 20 10 26-14 30 12 26-8 28 14 36-10"/><path d="M54 126l-8 22M110 124l10 24M34 116l-6-10M80 112l6-12M136 116l8-14M164 130l-6 18M164 130l20 10"/></g>
    ${shape("M12 132l8-16 10 6 4 14z", "foam")}${shape("M20 116l10 6 4 14h-8z", "shade")}${shape("M172 136l6-20 12 8 6 14z", "foam")}${shape("M178 116l12 8 6 14h-8z", "shade")}${shape("M150 142l4-10 8 4 2 8z", "foam")}
    ${neuBlock(64, 106, 42, 24, "trunk", .2)}${range(4).map(i => rect(64, 86 + i * 5.500, 42, 1.200, "rockD")).join("")}${neuGiebel(59, 83, 52, 17, "white")}${[[70, "lamp"], [90, "lamp"]].map(([x, c]) => rect(x - 1.500, 88, 11, 11, "white") + rect(x, 89.500, 8, 8, c) + rect(x + 3.500, 89.500, 1, 8, "white")).join("")}${rect(82, 92, 6, 14, "accent")}${rect(96, 62, 6, 12, "brick")}<g ${f("white")} opacity=".9"><circle cx="100" cy="57" r="3.500"/><circle cx="105" cy="50" r="4.500"/></g>
    ${rect(66, 127, 34, 2.600, "accent", 'rx="1.300"')}${rect(70, 120, 2, 8, "accent")}${rect(92, 120, 2, 8, "accent")}${rect(66, 116, 32, 5, "trunk", 'rx="1.500"')}${shape("M66 120q-5-4-3-9l5 5z", "trunk")}
    ${shape("M118 140q0-8 8-8 9 0 12 5 4 1 3 4-12 3-23-1z", "rockD")}${shape("M121 133q-1-7 5-8 6 1 5 8z", "rockD")}<circle cx="124.500" cy="129" r="1" ${f("dark")}/><circle cx="128.500" cy="129" r="1" ${f("dark")}/><circle cx="126.500" cy="131" r="1.100" ${f("dark")}/>`,
});
Object.assign(TRAVELLERS, {
  /* Schwarzer Springer im Schlitten: Schlitten vom Abgelehnten Damengambit, blau */
  springerSchlitten: TRAVELLERS.dameSchlitten ? (s => s.slice(0, s.indexOf('<g transform="translate(0 3)">')) + neuFigur("springer", -4, 4, { dark: true, s: .96 }) + s.slice(s.indexOf('<path d="M-33 -18')).replace("#d62828", "#2f86e0"))(TRAVELLERS.dameSchlitten) : "",
});
