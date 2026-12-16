/* Orte der Reise durch Mitteleuropa und der Bauer als Reisender. */
const slawischTanne = (x, base, h, color = "green") =>
  rect(x - 1.5, base - h * .23, 3, h * .23, "trunk")
  + shape(`M${x} ${base - h}L${x - h * .20} ${base - h * .57}h${h * .12}L${x - h * .28} ${base - h * .20}h${h * .19}L${x} ${base}l${h * .28} ${-h * .20}h${-h * .19}l${h * .20} ${-h * .37}h${-h * .12}z`, color);
/** Gebirge: R = [[x, y, Gipfel?]] von x=0 bis x=200. Fels, Schneekappen entlang der Kontur, Schatten auf Schnee. */
const slawischGebirge = (R, bottom) => {
  const top = R.map(([x, y]) => `${x} ${y}`).join("L");
  const snowBack = [...R].reverse().map(([x, y, p], i) => `${x > 0 && x < 200 ? x + (i % 2 ? 4 : -4) : x} ${y + (p ? 22 : 9)}`).join("L");
  const shades = R.map(([x, y, p], i) => p && R[i + 1] ? `M${x} ${y}L${R[i + 1][0]} ${R[i + 1][1]}L${x + 3} ${y + 22}z` : "").join("");
  return shape(`M0 ${bottom}L${top}L200 ${bottom}z`, "rock") + shape(`M${top}L${snowBack}z`, "white") + shape(shades, "shade");
};
/** Kleiner Rundturm mit Spitzdach, auf dem Dach nur als Zierde. */
const slawischZinne = (x, y, n, step) => range(n).map(i => rect(x + i * step, y - 3, step * .55, 4, "stone")).join("");
const slawischDrache = () => `<g stroke="var(--dark)" stroke-width="1" stroke-linejoin="round">
  ${shape("M27 70L17 47Q16 55 11 58Q18 59 15 66Q21 62 22 68Q24 66 27 70z", "green")}
  <path d="M22 83Q9 84 10 76Q11 69 18 71Q22 74 17 77" fill="none" stroke="var(--dark)" stroke-width="6.500" stroke-linecap="round"/>
  <path d="M22 83Q9 84 10 76Q11 69 18 71Q22 74 17 77" fill="none" stroke="var(--copper)" stroke-width="4.500" stroke-linecap="round"/>
  ${shape("M14 84Q13 75 21 71Q31 68 36 75L38 84z", "copper")}${`<ellipse cx="21.500" cy="78" rx="7" ry="5.500" ${f("green")} stroke="none"/>`}
  ${rect(12, 82, 14, 2.5, "copper", 'rx="1.200"')}${rect(30, 82, 11, 2.5, "copper", 'rx="1.200"')}${shape("M31 84Q34 77 38 77V84z", "gold", 'stroke="none"')}
  <path d="M30 72Q25 66 31 63Q38 61 35 57" fill="none" stroke="var(--dark)" stroke-width="7.500" stroke-linecap="round"/>
  <path d="M30 72Q25 66 31 63Q38 61 35 57" fill="none" stroke="var(--copper)" stroke-width="5.500" stroke-linecap="round"/>
  ${shape("M19 73l1.500-5 2.500 4zM25 69.500l1-5 3 3zM25.500 65.500l-1-5 4 3z", "gold")}
  ${shape("M32 53L27 47L35 51zM35 52L33 45L38 50z", "gold")}
  ${shape("M31 56Q33 51 40 52L47 54Q48 57 44 58L40 59Q37 62 33 60z", "copper")}
  ${shape("M47 57l5 1-5 2z", "accent", 'stroke="none"')}<circle cx="40.500" cy="55" r="1.200" ${f("white")} stroke="none"/><circle cx="41" cy="55.200" r=".5" ${f("dark")} stroke="none"/>
</g>`;
/** Pletna-Boot von Bled. */
const slawischPletna = x => `
  <path d="M${x} 141q22 4 44 0" fill="none" stroke="var(--foam)" stroke-width="1.500" stroke-linecap="round"/>
  ${shape(`M${x - 2} 138L${x + 8} 147H${x + 34}L${x + 46} 138Q${x + 22} 142 ${x - 2} 138z`, "w2")}${shape(`M${x - 2} 138Q${x + 22} 142 ${x + 46} 138l-1 2Q${x + 22} 144 ${x - 1} 140z`, "dark")}
  ${rect(x + 7, 126, 1.400, 12, "trunk")}${rect(x + 27, 126, 1.400, 12, "trunk")}
  ${shape(`M${x + 3} 126H${x + 33}L${x + 36} 131H${x}z`, "accent")}${shape(`M${x + 12} 126H${x + 18}L${x + 19} 131H${x + 11}zM${x + 24} 126H${x + 30}L${x + 31} 131H${x + 23}z`, "white")}
  ${rect(x + 9, 134, 16, 2.500, "trunk")}
  ${shape(`M${x + 38} 138L${x + 40} 127L${x + 43} 138z`, "dark")}<circle cx="${x + 40.500}" cy="124.500" r="2.600" ${f("dark")}/>${`<path d="M${x + 43} 128L${x + 52} 147" stroke="var(--trunk)" stroke-width="1.400" stroke-linecap="round"/>`}`;

