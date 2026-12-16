/* Orte der Reise „Frankreich B“ und Bauer auf dem Fahrrad. Bauteile: zeichnungen.js */
const frankreichbPalme = (x, base, h, spread = 12) => {
  const top = base - h;
  return shape(`M${x - 1.8} ${base}Q${x + 1} ${base - h * .48} ${x} ${top}Q${x + 2.8} ${base - h * .42} ${x + 2} ${base}z`, "trunk")
    + [[-1, -1, -spread, -h * .04], [0, 0, -spread * .82, h * .08], [1, 1, -spread * .5, h * .13], [0, 2, spread * .5, h * .13], [0, 1, spread * .9, h * .07], [0, 0, spread, -h * .01], [-1, -1, spread * .72, -h * .12]].map(([a, b, dx, dy]) => shape(`M${x} ${top + 2}Q${x + dx * .35} ${top + dy * .4} ${x + dx} ${top + dy}Q${x + dx * .45} ${top + dy * .15} ${x + a} ${top + b}z`, "green")).join("");
};
const frankreichbParasol = (x, base, r = 7) => rect(x - .6, base - r * 1.35, 1.2, r * 1.35, "trunk")
  + shape(`M${x-r} ${base-r*.7}Q${x} ${base-r*2} ${x+r} ${base-r*.7}Q${x} ${base-r*.3} ${x-r} ${base-r*.7}z`, "accent")
  + shape(`M${x} ${base-r*1.35}L${x} ${base-r*.5}Q${x-r*.35} ${base-r*.45} ${x-r} ${base-r*.7}Q${x-r*.55} ${base-r*1.18} ${x} ${base-r*1.35}z`, "white");

const frankreichbBoot = (x, y, c, m) => rect(x - .6, y - m, 1.2, m, "trunk")
  + shape(`M${x + 1} ${y - m + 3}L${x + 1} ${y - 5}L${x + 9} ${y - 5}z`, "white") + shape(`M${x - 1} ${y - m * .7}L${x - 1} ${y - 5}L${x - 7} ${y - 5}z`, "w3")
  + shape(`M${x - 16} ${y - 3}h32q-3 8-8 8h-16q-5 0-8-8z`, c) + rect(x - 15, y - 3, 30, 1.600, "white");

