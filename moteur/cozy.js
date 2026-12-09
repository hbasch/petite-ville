/* Cozy : petit moteur de rendu pour Chatterville.
   Se pose sur three.js r128 (le même que le jeu), en script classique : window.Cozy.

   Le principe, pour rester très léger :
   1. UNE seule matière pour tout (couleurs dans les sommets + une planche d'images, « l'atlas »).
   2. Tout le décor fixe est fusionné en UN objet : 1 appel de dessin (plus 1 pour son ombre).
   3. Pas de carte d'ombres : l'ombre est le même objet, aplati au sol dans le shader.
   4. Pas de chaîne d'effets (bloom, flou...) : lumière en deux tons, grain et trame faits dans la matière.
   5. Le monde qui s'enroule (façon jeu de village) est une ligne dans le shader, pas de la géométrie.
   6. Personnages sans squelette : pieds et bras bougent dans le shader (attribut aPart).
   7. Résolution qui s'adapte, 30 images/s au repos, carte graphique économe demandée.

   Usage :
     const eng = Cozy.create(canvas);
     eng.setStyle(style);                       // voir ville.js pour des exemples de styles
     const pen = new Cozy.Pen();  pen.color('#f00').box(0,1,0, 2,2,2);
     eng.batch(pen);                            // décor fixe
     const a = eng.actor(pen2);                 // objet qui bouge (a.position, a.walk, a.move)
     eng.start((dt,t)=>{ ... eng.follow(a.position,dt); });
*/
(function(){
'use strict';
const T=window.THREE;

/* ---------------- la matière unique ---------------- */
const VERT=`
attribute vec3 aCol;
attribute float aPart;
uniform vec3 uFocus;
uniform vec2 uBendDir;
uniform float uCurve;
uniform vec3 uSun;
uniform float uShadowPass;
uniform float uTime;
uniform float uWalk;
uniform float uMove;
uniform vec2 uFog;
varying vec3 vCol;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
varying float vFog;
varying float vPart;
void main(){
  vCol=aCol;vUv=uv;vPart=aPart;
  /* aPart 9 = sol et grandes surfaces : pas d'ombre portée */
  if(uShadowPass>.5&&aPart>8.5){vN=vec3(0.,1.,0.);vW=vec3(0.);vFog=0.;gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 p=position;
  /* aPart 1,2 = pieds ; 3,4 = bras : la marche, sans squelette */
  if(aPart>.5&&aPart<4.5){
    float ph=(aPart<1.5||aPart>3.5)?0.:3.14159;
    float arm=step(2.5,aPart);
    p.z+=sin(uWalk+ph)*mix(.15,.11,arm)*uMove;
    p.y+=(1.-arm)*max(0.,cos(uWalk+ph))*.08*uMove;
  }
  vec4 w=modelMatrix*vec4(p,1.);
  /* aPart 5 = feuillage : un peu de vent */
  if(aPart>4.5&&aPart<5.5){w.x+=sin(uTime*1.3+w.x*.7+w.z*.5)*.04*clamp(w.y-1.,0.,2.5);}
  vN=normalize(mat3(modelMatrix)*normal);
  /* passe d'ombre : on aplatit l'objet au sol, dans la direction du soleil */
  if(uShadowPass>.5){w.xz-=uSun.xz*(max(w.y,0.)/uSun.y);w.y=.02;}
  /* le monde qui s'enroule : plus c'est loin (devant ou derrière), plus ça descend */
  float dz=dot(w.xz-uFocus.xz,uBendDir);w.y-=uCurve*dz*dz;
  vW=w.xyz;
  vec4 mv=viewMatrix*w;
  gl_Position=projectionMatrix*mv;
  vFog=smoothstep(uFog.x,uFog.y,-mv.z);
}`;

const FRAG=`
uniform sampler2D uAtlas;
uniform float uShadowPass;
uniform float uMode;
uniform float uGrain;
uniform float uHemi;
uniform float uPx;
uniform float uShadowA;
uniform float uSpotMin;
uniform vec3 uSun;
uniform vec3 uShade;
uniform vec3 uFogCol;
uniform vec3 uShadowCol;
uniform vec2 uBand;
uniform vec4 uSpot;
uniform vec3 uCut;
uniform vec3 uTint;
varying float vPart;
varying vec3 vCol;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vW;
varying float vFog;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec4 t=vec4(1.);
  if(vUv.x>-.5){t=texture2D(uAtlas,vUv);if(t.a<.5)discard;}
  /* aPart 5 (feuillage) et 6 (lampes) : effacés quand ils sont entre la caméra et le joueur (uCut = x, z du joueur, marge) */
  if(uCut.z>0.&&vPart>4.5&&vPart<6.5){float dp=length(uCut.xy-cameraPosition.xz);if(length(vW.xz-cameraPosition.xz)<dp-uCut.z&&abs(dot(normalize(vec2(-(uCut.y-cameraPosition.z),uCut.x-cameraPosition.x)),vW.xz-cameraPosition.xz))<4.)discard;}
  if(uShadowPass>.5){gl_FragColor=vec4(uShadowCol,uShadowA);return;}
  vec3 n=normalize(vN);
  if(dot(n,cameraPosition-vW)<-.25*length(cameraPosition-vW))n=-n; /* carte vue de dos */
  float l=dot(n,uSun);
  vec3 col=vCol*t.rgb;
  vec3 c;
  if(uMode>2.5){
    /* impression riso : l'ombre est une trame de points d'une seule encre */
    float sh=clamp(.6-l*.8,0.,1.);
    vec2 q=gl_FragCoord.xy/uPx;q=vec2(q.x+q.y,q.x-q.y)*.7071/4.5;
    float d=length(fract(q)-.5);
    float ink=sh<.04?0.:1.-smoothstep(sh*.74-.07,sh*.74+.07,d);
    c=mix(col,col*uShade,ink);
  }else{
    /* deux tons : un côté lumière, un côté ombre teintée */
    float lit=smoothstep(uBand.x,uBand.y,l);
    c=col*mix(uShade,vec3(1.),lit);
    c*=1.+uHemi*n.y;
  }
  c*=1.+(hash(floor(gl_FragCoord.xy/uPx))-.5)*uGrain;
  float spot=1.-smoothstep(uSpot.z,uSpot.w,length(vW.xz-uSpot.xy));
  c*=mix(uSpotMin,1.,spot);
  /* teinte d'ensemble (la nuit) ; les fenêtres allumées (jaune vif dans l'atlas) y échappent */
  float glow=step(.95,t.r)*step(.75,t.g)*step(t.b,.6)*step(-.5,vUv.x);
  c*=mix(uTint,vec3(1.15),glow);
  c=mix(c,uFogCol,vFog);
  gl_FragColor=vec4(c,1.);
}`;

/* ---------------- hasard reproductible ---------------- */
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------------- le crayon : on dessine des formes, il en sort UNE géométrie ---------------- */
const ICO={};
const _a=new T.Vector3(),_b=new T.Vector3(),_c=new T.Vector3(),_n=new T.Vector3(),_e=new T.Euler(),_q=new T.Quaternion(),_s=new T.Vector3();
class Pen{
  constructor(seed){
    this.P=[];this.N=[];this.C=[];this.U=[];this.K=[];this.count=0;
    this.col=new T.Color('#ffffff');this.m=new T.Matrix4();this.nm=new T.Matrix3();
    this.part=0;     /* 0 fixe, 1-2 pieds, 3-4 bras, 5 feuillage, 9 sans ombre */
    this.flat=false; /* facettes nettes (papier plié) */
    this.round=0;    /* 0..1 : normales gonflées, pour un air arrondi sans triangles en plus */
    this.jit=0;      /* variation de teinte par facette */
    this.wob=0;      /* bosses sur les boules */
    this.rnd=rng(seed||7);
  }
  at(x,y,z,ry,sx,sy,sz){_e.set(0,ry||0,0);_q.setFromEuler(_e);_s.set(sx||1,sy||sx||1,sz||sx||1);this.m.compose(_a.set(x||0,y||0,z||0),_q,_s);this.nm.getNormalMatrix(this.m);return this}
  color(c){this.col.set(c);return this}
  _f(){return this.jit?1+(this.rnd()-.5)*this.jit:1}
  _v(p,n,u,f){
    _a.set(p[0],p[1],p[2]).applyMatrix4(this.m);_n.set(n[0],n[1],n[2]).applyMatrix3(this.nm).normalize();
    this.P.push(_a.x,_a.y,_a.z);this.N.push(_n.x,_n.y,_n.z);
    this.C.push(this.col.r*f,this.col.g*f,this.col.b*f);
    if(u)this.U.push(u[0],u[1]);else this.U.push(-1,-1);
    this.K.push(this.part);this.count++;
  }
  _tri(a,b,c,na,nb,nc,ua,ub,uc,f){
    if(!na||this.flat){
      _b.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);_c.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);_b.cross(_c).normalize();
      const fn=[_b.x,_b.y,_b.z];
      /* une facette calculée doit regarder du même côté que la normale fournie */
      if(na&&(fn[0]*na[0]+fn[1]*na[1]+fn[2]*na[2])<0){fn[0]=-fn[0];fn[1]=-fn[1];fn[2]=-fn[2]}
      na=nb=nc=fn;
    }
    this._v(a,na,ua,f);this._v(b,nb,ub,f);this._v(c,nc,uc,f);
  }
  tri(a,b,c,n){this._tri(a,b,c,n,n,n,null,null,null,this._f());return this}
  /* quatre coins dans l'ordre ; r = case de l'atlas (a en bas à gauche, c en haut à droite) ; n = normale ou 4 normales */
  quad(a,b,c,d,r,n){
    const f=this._f();let ua=null,ub=null,uc=null,ud=null;
    if(r){ua=[r.u0,r.v0];ub=[r.u1,r.v0];uc=[r.u1,r.v1];ud=[r.u0,r.v1]}
    const N=n&&n.length===4?n:[n,n,n,n];
    this._tri(a,b,c,N[0],N[1],N[2],ua,ub,uc,f);this._tri(a,c,d,N[0],N[2],N[3],ua,uc,ud,f);return this;
  }
  box(cx,cy,cz,w,h,d){
    const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2,z0=cz-d/2,z1=cz+d/2,k=this.round;
    const F=[[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]],[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]],
             [[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]],[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]],
             [[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]],[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]]];
    for(const q of F){
      const fn=q[4];let n=fn;
      if(k>0&&!this.flat)n=[0,1,2,3].map(i=>{const v=q[i];_c.set((v[0]-cx)/(w/2),(v[1]-cy)/(h/2),(v[2]-cz)/(d/2)).normalize();_c.set(fn[0]+(_c.x-fn[0])*k,fn[1]+(_c.y-fn[1])*k,fn[2]+(_c.z-fn[2])*k).normalize();return[_c.x,_c.y,_c.z]});
      this.quad(q[0],q[1],q[2],q[3],null,n);
    }
    return this;
  }
  /* rectangle debout, tourné vers +z (portes, fenêtres, décalques) */
  rectZ(cx,cy,z,w,h,r){return this.quad([cx-w/2,cy-h/2,z],[cx+w/2,cy-h/2,z],[cx+w/2,cy+h/2,z],[cx-w/2,cy+h/2,z],r,[0,0,1])}
  /* pastille debout, tournée vers +z (yeux, joues, poignées) */
  vdisc(cx,cy,z,rx,ry,n){n=n||8;const f=this._f(),N=[0,0,1];for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;this._tri([cx,cy,z],[cx+Math.cos(a0)*rx,cy+Math.sin(a0)*ry,z],[cx+Math.cos(a1)*rx,cy+Math.sin(a1)*ry,z],N,N,N,null,null,null,f)}return this}
  /* toit à deux pentes, faîte le long de z (le pignon est en façade) ; o = débord ; r = case de l'atlas (tuiles) */
  roof(cx,y,cz,w,h,d,o,r){
    o=o||0;const drop=o*h/(w/2),x0=cx-w/2-o,x1=cx+w/2+o,z0=cz-d/2-o,z1=cz+d/2+o,yt=y+h,ye=y-drop;
    const L=Math.hypot(w/2,h),nl=[-h/L,w/2/L,0],nr=[h/L,w/2/L,0];
    this.quad([x0,ye,z0],[x0,ye,z1],[cx,yt,z1],[cx,yt,z0],r,nl);
    this.quad([x1,ye,z1],[x1,ye,z0],[cx,yt,z0],[cx,yt,z1],r,nr);
    return this;
  }
  gables(cx,y,cz,w,h,d){
    this.tri([cx-w/2,y,cz+d/2],[cx+w/2,y,cz+d/2],[cx,y+h,cz+d/2],[0,0,1]);
    this.tri([cx+w/2,y,cz-d/2],[cx-w/2,y,cz-d/2],[cx,y+h,cz-d/2],[0,0,-1]);return this;
  }
  pyr(cx,y,cz,w,h,d){
    const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,t=[cx,y+h,cz];
    this.tri([x0,y,z1],[x1,y,z1],t,[0,.5,.86]);this.tri([x1,y,z1],[x1,y,z0],t,[.86,.5,0]);
    this.tri([x1,y,z0],[x0,y,z0],t,[0,.5,-.86]);this.tri([x0,y,z0],[x0,y,z1],t,[-.86,.5,0]);return this;
  }
  cyl(cx,y0,cz,r0,r1,h,n,cap){
    n=n||8;const sl=(r0-r1)/h;
    for(let i=0;i<n;i++){
      const a0=i/n*6.2832,a1=(i+1)/n*6.2832,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
      const n0=[c0,sl,s0],n1=[c1,sl,s1];
      this.quad([cx+c1*r0,y0,cz+s1*r0],[cx+c0*r0,y0,cz+s0*r0],[cx+c0*r1,y0+h,cz+s0*r1],[cx+c1*r1,y0+h,cz+s1*r1],null,[n1,n0,n0,n1]);
      if(cap)this._tri([cx,y0+h,cz],[cx+c1*r1,y0+h,cz+s1*r1],[cx+c0*r1,y0+h,cz+s0*r1],[0,1,0],[0,1,0],[0,1,0],null,null,null,this._f());
    }
    return this;
  }
  /* boule (icosaèdre) : det 0 = 20 faces, 1 = 80, 2 = 320 */
  blob(cx,cy,cz,rx,ry,rz,det){
    det=det||0;const g=ICO[det]||(ICO[det]=(function(){const q=new T.IcosahedronGeometry(1,det);return(q.index?q.toNonIndexed():q).attributes.position.array})()),w=this.wob;
    const V=i=>{let x=g[i],y=g[i+1],z=g[i+2];const L=Math.hypot(x,y,z)||1;x/=L;y/=L;z/=L;const k=w?1+w*((Math.abs(Math.sin(x*12.9+y*78.2+z*37.7)*43758.5)%1)-.5):1;return{p:[cx+x*rx*k,cy+y*ry*k,cz+z*rz*k],n:[x/rx,y/ry,z/rz]}};
    for(let i=0;i<g.length;i+=9){const a=V(i),b=V(i+3),c=V(i+6);this._tri(a.p,b.p,c.p,a.n,b.n,c.n,null,null,null,this._f())}
    return this;
  }
  disc(cx,y,cz,r,n){n=n||12;const f=this._f(),N=[0,1,0];for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;this._tri([cx,y,cz],[cx+Math.cos(a1)*r,y,cz+Math.sin(a1)*r],[cx+Math.cos(a0)*r,y,cz+Math.sin(a0)*r],N,N,N,null,null,null,f)}return this}
  /* carte debout (papier découpé) : image r de l'atlas, tournée de ang autour de la verticale */
  card(cx,y0,cz,w,h,r,ang){
    const c=Math.cos(ang||0),s=Math.sin(ang||0),dx=c*w/2,dz=-s*w/2;
    return this.quad([cx-dx,y0,cz-dz],[cx+dx,y0,cz+dz],[cx+dx,y0+h,cz+dz],[cx-dx,y0+h,cz-dz],r,[s,0,c]);
  }
  /* sol à plat, découpé en carreaux (nécessaire pour que le monde s'enroule bien) ; r = image du sol */
  plane(x0,x1,z0,z1,step,r,y){
    y=y||0;const nx=Math.max(1,Math.round((x1-x0)/step)),nz=Math.max(1,Math.round((z1-z0)/step)),f=this._f(),N=[0,1,0];
    const uv=(x,z)=>r?[r.u0+(x-x0)/(x1-x0)*(r.u1-r.u0),r.v1-(z-z0)/(z1-z0)*(r.v1-r.v0)]:null;
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const xa=x0+(x1-x0)*i/nx,xb=x0+(x1-x0)*(i+1)/nx,za=z0+(z1-z0)*j/nz,zb=z0+(z1-z0)*(j+1)/nz;
      this._tri([xa,y,zb],[xb,y,zb],[xb,y,za],N,N,N,uv(xa,zb),uv(xb,zb),uv(xb,za),f);
      this._tri([xa,y,zb],[xb,y,za],[xa,y,za],N,N,N,uv(xa,zb),uv(xb,za),uv(xa,za),f);
    }
    return this;
  }
  build(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.P,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(this.N,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(this.U,2));
    g.setAttribute('aCol',new T.Float32BufferAttribute(this.C,3));
    g.setAttribute('aPart',new T.Float32BufferAttribute(this.K,1));
    return g;
  }
}

