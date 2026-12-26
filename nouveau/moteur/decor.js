/* Le décor : la ville en vraie 3D, sa lumière calculée d'avance dans Blender et rangée dans les sommets.
   Le soleil direct est ajouté ici, avec une carte d'ombre dessinée une seule fois au chargement. Repère de l'atelier : x droite, y fond, z haut. */
import * as T from './lib/three.module.min.js'; import { commun, COURBE, OMBRE, NUAGE, CARTE } from './habitants.js';
/* passer par un blob garde l'image lisible même dans un cadre isolé */
export const lireImage = async url => { const r = await fetch(url); if (!r.ok) throw new Error('image ' + url); const u = URL.createObjectURL(await r.blob()), im = new Image(); im.src = u; await im.decode(); URL.revokeObjectURL(u); return im; };
/* en ligne, atelier/publier.sh range le fichier binaire en base64 dans un json */
const binaire = async url => { if (document.documentElement.dataset.modeles === 'paquet') { const s = atob(await (await fetch(url + '.json')).json()), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o.buffer; } const r = await fetch(url); if (!r.ok) throw new Error(url); return r.arrayBuffer(); };
/*                  rugosité, échelle du grain, force du grain, métal */
const MAT = { mat: [.75, 6, .10, 0], crepi: [.9, 3, .13, 0], pierre: [.85, 9, .2, 0], pave: [.55, 7, .2, 0], bois: [.5, 5, .1, 0], peinture: [.32, 4, .05, 0], metal: [.35, 5, .1, .8], ardoise: [.5, 8, .2, 0], zinc: [.42, 2, .12, .55], tissu: [.9, 14, .06, 0], feuille: [.6, 1, .05, 0], terre: [.95, 5, .3, 0], roche: [.9, .35, .35, 0], vitre: [.06, 1, 0, 0], vitre_allumee: [.1, 1, 0, 0], lueur: [.1, 1, 0, 0], interieur: [.1, 1, 0, 0], objet: [.45, 4, .03, 0], /* une pierre du sol : une seule face jusqu'au milieu du joint ; le joint et le biseau sont dessinés dans PEINT (atelier/dalles.py) */ dalle: [.55, 7, .2, 0] };
function grain() { const n = 256, d = new Uint8Array(n * n * 4); let s = 7; const h = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let c = 0; c < 2; c++) { const f = new Float32Array(n * n); for (const [p, a] of [[8, .5], [16, .3], [32, .22], [64, .16], [128, .1]]) { const g = Array.from({ length: p * p }, h); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * p, v = y / n * p, i = u | 0, j = v | 0, q = t => t * t * (3 - 2 * t), a1 = q(u - i), b1 = q(v - j), G = (I, J) => g[(J % p) * p + I % p]; f[y * n + x] += a * ((G(i, j) * (1 - a1) + G(i + 1, j) * a1) * (1 - b1) + (G(i, j + 1) * (1 - a1) + G(i + 1, j + 1) * a1) * b1); } } for (let i = 0; i < n * n; i++) d[i * 4 + c] = Math.max(0, Math.min(255, (f[i] / 1.28 - .5) * 420 + 128)); } const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
const SOMMET = `${NUAGE} varying float vO; attribute vec4 c, j, s; uniform vec4 mp[19]; uniform float fv[19]; uniform float kj, ks, E, soir, style; uniform mat4 versSoleil; varying vec3 vP, vN, vA, vG; varying vec4 vS; flat varying vec4 vM; flat varying float vE, vI, vH; ${COURBE}
#ifndef MEUBLE
attribute vec4 pw, nw; varying vec2 vU; flat varying vec4 vD; flat varying float vB;
#endif
#ifdef MEUBLE
uniform vec3 centre, teinte, ambJ, ambS; uniform float vif;
#endif
void main(){ vec4 w = vec4(position * E, 1.); vec3 n0 = normal;
#ifdef MEUBLE
w = modelMatrix * vec4(w.xyz - centre, 1.); n0 = normalize(mat3(modelMatrix) * normal);
#endif
 int i = int(c.a*255. + .5);
#ifndef MEUBLE
 vU = vec2(0.); vD = vec4(0.); vB = 0.;
 if (i == 18) { /* vU : place dans la dalle, en mètres ; vD : longueurs, orientation ; vB : biseau. Les dalles d'un même sol sont ramenées à la même hauteur, sinon on voit le fond entre deux */
  float q = floor(abs(pw.w)*32767. + .5), lv = floor(q/128.), a = nw.w*1.5708; vD = vec4(vec2(q - lv*128., lv)*.02, cos(a), sin(a)); vB = pw.w < 0. ? .0235 : .04; vU = vec2(j.w, s.w)*vD.xy;
  float h = abs(w.y - .1) < .02 ? .1 : abs(w.y - .01) > .03 ? w.y : pw.w < 0. ? .022 : .004; w.y = h + fract(c.r*91.7 + c.g*57.3 + c.b*33.1)*.0003; }
#endif
 vM = mp[i]; vE = fv[i]; vI = float(i); vH = fract(sin(dot(c.rgb, vec3(127.1, 311.7, 74.7)))*4375.85); vP = w.xyz; vN = n0; vA = pow(c.rgb, vec3(2.2)); vG = mix(j.rgb*j.rgb*kj, s.rgb*s.rgb*s.rgb*ks, soir); vS = versSoleil * vec4(w.xyz + n0*.03, 1.);
#ifdef MEUBLE
/* un gris pur de tissu ou de peinture prend la couleur choisie par le joueur ; la lumière est celle de l'endroit où le meuble est posé */
if ((i == 5 || i == 9) && c.r < .96 && abs(c.r - c.g) < .006 && abs(c.g - c.b) < .006) vA = teinte * min(1.25, vA.r/.62); vG = j.rgb*j.rgb*kj/.95*mix(ambJ, ambS, soir) + vif*.35;
#endif
 vO = soir > .5 ? 1. : nuage(vP, style);
 if (dehors > .5) {
  /* le vent : la couronne des arbres se balance, chaque feuille frémit, les fanions ondulent */
  if (i == 10) { float a = smoothstep(1.2, 4., w.y)*.05 + step(w.y, .6)*max(0., w.y - .02)*.12, b = temps*1.15 + w.x*.45 + w.z*.3; w.xyz += vec3(sin(b) + .35*sin(b*2.7 + w.y), .25*sin(b*1.9 + w.x*2.), .5*cos(b*.8))*a + vec3(sin(temps*5. + w.y*9. + w.x*7.), cos(temps*4.3 + w.x*8.), 0.)*.007; }
  else if (i == 9) w.xy += vec2(sin(temps*2.1 + w.x*2.3), cos(temps*2.6 + w.x*3.1))*.016;
 }
 w.y -= courber(w.z); gl_Position = projectionMatrix * viewMatrix * w; }`;
