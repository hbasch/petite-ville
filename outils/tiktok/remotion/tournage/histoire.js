// node histoire.js <out> <secs> <guestJSON> [hour] [picks]
const L=require('/tmp/cap/lib.js');const fs=require('fs');
const [,,out,secs,gj,hour,picks]=process.argv; const G=JSON.parse(gj);
(async()=>{const {b,pg}=await L.open('&pays=gb',G,{ui:'en'});
 await pg.addScriptTag({content:fs.readFileSync('/tmp/cap/driver.js','utf8')}); await pg.evaluate('window.__SS='+(+process.env.SS||1));
 await L.sleep(3000); if(await pg.isVisible('#onbGo')) await pg.click('#onbGo');
 for(let k=0;k<60;k++){ if(await pg.evaluate('!!(window.PVDBG&&window.PVTownReady)')) break; await L.sleep(500);}
 await L.waitGlb(pg);
 await pg.evaluate(`__TALKW=1.5; __prep(); ${hour?`PVDBG.setHour(${hour});`:''} window.__PICKS=${picks||'[]'}; window.__OPTT=2600; window.__CAPT=4500;`);
 await pg.addStyleTag({content:'#bugBtn,#ctrlHelp,#joy{display:none!important} #dlg .bubble::after{animation:none!important}'});
 await pg.screenshot({path:out+'-debut.jpg'}); await pg.evaluate("(()=>{const b=[...document.querySelectorAll('button,.btn')].find(e=>/beginner/i.test(e.textContent)&&e.getClientRects().length); if(b) b.click();})()"); await L.sleep(800);
 await L.rec(pg,out,+secs,30,async(t,pg)=>{ await pg.evaluate('__hideCode()'); await pg.evaluate('__go()'); await pg.evaluate('__drv()'); });
 await b.close();})();
