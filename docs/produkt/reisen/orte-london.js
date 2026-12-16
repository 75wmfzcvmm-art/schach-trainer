/* London-Orte und Läuferbus für die Reise „London-System“. Bauteile: zeichnungen.js */
Object.assign(ART, {
  greenwich: () => `
    ${shape("M0 148V128C18 108 40 90 64 88H150C172 88 190 110 200 128V148z", "hill")}${shape("M0 144q45-28 92-8t108-2v14H0z", "leaf")}
    ${cypress(10, 142, 25)}${bush(20, 141, 9)}${pine(184, 141, 30, 12)}${cypress(169, 141, 26)}
    ${rect(54, 63, 24, 28, "brick")}${rect(54, 63, 24, 2, "white")}${range(2).map(i => rect(61 + i * 10, 70, 4, 7, "win")).join("")}${rect(122, 63, 24, 28, "brick")}${rect(122, 63, 24, 2, "white")}${range(2).map(i => rect(129 + i * 10, 70, 4, 7, "win")).join("")}
    ${rect(49, 88, 102, 3, "white")}${range(18).map(i => rect(51 + i * 5.7, 82, 3.2, 6, "white")).join("")}${rect(48, 80, 104, 2.5, "white")}
    ${rect(76, 46, 48, 34, "brick")}${rect(76, 46, 4, 34, "white")}${rect(120, 46, 4, 34, "white")}${rect(76, 46, 48, 4, "white")}${range(4).map(i => rect(83 + i * 10, 54, 5, 10, "win")).join("")}
    ${rect(91, 28, 18, 19, "brick")}${rect(91, 28, 3, 19, "white")}${rect(106, 28, 3, 19, "white")}${rect(89, 26, 22, 3, "white")}${shape("M91 26l9-13 9 13z", "roof")}<path d="M100 14V5" fill="none" stroke="var(--dark)" stroke-width="1.5"/><circle cx="100" cy="9" r="3" ${f("accent")}/>
    ${range(4).map(i => arch(83 + i * 10, 80, 6, 12, "win")).join("")}
    ${rect(151, 60, 25, 30, "stone")}${rect(151, 60, 25, 3, "stoneD")}<path d="M151 60a12.5 13 0 0 1 25 0z" ${f("copper")}/><path d="M163 49v10" stroke="var(--stoneD)" stroke-width="1.5"/><circle cx="163.5" cy="48" r="1.5" ${f("gold")}/>
    ${rect(20, 118, 160, 30, "white")}${rect(18, 116, 164, 4, "stoneD")}${[38, 162].map(x => rect(x - 9, 98, 18, 19, "white") + rect(x + 4, 98, 5, 19, "shade") + arches(x - 7, 115, 2, 7.500, 5, 12, "win") + rect(x - 10.500, 96, 21, 3, "stoneD") + shape(`M${x - 8} 96a8 11 0 0 1 16 0z`, "copper") + rect(x - .8, 79, 1.600, 7, "gold") + `<circle cx="${x}" cy="79" r="2" ${f("gold")}/>`).join("")}
    ${arches(26, 148, 8, 19.400, 12, 23)}${bush(100, 117, 9)}${bush(80, 117, 7)}${bush(120, 117, 7)}`,

  towerbridge: () => {
    const turret = x => rect(x, 18, 7, 18, "stone") + rect(x - 1, 17, 9, 2.500, "stoneD") + shape(`M${x - 1} 17l4.500-13 4.500 13z`, "rockD");
    const tower = x => rect(x - 4, 116, 34, 32, "stone") + rect(x + 20, 116, 10, 32, "shade") + shape(`M${x + 3} 35L${x + 13} -4 ${x + 23} 35z`, "rockD") + `<circle cx="${x + 13}" cy="-5" r="2.200" ${f("gold")}/>`
      + turret(x - 1) + turret(x + 20) + rect(x, 34, 26, 80, "stone") + rect(x + 20, 34, 6, 80, "shade") + [34, 60].map(y => rect(x - 2, y, 30, 3, "stoneD")).join("")
      + [54, 76].map(y => arch(x + 4, y, 6, 12, "win") + arch(x + 16, y, 6, 12, "win")).join("") + arch(x + 5, 113, 16, 27);
    return `
      ${tower(50)}${tower(124)}
      ${rect(76, 48, 48, 5, "w5")}${rect(76, 55, 48, 4, "white")}${rect(72, 46, 5, 13, "stoneD")}${rect(123, 46, 5, 13, "stoneD")}
      <path d="M3 112Q28 78 50 48M197 112Q172 78 150 48" fill="none" stroke="var(--w5)" stroke-width="3" stroke-linecap="round"/>${[8, 14, 20, 26, 32, 38, 44, 156, 162, 168, 174, 180, 186, 192].map((x, i) => { const y = x < 50 ? 112 - (x - 3) * 64 / 47 : 48 + (x - 150) * 64 / 47; return rect(x, y, 1.4, 112 - y, "w5"); }).join("")}
      ${rect(0, 110, 50, 4, "stoneD")}${rect(150, 110, 50, 4, "stoneD")}${shape("M0 112h78q9 0 22-5 13 5 22 5h78v6H0z", "w5")}${rect(0,116,10,32,"stoneD")}${rect(190,116,10,32,"stoneD")}`;
  },

  bigben: () => `<g transform="translate(18 27) scale(.82)">
    ${shape("M0 135q46-14 94-7t106 1v19H0z", "hill")}
    ${rect(0, 70, 25, 70, "stone")}${rect(19, 70, 6, 70, "stoneD")}${range(3).map(i=>arch(8,128-i*18,7,12,"win")).join("")}${rect(-1, 64, 28, 6, "stoneD")}${crenels(1, 64, 5, 5, 4, "stone")}
    ${rect(27, 100, 123, 40, "stone")}${rect(27, 94, 123, 6, "stoneD")}${crenels(29, 94, 23, 5.2, 3.6, "stone")}${range(17).map(i => arch(31 + i * 6.8, 132, 4.4, 14, "win")).join("")}${range(15).map(i => arch(34 + i * 7.8, 112, 4.2, 12, "win")).join("")}
    ${[44, 74, 104, 132].map(x => `${rect(x, 72, 8, 23, "stone")}${rect(x - 2, 69, 12, 4, "stoneD")}${shape(`M${x - 1} 69l5-12 5 12z`, "rockD")}`).join("")}
    ${rect(146, 24, 28, 116, "stone")}${rect(169, 24, 5, 116, "stoneD")}${range(4).map(i => rect(150 + i * 6, 30, 1.4, 104, "white")).join("")}${range(4).map(i => rect(148, 38 + i * 25, 23, 1.5, "stoneD")).join("")}
    <circle cx="160" cy="51" r="12" ${f("gold")}/><circle cx="160" cy="51" r="9.5" ${f("white")}/><path d="M160 51l-4-5m4 5 6-2" stroke="var(--dark)" stroke-width="1.6" stroke-linecap="round"/>
    ${rect(147, 8, 26, 17, "stone")}${rect(168, 8, 5, 17, "shade")}${arches(150, 23, 3, 7.500, 5, 12)}${rect(144, 23, 32, 3, "stoneD")}${rect(145, 6, 30, 3, "stoneD")}
    ${shape("M146 6L153 -10H167L174 6z", "rockD")}${rect(152, -13, 16, 4, "gold")}${shape("M153 -13L160 -34 167 -13z", "rockD")}<circle cx="160" cy="-35" r="2.200" ${f("gold")}/>
    ${rect(0, 140, 200, 8, "stoneD")}${pine(185, 140, 31, 12)}${bush(176, 142, 8)}</g>`,
});

