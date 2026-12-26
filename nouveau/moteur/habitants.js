/* Les habitants : les modèles du jeu actuel, avec leur squelette fabriqué au chargement (repris de town.js), éclairés par la lumière calculée du décor. */
import * as T from './lib/three.module.min.js'; import { GLTFLoader } from './lib/GLTFLoader.js';
import * as MI from './minou.js';
const ld = new GLTFLoader(); ld.register(p => { p.textureLoader = new T.TextureLoader(p.options.manager); return { name: 'images' }; });
/* en ligne, certains hébergeurs refusent les .glb : atelier/publier.sh les range alors en base64 dans personnages/modeles.json */
const paquets = {}, paquet = url => paquets[url] || (paquets[url] = fetch(url).then(r => r.json()));
const pris = {}, brut = url => pris[url] || (pris[url] = document.documentElement.dataset.modeles === 'paquet' ? paquet(url.replace(/modeles\/[^/]*$/, 'modeles.json')).then(p => ld.parseAsync(Uint8Array.from(atob(p[url.split('/').pop()]), c => c.charCodeAt(0)).buffer, '')) : ld.loadAsync(url));
export const commun = { lum: { value: null }, feuille: { value: new T.Vector4() }, forceLum: { value: 1 }, soleil: { value: new T.Vector3() }, expo: { value: 1.12 }, style: { value: 0 }, soir: { value: 0 }, noir: { value: 0 }, trait: { value: 0 }, courbe: { value: new T.Vector2() }, rayon: { value: 1 }, coupe: { value: new T.Vector3() }, ombres: { value: null }, versSoleil: { value: new T.Matrix4() }, solC: { value: new T.Vector3() }, lampes: [], posees: [], bruit: { value: null }, temps: { value: 0 }, dehors: { value: 0 }, ecran: { value: new T.Vector2(1, 1) } };
/* un petit appareil tactile : la carte d'ombre y pèse quatre fois moins */
export const PETIT = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700, CARTE = PETIT ? 2048 : 4096;
/* ombre portée du décor, lue dans la carte dessinée une seule fois par decor.js */
export const OMBRE = `precision highp sampler2DShadow; uniform sampler2DShadow ombres; varying vec4 vS; float ombre(){ vec3 q = vS.xyz*.5 + .5; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 1.; q.z -= .0009; float e = ${PETIT ? '.9' : '1.3'}/${CARTE}., r = 0.; r += texture(ombres, q + vec3(-e, -e*.4, 0.)); r += texture(ombres, q + vec3(e*.4, -e, 0.)); r += texture(ombres, q + vec3(e, e*.4, 0.)); r += texture(ombres, q + vec3(-e*.4, e, 0.)); return r*.25; }`;
/* l'ombre des nuages, qui traverse la place ; pas sur l'affiche, dont les aplats restent francs */
export const NUAGE = 'uniform float temps, dehors; float nuage(vec3 p, float s){ if (dehors < .5 || (s > .5 && s < 1.5)) return 1.; vec2 q = p.xz + temps*vec2(.36, .14); float n = sin(q.x*.21 + 1.7*sin(q.y*.13)) + sin(q.y*.27 - q.x*.11 + 1.3*sin(q.x*.17 + 2.)); return 1. - .38*smoothstep(.35, 1.25, n); }';
/* le monde s'arrondit autour du personnage, comme dans la caméra d'origine ; « coller » : une ombre posée au sol passe un cheveu devant lui sans bouger à l'écran, pour ne jamais clignoter avec les pavés */
export const COURBE = 'uniform vec2 courbe; float courber(float z){ z -= courbe.x; return courbe.y*z*z; } vec4 coller(vec4 v){ v.xyz *= .9985; return v; }';
const SOMMET = `#include <common>
#include <skinning_pars_vertex>
uniform float ombre, bord, pied; uniform vec3 soleil; varying vec2 vU; varying vec3 vN, vP, vL; varying vec4 vS; uniform mat4 versSoleil; ${COURBE}
void main(){ vU = uv;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
transformed += objectNormal * bord;
#include <skinning_vertex>
vec4 w = modelMatrix * vec4(transformed, 1.); vN = normalize(mat3(modelMatrix) * objectNormal); if (ombre > .5) { w.xyz -= soleil * (max(w.y - pied, 0.) / soleil.y); w.y = pied + .036; } vP = w.xyz; vL = position; vS = versSoleil * vec4(w.xyz + vN*.05, 1.); w.y -= courber(w.z); vec4 v = viewMatrix * w; if (ombre > .5) v = coller(v); gl_Position = projectionMatrix * v; }`;
const COULEUR = `${OMBRE} ${NUAGE} uniform sampler2D carte; uniform vec3 soleil, solC, ici, amb, lampe; uniform float expo, style, soir, vif; varying vec2 vU; varying vec3 vN, vP, vL;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); } float lu(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
vec3 neutre(vec3 c){ float m = min(c.r, min(c.g, c.b)); c -= m < .08 ? m - 6.25*m*m : .04; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float q = 1. - .0576 / (p + .24 - .76); c *= q / p; return mix(c, vec3(q), 1. - 1. / (.15*(p - q) + 1.)); }
void main(){ vec3 alb = lin(texture2D(carte, vU).rgb), n = normalize(vN); vec3 v = normalize(cameraPosition - vP); float nl = dot(n, soleil), haut = n.y*.5 + .5, nv = max(dot(n, v), 0.), sh = soir > .5 ? 0. : ombre()*nuage(vP, style); vec3 c;
  if (style > .5 && style < 1.5) { float j = soir > .5 ? smoothstep(.12, .3, lu(ici))*(.55 + .45*smoothstep(-.2, .3, n.y + n.x*.4)) : smoothstep(.02, .08, nl) * smoothstep(.4, .6, sh); vec3 b = pow(alb, vec3(.4545)); float g = lu(b); b = pow(clamp(g + (b - g)*1.3, 0., 1.), vec3(.88));
    vec3 o = mix(vec3(.66,.62,.86), vec3(.46,.44,.76), soir), p = mix(vec3(1.06,1.,.9), vec3(1.,.8,.7), soir); c = b * mix(o, p, j) + vif*.08; gl_FragColor = vec4(c, .9); return; }
  /* peau et laine : lumière douce qui passe un peu derrière, reflet du sol, liseré de ciel */
  vec3 li = amb*mix(.62, 1.12, haut)*mix(vec3(.88, .93, 1.10), vec3(1.), style < .5 && dehors > .5 && soir < .5 ? sh : 1.) + vec3(.045,.035,.025)*(1. - haut) + solC*sh*vec3(max(0., (nl + .22)/1.22), max(0., (nl + .12)/1.12), max(0., (nl + .08)/1.08)); float r = pow(1. - nv, 3.); li += (amb*.55 + solC*sh*.16)*r*(.4 + .6*haut); li *= mix(.78, 1., smoothstep(0., .35, vP.y)); /* le soir, le côté tourné vers les réverbères est chaud, l'autre bleuit */ float la = max(0., dot(n, lampe) + .3)/1.3; li = mix(li, li*mix(vec3(.55,.62,.95), vec3(1.75,1.5,1.2), la) + vec3(.075,.065,.10) + vec3(.30,.17,.08)*la*r, soir); vec3 hv = normalize(v + soleil); li += solC*sh*pow(max(dot(n, hv), 0.), 14.)*.10;
  c = neutre(alb * li * expo * 1.04); c = pow(max(c, 0.), vec3(.4545));
  if (style > 1.5) { float g = lu(c); c = g + (c - g)*1.18; float e = floor(g*7. + .5 + .3*sin(vL.y*9. + vL.x*6. + sin(vL.x*17. + vL.z*13.)*1.3))/7.; c *= mix(1., e/max(g,.05), .28); c += mix(vec3(-.02,0.,.045), vec3(.045,.012,-.04), smoothstep(.15,.75,g)); }
  gl_FragColor = vec4(c + vif*.08, 1.); }`;
