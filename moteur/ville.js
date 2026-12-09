/* Démo du moteur Cozy : la même petite place ronde de Chatterville, dans quatre styles.
   Tout est fait en code (formes et images dessinées au canvas) : aucun fichier à télécharger. */
(function(){
'use strict';
const DEG=Math.PI/180,TAU=Math.PI*2;
const $=id=>document.getElementById(id);

/* ---------------- les quatre styles : réglages du moteur + palette ---------------- */
const CAMV={fov:34,d:26,pitch:34*DEG,lift:1.2,fx:.85,fz:.8,oz:-1.5};
const STYLES={
  rond:{name:'Village rond',tag:'façon jeu de village',kind:'volume',mode:0,curve:.0065,band:[.02,.16],shade:[.66,.7,.92],hemi:.05,grain:.025,fog:[34,62],clear:'#c4ecf5',
    sun:[-.5,.75,.45],shadowCol:'#3d4f86',shadowA:.26,flat:false,round:.6,jit:0,cam:CAMV,
    desc:'Volumes arrondis, lumière en deux tons, monde qui s\'enroule vers l\'horizon. C\'est la base : lisible, doux, très peu de triangles.',
    pour:'Base commune, Édimbourg',
    P:{grass:'#97d67d',grass2:'#84ca6f',grass3:'#aee18f',path:'#f3e1b6',stone:'#e6dbc8',stone2:'#cfc2ac',walls:['#f8d3a9','#f7e8c2','#c8e7d8','#f6c4bc','#d8dcf5'],roofs:['#e3735c','#5fa4c8','#ecA752','#9d80c1','#59ac8d'],
       timber:'#b9834f',wood:'#c08a55',leaf:['#5dbc64','#84d05f','#f3a64d'],fruit:'#e8503f',trunk:'#9c6b45',water:'#8adbec',glass:'#fff2a6',cream:'#fff8ea',doors:['#3f8f7a','#3d6fa8','#c8553d','#7a5aa0','#c8862d'],
       shutter:'#4f9a7c',metal:'#3d5f6b',flower:['#ff8fa3','#ffd166','#ffffff','#c9a2f2'],sign:'#2f8f86',ink:'#3a3350'}},
  popup:{name:'Pop-up papier',tag:'cartes imprimées debout',kind:'card',mode:1,curve:0,band:[-.25,.3],shade:[.74,.68,.64],hemi:.04,grain:.06,fog:[300,400],clear:'#080504',
    sun:[-.62,.58,.5],shadowCol:'#2b170b',shadowA:.4,spot:[0,-3,15,31],spotMin:0,flat:false,round:0,jit:0,cam:{fov:28,d:54,pitch:46*DEG,lift:.5,fx:.2,fz:.15,oz:.5,minA:1.15},
    desc:'Tout est une carte imprimée posée debout sur la table : façades, arbres en deux cartes croisées, personnages sur socle. Le plus léger des quatre, et le plus « objet ».',
    pour:'Wrocław (motifs folk, papier découpé polonais)',
    P:{grass:'#9cc56b',grass2:'#8bb85d',grass3:'#b4d57f',path:'#ecd9b2',stone:'#dccba9',stone2:'#c4b08c',walls:['#f4e4c4','#f1d3a3','#eae3d0','#f3cab1','#e7ddc1'],roofs:['#d9583b','#4f908b','#e1923b','#b9513f','#5f87a9'],
       timber:'#8b4b2b',wood:'#d9b06c',leaf:['#5fa049','#80b95b','#e9983b'],fruit:'#d8402f',trunk:'#8b5b35',water:'#8fcfe0',glass:'#ffe9a0',cream:'#fff6e2',doors:['#2f7b63','#35618f','#b8452f','#6a4f8f','#b8782a'],
       shutter:'#3f8a6c',metal:'#2f5a57',flower:['#ff8fa3','#ffd166','#ffffff','#f08a4b'],sign:'#2a7f77',ink:'#3a2a22',table:'#b86c33'}},
  plie:{name:'Papier plié',tag:'maquette à découper',kind:'volume',mode:2,curve:.004,band:[.0,.03],shade:[.76,.74,.82],hemi:.1,grain:.08,fog:[36,64],clear:'#f3e8d4',
    sun:[-.5,.72,.48],shadowCol:'#6b5a48',shadowA:.2,flat:true,round:0,jit:.09,cam:CAMV,
    desc:'Une maquette en papier teinté, pliée et collée : facettes nettes, ombres franches, aucune image. Sobre, élégant, facile à produire.',
    pour:'Ville neutre, ou la France',
    P:{grass:'#bcd19c',grass2:'#abc48c',grass3:'#cddcab',path:'#ecdcbc',stone:'#e2d8c8',stone2:'#cbbfaa',walls:['#f1caa9','#f2e4c5','#cadcd0','#efc0b7','#d0d4e7'],roofs:['#ca715d','#7094ae','#daa35b','#907ba9','#6b9f89'],
       timber:'#b08a66',wood:'#c9a57a',leaf:['#80af79','#9dc07b','#e1a55d'],fruit:'#d9705c',trunk:'#a98463',water:'#a9d3de',glass:'#fbeeb4',cream:'#fbf4e6',doors:['#5f9a88','#6282aa','#c0705e','#8a74a6','#c79a55'],
       shutter:'#7aa894',metal:'#6a7f86',flower:['#f2a0ae','#f3d27c','#ffffff','#cdb3e6'],sign:'#5f9a92',ink:'#4a4458'}},
  riso:{name:'Riso',tag:'affiche en 4 encres',kind:'volume',mode:3,curve:.0065,band:[0,.1],shade:[.27,.3,.62],hemi:0,grain:.14,fog:[34,62],clear:'#f6edda',
    sun:[-.5,.72,.48],shadowCol:'#3344a8',shadowA:.3,flat:false,round:.6,jit:0,cam:CAMV,
    desc:'Comme une affiche imprimée en risographie : quatre encres, et les ombres en trame de points. Très typé, superbe en photo, plus clivant en jeu.',
    pour:'Cartes postales, Instagram, une ville « arty »',
    P:{grass:'#93d6b6',grass2:'#7fcaa8',grass3:'#a9e2c6',path:'#f6edda',stone:'#f6edda',stone2:'#ffd9a2',walls:['#f6edda','#ffe1a6','#ffc9c2','#f6edda','#ffe1a6'],roofs:['#ff6f61','#3d4fb5','#ffc84a','#ff6f61','#2ba39b'],
       timber:'#3d4fb5',wood:'#ff8f84',leaf:['#2ba39b','#4fb8a4','#ff6f61'],fruit:'#ffc84a',trunk:'#3d4fb5',water:'#a8b8f2',glass:'#ffc84a',cream:'#f6edda',doors:['#3d4fb5','#ff6f61','#2ba39b','#3d4fb5','#ff6f61'],
       shutter:'#2ba39b',metal:'#3d4fb5',flower:['#ff6f61','#ffc84a','#f6edda','#ff9fb0'],sign:'#3d4fb5',ink:'#27307a'}}
};
const ORDER=['rond','popup','plie','riso'];

/* ---------------- le monde : une place ronde, cinq maisons en arc, comme la place préférée de la v2 ---------------- */
const RH_=12.5,PLAZA=7.5,D_=4.2,FPX=64;
const HOUSES=[
  {id:'boulangerie',a:-62,wall:0,roof:0,sign:'pain',W:5.2,H:3.1,RH:1.9},
  {id:'fleuriste',a:-31,wall:2,roof:4,sign:'fleur',W:5.2,H:3.1,RH:1.9},
  {id:'mairie',a:0,wall:1,roof:1,sign:'horloge',W:6.2,H:3.8,RH:1.6,tower:true},
  {id:'cafe',a:31,wall:3,roof:2,sign:'tasse',W:5.2,H:3.1,RH:1.9},
  {id:'poste',a:62,wall:4,roof:3,sign:'lettre',W:5.2,H:3.1,RH:1.9}
];
HOUSES.forEach(h=>{h.x=Math.sin(h.a*DEG)*RH_;h.z=-Math.cos(h.a*DEG)*RH_;h.ry=-h.a*DEG});
const TREES=[[-15,-75,0,1.05],[-14.2,-46,1,1],[-14.6,-15.5,2,1.1],[-14.6,15.5,0,1.1],[-14.2,46,2,1],[-15,75,1,1.05]].map(t=>({x:Math.sin(t[1]*DEG)*-t[0],z:-Math.cos(t[1]*DEG)*-t[0],k:t[2],s:t[3]}))
  .concat([{x:-10.5,z:6.2,k:1,s:1},{x:10.8,z:5.6,k:0,s:1.05},{x:-12.8,z:1.2,k:2,s:.9},{x:13,z:.8,k:0,s:.9}]);
const LAMPS=[45,135,225,315].map(a=>({x:Math.cos(a*DEG)*(PLAZA+.5),z:Math.sin(a*DEG)*(PLAZA+.5)}));
const BENCHES=[{x:-5.6,z:3.6,ry:.9},{x:5.6,z:3.6,ry:-.9}];
const BUSHES=[[-7.2,8.6],[7.4,8.4],[-12,-3.2],[12.2,-3.4],[-4.2,9.6],[4.4,9.7],[-9.4,-9.6],[9.4,-9.7],[-3.4,-13.2],[3.5,-13.2]];
const FENCES=[];for(let x=-12.6;x<=-3;x+=2.1){FENCES.push({x:x,z:10.4});FENCES.push({x:-x,z:10.4})}
const CAT={x:2.1,z:2.3};
const CAST=[
  {id:'toi',name:'Toi',skin:'#f2c9a1',hair:'#5a3d2b',top:'#f2b33d',bottom:'#4b5a8a',shoe:'#3a3350',hat:null},
  {id:'tom',name:'Tom',skin:'#f0c39a',hair:'#7a5234',top:'#ffffff',bottom:'#6b7a8f',shoe:'#3a3350',hat:'toque',say:'Good morning! Fresh bread?',x:HOUSES[0].x*.78,z:HOUSES[0].z*.78},
  {id:'rosa',name:'Rosa',skin:'#f6d3b3',hair:'#c8502f',top:'#e88aa0',bottom:'#7a5a8a',shoe:'#3a3350',hat:'bun',say:'Roses or tulips today?',x:HOUSES[1].x*.76+1,z:HOUSES[1].z*.76},
  {id:'maya',name:'Maya',skin:'#f4d0ae',hair:'#2f2a3a',top:'#4fae6a',bottom:'#3f4a6a',shoe:'#3a3350',hat:null,say:'Hi! I\'m Maya. Come with me!',walk:true},
  {id:'leo',name:'Leo',skin:'#e9b98f',hair:'#d8d2c4',top:'#5f86c7',bottom:'#5a4a3a',shoe:'#3a3350',hat:'cap',say:'Have you seen my glasses?',x:4.6,z:4.9}
];
const G_VOL={x0:-16,x1:16,z0:-18,z1:14},G_CARD={x0:-15.5,x1:15.5,z0:-17.5,z1:11.5};

/* ---------------- dessin 2D (pour l'atlas) ---------------- */
const ell=(g,x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const line=(g,x0,y0,x1,y1)=>{g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};

function drawGround(g,w,h,S,G){
  const P=S.P,rnd=Cozy.rng(11),s=w/(G.x1-G.x0),X=x=>(x-G.x0)*s,Y=z=>(z-G.z0)*(h/(G.z1-G.z0)),card=S.kind==='card';
  g.fillStyle=P.grass;g.fillRect(0,0,w,h);
  for(let i=0;i<170;i++){g.fillStyle=i%3?P.grass2:P.grass3;g.globalAlpha=.55;ell(g,rnd()*w,rnd()*h,(.5+rnd()*1.5)*s,(.25+rnd()*.6)*s)}
  g.globalAlpha=1;
  /* les chemins vers chaque porte et vers l'entrée */
  g.lineCap='round';
  const paths=HOUSES.map(q=>[Math.sin(q.a*DEG),-Math.cos(q.a*DEG),12.6]).concat([[0,1,9]]);
  for(const p of paths){g.strokeStyle=P.stone2;g.lineWidth=2.1*s;line(g,X(p[0]*6),Y(p[1]*6),X(p[0]*p[2]),Y(p[1]*p[2]))}
  for(const p of paths){g.strokeStyle=P.path;g.lineWidth=1.8*s;line(g,X(p[0]*6),Y(p[1]*6),X(p[0]*p[2]),Y(p[1]*p[2]))}
  g.lineCap='butt';
  /* la place pavée en anneaux */
  g.fillStyle=P.stone2;ell(g,X(0),Y(0),(PLAZA+.2)*s,(PLAZA+.2)*s);
  g.fillStyle=P.path;ell(g,X(0),Y(0),PLAZA*s,PLAZA*s);
  for(let r=2.4,i=0;r<PLAZA-.2;r+=.78,i++){g.strokeStyle=i%2?P.stone:P.stone2;g.globalAlpha=i%2?.9:.55;g.lineWidth=.6*s;g.setLineDash([.95*s,.16*s]);g.lineDashOffset=i*17;g.beginPath();g.arc(X(0),Y(0),r*s,0,TAU);g.stroke()}
  g.setLineDash([]);g.globalAlpha=1;
  g.fillStyle=P.stone2;ell(g,X(0),Y(0),2.1*s,2.1*s);
  if(card){g.fillStyle=P.stone;ell(g,X(0),Y(0),1.75*s,1.75*s);g.fillStyle=P.water;ell(g,X(0),Y(0),1.45*s,1.45*s)}
  /* fleurs et brins d'herbe */
  for(let i=0;i<260;i++){const x=G.x0+rnd()*(G.x1-G.x0),z=G.z0+rnd()*(G.z1-G.z0);if(Math.hypot(x,z)<PLAZA+1)continue;
    if(i%2){g.fillStyle=P.flower[i%P.flower.length];ell(g,X(x),Y(z),.09*s,.09*s)}else{g.strokeStyle=P.grass3;g.lineWidth=.05*s;line(g,X(x),Y(z),X(x+.08),Y(z-.25));line(g,X(x+.12),Y(z),X(x+.22),Y(z-.2))}}
  if(card){g.strokeStyle=P.cream;g.lineWidth=.5*s;g.strokeRect(0,0,w,h);g.strokeStyle='rgba(60,40,20,.18)';g.lineWidth=2;g.strokeRect(.3*s,.3*s,w-.6*s,h-.6*s)}
}
function drawTiles(g,w,h){
  g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
  for(let j=0;j<=h/28;j++)for(let i=-1;i<=w/32;i++){const x=i*32+(j%2?16:0),y=j*28;g.fillStyle=(i+j)%3?'#ece6dc':'#f7f3ec';g.beginPath();g.moveTo(x,y);g.lineTo(x+32,y);g.lineTo(x+32,y+14);g.arc(x+16,y+14,16,0,Math.PI);g.closePath();g.fill();g.strokeStyle='#c9c1b4';g.lineWidth=2;g.stroke()}
}
function picto(g,kind,P){
  g.lineCap='round';
  if(kind==='pain'){g.fillStyle='#e0a253';ell(g,0,3,31,19);g.strokeStyle='#fbe6b8';g.lineWidth=5;for(let i=-1;i<=1;i++)line(g,i*15-5,-7,i*15+5,11)}
  else if(kind==='fleur'){g.fillStyle='#ffa3b4';for(let i=0;i<5;i++)ell(g,Math.cos(i*1.2566-1.57)*17,Math.sin(i*1.2566-1.57)*17,12,12);g.fillStyle='#ffd166';ell(g,0,0,10,10)}
  else if(kind==='tasse'){g.fillStyle=P.cream;rr(g,-22,-6,38,30,10);g.fill();g.strokeStyle=P.cream;g.lineWidth=6;g.beginPath();g.arc(18,8,10,-1.3,1.3);g.stroke();g.lineWidth=4;g.beginPath();g.moveTo(-10,-14);g.quadraticCurveTo(-16,-22,-8,-30);g.moveTo(4,-14);g.quadraticCurveTo(-2,-22,6,-30);g.stroke()}
  else if(kind==='lettre'){g.fillStyle=P.cream;rr(g,-28,-18,56,38,5);g.fill();g.strokeStyle=P.sign;g.lineWidth=4;g.beginPath();g.moveTo(-26,-15);g.lineTo(0,5);g.lineTo(26,-15);g.stroke()}
  else{g.fillStyle=P.cream;ell(g,0,0,34,34);g.strokeStyle=P.ink;g.lineWidth=5;line(g,0,0,0,-22);line(g,0,0,15,7);g.fillStyle=P.ink;for(let i=0;i<12;i++)ell(g,Math.cos(i*.5236)*28,Math.sin(i*.5236)*28,2.4,2.4)}
}
function drawSign(g,w,h,kind,P){
  const r=w/2;g.save();g.translate(r,r);g.scale(r/64,r/64);
  g.fillStyle=P.cream;ell(g,0,0,60,60);g.fillStyle=kind==='horloge'?P.timber:P.sign;ell(g,0,0,51,51);
  if(kind==='horloge'){g.save();g.scale(1.25,1.25);picto(g,kind,P);g.restore()}else picto(g,kind,P);
  g.restore();
}
function drawFacade(g,w,h,d,P){
  const px=FPX,X=m=>w/2+m*px,Y=m=>h-8-m*px,W=d.W,top=.3+d.H,RH=d.RH,wall=P.walls[d.wall],door=P.doors[d.roof];
  if(d.tower){
    g.fillStyle=wall;g.fillRect(X(-.85),Y(top+3),1.7*px,3*px);
    g.strokeStyle=P.timber;g.lineWidth=.12*px;g.strokeRect(X(-.85)+4,Y(top+3)+4,1.7*px-8,3*px);
    g.fillStyle=P.roofs[d.roof];g.beginPath();g.moveTo(X(-1.2),Y(top+3));g.lineTo(X(1.2),Y(top+3));g.lineTo(X(0),Y(top+4.4));g.closePath();g.fill();
    g.save();g.translate(X(0)-.55*px,Y(top+2.25)-.55*px);drawSign(g,1.1*px,1.1*px,'horloge',P);g.restore();
  }
  g.fillStyle=wall;g.beginPath();g.moveTo(X(-W/2),Y(0));g.lineTo(X(W/2),Y(0));g.lineTo(X(W/2),Y(top));g.lineTo(X(0),Y(top+RH));g.lineTo(X(-W/2),Y(top));g.closePath();g.fill();
  /* soubassement en pierre */
  g.fillStyle=P.stone2;g.fillRect(X(-W/2),Y(.3),W*px,.3*px);g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=2;for(let m=-W/2+.5;m<W/2;m+=.62)line(g,X(m),Y(.3),X(m),Y(0));
  /* colombages */
  g.strokeStyle=P.timber;g.lineWidth=.13*px;g.lineJoin='round';
  line(g,X(-W/2),Y(top),X(W/2),Y(top));line(g,X(-W/2)+4,Y(.3),X(-W/2)+4,Y(top));line(g,X(W/2)-4,Y(.3),X(W/2)-4,Y(top));
  g.beginPath();g.moveTo(X(-W/2)+5,Y(top)-2);g.lineTo(X(0),Y(top+RH)+7);g.lineTo(X(W/2)-5,Y(top)-2);g.stroke();
  g.lineWidth=.09*px;line(g,X(-W/2+.9),Y(top),X(-W/2+.9),Y(.3));line(g,X(W/2-.9),Y(top),X(W/2-.9),Y(.3));
  line(g,X(-W/2),Y(top-.9),X(-W/2+.9),Y(top));line(g,X(W/2),Y(top-.9),X(W/2-.9),Y(top));
  /* porte en arche */
  const dw=.56,dh=1.5;
  g.fillStyle=P.cream;g.beginPath();g.moveTo(X(-dw-.12),Y(.3));g.lineTo(X(-dw-.12),Y(.3+dh));g.arc(X(0),Y(.3+dh),(dw+.12)*px,Math.PI,0);g.lineTo(X(dw+.12),Y(.3));g.closePath();g.fill();
  g.fillStyle=door;g.beginPath();g.moveTo(X(-dw),Y(.3));g.lineTo(X(-dw),Y(.3+dh));g.arc(X(0),Y(.3+dh),dw*px,Math.PI,0);g.lineTo(X(dw),Y(.3));g.closePath();g.fill();
  g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=2;for(const m of[-.28,0,.28])line(g,X(m),Y(.3),X(m),Y(.3+dh+.3));
  g.fillStyle=P.cream;ell(g,X(0),Y(.3+dh+.05),.2*px,.2*px);g.fillStyle=P.glass;ell(g,X(0),Y(.3+dh+.05),.14*px,.14*px);g.fillStyle='#f2c14e';ell(g,X(.36),Y(.3+.85),.07*px,.07*px);
  /* fenêtres à volets et jardinières */
  const wx=d.W>6?2:1.62;
  for(const sx of[-1,1]){
    const cx=sx*wx,cy=.3+1.62;
    g.fillStyle=P.shutter;rr(g,X(cx-.86),Y(cy+.6),.3*px,1.2*px,5);g.fill();rr(g,X(cx+.56),Y(cy+.6),.3*px,1.2*px,5);g.fill();
    g.fillStyle=P.cream;rr(g,X(cx-.56),Y(cy+.62),1.12*px,1.24*px,7);g.fill();
    g.fillStyle=P.glass;g.fillRect(X(cx-.45),Y(cy+.5),.9*px,1*px);g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.moveTo(X(cx-.45),Y(cy+.5));g.lineTo(X(cx+.05),Y(cy+.5));g.lineTo(X(cx-.45),Y(cy-.1));g.closePath();g.fill();
    g.strokeStyle=P.cream;g.lineWidth=.08*px;line(g,X(cx),Y(cy+.5),X(cx),Y(cy-.5));line(g,X(cx-.45),Y(cy),X(cx+.45),Y(cy));
    g.fillStyle=P.timber;rr(g,X(cx-.66),Y(cy-.6),1.32*px,.24*px,5);g.fill();
    for(let i=0;i<6;i++){g.fillStyle=P.leaf[i%2];ell(g,X(cx-.52+i*.21),Y(cy-.56),.13*px,.11*px)}
    for(let i=0;i<5;i++){g.fillStyle=P.flower[(i+d.wall)%P.flower.length];ell(g,X(cx-.44+i*.22),Y(cy-.66),.085*px,.085*px)}
  }
  /* l'enseigne ronde dans le pignon */
  if(!d.tower){g.save();g.translate(X(0)-.6*px,Y(top+.72)-.6*px);drawSign(g,1.2*px,1.2*px,d.sign,P);g.restore()}
  else{g.fillStyle=P.cream;rr(g,X(-.9),Y(top+.62),1.8*px,.42*px,8);g.fill();g.fillStyle=P.timber;for(let i=0;i<5;i++)ell(g,X(-.6+i*.3),Y(top+.41),.07*px,.07*px)}
}
function drawTree(g,w,h,P,k,seed){
  const rnd=Cozy.rng(seed),cx=w/2;
  g.fillStyle=P.trunk;g.beginPath();g.moveTo(cx-16,h-4);g.lineTo(cx-9,h*.5);g.lineTo(cx+9,h*.5);g.lineTo(cx+16,h-4);g.closePath();g.fill();
  g.strokeStyle=P.trunk;g.lineWidth=8;g.lineCap='round';line(g,cx,h*.62,cx-34,h*.44);line(g,cx,h*.58,cx+36,h*.4);
  const dark=k===2?'#d8842f':(k?P.leaf[0]:'#4c8c40'),mid=P.leaf[k],light=k===2?'#f6c06a':P.grass3;
  const C=[[0,-6,84],[-52,18,58],[54,14,60],[-30,-44,56],[34,-46,54],[0,36,62]];
  g.fillStyle=dark;for(const c of C)ell(g,cx+c[0],h*.38+c[1]+7,c[2]*.98,c[2]*.9);
  g.fillStyle=mid;for(const c of C)ell(g,cx+c[0],h*.38+c[1],c[2]*.92,c[2]*.84);
  g.fillStyle=light;g.globalAlpha=.55;for(let i=0;i<26;i++){const a=rnd()*TAU,r=rnd()*82;g.beginPath();g.ellipse(cx+Math.cos(a)*r,h*.36+Math.sin(a)*r*.8,9,4.5,rnd()*3,0,TAU);g.fill()}
  g.globalAlpha=1;g.fillStyle=P.fruit;for(let i=0;i<9;i++){const a=rnd()*TAU,r=20+rnd()*66,x=cx+Math.cos(a)*r,y=h*.38+Math.sin(a)*r*.8;ell(g,x,y,7.5,7.5);g.fillStyle='rgba(255,255,255,.6)';ell(g,x-2.5,y-2.5,2.2,2.2);g.fillStyle=P.fruit}
}
function drawFence(g,w,h,P){
  g.fillStyle=P.timber;g.fillRect(0,46,w,11);g.fillRect(0,78,w,11);
  for(let i=0;i<6;i++){const x=8+i*42;g.fillStyle=P.wood;g.beginPath();g.moveTo(x,h-8);g.lineTo(x,30);g.lineTo(x+14,14);g.lineTo(x+28,30);g.lineTo(x+28,h-8);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.1)';g.fillRect(x+20,30,8,h-38)}
  for(let i=0;i<9;i++){g.fillStyle=P.leaf[i%2];g.beginPath();g.moveTo(i*30-4,h);g.lineTo(i*30+10,h-22);g.lineTo(i*30+24,h);g.fill()}
  for(let i=0;i<5;i++){g.fillStyle=P.flower[i%P.flower.length];ell(g,22+i*52,h-12,5.5,5.5)}
}
function drawLamp(g,w,h,P){
  g.fillStyle=P.metal;g.fillRect(w/2-5,56,10,h-70);rr(g,w/2-15,h-18,30,16,5);g.fill();
  g.beginPath();g.moveTo(w/2-22,22);g.lineTo(w/2,4);g.lineTo(w/2+22,22);g.closePath();g.fill();
  rr(g,w/2-18,20,36,42,6);g.fill();g.fillStyle=P.glass;rr(g,w/2-12,26,24,30,4);g.fill();
}
function drawBench(g,w,h,P){
  g.fillStyle=P.metal;g.fillRect(18,50,10,h-54);g.fillRect(w-28,50,10,h-54);
  g.fillStyle=P.wood;rr(g,6,10,w-12,16,6);g.fill();rr(g,6,32,w-12,16,6);g.fill();g.fillStyle=P.timber;rr(g,2,58,w-4,18,7);g.fill();
}
function drawFountain(g,w,h,P){
  const cx=w/2;
  g.strokeStyle='#ffffff';g.lineWidth=7;g.lineCap='round';g.globalAlpha=.92;
  for(const s of[-1,1]){g.beginPath();g.moveTo(cx,60);g.quadraticCurveTo(cx+s*70,44,cx+s*84,h-30);g.stroke();g.beginPath();g.moveTo(cx,60);g.quadraticCurveTo(cx+s*34,40,cx+s*44,h-30);g.stroke()}
  g.globalAlpha=1;g.fillStyle=P.water;ell(g,cx,46,14,14);
  g.fillStyle=P.stone2;g.beginPath();g.moveTo(cx-26,h-6);g.lineTo(cx-13,92);g.lineTo(cx+13,92);g.lineTo(cx+26,h-6);g.closePath();g.fill();
  g.fillStyle=P.stone;g.beginPath();g.ellipse(cx,92,66,24,0,0,Math.PI);g.closePath();g.fill();g.fillStyle=P.water;ell(g,cx,92,58,9);
  g.fillStyle=P.timber;for(let i=0;i<4;i++)ell(g,cx-36+i*24,104,4.5,4.5);
}
function drawBush(g,w,h,P){
  g.fillStyle=P.leaf[0];ell(g,w*.3,h*.62,w*.28,h*.36);ell(g,w*.7,h*.64,w*.27,h*.34);g.fillStyle=P.leaf[1];ell(g,w*.5,h*.5,w*.3,h*.42);
  const rnd=Cozy.rng(5);for(let i=0;i<9;i++){g.fillStyle=P.flower[i%3];ell(g,w*(.16+rnd()*.68),h*(.26+rnd()*.5),5.5,5.5)}
}
function drawCat(g,w,h){
  const c='#8f96ad',d='#737a92';
  g.strokeStyle=d;g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(w*.68,h-16);g.quadraticCurveTo(w*.98,h-20,w*.86,h*.5);g.stroke();
  g.fillStyle=c;ell(g,w*.5,h*.7,w*.27,h*.26);g.fillStyle='#f4f1ea';ell(g,w*.5,h*.76,w*.14,h*.17);
  g.fillStyle=c;g.beginPath();g.moveTo(w*.27,h*.32);g.lineTo(w*.3,h*.08);g.lineTo(w*.46,h*.24);g.fill();g.beginPath();g.moveTo(w*.73,h*.32);g.lineTo(w*.7,h*.08);g.lineTo(w*.54,h*.24);g.fill();
  ell(g,w*.5,h*.38,w*.26,h*.22);g.fillStyle='#2f2a3a';ell(g,w*.41,h*.38,4,5.5);ell(g,w*.59,h*.38,4,5.5);g.fillStyle='#f29aa8';ell(g,w*.5,h*.45,3.5,2.5);
}
function drawPerson(g,w,h,c,P){
  const cx=w/2,hy=98;
  g.fillStyle=c.shoe;ell(g,cx-22,h-14,20,11);ell(g,cx+22,h-14,20,11);
  g.fillStyle=c.bottom;rr(g,cx-39,h-72,78,54,18);g.fill();
  g.fillStyle=c.top;ell(g,cx-45,hy+72,12,26);ell(g,cx+45,hy+72,12,26);
  g.beginPath();g.moveTo(cx-28,hy+38);g.lineTo(cx+28,hy+38);g.quadraticCurveTo(cx+46,hy+70,cx+42,h-44);g.lineTo(cx-42,h-44);g.quadraticCurveTo(cx-46,hy+70,cx-28,hy+38);g.fill();
  g.fillStyle=c.skin;ell(g,cx-46,hy+98,9,9);ell(g,cx+46,hy+98,9,9);
  if(c.hat==='bun'){g.fillStyle=c.hair;ell(g,cx,hy-58,22,20)}
  g.fillStyle=c.skin;ell(g,cx,hy,56,51);
  g.fillStyle=c.hair;g.beginPath();g.ellipse(cx,hy-8,58,46,0,Math.PI,0);g.ellipse(cx,hy-8,58,13,0,0,Math.PI);g.fill();
  g.fillStyle=P.ink;ell(g,cx-20,hy+12,6.5,8.5);ell(g,cx+20,hy+12,6.5,8.5);g.fillStyle='#ffffff';ell(g,cx-22,hy+9,2.4,2.4);ell(g,cx+18,hy+9,2.4,2.4);
  g.fillStyle='rgba(240,120,120,.5)';ell(g,cx-36,hy+25,10,6.5);ell(g,cx+36,hy+25,10,6.5);
  g.strokeStyle=P.ink;g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(cx,hy+24,8,.35,Math.PI-.35);g.stroke();
  if(c.hat==='toque'){g.fillStyle='#ffffff';rr(g,cx-34,hy-70,68,34,6);g.fill();ell(g,cx-22,hy-74,22,18);ell(g,cx+22,hy-74,22,18);ell(g,cx,hy-80,24,18);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(cx-34,hy-44,68,8)}
  if(c.hat==='cap'){g.fillStyle='#c8553d';g.beginPath();g.ellipse(cx,hy-30,56,30,0,Math.PI,0);g.fill();rr(g,cx-8,hy-36,78,12,6);g.fill()}
}

/* ---------------- les mêmes objets, en volumes ---------------- */
function house3D(pen,h,S,R){
  const P=S.P,W=h.W,H=h.H,D=D_,top=.3+H,k=pen.round;
  pen.at(h.x,0,h.z,h.ry);
  pen.color(P.stone2).box(0,.15,-D/2,W+.3,.3,D+.3);
  pen.color(P.walls[h.wall]).box(0,.3+H/2,-D/2,W,H,D);pen.round=0;pen.gables(0,top,-D/2,W,h.RH,D);
  pen.color(P.roofs[h.roof]).roof(0,top,-D/2,W,h.RH,D,.42);
  pen.round=k;pen.color(P.stone2).box(W*.27,top+h.RH*.72,-D/2-.7,.6,1.3,.6);pen.round=0;
  if(h.tower){pen.color(P.walls[h.wall]).box(0,top+1.5,-D/2,1.7,3,1.7);pen.color(P.roofs[h.roof]).pyr(0,top+3,-D/2,2.2,1.5,2.2);pen.color('#ffffff').rectZ(0,top+2.25,-D/2+.87,1.15,1.15,R.sg_horloge)}
  /* porte */
  pen.color(P.cream).rectZ(0,.3+.98,.02,1.3,1.96);pen.color(P.doors[h.roof]).rectZ(0,.3+.92,.04,1.06,1.84);pen.color('#f2c14e').vdisc(.36,.3+.9,.06,.07,.07,6);
  pen.color(P.glass).vdisc(0,.3+1.45,.06,.2,.2,8);
  /* auvent rayé */
  for(let i=0;i<5;i++){const x0=-.9+i*.36;pen.color(i%2?P.cream:P.roofs[h.roof]).quad([x0,.3+2.1,.75],[x0+.36,.3+2.1,.75],[x0+.36,.3+2.5,.02],[x0,.3+2.5,.02],null,[0,.88,.47])}
  /* fenêtres, appuis, jardinières */
  const wx=W>6?2:1.62;
  for(const sx of[-1,1]){
    const cx=sx*wx,cy=.3+1.62;
    pen.color(P.shutter).rectZ(cx-.72,cy,.02,.28,1.15).rectZ(cx+.72,cy,.02,.28,1.15);
    pen.color(P.cream).rectZ(cx,cy,.03,1.12,1.22);pen.color(P.glass).rectZ(cx,cy,.05,.9,1);
    pen.color(P.cream).rectZ(cx,cy,.06,.07,1).rectZ(cx,cy,.06,.9,.07);
    pen.round=k;pen.color(P.timber).box(cx,cy-.72,.16,1.3,.2,.3);
    for(let i=0;i<4;i++)pen.color(P.flower[(i+h.wall)%P.flower.length]).blob(cx-.42+i*.28,cy-.56,.2,.12,.11,.12,0);
    pen.round=0;
  }
  if(!h.tower)pen.color('#ffffff').rectZ(0,top+.72,.03,1.2,1.2,R['sg_'+h.sign]);
  pen.round=k;
}
function tree3D(pen,t,S){
  const P=S.P;pen.at(t.x,0,t.z,t.x*1.7,t.s);
  pen.part=0;pen.color(P.trunk).cyl(0,0,0,.26,.17,1.8,S.flat?5:7);
  pen.part=5;pen.color(P.leaf[t.k]);
  if(S.flat){if(t.k===2)pen.blob(0,2.9,0,1.5,1.5,1.5,0);else{pen.cyl(0,1.3,0,1.5,.04,1.7,7).cyl(0,2.3,0,1.15,.03,1.5,7).cyl(0,3.2,0,.8,.02,1.2,7)}}
  else{pen.wob=.14;pen.blob(0,2.75,0,1.45,1.3,1.45,1).blob(.75,2.25,.35,.9,.8,.9,1).blob(-.8,2.3,-.15,.95,.85,.95,1);pen.wob=0;
    pen.color(P.fruit);for(const f of[[.3,2.5,1.32],[-.75,2.9,1.02],[1.1,2.3,1.05],[-1.2,2.2,.62],[.05,3.4,1.02],[-.4,1.95,1.25]])pen.blob(f[0],f[1],f[2],.13,.13,.13,0)}
  pen.part=0;
}
function props3D(pen,S){
  const P=S.P,n=S.flat?7:14;
  /* fontaine */
  pen.at(0,0,0,0);pen.color(P.stone).cyl(0,0,0,1.8,1.68,.55,n);pen.color(P.stone2).cyl(0,.5,0,1.68,1.5,.06,n);pen.color(P.water).disc(0,.47,0,1.52,n);
  pen.color(P.stone2).cyl(0,.4,0,.32,.22,1.4,S.flat?5:8);pen.color(P.stone).cyl(0,1.75,0,.24,.9,.32,S.flat?6:10);pen.color(P.water).disc(0,2.04,0,.82,S.flat?6:10).blob(0,2.28,0,.2,.26,.2,S.flat?0:1);
  for(const l of LAMPS){pen.at(l.x,0,l.z,0);pen.color(P.metal).cyl(0,0,0,.13,.07,2.3,5).box(0,.1,0,.36,.2,.36);pen.color(P.glass).box(0,2.52,0,.36,.46,.36);pen.color(P.metal).pyr(0,2.75,0,.56,.32,.56)}
  for(const b of BENCHES){pen.at(b.x,0,b.z,b.ry);pen.color(P.wood).box(0,.46,0,1.7,.1,.52).box(0,.86,-.24,1.7,.42,.09);pen.color(P.metal).box(-.7,.22,0,.1,.44,.46).box(.7,.22,0,.1,.44,.46)}
  for(const b of BUSHES){pen.at(b[0],0,b[1],b[0]);pen.part=5;pen.wob=S.flat?0:.16;pen.color(P.leaf[0]).blob(0,.38,0,.72,.5,.6,S.flat?0:1);pen.wob=0;pen.part=0;for(let i=0;i<4;i++)pen.color(P.flower[i%3]).blob(-.4+i*.27,.62+(i%2)*.12,.32,.1,.1,.1,0)}
  for(const f of FENCES){pen.at(f.x,0,f.z,0);pen.color(P.timber).box(0,.7,0,2.1,.09,.06).box(0,.38,0,2.1,.09,.06);pen.color(P.wood);for(let i=0;i<5;i++)pen.box(-.84+i*.42,.5,.05,.2,1,.06)}
  /* le chat de la place */
  pen.at(CAT.x,0,CAT.z,-.5);pen.color('#8f96ad').blob(0,.24,0,.2,.24,.26,1).blob(0,.56,.1,.19,.17,.17,1).cyl(-.12,.02,-.3,.05,.04,.4,5);
  pen.tri([-.16,.66,.1],[-.06,.7,.1],[-.13,.84,.1]).tri([.16,.66,.1],[.06,.7,.1],[.13,.84,.1]);pen.color('#2f2a3a').vdisc(-.07,.58,.27,.025,.035,6).vdisc(.07,.58,.27,.025,.035,6);
}
function person3D(pen,c,S){
  const P=S.P,det=S.flat?1:2,k=pen.round;
  pen.part=1;pen.color(c.shoe).blob(-.11,.075,.05,.1,.075,.16,1);pen.part=2;pen.blob(.11,.075,.05,.1,.075,.16,1);
  pen.part=0;pen.color(c.bottom).cyl(0,.1,0,.2,.22,.22,10);pen.color(c.top).cyl(0,.32,0,.22,.15,.36,10,true);
  pen.part=3;pen.color(c.top).blob(-.26,.46,0,.075,.15,.085,1);pen.color(c.skin).blob(-.28,.31,0,.06,.06,.06,0);
  pen.part=4;pen.color(c.top).blob(.26,.46,0,.075,.15,.085,1);pen.color(c.skin).blob(.28,.31,0,.06,.06,.06,0);
  pen.part=0;pen.color(c.skin).blob(0,.94,0,.31,.29,.29,det);
  pen.color(c.hair).blob(0,1.02,-.05,.325,.25,.31,det);
  pen.color(P.ink).vdisc(-.105,.92,.286,.032,.045,8).vdisc(.105,.92,.286,.032,.045,8);
  pen.color('#f2a0a0').vdisc(-.19,.84,.235,.05,.032,8).vdisc(.19,.84,.235,.05,.032,8);
  if(c.hat==='toque'){pen.color('#ffffff').cyl(0,1.2,-.03,.2,.23,.2,10);pen.blob(0,1.46,-.03,.28,.15,.28,1)}
  if(c.hat==='bun')pen.color(c.hair).blob(0,1.3,-.1,.14,.14,.14,1);
  if(c.hat==='cap'){pen.color('#c8553d').cyl(0,1.13,-.02,.32,.26,.16,10,true);pen.round=0;pen.box(0,1.14,.33,.34,.035,.2);pen.round=k}
}

/* ---------------- construction d'une scène dans un style ---------------- */
let eng,S,actors=[],player,colliders=[];
function build(id){
  S=STYLES[id];const P=S.P,card=S.kind==='card',G=card?G_CARD:G_VOL;
  eng.clear();eng.setStyle(S);
  /* l'atlas : le sol, les enseignes, et en mode papier toutes les cartes */
  const A=new Cozy.Atlas(2048),R=A.rects,gw=1024,gh=Math.round(1024*(G.z1-G.z0)/(G.x1-G.x0));
  A.add('sol',gw,gh,(g,w,h)=>drawGround(g,w,h,S,G));
  for(const k of['pain','fleur','horloge','tasse','lettre'])A.sticker('sg_'+k,128,128,(g,w,h)=>drawSign(g,w,h,k,P));
  if(card){
    const B=5,bc=P.cream;
    A.add('tuiles',256,252,drawTiles);
    for(const h of HOUSES){h.sw=Math.round((h.W+.4)*FPX);h.sh=Math.round((.3+h.H+Math.max(h.RH,h.tower?4.4:0)+.25)*FPX)+8;A.sticker('fa_'+h.id,h.sw,h.sh,(g,w,hh)=>drawFacade(g,w,hh,h,P),B,bc)}
    for(let k=0;k<3;k++)A.sticker('arbre'+k,256,320,(g,w,h)=>drawTree(g,w,h,P,k,31+k),B,bc);
    A.sticker('barriere',256,112,(g,w,h)=>drawFence(g,w,h,P),4,bc);A.sticker('lampe',64,256,(g,w,h)=>drawLamp(g,w,h,P),4,bc);
    A.sticker('banc',192,112,(g,w,h)=>drawBench(g,w,h,P),4,bc);A.sticker('fontaine',216,256,(g,w,h)=>drawFountain(g,w,h,P),B,bc);
    A.sticker('buisson',160,96,(g,w,h)=>drawBush(g,w,h,P),4,bc);A.sticker('chat',112,112,drawCat,4,bc);
    for(const c of CAST)A.sticker('p_'+c.id,160,256,(g,w,h)=>drawPerson(g,w,h,c,P),B,bc);
  }
  eng.setAtlas(A);

  /* le décor fixe : un seul objet */
  const pen=new Cozy.Pen(3);pen.flat=S.flat;pen.round=S.round;pen.jit=0;
  pen.part=9;pen.color('#ffffff');
  if(card){pen.plane(G.x0,G.x1,G.z0,G.z1,99,R.sol,0);pen.color(P.table).plane(-140,140,-140,140,999,null,-.07)}
  else{pen.plane(G.x0,G.x1,G.z0,G.z1,2,R.sol,0);pen.color(P.grass);pen.plane(-76,G.x0,-76,56,6).plane(G.x1,76,-76,56,6).plane(G.x0,G.x1,-76,G.z0,6).plane(G.x0,G.x1,G.z1,56,6)}
  pen.part=0;pen.jit=S.jit;
  if(card){
    for(const h of HOUSES){
      pen.at(h.x,0,h.z,h.ry);const top=.3+h.H;
      pen.color(P.walls[h.wall]).quad([-h.W/2,0,-.04],[-h.W/2,0,-D_],[-h.W/2,top,-D_],[-h.W/2,top,-.04]).quad([h.W/2,0,-D_],[h.W/2,0,-.04],[h.W/2,top,-.04],[h.W/2,top,-D_]).quad([h.W/2,0,-D_],[-h.W/2,0,-D_],[-h.W/2,top,-D_],[h.W/2,top,-D_]);
      pen.tri([h.W/2,top,-D_],[-h.W/2,top,-D_],[0,top+h.RH,-D_]);
      pen.color(P.roofs[h.roof]).roof(0,top,-D_/2,h.W,h.RH,D_,.4,R.tuiles);
      pen.color('#ffffff').card(0,-8/FPX,0,h.sw/FPX,h.sh/FPX,R['fa_'+h.id],0);
    }
    pen.at(0,0,0,0);
    for(const t of TREES){pen.part=5;const a=t.x*.9,w=3.5*t.s,hh=4.375*t.s;pen.card(t.x,-.03,t.z,w,hh,R['arbre'+t.k],a).card(t.x,-.03,t.z,w,hh,R['arbre'+t.k],a+Math.PI/2)}
    pen.part=0;
    pen.color(P.stone).cyl(0,0,0,1.78,1.78,.4,18);pen.color('#ffffff').card(0,.02,0,2.6,3.1,R.fontaine,.35).card(0,.02,0,2.6,3.1,R.fontaine,.35+Math.PI/2);
    for(const l of LAMPS)pen.card(l.x,-.03,l.z,.62,2.48,R.lampe,.2).card(l.x,-.03,l.z,.62,2.48,R.lampe,.2+Math.PI/2);
    for(const b of BENCHES)pen.card(b.x,-.03,b.z,1.75,1.02,R.banc,b.ry);
    for(const b of BUSHES)pen.card(b[0],-.03,b[1],1.5,.9,R.buisson,b[0]*.1);
    for(const f of FENCES)pen.card(f.x,-.03,f.z,2.12,.93,R.barriere,0);
    pen.color(P.cream).cyl(CAT.x,0,CAT.z,.3,.3,.04,10,true);pen.color('#ffffff').card(CAT.x,.03,CAT.z,.72,.72,R.chat,-.3);
  }else{
    for(const h of HOUSES)house3D(pen,h,S,R);
    for(const t of TREES)tree3D(pen,t,S);
    props3D(pen,S);
  }
  eng.batch(pen);

  /* les habitants : un objet chacun */
  const keep=actors.map(a=>({x:a.g.position.x,z:a.g.position.z,ang:a.ang}));
  actors=CAST.map((c,i)=>{
    const p=new Cozy.Pen(20+i);p.flat=S.flat;p.round=S.round;p.jit=S.jit;
    if(card){p.color(P.cream).cyl(0,0,0,.4,.4,.05,12,true);p.color('#ffffff').card(0,.03,0,.95,1.52,R['p_'+c.id],0)}else person3D(p,c,S);
    const g=eng.actor(p);g.scale.setScalar(1.25);
    const a={c:c,g:g,ang:0,phase:i*1.7,moving:0,flip:1};
    if(keep[i]){g.position.set(keep[i].x,0,keep[i].z);a.ang=keep[i].ang}
    else if(i===0)g.position.set(0,0,6.2);
    else if(c.walk){a.ang=2.2;g.position.set(Math.cos(a.ang)*4.7,0,Math.sin(a.ang)*4.7)}
    else g.position.set(c.x,0,c.z);
    return a;
  });
  player=actors[0];
  colliders=HOUSES.map(h=>({x:h.x*(1+D_/2/RH_),z:h.z*(1+D_/2/RH_),r:3.1})).concat([{x:0,z:0,r:2.25}],TREES.map(t=>({x:t.x,z:t.z,r:.55})),LAMPS.map(l=>({x:l.x,z:l.z,r:.3})),BENCHES.map(b=>({x:b.x,z:b.z,r:.8})));
  eng.follow(player.g.position,0,true);
}

/* ---------------- jouer : marcher, saluer ---------------- */
const keys={};let joy={x:0,z:0,on:false},goal=null;
function input(){
  let x=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.q||keys.a?1:0),z=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.z||keys.w?1:0);
  if(joy.on){x=joy.x;z=joy.z}
  if(x||z){goal=null;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}return{x:x,z:z}}
  if(goal){const dx=goal.x-player.g.position.x,dz=goal.z-player.g.position.z,l=Math.hypot(dx,dz);if(l<.15){goal=null;return{x:0,z:0}}return{x:dx/l,z:dz/l}}
  return{x:0,z:0};
}
function setFacing(a,vx,vz,dt){
  if(S.kind==='card'){if(Math.abs(vx)>.05)a.flip=vx<0?-1:1;a.g.rotation.y=0;a.g.scale.x=1.25*a.flip}
  else{a.g.scale.x=1.25;const t=Math.atan2(vx,vz);let d=t-a.ang;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;a.ang+=d*Math.min(1,dt*10);a.g.rotation.y=a.ang}
}
function animate(a,dt,t,moving){
  a.moving+=((moving?1:0)-a.moving)*Math.min(1,dt*9);
  if(moving)a.g.walk=a.g.walk+dt*11;
  a.g.move=a.moving;
  const hop=Math.abs(Math.sin(a.g.walk))*a.moving,card=S.kind==='card';
  a.g.position.y=hop*(card?.16:.05);
  a.g.rotation.z=card?Math.sin(a.g.walk)*.12*a.moving:Math.sin(a.g.walk)*.045*a.moving;
  a.g.scale.y=1.25*(1+Math.sin(t*2.2+a.phase)*.014*(1-a.moving));
}
const bubbles={};
function update(dt,t){
  const v=input(),pp=player.g.position,mv=Math.hypot(v.x,v.z)>.05;
  if(mv){
    eng.wake();pp.x+=v.x*4.2*dt;pp.z+=v.z*4.2*dt;setFacing(player,v.x,v.z,dt);
    for(const c of colliders){const dx=pp.x-c.x,dz=pp.z-c.z,d=Math.hypot(dx,dz),m=c.r+.4;if(d<m&&d>1e-4){pp.x=c.x+dx/d*m;pp.z=c.z+dz/d*m}}
    for(const a of actors){if(a===player)continue;const dx=pp.x-a.g.position.x,dz=pp.z-a.g.position.z,d=Math.hypot(dx,dz);if(d<.95&&d>1e-4){pp.x=a.g.position.x+dx/d*.95;pp.z=a.g.position.z+dz/d*.95}}
    const r=Math.hypot(pp.x,pp.z);if(r>11.4){pp.x*=11.4/r;pp.z*=11.4/r}if(pp.z>9.4)pp.z=9.4;
  }
  animate(player,dt,t,mv);
  for(const a of actors){
    if(a===player)continue;const ap=a.g.position,dx=pp.x-ap.x,dz=pp.z-ap.z,near=Math.hypot(dx,dz)<2.7;let walking=false;
    if(a.c.walk&&!near){a.orb=(a.orb===undefined?2.2:a.orb)+dt*.27;ap.x=Math.cos(a.orb)*4.7;ap.z=Math.sin(a.orb)*4.7;setFacing(a,-Math.sin(a.orb),Math.cos(a.orb),dt);walking=true;eng.wake()}
    else if(near)setFacing(a,dx,dz,dt);
    else if(S.kind!=='card'){setFacing(a,-ap.x,-ap.z,dt)}
    animate(a,dt,t,walking);
    const b=bubbles[a.c.id];if(b){if(near){const s=eng.project(ap.x,2.35,ap.z);b.style.transform='translate(-50%,-100%) translate('+s.x.toFixed(1)+'px,'+s.y.toFixed(1)+'px)';b.classList.add('on')}else b.classList.remove('on')}
  }
  eng.follow(pp,dt);
}

