// node photo.js <out> <secs> <h0> <h1> <yaw0> <yaw1>
const L=require('/tmp/cap/lib.js');const fs=require('fs');
const [,,out,secs,h0,h1,y0,y1]=process.argv;
const G={ui:'en',t:'en',pseudo:'Alex',L:{en:{firstWin:1,story:{step:'done',ch:2,has:{call:1,police:1,brush:1}},ch3:{step:'done'}}}};
(async()=>{const {b,pg}=await L.open('&pays=gb',G,{ui:'en'});
 await pg.addScriptTag({content:fs.readFileSync('/tmp/cap/driver.js','utf8')});
 await L.sleep(3000); if(await pg.isVisible('#onbGo')) await pg.click('#onbGo');
 for(let k=0;k<60;k++){ if(await pg.evaluate('!!(window.PVDBG&&window.PVTownReady)')) break; await L.sleep(500);} await L.sleep(4000);
 for(let r=0;r<3;r++){ for(const sel of ['#stCap','#intro .btn','#introGo','#helpOk']) { try{ if(await pg.isVisible(sel)){ await pg.click(sel,{timeout:1500}); await L.sleep(600);} }catch(e){} } }
 await L.waitGlb(pg); await pg.evaluate(`__prep(); PVDBG.setHour(${h0}); PVDBG.camYaw(${y0}); PVDBG.photo(true);`);
 await pg.addStyleTag({content:'#bugBtn,#ctrlHelp,#joy{display:none!important}'});
 await L.sleep(2500); await pg.screenshot({path:out+'-debut.jpg'});
 const S=+secs; await L.rec(pg,out,S,30,async(t,pg)=>{ const u=t/S, e=u*u*(3-2*u); await pg.evaluate(`__hideCode(); PVDBG.setHour(${+h0}+(${+h1}-${+h0})*${e}); PVDBG.camYaw(${+y0}+(${+y1}-${+y0})*${e});`); });
 await b.close();})();