const mat = (frag, u, o = {}) => new T.ShaderMaterial({ vertexShader: SOMMET, fragmentShader: frag, uniforms: Object.assign({ ombre: { value: 0 }, bord: { value: 0 }, soleil: commun.soleil, courbe: commun.courbe, versSoleil: commun.versSoleil }, u), ...o });
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function flottants(g) { const D = { Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }; for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], n = a.itemSize, src = a.isInterleavedBufferAttribute ? a.data.array : a.array, o = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) o[i * n + c] = a.getComponent(i, c); g.setAttribute(k, new T.BufferAttribute(o, n)); } }

function squelette(mesh, c, matiere) {
  const g = mesh.geometry.clone(); flottants(g); g.computeBoundingBox(); const bb = g.boundingBox, H = bb.max.y - bb.min.y, y0 = bb.min.y, cx = (bb.min.x + bb.max.x) / 2, p = g.attributes.position, n = p.count;
  const cou = y0 + (c.menton - .02) * H;
  const os = c.os, inf = g.attributes._bras, tq = g.attributes._tete; /* os et influence des bras, calculés par atelier/visages.py ; part de la tête, seulement pour les personnages d'atelier/pate.py */
  /* entrejambe : premier point touché au milieu en montant */
  const te = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide })), rc = new T.Raycaster(); let cr = y0 + .2 * H; for (let f = .03; f < .5; f += .006) { let t = false; for (const e of [-.006, 0, .006]) { rc.set(new T.Vector3(cx + e * H, y0 + f * H, bb.max.z + 1), new T.Vector3(0, 0, -1)); if (rc.intersectObject(te).length) { t = true; break; } } if (t) { if (f > .06) cr = y0 + f * H; break; } }
  let hx = 0, q = 0; for (let i = 0; i < n; i++) if (p.getY(i) < cr - .05 * H) { hx += Math.abs(p.getX(i) - cx); q++; } hx /= Math.max(1, q); const ta = y0 + c.taille * H, hy = cr - .01 * H;
  const te_ = new Float32Array(n), br = new Float32Array(n), ja = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = Math.abs(p.getX(i) - cx), y = p.getY(i); let h = ss(cou - .015 * H, cou + .03 * H, y); if (y < cou + .06 * H) h *= 1 - ss(.12 * H, .16 * H, x); if (tq) h = tq.getX(i); te_[i] = h; br[i] = inf.getX(i) * (1 - h); ja[i] = (1 - ss(cr - .05 * H, cr, y)) * (1 - ss(.14 * H, .16 * H, x)) * (1 - br[i]); }
  const cle = {}, id = new Uint32Array(n), e = 1e4 / H; for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * e) + ',' + Math.round(p.getY(i) * e) + ',' + Math.round(p.getZ(i) * e); id[i] = cle[k] ?? (cle[k] = i); }
  const lisse = (W, f) => { const ix = g.index.array; while (f--) { const s = new Float32Array(n), k = new Uint32Array(n); for (let t = 0; t < ix.length; t += 3) { const u = W[ix[t]] + W[ix[t + 1]] + W[ix[t + 2]]; for (let j = 0; j < 3; j++) { const v = id[ix[t + j]]; s[v] += u; k[v] += 3; } } for (let v = 0; v < n; v++) if (k[id[v]]) W[v] = Math.min(s[id[v]] / k[id[v]], 1 - te_[v]); } }; if (g.index) { lisse(br, 1); lisse(ja, 2); }
  const I = new Uint16Array(n * 4), P = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const x = p.getX(i) - cx, h = te_[i], b = Math.min(br[i], 1 - h), l = Math.min(ja[i], Math.max(0, 1 - h - b)), r = Math.max(0, 1 - h - b - l), av = Math.min(1, inf.getY(i) / Math.max(.001, inf.getX(i))), bu = ss(ta - .05 * H, ta + .05 * H, p.getY(i)), L = [[0, r * (1 - bu)], [1, r * bu], [2, h], [x > 0 ? 3 : 4, b * (1 - av)], [x > 0 ? 7 : 8, b * av], [x > 0 ? 5 : 6, l]].sort((a, b) => b[1] - a[1]).slice(0, 4), t = L.reduce((s, q) => s + q[1], 0) || 1; L.forEach((q, k) => { I[i * 4 + k] = q[0]; P[i * 4 + k] = q[1] / t; }); }
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(P, 4)); if (!g.attributes.normal) g.computeVertexNormals();
  const O = {}; for (const k of ['racine', 'buste', 'tete', 'brasG', 'brasD', 'jambeG', 'jambeD', 'avantG', 'avantD']) O[k] = new T.Bone(); O.buste.position.set(cx, ta, 0); O.tete.position.set(0, cou - ta, 0); const E = os.epaule, C = os.coude; O.brasG.position.set(E[0], y0 + E[1] - ta, E[2]); O.brasD.position.set(-E[0], y0 + E[1] - ta, E[2]); O.avantG.position.set(C[0] - E[0], C[1] - E[1], C[2] - E[2]); O.avantD.position.set(E[0] - C[0], C[1] - E[1], C[2] - E[2]); O.brasG.add(O.avantG); O.brasD.add(O.avantD); O.jambeG.position.set(cx + hx, hy, 0); O.jambeD.position.set(cx - hx, hy, 0); O.racine.add(O.buste, O.jambeG, O.jambeD); O.buste.add(O.tete, O.brasG, O.brasD);
  const sk = new T.SkinnedMesh(g, matiere); sk.frustumCulled = false; sk.add(O.racine); sk.updateMatrixWorld(true); sk.bind(new T.Skeleton([O.racine, O.buste, O.tete, O.brasG, O.brasD, O.jambeG, O.jambeD, O.avantG, O.avantD]));
  return { sk, O, H, bb, os };
}
const OEIL = new T.SphereGeometry(1, 20, 14), REGARD = 'uniform float soir, style; varying vec3 vL, vN; void main(){ vec2 q = vL.xy; float a = smoothstep(.30, .22, length(q - vec2(-.30, .42))), b = smoothstep(.15, .09, length(q - vec2(.30, -.38))); vec3 c = mix(vec3(.10,.065,.055), vec3(.25,.15,.11), smoothstep(-.1, -1., q.y)*.8); c = mix(c, vec3(1.)*mix(1., .85, soir), a + b*.55); gl_FragColor = vec4(c, .5); }';
const GEO_OMBRE = new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
/* l'ombre d'un meuble posé au sol */
export const GEO_MEUBLE = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), matMeuble = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; ' + COURBE + ' void main(){ q = uv*2. - 1.; vec4 w = modelMatrix*vec4(position, 1.); w.y -= courber(w.z); gl_Position = projectionMatrix*coller(viewMatrix*w); }', uniforms: { courbe: commun.courbe }, fragmentShader: 'varying vec2 q; void main(){ vec2 a = smoothstep(vec2(1.), vec2(.55), abs(q)); gl_FragColor = vec4(.10, .06, .07, a.x*a.y*.5); }' });
/* une variante d'un modèle : les couleurs d'une plage de teintes passent à une autre, ou tout prend une seule teinte en gardant ses clairs et ses foncés (« sombre » : seulement les tons plus foncés que cette valeur, pour teindre un costume sans toucher la peau ; « gris » : de 0 à 1, la part de couleur retirée ; « vari » d'un personnage de chapitre, une règle ou une liste de règles) */
function reteindre(im, { de: [d0, d1] = [], vers, vif = 0, clair = 1, sombre = 2, gris = 0, teinte, sature = d0 < 0 ? .55 : .18 }) {
  const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const id = g.getImageData(0, 0, cv.width, cv.height), a = id.data;
  if (teinte) { const t = [1, 3, 5].map(k => parseInt(teinte.slice(k, k + 2), 16)); for (let i = 0; i < a.length; i += 4) { const l = Math.min(1.12, (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 150); for (let c = 0; c < 3; c++) a[i + c] = Math.min(255, t[c] * l); } g.putImageData(id, 0, 0); return cv; }
  for (let i = 0; i < a.length; i += 4) {
    const r = a[i] / 255, v = a[i + 1] / 255, b = a[i + 2] / 255, x = Math.max(r, v, b), d = x - Math.min(r, v, b); if (!d || x < .25 || x > sombre || d / x < sature) continue; let h = 60 * (x === r ? (v - b) / d : x === v ? (b - r) / d + 2 : (r - v) / d + 4); if (h < d0 || h > d1) continue;
    const s = Math.max(d / x * (1 - gris), vif), y = Math.min(1, x * clair), c = k => { const q = (k + vers / 60) % 6; return 255 * (y - y * s * Math.max(0, Math.min(q, 4 - q, 1))); }; a[i] = c(5); a[i + 1] = c(3); a[i + 2] = c(1);
  }
  g.putImageData(id, 0, 0); return cv;
}
export async function habitant(id, c, base) {
  const gl = await brut(base + (c.modele || id) + '.glb'); let mesh = null; gl.scene.updateMatrixWorld(true); gl.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; }); const carte = mesh.material.map.clone(); if (c.vari) carte.source = new T.Source([c.vari].flat().reduce(reteindre, carte.image)); if (c.robe) carte.source = new T.Source(await new T.ImageLoader().loadAsync(`personnages/robes/${c.robe}.jpg`)); carte.colorSpace = T.NoColorSpace; carte.anisotropy = 4; carte.needsUpdate = true;
  const ici = { value: new T.Vector3(.8, .8, .8) }, vif = { value: 0 }, amb = { value: new T.Vector3(.4, .4, .4) }, lampe = { value: new T.Vector3(0, .5, .5) }, u = { carte: { value: carte }, temps: commun.temps, dehors: commun.dehors, ici, amb, lampe, solC: commun.solC, ombres: commun.ombres, vif, expo: commun.expo, style: commun.style, soir: commun.soir }, m = mat(COULEUR, u), G = new T.Group(), M = new T.Group(); G.add(M);
  /* le chat n'a pas de squelette de marche : il reste entier */
  let R = null, corps; if (c.fixe) { const g = mesh.geometry.clone(); flottants(g); g.applyMatrix4(mesh.matrixWorld); if (!g.attributes.normal) g.computeVertexNormals(); g.computeBoundingBox(); corps = new T.Mesh(g, m); corps.frustumCulled = false; R = { sk: corps, bb: g.boundingBox, H: g.boundingBox.max.y - g.boundingBox.min.y }; }
  else { const g = mesh.geometry; mesh.geometry = g.clone(); flottants(mesh.geometry); mesh.geometry.applyMatrix4(mesh.matrixWorld); R = c.minou || c.felin ? MI.squelette(mesh, m) : squelette(mesh, c, m); /* minou : un chat errant (chats.js) ; felin : un chat de l'histoire, à qui l'on parle comme à un habitant */ mesh.geometry = g; corps = R.sk; }
  const k = c.h / R.H; M.scale.setScalar(k); M.add(corps); corps.position.set(-(R.bb.min.x + R.bb.max.x) / 2, -R.bb.min.y, -(R.bb.min.z + R.bb.max.z) / 2);
  const jumeau = (mm, ordre) => { const o = corps.isSkinnedMesh ? new T.SkinnedMesh(corps.geometry, mm) : new T.Mesh(corps.geometry, mm); if (o.isSkinnedMesh) o.bind(corps.skeleton, corps.bindMatrix); o.position.copy(corps.position); o.frustumCulled = false; o.renderOrder = ordre; M.add(o); return o; };
  const op = { value: .4 }, teinte = { value: new T.Color(.16, .13, .26) };
  const om = jumeau(mat('uniform float op; uniform vec3 teinte; void main(){ gl_FragColor = vec4(teinte, op); }', { ombre: { value: 1 }, pied: { value: 0 }, op, teinte }, { transparent: true, depthWrite: false, side: T.DoubleSide, stencilWrite: true, stencilFunc: T.EqualStencilFunc, stencilRef: 0, stencilZPass: T.IncrementStencilOp }), 1);
  const tr = jumeau(mat('void main(){ gl_FragColor = vec4(.12, .10, .26, 1.); }', { bord: { value: .022 / k } }, { side: T.BackSide }), 2); tr.visible = false; corps.renderOrder = 3;
  const rond = new T.Mesh(GEO_OMBRE, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { op: { value: .5 }, teinte, courbe: commun.courbe }, vertexShader: 'varying vec2 q; ' + COURBE + ' void main(){ q = position.xz; vec4 w = modelMatrix * vec4(position, 1.); w.y -= courber(w.z); gl_Position = projectionMatrix * coller(viewMatrix * w); }', fragmentShader: 'varying vec2 q; uniform float op; uniform vec3 teinte; void main(){ float r = 1. - length(q); gl_FragColor = vec4(teinte*.35, op * smoothstep(0., .75, r)); }' })); rond.scale.set(.56, 1, .46); rond.position.y = .034; rond.renderOrder = 1; G.add(rond);
  /* de vrais yeux à la place des yeux peints (effacés par atelier/visages.py) : ils brillent et clignent */
  const yeux = !R.O ? [] : (c.yeux || []).map(([x, y, z, nx, ny, nz, rx, ry]) => { const o = new T.Mesh(OEIL, mat(REGARD, { soir: commun.soir, style: commun.style })), t = R.O.tete, b = R.O.buste; o.position.set(x - b.position.x, y - b.position.y - t.position.y, z).addScaledVector(new T.Vector3(nx, ny, nz), -rx * .3); o.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(nx, ny * .4, nz).normalize()); o.scale.set(rx * 1.1, ry * 1.1, rx * .5); o.ry = ry * 1.1; o.frustumCulled = false; o.renderOrder = 4; t.add(o); return o; });
  return { id, c, G, M, R, yeux, lampe, cil: 1 + Math.random() * 4, ici, amb, vif, om, tr, op, rond, x: 0, y: 0, cap: 0, vit: 0, ph: Math.random() * 6, t: Math.random() * 20, geste: null, parle: 0, regarde: null };
}
/* lecture de la lumière du sol (calculée dans Blender) à l'endroit où se tient l'habitant */
let L = null; export const lireLumiere = (im, feuille, force) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let m = 0; const v = []; for (let i = 0; i < d.length; i += 64) v.push((d[i + 1] / 255) ** 2 * force); v.sort((a, b) => a - b); return { d, w: c.width, h: c.height, f: feuille, k: force, clair: v[Math.floor(v.length * .9)], sombre: v[Math.floor(v.length * .08)] }; };
export function poserLumiere(...a) { L = lireLumiere(...a); }
export function lumiere(x, y, M = L) { const L = M, f = L.f, u = Math.max(0, Math.min(L.w - 1.01, (x - f[0]) / (f[1] - f[0]) * L.w - .5)), v = Math.max(0, Math.min(L.h - 1.01, (f[3] - y) / (f[3] - f[2]) * L.h - .5)), i = u | 0, j = v | 0, a = u - i, b = v - j, o = [0, 0, 0]; for (let c = 0; c < 3; c++) { const g = (X, Y) => (L.d[(Y * L.w + X) * 4 + c] / 255) ** 2 * L.k; o[c] = (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; } return o; }
const borne = (v, m) => Math.max(-m, Math.min(m, v)), tour = a => Math.atan2(Math.sin(a), Math.cos(a));
/* un bras : `angle` le long du corps au repos (jamais dans le corps), balancé en marchant, coude plié ; `s` = 1 à gauche, -1 à droite */
const PLI = new T.Vector3(), Qz = new T.Quaternion(), PENCHE = new T.Quaternion(), HAUT = new T.Vector3(0, 0, 1), DROITE = new T.Vector3(1, 0, 0);
function bras(p, b, a, s, pas, t, w) {
  const o = p.R.os; let angle = o.repos + .05 * w + Math.sin(t * 2.1) * .015, avant = pas * .7 * w - .05, pli = .18 + .35 * w + Math.max(0, -pas) * .3 * w, dehors = -.1; const k = p.bavard = (p.bavard || 0) + ((p.parle > 0 ? 1 : 0) - (p.bavard || 0)) * .06;
  avant -= k * (.22 + Math.sin(t * 3.1) * .1); pli += k * (.75 + Math.sin(t * 4.3) * .28);
  if (s < 0 && p.geste) { const e = ss(0, 1, Math.min(p.geste.t, p.geste.d - p.geste.t) / .3); angle += (1.75 - angle) * e; avant += (-.25 - avant) * e; pli += (.1 - pli) * e; dehors += (.85 + Math.sin(p.t * 12) * .3 - dehors) * e; }
  b.rotation.set(avant, 0, s * (angle - o.angle)); a.quaternion.setFromAxisAngle(PLI.set(-Math.cos(o.angle), -s * Math.sin(o.angle), 0), pli).premultiply(Qz.setFromAxisAngle(HAUT, s * dehors));
}
export function animer(p, dt) {
  p.t += dt; const t = p.t, w = Math.min(1, p.vit / 2.2), O = p.R.O, G = p.G; p.sol = p.sol ?? 0; p.sol += ((commun.sol ? commun.sol.hauteur(p.x, p.y) : 0) - p.sol) * Math.min(1, dt * 14); G.position.set(p.x, p.sol + (p.haut || 0), -p.y); p.om.material.uniforms.pied.value = p.sol; G.rotation.y += tour(p.cap - G.rotation.y) * Math.min(1, dt * 10);
  const l = lumiere(p.x, p.y); if (commun.soir.value) for (const [x, y, z, f] of commun.posees) { const q = f * .6 / (.35 + (x - p.x) ** 2 + (y - p.y) ** 2 + (z - .8) ** 2); l[0] += q; l[1] += q * .62; l[2] += q * .3; } if (commun.noir.value) { const g = (l[0] + l[1] + l[2]) / 3, n = commun.noir.value; [.34, .44, .8].forEach((k, i) => { l[i] += (g * k - l[i]) * n; }); } const s = Math.min(1, dt * 7); ['x', 'y', 'z'].forEach((q, i) => { p.ici.value[q] += (l[i] - p.ici.value[q]) * s; }); const sun = Math.max(0, Math.min(1, (p.ici.value.y - L.sombre) / Math.max(.05, L.clair - L.sombre))), so = commun.soir.value;
  { const c = commun.solC.value, h = commun.soleil.value.y, k = so ? 0 : sun; ['x', 'y', 'z'].forEach(q => { p.amb.value[q] = Math.max(.16, p.ici.value[q] - c[q] * h * k); }); } if (p.yeux.length) { p.cil -= dt; if (p.cil < -.16) p.cil = Math.random() < .2 ? .12 : 1.6 + Math.random() * 3.6; const o = p.cil > 0 ? 1 : Math.max(.09, Math.abs(p.cil + .08) / .08); p.yeux.forEach(y => { y.scale.y = y.ry * o; }); }
  if (so) { let X = 0, Y = .25, Z = .25; for (const [x, y, z] of [...commun.lampes, ...commun.posees]) { const a = x - p.x, b = p.y - y, h = z - .8, q = a * a + b * b + h * h, f = 6 / (q * Math.sqrt(q) + 4); X += a * f; Y += h * f; Z += b * f; } p.lampe.value.set(X, Y, Z).normalize(); }
  p.op.value = (so ? .12 : .46) * sun; p.om.visible = p.op.value > .03; p.rond.material.uniforms.op.value = commun.style.value === 1 ? .35 : so ? .9 : .62; p.tr.visible = commun.style.value === 1; p.vif.value += ((p.surligne ? 1 : 0) - p.vif.value) * Math.min(1, dt * 8);
  if (p.R.minou) return MI.pose(p, dt);
  if (!O) { p.M.scale.y = p.M.scale.x * (1 + Math.sin(t * 2) * .012); return; }
  p.ph += dt * (2.4 + p.vit * 2.9) * (w > .02 ? 1 : 0); const ph = p.ph, br = Math.sin(t * 2.1) * .014, r = 1 - w; O.buste.scale.set(1 + br * .35, 1 + br * .8, 1 + br * .5); O.buste.rotation.set(w * .07, Math.sin(ph) * w * .09, Math.sin(t * .7) * .015 * r);
  let ry = Math.sin(t * .4) * .12 * r, rx = 0; if (p.regarde) { ry = borne(tour(Math.atan2(p.regarde.x - p.x, -(p.regarde.y - p.y)) - G.rotation.y), .7); } if (p.parle > 0) { p.parle -= dt; rx = Math.sin(t * 9) * .06; }
  O.tete.rotation.x += (rx - O.tete.rotation.x) * Math.min(1, dt * 9); O.tete.rotation.y += (ry - O.tete.rotation.y) * Math.min(1, dt * 6); O.tete.rotation.z = Math.sin(t * .9) * .03 * r + Math.sin(ph) * .03 * w;
  O.jambeG.rotation.x = Math.sin(ph) * .62 * w; O.jambeD.rotation.x = -Math.sin(ph) * .62 * w; bras(p, O.brasG, O.avantG, 1, -Math.sin(ph), t, w); bras(p, O.brasD, O.avantD, -1, Math.sin(ph), t + 2, w); p.M.position.y = w * Math.abs(Math.sin(ph)) * .045;
  if (p.pendu) p.pendu.quaternion.copy(p.pendu.parent.getWorldQuaternion(Qz)).invert().multiply(G.quaternion).multiply(PENCHE.setFromAxisAngle(DROITE, Math.sin(ph - .6) * .22 * w));
  if (p.geste && (p.geste.t -= dt) <= 0) p.geste = null;
}
export const saluer = p => { p.geste = { t: 1.6, d: 1.6 }; };

/* ---------- ce qu'un personnage porte ---------- */
/* « paquet » : pendu à la main, ou dans la gueule d'un chat ; « moufles » : aux deux mains. L'objet prend la lumière de celui qui le porte. */
const peint = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; return t; };
const uni = c => peint(4, g => { g.fillStyle = c; g.fillRect(0, 0, 4, 4); }), papier = () => peint(64, g => { g.fillStyle = '#c79a5e'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#b98a4e' : '#d2a86d'; g.fillRect(i * 37 % 64, i * 23 % 64, 5, 1); } g.fillStyle = '#c92f2a'; g.fillRect(27, 0, 10, 64); g.fillRect(0, 27, 64, 10); });
const boule = (r, [x, y, z], [a, b, c] = [1, 1, 1]) => new T.SphereGeometry(r, 16, 12).scale(a, b, c).translate(x, y, z);
/* le bout du bras dans le modèle : son centre, sa grosseur et la direction de l'avant-bras, mesurés sur les sommets que ce bras entraîne */
function main(p, s) {
  const { sk, os, bb } = p.R, a = sk.geometry.attributes, o = s > 0 ? 7 : 8, C = new T.Vector3((bb.min.x + bb.max.x) / 2 + s * os.coude[0], bb.min.y + os.coude[1], os.coude[2]), v = new T.Vector3(), l = []; let loin = 0;
  const d = new T.Vector3(s * (os.coude[0] - os.epaule[0]), os.coude[1] - os.epaule[1], os.coude[2] - os.epaule[2]).normalize(); for (let i = 0; i < a.position.count; i++) if (a.skinIndex.getX(i) === o && a.skinWeight.getX(i) > .6) { v.fromBufferAttribute(a.position, i).sub(C); l.push(v.clone()); loin = Math.max(loin, v.dot(d)); }
  const bout = l.filter(q => q.dot(d) > loin * .6), c = bout.reduce((m, q) => m.add(q), new T.Vector3()).divideScalar(bout.length || 1), r = Math.sqrt(bout.reduce((m, q) => m + v.copy(q).sub(c).addScaledVector(d, -v.dot(d)).lengthSq(), 0) / (bout.length || 1)); return { c, d, r, loin };
}
export function tenir(p, quoi = null) {
  if ((p.tient || null) === quoi) return; for (const o of p.objets || []) { o.parent.remove(o); o.geometry.dispose(); o.material.uniforms.carte.value.dispose(); o.material.dispose(); } p.tient = quoi; p.objets = []; p.pendu = null; if (!quoi) return;
  const { O, H, minou } = p.R, poser = (os, g, carte) => { const o = new T.Mesh(g, mat(COULEUR, { carte: { value: carte }, temps: commun.temps, dehors: commun.dehors, ici: p.ici, amb: p.amb, lampe: p.lampe, solC: commun.solC, ombres: commun.ombres, vif: p.vif, expo: commun.expo, style: commun.style, soir: commun.soir })); o.frustumCulled = false; o.renderOrder = 3; os.add(o); p.objets.push(o); return o; };
  if (quoi === 'paquet') {
    /* k : la même taille dans la main que dans la gueule ; « pendu » : au bout de sa ficelle, il reste droit quand le bras balance */
    const k = minou ? 1 : .62 * H / p.c.h, y = minou ? -.13 : -.3 * k, rouge = () => uni('#c92f2a'), S = new T.Group(); if (minou) { S.position.set(0, .03, .44); minou.O.tete.add(S); } else { const m = main(p, 1); S.position.copy(m.c).addScaledVector(m.d, m.r * .5); O.avantG.add(S); p.pendu = S; }
    const x = minou ? 0 : .05 * k; poser(S, new T.BoxGeometry(.34 * k, .22 * k, .24 * k).translate(x, y, 0), papier()); for (const s of [-1, 1]) poser(S, boule(.055 * k, [x + s * .055 * k, y + .135 * k, 0], [1.3, .8, .7]), rouge()); if (!minou) poser(S, new T.CylinderGeometry(.012 * k, .012 * k, .2 * k, 6).translate(x * .5, -.08 * k, 0), rouge());
  } else if (quoi === 'moufles') for (const s of [1, -1]) {
    const m = main(p, s), os = s > 0 ? O.avantG : O.avantD, tour = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, -1, 0), m.d), r = m.r * 1.36, pose = o => { o.position.copy(m.c); o.quaternion.copy(tour); };
    pose(poser(os, boule(r, [0, -r * .2, 0], [1.05, 1.35, 1.05]), uni('#c92f2a'))); pose(poser(os, boule(r * .42, [-s * r * .2, -r * .1, r * 1.05], [1, 1.5, 1]), uni('#c92f2a'))); pose(poser(os, new T.CylinderGeometry(r * 1.08, r * 1.04, r * .95, 16).translate(0, r * 1.2, 0), uni('#fbf3e4')));
  }
}