/* ---------------- interface ---------------- */
let cur='rond';
function show(id){
  cur=id;build(id);
  document.querySelectorAll('#tabs button').forEach(b=>{const on=b.dataset.s===id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $('sname').textContent=S.name;$('sdesc').textContent=S.desc;$('spour').textContent=S.pour;
  document.body.dataset.style=id;
  try{history.replaceState(null,'','#'+id)}catch(e){}
}
function init(){
  eng=Cozy.create($('c'));
  const tabs=$('tabs');
  ORDER.forEach(id=>{const b=document.createElement('button');b.type='button';b.dataset.s=id;b.innerHTML=STYLES[id].name+'<small>'+STYLES[id].tag+'</small>';b.onclick=()=>show(id);tabs.appendChild(b)});
  CAST.forEach(c=>{if(!c.say)return;const b=document.createElement('div');b.className='bulle';b.innerHTML='<b>'+c.name+'</b>'+c.say;$('bulles').appendChild(b);bubbles[c.id]=b});
  const h=location.hash.replace('#','');show(STYLES[h]?h:'rond');
  addEventListener('keydown',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=true;if(e.key.startsWith('Arrow'))e.preventDefault()});
  addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=false});
  /* toucher le sol pour y aller */
  $('c').addEventListener('pointerdown',e=>{const p=eng.pick(e.clientX,e.clientY);if(p){goal=p;eng.wake()}});
  /* manette tactile */
  const J=$('joy'),K=$('knob');let jid=null;
  const mv=e=>{const r=J.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),m=r.width/2-18,l=Math.hypot(dx,dy)||1,k=Math.min(1,l/m);joy.x=dx/l*k;joy.z=dy/l*k;joy.on=k>.12;K.style.transform='translate('+(dx/l*k*m)+'px,'+(dy/l*k*m)+'px)'};
  J.addEventListener('pointerdown',e=>{jid=e.pointerId;J.setPointerCapture(jid);mv(e);e.preventDefault()});
  J.addEventListener('pointermove',e=>{if(e.pointerId===jid)mv(e)});
  const up=e=>{if(e.pointerId===jid){jid=null;joy.on=false;joy.x=joy.z=0;K.style.transform=''}};
  J.addEventListener('pointerup',up);J.addEventListener('pointercancel',up);
  const nf=new Intl.NumberFormat('fr-FR');
  setInterval(()=>{const s=eng.stats;$('fps').textContent=s.fps;$('calls').textContent=s.calls;$('tris').textContent=nf.format(s.tris)},500);
  eng.start(update);
  window.DEMO={eng:eng,show:show,actors:()=>actors};
}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',init);else init();
})();