Object.assign(TRAVELLERS, {
  laeuferBus: `<ellipse cx="0" cy="20" rx="36" ry="4" fill="#2a2230" opacity=".25"/>
    <g stroke="#2a2230" stroke-width="2" stroke-linejoin="round" fill="#fffaf0" transform="translate(2 -24) scale(.9)"><path d="M-11 4q1-9 5-13q2-5 2-9h8q0 4 2 9q4 4 5 13z"/><path d="M0 -41q-10 9-8 18q1 6 8 6t8-6q2-9-8-18z"/><circle cx="0" cy="-42.500" r="3"/><path d="M2.500 -35l-4 8" stroke-linecap="round"/><g fill="#2a2230" stroke="none"><circle cx="-1.500" cy="-23" r="1.400"/><circle cx="5" cy="-23" r="1.400"/></g></g>
    <path d="M-33 15V-21q0-4 4-4H27q4 0 5 4l2 18V15z" fill="#d62828" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-28 -19h11v9h-11zM-14 -19h11v9h-11zM0 -19h11v9H0zM14 -19h14l1 9H14zM-28 -2h11v9h-11zM-14 -2h11v9h-11zM0 -2h11v9H0zM20 -2h12v9H20z" fill="#d9eef4"/>
    <path d="M-32 -6.500h64.500" stroke="#fffaf0" stroke-width="2.600"/><circle cx="31" cy="11" r="2" fill="#ffe27a"/>
    <g fill="#4a4152" stroke="#2a2230" stroke-width="2"><circle cx="-18" cy="14" r="6.500"/><circle cx="18" cy="14" r="6.500"/></g><circle cx="-18" cy="14" r="2.200" fill="#fffaf0"/><circle cx="18" cy="14" r="2.200" fill="#fffaf0"/>`,
});
