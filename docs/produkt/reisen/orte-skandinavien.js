/* Skandinavien-Orte und Dame im Langschiff für die Reise-Karten. */
Object.assign(ART, {
  stockholm: () => `
    ${rect(4, 96, 32, 36, "brick")}${rect(31, 96, 5, 36, "shade")}
    ${shape("M3 96L10 87H35L38 96z", "copper")}
    ${shape("M3 96L10 87H32L35 96L32 96L30 89.5H11.5L6 96z", "white")}
    ${[9, 14.5].map(x => rect(x, 100, 3, 5.5, "win", 'rx=".6"')).join("")}
    ${rect(20, 35, 20, 97, "brick")}${rect(35, 35, 5, 97, "shade")}
    ${[24.5, 30.5].map(x => arch(x, 58, 3, 10, "win")).join("")}
    ${[70, 84].map(y => rect(26.5, y, 2.5, 8, "win", 'rx=".5"')).join("")}
    ${rect(17, 32, 26, 4, "stoneD")}${rect(17, 30.8, 3.5, 1.4, "white")}${rect(39.5, 30.8, 3.5, 1.4, "white")}
    ${rect(22, 17, 16, 15, "brick")}${rect(35, 17, 3, 15, "shade")}${arches(23, 32, 3, 4.9, 3.8, 13.5, "open")}
    ${rect(20, 15, 20, 2.8, "stoneD")}${rect(20, 13.8, 3, 1.4, "white")}${rect(37, 13.8, 3, 1.4, "white")}
    ${shape("M22 15Q23 9 30 6Q37 9 38 15z", "copper")}${shape("M30 6Q37 9 38 15H30z", "shade")}
    ${rect(29.3, 2, 1.4, 5, "gold")}
    ${[[26.8, 4.8], [30, 2.5], [33.2, 4.8]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="1.6" ${f("gold")}/>`).join("")}
    ${rect(144, 92, 46, 40, "stone")}${rect(184, 92, 6, 40, "shade")}
    ${shape("M142 92L168 76L192 92z", "dark")}${shape("M142 92L168 76L192 92L189 93L168 79.5L145 93z", "white")}
    ${arch(151.5, 120, 4, 15, "win")}
    ${rect(157, 52, 22, 80, "stone")}${rect(174, 52, 5, 80, "shade")}
    ${[50, 68, 86].map(y => rect(156, y, 24, 2.5, "stoneD")).join("")}
    ${[160.5, 169.5].map(x => arch(x, 66, 5, 12, "open")).join("")}
    <circle cx="168" cy="77" r="4" ${f("gold")}/><circle cx="168" cy="77" r="2.8" ${f("white")}/>
    ${arch(164, 132, 8, 16, "open")}
    ${shape("M156 50L159 42L162 50zM174 50L177 42L180 50z", "dark")}${shape("M177 50V42L180 50z", "rockD")}
    ${shape("M156 50L159 42L160.5 46L157.5 50z", "white")}
    ${shape("M159 50L168 3L177 50z", "dark")}${shape("M168 50L168 3L177 50z", "rockD")}
    ${rect(167.4, 1.5, 1.2, 4.5, "gold")}${rect(165.8, 2.8, 4.4, 1.1, "gold")}
    ${[
      [133, 17, 60, "w2", 3],
      [34, 16, 62, "w1", 3],
      [101, 16, 64, "w4", 3],
      [67, 16, 66, "w3", 3],
      [117, 16, 72, "w1", 4],
      [50, 17, 74, "w2", 4],
      [83, 18, 78, "roof", 4],
    ].map(([x, w, h, c, rows]) => gamlaHouse(x, 132, w, h, c, { rows })).join("")}
    ${snowFir(7, 132, 29, 12)}${snowFir(16, 132, 22, 9)}${snowFir(185, 132, 28, 12)}${snowFir(194, 132, 34, 12)}
    ${rect(0, 134, 200, 14, "stoneD")}${rect(0, 146, 200, 2, "shade")}
    ${range(9).map(i => rect(10 + i * 22, 135, 1.2, 11, "shade")).join("")}
    ${rect(0, 131, 200, 3.5, "stone")}
    ${smallBoat(42, 150, "accent")}${smallBoat(130, 150, "w1")}`,

  bergen: () => `
    ${shape("M0 102L18 76L34 82L58 42L76 60L98 20L119 48L144 12L163 47L181 34L200 61V138H0z", "hill")}
    ${shape("M18 76L34 82L58 42L76 60L98 20L119 48L144 12L163 47L181 34L200 61L183 54L171 61L160 52L145 25L131 59L118 61L99 34L82 73L70 70L58 53L40 92L28 88z", "white")}
    ${shape("M0 117Q54 98 102 110T200 104V139H0z", "rock")}
    ${shape("M8 121L166 93", "stoneD", 'fill="none" stroke="var(--stoneD)" stroke-width="2.5"')}
    ${shape("M15 119L167 91", "accent", 'fill="none" stroke="var(--accent)" stroke-width="1.5"')}
    ${shape("M79 107l14-2v9l-14 2z", "accent")}${rect(82, 105, 2, 8, "white")}${rect(88, 104, 2, 8, "white")}
    ${[[0, 55, 24, "accent"], [23, 50, 25, "w1"], [47, 57, 24, "w2"], [70, 46, 26, "white"], [95, 54, 25, "w3"], [119, 49, 25, "w1"], [144, 58, 25, "accent"], [168, 52, 28, "w2"]].map(([x, h, w, c], i) => {
      const top = 130 - h, peak = top - (i % 2 ? 11 : 13);
      return rect(x, top, w, 130 - top, c) + rect(x + w - 4, top, 4, 130 - top, "shade")
        + shape(`M${x - 2} ${top + 1}L${x + w / 2} ${peak}L${x + w + 2} ${top + 1}z`, "trunk")
        + shape(`M${x - 2} ${top + 1}L${x + w / 2} ${peak}L${x + w + 2} ${top + 1}z`, "white")
        + range(5).map(k => shape(`M${x + 4 + k * 4} ${top + 4}v${130 - top - 4}`, "shade", 'fill="none" stroke="var(--shade)" stroke-width=".8"')).join("")
        + range(2).map(r => range(2).map(col => rect(x + 4 + col * 11, top + 8 + r * 13, 6, 7, "win", 'stroke="var(--white)" stroke-width="1.5"')).join("")).join("");
    }).join("")}
    ${rect(0, 129, 200, 8, "trunk")}${range(9).map(i => rect(8 + i * 23, 132, 2, 15, "rockD")).join("")}
    ${shape("M0 145q50-7 100 0t100 0v4H0z", "stoneD")}
    ${smallBoat(42, 150, "accent")}${smallBoat(126, 150, "w1")}`,
});

Object.assign(TRAVELLERS, {
  dameLangschiff: `<ellipse cx="0" cy="19" rx="34" ry="5" fill="#2a2230" opacity=".25"/>
    <path d="M-34 2Q-26 13 3 14Q27 13 35 1L29 3Q25 6 21 5H-25Q-31 5-34 2z" fill="#8a5a3c" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-34 2Q-39-5-35-9Q-32-4-27-3Q-30-10-25-14Q-21-7-19-2M35 1Q42-5 38-10Q35-5 30-4Q34-11 29-15Q24-7 22-1" fill="#8a5a3c" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <g stroke="#2a2230" stroke-width="1.5"><circle cx="-18" cy="2" r="5" fill="#d62828"/><circle cx="-6" cy="4" r="5" fill="#f2b544"/><circle cx="7" cy="4" r="5" fill="#d62828"/><circle cx="19" cy="2" r="5" fill="#f2b544"/></g>
    <path d="M-2 2V-46M-25-43H20" fill="none" stroke="#6b4a35" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M-23-42H18L12-18H-20z" fill="#fffaf0" stroke="#2a2230" stroke-width="1.5"/><path d="M-13-42l-2 24h8l2-24zM3-42L1-18h8l2-24z" fill="#d62828"/>
    <g stroke="#fffaf0" stroke-width="2" stroke-linejoin="round" fill="#3a3350">
      <path d="M-16 2q1-5 5-7l2-11h12l2 11q5 3 6 7z"/><path d="M-10-16q-2-9 0-13h14q3 5 0 13z"/>
      <path d="M-13-29l3-7 5 5 4-9 4 9 5-5 3 7z"/><circle cx="-10" cy="-36" r="2" fill="#f2b544" stroke="none"/><circle cx="-5" cy="-31" r="2" fill="#f2b544" stroke="none"/><circle cx="-1" cy="-40" r="2" fill="#f2b544" stroke="none"/><circle cx="3" cy="-31" r="2" fill="#f2b544" stroke="none"/><circle cx="8" cy="-36" r="2" fill="#f2b544" stroke="none"/>
    </g><circle cx="-5" cy="-24" r="1.3" fill="#fffaf0"/><circle cx="3" cy="-24" r="1.3" fill="#fffaf0"/>`
});
/* Orte der Skandinavien-Reise (Teil B). Bauteile: zeichnungen.js & orte-sueditalien.js */

/** Schmales Giebelhaus (Gamla Stan) mit mehreren Fensterreihen und Schneedach. */
function gamlaHouse(x, base, w, h, color, { rows = 3 } = {}) {
  const top = base - h, rh = Math.round(w * 0.72), cx = x + w / 2;
  const step = (h - 18) / rows;
  const windows = range(rows).flatMap(r => [0.27, 0.59].map(t =>
    rect(x + w * t - 1.7, top + 4.5 + r * step, 3.4, 6, "win", 'rx=".6"'))).join("");
  const eave = color === "roof" ? "dark" : "roof";
  const roof = shape(`M${n1(x - 0.6)} ${n1(top + 1)}L${n1(cx)} ${n1(top - rh + 1.2)}L${n1(x + w + 0.6)} ${n1(top + 1)}z`, eave)
    + shape(`M${n1(x - 0.8)} ${n1(top - 0.5)}L${n1(cx)} ${n1(top - rh - 1.2)}L${n1(x + w + 0.8)} ${n1(top - 0.5)}z`, "white")
    + shape(`M${n1(cx)} ${n1(top - rh - 1.2)}L${n1(x + w + 0.8)} ${n1(top - 0.5)}H${n1(cx)}z`, "shade");
  return rect(x, top, w, h, color) + rect(x + w * 0.8, top, w * 0.2, h, "shade")
    + windows + arch(cx - 2.5, base, 5, 10, "open") + roof;
}

/** Verschneite Tanne: drei grüne Stufen mit Schattenseite und Schneehaube. */
function snowFir(x, base, h = 34, w = 14) {
  const tiers = [[0.56, 0.18, 0.52], [0.8, 0.44, 0.4], [1, 0.68, 0.28]];
  return rect(x - w * 0.1, base - h * 0.22, w * 0.2, h * 0.22, "trunk") + tiers.map(([t, b, fW]) => {
    const ty = base - h * t, by = base - h * b, hw = w * fW, sy = ty + (by - ty) * 0.54, sx = hw * 0.54;
    return shape(`M${n1(x)} ${n1(ty)}L${n1(x + hw)} ${n1(by)}H${n1(x - hw)}z`, "green")
      + shape(`M${n1(x)} ${n1(ty)}L${n1(x + hw)} ${n1(by)}H${n1(x)}z`, "shade")
      + shape(`M${n1(x)} ${n1(ty)}L${n1(x + sx)} ${n1(sy)}Q${n1(x)} ${n1(sy + 2)} ${n1(x - sx)} ${n1(sy)}z`, "white");
  }).join("");
}

/** Nordisches Holzhaus / Rorbu mit weißen Fensterrahmen, Schneegiebeldach und optionalen Pfählen. */
function nordicHut(x, base, w, h, color = "accent", { cols = 2, door = true, stilts = 0 } = {}) {
  const top = base - h, rh = 7.5, gap = w / (cols + 1);
  const posts = stilts > base ? [x + 1.5, x + w / 2 - 1, x + w - 3.5].map(px => rect(px, base, 2, stilts - base, "trunk")).join("")
    + rect(x - 1, base - 1, w + 2, 2.4, "trunk") : "";
  const windows = range(cols).map(c => {
    const wx = x + gap * (c + 1) - 2.4, wy = top + 3.2;
    return rect(wx, wy, 4.8, 6, "white", 'rx=".4"') + rect(wx + 0.9, wy + 0.9, 3, 4.2, "win");
  }).join("");
  const hutDoor = door ? rect(x + w / 2 - 2.1, base - 7.5, 4.2, 7.5, "open") : "";
  const roof = shape(`M${n1(x - 2)} ${n1(top + 1)}L${n1(x + w / 2)} ${n1(top - rh)}L${n1(x + w + 2)} ${n1(top + 1)}z`, "roof")
    + shape(`M${n1(x - 2.3)} ${n1(top + 0.4)}L${n1(x + w / 2)} ${n1(top - rh - 1.2)}L${n1(x + w + 2.3)} ${n1(top + 0.4)}L${n1(x + w + 1)} ${n1(top + 1.4)}L${n1(x + w / 2)} ${n1(top - rh + 2.6)}L${n1(x - 1)} ${n1(top + 1.4)}z`, "white");
  return posts + rect(x, top, w, h, color) + rect(x + w * 0.78, top, w * 0.22, h, "shade") + windows + hutDoor + roof;
}

/** Stockfisch-Trockengestell aus dreieckigen Holzstangen und hängenden Fischen. */
function stockfishRack(x, base, w = 32, h = 21) {
  const frames = [0, 0.5, 1].map(t => {
    const px = x + w * t;
    return `<path d="M${n1(px - 4.4)} ${n1(base)}L${n1(px)} ${n1(base - h)}L${n1(px + 4.4)} ${n1(base)}" fill="none" stroke="var(--trunk)" stroke-width="2" stroke-linejoin="round"/>`;
  }).join("");
  const bars = [0.74, 0.45].map(r => {
    const by = base - h * r;
    return rect(x - 2, by, w + 4, 1.8, "trunk") + range(6).map(i => {
      const fx = x + 2.5 + i * 5;
      return shape(`M${n1(fx)} ${n1(by + 1.5)}l1.8 4.8-1.8 1.8-1.8-1.8z`, i % 2 ? "w3" : "stone");
    }).join("");
  }).join("");
  return frames + bars;
}

/** Gischt an Klippenfuß oder Wasserfall. */
const fjordSpray = (cx, y, w = 32) => shape(`M${n1(cx - w * 0.5)} ${n1(y + 2)}q${n1(w * 0.18)}-8 ${n1(w * 0.36)}-3t${n1(w * 0.34)}-2q${n1(w * 0.16)}-3 ${n1(w * 0.3)} 5z`, "white")
  + [[-0.36, -1, 3.2], [-0.16, -3.2, 4.3], [0.06, -3.6, 4.6], [0.26, -2, 3.6], [0.4, 0, 2.8]].map(([dx, dy, r]) =>
    `<circle cx="${n1(cx + w * dx)}" cy="${n1(y + dy)}" r="${r}" ${f("white")}/>`).join("");

Object.assign(ART, {
  geiranger: () => `
    ${shape("M52 100L72 62L88 28L102 45L116 32L144 100z", "rock")}
    ${shape("M88 28L102 45L97 100H82zM116 32L144 100H116z", "rockD")}
    ${shape("M72 62L88 28L102 45L116 32L130 66Q117 60 106 70Q95 56 83 66z", "white")}
    ${shape("M88 28L102 45L98 63Q92 58 88 62zM116 32L130 66Q122 61 116 64z", "shade")}
    ${rect(64, 99, 68, 49, "sea")}
    ${shape("M52 100q46-9 92 0q-46 3-92 0z", "leaf")}
    ${shape("M0 14L20 3L42 16L66 52L84 96L74 128L75 148H0z", "rock")}
    ${shape("M20 3L42 16L66 52L84 96L64 114L44 70L26 30zM0 64L30 78L44 120H0z", "rockD")}
    ${shape("M0 14L20 3L42 16L53 37Q41 31 32 40Q20 26 9 34Q4 30 0 32z", "white")}
    ${shape("M20 3L42 16L53 37Q43 32 37 38L22 21z", "shade")}
    ${shape("M0 94Q26 96 48 118Q64 124 75 148H0z", "leaf")}${shape("M0 145q37-4 74 0l1 3H0z", "rockD")}
    ${shape("M122 148L116 98L128 64L138 42L158 16L180 3L200 15V148z", "rock")}
    ${shape("M122 148L116 98L128 64L138 42L160 44L166 148zM180 3L200 15V74L178 46z", "rockD")}
    ${shape("M138 42L158 16L180 3L200 15V35Q188 29 175 37Q162 27 148 43z", "white")}
    ${shape("M138 42L158 16L156 37L146 43zM180 3L200 15V35Q190 30 180 35z", "shade")}
    ${range(7).map(i => rect(138 + i * 3, 42 + Math.abs(i - 3) * 1.2, 1.6, 103 - Math.abs(i - 3) * 1.2, "white", 'rx=".7"')).join("")}
    ${shape("M166 148Q174 116 200 108V148z", "leaf")}${shape("M122 148q5-12 12 0z", "leaf")}
    ${fjordSpray(148, 147, 30)}
    ${snowFir(10, 134, 34, 14)}${snowFir(27, 129, 30, 12)}${snowFir(64, 138, 28, 12)}${snowFir(182, 134, 28, 12)}${snowFir(193, 140, 24, 10)}
    ${nordicHut(13, 142, 14, 14, "accent")}${nordicHut(30, 139, 14, 15, "accent")}${nordicHut(47, 144, 14, 14, "accent")}
    ${shape("M85 147h26l-3 6h-20z", "white")}${rect(87, 150, 22, 1.2, "shade")}
    ${rect(90, 141, 15, 6, "white")}${rect(101, 141, 4, 6, "shade")}${[92, 95.5, 99].map(x => rect(x, 142.5, 2.2, 2.6, "win")).join("")}
    ${rect(94, 137, 7, 4, "white")}${rect(97, 133, 2.4, 4, "accent")}`,

  lofoten: () => `
    ${shape("M0 122V74L22 22L44 58L68 3L94 52L118 12L134 32L144 20L162 56L180 18L200 58V122z", "rock")}
    ${shape("M22 22L44 58L38 122H18L26 68zM68 3L94 52L88 122H64L72 62zM118 12L134 32L126 122H112L120 60zM144 20L162 56L154 122H138zM180 18L200 58V122H176L182 64z", "rockD")}
    ${shape("M12 46L22 22L34 42Q27 38 22 45Q17 40 12 46zM56 30L68 3L82 30Q75 25 68 32Q62 25 56 30zM108 32L118 12L130 27Q123 24 118 30Q113 26 108 32zM136 33L144 20L153 38Q147 34 144 38Q140 32 136 33zM170 38L180 18L192 42Q185 37 180 43Q175 37 170 38z", "white")}
    ${shape("M22 22L34 42Q27 38 22 45zM68 3L82 30Q75 25 68 32zM118 12L130 27Q123 24 118 30zM144 20L153 38Q147 34 144 38zM180 18L192 42Q185 37 180 43z", "shade")}
    ${shape("M44 58L49 62L42 94L45 120H37L40 90zM94 52L100 58L91 92L95 120H87L89 88zM134 32L138 38L131 82L134 120H126L129 76zM162 56L167 62L159 94L162 120H154L157 88z", "white")}
    ${shape("M4 121q20-6 44-2t48-2 52 1 48 3v2H4z", "white")}
    ${shape("M58 134L64 120H132L138 134z", "rock")}${shape("M92 120H132L138 134H92z", "rockD")}${shape("M64 120H132L134 124H62z", "white")}
    ${[64, 93, 110, 127].map(x => rect(x, 134, 2.2, 14, "trunk")).join("")}
    ${rect(4, 132, 190, 3, "trunk")}${rect(4, 131, 190, 1.2, "stoneD")}${rect(91, 134, 38, 3.5, "trunk")}${rect(91, 134, 38, 1.2, "stoneD")}
    ${nordicHut(5, 130, 18, 17, "accent", { stilts: 147 })}${nordicHut(24, 133, 20, 20, "accent", { stilts: 148 })}${nordicHut(45, 130, 17, 17, "accent", { door: false, stilts: 147 })}
    ${nordicHut(66, 131, 23, 24, "w1")}
    ${stockfishRack(94, 132, 32, 21)}
    ${nordicHut(132, 130, 18, 17, "accent", { door: false, stilts: 147 })}${nordicHut(152, 133, 20, 20, "accent", { stilts: 148 })}${nordicHut(174, 130, 19, 17, "accent", { stilts: 147 })}
    ${smallBoat(30, 150, "w1")}${smallBoat(136, 151, "w5")}`,

  nordkap: () => `
    ${shape("M24 148L28 116L32 88L35 62H200V148z", "rock")}
    ${shape("M35 62H45L39 106L34 148H24L30 104zM62 72h3v22l-2 10h-2.5zM96 76h3v28l-2 14h-2.5zM132 70h2.8v24h-2.8zM164 84h3v32l-2 8h-2.5zM186 73h2.4v26h-2.4z", "rockD")}
    ${shape("M33 84h44v2.6H33zM108 82h50v2.4H108zM30 105h58v2.8H30zM122 104h66v2.5H122zM27 125h78v2.8H27zM134 128h66v2.6H134zM52 138h58v2.4H52z", "rockD")}
    ${shape("M35 62H200V72Q184 76 168 70Q150 66 134 73Q116 78 98 70Q80 65 64 72Q48 76 35 69z", "white")}
    ${shape("M35 67Q48 74 64 70Q80 63 98 68Q116 76 134 71Q150 64 168 68Q184 74 200 70V72Q184 76 168 70Q150 66 134 73Q116 78 98 70Q80 65 64 72Q48 76 35 69z", "shade")}
    ${rect(74.5, 51, 3, 2.5, "gold")}
    ${rect(67, 52.5, 18, 3.5, "stoneD")}${rect(80, 52.5, 5, 3.5, "shade")}
    ${rect(61, 56, 30, 3.5, "stoneD")}${rect(84, 56, 7, 3.5, "shade")}
    ${rect(55, 59.5, 42, 4, "stoneD")}${rect(88, 59.5, 9, 4, "shade")}
    <g fill="none" stroke="var(--gold)" stroke-width="2">
      <circle cx="76" cy="27" r="24.5" stroke-width="2.4"/>
      <ellipse cx="76" cy="27" rx="18.5" ry="24.5"/><ellipse cx="76" cy="27" rx="10.5" ry="24.5"/><ellipse cx="76" cy="27" rx="3" ry="24.5"/>
      <line x1="54.6" y1="15" x2="97.4" y2="15"/><line x1="51.5" y1="27" x2="100.5" y2="27"/><line x1="54.6" y1="39" x2="97.4" y2="39"/>
    </g>
    ${rect(114, 45, 38, 18, "stone")}${rect(144, 45, 8, 18, "shade")}${rect(112, 42, 42, 3.5, "dark", 'rx="1"')}${rect(113, 39.5, 40, 3, "white", 'rx="1"')}
    ${[118, 124.5, 137.5, 144].map(x => rect(x, 48, 4.2, 6, "win", 'rx=".6"')).join("")}${rect(130.5, 52, 5, 11, "open")}
    ${rect(158, 25, 1.8, 38, "dark")}${shape("M159.8 25h14l-3.5 4.5 3.5 4.5h-14z", "accent")}
    ${snowFir(177, 63, 33, 14)}${snowFir(192, 63, 27, 12)}
    ${fjordSpray(24, 147, 46)}${shape("M18 143q6-11 12-5q3 4-4 8z", "white")}<circle cx="14" cy="138" r="2.2" ${f("white")}/><circle cx="29" cy="136" r="1.8" ${f("white")}/>`,
});