Object.assign(ART, {
  marseille: () => `
    ${shape("M0 148V90Q26 88 46 86Q62 80 70 78H130Q138 80 154 86Q174 88 200 88V148z", "hill")}
    ${shape("M0 100Q34 98 60 90Q74 84 84 82Q70 100 52 106Q24 114 0 114z", "leaf")}${shape("M200 100Q166 98 140 90Q126 84 116 82Q130 100 148 106Q176 114 200 114z", "leaf")}
    ${[[30,100,30],[42,96,38],[158,96,38],[170,100,30],[16,102,26],[184,102,26]].map(([x,b,h])=>cypress(x,b,h)).join("")}
    <g transform="translate(100 78) scale(1.1) translate(-100 -70)">
    ${rect(60, 70, 80, 11, "stone")}${rect(60, 70, 80, 2.500, "stoneD")}${range(8).map(i=>arch(65+i*9.5,81,5,8,"stoneD")).join("")}
    ${rect(68, 48, 64, 23, "white")}${rect(120, 48, 12, 23, "shade")}
    ${range(5).map(i => rect(68, 51 + i * 4.8, 64, 2.400, i % 2 ? "w3" : "w5")).join("")}
    ${shape("M66 48Q77 28 88 48z", "copper")}${shape("M112 48Q123 28 134 48z", "copper")}${rect(76, 31, 1.200, 6, "gold")}${rect(122, 31, 1.200, 6, "gold")}
    ${rect(66, 47, 68, 3, "stoneD")}
    ${rect(91, 16, 18, 33, "white")}${rect(103, 16, 6, 33, "shade")}
    ${range(6).map(i => rect(91, 19 + i * 5, 18, 2.500, i % 2 ? "w3" : "w5")).join("")}
    ${rect(89, 13, 22, 4, "stoneD")}${arch(94, 36, 4.500, 11, "open")}${arch(101.500, 36, 4.500, 11, "open")}
    ${shape("M91 13L100 5L109 13z", "copper")}
    ${rect(98.500, 3.500, 3, 3, "stoneD")}
    ${shape("M100 1.500q-2.500 0-2.500 2.500l-1 3h7l-1-3q0-2.500-2.500-2.500z", "gold")}${shape("M99.200 2q.8-1.500 1.600 0z", "gold")}
    ${arch(95.500, 70, 9, 15, "open")}${range(4).map(i => arch(73 + i * 6.500 + (i > 1 ? 36 : 0), 66, 4, 10, "win")).join("")}
    </g>
    ${[[0,132,18,21,"w2"],[17,132,17,20,"w4"],[33,132,18,28,"w1"],[50,132,17,21,"w3"],[66,132,18,18,"w5"],[83,132,17,25,"w2"],[99,132,18,20,"w4"],[116,132,17,28,"w1"],[132,132,18,21,"w5"],[149,132,17,26,"w3"],[165,132,18,20,"w2"],[182,132,18,26,"w4"]].map(([x,b,w,h,c],i)=>house(x,b,w,h,c,{roof:i%3===1?"flat":"gable",cols:2,rows:Math.floor((h-8)/12),door:false})).join("")}
    ${rect(0, 132, 200, 11, "stone")}${rect(0, 132, 200, 3, "stoneD")}${range(20).map(i=>rect(1+i*10,137,8,1.600,"stoneD")).join("")}
    ${rect(0, 143, 200, 3, "stoneD")}
    ${[[18,"accent",44],[52,"w1",36],[86,"w5",48],[120,"accent",38],[152,"w1",46],[182,"w5",34]].map(([x,c,m])=>frankreichbBoot(x,150,c,m)).join("")}`,

  nizza: () => `
    ${shape("M0 118Q38 108 72 112T142 107Q177 103 200 111V148H0z", "hill")}
    ${shape("M0 141Q48 130 100 137T200 130V148H0z", "stone")}
    ${frankreichbPalme(12,120,56,11)}${frankreichbPalme(39,117,43,9)}${frankreichbPalme(66,120,53,10)}
    ${frankreichbPalme(139,119,51,10)}${frankreichbPalme(166,120,43,9)}${frankreichbPalme(192,121,58,11)}
    ${house(2,130,19,36,"w2",{roof:"flat",cols:1,rows:2,door:false})}${house(18,128,19,43,"w4",{roof:"gable",cols:1,rows:2,door:false})}
    ${house(40,130,19,35,"w1",{roof:"flat",cols:1,rows:2,door:false})}${house(58,128,18,42,"w5",{roof:"gable",cols:1,rows:2,door:false})}
    ${house(143,130,18,37,"w4",{roof:"gable",cols:1,rows:2,door:false})}${house(160,129,19,42,"w2",{roof:"flat",cols:1,rows:2,door:false})}${house(179,130,20,38,"w1",{roof:"gable",cols:1,rows:2,door:false})}
    ${rect(62,76,80,54,"white")}${rect(129,76,13,54,"shade")}
    ${rect(58,73,88,5,"stoneD")}${rect(61,69,82,4,"w3")}
    ${range(8).map(i=>rect(65+i*10,82,2.4,42,"stoneD")+rect(66+i*10,84,5.4,8,"win")+rect(66+i*10,101,5.4,8,"win")).join("")}
    ${rect(58,92,88,2.8,"stoneD")}${rect(58,111,88,2.8,"stoneD")}
    ${rect(89,42,27,27,"w4")}${rect(94,35,17,9,"white")}${shape("M84 43a18.500 23 0 0 1 37 0z", "w4")}
    ${shape("M83 43a19.500 24 0 0 1 39 0z", "white")}${rect(84,42,38,3,"stoneD")}
    ${shape("M96 35a6.500 6.500 0 0 1 13 0z", "w4")}${rect(100,29,5,6,"white")}${shape("M98 29l4.500-7 4.500 7z", "roof")}
    ${rect(82,67,41,3,"stoneD")}${range(5).map(i=>rect(85+i*8,59,1.8,8,"gold")).join("")}
    ${rect(72,121,12,9,"stoneD",'rx="1"')}${rect(117,121,12,9,"stoneD",'rx="1"')}
    ${[24,50,150,176].map(x=>frankreichbParasol(x,138,7)).join("")}
    ${[71,84,97,110,123,136].map((x,i)=>rect(x,135,6,8,"w3",'rx="1"')+rect(x+1,136,4,3,i%2?"w1":"w2",'rx="1"')+rect(x+2,142,1,5,"stoneD")).join("")}
    ${rect(0,145,200,4,"stoneD")}${shape("M0 149q48-6 96 0t104 0", "white")}`,
});

