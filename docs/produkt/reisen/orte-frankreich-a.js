/* Lyon, Avignon und Arles für die Frankreich-Reise. */
const frankreichaOktaturm = (cx, base, scale = 1) => {
  const w = 12 * scale, h = 25 * scale, x = cx - w / 2, top = base - h;
  return rect(x, top, w, h, "white")
    + shape(`M${x - 2} ${top + 1}L${cx} ${top - 9 * scale}L${x + w + 2} ${top + 1}z`, "white")
    + rect(x + 2 * scale, top + 5 * scale, 2.4 * scale, h - 5 * scale, "shade")
    + arch(cx - 2.5 * scale, base - 2 * scale, 5 * scale, 10 * scale, "win")
    + rect(x - 2, top + 1, w + 4, 2.5 * scale, "stoneD");
};

const frankreichaFeldblume = (x, base, height, color = "gold") =>
  rect(x - 1, base - height * .48, 2, height * .48, "trunk")
  + `<circle cx="${x}" cy="${base - height * .56}" r="3" ${f(color)}/>`
  + `<circle cx="${x}" cy="${base - height * .56}" r="1.2" ${f("w2")}/>`;

/** Enge Lyoner Uferhäuser mit drei sauber gesetzten Fensterreihen. */
function frankreichaLyonHaus(x, base, w, h, color, roof = "gable") {
  const top = base - h, wall = rect(x, top, w, h, color) + rect(x + w * .78, top, w * .22, h, "shade");
  const windows = [0, 1, 2].flatMap(row => [0, 1].map(col => {
    const wx = x + w * (col ? .68 : .24) - 1.8;
    const wy = top + 5 + row * 7.2;
    return rect(wx, wy, 3.6, 4.8, "win", 'rx=".7"')
      + rect(wx, wy + 4.8, 3.6, .8, "stoneD");
  })).join("");
  const cap = roof === "gable"
    ? shape(`M${x - .8} ${top}L${x + w / 2} ${top - 5}L${x + w + .8} ${top}z`, "roof")
    : rect(x - .5, top - 2, w + 1, 2.2, "roof");
  return wall + windows + cap;
}

