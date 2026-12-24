const {chromium}=require('playwright');const fs=require('fs');
const shim=fs.readFileSync('/tmp/cap/shim.js','utf8');const route=require('/tmp/cap/serve.js');
exports.open=async(q,guest,opt={})=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
 const ctx=await b.newContext({locale:opt.locale||'en-GB',viewport:{width:405,height:720},deviceScaleFactor:(opt.dsf||2.6667)*(+process.env.SS||1),userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',hasTouch:true});
 const pg=await ctx.newPage();
 await pg.addInitScript(shim);
 await pg.addInitScript(`localStorage.setItem('pv_help','1');localStorage.setItem('pv_nomic','1');localStorage.setItem('pv_perf','high');localStorage.setItem('pv_ui',JSON.stringify(${JSON.stringify(opt.ui||guest.ui||'en')}));localStorage.setItem('pv_ui_pick','true');if(!localStorage.getItem('pv_guest'))localStorage.setItem('pv_guest',${JSON.stringify(JSON.stringify(guest))})`);
 await pg.route('**/*',route);
 pg.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,200)));
 await pg.goto('http://pv.test/index.html?local&test&debug&large&fps60'+q,{waitUntil:'load',timeout:90000});
 return {b,ctx,pg};
};
exports.sleep=ms=>new Promise(r=>setTimeout(r,ms));
exports.rec=async(pg,dir,secs,fps=30,each)=>{ if(process.env.FPS) fps=+process.env.FPS; fs.mkdirSync(dir,{recursive:true}); await pg.evaluate('__free(false)');
 const n=Math.round(secs*fps); const t0=Date.now(); const vt0=await pg.evaluate('__vt()'); const nv0=await pg.evaluate('__VOX.length');
 for(let i=0;i<n;i++){ if(each) await each(i/fps,pg); { let st=1000/fps; const SL=process.env.SLOW; if(SL){ const [a,b,k]=SL.split(',').map(Number); const gt=(await pg.evaluate('__vt()')-vt0)/1000; if(gt>=a&&gt<b) st*=k; } await pg.evaluate(`__step(${st})`); } await pg.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:88}); }
 await pg.evaluate('__free(true)'); console.log('rec',dir,n,'frames',((Date.now()-t0)/n|0)+'ms/frame');
 const vox=(await pg.evaluate('__VOX')).slice(nv0).map(v=>({...v,t:(v.t-vt0)/1000})); fs.writeFileSync(dir+'/vox.json',JSON.stringify(vox)); return vox; };

exports.waitGlb=async(pg)=>{let last=-1,same=0;for(let k=0;k<120;k++){const n=await pg.evaluate('__glbN()');if(n===last&&n>=6){if(++same>=8)break;}else same=0;last=n;await exports.sleep(500);}console.log('glb',last,JSON.stringify(await pg.evaluate("PVDBG.people.filter(p=>p.grp.visible).map(p=>p.id+(p.glb?'':'*'))")));};
