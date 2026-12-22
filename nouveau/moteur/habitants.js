/* Les habitants : les modèles du jeu actuel, avec leur squelette fabriqué au chargement (repris de town.js), éclairés par la lumière calculée du décor. */
import * as T from './lib/three.module.min.js'; import { GLTFLoader } from './lib/GLTFLoader.js';
const ld = new GLTFLoader(); ld.register(p => { p.textureLoader = new T.TextureLoader(p.options.manager); return { name: 'images' }; });
/* en ligne, certains hébergeurs refusent les .glb : atelier/publier.sh les range alors en base64 dans personnages/modeles.json */
const paquets = {}, paquet = url => paquets[url] || (paquets[url] = fetch(url).then(r => r.json()));
const pris = {}, brut = url => pris[url] || (pris[url] = document.documentElement.dataset.modeles === 'paquet' ? paquet(url.replace(/modeles\/[^/]*$/, 'modeles.json')).then(p => ld.parseAsync(Uint8Array.from(atob(p[url.split('/').pop()]), c => c.charCodeAt(0)).buffer, '')) : ld.loadAsync(url));
export const commun = { lum: { value: null }, feuille: { value: new T.Vector4() }, forceLum: { value: 1 }, soleil: { value: new T.Vector3() }, expo: { value: 1.12 }, style: { value: 0 }, soir: { value: 0 }, trait: { value: 0 } };
const SOMMET = `#include <common>
#include <skinning_pars_vertex>
uniform float ombre, bord; uniform vec3 soleil; varying vec2 vU; varying vec3 vN, vP;
void main(){ vU = uv;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
transformed += objectNormal * bord;
#include <skinning_vertex>
vec4 w = modelMatrix * vec4(transformed, 1.); vN = normalize(mat3(modelMatrix) * objectNormal); if (ombre > .5) { w.xyz -= soleil * (max(w.y, 0.) / soleil.y); w.y = .02; } vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const COULEUR = `uniform sampler2D carte; uniform vec3 soleil, ici; uniform float expo, style, soir, vif; varying vec2 vU; varying vec3 vN, vP;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); } float lu(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
vec3 neutre(vec3 c){ float m = min(c.r, min(c.g, c.b)); c -= m < .08 ? m - 6.25*m*m : .04; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float q = 1. - .0576 / (p + .24 - .76); c *= q / p; return mix(c, vec3(q), 1. - 1. / (.15*(p - q) + 1.)); }
void main(){ vec3 alb = lin(texture2D(carte, vU).rgb), n = normalize(vN); float nl = dot(n, soleil), haut = n.y*.5 + .5; vec3 c;
  if (style > .5 && style < 1.5) { float j = smoothstep(.02, .08, nl) * smoothstep(.36, .5, lu(ici)); vec3 b = pow(alb, vec3(.4545)); float g = lu(b); b = pow(clamp(g + (b - g)*1.3, 0., 1.), vec3(.88));
    vec3 o = mix(vec3(.66,.62,.86), vec3(.46,.44,.76), soir), p = mix(vec3(1.06,1.,.9), vec3(1.,.8,.7), soir); c = b * mix(o, p, j) + vif*.08; gl_FragColor = vec4(c, 1.); return; }
  float w = max(0., nl*.8 + .2); vec3 li = ici * mix(.5 + .85*w, .75 + .5*w, soir) * mix(.72, 1.08, haut); float r = pow(1. - max(0., n.z), 3.); li += ici * r * .35 + vec3(.10,.09,.12)*mix(.6, 1., soir);
  c = neutre(alb * li * expo * mix(1.15, 1.35, soir)); c = pow(max(c, 0.), vec3(.4545));
  if (style > 1.5) { float g = lu(c); c = g + (c - g)*1.18; float e = floor(g*7. + .5 + .35*sin(vP.y*38. + vP.x*21.))/7.; c *= mix(1., e/max(g,.05), .5); c += mix(vec3(-.02,0.,.045), vec3(.045,.012,-.04), smoothstep(.15,.75,g)); }
  gl_FragColor = vec4(c + vif*.08, 1.); }`;
const mat = (frag, u, o = {}) => new T.ShaderMaterial({ vertexShader: SOMMET, fragmentShader: frag, uniforms: Object.assign({ ombre: { value: 0 }, bord: { value: 0 }, soleil: commun.soleil }, u), ...o });
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function flottants(g) { const D = { Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }; for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], n = a.itemSize, src = a.isInterleavedBufferAttribute ? a.data.array : a.array, o = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) o[i * n + c] = a.getComponent(i, c); g.setAttribute(k, new T.BufferAttribute(o, n)); } }

function squelette(mesh, c, matiere) {
  const g = mesh.geometry.clone(); flottants(g); g.computeBoundingBox(); const bb = g.boundingBox, H = bb.max.y - bb.min.y, y0 = bb.min.y, cx = (bb.min.x + bb.max.x) / 2, p = g.attributes.position, n = p.count;
  const cou = y0 + (c.menton - .02) * H, A = c.bras, sx = A.x * H, sy = y0 + A.y * H, ay = y0 + A.ay * H;
  /* doigts rentrés dans une main ronde */
  let m = 0; for (let i = 0; i < n; i++) if (p.getY(i) < y0 + .5 * H) m = Math.max(m, Math.abs(p.getX(i) - cx)); const mx = c.poignet ? c.poignet * H : m - .081 * H, mr = (c.main || .03) * H, pa = [new T.Vector3(), new T.Vector3()], nb = [0, 0];
  for (let i = 0; i < n; i++) { const x = p.getX(i) - cx, a = Math.abs(x); if (a > mx && a < mx + .035 * H && p.getY(i) < y0 + .5 * H) { const k = x > 0 ? 0 : 1; pa[k].add(new T.Vector3().fromBufferAttribute(p, i)); nb[k]++; } } pa.forEach((q, k) => q.multiplyScalar(1 / Math.max(1, nb[k])));
  let pres = -1, dm = 1e9; for (let i = 0; i < n; i++) { const x = p.getX(i) - cx, a = Math.abs(x); if (a < mx || p.getY(i) > y0 + .5 * H) continue; const k = x > 0 ? 0 : 1, d = pa[k].distanceTo(new T.Vector3().fromBufferAttribute(p, i)); if (d < dm) { dm = d; pres = i; } const w = ss(mx, mx + .008 * H, a), tx = cx + (k ? -1 : 1) * (mx + mr * .5); p.setXYZ(i, p.getX(i) + (tx - p.getX(i)) * w, p.getY(i) + (pa[k].y - p.getY(i)) * w, p.getZ(i) + (pa[k].z - p.getZ(i)) * w); }
  /* entrejambe : premier point touché au milieu en montant */
  const te = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide })), rc = new T.Raycaster(); let cr = y0 + .2 * H; for (let f = .03; f < .5; f += .006) { let t = false; for (const e of [-.006, 0, .006]) { rc.set(new T.Vector3(cx + e * H, y0 + f * H, bb.max.z + 1), new T.Vector3(0, 0, -1)); if (rc.intersectObject(te).length) { t = true; break; } } if (t) { if (f > .06) cr = y0 + f * H; break; } }
  let hx = 0, q = 0; for (let i = 0; i < n; i++) if (p.getY(i) < cr - .05 * H) { hx += Math.abs(p.getX(i) - cx); q++; } hx /= Math.max(1, q); const ta = y0 + c.taille * H, hy = cr - .01 * H;
  const te_ = new Float32Array(n), br = new Float32Array(n), ja = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = Math.abs(p.getX(i) - cx), y = p.getY(i); let h = ss(cou - .015 * H, cou + .03 * H, y); if (y < cou + .06 * H) h *= 1 - ss(.12 * H, .16 * H, x); const xt = sx + Math.max(0, ay - y) * .6; te_[i] = h; br[i] = ss(xt, xt + .04 * H, x) * (1 - ss(sy, sy + .04 * H, y)) * (1 - h); ja[i] = (1 - ss(cr - .05 * H, cr, y)) * (1 - ss(.14 * H, .16 * H, x)) * (1 - br[i]); }
  const cle = {}, id = new Uint32Array(n), e = 1e4 / H; for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * e) + ',' + Math.round(p.getY(i) * e) + ',' + Math.round(p.getZ(i) * e); id[i] = cle[k] ?? (cle[k] = i); }
  const lisse = (W, f) => { const ix = g.index.array; while (f--) { const s = new Float32Array(n), k = new Uint32Array(n); for (let t = 0; t < ix.length; t += 3) { const u = W[ix[t]] + W[ix[t + 1]] + W[ix[t + 2]]; for (let j = 0; j < 3; j++) { const v = id[ix[t + j]]; s[v] += u; k[v] += 3; } } for (let v = 0; v < n; v++) if (k[id[v]]) W[v] = Math.min(s[id[v]] / k[id[v]], 1 - te_[v]); } }; if (g.index) { lisse(br, 4); lisse(ja, 2); }
  const I = new Uint16Array(n * 4), P = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const x = p.getX(i) - cx, h = te_[i], b = Math.min(br[i], 1 - h), l = Math.min(ja[i], Math.max(0, 1 - h - b)), r = Math.max(0, 1 - h - b - l), bu = ss(ta - .05 * H, ta + .05 * H, p.getY(i)), L = [[0, r * (1 - bu)], [1, r * bu], [2, h], [x > 0 ? 3 : 4, b], [x > 0 ? 5 : 6, l]].sort((a, b) => b[1] - a[1]).slice(0, 4), t = L.reduce((s, q) => s + q[1], 0) || 1; L.forEach((q, k) => { I[i * 4 + k] = q[0]; P[i * 4 + k] = q[1] / t; }); }
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(P, 4)); if (!g.attributes.normal) g.computeVertexNormals();
  const O = {}; for (const k of ['racine', 'buste', 'tete', 'brasG', 'brasD', 'jambeG', 'jambeD']) O[k] = new T.Bone(); O.buste.position.set(cx, ta, 0); O.tete.position.set(0, cou - ta, 0); O.brasG.position.set(sx - cx, sy - ta, 0); O.brasD.position.set(-sx - cx, sy - ta, 0); O.jambeG.position.set(cx + hx, hy, 0); O.jambeD.position.set(cx - hx, hy, 0); O.racine.add(O.buste, O.jambeG, O.jambeD); O.buste.add(O.tete, O.brasG, O.brasD);
  const sk = new T.SkinnedMesh(g, matiere); sk.frustumCulled = false; sk.add(O.racine); sk.updateMatrixWorld(true); sk.bind(new T.Skeleton([O.racine, O.buste, O.tete, O.brasG, O.brasD, O.jambeG, O.jambeD]));
  /* couleur de la peau lue sous la paume, pour la main ronde (même matière : ses UV pointent toutes sur ce pixel) */
  const uv = g.attributes.uv, mains = [[O.brasG, 0, 1], [O.brasD, 1, -1]].map(([os, k, s]) => { const G = new T.SphereGeometry(1, 12, 9), U = G.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, uv.getX(pres), uv.getY(pres)); const o = new T.Mesh(G, matiere); o.scale.set(mr * .85, mr * 1.15, mr * .8); o.position.set(cx + s * (mx + mr * .45) - s * sx, pa[k].y + mr * .45 - sy, pa[k].z); o.frustumCulled = false; os.add(o); return o; });
  return { sk, O, H, bb, mains };
}
const GEO_OMBRE = new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
export async function habitant(id, c, base) {
  const gl = await brut(base + (c.modele || id) + '.glb'); let mesh = null; gl.scene.updateMatrixWorld(true); gl.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; }); const carte = mesh.material.map.clone(); carte.colorSpace = T.NoColorSpace; carte.anisotropy = 4; carte.needsUpdate = true;
  const ici = { value: new T.Vector3(.8, .8, .8) }, vif = { value: 0 }, u = { carte: { value: carte }, ici, vif, expo: commun.expo, style: commun.style, soir: commun.soir }, m = mat(COULEUR, u), G = new T.Group(), M = new T.Group(); G.add(M);
  /* le chat n'a pas de squelette de marche : il reste entier */
  let R = null, corps; if (c.fixe) { const g = mesh.geometry.clone(); flottants(g); g.applyMatrix4(mesh.matrixWorld); if (!g.attributes.normal) g.computeVertexNormals(); g.computeBoundingBox(); corps = new T.Mesh(g, m); corps.frustumCulled = false; R = { sk: corps, bb: g.boundingBox, H: g.boundingBox.max.y - g.boundingBox.min.y, mains: [] }; }
  else { const g = mesh.geometry; mesh.geometry = g.clone(); flottants(mesh.geometry); mesh.geometry.applyMatrix4(mesh.matrixWorld); R = squelette(mesh, c, m); mesh.geometry = g; corps = R.sk; }
  const k = c.h / R.H; M.scale.setScalar(k); M.add(corps); corps.position.set(-(R.bb.min.x + R.bb.max.x) / 2, -R.bb.min.y, -(R.bb.min.z + R.bb.max.z) / 2);
  const jumeau = (mm, ordre) => { const o = corps.isSkinnedMesh ? new T.SkinnedMesh(corps.geometry, mm) : new T.Mesh(corps.geometry, mm); if (o.isSkinnedMesh) o.bind(corps.skeleton, corps.bindMatrix); o.position.copy(corps.position); o.frustumCulled = false; o.renderOrder = ordre; M.add(o); return o; };
  const op = { value: .4 }, teinte = { value: new T.Color(.16, .13, .26) };
  const om = jumeau(mat('uniform float op; uniform vec3 teinte; void main(){ gl_FragColor = vec4(teinte, op); }', { ombre: { value: 1 }, op, teinte }, { transparent: true, depthWrite: false, side: T.DoubleSide, stencilWrite: true, stencilFunc: T.EqualStencilFunc, stencilRef: 0, stencilZPass: T.IncrementStencilOp }), 1);
  const tr = jumeau(mat('void main(){ gl_FragColor = vec4(.12, .10, .26, 1.); }', { bord: { value: .022 / k } }, { side: T.BackSide }), 2); tr.visible = false; corps.renderOrder = 3;
  const rond = new T.Mesh(GEO_OMBRE, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { op: { value: .5 }, teinte }, vertexShader: 'varying vec2 q; void main(){ q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 q; uniform float op; uniform vec3 teinte; void main(){ float r = 1. - length(q); gl_FragColor = vec4(teinte, op * r * r * (3. - 2.*r)); }' })); rond.scale.set(.42 * (c.fixe ? 1.0 : 1), 1, .36); rond.position.y = .015; rond.renderOrder = 1; G.add(rond);
  return { id, c, G, M, R, ici, vif, om, tr, op, rond, x: 0, y: 0, cap: 0, vit: 0, ph: Math.random() * 6, t: Math.random() * 20, geste: null, parle: 0, regarde: null };
}
/* lecture de la lumière du sol (calculée dans Blender) à l'endroit où se tient l'habitant */
let L = null; export function poserLumiere(im, feuille, force) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let m = 0; const v = []; for (let i = 0; i < d.length; i += 64) v.push((d[i + 1] / 255) ** 2 * force); v.sort((a, b) => a - b); L = { d, w: c.width, h: c.height, f: feuille, k: force, clair: v[Math.floor(v.length * .9)], sombre: v[Math.floor(v.length * .08)] }; }
function lumiere(x, y) { const f = L.f, u = Math.max(0, Math.min(L.w - 1.01, (x - f[0]) / (f[1] - f[0]) * L.w - .5)), v = Math.max(0, Math.min(L.h - 1.01, (f[3] - y) / (f[3] - f[2]) * L.h - .5)), i = u | 0, j = v | 0, a = u - i, b = v - j, o = [0, 0, 0]; for (let c = 0; c < 3; c++) { const g = (X, Y) => (L.d[(Y * L.w + X) * 4 + c] / 255) ** 2 * L.k; o[c] = (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; } return o; }
const borne = (v, m) => Math.max(-m, Math.min(m, v)), tour = a => Math.atan2(Math.sin(a), Math.cos(a));
export function animer(p, dt) {
  p.t += dt; const t = p.t, w = Math.min(1, p.vit / 2.2), O = p.R.O, G = p.G; G.position.set(p.x, 0, -p.y); G.rotation.y += tour(p.cap - G.rotation.y) * Math.min(1, dt * 10);
  const l = lumiere(p.x, p.y), s = Math.min(1, dt * 7); ['x', 'y', 'z'].forEach((q, i) => { p.ici.value[q] += (l[i] - p.ici.value[q]) * s; }); const sun = Math.max(0, Math.min(1, (p.ici.value.y - L.sombre) / Math.max(.05, L.clair - L.sombre))), so = commun.soir.value;
  p.op.value = (so ? .12 : .46) * sun; p.om.visible = p.op.value > .03; p.rond.material.uniforms.op.value = commun.style.value === 1 ? .35 : .6; p.tr.visible = commun.style.value === 1; p.vif.value += ((p.surligne ? 1 : 0) - p.vif.value) * Math.min(1, dt * 8);
  if (!O) { p.M.scale.y = p.M.scale.x * (1 + Math.sin(t * 2) * .012); return; }
  p.ph += dt * (2.4 + p.vit * 2.9) * (w > .02 ? 1 : 0); const ph = p.ph, br = Math.sin(t * 2.1) * .014, r = 1 - w; O.buste.scale.set(1 + br * .35, 1 + br * .8, 1 + br * .5); O.buste.rotation.set(w * .07, Math.sin(ph) * w * .09, Math.sin(t * .7) * .015 * r);
  let ry = Math.sin(t * .4) * .12 * r, rx = 0; if (p.regarde) { ry = borne(tour(Math.atan2(p.regarde.x - p.x, -(p.regarde.y - p.y)) - G.rotation.y), .7); } if (p.parle > 0) { p.parle -= dt; rx = Math.sin(t * 9) * .06; }
  O.tete.rotation.x += (rx - O.tete.rotation.x) * Math.min(1, dt * 9); O.tete.rotation.y += (ry - O.tete.rotation.y) * Math.min(1, dt * 6); O.tete.rotation.z = Math.sin(t * .9) * .03 * r + Math.sin(ph) * .03 * w;
  O.jambeG.rotation.x = Math.sin(ph) * .62 * w; O.jambeD.rotation.x = -Math.sin(ph) * .62 * w; const dn = .5 + r * .22 + Math.sin(t * 2.1) * .025 * r, pa = p.parle > 0 ? 1 : 0;
  O.brasG.rotation.set(-Math.sin(ph) * .75 * w - .07 * r - pa * (.35 + Math.sin(t * 6) * .25), 0, -dn); O.brasD.rotation.set(Math.sin(ph) * .75 * w - .07 * r - pa * (.35 + Math.sin(t * 5 + 2) * .25), 0, dn); p.M.position.y = w * Math.abs(Math.sin(ph)) * .045;
  if (p.geste && (p.geste.t -= dt) > 0) { const e = Math.min(1, p.geste.t / .3, (p.geste.d - p.geste.t) / .3); O.brasD.rotation.x += (-.35 - O.brasD.rotation.x) * e; O.brasD.rotation.z += (-2.35 + Math.sin(t * 13) * .28 - O.brasD.rotation.z) * e; }
}
export const saluer = p => { p.geste = { t: 1.6, d: 1.6 }; };