Object.assign(ART, {
  lyon: () => `
    ${shape("M0 116Q22 93 48 88Q69 74 94 79Q121 69 145 82Q170 73 200 92V148H0z", "hill")}
    ${shape("M0 122Q36 103 67 106Q104 95 132 105Q164 93 200 108V148H0z", "leaf")}
    ${rect(0, 130, 200, 18, "sea")}

    ${rect(66, 40, 68, 44, "white")}${rect(126, 40, 8, 44, "shade")}
    ${shape("M64 41L100 23L136 41z", "white")}${shape("M100 23L136 41H100z", "shade")}
    ${rect(66, 40, 68, 3, "stoneD")}
    ${[81, 97, 113].map(x => arch(x, 39, 6, 10, "win")).join("")}
    ${[70, 81, 92, 108, 119, 130].map(x =>
      rect(x - 1.7, 44, 3.4, 36, "stone")
      + rect(x - 2.6, 44, 5.2, 2.4, "stoneD")
      + rect(x - 2.6, 77.6, 5.2, 2.4, "stoneD")
    ).join("")}
    ${rect(96, 56, 8, 28, "stoneD")}${arch(96, 83, 8, 18, "open")}
    ${rect(66, 82, 68, 3, "stoneD")}

    ${[56, 76, 114, 132].map((x, i) => {
      const w = [12, 10, 10, 12][i], base = i === 0 || i === 3 ? 82 : 62, right = x + w;
      const body = shape(`M${x + 2} 19L${x + w - 2} 19L${right} 22V${base - 3}L${right - 2} ${base}H${x + 2}L${x} ${base - 3}V22z`, "white")
        + shape(`M${x + w / 2} 19H${x + w - 2}L${right} 22V${base - 3}L${right - 2} ${base}H${x + w / 2}z`, "shade")
        + rect(x + 2, 25, w - 4, 2, "stoneD")
        + arch(x + w / 2 - 2.4, 43, 4.8, 13, "win")
        + rect(x + 1.6, 46, w - 3.2, 1.6, "stoneD")
        + rect(x + 2, 57, w - 4, base - 60, "stone")
        + rect(x + w * .67, 25, 1.1, base - 28, "stoneD");
      const crown = rect(x - 1, 17, w + 2, 2.5, "stoneD")
        + rect(x + 1, 14, w - 2, 3, "white")
        + range(Math.max(2, Math.floor(w / 3))).map(j => rect(x + 1 + j * ((w - 2) / Math.max(2, Math.floor(w / 3))), 14, 2, 3, "stone")).join("")
        + rect(x - 1, 19, w + 2, 2, "stone");
      return body + crown;
    }).join("")}
    ${rect(72, 39, 56, 3, "stoneD")}
    ${rect(99.3, 2, 1.4, 21, "gold")}${rect(96, 7, 8, 1.5, "gold")}

    ${[34, 40, 44, 37, 46, 39, 42, 35, 41].map((h, i) => {
      const x = 2 + i * (196 / 9), w = 196 / 9;
      return frankreichaLyonHaus(x, 122, w, h, ["w1", "w2", "w3", "w4", "w5"][i % 5], i % 3 === 1 ? "flat" : "gable");
    }).join("")}

    ${rect(0, 122, 200, 18, "stone")}
    ${range(5).map(i => arch(5 + i * 39, 140, 29, 18, "sea")).join("")}
    ${rect(0, 122, 200, 3, "stoneD")}${rect(0, 125, 200, 2, "stone")}
    ${range(6).map(i => rect(3 + i * 39, 127.5, 1.4, 3.5, "stoneD")).join("")}
    ${rect(0, 138, 200, 2, "stoneD")}`,

  avignon: () => {
    const body = (x0, x1, top, strip) => rect(x0, top, x1 - x0, 112 - top, "stone") + rect(x1 - strip, top, strip, 112 - top, "stoneD")
      + range(Math.floor((x1 - x0) / 10)).map(i => { const x = x0 + 2 + i * 10; return x + 5 <= x1 - 1 ? rect(x, top - 5, 5, 5, x + 5 > x1 - strip ? "stoneD" : "stone") : ""; }).join("");
    const niche = (x, base, h) => shape(`M${x} ${base}V${base - h + 6}Q${x} ${base - h + 2} ${x + 3} ${base - h}Q${x + 6} ${base - h + 2} ${x + 6} ${base - h + 6}V${base}z`, "stoneD");
    const pier = [4, 32, 60, 88].map(x => arch(x, 146, 22, 27, "sea")).join("");
    return `
    ${rect(0, 114, 200, 34, "sea")}
    ${shape("M0 96Q16 90 30 100Q38 106 42 118H0z", "leaf")}
    ${cypress(8, 104, 40)}${cypress(22, 106, 30)}
    ${shape("M100 112H200V140H154Q132 136 120 126Q108 122 100 118z", "rock")}${shape("M150 112H200V140H170Q154 130 150 112z", "rockD")}
    ${body(40, 84, 66, 4)}${body(84, 152, 38, 4)}${body(152, 196, 54, 4)}
    ${[42, 74].map(x => niche(x, 108, 30)).join("")}${rect(66, 70, 3, 4, "win")}${rect(42, 36, 14, 30, "stone")}${rect(52, 36, 4, 30, "stoneD")}${range(3).map(i => rect(42 + i * 5.25, 31, 3.5, 5, i == 2 ? "stoneD" : "stone")).join("")}${rect(41, 36, 16, 2.5, "stoneD")}${niche(45, 64, 22)}${rect(40, 108, 44, 4, "stoneD")}
    ${[88, 96, 135, 142].map(x => niche(x, 108, 40)).join("")}${[88, 96, 135, 142].map(x => niche(x, 62, 18)).join("")}
    ${rect(116, 44, 3, 6, "win")}${rect(84, 108, 68, 4, "stoneD")}${rect(84, 56, 64, 3, "stoneD")}
    ${rect(104, 76, 28, 36, "stoneD")}${rect(106, 78, 24, 34, "stone")}${arch(110, 112, 16, 30, "open")}${arch(113, 112, 10, 22, "dark")}
    ${[104, 124].map(x => rect(x, 64, 8, 14, "stone") + shape(`M${x - 1} 64L${x + 4} 50L${x + 9} 64z`, "roof") + rect(x + 3, 68, 2, 5, "win")).join("")}
    ${[156, 166, 176, 185].map(x => niche(x, 108, 34)).join("")}${rect(152, 108, 44, 4, "stoneD")}
    ${rect(170, 22, 20, 33, "w3")}${rect(184, 22, 6, 33, "shade")}${rect(168, 53, 24, 3, "stoneD")}
    ${shape("M168 22L180 8L192 22z", "roof")}${shape("M180 8L192 22H180z", "brick")}
    ${arch(174, 48, 5, 12, "win")}${arch(180, 48, 5, 12, "win")}${rect(170, 28, 20, 2, "stoneD")}
    ${rect(179.2, 2, 1.6, 7, "gold")}<circle cx="180" cy="3" r="2.4" ${f("gold")}/>${shape("M175 8Q178 4 180 6Q182 4 185 8z", "gold")}
    ${rect(0, 112, 112, 6, "stone")}${rect(0, 118, 112, 28, "stone")}${shape("M112 112H120V115L116 117L119 121L114 124L116 128L112 130z", "stone")}
    ${rect(0, 112, 120, 2, "stoneD")}${rect(0, 118, 120, 2, "stoneD")}
    ${pier}
    ${shape("M2 146H110V135Q104 134 100 146z", "sea")}
    
    ${rect(51, 97, 18, 15, "white")}${rect(63, 97, 6, 15, "shade")}${shape("M48 97L60 85L72 97z", "roof")}${arch(56, 112, 8, 12, "open")}${rect(59.2, 76, 1.6, 9, "gold")}${rect(57.5, 78, 5, 1.5, "gold")}
    ${rect(0, 136, 200, 12, "sea")}
    ${[8, 50, 96, 140, 178].map(x => rect(x, 140, 18, 1.8, "foam")).join("")}${[28, 74, 118, 160].map(x => rect(x, 145, 14, 1.8, "foam")).join("")}`;
  },

  arles: () => {
    const rim = (y, w = 86, ry = 25) => `M${100 - w} ${y}A${w} ${ry} 0 0 0 ${100 + w} ${y}`;
    const pt = (t, off) => [100 + 86 * Math.sin(t), 63 + 25 * Math.cos(t) + off];
    const row = (off, h, color) => range(17).map(i => {
      const t = -1.35 + i * 2.7 / 16, w = Math.max(2.4, 8.6 * Math.cos(t)), [x, y] = pt(t, off);
      return arch(x - w / 2, y, w, h, color);
    }).join("");
    const flower = (x, y) => `<rect x="${x - .8}" y="${y}" width="1.6" height="${148 - y}" ${f("green")}/>`
      + shape(`M${x} ${y + 9}q-6-5-9-1q4 4 9 1zM${x} ${y + 11}q6-5 9-1q-4 4-9 1z`, "leaf")
      + range(8).map(k => `<ellipse cx="${x}" cy="${y - 4.2}" rx="1.7" ry="3.3" ${f("gold")} transform="rotate(${k * 45} ${x} ${y})"/>`).join("")
      + `<circle cx="${x}" cy="${y}" r="2.9" ${f("trunk")}/><circle cx="${x}" cy="${y}" r="1.2" ${f("dark")}/>`;
    return `
    ${shape("M0 138Q46 124 100 132T200 126V148H0z", "hill")}
    ${shape(`M14 63V107A86 25 0 0 0 186 107V63z`, "stone")}
    ${shape("M186 63A86 25 0 0 1 164 79.7V123.7A86 25 0 0 0 186 107z", "shade")}
    <ellipse cx="100" cy="63" rx="86" ry="25" ${f("w3")}/>
    <ellipse cx="100" cy="62" rx="78" ry="22" ${f("stoneD")}/>
    ${[[72, 19.5], [63, 16.5], [54, 13.5]].map(([a, b]) => `<ellipse cx="100" cy="62" rx="${a}" ry="${b}" fill="none" stroke="var(--stone)" stroke-width="2.6"/>`).join("")}
    <ellipse cx="100" cy="62" rx="45" ry="10.5" ${f("w3")}/>
    <ellipse cx="100" cy="62" rx="31" ry="6.5" fill="none" stroke="var(--w1)" stroke-width="1.4"/>
    <path d="${rim(63)}" fill="none" stroke="var(--stoneD)" stroke-width="2"/>
    ${row(19, 14, "open")}
    <path d="${rim(85)}" fill="none" stroke="var(--stoneD)" stroke-width="2"/>
    ${row(42, 16, "open")}
    <path d="${rim(107)}" fill="none" stroke="var(--stoneD)" stroke-width="2.4"/>
    ${rect(22, 22, 18, 56, "w3")}${rect(33, 22, 7, 56, "shade")}${rect(20, 20, 22, 3, "stoneD")}
    ${[20, 26, 32, 38].map(x => rect(x, 16, 4, 4, "w3")).join("")}${rect(20, 74, 22, 3, "stoneD")}
    ${arch(26, 52, 6, 14, "open")}${arch(26, 38, 6, 10, "win")}${rect(26, 62, 6, 5, "stoneD")}
    ${cypress(192, 142, 84)}
    ${shape("M0 142Q50 134 100 141T200 138V148H0z", "leaf")}
    ${cypress(10, 144, 56)}
    ${[12, 36, 62, 88, 114, 140, 166, 192].map((x, i) => flower(x + (i % 3), 129 + (i * 5) % 7)).join("")}
    ${[24, 50, 76, 102, 128, 154, 180].map((x, i) => flower(x, 139 + (i * 3) % 4)).join("")}`;
  },
});