/* ---------------- l'atlas : toutes les images dessinées dans UN canvas, donc UNE texture ---------------- */
class Atlas{
  constructor(size){
    this.size=size||2048;this.canvas=document.createElement('canvas');this.canvas.width=this.canvas.height=this.size;
    this.g=this.canvas.getContext('2d');this.rects={};this.free=[{x:0,y:0,w:this.size,h:this.size}];
  }
  _place(name,w,h){
    const pad=6,W=w+pad,H=h+pad;let i=-1,best=1e9;this.free.forEach((f,k)=>{if(f.w>=W&&f.h>=H){const s=Math.min(f.h-H,f.w-W)*4096+f.h;if(s<best){best=s;i=k}}});
    if(i<0)throw new Error('Atlas plein : '+name);
    const f=this.free.splice(i,1)[0];
    this.free.unshift({x:f.x+W,y:f.y,w:f.w-W,h:H});this.free.push({x:f.x,y:f.y+H,w:f.w,h:f.h-H});
    const x=f.x+pad/2,y=f.y+pad/2,S=this.size,e=.75;
    this.rects[name]={u0:(x+e)/S,u1:(x+w-e)/S,v0:1-(y+h-e)/S,v1:1-(y+e)/S,w:w,h:h,x:x,y:y};
    return{x,y};
  }
  /* image pleine (sol, tuiles) */
  add(name,w,h,draw){const p=this._place(name,w,h),g=this.g;g.save();g.translate(p.x,p.y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(g,w,h);g.restore();return this.rects[name]}
  /* image découpée, avec un liseré de papier autour (border en pixels) */
  sticker(name,w,h,draw,border,borderCol){
    const p=this._place(name,w,h),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
    if(border){
      const s=document.createElement('canvas');s.width=w;s.height=h;const sg=s.getContext('2d');
      sg.drawImage(c,0,0);sg.globalCompositeOperation='source-in';sg.fillStyle=borderCol||'#fff6e2';sg.fillRect(0,0,w,h);
      for(let i=0;i<16;i++){const a=i/16*6.2832;this.g.drawImage(s,p.x+Math.cos(a)*border,p.y+Math.sin(a)*border)}
    }
    this.g.drawImage(c,p.x,p.y);return this.rects[name];
  }
  /* redessiner une image déjà placée (même taille), par exemple les fenêtres allumées la nuit ; penser à texture.needsUpdate */
  redraw(name,draw,border,borderCol){
    const r=this.rects[name];if(!r)return;const b=(border||0)+2;this.g.clearRect(r.x-b,r.y-b,r.w+2*b,r.h+2*b);
    const keep=this._place;this._place=()=>({x:r.x,y:r.y});
    try{if(border!=null)this.sticker(name,r.w,r.h,draw,border,borderCol);else this.add(name,r.w,r.h,draw)}finally{this._place=keep}
  }
  texture(){const t=new T.CanvasTexture(this.canvas);t.anisotropy=4;t.needsUpdate=true;return t}
}

/* ---------------- le moteur ---------------- */
function create(canvas,opt){
  opt=opt||{};
  /* (09/12) opt.renderer/scene/camera : le moteur se greffe sur un rendu existant (le jeu, ?rendu=popup) ; il ne crée alors ni boucle ni réglage de taille */
  const AT=!!opt.renderer;
  const R=opt.renderer||new T.WebGLRenderer({canvas:canvas,antialias:(window.devicePixelRatio||1)<2,stencil:true,powerPreference:'low-power'});
  const dprMax=Math.min(window.devicePixelRatio||1,opt.dprMax||2);let dpr=dprMax;
  const scene=opt.scene||new T.Scene(),cam=opt.camera||new T.PerspectiveCamera(35,1,1,180);
  const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1,T.RGBAFormat);white.needsUpdate=true;
  /* réglages partagés par toutes les matières (un seul changement, tout suit) */
  const U={uAtlas:{value:white},uFocus:{value:new T.Vector3()},uBendDir:{value:new T.Vector2(0,1)},uCurve:{value:0},uSun:{value:new T.Vector3(-.45,.75,.5).normalize()},uTime:{value:0},
    uFog:{value:new T.Vector2(40,80)},uMode:{value:0},uGrain:{value:0},uHemi:{value:0},uPx:{value:1},uShadowA:{value:.3},uSpotMin:{value:1},
    uShade:{value:new T.Color()},uFogCol:{value:new T.Color()},uShadowCol:{value:new T.Color()},uBand:{value:new T.Vector2(0,.2)},uSpot:{value:new T.Vector4(0,0,1e4,2e4)},uCut:{value:new T.Vector3(0,0,0)},uTint:{value:new T.Color(1,1,1)}};
  function material(shadow){
    const m=new T.ShaderMaterial({uniforms:Object.assign({},U,{uShadowPass:{value:shadow?1:0},uWalk:{value:0},uMove:{value:0}}),vertexShader:VERT,fragmentShader:FRAG,side:T.DoubleSide});
    if(shadow){
      /* le pochoir évite que deux ombres qui se croisent noircissent deux fois */
      m.transparent=true;m.depthWrite=false;m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=T.NotEqualStencilFunc;m.stencilZPass=T.ReplaceStencilOp;
      m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;
    }
    return m;
  }
  const M0=material(false),MS=material(true);
  const eng={renderer:R,scene:scene,camera:cam,uniforms:U,style:null,stats:{fps:0,calls:0,tris:0,dpr:dpr},things:[],atlasTex:null};

