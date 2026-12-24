// node balade2.js <pays> <rendu> <heure> <out> <secs> <waypoints: shop ids comma> [zoom]
const L=require('/tmp/cap/lib.js');const fs=require('fs');
const [,,pays,mode,hour,out,secs,wps,zoom]=process.argv;
const G={gb:{ui:'en',t:'en',pseudo:'Alex',L:{en:{firstWin:1,story:{step:'done',ch:2,has:{call:1,police:1,brush:1}},ch3:{step:'done'}}}},
 pl:{ui:'fr',t:'pl',pseudo:'Alex',L:{pl:{firstWin:1,dayPl:{step:'done3'}}}}}[pays];
(async()=>{const {b,pg}=await L.open('&pays='+pays+(mode==='popup'?'&rendu=popup':''),G);
 await pg.addScriptTag({content:fs.readFileSync('/tmp/cap/driver.js','utf8')}); await pg.evaluate('window.__SS='+(+process.env.SS||1));
 await L.sleep(3000); if(await pg.isVisible('#onbGo')) await pg.click('#onbGo');
 for(let k=0;k<60;k++){ if(await pg.evaluate('!!(window.PVDBG&&window.PVTownReady)')) break; await L.sleep(500);} await L.sleep(5000);
 for(let r=0;r<3;r++){ for(const sel of ['#stCap','#intro .btn','#introGo','#helpOk']) { try{ if(await pg.isVisible(sel)){ await pg.click(sel,{timeout:1500}); await L.sleep(600);} }catch(e){} } }
 await L.waitGlb(pg); await pg.evaluate(`__TALKW=1.5; __prep(); PVDBG.setHour(${hour}); ${zoom?`PVDBG.zoom(${zoom});`:''}`);
 await pg.addStyleTag({content:'#bugBtn,#ctrlHelp,#joy{display:none!important} #dlg .bubble::after{animation:none!important}'});
 await L.sleep(3000);
 const W=wps.split(','); let wi=0; const held=new Set();
 await L.rec(pg,out,+secs,30,async(t,pg)=>{ await pg.evaluate('__hideCode()'); await pg.evaluate('__drv()');
   let want=[]; while(wi<W.length){ want=await pg.evaluate(`(()=>{const w='${W[wi]}';let p;if(w.includes(':')){p=w.split(':').map(Number)}else p=PVA.town().spot(w,8.2);return __keysToward(p[0],p[1],1.2)})()`); if(want.length) break; wi++; }
   if(want.length && !want.includes('ArrowDown') && !want.includes('ArrowUp')) want.push('ArrowUp'); /* (18/12) on garde la marche avant tenue : plus d'arrêts-départs saccadés */
   for(const k of held) if(!want.includes(k)){ await pg.keyboard.up(k); held.delete(k); }
   for(const k of want) if(!held.has(k)){ await pg.keyboard.down(k); held.add(k); } });
 await b.close();})();
