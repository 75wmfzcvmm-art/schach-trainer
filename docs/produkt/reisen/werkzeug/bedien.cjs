// node bedien.cjs [out-ordner] : Bedientest aller Reisen bei 390 und 320 px, mit und ohne „Bewegung reduzieren“
const {chromium}=require('@playwright/test');const path=require('path');
(async()=>{const out=process.argv[2];const b=await chromium.launch();let fehler=0;
const u=require('url').pathToFileURL(path.join(__dirname,'../italienisch.html')).href;
for(const w of [390,320])for(const motion of ['no-preference','reduce'])for(const theme of ['light','dark']){
 const ctx=await b.newContext({viewport:{width:w,height:844},reducedMotion:motion});const p=await ctx.newPage();let k='';
 p.on('pageerror',e=>{fehler++;console.log(w,motion,k,'FEHLER',e.message)});
 await p.goto(u);const ids=await p.$$eval('#pick option',e=>e.map(x=>x.value));
 for(k of ids){await p.goto(`${u}?reise=${k}&theme=${theme}&view=reise`);
  // Telefon auf Fensterbreite, Steuerung ausblenden
  await p.addStyleTag({content:`.demo{display:none}.page{padding:0}.phone{width:${w}px!important;border-radius:0}`});await p.waitForTimeout(80);
  const r=await p.evaluate(()=>{const ph=document.querySelector('#phone').getBoundingClientRect();const m=[];
   const chips=[...document.querySelectorAll('.chip')].map(c=>c.getBoundingClientRect());
   chips.forEach((c,i)=>{if(c.left<ph.left-1||c.right>ph.right+1)m.push('Schild '+i+' ragt raus');if(c.height<44)m.push('Schild '+i+' zu klein');
    chips.forEach((d,j)=>{if(j>i&&c.left<d.right&&d.left<c.right&&c.top<d.bottom&&d.top<c.bottom)m.push('Schilder '+i+'/'+j+' überlappen')})});
   const n=document.querySelector('#next').getBoundingClientRect();if(n.right>ph.right+1)m.push('Leiste ragt raus');
   [...document.querySelectorAll('#next button')].forEach(x=>{const q=x.getBoundingClientRect();if(q.height<44)m.push('Knopf zu klein')});
   if(document.documentElement.scrollWidth>innerWidth+1)m.push('waagrechter Bildlauf');return m});
  // Ort antippen, Blatt öffnen und schließen
  await p.locator('.place').first().click({force:true});await p.waitForTimeout(motion==='reduce'?50:350);
  const offen=await p.evaluate(()=>document.querySelector('#phone').classList.contains('open'));if(!offen)r.push('Blatt öffnet nicht');
  await p.keyboard.press('Escape');await p.waitForTimeout(350);
  const zu=await p.evaluate(()=>!document.querySelector('#phone').classList.contains('open'));if(!zu)r.push('Blatt schließt nicht mit Esc');
  if(r.length){fehler+=r.length;console.log(w,motion,theme,k,r.join('; '))}
  if(out&&theme==='light'&&motion==='reduce'&&['franzoesisch-vorstoss-weiss','koenigsindisch-schwarz'].includes(k))await p.screenshot({path:`${out}/bedien-${w}-${k}.png`});
 }await ctx.close()}
console.log(fehler?fehler+' Befunde':'Bedientest ohne Befund');await b.close()})()