const PEINT = `uniform sampler2D bruit; uniform float dehors, temps; varying float vO; uniform vec3 soleil, solC, brume, cielH, oeil, coupe; uniform float expo, style, soir, noir, ref, voile, rayon, mousse, humide, gel; uniform vec3 paveM; uniform vec2 ecran; varying vec3 vP, vN, vA, vG; flat varying vec4 vM; flat varying float vE, vI, vH;
#ifndef MEUBLE
varying vec2 vU; flat varying vec4 vD; flat varying float vB;
#endif
#ifdef MAISON
uniform vec4 lam[4];
#endif
float lu(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
vec3 neutre(vec3 c){ float m = min(c.r, min(c.g, c.b)); c -= m < .08 ? m - 6.25*m*m : .04; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float q = 1. - .0576 / (p + .24 - .76); c *= q / p; return mix(c, vec3(q), 1. - 1. / (.15*(p - q) + 1.)); }
${OMBRE}
void main(){
#ifdef COUPE
  /* ce qui passe entre la caméra et ton personnage s'ajoure */
  vec3 a = coupe - oeil; float t = dot(vP - oeil, a)/dot(a, a); if (t < .93 && vP.y > .35) { float d = length(vP - oeil - a*t), k = smoothstep(.95, .6, d/rayon); if (k > 0.) { /* un feuillage s'éclaircit feuille par feuille ; le reste en pointillé, ou d'une coupe nette sur l'affiche, dont le trait cernerait chaque point */
    float s = vI > 9.5 && vI < 10.5 ? vH : style > .5 && style < 1.5 ? .5 : fract(52.9829*fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584)))); if (s < k) discard; } }
#endif
  vec3 n = normalize(vN), v = normalize(oeil - vP); bool feuille = vI > 9.5 && vI < 10.5, tissu = vI > 8.5 && vI < 9.5; if ((feuille || tissu) && dot(n, v) < 0.) n = -n;
  /* une dalle : distance au bord en mètres et taille d'un point d'écran sur le sol (« pas ») dans les deux sens. Le joint garde au moins un point et demi de large et pâlit d'autant ; quand la dalle elle-même devient trop petite, il se fond dans la moyenne */
  float joint = 0., menu = 0.; bool aff = style > .5 && style < 1.5;
#ifndef MEUBLE
  bool dalle = vI > 17.5;
  if (dalle) { vec2 gx = dFdx(vU), gy = dFdy(vU), pas = sqrt(gx*gx + gy*gy) + 1e-5, m = min(vU, vD.xy - vU), R = max(vec2(vB*(aff ? .9 : 1.5)), pas*1.7), w = max(1. - m/R, 0.) + 1e-4; float flou = style > 1.5 ? .95 : aff ? .65 : .8, e = vB*.36, l = length(w); vec2 g = w*w/(l*l); /* coins arrondis : le long d'un coin, on passe peu à peu d'un sens à l'autre */
    float en = dot(g, e/R), pn = dot(g, pas/R), r = max(en, pn*.75); vec2 f = smoothstep(.22, .5, pas/vD.xy), k = min(vec2(1.), 2.*e/vD.xy); menu = max(f.x, f.y); joint = mix((1. - smoothstep(r - pn*flou, r + pn*flou, 1. - l))*en/r, 1. - (1. - k.x)*(1. - k.y), menu)*(style > 1.5 ? .78 : aff ? 1. : .86);
    if (!aff) { vec2 bi = w/l*(1. - smoothstep(vB*.6, vB*1.3, (1. - l)/dot(g, 1./R)))*(1. - smoothstep(.25, .7, dot(g, pas)/vB))*sign(vU - vD.xy*.5)*mix(.6, .35, soir); n = normalize(n + vec3(vD.z*bi.x - vD.w*bi.y, 0., vD.w*bi.x + vD.z*bi.y)); } }
#else
  const bool dalle = false;
#endif
  vec3 b = abs(n); vec2 u = b.y > max(b.x, b.z) ? vP.xz : b.z > b.x ? vP.xy : vP.zy; vec2 g = texture2D(bruit, u*vM.y*.055).rg*2. - 1., g2 = texture2D(bruit, u*vM.y*.21).rg*2. - 1.;
  vec3 alb = vA*(1. + g.x*vM.z*1.1 + g2.x*vM.z*.7); bool sol_ = false; float flaque = 0.;
  if (dehors > .5 && !aff) {
    bool pv = dalle || (vI > 2.5 && vI < 3.5); sol_ = pv || (vI > 10.5 && vI < 11.5 && abs(vP.y) < .4);
    if (sol_) { /* le sol : pavés plus calmes au loin, grandes nappes claires et sombres, mousse dans les joints */
      vec2 nn = texture2D(bruit, vP.xz*.021 + .37).rg; float na = nn.r, mo = smoothstep(.42, .72, na*.5 + nn.g*.52)*mousse; if (soir > .5) flaque = smoothstep(.50, .66, nn.g)*humide;
      if (pv) { alb = mix(alb, paveM*(.55 + .45*lu(alb)/max(.02, lu(paveM))), .08 + .40*smoothstep(10., 28., length(oeil - vP))); alb *= mix(vec3(.93, .96, 1.03), vec3(1.20, 1.14, 1.05), smoothstep(.25, .75, na)); alb = mix(alb, mix(vec3(.12, .17, .055), paveM, menu), mo*(1. - smoothstep(.35, .95, n.y))*.4); if (dalle) alb = mix(mix(alb, paveM, menu*.6), mix(vec3(.12, .095, .07), vec3(.115, .165, .045), mo*.85) + vec3(.72, .79, .90)*gel*smoothstep(.40, .56, na*.5 + nn.g*.52), joint); }
      else alb = mix(mix(alb, vec3(.105, .155, .045), mo*.85), paveM*1.5, .55*smoothstep(10., 30., length(oeil - vP))); }
  }
  float nl = dot(n, soleil) + (g2.y + g.y)*vM.z*.22, sh = soir > .5 ? 0. : ombre()*vO; vec3 so = solC*(1. - soir)*sh, sol = so*max(nl, 0.)*(1. - joint*.62); if (feuille) sol += so*max(-nl, 0.)*vec3(.5, .55, .2) + so*.08;
  vec3 li = vG*(1. - joint*.3)*mix(vec3(.84, .91, 1.14), vec3(1.), style < .5 && dehors > .5 && soir < .5 ? sh : 1.) + sol;
#ifdef MAISON
  if (soir > .5) for (int i = 0; i < 4; i++) { vec3 a = lam[i].xyz - vP; float q = dot(a, a); li += vec3(1., .62, .30)*lam[i].w*max(0., .25 + .75*dot(n, a/sqrt(q + .001)))/(.35 + q); }
#endif
  if (sol_ && soir > .5) { float l = lu(vG); li = mix(vec3(l), li, .74); }
  if (noir > 0.) { float l = lu(li); li = mix(li, vec3(.34, .46, .86)*l/(1. + 2.5*l)*(vI > 13.5 && vI < 16.5 ? .3 : 1.), noir); } /* la ville éteinte : il ne reste que la lune */
  /* le fond des vitrines : l'ampoule est en haut, le bas s'assombrit */
  float loin = clamp((-vP.z - 9.)/34., 0., 1.)*voile; vec3 c, vL_ = vA; float em = vI > 14.5 && vI < 15.5 && vP.y > 8. ? vE*step(noir, .97) : vE*(1. - noir); if (dehors > .5 && vI > 13.5 && vI < 14.5) vL_ *= mix(.72, 1.1, soir*smoothstep(.8, 2.2, vP.y) + 1. - soir); if (dehors > .5 && vI > 15.5 && vI < 16.5) vL_ *= mix(vec3(.40, .33, .27), vec3(1.16, 1.12, 1.02), smoothstep(.55, 2.35, vP.y + g2.x*.10))*(1. + g.x*.16);
  if (aff) { /* affiche : aplats et ombre franche colorée */
    float q = lu(li)/ref; float e1 = soir > .5 ? smoothstep(.5, .7, q) : smoothstep(.30, .345, q), e2 = soir > .5 ? smoothstep(.05, .11, q) : smoothstep(.07, .10, q); if (soir > .5) e1 *= step(-13., vP.z); vec3 w = pow(vA*(1. + g.x*vM.z*.35), vec3(.4545)); float l = lu(w); w = pow(clamp(l + (w - l)*1.42, 0., 1.), vec3(.86));
    vec3 o = mix(vec3(.60,.56,.80), vec3(.44,.40,.74), soir), nu = mix(vec3(.38,.32,.62), vec3(.28,.26,.56), soir), p = mix(vec3(1.06,1.,.9), vec3(1.,.74,.62), soir); c = w*mix(nu, mix(o, p, e1), e2);
    if (em > 0.) { vec3 x = pow(neutre(vL_*em), vec3(.4545)); float y = lu(x); c = mix(c, clamp(y + (x - y)*1.3 + .12*soir, 0., 1.), smoothstep(.10, .14, lu(vA*em))); } if (vI > 12.5 && vI < 13.5) c = mix(c, vec3(.55,.68,.8)*mix(1., .5, soir), step(.55, fract((vP.x + vP.y*.6)*.8))*.35);
    c = mix(c, vec3(.17,.14,.31), joint*.8); vec3 br = pow(brume, vec3(.4545)); c = mix(c, br, floor(loin*4. + .5)/4.*.32); gl_FragColor = vec4(c, dalle || (vI > 2.5 && vI < 3.5) ? 1. : n.x*.31 + n.y*.13 + .5); return; }
  float nv = max(dot(n, v), 0.); vec3 hv = normalize(v + soleil); float br = 1. - vM.x; c = alb*li*(1. - vM.w*.75);
  vec3 r = reflect(-v, n), env = mix(vG*.35, cielH*mix(1., .5, soir), smoothstep(-.15, .5, r.y))*mix(1., .75, soir); float fr = .04 + .96*pow(1. - nv, 5.);
  c += so*pow(max(dot(n, hv), 0.), mix(8., 90., br))*br*br*step(0., nl)*(1. - joint)*mix(vec3(.5), alb*3., vM.w); c += env*(alb*vM.w*1.1 + fr*br*br*.55*(1. - joint)*min(1., lu(vG)*2.5));
  if (vI > 12.5 && vI < 13.5) { float ba = smoothstep(.35, .6, texture2D(bruit, (vP.xy + r.xy*1.5)*.05).r); c = c*.6 + cielH*mix(.42, .16, soir)*(.25 + .75*ba)*(.35 + fr*3.); }
  if (dehors > .5) {
    if (sol_ && soir > .5 && n.y > .5) { /* pavés humides : les vitrines s'y étirent en reflets */
      float d = max(.2, vP.z + 7.2), h = d*max(.05, r.y)/max(.12, -r.z), x = vP.x + r.x/max(.12, -r.z)*d; float vi = step(r.z, -.1)*exp(-max(0., h - 1.6)*.42)*smoothstep(.36, .62, texture2D(bruit, vec2(x*.024, .5)).r); c += (vec3(1., .50, .19)*vi*.55*(1. - noir) + cielH*.10)*(.25 + .75*flaque)*humide*(.5 + min(fr, .12)*6.)*smoothstep(.5, .95, n.y); }
    if (vI > 12.5 && vI < 13.5 && n.y > .7) { /* l'eau des fontaines : rides et éclats */
      vec2 q = vP.xz*.11; float a_ = texture2D(bruit, q + temps*vec2(.011, .007)).r, b_ = texture2D(bruit, q*1.7 - temps*vec2(.009, .013)).g, e_ = smoothstep(.16, .0, abs(a_ - b_)); e_ *= e_*.55; c = mix(c, alb*mix(.9, .35, soir) + cielH*.25*mix(1., .5, soir), .55) + e_*mix(vec3(.38), vec3(.30, .18, .09), soir); }
    if (vI < .5 && n.y > .9 && vP.y < .2 && vA.b > vA.r*2.) { /* la mer au loin */
      vec2 q = vP.xz*vec2(.02, .07); float a_ = texture2D(bruit, q + temps*vec2(.004, .003)).r, b_ = texture2D(bruit, q*1.6 - temps*vec2(.003, .005)).g; c *= .86 + .3*a_; c += smoothstep(.10, .0, abs(a_ - b_))*.24*mix(vec3(1.), vec3(.9, .5, .3), soir); }
  }
  if (em > 0.) c = vL_*em*(dehors > .5 && soir > .5 ? vec3(.80, .53, .27)*(.72 + .5*texture2D(bruit, vP.xy*.045).r) : vec3(1.));
  if (dehors > .5 && soir < .5 && vI > 13.5 && vI < 14.5) { /* de jour, une vitre éclairée reste une vitre : le ciel y glisse en biais, la pièce chaude est derrière */
float q = fract((vP.x*.62 + vP.y*.42 + r.x*1.6)*.85), ba = smoothstep(.12, .15, q)*(1. - smoothstep(.40, .43, q)) + smoothstep(.50, .53, q)*(1. - smoothstep(.57, .60, q)); c = c*mix(.7, 1.5, smoothstep(.7, 2.3, vP.y)) + cielH*(.012 + .13*ba)*(.6 + fr*2.); }
  c = mix(c, brume*mix(.95, .5, soir), loin*mix(.42, .5, soir)); c = pow(max(neutre(c*mix(style < .5 && dehors > .5 ? expo*1.13 : expo, 1.25, soir)), 0.), vec3(.4545)); if (style < .5 && dehors > .5) { float l = lu(c); c = l + (c - l)*1.10; }
  if (dehors > .5 && style < .5) { vec2 k = gl_FragCoord.xy/ecran - .5; c *= 1. - dot(k, k)*.34; }
  if (style > 1.5) { /* gouache : pigment, touches, ombres froides et lumières chaudes */
    float l = lu(c); c = l + (c - l)*1.2; vec2 q = u*vec2(1.1, 2.7); float to = texture2D(bruit, q*.16 + g.xy*.02).r - .5, ta = texture2D(bruit, u.yx*vec2(.9, 2.2)*.33).g - .5; c *= 1. + to*.28 + ta*.18; c += (vec3(.05,.015,-.05)*smoothstep(.45, .9, l) + vec3(-.03,-.005,.055)*(1. - smoothstep(.1, .5, l)))*mix(.85, .5, soir); }
  gl_FragColor = vec4(c, style < .5 || dalle ? 1. : n.x*.31 + n.y*.13 + .5);
#ifdef VIGNETTE
  gl_FragColor.a = 1.;
#endif
}`;
const PLAN = 'varying vec2 q; void main(){ q = position.xy*.5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
/* le ciel : nuages qui dérivent, ourlés de lumière ; le soir, une lune et des étoiles ; en affiche, de grands anneaux de soleil */
/* au plus loin, et dessiné après le décor : seuls les points que rien ne cache sont calculés */
const FOND = 'varying vec2 q; void main(){ q = position.xy*.5 + .5; gl_Position = vec4(position.xy, .99999, 1.); }';
const CIEL = `varying vec2 q; uniform vec3 h, b; uniform sampler2D bruit; uniform float style, soir, noir, pleine, temps; uniform vec2 ecran;
float nu(vec2 p){ return texture2D(bruit, p*vec2(.30, .62) + temps*vec2(.0011, 0.)).r*.62 + texture2D(bruit, p*vec2(.95, 1.9) + vec2(.3, .1) + temps*vec2(.0019, 0.)).g*.32 + texture2D(bruit, p*vec2(3.1, 5.8) + temps*vec2(.003, 0.)).r*.06; }
void main(){ float asp = ecran.x/ecran.y; vec2 p = vec2((q.x - .5)*asp, q.y); bool af = style > .5 && style < 1.5; float t = smoothstep(.55, 1., q.y); vec3 c;
  if (af) { float d = length((p - vec2(0., .62))*vec2(1., 1.25)), e = floor(d*8. + .5)/8.; c = mix(b, h, smoothstep(.0, .85, e)); if (d < .19) c = mix(vec3(1., .93, .66), vec3(1., .80, .50), soir); }
  else { c = mix(b, h, t); c += mix(vec3(.05, .03, -.02), vec3(.16, .03, -.05), soir)*exp(-pow(abs(q.y - .60)*7., 2.)); }
  float n = nu(p), l = clamp((n - nu(p + vec2(-.035, .05)))*4. + .5, 0., 1.), m = af ? smoothstep(.592, .608, n) : smoothstep(.50, .70, n); m *= smoothstep(.50, .66, q.y);
  vec3 cl = soir > .5 ? mix(mix(h, b, .35), b*1.05 + vec3(.05, 0., 0.), l) : mix(vec3(.80, .85, .92), vec3(1., .99, .96), af ? step(.5, l)*.6 + .4 : l);
  if (soir > .5) { vec2 g = p*46., i = floor(g), f = fract(g) - .5; float r = fract(sin(dot(i, vec2(12.99, 78.23)))*43758.5), r2 = fract(r*57.3); vec2 o = (vec2(r2, fract(r*91.7)) - .5)*.6; float s = step(.90, r)*smoothstep(.10*(.5 + r2), .0, length(f - o))*(.65 + .35*sin(temps*(1. + r2*2.) + r*40.)); c += s*smoothstep(.68, .9, q.y)*(1. - m)*(.85 + noir*.6);
    vec2 u = p - vec2(asp*.29, .87); float d = length(u), k = smoothstep(.036, .033, d)*max(pleine, smoothstep(.030, .034, length(u - vec2(-.017, .010)))); c = mix(c, vec3(1., .95, .80), k); if (!af) c += vec3(.30, .24, .20)*exp(-d*17.)*.8; m *= .62; }
  c = mix(c, cl, m*(af ? 1. : .82)); if (style < .5) { vec2 k = q - .5; c *= 1. - dot(k, k)*.2; } gl_FragColor = vec4(c, style < .5 ? 1. : .5); }`;