  eng.setStyle=function(S){
    eng.style=S;U.uMode.value=S.mode;U.uCurve.value=S.curve;U.uBand.value.set(S.band[0],S.band[1]);U.uShade.value.setRGB(S.shade[0],S.shade[1],S.shade[2]);
    U.uHemi.value=S.hemi||0;U.uGrain.value=S.grain||0;U.uFog.value.set(S.fog[0],S.fog[1]);U.uFogCol.value.set(S.fogCol||S.clear);
    U.uSun.value.set(S.sun[0],S.sun[1],S.sun[2]).normalize();U.uShadowCol.value.set(S.shadowCol);U.uShadowA.value=S.shadowA;
    if(S.spot){U.uSpot.value.set(S.spot[0],S.spot[1],S.spot[2],S.spot[3]);U.uSpotMin.value=S.spotMin||0}else{U.uSpot.value.set(0,0,1e4,2e4);U.uSpotMin.value=1}
    if(!AT){R.setClearColor(S.clear,1);eng.resize()}
    if(S.tint)U.uTint.value.setRGB(S.tint[0],S.tint[1],S.tint[2]);else U.uTint.value.setRGB(1,1,1);
  };
  eng.setAtlas=function(atlas){if(eng.atlasTex)eng.atlasTex.dispose();eng.atlasTex=atlas?atlas.texture():null;U.uAtlas.value=eng.atlasTex||white};
  /* décor fixe : un objet, plus son ombre */
  eng.batch=function(pen,o){
    const g=pen.build(),mesh=new T.Mesh(g,M0);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;scene.add(mesh);
    const th={geo:g,mesh:mesh,shadow:null,tris:pen.count/3};
    if(!o||o.shadow!==false){th.shadow=new T.Mesh(g,MS);th.shadow.frustumCulled=false;th.shadow.matrixAutoUpdate=false;th.shadow.renderOrder=5;scene.add(th.shadow)}
    eng.things.push(th);return th;
  };
  /* objet qui bouge : même matière, avec sa marche à lui */
  eng.actor=function(pen){
    const g=pen.build(),grp=new T.Group(),m=material(false),ms=material(true);
    const a=new T.Mesh(g,m),b=new T.Mesh(g,ms);a.frustumCulled=b.frustumCulled=false;b.renderOrder=5;grp.add(a);grp.add(b);scene.add(grp);
    grp.userData.cozy={geo:g,m:m,ms:ms};
    Object.defineProperty(grp,'walk',{get:()=>m.uniforms.uWalk.value,set:v=>{m.uniforms.uWalk.value=ms.uniforms.uWalk.value=v}});
    Object.defineProperty(grp,'move',{get:()=>m.uniforms.uMove.value,set:v=>{m.uniforms.uMove.value=ms.uniforms.uMove.value=v}});
    eng.things.push({geo:g,group:grp,mats:[m,ms],tris:pen.count/3});return grp;
  };
  eng.clear=function(){
    for(const t of eng.things){if(t.mesh)scene.remove(t.mesh);if(t.shadow)scene.remove(t.shadow);if(t.group)scene.remove(t.group);if(t.mats)t.mats.forEach(m=>m.dispose());t.geo.dispose()}
    eng.things.length=0;
  };

