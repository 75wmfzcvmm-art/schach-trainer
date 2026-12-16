/* Indien-Orte und Königs-Luxuszug für die Reise-Karten. Bauteile: zeichnungen.js */
const indienKuppel = (cx, base, rx, h, color = "white") =>
  shape(`M${cx - rx} ${base}C${cx - rx * 1.08} ${base - h * .35} ${cx - rx * .62} ${base - h * .78} ${cx} ${base - h}C${cx + rx * .62} ${base - h * .78} ${cx + rx * 1.08} ${base - h * .35} ${cx + rx} ${base}z`, color)
  + rect(cx - rx - 1.5, base - 1.5, rx * 2 + 3, 2.5, "stoneD", 'rx="1"')
  + rect(cx - .8, base - h - 5, 1.6, 6, "gold") + `<circle cx="${cx}" cy="${base - h - 6}" r="1.7" ${f("gold")}/>`;
const indienPalmenblatt = (x, y, flip = 1) => shape(`M${x} ${y}q${flip * 8} -8 ${flip * 15} -2q${-flip * 8} 0 ${-flip * 15} 2q${flip * 9} -2 ${flip * 13} 5q${-flip * 9} -1 ${-flip * 13} -5z`, "leaf");
const indienPalme = (x, base, h) => shape(`M${x - 1} ${base}q3 -${h * .52} 0 -${h}l3 0q-1 ${h * .55} 2 ${h}z`, "trunk")
  + [0, 1, 2, 3, 4].map(i => indienPalmenblatt(x + 1, base - h, i % 2 ? -1 : 1)).join("");
const indienMinarett = (x, base, h, color = "white") => {
  const top = base - h;
  return rect(x - 3.2, top + 8, 6.4, h - 8, color) + rect(x + 1.4, top + 8, 1.8, h - 8, "shade")
    + rect(x - 4.5, top + 7, 9, 2.5, "stoneD") + rect(x - 3.8, top + 3, 7.6, 4, color)
    + indienKuppel(x, top + 3, 3.8, 6, color) + rect(x - 4.7, base - 2, 9.4, 2, "stoneD");
};
const indienHawaWindow = (x, y, w = 5) => `<path d="M${x} ${y + 9}v-4a${w / 2} ${w / 2} 0 0 1 ${w} 0v4z" fill="var(--win)" stroke="var(--white)" stroke-width="1.1"/>`
  + shape(`M${x - 1} ${y + 10}h${w + 2}q1-2 0-3h-1v-1q-2-2-${w / 2} 0t-${w / 2} 0v1h-1q-1 1 0 3z`, "w3")
  + indienKuppel(x + w / 2, y + 1, w / 2 + .7, 3.2, "w2");
const indienElefant = (x, base) => `<g transform="translate(${x} ${base})">
  ${rect(9, -12, 7, 12, "rockD")}${rect(20, -12, 7, 12, "rockD")}
  ${shape("M4 -14Q2 -31 17 -33H33Q47 -33 46 -18V-10H4z", "rock")}
  ${shape("M40 -33Q47 -33 46 -18V-10H38z", "rockD")}
  ${rect(30, -12, 8, 12, "rock")}${rect(39, -12, 8, 12, "rock")}${rect(30, -3, 8, 3, "rockD")}${rect(39, -3, 8, 3, "rockD")}${rect(9, -3, 7, 3, "stoneD")}${rect(20, -3, 7, 3, "stoneD")}
  ${shape("M32 -34Q35 -41 45 -41Q56 -40 56 -29V-20Q50 -14 38 -18Q31 -26 32 -34z", "rock")}
  ${shape("M50 -28L58 -28Q61 -14 57 -5Q55 -1 51 -2Q49 -3 51 -5Q54 -8 53 -14Q52 -19 49 -22z", "rock")}
  ${shape("M52 -19Q61 -17 65 -25Q62 -11 53 -13z", "white")}
  ${shape("M30 -36Q20 -42 23 -28Q26 -14 36 -17Q41 -24 38 -34z", "rockD")}${shape("M30 -33Q24 -36 26 -27Q28 -19 34 -21Q37 -26 35 -32z", "rock")}
  ${shape("M7 -33Q20 -37 33 -33V-15Q20 -11 7 -15z", "accent")}${rect(7, -20, 26, 2.4, "gold")}${range(6).map(i => shape(`M${8 + i * 4.2} -17.600l2.100 3.400 2.100-3.400z`, "gold")).join("")}${shape("M17 -31l3-4 3 4-3 4z", "gold")}
  ${shape("M40 -40l5-3 5 3-5 5z", "accent")}${shape("M43.500 -39l1.500-2 1.500 2-1.500 2z", "gold")}
  <circle cx="50" cy="-31" r="1.300" ${f("dark")}/></g>`;

