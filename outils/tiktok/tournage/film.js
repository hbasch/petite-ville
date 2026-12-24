// node film.js scene.json debut fin dossier : simule tout depuis le début, ne dessine que les images demandées
const {chromium}=require('playwright'),fs=require('fs');const [,,S,A,Z,OUT]=process.argv,s=JSON.parse(fs.readFileSync(S));(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:540,height:960},deviceScaleFactor:2})).newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{let a=7;window.SEME=n=>{a=n};Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};localStorage.setItem('chatter_niveau','0');localStorage.setItem('chatter_aide','en');localStorage.setItem('chatter_nom','"Sasha"')});
await p.goto('http://127.0.0.1:8124/nouveau/index.html?local#'+s.lieu);
await p.waitForFunction(()=>window.JEU&&JEU.moi&&!document.querySelector('#charge').classList.contains('la'),null,{timeout:90000});
for(let i=0;i<40&&await p.evaluate(()=>JEU.occupe);i++){await p.evaluate(()=>{const b=document.querySelector('#recit button');if(b)b.click()});await p.waitForTimeout(150)}
console.log('occupe',await p.evaluate(()=>JEU.occupe));
await p.evaluate(s=>{window.ARRET=1;SEME(99);const R=JEU.R,vrai=R.render;window.DESSINE=v=>{R.render=v?vrai:()=>{}};DESSINE(0);const m=JEU.moi;m.x=s.points[0][0];m.y=s.points[0][1];
 for(const h of JEU.M.hab)if(s.cacher&&s.cacher.includes(h.id))h.cache=true;for(const [id,x,y] of s.placer||[]){const h=JEU.M.hab.find(h=>h.id===id);h.x=x;h.y=y;h.trajet=null}
 JEU.cam.cible=s.zoom||1;
 // courbe lisse par les points (Catmull-Rom)
 const P=s.points,C=[];const q=i=>P[Math.max(0,Math.min(P.length-1,i))];for(let i=0;i<P.length-1;i++)for(let k=1;k<=24;k++){const u=k/24,f=j=>{const a=q(i-1)[j],b=q(i)[j],c=q(i+1)[j],d=q(i+2)[j];return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)};C.push([f(0),f(1)])}
 window.MAUVAIS=C.filter(c=>!JEU.sol.libre(...c)).length;m.cap=Math.atan2(C[1][0]-C[0][0],-(C[1][1]-C[0][1]));window.T=0;
 for(let i=0;i<120;i++){JEU.pas(1/20,T);T+=1/20}m.trajet=C;window.F=-(s.avance??20);
 const hab=id=>JEU.M.hab.find(h=>h.id===id);window.UN=()=>{for(const e of s.actions||[]){if(e.f===F){if(e.parler)JEU.parler(hab(e.parler));if(e.va)JEU.moi.trajet=e.va;if(e.vue!=null)JEU.cam.vue=e.vue}}
  if(s.parle)for(const id of new Set(s.parle.map(x=>x[0])))hab(id).parle=s.parle.some(([q,a,b])=>q===id&&F>=a&&F<b)?.1:0;JEU.pas(1/60,T);T+=1/60;F++};
 if(s.vue){JEU.cam.vue=true;for(let i=0;i<80;i++){JEU.pas(1/20,T);T+=1/20}}while(F<0)UN()},s);
await p.evaluate(()=>0);console.log('points bloqués',await p.evaluate(()=>MAUVAIS+' '+JEU.M.hab.filter(h=>!h.cache).map(h=>h.id+' '+h.x.toFixed(1)+','+h.y.toFixed(1)).join(' | ')));if(+A)await p.evaluate(n=>{for(let i=0;i<n;i++)UN()},+A);await p.evaluate(()=>DESSINE(1));
const pas=+process.env.PAS||1;const t0=Date.now();for(let i=+A;i<+Z;i+=pas){const d=await p.evaluate(k=>{for(let i=0;i<k;i++){if(i===k-1)DESSINE(1);else DESSINE(0);UN()}return document.querySelector('#toile').toDataURL('image/jpeg',.95)},pas);fs.writeFileSync(`${OUT}/${String(i).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
console.log('fini',A,Z,Date.now()-t0);await b.close()})()
