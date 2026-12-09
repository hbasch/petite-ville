const L=require('/tmp/cap/lib.js');const fs=require('fs');
const mode=process.argv[2]||'popup', out=process.argv[3], secs=+process.argv[4]||100;
(async()=>{const {b,pg}=await L.open('&pays=pl'+(mode==='popup'?'&rendu=popup':''),{ui:'fr',t:'pl',pseudo:'Alex',L:{pl:{firstWin:1,dayPl:{step:'follow'}}}});
 await pg.addScriptTag({content:fs.readFileSync('/tmp/cap/driver.js','utf8')});
 await L.sleep(3000); if(await pg.isVisible('#onbGo')) await pg.click('#onbGo');
 for(let k=0;k<60;k++){ if(await pg.evaluate('!!(window.PVDBG&&window.PVTownReady)')) break; await L.sleep(500);} await L.sleep(4000);
 for(let r=0;r<2;r++){ for(const sel of ['#intro .btn','#introGo','#helpOk']) { try{ if(await pg.isVisible(sel)){ await pg.click(sel,{timeout:1500}); await L.sleep(600);} }catch(e){} } }
 await L.waitGlb(pg); await pg.evaluate('__TALKW=1.5; PVDBG.zoom(1.6); __prep(); window.__PICKS=[0, 0,1,0,0,2,0,0,0,0,0,0]');
 await pg.addStyleTag({content:'#bugBtn,#ctrlHelp,#joy{display:none!important}'});
 let st='', lastTap=-9, bak=false; const held=new Set();
 const vox=await L.rec(pg,out,secs,30,async(t,pg)=>{ await pg.evaluate('__hideCode()');
   const s=await pg.evaluate('__drv()'); const step=await pg.evaluate('(PVDay.st()||{}).step');
   if(step!==st){ console.log(t.toFixed(1),'step',step); st=step; }
   let want=[];
   if(s==='free'){
     if(step==='follow') want=await pg.evaluate('__keysToward(0,0,3)');
     else if(step==='bakery' && !bak){ want=await pg.evaluate("(()=>{const sp=PVA.town().spot('bakeryShop',7.4);return __keysToward(sp[0],sp[1],1.5)})()"); if(!want.length){ bak=true; await pg.evaluate('PVT.enterBakery()'); } }
   }
   for(const k of held) if(!want.includes(k)){ await pg.keyboard.up(k); held.delete(k); }
   for(const k of want) if(!held.has(k)){ await pg.keyboard.down(k); held.add(k); }
 });
  console.log(JSON.stringify(await pg.evaluate('__D.log')));
 await b.close();})();
