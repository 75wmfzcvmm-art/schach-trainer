/* Frankreich-C: französische Stationen für die Reise-Karten. */
const frankreichcHouses = (list, options = () => ({})) => list.map(([x, b, w, h, c], i) => house(x, b, w, h, c, options(i))).join("");
const frankreichcChimney = (x, y, h = 8) => rect(x, y, 3, h, "rockD") + rect(x - 1, y, 5, 2, "stoneD");
const frankreichcDormer = (x, y) => rect(x, y + 3, 7, 5, "stone") + shape(`M${x - 1} ${y + 3}l4.500-4 4.500 4z`, "rockD") + arch(x + 2, y + 8, 3, 4, "win");
const frankreichcTimber = (x, y, w, h) => {
  const rails = [0.26, 0.53, 0.8].map(t => rect(x, y + h * t, w, 2.2, "trunk")).join("");
  const posts = [0, 0.32, 0.66, 1].map(t => rect(x + w * t - 1, y, 2, h, "trunk")).join("");
  const braces = [0, 1].map(i => shape(i ? `M${x + w * .34} ${y}l${w * .32} ${h * .26}` : `M${x} ${y}l${w * .32} ${h * .26}`, "trunk")).join("");
  return rails + posts + braces;
};

const frankreichcFach = (x, base, w, h, c) => {
  const top = base - h;
  const wins = [0.16, 0.49, 0.82].flatMap(t => [0.31, 0.58].map(u => rect(x + w * t - 2, top + h * u, 4, h * 0.16, "win", 'rx=".6"'))).join("");
  return rect(x, top, w, h, c) + rect(x + w * 0.8, top, w * 0.2, h, "shade") + frankreichcTimber(x, top, w, h) + wins
    + rect(x - 1.5, top + h * 0.26 - 1, w + 3, 2.4, "trunk") + arch(x + w / 2 - 2.5, base, 5, 9, "open")
    + shape(`M${x - 3} ${top + 1}L${x + w / 2} ${top - 17}L${x + w + 3} ${top + 1}z`, "roof")
    + shape(`M${x + w / 2} ${top - 17}L${x + w + 3} ${top + 1}h-5z`, "rockD", 'opacity=".35"');
};
const frankreichcMsmHaus = (x, base, w, h, c) => {
  const top = base - h;
  return rect(x, top, w, h, c) + rect(x + w * 0.74, top, w * 0.26, h, "shade") + rect(x + w * 0.2, top + 4, 2.6, 4, "win") + (w > 11 ? rect(x + w * 0.5, top + 4, 2.6, 4, "win") : "")
    + shape(`M${x - 1.2} ${top + 0.5}L${x + w / 2} ${top - 7.5}L${x + w + 1.2} ${top + 0.5}z`, "rockD");
};
const frankreichcRound = (x, y, w, base, c = "stone") => rect(x, y, w, base - y, c) + rect(x + w * 0.72, y, w * 0.28, base - y, "shade")
  + rect(x - 1.5, y, w + 3, 3, "rock") + [0, 1, 2, 3].map(i => rect(x - 1.5 + i * (w + 3) * 0.27, y - 5, (w + 3) * 0.19, 5.5, c)).join("")
  + rect(x + w * 0.4, y + 9, 2, 6, "dark") + rect(x + w * 0.4, y + 22, 2, 6, "dark") + rect(x - 1.5, base - 5, w + 3, 5, "stoneD");