Object.assign(ART, {
  prag: () => {
    const turm = x => shape(`M${x} 26L${x + 5} 4L${x + 10} 26z`, "rockD") + shape(`M${x + 5} 4L${x + 10} 26H${x + 5}z`, "dark")
      + rect(x, 25, 10, 36, "rockD") + rect(x + 6.500, 25, 3.500, 36, "dark") + rect(x - 1, 23.500, 12, 3, "stoneD")
      + arch(x + 3, 46, 4, 11, "win") + arch(x + 3, 36, 4, 8, "win");
    const statue = (x, i) => rect(x - 3.500, 94, 7, 6, "stone")
      + shape(`M${x - 3} 94L${x - 2} 88Q${x} 86.500 ${x + 2} 88L${x + 3} 94z`, "dark") + `<circle cx="${x}" cy="85" r="2.300" ${f("dark")}/>`
      + (i % 2 ? rect(x - .6, 76, 1.200, 5, "dark") + rect(x - 2, 77.400, 4, 1.200, "dark") : `<circle cx="${x}" cy="85" r="4" fill="none" stroke="var(--gold)" stroke-width="1"/>`)
      + (i % 3 === 0 ? rect(x + 2, 87, 1.200, 7, "dark") : "");
    const haus = (cx, c) => rect(cx - 5, 125, 10, 7, c) + shape(`M${cx - 6.500} 125.500L${cx} 119.500L${cx + 6.500} 125.500z`, "roof") + rect(cx - 1, 127, 2, 3, "win");
    const arche = i => `M${3 + i * 40} 148v-11a17 17 0 0 1 34 0v11z`;
    return `
      ${shape("M54 132C64 108 72 86 84 78Q140 74 200 72V132z", "hill")}
      ${slawischTanne(68, 116, 22, "green")}${slawischTanne(78, 108, 17, "leaf")}
      ${shape("M107 34L113 22H139L145 34z", "rockD")}${rect(108, 32, 36, 26, "stone")}${rect(136, 32, 8, 26, "shade")}
      ${[110, 118, 126, 134, 142].map(x => rect(x - 1, 30, 2.400, 28, "stoneD") + shape(`M${x - 1.600} 30l2.800-6 2.800 6z`, "rockD")).join("")}
      ${[113.200, 121.200, 129.200, 137.200].map(x => arch(x, 52, 3.600, 15, "win")).join("")}
      ${rect(125, 12, 1.600, 11, "rockD")}${shape("M124 13l1.800-8 1.800 8z", "rockD")}
      ${turm(98)}${turm(144)}
      ${shape("M81 61L90 52H190L199 61z", "roof")}${rect(84, 58, 112, 19, "w3")}${rect(180, 58, 16, 19, "shade")}
      ${rect(84, 44, 11, 33, "w3")}${shape("M82 45L89.500 31L97 45z", "roof")}${arch(87, 62, 4.500, 9, "win")}
      ${rect(164, 42, 14, 35, "w3")}${rect(172, 42, 6, 35, "shade")}${shape("M162 43L171 29L180 43z", "roof")}${arch(168, 62, 4.500, 9, "win")}
      ${range(8).map(i => rect(99 + i * 8.500, 62, 3.200, 5.500, "win", 'rx=".6"') + rect(99 + i * 8.500, 70, 3.200, 5, "win", 'rx=".6"')).join("")}
      ${[182, 190].map(x => rect(x, 62, 3.200, 5.500, "win", 'rx=".6"') + rect(x, 70, 3.200, 5, "win", 'rx=".6"')).join("")}
      ${rect(84, 56.500, 112, 1.500, "stoneD")}${rect(84, 74, 112, 3, "stoneD")}
      ${rect(0, 118, 200, 14, "leaf")}${rect(0, 128, 200, 20, "sea")}
      ${haus(20, "w1")}${haus(60, "w4")}${haus(100, "w3")}${haus(140, "w2")}${haus(180, "w5")}
      ${[0, 1, 2, 3, 4].map(i => `<path d="M${10 + i * 40} 139q5-2 10 0t10 0M${14 + i * 40} 144q5-2 10 0t8 0" fill="none" stroke="var(--foam)" stroke-width="1.200" stroke-linecap="round"/>`).join("")}
      <path d="M0 114H200V148H0z${range(5).map(arche).join("")}" ${f("stone")} fill-rule="evenodd"/>
      ${rect(0, 104, 200, 10, "stone")}${rect(0, 112, 200, 2, "stoneD")}${rect(0, 114, 200, 1.500, "stoneD")}
      ${range(5).map(i => `<path d="${arche(i)}" fill="none" stroke="var(--stoneD)" stroke-width="2.200"/>`).join("")}
      ${rect(0, 100, 200, 4, "stoneD")}${range(25).map(i => rect(2 + i * 8, 101, 3, 2, "stone")).join("")}
      ${[57, 84, 111, 138, 165, 191].map(statue).join("")}
      ${rect(12, 50, 32, 54, "stoneD")}${rect(35, 50, 9, 54, "shade")}${rect(12, 50, 3, 54, "stone")}${rect(41, 50, 3, 54, "stone")}
      ${rect(10, 49, 36, 3.500, "stone")}${rect(12, 62, 32, 2.500, "stone")}${arch(17, 60, 4.500, 8, "win")}${arch(34.500, 60, 4.500, 8, "win")}
      ${shape("M18 104V84Q18 74 28 66Q38 74 38 84V104z", "stone")}${shape("M20.500 104V85Q20.500 77 28 70.500Q35.500 77 35.500 85V104z", "open")}
      ${rect(26.800, 74, 2.400, 30, "stoneD")}
      ${shape("M6 52L28 16L50 52z", "rockD")}${shape("M28 16L50 52H28z", "dark")}${`<circle cx="28" cy="15" r="2" ${f("gold")}/>`}
      ${[[7, 11, 43], [42, 46, 43]].map(([a, b, y]) => rect(a, y, 6, 10, "stone") + shape(`M${a - 1} ${y}L${a + 3} ${y - 10}L${a + 7} ${y}z`, "rockD") + `<circle cx="${a + 3}" cy="${y - 11}" r="1.100" ${f("gold")}/>`).join("")}
      ${[[19, 45], [33, 45]].map(([a, y]) => rect(a, y, 4.500, 7, "stone") + shape(`M${a - 1} ${y}L${a + 2.250} ${y - 8}L${a + 5.500} ${y}z`, "stoneD")).join("")}`;
  },

  krakau: () => {
    const turm = (x, top, w) => rect(x, top, w, 146 - top, "brick") + rect(x + w * .74, top, w * .26, 146 - top, "shade")
      + range(Math.floor((140 - top - 24) / 9)).map(i => rect(x + 1, top + 24 + i * 9, w - 2, .8, "roof")).join("")
      + rect(x - 2, top, w + 4, 3, "stone");
    const schall = (x, base) => range(3).map(i => arch(x + 2 + i * 6.800, base, 4.600, 15, "win")).join("") + rect(x - 2, base, 28, 2.500, "stone");
    const spitze = (cx, y) => rect(cx - 1.600, y - 5, 3.200, 6, "stone") + shape(`M${cx - 3} ${y - 5}L${cx} ${y - 11}L${cx + 3} ${y - 5}z`, "roof");
    return `
      ${rect(14, 76, 76, 70, "brick")}${rect(82, 76, 8, 70, "shade")}${rect(14, 76, 76, 3, "stone")}
      ${[14, 83].map(x => rect(x, 82, 6, 64, "roof")).join("")}
      ${turm(22, 34, 24)}${schall(24, 64)}${rect(22, 76, 24, 2.500, "stone")}
      ${arch(26, 124, 5, 17, "win")}${arch(37, 124, 5, 17, "win")}${arch(26, 100, 5, 13, "win")}${arch(37, 100, 5, 13, "win")}
      ${shape("M20 36L34 12L48 36z", "roof")}${shape("M34 12L48 36H34z", "shade")}${rect(20, 34, 28, 3, "stone")}
      ${[[20.500, 24], [43.500, 24]].map(([x]) => rect(x, 25, 4, 10, "brick") + shape(`M${x - 1} 25L${x + 2} 16L${x + 5} 25z`, "roof") + `<circle cx="${x + 2}" cy="15" r="1.200" ${f("gold")}/>`).join("")}
      ${shape("M28 14L28 9L31 12L34 6L37 12L40 9L40 14z", "gold")}${rect(33.400, 2.500, 1.200, 4, "gold")}${`<circle cx="34" cy="3.500" r="1.800" ${f("gold")}/>`}
      ${turm(62, 48, 24)}${schall(64, 78)}${rect(62, 90, 24, 2.500, "stone")}
      ${arch(66, 124, 5, 17, "win")}${arch(77, 124, 5, 17, "win")}${arch(66, 106, 5, 13, "win")}${arch(77, 106, 5, 13, "win")}
      ${shape("M60 49C60 38 66 29 74 28C82 29 88 38 88 49z", "roof")}${shape("M74 28C82 29 88 38 88 49H74z", "shade")}${rect(58, 47, 32, 3.500, "stone")}${spitze(74, 29)}${`<circle cx="74" cy="17" r="1.600" ${f("gold")}/>`}
      ${shape("M46 80V68L54 52L62 68V80z", "brick")}${shape("M54 52L62 68V80H54z", "shade")}${shape("M44 69L54 50L64 69", "stone", 'fill="none" stroke="var(--stone)" stroke-width="1.600"')}${`<circle cx="54" cy="49" r="1.600" ${f("gold")}/>`}${`<circle cx="54" cy="68" r="2.600" ${f("win")}/>`}
      ${shape("M50.500 117V96Q50.500 88 54 84Q57.500 88 57.500 96V117z", "stone")}${shape("M52 117V96.500Q52 90 54 87Q56 90 56 96.500V117z", "win")}${rect(53.600, 90, .8, 27, "stone")}${rect(52, 100, 4, .8, "stone")}${rect(52, 108, 4, .8, "stone")}
      ${shape("M48 146V132Q48 123 54 119Q60 123 60 132V146z", "stone")}${shape("M50 146V133Q50 127 54 123.500Q58 127 58 133V146z", "open")}${rect(46, 144, 16, 2, "stone")}
      ${rect(92, 108, 106, 38, "w1")}${rect(184, 108, 14, 38, "shade")}
      ${rect(92, 104, 106, 5, "stoneD")}${rect(92, 92, 106, 12, "w1")}${rect(184, 92, 14, 12, "shade")}
      ${range(12).map(i => arch(95 + i * 8.600, 103, 4.600, 8, "w3")).join("")}
      ${range(13).map(i => rect(94 + i * 8, 88, 4, 4.500, "w1") + rect(95.500 + i * 8, 84.500, 1.200, 4, "w1") + `<circle cx="${96.100 + i * 8}" cy="83.500" r="2.200" ${f("w3")}/>`).join("")}
      ${rect(126, 78, 38, 14, "w1")}${rect(154, 78, 10, 14, "shade")}${shape("M126 78Q145 62 164 78z", "w1")}${shape("M154 70Q160 73 164 78H154z", "shade")}
      ${`<circle cx="145" cy="83" r="3.200" ${f("stoneD")}/><circle cx="145" cy="83" r="2.200" ${f("win")}/>`}${rect(143.800, 60, 2.400, 6, "w3")}${`<circle cx="145" cy="59" r="2.400" ${f("gold")}/>`}
      ${[126, 162].map(x => rect(x, 74, 2, 5, "w1") + `<circle cx="${x + 1}" cy="73" r="2.200" ${f("w3")}/>`).join("")}
      ${range(9).map(i => arch(95.800 + i * 11.200, 146, 8, 24, "open")).join("")}
      ${rect(90, 144, 110, 4, "stone")}${rect(0, 145, 90, 3, "stone")}`;
  },

  tatra: () => {
    const R = [[0, 86, 0], [14, 66, 1], [28, 78, 0], [54, 40, 1], [66, 54, 0], [92, 16, 1], [104, 30, 0], [122, 2, 1], [140, 26, 0], [156, 12, 1], [176, 50, 0], [188, 42, 1], [200, 60, 0]];
    const spiegel = `M0 117L${R.map(([x, y]) => `${x} ${n1(117 + (117 - y) * .22)}`).join("L")}L200 117z`;
    return `
      ${slawischGebirge(R, 122)}
      ${shape("M0 118Q22 106 44 112Q66 102 92 110Q120 102 146 110Q172 102 200 110V122H0z", "hill")}
      ${[8, 22, 40, 58, 80, 100, 124, 146, 168, 190].map((x, i) => slawischTanne(x, 116 - (i % 3) * 2, 16 + (i * 5) % 9, "green")).join("")}
      ${rect(0, 117, 200, 31, "sea")}${shape(spiegel, "rock", 'opacity=".3"')}
      ${[[56, 124], [150, 128], [24, 143], [174, 142], [100, 146]].map(([x, y]) => `<path d="M${x} ${y}q5-2 10 0t10 0" fill="none" stroke="var(--foam)" stroke-width="1.400" stroke-linecap="round"/>`).join("")}
      ${shape("M56 148Q70 134 104 132Q140 132 156 148z", "hill")}
      ${shape("M0 148V126Q14 122 26 134Q32 142 36 148z", "leaf")}${shape("M200 148V124Q188 120 174 134Q168 142 164 148z", "leaf")}
      ${slawischTanne(11, 138, 52, "green")}${slawischTanne(27, 144, 38, "leaf")}
      ${slawischTanne(184, 136, 56, "green")}${slawischTanne(171, 144, 40, "leaf")}${slawischTanne(158, 147, 30, "green")}
      ${slawischTanne(62, 141, 44, "green")}
      ${rect(118, 80, 8, 22, "stone")}${rect(123, 80, 3, 22, "shade")}${rect(117, 78, 10, 3, "stoneD")}
      <g ${f("white")} opacity=".85"><circle cx="122" cy="72" r="3"/><circle cx="126" cy="66" r="3.600"/><circle cx="131" cy="59" r="4.200"/></g>
      ${shape("M82 132V110L106 85L130 110V132z", "trunk")}${shape("M122 132V101.700L130 110V132z", "shade")}
      ${[114, 119, 124, 129].map(y => rect(82, y, 48, .8, "rockD")).join("")}
      ${shape("M74 114L106 76L138 114H131L106 85L81 114z", "roof")}${shape("M106 76L138 114H131L106 85z", "shade")}
      ${shape("M106 76L91.600 93.100L96 96.600L106 85L116 96.600L120.400 93.100z", "white")}
      <circle cx="106" cy="100" r="4.500" ${f("lamp")} stroke="var(--rockD)" stroke-width="1.200"/>
      ${rect(87, 116, 13, 11, "dark")}${rect(88.400, 117.400, 10.200, 8.200, "lamp")}${rect(93.200, 117.400, 1, 8.200, "dark")}${rect(86, 127, 15, 2, "stone")}
      ${arch(110.500, 132, 14, 21, "stone")}${arch(112, 132, 11, 19, "open")}
      ${rect(76, 132, 60, 8, "stoneD")}${rect(76, 132, 60, 2, "stone")}${[[79, 135], [92, 136], [105, 135], [118, 136], [126, 135]].map(([x, y]) => rect(x, y, 9, 3, "stone")).join("")}${rect(108, 138, 17, 2, "stone")}
      ${rect(137, 131, 14, 9, "trunk")}${[133.500, 136, 138].map(y => rect(137, y, 14, .8, "rockD")).join("")}${range(3).map(i => `<circle cx="${139 + i * 5}" cy="135.500" r="1.600" ${f("w1")}/>`).join("")}
      ${shape("M0 145Q48 141 96 145T200 143V148H0z", "green")}`;
  },

  ljubljana: () => {
    const turm = x0 => {
      const cx = x0 + 6;
      return rect(x0, 50, 12, 60, "w4") + rect(x0 + 8.500, 50, 3.500, 60, "shade") + rect(x0, 50, 2, 60, "white")
        + rect(x0 - 1.500, 50, 15, 3, "stone") + arch(x0 + 3.500, 68, 5, 13, "win") + arch(x0 + 4.500, 92, 3, 8, "win")
        + rect(cx - 3, 47, 6, 4, "stone")
        + shape(`M${cx - 5} 48C${cx - 12} 43 ${cx - 6} 36 ${cx} 31C${cx + 6} 36 ${cx + 12} 43 ${cx + 5} 48z`, "copper")
        + shape(`M${cx} 31C${cx + 6} 36 ${cx + 12} 43 ${cx + 5} 48H${cx}z`, "shade")
        + shape(`M${cx - 2.500} 33C${cx - 5} 30 ${cx - 2} 26 ${cx} 23C${cx + 2} 26 ${cx + 5} 30 ${cx + 2.500} 33z`, "copper")
        + rect(cx - .6, 14, 1.200, 10, "gold") + `<circle cx="${cx}" cy="14" r="1.800" ${f("gold")}/>`;
    };
    const sockel = x => rect(x - 1, 84, 32, 4, "stoneD") + rect(x, 88, 30, 20, "stone") + rect(x + 24, 88, 6, 20, "shade")
      + rect(x + 5, 92, 20, 10, "stoneD") + rect(x + 6.500, 93.500, 17, 7, "stone") + rect(x - 1, 104, 32, 4, "stoneD");
    return `
      ${shape("M0 84Q34 72 66 80Q100 84 120 68L128 64Q138 50 150 50H186Q196 52 200 66V118H0z", "hill")}${shape("M0 104Q50 96 100 102T200 94V118H0z", "leaf")}
      <g transform="translate(0 -10)">${rect(150, 48, 36, 12, "stone")}${slawischZinne(150, 48, 6, 6.500)}${rect(178, 48, 8, 12, "shade")}
      ${rect(152, 38, 9, 22, "stone")}${shape("M150.500 39L156.500 28L162.500 39z", "roof")}
      ${rect(170, 30, 12, 30, "stone")}${rect(177, 30, 5, 30, "shade")}${shape("M168 31L176 16L184 31z", "roof")}${arch(173, 46, 4, 8, "win")}${arch(165, 58, 6, 9, "open")}</g>
      ${slawischTanne(8, 100, 22, "green")}${slawischTanne(196, 96, 24, "green")}
      ${house(0, 110, 20, 32, "w2", { cols: 1, door: false })}${house(20, 110, 20, 26, "w3", { cols: 1, door: false })}${house(40, 110, 22, 34, "w1", { cols: 2, door: false })}
      ${house(138, 110, 22, 34, "w5", { cols: 2, door: false })}${house(160, 110, 20, 26, "w3", { cols: 1, door: false })}${house(180, 110, 20, 32, "w2", { cols: 1, door: false })}
      ${rect(76, 58, 48, 52, "w4")}${rect(116, 58, 8, 52, "shade")}
      ${shape("M77 60L100 42L123 60z", "w3")}${shape("M72 61L100 36L128 61L123 61L100 42L77 61z", "roof")}${shape("M100 36L128 61L123 61L100 42z", "shade")}${`<circle cx="100" cy="54" r="3.200" ${f("win")}/>`}${rect(99.400, 26, 1.200, 9, "gold")}${rect(97.500, 28.500, 5, 1.200, "gold")}
      ${[77, 120].map(x => rect(x, 61, 3.500, 49, "white")).join("")}${[88.500, 108.500].map(x => rect(x, 61, 3, 49, "white")).join("")}
      ${rect(76, 83, 48, 2.500, "stoneD")}${arch(81.500, 82, 5, 13, "win")}${arch(113.500, 82, 5, 13, "win")}${`<circle cx="100" cy="71" r="4.500" ${f("stoneD")}/><circle cx="100" cy="71" r="3.200" ${f("win")}/>`}
      ${arch(92, 110, 16, 26, "stoneD")}${arch(94, 110, 12, 22, "open")}
      ${turm(64)}${turm(124)}
      ${rect(0, 118, 200, 12, "leaf")}${rect(0, 128, 200, 20, "sea")}
      ${[[34, "w1"], [60, "w4"], [138, "w3"], [166, "w2"]].map(([x, c]) => rect(x, 122, 10, 8, c) + shape(`M${x - 1.500} 122.500L${x + 5} 117L${x + 11.500} 122.500z`, "roof")).join("")}
      <path d="M38 138q6-2 12 0t12 0M110 142q6-2 12 0t12 0M76 134q5-2 10 0t10 0" fill="none" stroke="var(--foam)" stroke-width="1.300" stroke-linecap="round"/>
      <path d="M0 118H200V148H0zM16 148Q100 98 184 148z" ${f("stone")} fill-rule="evenodd"/>
      <path d="M16 148Q100 98 184 148" fill="none" stroke="var(--stoneD)" stroke-width="2.600"/>
      ${rect(0, 108, 200, 10, "stone")}${rect(0, 116, 200, 2, "stoneD")}${rect(0, 108, 200, 1.200, "stoneD")}
      ${rect(40, 102, 120, 2, "stoneD")}${range(21).map(i => rect(41 + i * 6, 102, 1.500, 6, "stoneD")).join("")}
      ${sockel(10)}${sockel(160)}
      <g transform="translate(25 84) scale(1.130) translate(-25 -84)">${slawischDrache()}</g><g transform="translate(200 0) scale(-1 1) translate(25 84) scale(1.130) translate(-25 -84)">${slawischDrache()}</g>`;
  },

  bled: () => {
    const R = [[0, 74, 0], [20, 50, 1], [36, 62, 0], [62, 24, 1], [78, 38, 0], [102, 8, 1], [118, 22, 0], [138, 2, 1], [156, 26, 0], [174, 12, 1], [200, 52, 0]];
    return `
      ${slawischGebirge(R, 104)}
      ${shape("M0 98Q24 84 52 92Q80 82 110 90Q140 84 170 90Q190 86 200 92V106H0z", "hill")}
      ${[6, 18, 30, 44, 60, 76, 92, 108, 124].map((x, i) => slawischTanne(x, 102, 14 + (i * 7) % 9, "green")).join("")}
      ${rect(0, 102, 200, 46, "sea")}
      ${shape("M52 133Q82 150 112 133Q82 142 52 133z", "rock", 'opacity=".4"')}
      <path d="M8 120q6-2 12 0t12 0M120 112q7-2 14 0t14 0M70 142q6-2 12 0t12 0M16 134q5-2 10 0t10 0" fill="none" stroke="var(--foam)" stroke-width="1.300" stroke-linecap="round"/>
      ${shape("M0 104Q18 100 30 112Q38 124 28 134Q14 140 0 138z", "leaf")}${slawischTanne(8, 128, 34, "green")}${slawischTanne(22, 132, 26, "leaf")}
      ${shape("M136 134L140 108L150 90L162 78L166 74H200V134z", "rock")}${shape("M150 90L162 78L170 100L158 126L146 120z", "rockD")}${shape("M150 90L162 78L166 74H200V80L176 84L160 92L154 100z", "hill")}
      ${rect(166, 40, 12, 34, "w3")}${rect(172, 40, 6, 34, "shade")}${shape("M164 41L172 26L180 41z", "roof")}${arch(169, 56, 4, 8, "win")}
      ${rect(166, 56, 32, 18, "w3")}${slawischZinne(178, 56, 4, 5)}${rect(190, 56, 8, 18, "shade")}${rect(186, 34, 12, 40, "w3")}${rect(192, 34, 6, 40, "shade")}${shape("M184 35L192 20L200 35z", "roof")}${arch(189, 50, 4, 8, "win")}${arch(179, 74, 7, 12, "open")}
      ${shape("M46 128Q50 114 66 110Q82 106 96 110Q110 114 114 128z", "leaf")}${shape("M45 127Q80 123 116 127L115 133Q82 139 47 133z", "rockD")}${shape("M45 127Q80 123 116 127L116 129Q80 125 45 129z", "stone")}
      ${rect(58, 88, 36, 22, "white")}${rect(86, 88, 8, 22, "shade")}${shape("M55 89L76 72L97 89z", "roof")}${shape("M76 72L97 89H88z", "shade")}
      ${arch(63, 108, 5, 11, "win")}${arch(75, 108, 5, 11, "win")}${arch(70, 110, 6, 10, "open", 0)}
      ${rect(92, 46, 14, 64, "white")}${rect(100, 46, 6, 64, "shade")}${rect(91, 58, 16, 2.400, "stone")}${arch(96, 56, 4.400, 9, "win")}${arch(96, 86, 4.400, 12, "win")}
      ${shape("M91 48L99 2L107 48z", "roof")}${shape("M99 2L107 48H99z", "shade")}${`<circle cx="99" cy="2.500" r="1.400" ${f("gold")}/>`}
      ${shape("M88 52L91 46L94 52zM104 52L107 46L110 52z", "roof")}
      ${slawischTanne(52, 120, 26, "green")}${slawischTanne(112, 122, 24, "leaf")}${bush(50, 128, 6)}${bush(110, 128, 5)}
      ${slawischPletna(114)}`;
  },
});

