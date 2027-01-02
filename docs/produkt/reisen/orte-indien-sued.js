/* Orte des Königsindischen Angriffs: Mumbai, Hampi, Kerala. Bauteile: zeichnungen.js, orte-indien.js, orte-neu-bauteile.js */
Object.assign(ART, {
  mumbai: () => `
    ${neuBlock(4, 130, 44, 62, "w3", .2)}${rect(2, 66, 48, 3, "stoneD")}${neuFenster(9, 74, 4, 3, 9.500, 17, 5, 10, { round: true })}${[10, 42].map(x => indienKuppel(x, 66, 6, 8, "roof")).join("")}${indienKuppel(26, 66, 11, 15, "roof")}
    ${neuBlock(154, 130, 44, 54, "w4", .2)}${rect(152, 74, 48, 3, "stoneD")}${neuFenster(159, 82, 4, 2, 9.500, 19, 5, 11, { round: true })}${[160, 192].map(x => indienKuppel(x, 74, 6, 8, "copper")).join("")}
    ${neuBlock(50, 132, 100, 82, "w1", .1)}${rect(47, 50, 106, 5, "stoneD")}${range(13).map(i => rect(50 + i * 7.900, 45, 5, 6, "w1")).join("")}
    ${[[56], [78], [113], [135]].map(([x]) => rect(x - 1, 28, 11, 22, "w1") + rect(x + 6, 28, 4, 22, "shade") + arch(x + 1.500, 46, 6, 12, "open") + rect(x - 3, 26, 15, 3, "stoneD") + indienKuppel(x + 4.500, 26, 6, 8, "w1")).join("")}
    ${shape("M76 132V86Q76 66 100 58Q124 66 124 86V132z", "stoneD")}${shape("M81 132V88Q81 72 100 64Q119 72 119 88V132z", "sea")}${shape("M81 126h38v6H81z", "stone")}
    ${[56, 130].map(x => arch(x, 132, 14, 40, "stoneD") + arch(x + 2, 132, 10, 36, "open") + range(3).map(r => range(3).map(c => `<circle cx="${x + 3 + c * 4}" cy="${68 + r * 6}" r="1.500" ${f("stoneD")}/>`).join("")).join("")).join("")}${rect(50, 62, 100, 2, "stoneD")}
    ${rect(0, 130, 200, 7, "stoneD")}${rect(0, 130, 200, 2, "w3")}${neuWasser(137, 11, 7)}
    ${[[22, 138], [150, 139]].map(([x, y]) => shape(`M${x} ${y}h30q-3 7-8 7h-14q-5 0-8-7z`, "accent") + rect(x + 7, y - 7, 16, 7, "white") + rect(x + 5, y - 9, 20, 2.500, "w1")).join("")}
    ${neuPalme(10, 134, 30)}${neuPalme(190, 134, 30)}`,

  hampi: () => `
    ${shape("M0 108Q22 84 40 92Q52 70 76 84Q96 66 118 82Q142 62 160 80Q184 72 200 96V148H0z", "rock")}${shape("M40 92q12 4 14 20l-22 4zM118 82q12 6 10 24l-22 0zM160 80q16 6 16 26l-20 2z", "rockD")}
    ${shape("M128 104V88l6-4 2-14 4-3 1-14 4-4 2-13h8l2 13 4 4 1 14 4 3 2 14 6 4v16z", "w1")}${[84, 70, 53].map((y, i) => rect(134 + i * 4.500, y, 34 - i * 9, 2.500, "stoneD")).join("")}${[[143, 89, 5], [149, 89, 5], [155, 89, 5], [146, 74, 4], [152, 74, 4], [148.500, 58, 4]].map(([x, y, w]) => rect(x, y, w, 8, "open", 'rx="1.500"')).join("")}${shape("M145 36q6-7 12 0z", "gold")}
    ${shape("M0 124Q60 108 120 114T200 110V148H0z", "w1")}${shape("M0 134Q70 124 130 128T200 126V148H0z", "stone")}
    ${rect(28, 118, 76, 8, "stoneD")}${rect(32, 112, 68, 7, "stone")}
    ${[36, 46, 82, 92].map(x => rect(x, 84, 5, 29, "stone") + rect(x + 3, 84, 2, 29, "shade") + rect(x - 1, 82, 7, 3, "stoneD")).join("")}${rect(50, 84, 32, 29, "open")}${rect(58, 92, 16, 21, "dark")}
    ${shape("M24 82Q66 72 108 82L102 74H30z", "stoneD")}${rect(34, 64, 64, 10, "stone")}${neuFenster(38, 66, 8, 1, 7.300, 1, 4, 6, { color: "open" })}${rect(31, 61, 70, 3.500, "stoneD")}${shape("M42 61q24-22 48 0z", "stone")}${shape("M66 50q16 0 24 11H74z", "shade")}${neuKnauf(66, 51, 8)}
    ${[40, 92].map(x => `<circle cx="${x}" cy="130" r="14" ${f("stoneD")}/><circle cx="${x}" cy="130" r="11" ${f("stone")}/>` + range(8).map(i => `<path d="M${x} 130L${n1(x + 11 * Math.cos(i * .785))} ${n1(130 + 11 * Math.sin(i * .785))}" stroke="var(--stoneD)" stroke-width="1.700"/>`).join("") + `<circle cx="${x}" cy="130" r="3.500" ${f("stoneD")}/>`).join("")}
    ${indienElefant(122, 146)}${neuPalme(192, 142, 42)}${neuPalme(10, 128, 34)}${bush(18, 146, 8)}`,

  kerala: () => `
    <circle cx="146" cy="40" r="20" ${f("lamp")}/><circle cx="146" cy="40" r="15" ${f("gold")}/>
    ${shape("M0 92Q50 74 104 84T200 78V112H0z", "hill")}${shape("M0 104Q60 92 120 98T200 94V116H0z", "green")}
    ${[[10, 110, 52], [28, 108, 64], [46, 108, 48], [166, 106, 62], [184, 108, 50], [154, 106, 42], [62, 106, 38]].map(([x, b, h]) => neuPalme(x, b, h)).join("")}
    ${houses([[78, 106, 20, 14, "w3"], [102, 105, 20, 14, "w1"]], () => ({ rows: 1, door: false }))}
    ${shape("M0 106Q60 100 120 104T200 102V148H0z", "sea")}${shape("M128 104h36l10 20h-56z", "gold", 'opacity=".35"')}
    ${shape("M24 122Q16 108 12 104Q20 104 30 116H168Q180 114 192 100Q190 120 178 132Q172 138 158 138H52Q34 138 24 122z", "trunk")}${shape("M28 124H182L178 131H32z", "rockD")}
    ${shape("M44 117V98Q46 74 78 72Q112 66 146 72Q164 76 166 117z", "w1")}${shape("M146 72Q164 76 166 117H150Q152 84 146 72z", "shade")}${[56, 74, 92, 110, 128].map(x => `<path d="M${x} 73Q${x - 6} 92 ${x - 4} 117" fill="none" stroke="var(--stoneD)" stroke-width="1.300"/>`).join("")}
    ${[54, 78, 102, 126].map(x => shape(`M${x} 112V98q0-8 7.500-8t7.500 8v14z`, "open") + rect(x - 1, 111, 17, 2.500, "trunk")).join("")}${rect(40, 114, 130, 3, "trunk")}${shape("M70 72q4-10 18-11h24q12 2 14 10z", "stoneD")}
    ${rect(158, 90, 1.400, 24, "trunk")}${shape("M159 90h11l-3 3.500 3 3.500h-11z", "accent")}
    ${[[10, 142], [60, 144], [110, 141], [150, 145], [176, 140]].map(([x, y]) => rect(x, y, 18, 1.400, "foam", 'rx=".7"')).join("")}${shape("M88 146q6-5 12 0z", "leaf")}${`<circle cx="94" cy="142" r="2.500" ${f("w4")}/>`}${shape("M30 147q5-4 10 0z", "leaf")}`,
});
Object.assign(TRAVELLERS, {
  /* Weißer König auf dem Elefanten */
  koenigElefant: neuSchatten(33, 21) + neuLinie(`<path d="M-25 20V2q0-13 14-13H8q14 0 14 12v19h-9V9H-4v11h-9V10l-3 1v9z" fill="#a9a3b4"/><path d="M-25-2q-5 3-4 11" fill="none"/><path d="M26-4q5 4 4 11-1 7 5 6" fill="none" stroke-width="9.500"/><circle cx="18" cy="-9" r="11.500" fill="#a9a3b4"/><path d="M25-5q6 5 5 12-1 7 5 6" fill="none" stroke="#a9a3b4" stroke-width="5.500"/><path d="M10-16q-9 0-8 10 1 9 9 9 6-3 5-13z" fill="#8f89a0"/><path d="M21 1q5 4 9-1" fill="none" stroke="#2a2230" stroke-width="4.400"/><path d="M21 1q5 4 9-1" fill="none" stroke="#fffaf0" stroke-width="2.200"/><circle cx="22.500" cy="-11.500" r="1.600" fill="#2a2230" stroke="none"/><path d="M-20-10H4V5q-12 5-24 0z" fill="#d62828"/><path d="M-20 1q12 5 24 0" fill="none" stroke="#f2b544" stroke-width="2"/>`) + neuFigur("koenig", -8, -10, { s: .86 }),
});
