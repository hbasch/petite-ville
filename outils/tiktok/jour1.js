const L=require('/tmp/cap/lib.js');const fs=require('fs');
const mode=process.argv[2]||'popup', out=process.argv[3], secs=+process.argv[4]||100;
(async()=>{const {b,pg}=await L.open('&pays=pl'+(mode==='popup'?'&rendu=popup':''),{ui:'fr',t:'pl',pseudo:'Alex'});
 await pg.addScriptTag({content:fs.readFileSync('/tmp/cap/driver.js','utf8')});
 await L.sleep(3000); if(await pg.isVisible('#onbGo')) await pg.click('#onbGo');
 for(let k=0;k<60;k++){ if(await pg.evaluate('!!(window.PVDBG)')) break; await L.sleep(200);} 
 await L.waitGlb(pg); await pg.evaluate('__TALKW=1.5; PVDBG.zoom(1.6); __prep(); window.__PICKS=[0,0,0,0, 0, 0,1,0,0,2,0,0,0,0,0,0]');
 let st='', lastTap=-9, bak=false;
 const vox=await L.rec(pg,out,secs,30,async(t,pg)=>{ await pg.evaluate('__hideCode()');
   const s=await pg.evaluate('__drv()'); const step=await pg.evaluate('(PVDay.st()||{}).step');
   if(step!==st){ console.log(t.toFixed(1),'step',step); st=step; }
   if(s==='free' && t-lastTap>2.5){
     if(step==='bakery' && !bak){ bak=true; await pg.evaluate('PVT.enterBakery()'); lastTap=t; }
     else { const p=await pg.evaluate("__npc('maya')"); if(p && step!=='bakery' && step!=='tom'){ await pg.touchscreen.tap(p[0],p[1]); lastTap=t; } }
   }
 });
  console.log(JSON.stringify(await pg.evaluate('__D.log')));
 await b.close();})();