export class Decor {
  constructor(R) {
    this.R = R; this.groupe = new T.Group(); this.cam = new T.PerspectiveCamera(30, 1, .5, 160); this.oeil = new T.Vector3(); this.regard = new T.Vector3(); this.f = 30; this.K = 0; this.dt = new T.DepthTexture(CARTE, CARTE, T.UnsignedIntType); this.dt.compareFunction = T.LessEqualCompare; this.dt.minFilter = this.dt.magFilter = T.LinearFilter; this.ro = new T.WebGLRenderTarget(CARTE, CARTE, { depthTexture: this.dt, format: T.RedFormat, generateMipmaps: false }); this.cs = new T.OrthographicCamera(-32, 32, 20, -20, 1, 160);
    commun.bruit.value = grain(); this.u = { mp: { value: Object.values(MAT).map(a => new T.Vector4(...a)) }, fv: { value: new Array(19).fill(0) }, kj: { value: 1 }, ks: { value: 1 }, E: { value: 40 }, versSoleil: commun.versSoleil, noir: commun.noir, temps: commun.temps, dehors: commun.dehors, ecran: commun.ecran, mousse: { value: 0 }, gel: { value: 0 }, humide: { value: 0 }, paveM: { value: new T.Vector3(.3, .27, .23) }, bruit: commun.bruit, ombres: commun.ombres, solC: commun.solC, brume: { value: new T.Vector3() }, cielH: { value: new T.Vector3() }, oeil: { value: this.oeil }, coupe: commun.coupe, rayon: commun.rayon, ref: { value: 1 }, voile: { value: 1 }, soleil: commun.soleil, expo: commun.expo, style: commun.style, soir: commun.soir, courbe: commun.courbe };
    commun.ombres.value = this.dt;
    this.mat = new T.ShaderMaterial({ defines: { COUPE: 1 }, vertexShader: SOMMET, fragmentShader: PEINT, uniforms: this.u, side: T.DoubleSide }); this.u.lam = { value: [0, 1, 2, 3].map(() => new T.Vector4()) }; /* la même peinture sans « discard » : une puce de téléphone peut alors sauter tout ce qui est caché */ this.plein = new T.ShaderMaterial({ vertexShader: SOMMET, fragmentShader: PEINT, uniforms: this.u, side: T.DoubleSide }); this.matI = new T.ShaderMaterial({ defines: { MAISON: 1, COUPE: 1 }, vertexShader: SOMMET, fragmentShader: PEINT, uniforms: this.u, side: T.DoubleSide }); this.matO = new T.ShaderMaterial({ vertexShader: 'uniform float E; void main(){ gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position*E, 1.); }', fragmentShader: 'void main(){}', uniforms: { E: this.u.E }, side: T.DoubleSide, colorWrite: false });
    this.ciel = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthWrite: false, uniforms: { h: { value: new T.Vector3() }, b: { value: new T.Vector3() }, style: commun.style, bruit: commun.bruit, soir: commun.soir, noir: commun.noir, pleine: { value: 0 }, temps: commun.temps, ecran: commun.ecran }, vertexShader: FOND, fragmentShader: CIEL })); this.ciel.frustumCulled = false; this.ciel.renderOrder = -2; this.groupe.add(this.ciel); this.mailles = [];
    /* passe finale : trait à l'encre (affiche) ou touches de peinture (gouache) ; la maquette est dessinée directement */
    this.rt = null; this.post = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { im: { value: null }, pr: { value: null }, pl: { value: new T.Vector2(.5, 160) }, px: { value: new T.Vector2() }, ep: { value: 1 }, style: commun.style, bruit: this.u.bruit }, vertexShader: PLAN, fragmentShader: `varying vec2 q; uniform sampler2D im, bruit; uniform highp sampler2D pr; uniform vec2 px, pl; uniform float ep, style; float d[25], a[25];
      float z(vec2 u){ float d = texture2D(pr, u).r; return pl.x*pl.y/(pl.y - d*(pl.y - pl.x)); }
      /* un point isolé bien plus loin que ses quatre voisins : un jour minuscule entre deux faces, qu'on rebouche au lieu de le cerner */
      bool boucher(int i){ float m = max(max(d[i + 1], d[i - 1]), max(d[i + 5], d[i - 5])), k = min(min(d[i + 1], d[i - 1]), min(d[i + 5], d[i - 5])); if (d[i] < m*1.004 || m > k*1.01) return false; d[i] = (m + k)*.5; a[i] = a[i + 1]; return true; }
      /* le trait en un point : une cassure de la profondeur, ou de l'orientation des surfaces */
      float creux(float p, float u, float v){ float a = p - u, b = p - v; return abs(a + b)*(1. - .7*smoothstep(.25, .6, min(a, b)/max(1e-4, max(abs(a), abs(b))))); } /* une fente entre deux pierres, plus creuse que ses deux bords : un trait léger, elle est trop fine pour rester stable */
      float trait(int i){ float p = d[i], l = max(creux(p, d[i + 1], d[i - 1]), creux(p, d[i + 5], d[i - 5]))/p; if (a[i] > .97) return smoothstep(.02, .05, l)*.35*smoothstep(26., 9., p); float n = max(abs(a[i + 1] - a[i - 1]), abs(a[i + 5] - a[i - 5])); return max(smoothstep(.006, .02, l), smoothstep(.12, .3, n)*.6)*smoothstep(75., 25., p); }
      void main(){ if (style < 1.5) { vec4 c = texture2D(im, q);
          /* le sol n'a pas de trait : en plein milieu, on s'arrête là (la moitié de l'écran au téléphone, vingt-deux lectures de moins par point) */
          if (c.a > .97 && min(min(texture2D(im, q + vec2(2., 0.)*px*ep).a, texture2D(im, q - vec2(2., 0.)*px*ep).a), min(texture2D(im, q + vec2(0., 2.)*px*ep).a, texture2D(im, q - vec2(0., 2.)*px*ep).a)) > .97) { gl_FragColor = vec4(c.rgb, 1.); return; }
          /* le trait est adouci avec celui des quatre points voisins : sans cela, il scintille dès que la caméra bouge */
          for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) if (abs(x) + abs(y) < 3) { vec2 u = q + vec2(x, y)*px*ep; int i = 12 + y*5 + x; d[i] = z(u); a[i] = texture2D(im, u).a; }
          if (boucher(12)) c.rgb = (texture2D(im, q + px).rgb + texture2D(im, q - px).rgb)*.5; boucher(11); boucher(13); boucher(7); boucher(17); float t = trait(12)*.4 + (trait(11) + trait(13) + trait(7) + trait(17))*.15; gl_FragColor = vec4(mix(c.rgb, vec3(.12,.10,.26), t*.85), 1.); return; }
        /* le pinceau suit la zone la plus calme autour du point : les bords restent nets. Les dalles du sol sont déjà peintes : y repasser les fait trembler, et coûte vingt-cinq lectures par point */
        vec4 net = texture2D(im, q); float pa = 1. + (texture2D(bruit, q/px/420.).r - .5)*.07; if (net.a > .97) { gl_FragColor = vec4(net.rgb*pa, 1.); return; }
        vec3 m[4]; vec3 s[4]; for (int i = 0; i < 4; i++) { m[i] = vec3(0.); s[i] = vec3(0.); } for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec3 c = texture2D(im, q + vec2(x, y)*px*ep).rgb; vec3 c2 = c*c; if (x <= 0 && y <= 0) { m[0] += c; s[0] += c2; } if (x >= 0 && y <= 0) { m[1] += c; s[1] += c2; } if (x <= 0 && y >= 0) { m[2] += c; s[2] += c2; } if (x >= 0 && y >= 0) { m[3] += c; s[3] += c2; } }
        vec3 o = vec3(0.); float w = 0.; for (int i = 0; i < 4; i++) { m[i] /= 9.; vec3 v = abs(s[i]/9. - m[i]*m[i]); float p = 1./(1e-4 + pow(v.r + v.g + v.b, 1.6)); o += m[i]*p; w += p; } o /= w; gl_FragColor = vec4(mix(o, net.rgb, .5)*pa, 1.); }` })); this.post.frustumCulled = false; this.sp = new T.Scene(); this.sp.add(this.post); this.cp = new T.Camera();
  }
  async charger(base) {
    const I = await (await fetch(base + 'decor3d.json')).json(), b = await binaire(base + 'decor.bin'), n = I.sommets, m = I.triangles * 3, serre = new Uint8Array(b, 0, 2), /* itch.io envoie un fichier gzip comme une page compressée : le navigateur l'a alors déjà déplié */ o = new Uint8Array(serre[0] === 31 && serre[1] === 139 ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b);
    /* décodage : voir atelier/ranger.py */
    const P = new Int16Array(n * 4), F = new Uint32Array(m); let q = 0; for (let c = 0; c < 3; c++) { let v = 0; for (let i = 0; i < n; i++) P[i * 4 + c] = v = (v + o[q + i] + (o[q + n + i] << 8)) << 16 >> 16; q += 2 * n; }
    const lire = (A, k) => { for (let c = 0; c < k; c++) { let v = 0; for (let i = 0; i < n; i++) A[i * 4 + c] = v = (v + o[q + i]) & 255; q += n; } return A; }, N = new Int8Array(n * 4); lire(new Uint8Array(N.buffer), 3); const C = lire(new Uint8Array(n * 4), 4), J = lire(new Uint8Array(n * 4), 3), S = lire(new Uint8Array(n * 4), 3);
    for (let i = 0, h = 0; i < m; i++) { const x = F[i] = h - (o[q + i] | o[q + m + i] << 8 | o[q + 2 * m + i] << 16 | o[q + 3 * m + i] << 24); if (x === h) h++; }
    /* les dalles (atelier/dalles.py) : leur place dans la pierre, ses longueurs et son orientation vont dans les quatrièmes octets, libres */
    if (I.dalles) { q += 4 * m; const D = I.dalles, X = [0, 1, 2, 3, 4].map(c => o.subarray(q + c * D, q + c * D + D)); for (let i = 0, k = 0; i < n; i++) if (C[i * 4 + 3] === 18) { const a = i * 4 + 3, l = X[2][k] + 128 * (X[3][k] & 127); J[a] = X[0][k]; S[a] = X[1][k]; P[a] = X[3][k] > 127 ? -l : l; N[a] = X[4][k++] << 24 >> 24; } }
    return { I, P, N, C, J, S, F };
  }
  /* « interieur » : une maison ; les lampes posées par le joueur éclairent, et l'ombre du soleil est plus fine */
  poser({ I, P, N, C, J, S: so, F }, interieur) {
    for (const m of this.mailles) { this.groupe.remove(m); } if (this.geo) this.geo.forEach(g => g.dispose()); this.mailles = []; this.I = I; this.geo = [];
    const A = a => new T.BufferAttribute(a, 4, true), att = { position: A(P), normal: A(N), c: A(C), j: A(J), s: A(so) }, ix = new T.BufferAttribute(F, 1);
    for (const [d, k, ...q] of I.tranches) { const g = new T.BufferGeometry(); for (const x in att) g.setAttribute(x, att[x]); g.setAttribute('pw', att.position); g.setAttribute('nw', att.normal); g.setIndex(ix); g.setDrawRange(d, k); const bo = new T.Box3(new T.Vector3(q[0], q[1] - 3, q[2]), new T.Vector3(q[3], q[4], q[5])); g.boundingBox = bo; g.boundingSphere = bo.getBoundingSphere(new T.Sphere()); const m = new T.Mesh(g, interieur ? this.matI : this.mat); m.frustumCulled = false; m.boite = bo; m.renderOrder = -5 + (q[1] > 4 ? 1 : 0); this.mailles.push(m); this.groupe.add(m); this.geo.push(g); }
    commun.dehors.value = interieur ? 0 : 1; this.u.kj.value = I.kj; this.u.ks.value = I.ks; this.u.E.value = I.echelle; const s = I.soleil, az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, S = new T.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), -Math.cos(el) * Math.sin(az)); this.u.solC.value.fromArray(s.couleur).multiplyScalar(s.force / Math.PI);
    const [cx, cy, l, h] = interieur ? [1, 1.5, 11, 9] : [0, 3, 32, 20]; Object.assign(this.cs, { left: -l, right: l, top: h, bottom: -h }); this.cs.position.set(cx, cy, interieur ? -2.5 : -1).addScaledVector(S, 80); this.cs.lookAt(cx, cy, interieur ? -2.5 : -1); this.cs.updateMatrixWorld(); this.cs.updateProjectionMatrix(); this.u.versSoleil.value.multiplyMatrices(this.cs.projectionMatrix, this.cs.matrixWorldInverse); this.ombrer([]);
  }
  /* chaque réverbère pose une flaque de lumière chaude : ajoutée une seule fois à la lumière du soir, au chargement */
  allumer(l, d) {
    if (l.allume) return; l.allume = true; const { P, N, S: s, I } = l, E = I.echelle / 32767, n = P.length / 4, CH = [1, .60, .27];
    for (const [X, Y, Z] of d.lampes) for (let i = 0; i < n; i++) { const a = i * 4, x = X - P[a] * E, y = Z - P[a + 1] * E, z = -Y - P[a + 2] * E, q = x * x + y * y + z * z; if (q > 81) continue; const f = 1.35 * (.35 + .65 * Math.max(0, (N[a] * x + N[a + 1] * y + N[a + 2] * z) / 127 / Math.sqrt(q + .01))) / (1.2 + q * .5) * Math.min(1, (81 - q) / 60); for (let c = 0; c < 3; c++) s[a + c] = Math.min(255, Math.round(255 * Math.cbrt((s[a + c] / 255) ** 3 + f * CH[c] / I.ks))); }
  }
  /* ce qui rend la place vivante sans refaire la cuisson : mousse, reflets, et des touffes d'herbe fleuries au pied des murs et des arbres.
     « ambiance » dans ville.json : mousse et humide (0 à 1), herbe (nombre de touffes), fleurs (couleurs). Une ville sous la neige n'a pas d'herbe. */
  verdir({ P, C, J, S: so, N }, d, f) {
    const am = { mousse: .6, humide: .5, herbe: f.air === 'neige' ? 0 : 520, fleurs: ['#ffffff', '#f6d860'], ...(f.air === 'neige' ? { mousse: 0 } : {}), ...f.ambiance }; this.ciel.material.uniforms.pleine.value = f.lune === 'pleine' ? 1 : 0; this.u.mousse.value = am.mousse; this.u.gel.value = f.air === 'neige' ? 1 : 0; this.u.humide.value = am.humide;
    /* couleur moyenne des pavés, et lumière du sol par case de 50 cm */
    const n = P.length / 4, E = this.I.echelle / 32767, X0 = -26, Z0 = -10, W = 104, H = 44, g = new Float32Array(W * H * 7), haut = new Float32Array(W * H), m = [0, 0, 0]; let k = 0;
    for (let i = 0; i < n; i++) { const a = i * 4; if ((C[a + 3] !== 3 && C[a + 3] !== 18) || N[a + 1] < 100) continue; for (let c = 0; c < 3; c++) m[c] += (C[a + c] / 255) ** 2.2; k++; const x = Math.floor((P[a] * E - X0) * 2), z = Math.floor((P[a + 2] * E - Z0) * 2); if (x < 0 || z < 0 || x >= W || z >= H) continue; const q = (z * W + x) * 7; g[q + 6]++; haut[z * W + x] = Math.max(haut[z * W + x], P[a + 1] * E); for (let c = 0; c < 3; c++) { g[q + c] += J[a + c]; g[q + 3 + c] += so[a + c]; } }
    this.u.paveM.value.fromArray(m).multiplyScalar(1 / Math.max(1, k)); if (!am.herbe) return;
    let gr = 11; const al = () => (gr = (gr * 16807) % 2147483647) / 2147483647, entre = (a, b) => a + (b - a) * al(), lieux = [], VERTS = ['#5a8040', '#73994d', '#476b38', '#8aa85c'].map(c => new T.Color(c).convertLinearToSRGB()), FL = am.fleurs.map(c => new T.Color(c).convertLinearToSRGB());
    const pied = d.obstacles.filter(o => o[2] < .5 || (o[2] > .8 && o[2] < .99) || o[2] > 1.1), bord = []; for (const l of f.facades) for (let i = 0; i + 1 < l.length; i++) { const [a, b] = l[i], [c, e] = l[i + 1], L = Math.hypot(c - a, e - b); bord.push([a, b, (c - a) / L, (e - b) / L, L]); }
    for (let i = 0; i < am.herbe * 4 && lieux.length < am.herbe; i++) { const t = al(); let x, y; if (t < .52 && pied.length) { const o = pied[Math.floor(al() * pied.length)], a = entre(0, 6.283), r = o[2] * (o[2] > 1.2 ? entre(1, 1.05) : entre(.95, 1.25)) + .05; x = o[0] + Math.cos(a) * r; y = o[1] + Math.sin(a) * r; } else { const [a, b, u, v, L] = bord[Math.floor(al() * bord.length)], q = al() * L, r = f.trottoir + .26 + al() ** 3 * .5; x = a + u * q + v * r; y = b + v * q - u * r; }
      if (y < -8.4 || Math.abs(x) > 22 || d.obstacles.some(o => (o[0] - x) ** 2 + (o[1] - y) ** 2 < (o[2] * .9) ** 2)) continue; const c = (Math.floor((-y - Z0) * 2) * W + Math.floor((x - X0) * 2)) * 7; if (!g[c + 6]) continue; lieux.push([x, y, c, entre(.6, 1.25) * 1, al() < .45]); }
    const p = [], no = [], co = [], jo = [], s_ = [], ix = [], point = (x, y, z, nx, ny, nz, c, o, e) => { p.push(x / this.I.echelle, y / this.I.echelle, z / this.I.echelle); no.push(nx, ny, nz); co.push(Math.min(1, c.r * o), Math.min(1, c.g * o), Math.min(1, c.b * o), 10 / 255); const n = g[e + 6]; jo.push(g[e] / n / 255, g[e + 1] / n / 255, g[e + 2] / n / 255); s_.push(g[e + 3] / n / 255, g[e + 4] / n / 255, g[e + 5] / n / 255); return p.length / 3 - 1; };
    for (const [x, y, e, t, fl] of lieux) { const z = -y, nb = 9 + Math.floor(al() * 6); for (let b = 0; b < nb; b++) { const a = entre(0, 6.283), h = entre(.08, .2) * t, r = entre(0, .075), l = entre(.03, .11) * t, w = .013 * t, u = Math.cos(a), v = Math.sin(a), X = x + u * r, Z = z + v * r, c = VERTS[Math.floor(al() * 4)], i = point(X - v * w, .0, Z + u * w, u * .6, .7, v * .6, c, .34, e); point(X + v * w, .0, Z - u * w, u * .6, .7, v * .6, c, .34, e); point(X + u * l * .4 + v * w * .8, h * .6, Z + v * l * .4 - u * w * .8, u * .6, .7, v * .6, c, .8, e); point(X + u * l * .4 - v * w * .8, h * .6, Z + v * l * .4 + u * w * .8, u * .6, .7, v * .6, c, .8, e); point(X + u * l, h, Z + v * l, u * .6, .7, v * .6, c, 1.05, e); ix.push(i, i + 1, i + 2, i, i + 2, i + 3, i + 3, i + 2, i + 4); }
      if (fl) for (let b = 0; b < 4; b++) { const X = x + entre(-.12, .12), Z = z + entre(-.12, .12), h = entre(.13, .24) * t, c = FL[Math.floor(al() * FL.length)], r = .038 * t, i = point(X, h + .012, Z, 0, 1, 0, c, .8, e); for (let q = 0; q < 5; q++) { const a = q * 1.2566; point(X + Math.cos(a) * r, h, Z + Math.sin(a) * r, 0, 1, 0, c, 1.05, e); } for (let q = 0; q < 5; q++) ix.push(i, i + 1 + q, i + 1 + (q + 1) % 5); } }
    /* au pied des arbres, ce qui est tombé de leur couronne : mêmes couleurs, un peu roussies (la jacaranda de Coyoacán a déjà ses fleurs au sol) */
    if (f.air !== 'jacaranda') for (const [ox, oy, or] of d.obstacles) { if (or < .35 || or > .5) continue; const teintes = []; for (let i = 0; i < n; i += 5) { const a = i * 4; if (C[a + 3] === 10 && P[a + 1] * E > 2.4 && (P[a] * E - ox) ** 2 + (P[a + 2] * E + oy) ** 2 < 1) teintes.push(a); } if (teintes.length < 60) continue;
      for (let i = 0; i < 260; i++) { const a = entre(0, 6.283), R = or + .1 + 3.1 * al() ** 1.4, x = ox + Math.cos(a) * R, y = oy + Math.sin(a) * R, k = Math.floor((-y - Z0) * 2) * W + Math.floor((x - X0) * 2); if (Math.abs(x) > 23 || y < -7 || y > 9 || !g[k * 7 + 6] || haut[k] > .06 || d.obstacles.some(o => o[2] > .5 && (o[0] - x) ** 2 + (o[1] - y) ** 2 < o[2] ** 2)) continue;
        const q = teintes[Math.floor(al() * teintes.length)], v = al() < .35, c = new T.Color(C[q] / 255 * (v ? 1.12 : 1.04), C[q + 1] / 255 * (v ? .93 : 1.02), C[q + 2] / 255 * (v ? .8 : 1)), t = entre(0, 6.283), l = entre(.045, .08), w = l * entre(.5, .75), u = Math.cos(t), z = Math.sin(t), h = haut[k] + .014 + al() * .012, j = [[u * l, 0, z * l], [-z * w, al() * .02, u * w], [-u * l, al() * .014, -z * l], [z * w, al() * .02, -u * w]].map(([X, Y, Z], b) => point(x + X, h + Y, -y + Z, 0, 1, 0, c, b === 2 ? .82 : 1, k * 7)); for (const b of j) co[b * 4 + 3] = 0; ix.push(j[0], j[1], j[2], j[0], j[2], j[3]); } }
    const G = new T.BufferGeometry(), F = (a, k) => new T.BufferAttribute(new Float32Array(a), k); G.setAttribute('position', F(p, 3)); G.setAttribute('normal', F(no, 3)); G.setAttribute('c', F(co, 4)); G.setAttribute('j', F(jo, 3)); G.setAttribute('s', F(s_, 3)); G.setIndex(ix); const o = new T.Mesh(G, this.mat); o.frustumCulled = false; o.renderOrder = -4; o.boite = new T.Box3(new T.Vector3(-23, -3, -8), new T.Vector3(23, .4, 9)); this.mailles.push(o); this.groupe.add(o); this.geo.push(G);
  }
  /* le verre des vitrines : une feuille devant chaque étalage, où le ciel glisse en biais quand on marche */
  vitrer({ P, C, F, N }) {
    const E = this.I.echelle / 32767, p = [], no = []; for (let i = 0; i < F.length; i += 3) { const a = F[i] * 4; if (C[a + 3] !== 16 || N[a + 2] < 40 || Math.abs(N[a + 1]) > 30 || P[a + 1] * E > 3.4) continue; for (let k = 0; k < 3; k++) { const b = F[i + k] * 4, l = Math.hypot(N[a], N[a + 2]), u = N[a] / l, v = N[a + 2] / l; p.push(P[b] * E + u * .39, P[b + 1] * E, P[b + 2] * E + v * .39); no.push(u, 0, v); } }
    if (!p.length) return; const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(no, 3));
    this.verre ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: this.u, vertexShader: `varying vec3 vP, vN; ${COURBE} void main(){ vec4 w = vec4(position, 1.); vP = w.xyz; vN = normal; w.y -= courber(w.z); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vP, vN; uniform sampler2D bruit; uniform vec3 oeil, cielH; uniform float soir, style;
      void main(){ vec3 v = normalize(oeil - vP), n = normalize(vN), r = reflect(-v, n); float x = dot(vP, vec3(n.z, 0., -n.x)), rx = dot(r, vec3(n.z, 0., -n.x)), b = (x + rx*2.4)*.62 + vP.y*.42 - r.y*.25, k = texture2D(bruit, vec2(b*.045, .31)).r, fin = texture2D(bruit, vec2(b*.16, .77)).g, h = smoothstep(.6, 2.6, vP.y), a; bool af = style > .5 && style < 1.5;
        a = af ? step(.56, k)*.20 + step(.66, fin)*step(.5, k)*.12 : smoothstep(.50, .60, k)*(.10 + .17*h) + smoothstep(.55, .70, fin)*smoothstep(.45, .6, k)*.10 + .02; a *= mix(1., .38, soir); vec3 c = mix(mix(vec3(.90, .96, 1.), pow(cielH, vec3(.4545)), .45), vec3(.62, .66, .95), soir); gl_FragColor = vec4(c, a); }` });
    const o = new T.Mesh(G, this.verre); o.frustumCulled = false; o.renderOrder = -1; o.boite = new T.Box3(new T.Vector3(-26, -3, -10), new T.Vector3(26, 3.4, 9)); this.mailles.push(o); this.groupe.add(o); this.geo.push(G);
  }
  /* dessine la carte d'ombre du soleil ; « plus » : des objets posés par le joueur (géométrie, matrice, centre) */
  ombrer(plus) {
    const sc = new T.Scene(), met = (g, m) => { const o = new T.Mesh(g, m); o.frustumCulled = false; sc.add(o); return o; }; this.mailles.forEach(m => met(m.geometry, this.matO));
    for (const { geo, matrice, centre } of plus) { const o = met(geo, this.matO); o.matrixAutoUpdate = false; o.matrix.copy(matrice).multiply(new T.Matrix4().makeTranslation(-centre.x, -centre.y, -centre.z)); }
    this.R.setRenderTarget(this.ro); this.R.clear(); this.R.render(sc, this.cs); this.R.setRenderTarget(null);
  }
  /* des objets séparés, rangés dans un même fichier : une géométrie par case */
  objets({ I, P, N, C, J, S: so, F }) {
    const A = a => new T.BufferAttribute(a, 4, true), att = { position: A(P), normal: A(N), c: A(C), j: A(J), s: A(so) }, ix = new T.BufferAttribute(F, 1), o = {}; const kj = { value: I.kj };
    I.cases.forEach(([nom, x, y], i) => { const [d, k, ...q] = I.tranches[i], g = new T.BufferGeometry(); for (const a in att) g.setAttribute(a, att[a]); g.setIndex(ix); g.setDrawRange(d, k); const c = new T.Vector3(x, 0, -y); o[nom] = { geo: g, kj, centre: c, boite: new T.Box3(new T.Vector3(q[0], q[1], q[2]).sub(c), new T.Vector3(q[3], q[4], q[5]).sub(c)) }; }); return o;
  }
  meuble(f, defines = {}) { const u = { ...this.u, kj: f.kj, centre: { value: f.centre }, teinte: { value: new T.Color(.6, .6, .6) }, ambJ: { value: new T.Vector3(.7, .7, .7) }, ambS: { value: new T.Vector3(.4, .4, .4) }, vif: { value: 0 } }, m = new T.Mesh(f.geo, new T.ShaderMaterial({ defines: { MAISON: 1, MEUBLE: 1, COUPE: 1, ...defines }, vertexShader: SOMMET, fragmentShader: PEINT, uniforms: u, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = -4; m.u = u; return m; }
  heure(soir) { const I = this.I, h = soir ? 'soir' : 'jour'; this.u.ref.value = I.ref[h]; I.matieres.forEach((m, i) => { this.u.fv.value[i] = I.force[h][m] || 0; }); const l = c => c.map(x => x ** 2.2); this.u.brume.value.fromArray(I.brume[h] || I.brume.jour); this.u.cielH.value.fromArray(l(I.ciel[h][0])); this.ciel.material.uniforms.h.value.fromArray(I.ciel[h][0]); this.ciel.material.uniforms.b.value.fromArray(I.ciel[h][1]); }
  /* caméra : position, point regardé (repère three), ouverture, courbure du monde autour de z0 */
  placer(p, r, f, K, z0, ratio) { this.oeil.copy(p); this.f = f; this.K = K; commun.courbe.value.set(z0, K); const c = this.cam; c.fov = f; c.aspect = ratio; c.near = Math.min(6, Math.max(.5, p.distanceTo(r) * .15)); c.far = 160; this.post.material.uniforms.pl.value.set(c.near, c.far); c.position.copy(p); c.lookAt(r); c.updateMatrixWorld(); c.updateProjectionMatrix(); const F = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)), B = new T.Box3(); for (const m of this.mailles) { B.copy(m.boite); const d = Math.max((B.min.z - z0) ** 2, (B.max.z - z0) ** 2) * K; B.min.y -= d; if (B.min.z > z0) B.max.y -= (B.min.z - z0) ** 2 * K; else if (B.max.z < z0) B.max.y -= (B.max.z - z0) ** 2 * K; m.visible = F.intersectsBox(B); if (m.material === this.mat || m.material === this.plein) { m.material = this.gene(m.boite) ? this.mat : this.plein; const b = m.boite; if (m.renderOrder < -4) m.renderOrder = -10 + Math.min(4.9, Math.hypot(Math.max(b.min.x - p.x, 0, p.x - b.max.x), Math.max(b.min.y - p.y, 0, p.y - b.max.y), Math.max(b.min.z - p.z, 0, p.z - b.max.z)) * .08); /* du plus proche au plus loin */ } } }
  /* cette tranche passe-t-elle entre la caméra et le personnage ? (le couloir où la peinture s'ajoure, un peu élargi) */
  gene(b) { const o = this.oeil, c = commun.coupe.value, r = commun.rayon.value + .5; for (let i = 0; i <= 24; i++) { const t = i / 24 * .95, x = o.x + (c.x - o.x) * t, y = o.y + (c.y - o.y) * t, z = o.z + (c.z - o.z) * t, d = o.distanceTo(c) / 48; if (Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.y - y, 0, y - b.max.y), Math.max(b.min.z - z, 0, z - b.max.z)) < r + d) return true; } return false; }
  /* sous le voile de chargement, tout passe une fois à la carte graphique (images, formes, peintures) : sinon chaque habitant qui entre dans le champ fige l'image */
  chauffer(scene, gens) {
    const R = this.R, vus = new Map(), voir = o => { vus.set(o, o.visible); o.visible = true; }; gens.forEach(g => { voir(g); g.traverse(o => { if (o !== g) voir(o); const t = o.material?.uniforms?.carte?.value; if (t) R.initTexture(t); }); }); this.mailles.forEach(voir);
    const rt = new T.WebGLRenderTarget(16, 16, { stencilBuffer: true }), av = this.mailles.map(m => m.material); R.setRenderTarget(rt); R.render(scene, this.cam); if (av.includes(this.mat) || av.includes(this.plein)) { this.mailles.forEach((m, i) => { if (av[i] === this.mat) m.material = this.plein; else if (av[i] === this.plein) m.material = this.mat; }); R.render(scene, this.cam); this.mailles.forEach((m, i) => { m.material = av[i]; }); } R.setRenderTarget(null); rt.dispose(); vus.forEach((v, o) => { o.visible = v; });
  }
  baisse(y) { const [z0, K] = commun.courbe.value.toArray(); return K * (-y - z0) ** 2; }
  versEcran(x, y, z, W, H) { const v = new T.Vector3(x, z - this.baisse(y), -y).project(this.cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; }
  echelle(x, y, H) { return H / (2 * Math.tan(this.f * Math.PI / 360)) / this.oeil.distanceTo(new T.Vector3(x, .8, -y)); }
  versSol(sx, sy) { const o = this.oeil, d = new T.Vector3(sx, sy, .5).unproject(this.cam).sub(o).normalize(); for (let s = .5; s < 140; s += .06) { const y = -(o.z + d.z * s); if (o.y + d.y * s <= -this.baisse(y)) return [o.x + d.x * s, y]; } return null; }
  rendre(scene, W, H, dpr) {
    const R = this.R; commun.ecran.value.set(Math.round(W * dpr), Math.round(H * dpr)); if (commun.style.value < .5) { R.setRenderTarget(null); R.render(scene, this.cam); return; }
    const w = Math.round(W * dpr), h = Math.round(H * dpr); if (!this.rt || this.rt.width !== w || this.rt.height !== h) { if (this.rt) { this.rt.depthTexture.dispose(); this.rt.dispose(); } const d = new T.DepthTexture(w, h, T.UnsignedInt248Type); d.format = T.DepthStencilFormat; this.rt = new T.WebGLRenderTarget(w, h, { samples: 4, stencilBuffer: true, depthTexture: d, generateMipmaps: false }); }
    const u = this.post.material.uniforms; u.im.value = this.rt.texture; u.pr.value = this.rt.depthTexture; u.px.value.set(1 / w, 1 / h); u.ep.value = Math.max(1, h / (commun.style.value === 1 ? 900 : 1000)); R.setRenderTarget(this.rt); R.render(scene, this.cam); const n = R.info.render.calls, t = R.info.render.triangles; R.setRenderTarget(null); R.render(this.sp, this.cp); this.compte = [n + 1, t]; }
}
