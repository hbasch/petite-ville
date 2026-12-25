/* La tablée : ce qu'une histoire pose sur la place le temps d'une scène, une grande table, ses chaises, ses bougies allumées (modèles : atelier/fete.py, maisons/fete/).
   Dans le déroulé d'un chapitre, « tables » range des listes par nom : [objet, x, y, cap, couleur], ou le nom d'une autre liste à reprendre. « dresse: "nom" », dans une étape ou parmi les pas, montre une liste ; null range tout.
   Une bougie et le paquet se posent sur la nappe. Le soir, les bougies éclairent la table et ceux qui l'entourent. */
import * as T from './lib/three.module.min.js'; import { commun, lumiere, GEO_MEUBLE, matMeuble } from './habitants.js';
const COULEURS = { rouge: '#c4372b', blanc: '#f7f0e2', bleu: '#3d68a6' }, NAPPE = .778, FLAMME = 1.08;
/* autour du milieu de l'objet : les cercles où l'on ne marche pas (écart le long de l'objet, rayon) et la taille de l'ombre au sol */
const PIED = { table: [[-1.05, .4], [-.53, .43], [0, .43], [.53, .43], [1.05, .4]], chaise: [[0, .26]] }, OMBRE = { table: [3.3, 1.45], chaise: [.72, .72] };
let OBJ = null, D = null, M = [], voulu = null; const lampes = { value: [0, 1, 2, 3].map(() => new T.Vector4()) };
export const preparer = decor => { D = decor; return OBJ = OBJ || D.charger('maisons/fete/').then(l => D.objets(l)); };
export function ranger() { voulu = null; for (const m of M.splice(0)) { m.rond?.removeFromParent(); m.removeFromParent(); m.material.dispose(); } commun.posees = []; }
const liste = (tables, nom) => tables[nom].flatMap(o => typeof o === 'string' ? liste(tables, o) : [o]);
/* « ensuite » : ce qu'il faut refaire une fois la table là (le chemin des gens) */
export async function dresser(decor, tables, nom, ensuite) {
  voulu = nom; const o = nom && await preparer(decor); if (voulu !== nom) return; ranger(); voulu = nom;
  for (const [quoi, x, y, cap = 0, couleur] of nom ? liste(tables, nom) : []) {
    const m = D.meuble(o[quoi]); m.quoi = quoi; m.position.set(x, PIED[quoi] ? 0 : NAPPE, -y); m.rotation.y = cap; if (couleur) m.u.teinte.value.set(COULEURS[couleur]); m.u.lam = lampes; D.groupe.add(m); M.push(m);
    if (OMBRE[quoi]) { const r = m.rond = new T.Mesh(GEO_MEUBLE, matMeuble); r.position.set(x, .02, -y); r.rotation.y = cap; r.scale.set(OMBRE[quoi][0], 1, OMBRE[quoi][1]); r.renderOrder = -3; r.frustumCulled = false; D.groupe.add(r); }
  }
  eclairer(); ensuite();
}
export const obstacles = () => M.flatMap(m => (PIED[m.quoi] || []).map(([e, r]) => [m.position.x + Math.cos(m.rotation.y) * e, -m.position.z + Math.sin(m.rotation.y) * e, r]));
/* chaque objet prend la lumière de l'endroit ; quatre lampes au-dessus de la nappe suffisent pour toutes les bougies */
export function eclairer() {
  if (!M.length) return; const b = M.filter(m => m.quoi === 'bougie');
  for (const m of M) { const l = lumiere(m.position.x, -m.position.z).map(v => v * .75); m.u.ambJ.value.fromArray(l); m.u.ambS.value.fromArray(l); }
  lampes.value.forEach((v, i) => { const m = b[Math.round(i * (b.length - 1) / 3)]; if (m) v.set(m.position.x, FLAMME + .12, m.position.z, .16); else v.w = 0; });
  commun.posees = b.map(m => [m.position.x, -m.position.z, FLAMME, .11, .34]);
}
