/* Ce qui agrandit une ville : les stands devant les magasins, et les quartiers où mènent les chemins qui s'ouvrent au fil de la partie.
   Une ville inscrite dans AVEC a un fichier villes/<ville>/quartiers.json :
   « stands »    [{o, x, y, cap, c, z, r}] des objets de maisons/stands/ (atelier/stands.py) ; c : la couleur de la toile, z : la hauteur du sol (le trottoir, .1, si rien n'est dit), r : un seul rond d'obstacle
   « passages »  [{id, x, y, barriere, apres | activites}] où l'on sort de la place ; fermé avant l'étape « apres » du premier chapitre, ou avant tant d'activités différentes
   « habitants » ceux qui s'ajoutent à l'histoire (« cache » : ils n'entrent que pour une activité)
   « quartiers » {id: {dossier, arrive, retour, sortie, stands, canards, bouchon, fleurs}} ; chaque dossier est une petite ville (ville.json, decor.json, decor.bin), chargée seulement quand on y entre
   Les activités sont dans metiers.js. */
import { json } from './reseau.js'; import * as T from './lib/three.module.min.js'; import { lumiere, GEO_MEUBLE, matMeuble } from './habitants.js'; import * as CH from './chapitre.js'; import * as AC from './achats.js'; import * as ME from './metiers.js';
export const AVEC = ['edimbourg'];
let J = null, C = null, V = null, Q = null, OBJ = null, objets = null, M = [], L = [], n = 0, posee = false;
export const quartier = () => Q, config = () => C, existe = (v, q) => AVEC.includes(v) && !!C?.quartiers[q], dossier = q => C.quartiers[q].dossier;
export async function charger(v) { if (V !== v) { C = AVEC.includes(v) ? await json(`villes/${v}/quartiers.json`) : null; V = v; } await ME.charger(C ? v : null); return C; }
/* les modèles : les mêmes pour la place et les quartiers */
export const preparer = async D => { if (C && !OBJ) OBJ = await (objets = objets || D.charger('maisons/stands/').then(l => D.objets(l))); };
export const gens = q => C && !q ? C.habitants : [], depart = q => C.quartiers[q].arrive;
/* un personnage qui n'a pas encore son modèle porte celui d'un autre, avec d'autres couleurs (langues/metiers, « gens ») */
export function personnages(persos) { const o = {}; for (const [id, g] of Object.entries(C ? ME.gens() : {})) { if (persos[id]) { o[id] = { ...persos[id], modele: persos[id].modele || id, nom: persos[id].nom || g.nom }; continue; } const m = persos[g.modele]; o[id] = { ...m, modele: m.modele || g.modele, nom: g.nom, h: g.h || m.h, vari: g.vari }; } return o; }

