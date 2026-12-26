// Marcher au doigt, sans écran : glisser, demi-tour, appui court, deux doigts, longer les murs, et ce qui se charge encore en marchant (« formes » et « programmes » : proche de 0).
// Servir le dépôt sur le port 8124, puis : node nouveau/atelier/essais/doigt.js edimbourg [maquette|affiche|gouache] ["iPhone SE"]   (environ 20 s ; images dans SORTIE=<dossier>)
const { chromium, devices } = require('/opt/node-tools/node_modules/playwright');
(async()=>{ const [,,V='edimbourg',ST='maquette',AP='iPhone 13']=process.argv, S=process.env.SORTIE||'/tmp';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({...devices[AP],defaultBrowserType:undefined}); const p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,400)));
await p.addInitScript(()=>{window.ARRET=1;localStorage.setItem('chatter_niveau',0);for(const v of ['edimbourg','coyoacan','paris','istanbul','stockholm','perouse','paraty','suzhou','onomichi','wroclaw'])localStorage.setItem('chatter_ch1_'+v,'{"etape":4}');localStorage.setItem('chatter_aide','fr');
 const P=WebGL2RenderingContext.prototype;window.N={tex:0,buf:0,prog:0};for(const [f,k] of [['texImage2D','tex'],['texSubImage2D','tex'],['bufferData','buf'],['linkProgram','prog']]){const o=P[f];P[f]=function(...a){if(k!=='tex'||a.length<9||1)N[k]++;return o.apply(this,a)}}});
await p.goto(`http://127.0.0.1:8124/nouveau/index.html?local#${V}-${ST}-jour`);await p.waitForFunction(()=>window.JEU&&JEU.moi&&!document.querySelector('#charge').classList.contains('la'),null,{timeout:120000});await p.waitForTimeout(500);
for(let i=0;i<14;i++){await p.evaluate(()=>{const b=document.querySelector('#recit button');if(b)b.click();window.t_=(window.t_||1)+.1;const R=JEU.D.rendre;JEU.D.rendre=()=>{};JEU.pas(.05,t_);JEU.D.rendre=R;});await p.waitForTimeout(120);} console.log('occupé',await p.evaluate(()=>JEU.occupe));
const vp=p.viewportSize(), cdp=await c.newCDPSession(p), T=async(type,l)=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:l.map(([x,y],id)=>({x,y,id}))});await p.waitForTimeout(80)};
const av=(n,dess)=>p.evaluate(([n,dess])=>{window.t_=window.t_||1;const R=JEU.D.rendre;if(!dess)JEU.D.rendre=()=>{};const l=[];for(let i=0;i<n;i++){JEU.pas(1/60,t_+=1/60);l.push([JEU.moi.x,JEU.moi.y]);}JEU.D.rendre=R;return l;},[n,dess]);
await av(200); let A=(await av(1))[0]; const X=vp.width/2,Y=vp.height*.7,dit=(n,o)=>console.log((o?'ok    ':'RATÉ  ')+n);
await T('touchStart',[[X,Y]]);await T('touchMove',[[X+5,Y]]);let l=await av(20);dit('un tremblement du doigt ne fait pas marcher',l[19][0]===A[0]);
await T('touchMove',[[X+60,Y]]);l=await av(60);dit('glisser à droite : '+(l[59][0]-A[0]).toFixed(2)+' m en 1 s',l[59][0]-A[0]>2.5);
let q=[];for(let i=0;i<8;i++)q.push(+(Math.hypot(l[i+1][0]-l[i][0],l[i+1][1]-l[i][1])*60).toFixed(1));console.log('      départ, m/s :',q.join(' '));
const N0=await p.evaluate(()=>({...N}));
await T('touchMove',[[X-60,Y]]);A=l[59];l=await av(60);dit('demi-tour sans lever le doigt',l[59][0]<A[0]-1.5);
await T('touchMove',[[X-90,Y-30]]);await av(3,true);await p.screenshot({path:S+`/marche-${V}.png`});
await T('touchEnd',[]);A=(await av(1))[0];l=await av(40);dit('lever le doigt : arrêt en '+Math.hypot(l[39][0]-A[0],l[39][1]-A[1]).toFixed(2)+' m',Math.hypot(l[39][0]-A[0],l[39][1]-A[1])<.6&&l[39][0]===l[30][0]);
await T('touchStart',[[X+50,Y-40]]);await T('touchEnd',[]);A=l[39];await av(2,true);await p.screenshot({path:S+`/appui-${V}.png`});l=await av(60);dit('un appui court mène à l’endroit touché',Math.hypot(l[59][0]-A[0],l[59][1]-A[1])>.2);
const z=await p.evaluate(()=>JEU.cam.cible);await T('touchStart',[[X-30,Y]]);await T('touchStart',[[X-30,Y],[X+30,Y]]);A=(await av(1))[0];await T('touchMove',[[X-60,Y],[X+60,Y]]);await T('touchMove',[[X-90,Y],[X+90,Y]]);l=await av(20);dit('deux doigts : zoom, sans marcher',(await p.evaluate(()=>JEU.cam.cible))<z&&Math.hypot(l[19][0]-A[0],l[19][1]-A[1])<.01);await T('touchEnd',[]);await p.waitForTimeout(100);
// longer les façades et les obstacles : jamais dedans, jamais de tremblement
const r=await p.evaluate(()=>{const R=JEU.D.rendre;JEU.D.rendre=()=>{};const S=JEU.sol;let dedans=0,trembl=0,bloc=0,n=0;for(let k=0;k<48;k++){let x,y;do{x=S.x0+Math.random()*(S.x1-S.x0);y=S.y0+Math.random()*(S.y1-S.y0)}while(!S.libre(x,y));const a=k/48*6.283;let u=0,v=0,px=0,py=0,ro=0;S.cote=0;for(let i=0;i<240;i++){const [X,Y]=S.longer(x,y,Math.cos(a)*.066,Math.sin(a)*.066);if(!S.libre(X,Y))dedans++;const dx=X-x,dy=Y-y;if(dx*px+dy*py<-1e-6)trembl++;px=dx;py=dy;x=X;y=Y;n++;}}JEU.D.rendre=R;return{dedans,trembl,n}});dit('le long des murs '+JSON.stringify(r),!r.dedans&&r.trembl<r.n*.005);
// traverser toute la place : rien ne doit plus se charger en route
await p.evaluate(()=>{for(const [x,y] of [[-14,-3],[-6,2],[2,3],[10,1],[16,-4]]){JEU.moi.x=x;JEU.moi.y=y;JEU.cam.pret=false;const R=JEU.D.rendre;JEU.D.rendre=()=>{};for(let i=0;i<150;i++)JEU.pas(1/30,t_+=1/30);JEU.D.rendre=R;JEU.pas(1/60,t_+=1/60);}});
const N1=await p.evaluate(()=>N);console.log('      chargements en marchant : images',N1.tex-N0.tex,'formes',N1.buf-N0.buf,'programmes',N1.prog-N0.prog);
console.log('      tranches ajourées :',await p.evaluate(()=>JEU.D.mailles.filter(m=>m.visible&&m.material===JEU.D.mat).length+' sur '+JEU.D.mailles.filter(m=>m.visible).length));
await b.close();})();