  /* caméra à angle fixe qui suit en douceur (réglages dans style.cam) */
  const foc=new T.Vector3();let W=1,H=1;
  eng.resize=function(){
    W=canvas.clientWidth||window.innerWidth;H=canvas.clientHeight||window.innerHeight;
    R.setPixelRatio(dpr);R.setSize(W,H,false);U.uPx.value=dpr;eng.stats.dpr=dpr;
    const C=eng.style&&eng.style.cam,a=W/H;cam.aspect=a;const mA=C&&C.minA||.82,f0=(C?C.fov:35)*Math.PI/360;cam.fov=a<mA?Math.atan(Math.tan(f0)*mA/a)*360/Math.PI:f0*360/Math.PI;cam.updateProjectionMatrix();
  };
  eng.follow=function(target,dt,snap){
    const C=eng.style.cam,k=snap?1:1-Math.exp(-dt*5),tx=target.x*C.fx,tz=target.z*C.fz+(C.oz||0);
    foc.x+=(tx-foc.x)*k;foc.z+=(tz-foc.z)*k;
    cam.position.set(foc.x,Math.sin(C.pitch)*C.d,foc.z+Math.cos(C.pitch)*C.d);cam.lookAt(foc.x,C.lift||0,foc.z);
    U.uFocus.value.set(foc.x,0,foc.z);
  };
  /* point du monde vers l'écran (pour les bulles), en tenant compte de l'enroulement */
  const pv=new T.Vector3();
  eng.project=function(x,y,z){const F=U.uFocus.value,BD=U.uBendDir.value,dz=(x-F.x)*BD.x+(z-F.z)*BD.y;pv.set(x,y-U.uCurve.value*dz*dz,z).project(cam);return{x:(pv.x*.5+.5)*W,y:(-pv.y*.5+.5)*H,ok:pv.z<1&&pv.z>-1}};
  /* point de l'écran vers le sol (toucher pour marcher) */
  const ray=new T.Raycaster(),nd=new T.Vector2();
  eng.pick=function(cx,cy){
    const r=canvas.getBoundingClientRect();nd.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);ray.setFromCamera(nd,cam);
    const o=ray.ray.origin,d=ray.ray.direction;let y=0,x=0,z=0;
    const F=U.uFocus.value,BD=U.uBendDir.value;for(let i=0;i<4;i++){if(d.y>=-1e-4)return null;const t=(y-o.y)/d.y;x=o.x+d.x*t;z=o.z+d.z*t;const dz=(x-F.x)*BD.x+(z-F.z)*BD.y;y=-U.uCurve.value*dz*dz}
    return{x:x,z:z};
  };

  /* la boucle : cadence calée sur l'écran, 30 images/s au repos, résolution qui baisse si ça rame */
  let last=0,hz=60,gaps=[],fr=0,acc=0,accN=0,idleT=0,fpsT=0,fpsN=0,running=false;
  eng.wake=function(){idleT=0};
  eng.start=function(update){
    running=true;
    function loop(now){
      if(!running)return;requestAnimationFrame(loop);
      if(gaps.length<40&&last){gaps.push(now-(loop.prev||now))}loop.prev=now;
      if(gaps.length===40){const s=gaps.slice().sort((a,b)=>a-b);hz=1000/Math.max(4,s[20]);gaps.push(0)}
      fr++;const idle=idleT>1.5,every=Math.max(1,Math.round(hz/60))*(idle?2:1);
      if(fr%every)return;
      const dt=Math.min(.1,last?(now-last)/1000:.016);last=now;idleT+=dt;
      U.uTime.value=now/1000;
      update(dt,now/1000);
      R.render(scene,cam);
      eng.stats.calls=R.info.render.calls;eng.stats.tris=R.info.render.triangles;
      fpsN++;if(now-fpsT>500){eng.stats.fps=Math.round(fpsN*1000/(now-fpsT));fpsT=now;fpsN=0}
      if(!idle){acc+=dt;accN++;if(accN>=90){const avg=acc/accN;acc=0;accN=0;if(avg>1/45&&dpr>1){dpr=Math.max(1,dpr-.25);eng.resize()}}}
    }
    requestAnimationFrame(loop);
  };
  eng.stop=function(){running=false};
  if(!AT)window.addEventListener('resize',eng.resize);
  return eng;
}

window.Cozy={create:create,Pen:Pen,Atlas:Atlas,rng:rng};
})();
