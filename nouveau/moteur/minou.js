/* Le squelette des chats, ceux qu'on adopte et Misse (personnages/modeles/minou.glb, fait par atelier/chats.py) : un corps, une tête, une queue en deux morceaux et quatre pattes, avec leurs attitudes. */
import * as T from './lib/three.module.min.js';
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* le chat du modèle est debout, tourné vers +z, les pattes posées à y = 0 (mesures en unités du modèle) */
const HANCHE = [0, .34, -.27], OS = { tete: [0, .5, .2], queue: [0, .4, -.45], bout: [0, .68, -.6], avG: [.105, .32, .17], avD: [-.105, .32, .17], arG: [.105, .3, -.31], arD: [-.105, .3, -.31] };
export function squelette(mesh, matiere) {
  const g = mesh.geometry.clone(), p = g.attributes.position, n = p.count, I = new Uint16Array(n * 4), P = new Float32Array(n * 4); g.computeBoundingBox(); if (!g.attributes.normal) g.computeVertexNormals(); const bb = g.boundingBox;
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = ss(-.42, -.5, z) * ss(.3, .38, y), b = q * ss(.6, .74, y), t = ss(.47, .57, y + (z - .2) * .5) * ss(.02, .14, z) * (1 - q), j = ss(.31, .2, y) * (1 - q) * (1 - t), av = z > -.07, r = Math.max(0, 1 - q - t - j);
    [[0, r], [1, t], [2, q - b], [3, b], [x > 0 ? av ? 4 : 6 : av ? 5 : 7, j]].sort((a, b) => b[1] - a[1]).slice(0, 4).forEach(([o, v], k) => { I[i * 4 + k] = o; P[i * 4 + k] = v; }); const s = P[i * 4] + P[i * 4 + 1] + P[i * 4 + 2] + P[i * 4 + 3]; for (let k = 0; k < 4; k++) P[i * 4 + k] /= s;
  }
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(P, 4));
  const O = { racine: new T.Bone(), corps: new T.Bone() }; O.corps.position.fromArray(HANCHE); O.racine.add(O.corps); for (const k in OS) { const b = O[k] = new T.Bone(), a = k.startsWith('ar') ? [0, 0, 0] : k === 'bout' ? OS.queue : HANCHE; b.position.fromArray(OS[k].map((v, i) => v - a[i])); (k.startsWith('ar') ? O.racine : k === 'bout' ? O.queue : O.corps).add(b); }
  const sk = new T.SkinnedMesh(g, matiere); sk.frustumCulled = false; sk.add(O.racine); sk.updateMatrixWorld(true); sk.bind(new T.Skeleton([O.corps, O.tete, O.queue, O.bout, O.avG, O.avD, O.arG, O.arD]));
  return { sk, H: bb.max.y - bb.min.y, bb, minou: { O, v: [0, 0, 0, 0, 0, 0, 0] } };
}
/* [descente, corps, pattes avant, pattes arrière, tête, queue, bout] ; angle positif : vers l'avant et le bas */
const POSES = { debout: [0, 0, 0, 0, 0, 0, 0], assis: [-.17, -.55, .55, -1.3, .42, -.95, -.5], dort: [-.225, .04, -1.45, -1.45, .5, -1.5, -.6], mange: [-.03, .3, -.3, .1, .3, -.1, 0], joue: [-.1, .35, -1, .1, -.2, .2, .3] };
export function pose(p, dt) {
  const { O, v } = p.R.minou, t = p.t, w = Math.min(1, p.vit / 1.2), V = POSES[w > .06 ? 'debout' : p.pose || p.c.pose || 'debout'], e = 1 - Math.exp(-dt * 7); for (let i = 0; i < 7; i++) v[i] += (V[i] - v[i]) * e;
  p.ph += dt * (3 + p.vit * 4.2) * (w > .02 ? 1 : 0); const a = Math.sin(p.ph) * .55 * w, r = 1 - w, dort = p.pose === 'dort' && r, mange = p.pose === 'mange' && r; O.racine.position.y = v[0] + Math.abs(Math.sin(p.ph)) * .02 * w; O.corps.rotation.x = v[1]; O.corps.scale.setScalar(1 + Math.sin(t * (dort ? 1.3 : 2.2)) * (dort ? .022 : .01));
  O.avG.rotation.x = v[2] + a; O.avD.rotation.x = v[2] - a; O.arG.rotation.x = v[3] - a; O.arD.rotation.x = v[3] + a;
  const cible = p.regarde && !mange ? Math.max(-.7, Math.min(.7, Math.atan2(Math.sin(Math.atan2(p.regarde.x - p.x, p.y - p.regarde.y) - p.G.rotation.y), Math.cos(Math.atan2(p.regarde.x - p.x, p.y - p.regarde.y) - p.G.rotation.y)))) : dort ? 0 : Math.sin(t * .5) * .3 * r;
  if (p.parle > 0) p.parle -= dt; O.tete.rotation.x += (v[4] + (p.regarde && !mange ? -.22 : 0) + (mange ? Math.sin(t * 9) * .07 : p.parle > 0 ? Math.sin(t * 8) * .06 : 0) - O.tete.rotation.x) * e; O.tete.rotation.y += (cible - O.tete.rotation.y) * e; O.tete.rotation.z = Math.sin(t * .8) * .05 * (dort ? 0 : 1);
  O.queue.rotation.set(v[5], 0, Math.sin(t * 1.4) * (dort ? .04 : .22)); O.bout.rotation.set(v[6], 0, Math.sin(t * 1.4 - .8) * (dort ? .1 : .4)); p.M.position.y = 0;
}
