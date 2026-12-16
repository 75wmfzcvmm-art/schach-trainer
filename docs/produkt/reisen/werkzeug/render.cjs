// node render.cjs datei.js out.png : alle Orte (hell und dunkel) und Reisefiguren einer Datei
const {chromium}=require('@playwright/test');const fs=require('fs'),path=require('path');
(async()=>{const [f,out]=process.argv.slice(2);const R=require('path').join(__dirname,'..')+'/';const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:700}});p.on('pageerror',e=>console.log('FEHLER',e.message));
await p.setContent('<style>'+fs.readFileSync(R+'reise.css','utf8')+'</style><body style="margin:0"><div id=o></div>');
const base=['zeichnungen.js','orte-sueditalien.js'].map(x=>fs.readFileSync(R+x,'utf8')).join('\n');
await p.addScriptTag({content:base+`;var A0=Object.keys(ART),T0=Object.keys(TRAVELLERS);\n`+fs.readFileSync(f,'utf8')+`;const ids=Object.keys(ART).filter(k=>!A0.includes(k)),ts=Object.keys(TRAVELLERS).filter(k=>!T0.includes(k));
const row=(bg)=>'<div style="display:flex;gap:14px;padding:30px 10px 20px;background:'+bg+'">'+ids.map(i=>'<svg class="art" width="260" height="208" viewBox="0 0 200 160" overflow="visible">'+ART[i]()+'</svg>').join('')+ts.map(t=>'<svg width="120" height="208" viewBox="-35 -62 70 100">'+TRAVELLERS[t]+'</svg>').join('')+'</div>';
document.documentElement.dataset.theme='light';document.getElementById('o').innerHTML=row('#b9cf86');`});
const n=await p.evaluate(()=>document.querySelectorAll('#o svg').length);await p.setViewportSize({width:Math.max(600,n*275),height:260});const a=(await p.screenshot()).toString('base64');
await p.evaluate(()=>{document.documentElement.dataset.theme='dark';document.querySelector('#o div').style.background='#2d4a49'});const d=(await p.screenshot()).toString('base64');
await p.setViewportSize({width:Math.max(600,n*275),height:520});await p.setContent('<body style="margin:0">'+[a,d].map(i=>'<img style="display:block" src="data:image/png;base64,'+i+'">').join(''));await p.waitForTimeout(150);await p.screenshot({path:out});await b.close()})()