/* ---------- poser les objets ---------- */
export function pose({ o, x, y, cap = 0, c, z = .1, r, ombre }) {
  const m = J.D.meuble(OBJ[o]), b = OBJ[o].boite; m.quoi = o; m.r = r; m.position.set(x, z, -y); m.rotation.y = cap; if (c) m.u.teinte.value.set(AC.couleurs()?.[c]?.teinte || c); J.D.groupe.add(m); m.updateMatrixWorld(); M.push(m);
  if (ombre !== 0) { const s = m.rond = new T.Mesh(GEO_MEUBLE, matMeuble); s.position.set(x, z + .02, -y); s.rotation.y = cap; s.scale.set((b.max.x - b.min.x) * 1.15 + .1, 1, Math.min(1.5, b.max.z - b.min.z) * 1.15 + .1); s.renderOrder = -3; s.frustumCulled = false; J.D.groupe.add(s); }
  return m;
}
export function ranger() { for (const m of M.splice(0)) { m.rond?.removeFromParent(); m.removeFromParent(); m.material.dispose(); } L = []; ME.quitter(); Q = null; posee = false; }
export function eclairer() { for (const m of M) { const l = lumiere(m.position.x, -m.position.z - .4).map(v => v * .8); m.u.ambJ.value.fromArray(l); m.u.ambS.value.fromArray(l); } }
export const obstacles = () => M.flatMap(m => m.libre ? [] : m.r ? [[m.position.x, -m.position.z, m.r]] : (m.quoi === 'barriere' ? [-.7, 0, .7] : [-.62, 0, .62]).map(e => [m.position.x + Math.cos(m.rotation.y) * e, -m.position.z + Math.sin(m.rotation.y) * e, m.quoi === 'barriere' ? .25 : .45]));
/* un endroit à qui l'on « parle », sans personnage : une porte, un stand, une fleur, un chemin */
export const endroit = (id, x, y, c) => ({ id, x, y, cap: 0, cap0: 0, vit: 0, parle: 0, endroit: 1, G: new T.Group(), c: { nom: '', h: 1, lieu: 1, ...c } });
/* une fois la ville chargée : « q » le quartier, ou rien pour la place */
export function installer(q, jeu) {
  J = jeu; Q = q || null; if (!C) return; posee = true; n = 0; const c = q ? C.quartiers[q] : C; for (const s of c.stands || []) pose(s);
  if (q) L = [endroit('passage-' + q, ...c.sortie, { passage: q })];
  else for (const p of C.passages) { const e = endroit('passage-' + p.id, p.x, p.y, { passage: p.id }); e.p = p; L.push(e); const [x, y, cap] = p.barriere; e.barriere = pose({ o: 'barriere', x, y, cap, z: 0 }); }
  J.D.ombrer(M.map(m => ({ geo: m.geometry, matrice: m.matrixWorld, centre: m.u.centre.value }))); ME.installer(q, J, L); J.M.hab.push(...L); for (const p of J.M.hab) if (!q && C.habitants.some(h => h.cache && h.id === p.id)) p.cache = true; etat(); eclairer(); J.refaireSol(); nommer();
}
export function nommer() { for (const e of L) if (e.c.passage) e.c.invite = Q ? ME.u('retour') : ouvert(e.p) ? ME.u('vers', { x: ME.nomLieu(e.p.id) }) : ME.u('ferme'); ME.nommer(); }

/* ---------- les chemins ---------- */
export const avance = n => CH.numero(V) > 1 || CH.etapeDe(V, 1) >= n;
const ouvert = p => !!ME.memoire().vu[p.id] || (p.apres != null ? avance(p.apres) : ME.faites() >= p.activites);
function etat() { for (const e of L) if (e.barriere) { const o = ouvert(e.p); e.barriere.visible = e.barriere.rond.visible = !o; e.barriere.libre = o; } }
export async function franchir(e) {
  if (Q) return J.ville(V, true, C.quartiers[Q].retour); const p = e.p; if (!ouvert(p)) return ME.carte(ME.u('ferme_' + p.id, { n: ME.faites() })); ME.memoire().vu[p.id] = 1; AC.sauver(); return J.ville(V, true, null, p.id);
}
export function pas(dt) {
  if (!posee) return; for (const m of M) { if (m.quoi === 'barriere') continue; const [a, b, q] = J.ecran2(m.position.x, -m.position.z), la = q < 1 && a > -.35 && a < 1.35 && b > -.45 && b < 1.6 && !m.cachee; m.visible = la; if (m.rond) m.rond.visible = la; }
  ME.pas(dt); if (J.dlg || ME.occupe() || document.body.classList.contains('debut')) return;
  /* on franchit un chemin ouvert en marchant */
  const m = J.moi, e = L.find(e => e.c.passage && Math.hypot(e.x - m.x, e.y - m.y) < (Q ? .75 : .7)); if (!e) L.sorti = true; else if (L.sorti && m.vit > 1 && (Q || ouvert(e.p))) { L.sorti = false; franchir(e); return; }
  if ((n += dt) < 1.5 || Q || CH.occupe() || document.querySelector('#recit')) return; n = 0; const vu = ME.memoire().vu, o = L.find(e => e.p && ouvert(e.p) && !vu[e.p.id]);
  if (avance(3) && !vu.nouveau) { vu.nouveau = 1; AC.sauver(); ME.nommer(); ME.carte(ME.u('nouveau')); } else if (o) { vu[o.p.id] = 1; AC.sauver(); etat(); J.refaireSol(); nommer(); ME.carte(ME.u('ouvert_' + o.p.id)); }
}
