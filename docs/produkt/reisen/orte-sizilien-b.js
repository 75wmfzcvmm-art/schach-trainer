/* Orte auf Sizilien (Teil B): Noto, Syrakus, Catania. Bauteile: zeichnungen.js & orte-sueditalien.js */

/** Palme mit leicht geschwungenem Stamm und gefiederter Krone. */
function sizilienbPalm(x, base, h = 62, dir = 1) {
  const tx = x + dir * 5;
  const ty = base - h;
  const trunk = shape(
    `M${n1(x - 2.4)} ${n1(base)}Q${n1(x + dir * 1.5)} ${n1(base - h * 0.5)} ${n1(tx - 1.2)} ${n1(ty)}h2.4Q${n1(x + dir * 1.5 + 2.2)} ${n1(base - h * 0.5)} ${n1(x + 2.4)} ${n1(base)}z`,
    "trunk"
  );
  const frond = (dx, dy, c) => {
    const mx = tx + dx * 0.55;
    const my = ty + dy * 0.35 - 5;
    return shape(`M${n1(tx)} ${n1(ty)}Q${n1(mx)} ${n1(my)} ${n1(tx + dx)} ${n1(ty + dy)}Q${n1(mx)} ${n1(my + 4.5)} ${n1(tx)} ${n1(ty)}z`, c);
  };
  const back = frond(-16, -6, "green") + frond(16, -6, "green") + frond(-4, -15, "green") + frond(6, -15, "green");
  const front = frond(-17, 5, "leaf") + frond(17, 5, "leaf") + frond(-11, -12, "leaf") + frond(12, -12, "leaf") + frond(0, -17, "leaf");
  return trunk + back + front + `<circle cx="${n1(tx)}" cy="${n1(ty + 1)}" r="2.2" ${f("trunk")}/>`;
}

/** Reihe klassischer Säulen mit Basis und Kapitell. */
const sizilienbCols = (xs, top, h, w = 3.2, c = "white", cap = "stoneD") =>
  xs.map(x => rect(x - w / 2, top, w, h, c) + rect(x - w / 2 - 0.8, top, w + 1.6, 2.2, cap) + rect(x - w / 2 - 0.9, top + h - 2.2, w + 1.8, 2.2, cap)).join("");