Object.assign(TRAVELLERS, {
  bauerBus: `<ellipse cx="0" cy="20" rx="36" ry="4" fill="#2a2230" opacity=".25"/>
    <path d="M-30 -22h55q5 0 6 5l3 15v17h-68v-30q0-7 4-7z" fill="#2f9aa8" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-30 -5h62v8h-62z" fill="#fff4e0" stroke="#2a2230" stroke-width="1.5"/>
    <path d="M-25 -18h12v10h-12zM-9 -18h12v10H-9zM7 -18h12v10H7zM22 -17h5l2 9h-7z" fill="#fff4e0" stroke="#2a2230" stroke-width="1.5"/>
    <rect x="-29" y="-31" width="14" height="9" rx="1.500" fill="#b76548" stroke="#2a2230" stroke-width="1.500"/><path d="M-26 -31v-2h8v2M-29 -26h14" fill="none" stroke="#2a2230" stroke-width="1.500"/>
    <rect x="12" y="-29" width="13" height="7" rx="1.500" fill="#f2b544" stroke="#2a2230" stroke-width="1.500"/><path d="M15 -29v-2h7v2" fill="none" stroke="#2a2230" stroke-width="1.500"/>
    <rect x="-13" y="-24" width="26" height="4" rx="1" fill="#2a2230"/>
    <path d="M-10 -21L-4 -35H4L10 -21z" fill="#3a3350" stroke="#fffaf0" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-7 -28h14" stroke="#d62828" stroke-width="2.500"/>
    <path d="M-6.500 -36h13l-2 4.500h-9z" fill="#fffaf0"/>
    <circle cx="0" cy="-42" r="8" fill="#3a3350" stroke="#fffaf0" stroke-width="2"/>
    <circle cx="-3" cy="-42.500" r="1.800" fill="#fffaf0"/><circle cx="3" cy="-42.500" r="1.800" fill="#fffaf0"/>
    <g fill="#4a4152" stroke="#2a2230" stroke-width="2"><circle cx="-18" cy="14" r="6.500"/><circle cx="18" cy="14" r="6.500"/></g><circle cx="-18" cy="14" r="2.200" fill="#fffaf0"/><circle cx="18" cy="14" r="2.200" fill="#fffaf0"/>`,
});