Object.assign(ART, {
  udaipur: () => `
    ${shape("M0 48Q26 26 54 42T108 35T160 37T200 28V148H0z", "hill")}${shape("M0 69Q45 50 88 64T158 57T200 52V148H0z", "leaf")}
    ${shape("M0 126q24-9 46-4t48 0 50-2 56 2v26H0z", "sea")}
    ${indienPalme(24, 103, 27)}${indienPalme(178, 101, 31)}
    ${rect(23, 80, 154, 49, "white")}${rect(159, 80, 18, 49, "shade")}
    ${rect(18, 78, 164, 4, "stoneD", 'rx="1"')}${rect(25, 72, 150, 6, "white")}
    ${arches(29, 128, 12, 12.2, 8, 25, "sea")}${range(12).map(i => rect(29 + i * 12.2, 107, 8, 2, "stoneD")).join("")}
    ${[38, 77, 116, 155].map(x => rect(x - 8, 54, 16, 20, "white") + rect(x + 4, 54, 4, 20, "shade") + arch(x - 4, 73, 8, 12, "sea") + rect(x - 10, 52, 20, 3, "stoneD") + indienKuppel(x, 52, 10, 11, "white")).join("")}
    ${rect(68, 43, 64, 10, "white")}${range(7).map(i => rect(70 + i * 10, 38, 4, 7, "stoneD")).join("")}${indienKuppel(100, 38, 13, 14, "white")}
    ${shape("M13 131q38-4 75 0t99-1v5H13z", "stone")}<path d="M20 137q30 3 60 0t58 0 42 0" fill="none" stroke="var(--w3)" stroke-width="2"/>
    ${shape("M34 151q8 6 21 5t18-6l-4-1H39z", "trunk")}${rect(49, 126, 2, 24, "trunk")}${shape("M51 127l16 22H51z", "w3")}<path d="M38 151h28" fill="none" stroke="var(--gold)" stroke-width="1.5"/>`,

  jodhpur: () => `
    ${shape("M0 92Q26 72 56 80T112 70T156 76T200 66V148H0z", "hill")}
    ${shape("M0 116L10 104L20 98L22 88H178L180 98L190 104L200 116V148H0z", "rock")}
    ${shape("M0 116L10 104L20 98L24 112L14 148H0zM56 88h22l-6 24 8 36H46l6-30zM118 88h26l8 22-6 38h-22l4-34zM176 98l14 6 10 12v32h-20z", "rockD")}
    ${rect(24, 58, 152, 30, "stone")}${rect(158, 58, 18, 30, "shade")}${rect(21, 54, 158, 5, "stoneD")}${crenels(23, 54, 21, 7.4, 4.4, "stone")}
    ${[34, 60, 86, 112, 138].map(x => arch(x, 86, 14, 22, "open") + rect(x - 1, 86, 16, 2.5, "stoneD")).join("")}
    ${rect(46, 36, 108, 19, "brick")}${rect(140, 36, 14, 19, "shade")}${rect(43, 32, 114, 5, "stoneD")}${crenels(45, 32, 15, 7.6, 4.6, "brick")}
    ${[56, 82, 108, 134].map(x => indienHawaWindow(x, 40, 7)).join("")}
    ${[33, 167].map(x => rect(x - 9, 44, 18, 44, "stone") + rect(x + 3, 44, 6, 44, "shade") + rect(x - 11, 41, 22, 4, "stoneD") + arch(x - 3, 70, 6, 12, "win") + rect(x - 6, 31, 12, 11, "brick") + rect(x - 8, 29, 16, 3, "stoneD") + indienKuppel(x, 29, 8, 8, "roof")).join("")}
    ${rect(66, 22, 68, 11, "stone")}${rect(122, 22, 12, 11, "shade")}${rect(64, 20, 72, 3, "stoneD")}
    ${[74, 100, 126].map(x => rect(x - 6, 12, 12, 9, "brick") + rect(x - 2.2, 14, 4.4, 7, "open", 'rx="2"') + rect(x - 8, 10, 16, 3, "stoneD") + indienKuppel(x, 10, 8, 7, "roof")).join("")}
    ${rect(95, 20, 10, 2, "gold")}
    ${houses([[0, 146, 22, 26, "sea"], [22, 146, 25, 34, "foam"], [46, 146, 24, 28, "win"], [70, 146, 24, 38, "sea"], [94, 146, 24, 30, "foam"], [118, 146, 24, 36, "win"], [142, 146, 27, 28, "sea"], [169, 146, 31, 36, "foam"]], i => ({ roof: "flat", cols: 2, rows: 2, door: false }))}
    ${rect(0, 145, 200, 5, "stoneD")}<path d="M0 151q45-3 90 0t110 0" fill="none" stroke="var(--sea)" stroke-width="2"/>`,

  jaipur: () => {
    const W = [140, 118, 96, 74, 52];
    const tiers = W.map((w, r) => {
      const y = 122 - r * 24, x = 100 - w / 2, count = Math.floor((w - 6) / 11), x0 = x + (w - count * 11) / 2 + 2.5;
      const c = r % 2 ? "w4" : "w2";
      return rect(x, y, w, 24, c) + rect(x + w - 8, y, 8, 24, "shade")
        + [3, 13].map(dy => range(count).map(i => indienHawaWindow(x0 + i * 11, y + dy, 6)).join("")).join("")
        + rect(x - 2, y - 1, w + 4, 3, "roof")
        + [x + 1, x + w - 6].map(px => rect(px, y - 8, 5, 8, c) + indienKuppel(px + 2.5, y - 8, 4, 5, "roof")).join("");
    }).join("");
    return `
    ${shape("M0 142Q30 118 70 126T140 120T200 124V148H0z", "hill")}${shape("M0 138q50-14 100-6t100-4v20H0z", "leaf")}
    ${tiers}
    ${shape("M74 26C74 12 88 6 100 6C112 6 126 12 126 26z", "w2")}${shape("M100 6C112 6 126 12 126 26h-14C112 16 108 8 100 6z", "shade")}${arch(94, 26, 12, 14, "win")}
    ${rect(99, 0, 2, 7, "gold")}<circle cx="100" cy="2" r="1.8" ${f("gold")}/>
    ${rect(28, 144, 144, 4, "stoneD")}${arch(91, 144, 18, 24, "open")}${rect(88, 118, 24, 3, "gold")}
    ${indienElefant(8, 148)}${shape("M0 149q40-4 82-2t118 0v3H0z", "stoneD")}`;
  },

  agra: () => `
    ${shape("M0 117Q28 99 53 109T100 103T150 109T200 101V148H0z", "hill")}
    ${shape("M0 133Q50 128 100 131T200 129V148H0z", "leaf")}
    ${rect(22, 121, 156, 2.5, "stoneD")}${rect(24, 123, 152, 8, "white")}${rect(24, 128, 152, 3, "shade")}${rect(22, 130, 156, 2.5, "stoneD")}
    ${[[24, 84], [49, 96], [151, 96], [176, 84]].map(([x, h]) => indienMinarett(x, 130, h)).join("")}
    ${rect(86, 52, 28, 15, "white")}${rect(108, 52, 6, 15, "shade")}${rect(84, 50, 32, 3, "stoneD")}${[89.5, 97.5, 105.5].map(x => arch(x, 66, 5, 9, "win")).join("")}
    ${shape("M86 52C79 47 77 42 78 37C79 25 92 22 100 12C108 22 121 25 122 37C123 42 121 47 114 52z", "white")}
    ${shape("M104 17C114 24 122 28 122 37C123 42 121 47 114 52H106C112 44 113 28 104 17z", "shade")}${rect(84, 51, 32, 2, "stoneD")}
    ${rect(97, 11, 6, 2, "gold")}${rect(99, 2, 2, 10, "gold")}<circle cx="100" cy="2.5" r="1.8" ${f("gold")}/>
    ${rect(62, 66, 76, 56, "white")}${rect(126, 66, 12, 56, "shade")}${rect(60, 64, 80, 3, "stoneD")}
    ${[71, 129].map(x => rect(x - 6, 57, 2, 8, "white") + rect(x + 4, 57, 2, 8, "white") + rect(x - 4, 59, 8, 6, "open") + rect(x - 7, 55.5, 14, 2, "stoneD") + indienKuppel(x, 55.5, 6, 8, "white")).join("")}
    ${shape("M82 122V84Q82 76 100 67Q118 76 118 84V122z", "stone")}${shape("M86 122V90Q86 80 100 71Q114 80 114 90V122z", "shade")}${shape("M90 122V92Q90 84 100 76Q110 84 110 92V122z", "open")}
    ${[[65, 98, 22], [65, 72, 20], [123, 98, 22], [123, 72, 20]].map(([x, y, h]) => arch(x, y + h, 12, h, "stone") + arch(x + 1.8, y + h, 8.4, h - 2.5, "open")).join("")}
    ${rect(62, 96, 76, 1.8, "stoneD")}${rect(82, 120, 36, 2, "stoneD")}
    ${shape("M73 139H127L132 148H68z", "stone")}${shape("M92 130H108L125 148H75z", "sea")}${shape("M92 130H108L110 134H90z", "w3")}
    ${shape("M98.500 133h3l3.500 15h-10z", "foam")}${rect(86, 138, 28, 1, "foam")}${rect(82, 143, 36, 1, "foam")}
    ${[[30, 141, 34], [44, 143, 38], [58, 145, 42]].map(([x, b, h]) => cypress(x, b, h)).join("")}${[[170, 141, 34], [156, 143, 38], [142, 145, 42]].map(([x, b, h]) => cypress(x, b, h)).join("")}`,
});

