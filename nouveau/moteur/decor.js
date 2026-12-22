/* Le décor : la ville en vraie 3D, sa lumière calculée d'avance dans Blender et rangée dans les sommets.
   Le soleil direct est ajouté ici, avec une carte d'ombre dessinée une seule fois au chargement. Repère de l'atelier : x droite, y fond, z haut. */
import * as T from './lib/three.module.min.js'; import { commun, COURBE, OMBRE } from './habitants.js';
/* passer par un blob garde l'image lisible même dans un cadre isolé */
export const lireImage = async url => { const r = await fetch(url); if (!r.ok) throw new Error('image ' + url); const u = URL.createObjectURL(await r.blob()), im = new Image(); im.src = u; await im.decode(); URL.revokeObjectURL(u); return im; };
/* en ligne, atelier/publier.sh range le fichier binaire en base64 dans un json */
const binaire = async url => { if (document.documentElement.dataset.modeles === 'paquet') { const s = atob(await (await fetch(url + '.json')).json()), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o.buffer; } const r = await fetch(url); if (!r.ok) throw new Error(url); return r.arrayBuffer(); };
/*                  rugosité, échelle du grain, force du grain, métal */
const MAT = { mat: [.75, 6, .10, 0], crepi: [.9, 3, .13, 0], pierre: [.85, 9, .2, 0], pave: [.55, 7, .2, 0], bois: [.5, 5, .1, 0], peinture: [.32, 4, .05, 0], metal: [.35, 5, .1, .8], ardoise: [.5, 8, .2, 0], zinc: [.42, 2, .12, .55], tissu: [.9, 14, .06, 0], feuille: [.6, 1, .05, 0], terre: [.95, 5, .3, 0], roche: [.9, .35, .35, 0], vitre: [.06, 1, 0, 0], vitre_allumee: [.1, 1, 0, 0], lueur: [.1, 1, 0, 0], interieur: [.1, 1, 0, 0], objet: [.45, 4, .03, 0] };
function grain() { const n = 256, d = new Uint8Array(n * n * 4); let s = 7; const h = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let c = 0; c < 2; c++) { const f = new Float32Array(n * n); for (const [p, a] of [[8, .5], [16, .3], [32, .22], [64, .16], [128, .1]]) { const g = Array.from({ length: p * p }, h); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * p, v = y / n * p, i = u | 0, j = v | 0, q = t => t * t * (3 - 2 * t), a1 = q(u - i), b1 = q(v - j), G = (I, J) => g[(J % p) * p + I % p]; f[y * n + x] += a * ((G(i, j) * (1 - a1) + G(i + 1, j) * a1) * (1 - b1) + (G(i, j + 1) * (1 - a1) + G(i + 1, j + 1) * a1) * b1); } } for (let i = 0; i < n * n; i++) d[i * 4 + c] = Math.max(0, Math.min(255, (f[i] / 1.28 - .5) * 420 + 128)); } const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
const SOMMET = `attribute vec4 c, j, s; uniform vec4 mp[18]; uniform float fv[18]; uniform float kj, ks, E, soir; uniform mat4 versSoleil; varying vec3 vP, vN, vA, vG; varying vec4 vS; flat varying vec4 vM; flat varying float vE, vI; ${COURBE}
#ifdef MEUBLE
uniform vec3 centre, teinte, ambJ, ambS; uniform float vif;
#endif
void main(){ vec4 w = vec4(position * E, 1.); vec3 n0 = normal;
#ifdef MEUBLE
w = modelMatrix * vec4(w.xyz - centre, 1.); n0 = normalize(mat3(modelMatrix) * normal);
#endif
 int i = int(c.a*255. + .5); vM = mp[i]; vE = fv[i]; vI = float(i); vP = w.xyz; vN = n0; vA = pow(c.rgb, vec3(2.2)); vG = mix(j.rgb*j.rgb*kj, s.rgb*s.rgb*s.rgb*ks, soir); vS = versSoleil * vec4(w.xyz + n0*.03, 1.);
#ifdef MEUBLE
/* un gris pur de tissu ou de peinture prend la couleur choisie par le joueur ; la lumière est celle de l'endroit où le meuble est posé */
if ((i == 5 || i == 9) && c.r < .96 && abs(c.r - c.g) < .006 && abs(c.g - c.b) < .006) vA = teinte * min(1.25, vA.r/.62); vG = j.rgb*j.rgb*kj/.95*mix(ambJ, ambS, soir) + vif*.35;
#endif
 w.y -= courber(w.z); gl_Position = projectionMatrix * viewMatrix * w; }`;
