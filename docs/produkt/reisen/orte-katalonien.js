/* Orte der Katalanischen Reise. Bauteile: zeichnungen.js, orte-sueditalien.js, orte-neu-bauteile.js */
/** Schlanker, durchbrochener Spindelturm der Sagrada Família. */
const katalonienTurm = (cx, base, w, h, tip = "w1") => {
  const top = base - h;
  return shape(`M${cx - w / 2} ${base}V${n1(top + h * .5)}Q${n1(cx - w / 2)} ${n1(top + h * .2)} ${cx - 1.6} ${top}h3.200Q${n1(cx + w / 2)} ${n1(top + h * .2)} ${n1(cx + w / 2)} ${n1(top + h * .5)}V${base}z`, "stone")
    + shape(`M${cx + 1.600} ${top}Q${n1(cx + w / 2)} ${n1(top + h * .2)} ${n1(cx + w / 2)} ${n1(top + h * .5)}V${base}H${n1(cx + w * .2)}V${n1(top + h * .45)}Q${n1(cx + w * .2)} ${n1(top + h * .2)} ${cx + 1.600} ${top}z`, "shade")
    + range(Math.floor(h / 9)).map(i => { const y = top + 13 + i * 8, q = Math.min(1, (i + 2) / 5); return rect(cx - w * .24 * q - .8, y, 2, 5, "open", 'rx="1"') + rect(cx + w * .2 * q - 1.200, y, 2, 5, "open", 'rx="1"'); }).join("")
    + shape(`M${cx - 2.600} ${top + 1}l1.400-8h2.400l1.400 8z`, tip) + `<circle cx="${cx}" cy="${top - 8}" r="2.600" ${f("gold")}/>`;
};
Object.assign(ART, {
  barcelona: () => `
    ${houses([[0, 138, 22, 48, "w1"], [22, 138, 20, 58, "w4"], [158, 138, 20, 56, "w5"], [178, 138, 22, 46, "w2"]], i => ({ roof: "flat", cols: 2, door: i % 2 }))}
    ${katalonienTurm(100, 92, 24, 82, "w1")}${katalonienTurm(80, 100, 16, 70, "w5")}${katalonienTurm(120, 100, 16, 70, "w5")}
    ${katalonienTurm(56, 138, 17, 108, "accent")}${katalonienTurm(144, 138, 17, 108, "accent")}
    ${katalonienTurm(72, 138, 17, 118, "w1")}${katalonienTurm(128, 138, 17, 118, "w1")}
    ${shape("M62 138V100L100 62L138 100V138z", "stone")}${shape("M100 62L138 100V138H124V98z", "shade")}
    ${shape("M100 66l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z", "gold")}<circle cx="100" cy="101" r="9" ${f("stoneD")}/><circle cx="100" cy="101" r="6.500" ${f("win")}/>${range(6).map(i => `<path d="M100 101L${n1(100 + 6.5 * Math.cos(i * 1.047))} ${n1(101 + 6.5 * Math.sin(i * 1.047))}" stroke="var(--stone)" stroke-width="1.100"/>`).join("")}
    ${[[68, 15, 27], [90, 20, 24], [117, 15, 27]].map(([x, w, h]) => shape(`M${x} 138V${138 - h * .5}Q${x + w * .1} ${138 - h * .9} ${x + w / 2} ${138 - h}Q${x + w * .9} ${138 - h * .9} ${x + w} ${138 - h * .5}V138z`, "stoneD") + shape(`M${x + 3} 138V${138 - h * .45}Q${x + w * .2} ${138 - h * .75} ${x + w / 2} ${138 - h + 4}Q${x + w * .8} ${138 - h * .75} ${x + w - 3} ${138 - h * .45}V138z`, "open")).join("")}
    ${rect(0, 137, 200, 11, "stoneD")}${rect(0, 137, 200, 2, "w3")}
    ${[28, 46, 154, 172].map(x => neuBaum(x, 146, 8, 12)).join("")}${neuPalme(10, 147, 34)}${neuPalme(191, 147, 34)}`,

  tossa: () => `
    ${shape("M44 132Q50 84 88 70T160 58T200 70V140H40z", "rock")}${shape("M62 100l16-10 4 44H52zM104 92l20 4 4 38H98zM150 88l18-4 8 48h-30z", "rockD")}
    ${shape("M60 92Q90 66 130 64T200 64V86Q150 78 120 86T60 100z", "leaf")}
    ${houses([[112, 62, 18, 20, "w3"], [150, 60, 18, 20, "white"]], () => ({ rows: 1, door: false }))}
    ${shape("M66 92L96 74L140 68L186 66V86L140 88L98 94L66 110z", "stone")}${shape("M140 68L186 66V86L140 88z", "shade")}
    ${range(5).map(i => rect(70 + i * 5.600, 85 - i * 3.300, 3.600, 6, "stone")).join("")}${range(11).map(i => rect(101 + i * 7.700, 69 - i * .55, 4.400, 6, "stone")).join("")}
    ${[[58, 118, 22, 50], [92, 102, 22, 52], [134, 94, 22, 48], [176, 92, 24, 52]].map(([x, b, w, h]) => neuBlock(x, b, w, h, "w3", .32) + rect(x - 1.500, b - h, w + 3, 3, "stoneD") + crenels(x - 1, b - h, 4, (w - 1) / 3.500, 4.400, "w3") + rect(x + w / 2 - 2, b - h + 14, 4, 9, "open", 'rx="2"')).join("")}
    ${neuFahne(103, 45, 16)}${[[86, 120, 9], [122, 112, 10], [166, 108, 10]].map(([x, b, r]) => bush(x, b, r)).join("")}${pine(74, 128, 32, 12)}${pine(190, 122, 40, 13)}
    ${shape("M0 130Q40 122 92 128T200 124V148H0z", "sea")}${shape("M84 148Q104 126 200 128V148z", "w1")}${shape("M84 148Q104 126 200 128v3Q108 130 92 148z", "foam")}
    ${parasol(134, 144, 9)}${parasol(160, 142, 9)}${parasol(184, 145, 9)}${rect(142, 143, 9, 2, "accent")}${rect(168, 142, 9, 2, "sea")}
    ${[[8, 138], [34, 134], [60, 142]].map(([x, y]) => rect(x, y, 16, 1.400, "foam", 'rx=".7"')).join("")}${smallBoat(22, 143, "accent")}${smallBoat(54, 138, "w5")}`,

  cadaques: () => `
    ${shape("M0 92Q36 60 82 66T150 52T200 66V140H0z", "hill")}${shape("M0 110Q50 86 100 92T200 86V140H0z", "leaf")}
    ${neuBlock(74, 82, 54, 32, "white", .2)}${neuGiebel(70, 51, 62, 12)}${neuBlock(110, 82, 19, 56, "white", .3)}${rect(108, 24, 23, 3, "stoneD")}${arches(113, 40, 2, 7.500, 5, 11)}${neuHelm(119.500, 24, 21, 12, "roof")}${neuKnauf(119.500, 13, 6)}<circle cx="91" cy="62" r="4.500" ${f("win")}/>${arch(86, 82, 10, 14)}
    ${houses([[8, 106, 22, 26, "white"], [30, 100, 22, 28, "w3"], [52, 96, 22, 26, "white"], [74, 96, 20, 22, "white"], [94, 97, 20, 26, "w3"], [114, 97, 20, 22, "white"], [134, 98, 22, 28, "white"], [156, 102, 22, 26, "w3"], [178, 106, 20, 26, "white"]], i => ({ roof: i % 3 === 1 ? "flat" : "gable", door: false, rows: 1 }))}
    ${houses([[0, 124, 22, 32, "white"], [22, 122, 22, 28, "white"], [44, 120, 21, 34, "w3"], [65, 120, 22, 28, "white"], [87, 120, 22, 34, "white"], [109, 120, 21, 28, "white"], [130, 121, 22, 33, "w3"], [152, 122, 22, 28, "white"], [174, 124, 26, 33, "white"]], i => ({ roof: i % 2 ? "flat" : "gable" }))}
    ${[4, 48, 92, 156].map(x => rect(x + 3, 109, 13, 3, "sea")).join("")}${[30, 72, 136, 180].map(x => `<circle cx="${x}" cy="110" r="3" ${f("w4")}/><circle cx="${x + 4}" cy="107" r="3" ${f("accent")}/><circle cx="${x - 2}" cy="106" r="2.500" ${f("w4")}/>`).join("")}
    ${rect(0, 122, 200, 7, "stoneD")}${rect(0, 122, 200, 2, "w3")}${shape("M0 129Q60 126 100 130T200 128V148H0z", "w1")}${shape("M0 134Q60 130 110 135T200 132V148H0z", "sea")}
    ${[[10, 138], [70, 141], [120, 138], [170, 143], [40, 145]].map(([x, y]) => rect(x, y, 18, 1.400, "foam", 'rx=".7"')).join("")}
    ${smallBoat(26, 142, "w1")}${smallBoat(92, 144, "accent")}${smallBoat(146, 141, "w5")}${shape("M60 131h20q-2 5-6 5h-8q-4 0-6-5z", "copper")}${rect(61, 130, 18, 1.500, "white")}`,
});
