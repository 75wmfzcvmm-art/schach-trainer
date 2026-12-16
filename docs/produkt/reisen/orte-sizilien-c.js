/* Sizilien-Orte für die Reise-Karten. Bauteile aus zeichnungen.js und orte-sueditalien.js. */
/** Spitzbogen: Mitte cx, Unterkante base, Breite w, Höhe h. */
const siziliencNeuSpitz = (cx, base, w, h, c) => shape(`M${n1(cx - w / 2)} ${n1(base)}V${n1(base - h * .62)}Q${n1(cx - w / 2)} ${n1(base - h * .86)} ${n1(cx)} ${n1(base - h)}Q${n1(cx + w / 2)} ${n1(base - h * .86)} ${n1(cx + w / 2)} ${n1(base - h * .62)}V${n1(base)}z`, c);
/** Palme: dir = 1 neigt nach rechts, -1 nach links. */
const siziliencNeuPalme = (x, base, h, dir) => {
  const tx = x + dir * 5, ty = base - h;
  const wedel = [[-17, 5, "green"], [-12, -6, "leaf"], [-4, -11, "green"], [5, -9, "leaf"], [13, -2, "green"], [17, 6, "leaf"]].map(([dx, dy, c]) =>
    shape(`M${tx} ${ty}q${dx * .5} ${dy - 5} ${dx} ${dy + 4}q${-dx * .45} ${-5} ${-dx} ${-4 - dy}z`, c)).join("");
  return shape(`M${x - 2.6} ${base}Q${x + dir * 1} ${base - h * .5} ${tx - 1.6} ${ty}h3.200Q${x + dir * 4} ${base - h * .5} ${x + 2.6} ${base}z`, "trunk")
    + range(Math.floor(h / 9)).map(k => rect(x - 1.600 + dir * (k * 5 / (h / 9)), base - 6 - k * 9, 3.200, 1, "stoneD")).join("")
    + wedel + `<circle cx="${tx}" cy="${ty + 1}" r="2.200" ${f("trunk")}/>`;
};