const PEINT = `uniform sampler2D bruit; uniform vec3 soleil, solC, brume, cielH, oeil, coupe; uniform float expo, style, soir, ref, voile, rayon; varying vec3 vP, vN, vA, vG; flat varying vec4 vM; flat varying float vE, vI;
#ifdef MAISON
uniform vec4 lam[4];
#endif
float lu(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
vec3 neutre(vec3 c){ float m = min(c.r, min(c.g, c.b)); c -= m < .08 ? m - 6.25*m*m : .04; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float q = 1. - .0576 / (p + .24 - .76); c *= q / p; return mix(c, vec3(q), 1. - 1. / (.15*(p - q) + 1.)); }
${OMBRE}
void main(){
  /* ce qui passe entre la caméra et ton personnage s'ajoure */
  vec3 a = coupe - oeil; float t = dot(vP - oeil, a)/dot(a, a); if (t < .93 && vP.y > .35) { float d = length(vP - oeil - a*t), k = smoothstep(.95, .6, d/rayon); if (k > 0. && fract(52.9829*fract(dot(floor(gl_FragCoord.xy), vec2(.06711, .00584)))) < k) discard; }
  vec3 n = normalize(vN), v = normalize(oeil - vP); bool feuille = vI > 9.5 && vI < 10.5, tissu = vI > 8.5 && vI < 9.5; if ((feuille || tissu) && dot(n, v) < 0.) n = -n;
  vec3 b = abs(n); vec2 u = b.y > max(b.x, b.z) ? vP.xz : b.z > b.x ? vP.xy : vP.zy; vec2 g = texture2D(bruit, u*vM.y*.055).rg*2. - 1., g2 = texture2D(bruit, u*vM.y*.21).rg*2. - 1.;
  vec3 alb = vA*(1. + g.x*vM.z*1.1 + g2.x*vM.z*.7); float nl = dot(n, soleil) + (g2.y + g.y)*vM.z*.22, sh = soir > .5 ? 0. : ombre(); vec3 so = solC*(1. - soir)*sh, sol = so*max(nl, 0.); if (feuille) sol += so*max(-nl, 0.)*vec3(.5, .55, .2) + so*.08;
  vec3 li = vG + sol;
#ifdef MAISON
  if (soir > .5) for (int i = 0; i < 4; i++) { vec3 a = lam[i].xyz - vP; float q = dot(a, a); li += vec3(1., .62, .30)*lam[i].w*max(0., .25 + .75*dot(n, a/sqrt(q + .001)))/(.35 + q); }
#endif
  float loin = clamp((-vP.z - 9.)/34., 0., 1.)*voile; vec3 c; float em = vE;
  if (style > .5 && style < 1.5) { /* affiche : aplats et ombre franche colorée */
    float q = lu(li)/ref; float e1 = soir > .5 ? smoothstep(.5, .7, q) : smoothstep(.30, .345, q), e2 = soir > .5 ? smoothstep(.05, .11, q) : smoothstep(.07, .10, q); vec3 w = pow(vA*(1. + g.x*vM.z*.35), vec3(.4545)); float l = lu(w); w = pow(clamp(l + (w - l)*1.42, 0., 1.), vec3(.86));
    vec3 o = mix(vec3(.60,.56,.80), vec3(.44,.40,.74), soir), nu = mix(vec3(.38,.32,.62), vec3(.28,.26,.56), soir), p = mix(vec3(1.06,1.,.9), vec3(1.,.74,.62), soir); c = w*mix(nu, mix(o, p, e1), e2);
    if (em > 0.) { vec3 x = pow(neutre(vA*em), vec3(.4545)); float y = lu(x); c = mix(c, clamp(y + (x - y)*1.3 + .12*soir, 0., 1.), smoothstep(.05, .3, lu(vA*em))); } if (vI > 12.5 && vI < 13.5) c = mix(c, vec3(.55,.68,.8)*mix(1., .5, soir), step(.55, fract((vP.x + vP.y*.6)*.8))*.35);
    vec3 br = pow(brume, vec3(.4545)); c = mix(c, br, floor(loin*4. + .5)/4.*.5); gl_FragColor = vec4(c, vI > 2.5 && vI < 3.5 ? 1. : n.x*.31 + n.y*.13 + .5); return; }
  float nv = max(dot(n, v), 0.); vec3 hv = normalize(v + soleil); float br = 1. - vM.x; c = alb*li*(1. - vM.w*.75);
  vec3 r = reflect(-v, n), env = mix(vG*.35, cielH*mix(1., .5, soir), smoothstep(-.15, .5, r.y))*mix(1., .75, soir); float fr = .04 + .96*pow(1. - nv, 5.);
  c += so*pow(max(dot(n, hv), 0.), mix(8., 90., br))*br*br*step(0., nl)*mix(vec3(.5), alb*3., vM.w); c += env*(alb*vM.w*1.1 + fr*br*br*.55*min(1., lu(vG)*2.5));
  if (vI > 12.5 && vI < 13.5) { float ba = smoothstep(.35, .6, texture2D(bruit, (vP.xy + r.xy*1.5)*.05).r); c = c*.6 + cielH*mix(.42, .16, soir)*(.25 + .75*ba)*(.35 + fr*3.); }
  if (em > 0.) c = vA*em;
  c = mix(c, brume*mix(.95, .5, soir), loin*mix(.42, .5, soir)); c = pow(max(neutre(c*mix(expo, 1.25, soir)), 0.), vec3(.4545));
  if (style > 1.5) { /* gouache : pigment, touches, ombres froides et lumières chaudes */
    float l = lu(c); c = l + (c - l)*1.2; vec2 q = u*vec2(1.1, 2.7); float to = texture2D(bruit, q*.16 + g.xy*.02).r - .5, ta = texture2D(bruit, u.yx*vec2(.9, 2.2)*.33).g - .5; c *= 1. + to*.28 + ta*.18; c += (vec3(.05,.015,-.05)*smoothstep(.45, .9, l) + vec3(-.03,-.005,.055)*(1. - smoothstep(.1, .5, l)))*mix(.85, .5, soir); }
  gl_FragColor = vec4(c, n.x*.31 + n.y*.13 + .5);
#ifdef VIGNETTE
  gl_FragColor.a = 1.;
#endif
}`;
const PLAN = 'varying vec2 q; void main(){ q = position.xy*.5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export class Decor {
  constructor(R) {
    this.R = R; this.groupe = new T.Group(); this.cam = new T.PerspectiveCamera(30, 1, .5, 160); this.oeil = new T.Vector3(); this.regard = new T.Vector3(); this.f = 30; this.K = 0; this.dt = new T.DepthTexture(4096, 4096, T.UnsignedIntType); this.dt.compareFunction = T.LessEqualCompare; this.dt.minFilter = this.dt.magFilter = T.LinearFilter; this.ro = new T.WebGLRenderTarget(4096, 4096, { depthTexture: this.dt, generateMipmaps: false }); this.cs = new T.OrthographicCamera(-32, 32, 20, -20, 1, 160);
    this.u = { mp: { value: Object.values(MAT).map(a => new T.Vector4(...a)) }, fv: { value: new Array(18).fill(0) }, kj: { value: 1 }, ks: { value: 1 }, E: { value: 40 }, versSoleil: commun.versSoleil, bruit: { value: grain() }, ombres: commun.ombres, solC: commun.solC, brume: { value: new T.Vector3() }, cielH: { value: new T.Vector3() }, oeil: { value: this.oeil }, coupe: commun.coupe, rayon: commun.rayon, ref: { value: 1 }, voile: { value: 1 }, soleil: commun.soleil, expo: commun.expo, style: commun.style, soir: commun.soir, courbe: commun.courbe };
    commun.ombres.value = this.dt;
    this.mat = new T.ShaderMaterial({ vertexShader: SOMMET, fragmentShader: PEINT, uniforms: this.u, side: T.DoubleSide }); this.u.lam = { value: [0, 1, 2, 3].map(() => new T.Vector4()) }; this.matI = new T.ShaderMaterial({ defines: { MAISON: 1 }, vertexShader: SOMMET, fragmentShader: PEINT, uniforms: this.u, side: T.DoubleSide }); this.matO = new T.ShaderMaterial({ vertexShader: 'uniform float E; void main(){ gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position*E, 1.); }', fragmentShader: 'void main(){}', uniforms: { E: this.u.E }, side: T.DoubleSide, colorWrite: false });
    this.ciel = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { h: { value: new T.Vector3() }, b: { value: new T.Vector3() }, style: commun.style, bruit: this.u.bruit, soir: commun.soir }, vertexShader: PLAN, fragmentShader: 'varying vec2 q; uniform vec3 h, b; uniform sampler2D bruit; uniform float style, soir; void main(){ float t = smoothstep(.55, 1., q.y); if (style > .5 && style < 1.5) t = floor(t*6.)/5.; vec3 c = mix(b, h, t); if (soir < .5) { float n = texture2D(bruit, q*vec2(.35, .8)).r*.65 + texture2D(bruit, q*vec2(1., 2.4) + .3).g*.35; c = mix(c, vec3(1., .985, .95), smoothstep(.5, .78, n)*(style > .5 && style < 1.5 ? step(.6, n) : .7)); } gl_FragColor = vec4(c, .5); }' })); this.ciel.frustumCulled = false; this.ciel.renderOrder = -20; this.groupe.add(this.ciel); this.mailles = [];
    /* passe finale : trait à l'encre (affiche) ou touches de peinture (gouache) ; la maquette est dessinée directement */
    this.rt = null; this.post = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { im: { value: null }, pr: { value: null }, px: { value: new T.Vector2() }, ep: { value: 1 }, style: commun.style, bruit: this.u.bruit }, vertexShader: PLAN, fragmentShader: `varying vec2 q; uniform sampler2D im, bruit; uniform highp sampler2D pr; uniform vec2 px; uniform float ep, style;
      float z(vec2 u){ float d = texture2D(pr, u).r; return .5*160./(160. - d*159.5); }
      void main(){ if (style < 1.5) { vec2 e = px*ep; vec4 c = texture2D(im, q); float d = z(q), a = z(q + vec2(e.x, 0.)), b = z(q - vec2(e.x, 0.)), h = z(q + vec2(0., e.y)), k = z(q - vec2(0., e.y)); float l = max(abs(a + b - 2.*d), abs(h + k - 2.*d))/d; float n = max(abs(texture2D(im, q + vec2(e.x, 0.)).a - texture2D(im, q - vec2(e.x, 0.)).a), abs(texture2D(im, q + vec2(0., e.y)).a - texture2D(im, q - vec2(0., e.y)).a)); float t = max(smoothstep(.006, .02, l), smoothstep(.12, .3, n)*.6)*smoothstep(75., 25., d); if (c.a > .97) t = smoothstep(.02, .05, l)*.35*smoothstep(26., 9., d); gl_FragColor = vec4(mix(c.rgb, vec3(.12,.10,.26), t*.85), 1.); return; }
        /* le pinceau suit la zone la plus calme autour du point : les bords restent nets */
        vec3 m[4]; vec3 s[4]; for (int i = 0; i < 4; i++) { m[i] = vec3(0.); s[i] = vec3(0.); } for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec3 c = texture2D(im, q + vec2(x, y)*px*ep).rgb; vec3 c2 = c*c; if (x <= 0 && y <= 0) { m[0] += c; s[0] += c2; } if (x >= 0 && y <= 0) { m[1] += c; s[1] += c2; } if (x <= 0 && y >= 0) { m[2] += c; s[2] += c2; } if (x >= 0 && y >= 0) { m[3] += c; s[3] += c2; } }
        vec3 o = vec3(0.); float w = 0.; for (int i = 0; i < 4; i++) { m[i] /= 9.; vec3 v = abs(s[i]/9. - m[i]*m[i]); float p = 1./(1e-4 + pow(v.r + v.g + v.b, 1.6)); o += m[i]*p; w += p; } o /= w; vec3 net = texture2D(im, q).rgb; o = mix(o, net, .3); float pa = texture2D(bruit, q/px/420.).r - .5; gl_FragColor = vec4(o*(1. + pa*.07), 1.); }` })); this.post.frustumCulled = false; this.sp = new T.Scene(); this.sp.add(this.post); this.cp = new T.Camera();
  }
  async charger(base) {
    const I = await (await fetch(base + 'decor3d.json')).json(), b = await binaire(base + 'decor.bin'), n = I.sommets, m = I.triangles * 3, o = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    /* décodage : voir atelier/ranger.py */
    const P = new Int16Array(n * 4), F = new Uint32Array(m); let q = 0; for (let c = 0; c < 3; c++) { let v = 0; for (let i = 0; i < n; i++) P[i * 4 + c] = v = (v + o[q + i] + (o[q + n + i] << 8)) << 16 >> 16; q += 2 * n; }
    const lire = (A, k) => { for (let c = 0; c < k; c++) { let v = 0; for (let i = 0; i < n; i++) A[i * 4 + c] = v = (v + o[q + i]) & 255; q += n; } return A; }, N = new Int8Array(n * 4); lire(new Uint8Array(N.buffer), 3); const C = lire(new Uint8Array(n * 4), 4), J = lire(new Uint8Array(n * 4), 3), S = lire(new Uint8Array(n * 4), 3);
    for (let i = 0, h = 0; i < m; i++) { const x = F[i] = h - (o[q + i] | o[q + m + i] << 8 | o[q + 2 * m + i] << 16 | o[q + 3 * m + i] << 24); if (x === h) h++; } return { I, P, N, C, J, S, F };
  }
  /* « interieur » : une maison ; les lampes posées par le joueur éclairent, et l'ombre du soleil est plus fine */
  poser({ I, P, N, C, J, S: so, F }, interieur) {
    for (const m of this.mailles) { this.groupe.remove(m); } if (this.geo) this.geo.forEach(g => g.dispose()); this.mailles = []; this.I = I; this.geo = [];
    const A = a => new T.BufferAttribute(a, 4, true), att = { position: A(P), normal: A(N), c: A(C), j: A(J), s: A(so) }, ix = new T.BufferAttribute(F, 1);
    for (const [d, k, ...q] of I.tranches) { const g = new T.BufferGeometry(); for (const x in att) g.setAttribute(x, att[x]); g.setIndex(ix); g.setDrawRange(d, k); const bo = new T.Box3(new T.Vector3(q[0], q[1] - 3, q[2]), new T.Vector3(q[3], q[4], q[5])); g.boundingBox = bo; g.boundingSphere = bo.getBoundingSphere(new T.Sphere()); const m = new T.Mesh(g, interieur ? this.matI : this.mat); m.frustumCulled = false; m.boite = bo; m.renderOrder = -5 + (q[1] > 4 ? 1 : 0); this.mailles.push(m); this.groupe.add(m); this.geo.push(g); }
    this.u.kj.value = I.kj; this.u.ks.value = I.ks; this.u.E.value = I.echelle; const s = I.soleil, az = s.az * Math.PI / 180, el = s.el * Math.PI / 180, S = new T.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), -Math.cos(el) * Math.sin(az)); this.u.solC.value.fromArray(s.couleur).multiplyScalar(s.force / Math.PI);
    const [cx, cy, l, h] = interieur ? [1, 1.5, 11, 9] : [0, 3, 32, 20]; Object.assign(this.cs, { left: -l, right: l, top: h, bottom: -h }); this.cs.position.set(cx, cy, interieur ? -2.5 : -1).addScaledVector(S, 80); this.cs.lookAt(cx, cy, interieur ? -2.5 : -1); this.cs.updateMatrixWorld(); this.cs.updateProjectionMatrix(); this.u.versSoleil.value.multiplyMatrices(this.cs.projectionMatrix, this.cs.matrixWorldInverse); this.ombrer([]);
  }
  /* dessine la carte d'ombre du soleil ; « plus » : des objets posés par le joueur (géométrie, matrice, centre) */
  ombrer(plus) {
    const sc = new T.Scene(), met = (g, m) => { const o = new T.Mesh(g, m); o.frustumCulled = false; sc.add(o); return o; }; this.mailles.forEach(m => met(m.geometry, this.matO));
    for (const { geo, matrice, centre } of plus) { const o = met(geo, this.matO); o.matrixAutoUpdate = false; o.matrix.copy(matrice).multiply(new T.Matrix4().makeTranslation(-centre.x, -centre.y, -centre.z)); }
    this.R.setRenderTarget(this.ro); this.R.clear(); this.R.render(sc, this.cs); this.R.setRenderTarget(null);
  }
  /* des objets séparés, rangés dans un même fichier : une géométrie par case */
  objets({ I, P, N, C, J, S: so, F }) {
    const A = a => new T.BufferAttribute(a, 4, true), att = { position: A(P), normal: A(N), c: A(C), j: A(J), s: A(so) }, ix = new T.BufferAttribute(F, 1), o = {}; this.kjo = { value: I.kj };
    I.cases.forEach(([nom, x, y], i) => { const [d, k, ...q] = I.tranches[i], g = new T.BufferGeometry(); for (const a in att) g.setAttribute(a, att[a]); g.setIndex(ix); g.setDrawRange(d, k); const c = new T.Vector3(x, 0, -y); o[nom] = { geo: g, centre: c, boite: new T.Box3(new T.Vector3(q[0], q[1], q[2]).sub(c), new T.Vector3(q[3], q[4], q[5]).sub(c)) }; }); return o;
  }
  meuble(f, defines = {}) { const u = { ...this.u, kj: this.kjo, centre: { value: f.centre }, teinte: { value: new T.Color(.6, .6, .6) }, ambJ: { value: new T.Vector3(.7, .7, .7) }, ambS: { value: new T.Vector3(.4, .4, .4) }, vif: { value: 0 } }, m = new T.Mesh(f.geo, new T.ShaderMaterial({ defines: { MAISON: 1, MEUBLE: 1, ...defines }, vertexShader: SOMMET, fragmentShader: PEINT, uniforms: u, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = -4; m.u = u; return m; }
  heure(soir) { const I = this.I, h = soir ? 'soir' : 'jour'; this.u.ref.value = I.ref[h]; I.matieres.forEach((m, i) => { this.u.fv.value[i] = I.force[h][m] || 0; }); const l = c => c.map(x => x ** 2.2); this.u.brume.value.fromArray(I.brume[h] || I.brume.jour); this.u.cielH.value.fromArray(l(I.ciel[h][0])); this.ciel.material.uniforms.h.value.fromArray(I.ciel[h][0]); this.ciel.material.uniforms.b.value.fromArray(I.ciel[h][1]); }
  /* caméra : position, point regardé (repère three), ouverture, courbure du monde autour de z0 */
  placer(p, r, f, K, z0, ratio) { this.oeil.copy(p); this.f = f; this.K = K; commun.courbe.value.set(z0, K); const c = this.cam; c.fov = f; c.aspect = ratio; c.near = .5; c.far = 160; c.position.copy(p); c.lookAt(r); c.updateMatrixWorld(); c.updateProjectionMatrix(); const F = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)), B = new T.Box3(); for (const m of this.mailles) { B.copy(m.boite); const d = Math.max((B.min.z - z0) ** 2, (B.max.z - z0) ** 2) * K; B.min.y -= d; if (B.min.z > z0) B.max.y -= (B.min.z - z0) ** 2 * K; else if (B.max.z < z0) B.max.y -= (B.max.z - z0) ** 2 * K; m.visible = F.intersectsBox(B); } }
  baisse(y) { const [z0, K] = commun.courbe.value.toArray(); return K * (-y - z0) ** 2; }
  versEcran(x, y, z, W, H) { const v = new T.Vector3(x, z - this.baisse(y), -y).project(this.cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; }
  echelle(x, y, H) { return H / (2 * Math.tan(this.f * Math.PI / 360)) / this.oeil.distanceTo(new T.Vector3(x, .8, -y)); }
  versSol(sx, sy) { const o = this.oeil, d = new T.Vector3(sx, sy, .5).unproject(this.cam).sub(o).normalize(); for (let s = .5; s < 140; s += .06) { const y = -(o.z + d.z * s); if (o.y + d.y * s <= -this.baisse(y)) return [o.x + d.x * s, y]; } return null; }
  rendre(scene, W, H, dpr) {
    const R = this.R; if (commun.style.value < .5) { R.setRenderTarget(null); R.render(scene, this.cam); return; }
    const w = Math.round(W * dpr), h = Math.round(H * dpr); if (!this.rt || this.rt.width !== w || this.rt.height !== h) { if (this.rt) { this.rt.depthTexture.dispose(); this.rt.dispose(); } const d = new T.DepthTexture(w, h, T.UnsignedInt248Type); d.format = T.DepthStencilFormat; this.rt = new T.WebGLRenderTarget(w, h, { samples: 4, stencilBuffer: true, depthTexture: d, generateMipmaps: false }); }
    const u = this.post.material.uniforms; u.im.value = this.rt.texture; u.pr.value = this.rt.depthTexture; u.px.value.set(1 / w, 1 / h); u.ep.value = Math.max(1, h / (commun.style.value === 1 ? 900 : 1000)); R.setRenderTarget(this.rt); R.render(scene, this.cam); const n = R.info.render.calls, t = R.info.render.triangles; R.setRenderTarget(null); R.render(this.sp, this.cp); this.compte = [n + 1, t]; }
}