Object.assign(TRAVELLERS, {
  bauerHausboot: `<ellipse cx="0" cy="20" rx="33" ry="5" fill="#2a2230" opacity=".25"/>
    <path d="M-30 4h60l-5 13q-2 5-9 5h-32q-8 0-10-6z" fill="#2f7fb5" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-27 8h54" fill="none" stroke="#fffaf0" stroke-width="2.5"/>
    <path d="M-17 3v-16q0-3 3-3h28q3 0 3 3V3z" fill="#f2bd4b" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-13 -12h8v8h-8zM5 -12h8v8H5z" fill="#d9eef4" stroke="#2a2230" stroke-width="1.5"/>
    <path d="M-21 -16h42l-5 -6h-32z" fill="#d99a3b" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <g stroke="#2a2230" stroke-width="1.4" stroke-linejoin="round">
      <rect x="-29" y="7" width="12" height="6" rx="1" fill="#8b5a3c"/><rect x="17" y="7" width="12" height="6" rx="1" fill="#8b5a3c"/>
      <path d="M-26 7v-6M-22 7v-7M-19 7v-5M20 7v-5M24 7v-7M27 7v-6" fill="none" stroke="#4d9c56" stroke-width="1.6"/>
      <circle cx="-26" cy="0" r="2.4" fill="#e24a4a"/><circle cx="-22" cy="-1.5" r="2.4" fill="#f7c744"/><circle cx="-19" cy="1" r="2.4" fill="#e8749a"/>
      <circle cx="20" cy="1" r="2.4" fill="#e8749a"/><circle cx="24" cy="-1.5" r="2.4" fill="#f7c744"/><circle cx="27" cy="0" r="2.4" fill="#e24a4a"/>
    </g>
    <g stroke="#2a2230" stroke-width="2" stroke-linejoin="round" fill="#fffaf0">
      <path d="M-10 -22Q-9 -29 -5 -34H5Q9 -29 10 -22z"/>
      <rect x="-8" y="-36" width="16" height="4" rx="2" fill="#c8362f"/>
      <circle cx="0" cy="-42" r="8"/>
    </g>
    <circle cx="-3" cy="-43" r="1.3" fill="#2a2230"/><circle cx="3" cy="-43" r="1.3" fill="#2a2230"/>
    <path d="M-2 -39q2 1.500 4 0" fill="none" stroke="#2a2230" stroke-width="1.2" stroke-linecap="round"/>`,
});
