// node escene.js <pays> <heure> <out> <secs> <setupJS> [picks]
const L=require('/tmp/cap/lib.js');const fs=require('fs');
const [,,pays,hour,out,secs,setup,picks]=process.argv;
const G0={gb:{ui:'en',t:'en',pseudo:'Alex',L:{en:{firstWin:1,bookTip:1,story:{step:'done',ch:2,has:{call:1,police:1,brush:1}},ch3:{step:'done'}}}},
 pl:{ui:'fr',t:'pl',pseudo:'Alex',L:{pl:{firstWin:1,dayPl:{step:'done3'}}}}}[pays]; const GG=process.env.GUEST?JSON.parse(process.env.GUEST):G0;
(async()=>{const {b,pg}=await L.open('&pays='+pays,GG);
 await pg.addScriptTag({content:fs.readFileSync('/tmp/cap/driver.js','utf8')}); await pg.evaluate('window.__SS='+(+process.env.SS||1));
 await L.sleep(3000); if(await pg.isVisible('#onbGo')) await pg.click('#onbGo');
 for(let k=0;k<60;k++){ if(await pg.evaluate('!!(window.PVDBG&&window.PVTownReady)')) break; await L.sleep(500);}
 for(let r=0;r<3;r++){ for(const sel of ['#stCap','#intro .btn','#introGo','#helpOk']) { try{ if(await pg.isVisible(sel)){ await pg.click(sel,{timeout:1500}); await L.sleep(600);} }catch(e){} } }
 await L.waitGlb(pg);
 await pg.evaluate(`__TALKW=1.5; __prep(); PVDBG.zoom(1.6); PVDBG.setHour(${hour}); window.__PICKS=${picks||'[]'}; window.__OPTT=2600;`);
 await pg.addStyleTag({content:'#bugBtn,#ctrlHelp,#joy{display:none!important} #dlg .bubble::after{animation:none!important}'});
 await L.sleep(1500);
 await pg.evaluate(setup); await L.sleep(500);
 await L.rec(pg,out,+secs,30,async(t,pg)=>{ await pg.evaluate('__hideCode()'); await pg.evaluate('__go()'); await pg.evaluate('__drv()'); });
 await b.close();})();