Object.assign(TRAVELLERS, {
  koenigZug: `<ellipse cx="0" cy="20" rx="36" ry="4.5" fill="#2a2230" opacity=".25"/>
    <g stroke="#2a2230" stroke-width="2" stroke-linejoin="round">
      <path d="M4 6h5v5h-5z" fill="#6b4a35"/>
      <path d="M9 -6h9q2 0 2 2v12h-11z" fill="#8f2436"/><path d="M7 -10h14v4h-14z" fill="#f2b544"/>
      <path d="M18 -2h13q2 5 0 12H18z" fill="#4a4152"/><path d="M25 -12h5v10h-5z" fill="#4a4152"/><path d="M23 -16h9l-2 4h-5z" fill="#f2b544"/>
      <path d="M18 3h14" stroke="#f2b544" fill="none"/>
      <circle cx="14" cy="14" r="5" fill="#4a4152"/><circle cx="27" cy="14" r="5" fill="#4a4152"/><circle cx="14" cy="14" r="1.8" fill="#f2b544" stroke="none"/><circle cx="27" cy="14" r="1.8" fill="#f2b544" stroke="none"/>
    </g>
    <g fill="#fffaf0" opacity=".85"><circle cx="27" cy="-19" r="2.600"/><circle cx="30" cy="-25" r="3.400"/><circle cx="35" cy="-30" r="2.400"/></g>
    <g transform="translate(-15 2) scale(1.1) translate(12 0)" stroke="#fffaf0" stroke-width="2" stroke-linejoin="round" fill="#3a3350">
      <path d="M-23 3q0-5 4-5h14q4 0 4 5z"/><path d="M-21 -1Q-18 -12 -17 -22h10Q-6 -12 -3 -1z"/><rect x="-21" y="-26" width="18" height="5" rx="2.500"/>
      <circle cx="-12" cy="-33" r="7"/>
      <path d="M-19 -39l-1-10 5 4 3-6 3 6 5-4-1 10z" fill="#f2b544" stroke="#2a2230" stroke-width="1.600"/>
      <path d="M-12 -50v-11M-15.500 -57h7" fill="none" stroke="#f2b544" stroke-width="2.600" stroke-linecap="round"/>
      <circle cx="-15" cy="-33" r="1.500" fill="#fffaf0" stroke="none"/><circle cx="-9" cy="-33" r="1.500" fill="#fffaf0" stroke="none"/>
    </g>
    <g stroke="#2a2230" stroke-width="2" stroke-linejoin="round">
      <path d="M-34 -14q4 0 4 6h-0v-0 M-34 -6V-16q5 0 6 5h38V10H-34z" fill="#8f2436"/>
      <path d="M-34 -6h44" fill="none" stroke="#f2b544" stroke-width="2"/><path d="M-32 2h40" fill="none" stroke="#f2b544" stroke-width="1.400"/>
      <circle cx="-23" cy="14" r="6" fill="#4a4152"/><circle cx="-4" cy="14" r="6" fill="#4a4152"/><circle cx="-23" cy="14" r="2.200" fill="#f2b544" stroke="none"/><circle cx="-4" cy="14" r="2.200" fill="#f2b544" stroke="none"/>
    </g>`,
});