Object.assign(TRAVELLERS, {
  bauerRad: `<ellipse cx="0" cy="28" rx="36" ry="4" fill="#2a2230" opacity=".25"/>
    <g fill="none" stroke="#2a2230" stroke-width="3"><circle cx="-22" cy="14" r="13"/><circle cx="22" cy="14" r="13"/></g>
    <g fill="none" stroke="#fffaf0" stroke-width=".9"><path d="M-22 2v24M-34 14h24M-31 5l18 18M-13 5l-18 18M22 2v24M10 14h24M13 5l18 18M31 5L13 23"/></g>
    <circle cx="-22" cy="14" r="2.6" fill="#d62828" stroke="#2a2230" stroke-width="1.5"/><circle cx="22" cy="14" r="2.6" fill="#d62828" stroke="#2a2230" stroke-width="1.5"/>
    <g fill="none" stroke="#d62828" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M-22 14L-9 -6L14 -6L-2 14zM-2 14L-22 14M14 -6L22 14M-9 -6L-9 -9M14 -6L12 -12L19 -12"/></g>
    <path d="M-15 -9h12q2 0 2 2t-2 2h-12q-2 0-2-2t2-2z" fill="#2a2230"/><circle cx="-2" cy="14" r="3" fill="#2a2230"/>
    <path d="M17 -4h18l-2 13q0 2-2 2h-12q-2 0-2-2z" fill="#d5a35b" stroke="#2a2230" stroke-width="2" stroke-linejoin="round"/>
    <path d="M19 1h14M20 6h12" stroke="#2a2230" stroke-width="1" fill="none"/>
    <path d="M21 -3L29 -17M25 -3L34 -14M29 -3L36 -9" fill="none" stroke="#e9b25a" stroke-width="4" stroke-linecap="round"/>
    <path d="M21 -3L29 -17M25 -3L34 -14M29 -3L36 -9" fill="none" stroke="#2a2230" stroke-width=".8" stroke-linecap="round" opacity=".5"/>
    <g fill="#3a3350" stroke="#fffaf0" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-9 -7L-1 8L4 3" fill="none" stroke="#3a3350" stroke-width="5"/>
      <path d="M-9 -7L-1 8L4 3" fill="none" stroke="#fffaf0" stroke-width="1" opacity="0"/>
      <path d="M-18 -6q1-10 8-20l2-7h8l2 7q6 9 8 20z"/>
      <path d="M-6 -25L12 -10" fill="none" stroke="#3a3350" stroke-width="6"/>
      <path d="M-6 -25L12 -10" fill="none" stroke="#fffaf0" stroke-width="1" opacity="0"/>
      <circle cx="14" cy="-10" r="3.200" fill="#e0b48a" stroke="#2a2230" stroke-width="1"/>
      <path d="M-14 -33q10 5 20 0l-1 5q-9 4-18 0z" fill="#fffaf0" stroke="#2a2230" stroke-width="1" stroke-linejoin="round"/>
      <circle cx="-4" cy="-40" r="9"/>
      <ellipse cx="-3" cy="-47" rx="10.500" ry="3.800" fill="#d62828"/><circle cx="-3" cy="-51" r="1.400" fill="#d62828" stroke="none"/>
      <circle cx="-7.500" cy="-39" r="1.700" fill="#fffaf0" stroke="none"/><circle cx="0" cy="-39" r="1.700" fill="#fffaf0" stroke="none"/>
    </g>`
});