Object.assign(ART, {
  noto: () => {
    const stairSteps = (yTop, x0, w0, steps, stepH, grow) => range(steps).map(i => {
      const y = yTop + i * stepH;
      const x = x0 - i * grow;
      const w = w0 + i * 2 * grow;
      return rect(x, y, w, stepH + 0.5, i % 2 ? "stone" : "stoneD");
    }).join("");
    return `
    ${shape("M0 148C18 126 42 122 66 124H134C158 122 182 126 200 148z", "hill")}
    ${rect(78, 30, 44, 28, "stone")}${rect(108, 30, 14, 28, "shade")}${arches(83, 52, 4, 9.5, 5.5, 13, "win")}
    ${shape("M77 31C77 14 87 9 100 9C113 9 123 14 123 31z", "stone")}${shape("M104 9.5C114 11 123 16 123 31H104C107 20 107 13 104 9.5z", "shade")}
    ${rect(75, 29, 50, 3, "w1")}${rect(95, 5, 10, 5, "stone")}${shape("M94 5L100 2L106 5z", "w1")}${rect(99.3, 1.5, 1.4, 2, "gold")}
    ${rect(38, 42, 20, 44, "stone")}${rect(52, 42, 6, 44, "shade")}${rect(142, 42, 20, 44, "stone")}${rect(156, 42, 6, 44, "shade")}
    ${[48, 152].map(cx =>
      rect(cx - 11, 41, 22, 3, "w1")
      + rect(cx - 11, 61, 22, 2.5, "stoneD")
      + arch(cx - 4, 59, 8, 13, "open")
      + `<circle cx="${cx}" cy="51" r="2.2" ${f("gold")}/>`
      + rect(cx - 2.5, 67, 5, 8, "win", 'rx=".8"')
      + shape(`M${cx - 8} 41Q${cx - 7} 31 ${cx} 27Q${cx + 7} 31 ${cx + 8} 41z`, "w1")
      + `<circle cx="${cx}" cy="25.5" r="1.8" ${f("gold")}/>`
    ).join("")}
    ${shape("M58 84C60 70 67 63 73 61V84z", "w1")}${shape("M142 84C140 70 133 63 127 61V84z", "w1")}
    ${rect(72, 54, 56, 30, "stone")}${rect(118, 54, 10, 30, "shade")}
    ${sizilienbCols([76, 87, 113, 124], 56, 26, 3, "w1", "stoneD")}
    ${arch(95, 80, 10, 18, "win")}${rect(79, 64, 5, 9, "win", 'rx=".6"')}${rect(116, 64, 5, 9, "win", 'rx=".6"')}
    ${shape("M69 54L100 41L131 54z", "stone")}${shape("M76 52L100 44L124 52z", "w1")}${rect(99.3, 35, 1.4, 6, "gold")}
    ${rect(38, 84, 124, 33, "stone")}${rect(152, 84, 10, 33, "shade")}${rect(36, 82, 128, 3.5, "w1")}
    ${sizilienbCols([44, 56, 74, 86, 114, 126, 144, 156], 85.5, 31.5, 3.2, "w1", "stoneD")}
    ${arch(94, 117, 12, 22, "open")}${arch(47, 117, 6.5, 15, "open")}${arch(146.5, 117, 6.5, 15, "open")}
    ${rect(62, 95, 5, 9, "win", 'rx=".6"')}${rect(133, 95, 5, 9, "win", 'rx=".6"')}
    ${rect(34, 117, 132, 4, "w1")}
    ${stairSteps(121, 34, 132, 5, 2.7, 2.2)}
    ${rect(23, 134, 154, 3, "w1")}
    ${stairSteps(137, 23, 154, 4, 2.8, 2.8)}
    ${rect(30, 120, 5, 14, "stone")}${rect(165, 120, 5, 14, "stone")}
    ${rect(18, 134, 6, 14, "stone")}${rect(176, 134, 6, 14, "stone")}
    ${rect(0, 147, 200, 3, "stoneD")}
    ${sizilienbPalm(14, 148, 66, -1)}
    ${sizilienbPalm(186, 148, 66, 1)}
  `;
  },

  syrakus: () => `
    ${rect(4, 100, 22, 24, "w4")}${rect(21, 100, 5, 24, "shade")}${rect(3, 97, 24, 3.5, "roof", 'rx=".8"')}${rect(8, 105, 4, 7, "win", 'rx=".6"')}${rect(16, 105, 4, 7, "win", 'rx=".6"')}
    ${house(24, 123, 24, 42, "w1", { roof: "gable", cols: 2, door: false })}
    ${house(132, 123, 22, 44, "w3", { roof: "flat", cols: 2, door: false })}
    ${house(154, 123, 22, 36, "w2", { roof: "gable", cols: 2, door: false })}
    ${house(176, 123, 21, 30, "w5", { roof: "flat", cols: 2, door: false })}
    ${[31, 138, 160, 181].map((x, i) => rect(x, 101 + (i % 2) * 5, 10, 1.8, "dark") + range(4).map(j => rect(x + j * 3, 101 + (i % 2) * 5, 0.9, 5, "dark")).join("")).join("")}
    ${shape("M48 68C52 57 60 52 67 51V68z", "white")}${shape("M132 68C128 57 120 52 113 51V68z", "white")}
    ${rect(66, 33, 48, 35, "white")}${rect(104, 33, 10, 35, "shade")}
    ${sizilienbCols([71, 82, 98, 109], 35, 31, 3, "white", "stoneD")}
    ${arch(85.5, 62, 9, 17, "win")}${rect(74, 44, 4, 8, "win", 'rx=".6"')}${rect(102, 44, 4, 8, "win", 'rx=".6"')}
    ${shape("M62 33L90 12L118 33z", "white")}${shape("M70 31L90 17L110 31z", "stone")}${rect(89.3, 2, 1.4, 10, "gold")}${rect(86, 5, 8, 1.4, "gold")}
    ${rect(47, 67, 86, 56, "white")}${rect(121, 67, 12, 56, "shade")}${rect(45, 65, 90, 4, "stoneD")}
    ${sizilienbCols([52, 66, 80, 100, 114, 128], 69, 51, 3.6, "white", "stoneD")}
    ${arch(84, 121, 12, 26, "open")}${arch(56.5, 117, 5.5, 15, "open")}${arch(118, 117, 5.5, 15, "open")}
    ${rect(71, 79, 5, 9, "win", 'rx=".6"')}${rect(104, 79, 5, 9, "win", 'rx=".6"')}
    ${rect(0, 121, 200, 27, "stone")}${rect(0, 119, 200, 3.5, "stoneD")}${rect(0, 144, 200, 5, "stoneD")}
    ${arches(8, 144, 9, 21, 13, 18, "open")}
    ${range(9).map(i => rect(19.5 + i * 21, 123, 2.5, 21, "shade")).join("")}
    ${smallBoat(36, 150, "accent")}
    ${smallBoat(138, 151, "w1")}
  `,

  catania: () => `
    ${shape("M0 148V106L34 86L68 58L112 24L138 11L152 14L166 11L200 54V148z", "rockD")}
    ${shape("M0 148V106L34 86L68 58L112 24L138 11L146 28L124 52L96 86L56 116L18 148z", "rock")}
    ${shape("M102 32L112 24L138 11L152 14L166 11L183 32L171 39L161 31L149 42L139 30L125 41L114 32z", "white")}
    ${shape("M152 14L166 11L183 32L171 39L161 31L151 40L148 26z", "shade")}
    <g ${f("white")} opacity=".85"><circle cx="151" cy="10" r="4.5"/><circle cx="157" cy="6" r="5.5"/><circle cx="166" cy="4" r="4"/></g>
    ${rect(66, 56, 68, 22, "white")}${rect(66, 56, 68, 22, "shade")}
    ${shape("M74 56C74 37 85 32 100 32C115 32 126 37 126 56z", "white")}${shape("M74 56C74 37 85 32 100 32C115 32 126 37 126 56z", "shade")}
    ${shape("M103 32.5C114 34 126 40 126 56H103z", "shade")}
    ${rect(71, 54, 58, 3, "white")}${rect(96, 26, 8, 6, "white")}${shape("M95 26L100 22L105 26z", "stoneD")}
    ${rect(64, 70, 72, 28, "white")}${rect(64, 70, 72, 28, "shade")}${rect(124, 70, 12, 28, "shade")}
    ${shape("M62 70L100 57L138 70z", "white")}${shape("M72 68L100 59L128 68z", "stoneD")}
    ${sizilienbCols([69, 80, 120, 131], 72, 24, 3, "white", "rockD")}
    ${rect(16, 98, 168, 42, "white")}${rect(16, 98, 168, 42, "shade")}${rect(168, 98, 16, 42, "shade")}
    ${rect(14, 96, 172, 3.5, "white")}
    ${sizilienbCols([22, 37, 52, 68, 82, 118, 132, 148, 163, 178], 99.5, 38, 3, "white", "rockD")}
    ${[28, 43, 59, 139, 154, 169].map(x => rect(x, 108, 4.5, 9, "win", 'rx=".6"') + rect(x, 124, 4.5, 10, "open", 'rx=".6"')).join("")}
    ${rect(0, 138, 200, 12, "stoneD")}${rect(0, 146, 200, 4, "stone")}
    ${rect(66, 140, 68, 8, "white")}${rect(112, 140, 22, 8, "shade")}${rect(64, 138, 72, 3, "stoneD")}
    ${rect(76, 135, 48, 5, "white")}${rect(108, 135, 16, 5, "shade")}
    ${rect(83, 114, 34, 22, "white")}${rect(107, 114, 10, 22, "shade")}${rect(80, 112, 40, 3, "stoneD")}${rect(80, 133, 40, 3, "stoneD")}
    ${rect(88, 118, 24, 12, "stone")}${rect(104, 118, 8, 12, "shade")}
    ${rect(91, 102, 4, 10, "rockD")}${rect(104, 102, 4, 10, "rockD")}
    ${shape("M85 95C85 87 92 85 101 85C110 85 115 89 115 97C115 103 111 105 106 105H92C87 105 85 101 85 95z", "dark")}
    ${rect(87, 101, 4.5, 11, "dark")}${rect(94, 102, 4.5, 10, "dark")}${rect(101, 102, 4.5, 10, "dark")}${rect(108, 101, 4.5, 11, "dark")}
    ${shape("M114 93L117 102L115 102L113 94z", "dark")}
    ${shape("M77 92C77 86 83 84 89 87V97C83 99 77 97 77 92z", "dark")}
    ${shape("M85 88C89 87 92 90 91 95C88 97 84 95 85 88z", "rockD")}
    ${shape("M78 94Q72 99 73 107Q75 111 78 108Q76 107 76 103Q76 99 80 96z", "dark")}
    ${shape("M81 96Q75 99 71 95Q74 100 82 98z", "white")}<circle cx="81.5" cy="90" r="1" ${f("white")}/>
    ${shape("M92 85H107L108 94L100 96L92 94z", "white")}${rect(94, 92, 12, 1.5, "accent")}
    ${rect(95.5, 80, 9, 5, "stone")}${rect(101.5, 80, 3, 5, "shade")}
    ${shape("M96.5 80L98.4 30H101.6L103.5 80z", "stone")}${shape("M100 80V30H101.6L103.5 80z", "shade")}
    ${shape("M98.4 30L100 24L101.6 30z", "stone")}<circle cx="100" cy="22" r="1.8" ${f("gold")}/>${rect(99.4, 17, 1.2, 4, "gold")}${rect(97.8, 18.4, 4.4, 1.1, "gold")}
  `,
});