Object.assign(ART, {
  palermo: () => {
    const turm = (x, i) => {
      const c = i ? "brick" : "w2";
      return rect(x, 36, 30, 102, c) + rect(x + 21, 36, 9, 102, "shade")
        + rect(x - 2, 34, 34, 4, "stoneD") + rect(x - 2, 38, 34, 2, "white")
        + range(5).map(k => rect(x - 1 + k * 7.2, 28, 4.6, 7, "stone")).join("")
        + [48, 70, 92, 114].map(y => rect(x + 2, y, 26, 1.6, "stoneD")).join("")
        + [x + 6, x + 18].map(wx => siziliencNeuSpitz(wx + 3, 66, 6, 16, "open") + siziliencNeuSpitz(wx + 3, 100, 6, 16, "open")).join("")
        + rect(x + 7, 14, 16, 15, "w3") + rect(x + 17, 14, 6, 15, "shade") + arch(x + 12, 27, 6, 10, "open")
        + shape(`M${x + 5} 15L${x + 15} 4L${x + 25} 15z`, "roof") + rect(x + 14.2, 0, 1.6, 5, "gold");
    };
    return `
    ${shape("M0 143q50-6 100-2t100-1v8H0z", "hill")}
    ${rect(78, 44, 44, 22, "stone")}${rect(110, 44, 12, 22, "shade")}${[84, 94, 104, 114].map(x => arch(x, 62, 5, 11, "open")).join("")}
    ${rect(75, 42, 50, 4, "stoneD")}${shape("M78 42a22 25 0 0 1 44 0z", "copper")}${shape("M100 17a22 25 0 0 1 22 25h-9a13 25 0 0 0-13-25z", "shade")}
    ${[89, 100, 111].map(x => `<path d="M${x} 42Q${x + (x - 100) * .3} 30 ${100 + (x - 100) * .4} 19" fill="none" stroke="var(--stoneD)" stroke-width="1.100"/>`).join("")}
    ${rect(97, 11, 6, 8, "stone")}${shape("M96 12l4-9 4 9z", "gold")}
    ${rect(40, 66, 120, 72, "w3")}${rect(148, 66, 12, 72, "shade")}
    ${rect(38, 63, 124, 4, "stoneD")}${rect(40, 67, 120, 2, "white")}${range(15).map(k => rect(42 + k * 8, 58, 5, 6, "stone")).join("")}
    ${range(14).map(k => arch(44 + k * 8, 78, 6, 9, "stoneD") + arch(45 + k * 8, 78, 4, 7, "w3")).join("")}
    ${range(13).map(k => arch(48 + k * 8, 88, 6, 8, "stoneD") + arch(49 + k * 8, 88, 4, 6, "w3")).join("")}
    ${rect(40, 89.5, 120, 1.6, "stoneD")}
    ${[81, 119].map(x => siziliencNeuSpitz(x, 122, 10, 22, "stoneD") + siziliencNeuSpitz(x, 121, 6, 18, "win")).join("")}
    ${[[62, 22, 40], [100, 26, 48], [138, 22, 40]].map(([cx, w, h]) =>
      siziliencNeuSpitz(cx, 138, w + 8, h + 5, "stoneD") + siziliencNeuSpitz(cx, 138, w + 3, h + 2, "white")
      + siziliencNeuSpitz(cx, 138, w - 2, h - 2, "open") + siziliencNeuSpitz(cx + 1.5, 138, w - 7, h - 8, "shade")).join("")}
    ${rect(36, 136, 128, 3, "stone")}
    ${turm(12, 0)}${turm(158, 1)}
    ${rect(0, 138, 200, 10, "stone", 'rx="2"')}${rect(0, 138, 200, 3, "stoneD", 'rx="1"')}
    ${range(16).map(i => rect(6 + i * 12.5, 143, 1.1, 5, "stoneD")).join("")}
    ${siziliencNeuPalme(7, 142, 74, 1)}${siziliencNeuPalme(193, 142, 66, -1)}`;
  },

  cefalu: () => {
    const turm = x => rect(x, 36, 20, 76, "w3") + rect(x + 14, 36, 6, 76, "shade")
      + rect(x - 2, 33, 24, 4, "stoneD") + rect(x - 1, 37, 22, 2, "white")
      + [48, 72].map(y => siziliencNeuSpitz(x + 10, y + 16, 7, 14, "open")).join("")
      + siziliencNeuSpitz(x + 10, 46, 9, 12, "stoneD") + siziliencNeuSpitz(x + 10, 45, 5, 9, "win")
      + shape(`M${x - 3} 34L${x + 10} 11L${x + 23} 34z`, "roof") + shape(`M${x + 10} 11L${x + 23} 34h-8z`, "brick")
      + rect(x + 9.2, 2, 1.6, 10, "gold") + rect(x + 6.5, 5, 7, 1.6, "gold");
    return `
    ${shape("M0 132V70l10-14 12-6 10-14 16-10 20-8 22-4 20 0 18 4 20 8 16 12 14 6 12 16 10 12v60z", "rock")}
    ${shape("M200 132V70l-10-12-12-16-14-6-16-12-20-8-18-4 4 12 10 8 6 18 14 8 8 20 18 14z", "rockD")}
    ${shape("M30 50l12-18 10 6 6 16-10 8zM70 30l14-14 12 8-4 18-14 4zM120 14l10-6 14 8 4 14-12 4z", "rockD")}
    ${shape("M0 70l10-14 12 8 10 10-8 12-14-4-10 10z", "leaf")}${shape("M160 54l14 8 12 12-8 10-12-6z", "leaf")}
    ${rect(76, 24, 5, 12, "stone")}${rect(74, 22, 9, 3, "stoneD")}${rect(84, 28, 8, 8, "stone")}${rect(83, 26, 10, 3, "stoneD")}
    ${shape("M0 118q50-8 100-4t100-2v26H0z", "hill")}
    ${rect(36, 86, 128, 26, "stone")}${rect(150, 86, 14, 26, "shade")}${rect(34, 84, 132, 3, "stoneD")}
    ${range(16).map(k => rect(36 + k * 8, 79, 5, 6, "stone")).join("")}
    ${range(14).map(k => arch(40 + k * 8.4, 106, 5, 12, "stoneD")).join("")}
    ${turm(54)}${turm(126)}
    ${shape("M76 112V58L100 42l24 16v54z", "w3")}${shape("M74 58L100 38l26 20h-5L100 42 79 58z", "stoneD")}${rect(112, 58, 12, 54, "shade")}
    ${range(8).map(k => arch(80 + k * 5, 70, 3.6, 7, "stoneD")).join("")}
    ${siziliencNeuSpitz(100, 74, 8, 12, "stoneD")}<circle cx="100" cy="62" r="4.500" ${f("win")}/><circle cx="100" cy="62" r="2" ${f("gold")}/>
    ${rect(84, 90, 32, 22, "w3")}${shape("M80 92L100 76l20 16z", "roof")}${shape("M100 76l20 16h-8z", "brick")}${rect(82, 90, 36, 3, "stoneD")}
    ${siziliencNeuSpitz(100, 112, 16, 20, "stoneD")}${siziliencNeuSpitz(100, 112, 11, 16, "open")}
    ${houses([[0, 130, 21, 28, "w1"], [19, 130, 19, 34, "w2"], [37, 130, 20, 26, "w4"], [56, 130, 21, 32, "w3"], [76, 130, 19, 28, "w5"], [94, 130, 21, 33, "w1"], [114, 130, 19, 27, "w2"], [132, 130, 21, 31, "w4"], [152, 130, 20, 28, "w3"], [171, 130, 29, 33, "w2"]], i => ({ roof: i % 3 ? "gable" : "flat", door: i % 2 === 0, cols: 1, rows: 1 }))}
    ${shape("M0 129h200v12H0z", "w3")}${rect(0, 129, 200, 2.500, "stoneD")}
    ${[14, 52, 94, 138, 178].map((x, i) => parasol(x, 139, 7.500 - (i % 2))).join("")}
    ${shape("M0 141q25-3 50 0t50 0 50 0 50 0V152H0z", "sea")}
    <path d="M0 146q12-2.500 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0" fill="none" stroke="var(--foam)" stroke-width="1.400" stroke-linecap="round"/>
    ${smallBoat(104, 144, "accent")}`;
  },

  taormina: () => `
    ${shape("M0 148C1 118 5 92 14 72L100 5l86 67C195 92 199 118 200 148z", "hill")}
    ${shape("M18 68L100 5l82 63-28-5-17-12-15 9-16-11-15 11-15-9-15 11-16-9-15 12z", "rock")}
    ${shape("M77 23L100 5l24 18-11-2-8-7-8 9-8-6-8 8z", "white")}
    ${shape("M88 18L100 5l13 10-8 4-5-4-5 5z", "shade")}
    <g ${f("stoneD")} opacity=".8"><circle cx="94" cy="2" r="3"/><circle cx="100" cy="0" r="4"/><circle cx="106" cy="2" r="3"/></g>
    ${shape("M7 99C8 80 12 66 20 58Q100 50 180 58C188 66 192 80 193 99z", "sea")}
    ${shape("M24 69q19-3 38 0t38 0 38 0 38 0M20 83q20-3 40 0t40 0 40 0 40 0", "sea")}
    ${[8, 25, 175, 192].map((x, i) => cypress(x, 145, [59, 43, 43, 59][i])).join("")}
    ${rect(60, 42, 80, 48, "brick")}${rect(60, 42, 80, 4, "stoneD")}
    ${shape("M59 42l7-2 5 2 5-3 6 2 5-3 6 2 5-4 6 3 6-2 5 3 5-2 6 3 5-2 6 3 5-2 6 2 4-1v5H59z", "brick")}
    ${[62, 78, 94, 110, 126].map(x => arch(x, 88, 14, 30, "open")).join("")}
    ${[60, 76, 92, 108, 124, 140].map(x => `${rect(x, 47, 2.5, 42, "white")}${rect(x + 1.7, 47, .8, 42, "stone")}${rect(x - 1, 45, 4.5, 2, "stoneD")}${rect(x - 1, 88, 4.5, 2, "stoneD")}`).join("")}
    ${rect(57, 39, 86, 3, "stoneD")}${shape("M58 40l8-2 5 2 6-3 6 2 6-3 6 2 5-4 6 3 6-2 6 3 5-2 6 3 6-2 6 3 6-2 6 2 5-1v4H58z", "brick")}
    ${(() => {
      const cx = 100, base = 148, radii = [68, 60, 52, 44, 36, 28, 20];
      const curve = (r, reverse = false) => reverse
        ? `M${cx + r} ${base}Q${cx + r * .88} ${base - r} ${cx} ${base - r}Q${cx - r * .88} ${base - r} ${cx - r} ${base}`
        : `M${cx - r} ${base}Q${cx - r * .88} ${base - r} ${cx} ${base - r}Q${cx + r * .88} ${base - r} ${cx + r} ${base}`;
      const rows = radii.slice(0, -1).map((r, i) => shape(`${curve(r)}L${cx + radii[i + 1]} ${base}${curve(radii[i + 1], true)}z`, i % 2 ? "stoneD" : "stone")).join("");
      const stairs = [
        shape("M44 148L52 148 78 82 72 82z", "stoneD") + range(7).map(i => rect(45 + i * 3.6, 143 - i * 8.5, 7, 1.5, "white")).join(""),
        shape("M96 148L104 148 103 81 97 81z", "stoneD") + range(7).map(i => rect(96.5, 143 - i * 8.5, 7, 1.5, "white")).join(""),
        shape("M156 148L148 148 122 82 128 82z", "stoneD") + range(7).map(i => rect(148 - i * 3.6, 143 - i * 8.5, 7, 1.5, "white")).join("")
      ].join("");
      const joints = range(6).map(i => {
        const r = 64 - i * 8;
        return `<path d="M${cx-r} ${base}Q${cx-r*.88} ${base-r} ${cx} ${base-r}Q${cx+r*.88} ${base-r} ${cx+r} ${base}" fill="none" stroke="var(--stoneD)" stroke-width="1.1"/>`;
      }).join("");
      const stage = shape("M72 136Q74 108 100 106Q126 108 128 136z", "stoneD")
        + shape("M77 134Q79 112 100 110Q121 112 123 134z", "stone")
        + rect(78, 132, 44, 2, "shade");
      return rows + joints + stage + stairs;
    })()}
    ${shape("M0 145q50-5 100 0t100 0v3H0z", "rockD")}${rect(0, 147, 200, 1, "stoneD")}`,

  aetna: () => `
    <g ${f("stone")} opacity=".9"><circle cx="84" cy="17" r="9"/><circle cx="91" cy="10" r="9"/><circle cx="101" cy="6" r="8"/><circle cx="111" cy="10" r="10"/><circle cx="119" cy="18" r="8"/><circle cx="101" cy="18" r="12"/></g>
    <g ${f("white")} opacity=".9"><circle cx="88" cy="18" r="7"/><circle cx="98" cy="11" r="9"/><circle cx="109" cy="12" r="8"/><circle cx="116" cy="20" r="7"/><circle cx="101" cy="20" r="10"/></g>
    ${shape("M4 146C19 123 34 107 49 91C62 77 73 60 82 40Q85 31 94 32Q100 43 106 32Q115 31 118 40C127 60 138 77 151 91C167 108 183 126 196 146z", "rock")}
    ${shape("M100 42Q111 31 118 40C127 60 138 77 151 91C167 108 183 126 196 146H100z", "rockD")}
    ${shape("M82 42Q86 31 94 32Q100 43 106 32Q114 31 118 42Q113 48 108 46L102 41 98 46Q90 49 82 42z", "stoneD")}
    ${shape("M84 39Q91 32 99 40Q105 32 115 39L112 44Q104 40 100 47Q94 41 87 45z", "roof")}
    ${shape("M87 39Q94 35 100 41Q106 35 112 39L108 42Q103 39 100 45Q96 40 91 43z", "gold")}
    ${shape("M83 47Q78 57 73 66L78 69Q86 60 91 49z", "white")}${shape("M112 48Q118 57 124 66L120 70Q111 62 106 50z", "white")}
    ${shape("M78 52Q69 69 61 85L68 90Q78 77 88 58z", "shade")}${shape("M119 52Q129 69 140 83L135 91Q122 78 111 58z", "shade")}
    ${shape("M84 48Q79 61 72 73L77 76Q85 67 91 51z", "white")}${shape("M113 49Q119 63 129 75L124 78Q115 68 108 52z", "white")}
    ${shape("M97 45Q94 58 89 69L93 73Q101 65 103 47z", "roof")}${shape("M97 45Q95 58 91 69L94 71Q100 62 101 47z", "gold")}
    ${shape("M88 51Q84 65 81 73L85 78 82 86 87 91 83 101 89 106 86 115 92 121 89 131 96 138 94 148h-9l-5-13 5-10-6-9 5-12-5-10 5-12-4-9 6-10z", "roof")}
    ${shape("M93 49Q91 61 87 70L90 75 87 84 91 89 88 100 94 104 91 114 97 120 94 130 101 136 100 148h-7l-4-10 5-10-6-9 5-11-5-10 5-10-4-9 5-9z", "gold")}
    ${shape("M111 51Q116 64 122 73L118 79 123 87 118 94 124 104 119 111 126 122 121 131 128 140 125 148h-10l4-11-6-9 5-9-6-11 5-8-5-11 5-8-6-10 5-8-7-12z", "roof")}
    ${shape("M112 52Q117 64 120 73L117 79 121 87 117 94 122 103 118 111 123 121 119 130 124 139 122 148h-6l4-10-6-9 5-9-6-11 5-8-5-11 5-8-6-10 4-8-6-12z", "gold")}
    ${shape("M0 140q44-9 88-4t112 1v11H0z", "hill")}
    ${shape("M0 134q42-8 84-3t116 0v5q-48 5-100 1T0 142z", "green")}${shape("M0 140q48-8 96-2t104 0v4q-50 6-104 1T0 146z", "leaf")}
    ${[0, 1, 2, 3, 4].map(i => `<path d="M${4 + i * 39} ${137 + (i % 2) * 2}q18-4 35 0" fill="none" stroke="var(--green)" stroke-width="2"/>`).join("")}
    ${houses([[3, 143, 17, 21, "w2"], [21, 143, 18, 24, "w3"], [39, 143, 17, 20, "w1"], [61, 143, 17, 23, "w4"], [83, 143, 17, 21, "w5"], [119, 143, 18, 22, "w2"], [145, 143, 18, 24, "w1"], [173, 143, 17, 21, "w4"]], i => ({ roof: i % 2 ? "gable" : "flat", door: true, cols: 1, rows: 1 }))}
    ${rect(99, 115, 15, 28, "w3")}${rect(109, 115, 5, 28, "shade")}${shape("M96 116l10.5-14 10.5 14z", "roof")}${shape("M97 115l9.5-12 9.5 12z", "gold")}${arch(104, 143, 7, 17, "open")}${rect(105, 97, 2, 7, "stoneD")}${shape("M107 97h8l-3 3-5-1z", "roof")}
    ${[13, 51, 91, 128, 163, 192].map((x, i) => cypress(x, 143, [24, 21, 26, 23, 25, 22][i])).join("")}
    ${rect(0, 144, 200, 4, "stoneD")}`,
});