const frankreichcPebbles = (list) => list.map(([x, y, r, c]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.4}" ry="${r}" ${f(c)}/>`).join("");

Object.assign(ART, {
  paris: () => `
    ${shape("M0 146q42-5 82-2t68 0 50 1v3H0z", "stone")}
    ${[[0,148,21,75,"w3"],[20,148,21,69,"white"],[40,148,22,78,"stone"],[138,148,21,72,"stone"],[158,148,21,78,"w3"],[178,148,22,70,"white"]].map(([x,b,w,h,c],i)=>{
      const top=b-h, roofTop=top-11, right=x+w;
      const walls=rect(x,top,w,h,c)+rect(x+w*.78,top,w*.22,h,"shade")
        +rect(x+3,top+9,3.8,6,"win",'rx=".6"')+rect(x+w-7,top+9,3.8,6,"win",'rx=".6"')
        +rect(x+w*.48-2,top+25,4,7,"win",'rx=".6"')
        +rect(x+w*.23,top+39,3.8,6,"win",'rx=".6"')+rect(x+w*.68,top+39,3.8,6,"win",'rx=".6"');
      const roof=shape(`M${x-1.5} ${top+1}L${x+2.5} ${roofTop}H${right-2.5}L${right+1.5} ${top+1}V${top+4}H${x-1.5}z`,"rockD")
        +shape(`M${x+3} ${roofTop+2}H${right-3}L${right-1} ${top+1}H${x+1}z`,"stone")
        +rect(x+2,top+1,w-4,1.5,"rock")
        +frankreichcDormer(x+w*.25-3,top-8)+frankreichcDormer(x+w*.67-3,top-8)
        +frankreichcChimney(x+3,roofTop-6,7)+frankreichcChimney(right-6,roofTop-5,6);
      return walls+roof;
    }).join("")}
    ${[4,195].map((x,i)=>rect(x,119,2.4,29,"trunk")
      +shape(`M${x-6} 119Q${x-8} 111 ${x-5} 105Q${x-2} 99 ${x+1} 104Q${x+6} 99 ${x+10} 105Q${x+13} 112 ${x+8} 119Q${x+2} 123 ${x-6} 119z`,"green")
      +shape(`M${x-3} 116Q${x} 107 ${x+2} 104Q${x+5} 109 ${x+5} 117z`,"leaf")
      +shape(`M${x+1} 121L${x-3} 132M${x+1} 120L${x+7} 129`,"trunk",'stroke="var(--trunk)" stroke-width="1.5" fill="none"')).join("")}
    ${shape("M62 146C82 118 92 80 97 14L100 6L103 14C108 80 118 118 138 146L124 146C116 127 108 116 100 111C92 116 84 127 76 146z","trunk")}
    ${shape("M100 111C109 114 118 128 124 146H116C112 132 107 123 100 120z","stoneD")}
    <path d="M68 137L85 119 78 111 91 99 86 88 96 78M132 137L115 119 122 111 109 99 114 88 104 78M74 127L92 110M126 127L108 110M81 105L96 91M119 105L104 91M88 83L98 72M112 83L102 72" fill="none" stroke="var(--stone)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    ${rect(77,106,46,4,"rockD")}${rect(79,106,42,1.4,"stone")}${rect(84,76,32,4,"rockD")}${rect(86,76,28,1.4,"stone")}
    ${rect(98.8,2,2.4,6,"trunk")}${rect(96.5,4,7,1.4,"trunk")}`,

  rouen: () => `
    ${rect(56,40,26,108,"stone")}${rect(118,40,26,108,"stone")}${rect(80,58,40,90,"stone")}
    ${rect(70,40,12,108,"shade")}${rect(132,40,12,108,"shade")}${rect(108,58,12,90,"shade")}
    ${shape("M80 58L100 40 120 58z","stone")}${shape("M100 40L120 58H108z","shade")}
    ${shape("M56 40L69 16 82 40z","stoneD")}${shape("M118 40L131 16 144 40z","stoneD")}${shape("M69 16L82 40H69z","trunk")}${shape("M131 16L144 40H131z","trunk")}
    ${rect(55,38,28,3,"stoneD")}${rect(117,38,28,3,"stoneD")}${rect(79,56,42,3,"stoneD")}
    ${[56,82,118,144].map(x=>shape(`M${x-2.5} 56l2.5-13 2.5 13z`,"stoneD")+rect(x-0.5,36,1,8,"stoneD")).join("")}
    ${shape("M92.500 48L100 2 107.500 48z","stoneD")}${shape("M100 2L107.500 48H100z","trunk")}<path d="M96.500 32H103.500M94.500 42H105.500M98 20H102M98.500 12H101.500" stroke="var(--stone)" stroke-width="1.500" fill="none"/>
    
    ${rect(98.800,0,2.400,5,"gold")}
    ${[[62,64],[70,64],[124,64],[132,64]].map(([x,y])=>arch(x,y+22,5,16,"win")).join("")}
    ${[[62,44],[70,44],[124,44],[132,44]].map(([x,y])=>arch(x,y+14,5,12,"win")).join("")}
    <circle cx="100" cy="64" r="10.500" ${f("stoneD")}/><circle cx="100" cy="64" r="8.500" ${f("win")}/><circle cx="100" cy="64" r="2.500" ${f("gold")}/>
    <path d="M100 55.500V72.500M91.500 64H108.500M94 58L106 70M106 58L94 70" stroke="var(--stoneD)" stroke-width="1.100" fill="none"/>
    ${rect(82,56,2,92,"stoneD")}${rect(116,56,2,92,"stoneD")}
    ${rect(78,92,44,56,"w1")}${rect(112,92,10,56,"shade")}${rect(76,92,48,3,"trunk")}
    ${shape("M74 94L100 80 126 94z","roof")}${shape("M100 80L126 94H114z","rockD",'opacity=".35"')}
    ${arch(89.500,148,21,26,"dark")}${arch(94,142,12,15,"stoneD")}
    ${rect(87,97,26,24,"win")}${rect(87,97,26,2,"trunk")}${rect(87,119,26,2,"trunk")}
    <circle cx="100" cy="109" r="10" ${f("gold")}/><circle cx="100" cy="109" r="8" ${f("stoneD")}/><circle cx="100" cy="109" r="7.200" ${f("gold")}/>
    <path d="M100 103v6l4.500 2.500M100 102v1.500M100 115.500v1.500M92.500 109h1.500M106 109h1.500" stroke="var(--stoneD)" stroke-width="1.500" stroke-linecap="round" fill="none"/>
    ${[[0,148,24,50,"w3"],[23,148,26,60,"w4"],[47,148,30,56,"w3"],[123,148,30,56,"w5"],[151,148,26,60,"w3"],[176,148,24,50,"w4"]].map(([x,b,w,h,c])=>frankreichcFach(x,b-6,w,h-6,c)).join("")}
    ${rect(0,142,200,6,"stone")}
    ${range(20).map(i=>rect(1+i*10,142.6,7.500,2.400,"stoneD")+rect(6+i*10,145.4,i<19?7.500:4,2.400,"stoneD")).join("")}`,

  etretat: () => `
    ${shape("M2 130L4 104 3 78 7 52 6 34 10 14 14 32 15 54 19 80 18 104 22 130z","white")}
    ${shape("M10 14L14 32 15 54 19 80 18 104 22 130H13L12.500 100 11 70 12 40z","shade")}
    <path d="M4 52H8M3.500 66H15M4 80H17M4 94H18M3 108H18.500M2.500 120H20" stroke="var(--shade)" stroke-width=".9" fill="none"/>
    ${shape("M-1 130q3-5 7-3t8-2 8 3 8 0v3H-1z","rockD")}
    <path fill-rule="evenodd" ${f("white")} d="M200 40H108C82 40 58 46 47 62C36 77 32 100 30 128H200zM52 128C52 98 58 72 74 72C90 72 96 98 96 128z"/>
    ${shape("M53.200 119H95.300C95.700 122 95.900 125 96 128H52C52.100 125 52.500 122 53.200 119z","sea")}
    ${shape("M74 72C90 72 96 98 96 128H88C88 100 84 82 74 77z","shade")}
    ${rect(176,40,24,88,"shade")}${rect(150,40,26,88,"shade",'opacity=".4"')}
    <path d="M58 54H200M50 62H200M46 68H200M98 80H200M99 88H200M99 96H200M98 104H200M98 112H200M98 120H200M40 86H51M37 98H51M34 110H51M32 122H51M43 78H55" stroke="var(--shade)" stroke-width=".9" fill="none"/>
    <path d="M30 128V118M48 62L47 56" stroke="var(--white)" stroke-width="1" fill="none"/>
    ${rect(106,38,94,5,"green")}${rect(106,38,94,2,"leaf")}
    <path d="M107 41C82 41 58 47 48 62" fill="none" stroke="var(--green)" stroke-width="4.500" stroke-linecap="round"/>
    <path d="M107 39.500C82 39.500 59 45 49 60" fill="none" stroke="var(--leaf)" stroke-width="1.500" stroke-linecap="round"/>
    ${[116,128,142,176,190].map(x=>shape(`M${x} 42l2.500 5 2.500-5z`,"green")).join("")}${[60,74,90].map((x,i)=>shape(`M${x} ${45+(i===0?4:0)-i*0}l2.500 4 2.500-4z`,"green")).join("")}
    ${rect(147,26,20,15,"w3")}${rect(160,26,7,15,"shade")}${shape("M144.500 27.500L157 15.500 169.500 27.500z","roof")}${shape("M157 15.500L169.500 27.500H162z","rockD",'opacity=".35"')}
    ${arch(153,41,6,10,"open")}${rect(148.500,30,3.200,5,"win",'rx=".6"')}${rect(162,30,3.200,5,"win",'rx=".6"')}
    ${rect(156.300,7,1.400,9,"gold")}${rect(154.500,9.500,5,1.400,"gold")}
    ${[[26,126,5],[36,128,4],[96,125,4],[104,127,5],[118,126,4],[128,127,5]].map(([x,y,r])=>shape(`M${x-r*1.5} 130q${r*.5}-${r*2} ${r*1.5}-${r*2}t${r*1.5} ${r*2}z`,"rockD")).join("")}
    ${shape("M0 128q15-3 30 0t30 0 30 0 30 0 30 0 25 0 25 0V148H0z","sea")}
    ${shape("M104 148C118 140 148 135 200 135V148z","w3")}
    ${shape("M120 148C134 142 156 139 200 139V148z","stone",'opacity=".8"')}
    ${frankreichcPebbles([[130,145,1.3,"stoneD"],[140,142,1.2,"rock"],[150,144,1.3,"white"],[158,141,1.1,"stoneD"],[166,145,1.4,"rock"],[176,141,1.2,"stoneD"],[184,144,1.3,"white"],[192,141,1.2,"rock"],[146,147,1.1,"rockD"],[172,147,1.2,"stoneD"],[194,146,1.2,"stoneD"],[122,146,1,"rock"]])}
    <path d="M3 133q8-2 16 0t16 0M44 138q8-2 16 0t16 0M96 133q7-2 14 0M6 142q9-2 18 0t18 0M60 144q8-2 16 0t16 0" fill="none" stroke="var(--white)" stroke-width="1.300" stroke-linecap="round"/>
    <path d="M24 131q3-4 6-1t6-1 6 2M82 131q3-4 6-1t6-1M-1 130q4-4 8-1t8-2 8 2 5-1M54 118q4-2 8 0t8 0 8 0" fill="none" stroke="var(--white)" stroke-width="1.800" stroke-linecap="round"/>
    ${smallBoat(60,143,"accent")}`,

  montsaintmichel: () => `
    ${shape("M2 146L24 128 44 112 66 94 82 74 86 64 100 58 114 64 118 74 134 94 156 112 176 128 198 146z","rock")}
    ${shape("M100 58L114 64 118 74 134 94 156 112 176 128 198 146H100z","rockD")}
    <path d="M18 138L30 132 26 124M52 126L60 116 56 108M76 100L82 92M12 144L22 142M146 140L156 132 168 134M126 110L134 102 130 96M176 142L184 140" stroke="var(--rockD)" stroke-width="1.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    ${[[80,92,10,"stone"],[90,92,10,"w3"],[100,92,10,"stone"],[110,92,10,"stoneD"]].map(([x,b,w,c],i)=>frankreichcMsmHaus(x,b,w,12+(i%2)*2,c)).join("")}
    ${[[68,108,11,"w3"],[79,108,11,"stone"],[90,108,11,"stoneD"],[101,108,11,"w3"],[112,108,11,"stone"],[123,108,9,"stoneD"]].map(([x,b,w,c],i)=>frankreichcMsmHaus(x,b,w,12+(i%3),c)).join("")}
    ${range(8).map(i=>frankreichcMsmHaus(52+i*12,124,12,13+(i*5%4),["stone","w3","stoneD","w3"][i%4])).join("")}
    ${rect(85,64,30,14,"stone")}${rect(107,64,8,14,"shade")}${shape("M83 65L100 56 117 65z","rockD")}
    ${[88,95,102,109].map(x=>arch(x,78,3.500,9,"win")).join("")}${rect(84,76,32,2,"stoneD")}
    ${rect(85,52,5,12,"stone")}${shape("M84 53L87.500 44 91 53z","rockD")}${rect(110,52,5,12,"stone")}${shape("M109 53L112.500 44 116 53z","rockD")}
    ${rect(93,36,14,30,"stone")}${rect(101,36,6,30,"shade")}${arch(95.500,58,3,12,"win")}${arch(101.500,58,3,12,"win")}${rect(92,36,16,2.500,"stoneD")}
    ${shape("M92 37L100 9 108 37z","stoneD")}${shape("M92 37L100 9V37z","stone")}
    ${rect(99.300,5,1.400,5,"gold")}${shape("M100 1.500L96 6 100 5.200 104 6z","gold")}
    ${rect(28,126,144,16,"stone")}${rect(140,126,32,16,"shade")}${rect(28,126,144,2.500,"stoneD")}
    ${range(13).map(i=>rect(29+i*11,121,6,5.500,"stone")).join("")}
    ${[48,66,84,116,134,152].map(x=>rect(x,131,1.800,5,"dark")).join("")}
    ${frankreichcRound(36,119,14,142)}${frankreichcRound(150,119,14,142)}
    ${arch(91,142,18,20,"stoneD")}${arch(93,142,14,17,"dark")}${[96,100,104].map(x=>rect(x,127,1,15,"trunk")).join("")}
    ${shape("M0 141q25-3 50 0t50 0 50 0 50 0V150H0z","sea")}
    ${shape("M0 141H36Q50 142 56 148H0z","w3")}${shape("M200 141H164Q150 142 144 148H200z","w3")}
    ${shape("M92 142H108L114 148H86z","stone")}${rect(88,145,24,1,"stoneD")}
    <path d="M60 145q6-2 12 0t12 0M118 145q6-2 12 0t12 0M4 146q6-2 12 0t12 0M160 146q6-2 12 0t12 0" fill="none" stroke="var(--white)" stroke-width="1.200" stroke-linecap="round"/>
    ${frankreichcPebbles([[10,144,1,"w5"],[26,146,1,"w5"],[42,145,1,"w5"],[168,145,1,"w5"],[186,146,1,"w5"]])}`,

  saintmalo: () => `
    ${[[0,66,"stone"],[20,76,"w3"],[40,70,"rock"],[60,80,"stone"],[80,72,"w3"],[100,68,"rock"],[120,74,"w3"],[140,80,"stone"],[160,70,"w3"],[180,76,"rock"]].map(([x,h,c],i)=>{
      const w=20, top=112-h, rows=Math.floor((h-14)/12);
      const wins=range(rows).flatMap(r=>[0,1].map(k=>rect(x+4.500+k*8,top+7+r*12,3.200,5.500,"win",'rx=".5"'))).join("");
      return rect(x,top,w,h,c)+rect(x+w*.76,top,w*.24,h,"shade")+wins
        +shape(`M${x-2} ${top+1}L${x+w/2} ${top-17}L${x+w+2} ${top+1}z`,"rockD")+shape(`M${x+w/2} ${top-17}L${x+w+2} ${top+1}h-6z`,"stoneD",'opacity=".4"')
        +rect(x+w/2-3,top-5,6,5.500,"stone")+arch(x+w/2-1.200,top+0.500,2.400,5,"win")
        +rect(x+(i%2?3:13),top-12,3,12,"stoneD")+rect(x+(i%2?2:12),top-12,5,2,"dark");
    }).join("")}
    ${rect(94,34,12,78,"white")}${rect(101,34,5,78,"shade")}${rect(92,34,16,3,"stoneD")}${arch(96,60,8,18,"win")}${arch(96,86,8,14,"win")}
    ${shape("M92 35L100 8 108 35z","rockD")}${shape("M100 8L108 35H100z","stoneD")}
    ${rect(99.300,2,1.400,7,"gold")}${rect(97.700,3.800,4.600,1.400,"gold")}
    ${rect(0,112,200,34,"stone")}${rect(0,112,200,3,"stoneD")}${rect(0,122,200,1,"stoneD")}${rect(0,133,200,1,"stoneD")}
    ${range(20).map(i=>rect(1+i*10,107,5.500,5.500,"stone")).join("")}
    ${[48,62,76,124,138,176,190].map(x=>rect(x,124,1.800,6,"dark")).join("")}
    ${frankreichcRound(6,92,28,146,"w3")}${frankreichcRound(136,92,28,146,"w3")}
    ${arch(86,146,28,34,"stoneD")}${arch(89,146,22,30,"dark")}${[93,97,101,105,109].map(x=>rect(x,121,1,25,"trunk")).join("")}${rect(89,128,22,1.200,"trunk")}${rect(89,136,22,1.200,"trunk")}
    ${shape("M0 143q12-5 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0V156H0z","sea")}
    <path d="M4 147q8-2 16 0t16 0M50 150q8-2 16 0t16 0M92 147q8-2 16 0t16 0M20 152q8-2 16 0" fill="none" stroke="var(--white)" stroke-width="1.200" stroke-linecap="round"/>
    <g transform="translate(-6 0)">${[171,183,195].map((x,i)=>{const t=[92,72,94][i];return rect(x-.8,t,1.600,142-t,"trunk")+rect(x-4.500,t+5,9,14,"white")+rect(x+1.500,t+5,3,14,"shade")+rect(x-5,t+21,10,16,"white")+rect(x+2,t+21,3,16,"shade")+(i===1?rect(x-5,t+39,10,18,"white")+rect(x+2,t+39,3,18,"shade"):"")+shape(`M${x+.8} ${t}l6 2.200-6 2.200z`,"accent");}).join("")}
    ${shape("M163 141H200q-2 10-10 10H173q-8 0-10-10z","trunk")}${rect(165,144,32,1.800,"accent")}${shape("M163 141l-5-3 4 6z","trunk")}</g>`,
});
