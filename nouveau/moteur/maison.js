/* La maison du joueur : on y entre depuis la ville, on la meuble et on y cultive.
   Décor et plan de la pièce : maisons/<ville>/ (decor.bin et plan.json). Meubles et plantes : maisons/meubles/ (atelier/meubles.py). Textes : langues/maison/<ville>.json et interface.json.
   Les meubles se gagnent dans l'histoire (pas {maison} d'un chapitre, gardés dans « chatter_maison ») ; on les retrouve ici, à placer, avec la mission et la phrase qui les ont fait gagner.
   Le reste vient du potager (l'hôte échange les récoltes) et du jeu de Maya.
   Arroser, c'est réviser : chaque plante porte quelques mots, à redire le jour même puis 1, 3, 7 et 14 jours après. Rien ne meurt jamais. */
import * as T from './lib/three.module.min.js'; import { lireImage } from './decor.js'; import { commun, lireLumiere, lumiere, COURBE } from './habitants.js'; import * as IU from './interface.js'; import * as CH from './chapitre.js'; import * as AC from './achats.js';
const $ = s => document.querySelector(s), json = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };
const el = (nom, o = {}, ...enfants) => { const e = Object.assign(document.createElement(nom), o); e.append(...enfants); return e; };
const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
/* les villes qui ont une maison : l'endroit de la place d'où l'on y entre, et l'étape de l'histoire à partir de laquelle on y est logé */
export const MAISONS = {
  edimbourg: { porte: ["Tom's Bakery", 1.25, -1], ouvre: 2, /* « suite » : à partir de cette étape d'un chapitre, on habite ailleurs, avec ses meubles */ suite: { ch: 2, etape: 15, dossier: 'arthur', porte: [null, -.4, 6.6] }, debut: [{ o: 'lit', x: -4, y: 3.9, r: 0, c: 'blue' }, { o: 'coffre', x: -4, y: 2.45, r: 0, c: 'green' }] },
  coyoacan: { porte: ['Fonda Lupita', .9, -1], ouvre: 4, debut: [] }, paris: { porte: ['GALERIE', -2, -1], ouvre: 3, debut: [] }
};
const etape = v => CH.etapeDe(v, CH.numero(v));
/* une étape [chapitre, étape] est-elle derrière nous ? « apres » (langues/maison) change alors des textes, « chat » (plan.json) fait venir le chat de l'histoire */
const passee = (v, des) => !des || CH.etapeDe(v, des[0]) >= des[1] || CH.numero(v) > des[0], fondre = (a, b) => b && typeof b === 'object' && !Array.isArray(b) ? { ...a, ...Object.fromEntries(Object.entries(b).map(([k, x]) => [k, fondre(a?.[k], x)])) } : b;
export const logement = v => { const m = MAISONS[v], s = m?.suite; return m && { dossier: v, ...m, ...(s && (CH.etapeDe(v, s.ch) >= s.etape || CH.numero(v) > s.ch) ? s : {}) }; };
export const ouverte = v => !!MAISONS[v] && (CH.numero(v) > 1 || etape(v) >= MAISONS[v].ouvre || !!lire('chatter_chezmoi_' + v, null));
/* combien d'objets gagnés attendent d'être placés */
export const enAttente = v => { const s = lire('chatter_chezmoi_' + v, null), l = (s?.poses || MAISONS[v].debut).map(p => p.o); return (lire('chatter_maison', {})[v] || []).filter(o => F[o] && !l.includes(o)).length; };

/* ---------- les meubles : largeur, profondeur, hauteur ; « pose » : sol, tapis, dessus (se met sur un meuble) ou mur ; « plateau » : hauteur où poser ; « teint » : on choisit la couleur ---------- */
const F = {
  lit: { l: 1.15, p: 2, h: 1.1, teint: 1 }, table: { l: 1.5, p: .95, h: .75, plateau: .722 }, chaise: { l: .5, p: .5, h: 1, teint: 1 }, fauteuil: { l: .95, p: .85, h: 1, teint: 1 }, tabouret: { l: .45, p: .45, h: .48, plateau: .474, teint: 1 },
  lampe: { dos: 1, l: .5, p: .5, h: 1.55, teint: 1, eclaire: 1.2 }, tapis: { l: 2.1, p: 1.42, h: .03, pose: 'tapis', teint: 1 }, bibliotheque: { dos: 1, l: 1.5, p: .44, h: 1.7, plateau: 1.692 }, coffre: { l: .98, p: .5, h: .6, plateau: .572, teint: 1 }, armoire: { dos: 1, l: 1.42, p: .54, h: 1.87, teint: 1 },
  plante: { dos: 1, l: .5, p: .5, h: 1.1, teint: 1 }, sac: { l: .48, p: .48, h: .62 }, brosse: { l: .18, p: .18, h: .25, pose: 'dessus', teint: 1 }, theiere: { l: .46, p: .36, h: .28, pose: 'dessus', teint: 1 }, radio: { l: .44, p: .24, h: .3, pose: 'dessus', teint: 1 },
  cobija: { l: 2.05, p: 1.17, h: .03, pose: 'tapis', teint: 1 }, cle: { l: .34, p: .1, h: .44, pose: 'mur', teint: 1 }, horloge: { l: .46, p: .1, h: .46, pose: 'mur', teint: 1 }, tableau: { l: .86, p: .1, h: .62, pose: 'mur' }, miroir: { l: .52, p: .1, h: .74, pose: 'mur', teint: 1 }, marmite: { l: .44, p: .38, h: .3, pose: 'dessus', teint: 1 }, panier: { l: .4, p: .4, h: .4, pose: 'dessus' }, vase: { l: .24, p: .24, h: .5, pose: 'dessus', teint: 1 },
  portemanteau: { dos: 1, l: .55, p: .55, h: 1.75, teint: 1 }, rosier: { dos: 1, l: .55, p: .55, h: 1.1 }, couchette: { l: .72, p: .56, h: .25, teint: 1 }, echiquier: { l: .66, p: .66, h: .8 }, magnetophone: { l: .46, p: .36, h: .2, pose: 'dessus', teint: 1 }, cadre: { l: .46, p: .1, h: .58, pose: 'mur' },
  guitare: { dos: 1, l: .5, p: .4, h: 1.35, teint: 1 }, molcajete: { l: .4, p: .4, h: .33, pose: 'dessus' }, gramophone: { dos: 1, l: .62, p: .62, h: 1.45, teint: 1 }, chevalet: { dos: 1, l: .9, p: .6, h: 1.65 }, papel: { l: 1.66, p: .1, h: .4, pose: 'mur' }, guirlande: { l: 1.66, p: .1, h: .34, pose: 'mur', eclaire: .15 }, fanions: { l: 1.66, p: .1, h: .36, pose: 'mur' },
  ofrenda: { dos: 1, l: 1.32, p: .84, h: 1.65, eclaire: .95 }, tonneau: { l: .64, p: .64, h: .84, plateau: .824 }, cornemuse: { l: .7, p: .36, h: .85, pose: 'dessus' }, piano: { dos: 1, l: 1.5, p: 1.1, h: 1.2 }, mer: { l: 1.3, p: .1, h: .86, pose: 'mur' },
  /* ce qui s'achète dans les magasins de la place */ ...Object.fromEntries(Object.entries(AC.CATALOGUE).filter(([, c]) => c.f).map(([o, c]) => [o, { teint: c.teint && 1, ...c.f }]))
};
/* la couleur d'un objet quand on vient de le gagner ; on la change ensuite sur sa fiche */
const COULEUR = { tabouret: 'yellow', chaise: 'blue', fauteuil: 'green', lampe: 'yellow', tapis: 'red', armoire: 'brown', plante: 'pink', brosse: 'blue', theiere: 'red', radio: 'red', horloge: 'brown', miroir: 'yellow', marmite: 'red', vase: 'purple', lit: 'blue', coffre: 'green', cobija: 'red', cle: 'blue', portemanteau: 'yellow', couchette: 'red', magnetophone: 'green', guitare: 'yellow', gramophone: 'yellow', ...Object.fromEntries(Object.entries(AC.CATALOGUE).filter(([, c]) => c.f && c.teint).map(([o, c]) => [o, c.teint])) };
/* le plan de la pièce (maisons/<ville>/plan.json) : zones où poser, endroits à laisser libres [x0, x1, y0, y1] */
let PLAN = null, PRIS = [], BACS = []; const PAS = .125, debut = () => MAISONS[V].debut;
const plafond = x => { const l = PLAN.plafond, i = Math.max(1, l.findIndex(q => q[0] >= x)), [a, b] = [l[i - 1], l[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };

let J = null, V = null, X = null, U = null, S = null, OBJ = null, Lj = null, Ls = null, G = null, M3 = [], P3 = [], choisi = null, prise = null, rompre = null, gouttes = [], cherche = null, mots = null; const ARRET = Symbol('fermé'), images = {}; let GAINS = {}, histoire = [], CHAP = 1;
export const actif = () => !!V, occupe = () => !!$('#recit') || !!prise;
const u = () => U[J.E.aide], niveau = () => lire('chatter_niveau', 0) ? 1 : 0, aide = t => J.E.aide === X.langue ? '' : t[1 + X.aides.indexOf(J.E.aide)] ?? t[1], ligne = t => [t[0], aide(t)];
const sauver = () => garder('chatter_chezmoi_' + V, { poses: S.poses, couleurs: S.couleurs, jardin: S.jardin, recolte: S.recolte, decal: S.decal, phrase: S.phrase, graines: S.graines, dossier: S.dossier });
const possede = () => (lire('chatter_maison', {})[V] || []).filter(o => F[o]), aPlacer = () => possede().filter(o => !S.poses.some(p => p.o === o)), ajouter = o => { const m = lire('chatter_maison', {}); m[V] = [...new Set([...(m[V] || []), o])]; garder('chatter_maison', m); };
/* ce que l'histoire donne : pour chaque objet, l'étape, son but et la dernière phrase dite avant de le recevoir (les phrases au choix ne comptent pas : on ne sait plus laquelle a été dite) */
function gains(h, t, ch) { const G = {}; h.etapes.forEach((e, n) => { const lit = (l, dit) => { for (const s of l) { if (typeof s === 'string') { if (t.repliques[s]?.qui === 'joueur') dit = t.repliques[s].niveaux; } else if (Array.isArray(s)) lit(s, dit); else if (s?.maison) { if (F[s.maison] && !G[s.maison]) G[s.maison] = { ch, n, but: e.but, dit, don: s.recit }; } else if (s) { if (typeof s.dis === 'string') dit = t.repliques[s.dis]?.niveaux || dit; for (const k of ['choix', 'alors', 'sinon', 'voies']) if (Array.isArray(s[k])) lit(s[k], dit); } } return dit; }; lit(e.suite, null); }); return G; }
const trad = o => o[J.E.aide] ?? o.en ?? Object.values(o)[0], aGagner = () => Object.keys(GAINS).filter(o => !possede().includes(o)), /* d'abord ce que donne le chapitre en cours */ rang = o => (GAINS[o].ch === CHAP ? 0 : 1e3 * GAINS[o].ch) + GAINS[o].n, prochain = () => aGagner().sort((a, b) => rang(a) - rang(b))[0], enCours = () => { const o = prochain(); return o && GAINS[o].ch === CHAP && GAINS[o].n > etape(V) ? histoire[etape(V)].but : o && GAINS[o].but; };
const jour = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) + S.decal;

/* ---------- entrer, sortir ---------- */
export async function charger(v, D) { const { dossier } = logement(v), [dec, t, ui, lieu, meubles, hs, lo, ls, plan] = await Promise.all([json(`maisons/${dossier}/decor.json`), json(`langues/maison/${v}.json`), U || json('langues/maison/interface.json'), D.charger(`maisons/${dossier}/`), OBJ ? null : D.charger('maisons/meubles/'), CH.histoires(v), lireImage(`maisons/${dossier}/ombre-lumiere.png`), lireImage(`maisons/${dossier}/soir-lumiere.png`), json(`maisons/${dossier}/plan.json`), AC.textes(), AC.objets(D)]); U = ui; if (t.apres && passee(v, t.apres.des)) for (const [k, x] of Object.entries(t.apres.textes)) t[k] = fondre(t[k], x);
  t.objets = { ...t.objets, ...AC.pourMaison(t.aides) }; const n = CH.numero(v); return { v, n, dossier, dec, t: dossier === v ? t : { ...t, lieu: t[dossier].lieu }, lieu, plan, meubles, mots: hs[0].h.mots, lo, ls, gains: Object.assign({}, ...hs.map((q, i) => gains(q.h, q.t, i + 1)).reverse()), etapes: hs[n - 1].h.etapes }; }
/* les gens et les endroits à qui parler ; un « lieu » n'a pas de corps (voir jeu.js) */
export const gens = (persos, c) => { const lieu = nom => ({ ...persos.fiona, modele: 'fiona', nom, lieu: 1, h: .8 }); const { hote, maya } = c.plan.places; return { [c.plan.hote]: [persos[c.plan.hote], ...hote], maya: [persos.maya, ...maya], sortie: [lieu(''), c.dec.reperes.sortie[0], c.dec.reperes.sortie[1] + .5, 0], ...Object.fromEntries(c.plan.bacs.map(([x, y], i) => ['bac' + i, [lieu(''), x, y, 0]])), ...(c.plan.chat && passee(c.v, c.plan.chat.des) ? { chat: [{ ...persos.chat, ...c.plan.chat.perso }, ...c.plan.chat.ou] } : {}) }; };
export const depart = c => c.plan.depart;
export function installer(c, jeu) {
  J = jeu; V = c.v; X = c.t; mots = c.mots; PLAN = c.plan; BACS = PLAN.bacs; PRIS = [...PLAN.pris, ...Object.values(PLAN.places).map(([x, y]) => [x - .32, x + .32, y - .32, y + .32]), ...BACS.map(([x, y]) => [x - .92, x + .92, y - .5, y + .5])]; GAINS = c.gains; histoire = c.etapes; CHAP = c.n; if (c.meubles) OBJ = { ...J.D.objets(c.meubles), ...AC.pieces() }; const d = c.dec; Lj = lireLumiere(c.lo, d.feuille, d.lumiere.ombre); Ls = lireLumiere(c.ls, d.feuille, d.lumiere.soir); cherche = null; choisi = null;
  const s = lire('chatter_chezmoi_' + V, null); S = { poses: [], couleurs: {}, jardin: [null, null, null, null], recolte: [], decal: 0, phrase: {}, ...(s || {}) }; S.couleurs = { ...AC.sac().couleurs, ...S.couleurs }; if (!s) { S.poses = debut().map(p => ({ z: 0, ...p })); for (const p of debut()) ajouter(p.o); } S.poses = S.poses.filter(p => F[p.o]); /* après un déménagement, ce qui ne tient plus se range ailleurs, ou retourne dans la réserve */ if (s && (S.dossier || V) !== c.dossier) { const l = S.poses; S.poses = []; for (const g of ['tapis', 'sol', 'dessus', 'mur']) for (const p of l.filter(q => genre(q) === g)) { const q = tient(p) && !(g === 'dessus' && !p.z) ? p : placeLibre(p.o); if (q) S.poses.push(p.c ? { ...q, c: p.c } : q); } } S.dossier = c.dossier;
  /* les graines semées avec l'histoire (objet « pot ») sont déjà sur la terrasse */
  if (!S.graines && (lire('chatter_maison', {})[V] || []).includes('pot')) { S.graines = 1; const i = S.jardin.findIndex(b => !b); if (i >= 0 && !S.jardin.some(b => b)) S.jardin[i] = { g: Object.keys(X.plantes)[0], eau: 1, du: jour() + 1 }; sauver(); }
  G = new T.Group(); J.scene.add(G); document.body.classList.add('maison'); document.body.append(el('div', { id: 'reserve' }), el('section', { id: 'objet' }), el('p', { id: 'mot' })); $('#mot').setAttribute('role', 'status'); refaire(); planter(); nommer(); jeu.M.hab.find(p => p.id === 'maya').cache = S.poses.length < 5; J.refaireSol();
}
export function quitter() { if (!V) return; arreter(); vider(M3); vider(P3); J.scene.remove(G); G = null; V = null; choisi = prise = null; commun.posees = []; for (const v of J.D.u.lam.value) v.w = 0; document.body.classList.remove('maison'); for (const q of ['#reserve', '#objet', '#mot', '#recit']) $(q)?.remove(); }
function vider(l) { for (const m of l.splice(0)) { G.remove(m); m.material.dispose(); if (m.rond) { G.remove(m.rond); } } }

/* ---------- dessiner les meubles posés ---------- */
const GEO = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), matRond = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; ' + COURBE + ' void main(){ q = uv*2. - 1.; vec4 w = modelMatrix*vec4(position, 1.); w.y -= courber(w.z); gl_Position = projectionMatrix*coller(viewMatrix*w); }', uniforms: { courbe: commun.courbe }, fragmentShader: 'varying vec2 q; void main(){ vec2 a = smoothstep(vec2(1.), vec2(.55), abs(q)); gl_FragColor = vec4(.10, .06, .07, a.x*a.y*.5); }' });
const matPlace = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: new T.Color() } }, vertexShader: 'varying vec2 q; void main(){ q = uv*2. - 1.; gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position, 1.); }', fragmentShader: 'varying vec2 q; uniform vec3 c; void main(){ float b = max(abs(q.x), abs(q.y)); gl_FragColor = vec4(c, b > .93 ? .95 : .28); }' }), place = new T.Mesh(GEO, matPlace); place.renderOrder = 30; place.frustumCulled = false;
const teinte = (o, c) => new T.Color(X.couleurs[c || S.couleurs[o] || COULEUR[o]]?.teinte || '#ece3d0');
const modele = o => X.objets[o]?.modele || o; /* une ville peut donner sa propre forme à un objet : le lit est un matelas à Montmartre */
function refaire() { vider(M3); for (const p of S.poses) { const m = J.D.meuble(OBJ[modele(p.o)]); m.pose = p; m.u.teinte.value.copy(teinte(p.o, p.c)); if ((F[p.o].pose || 'sol') === 'sol') { m.rond = new T.Mesh(GEO, matRond); m.rond.renderOrder = -3; m.rond.frustumCulled = false; G.add(m.rond); } G.add(m); M3.push(m); situer(m); } eclairer(); plateau(); }
function situer(m) { const p = m.pose, f = F[p.o]; m.position.set(p.x, p.z || 0, -p.y); m.rotation.y = p.r * Math.PI / 2; m.updateMatrixWorld(); const y = f.pose === 'mur' ? p.y - .6 : p.y; m.u.ambJ.value.fromArray(lumiere(p.x, y, Lj)); m.u.ambS.value.fromArray(lumiere(p.x, y, Ls)); if (m.rond) { const [a, b] = taille(p); m.rond.position.set(p.x, .028, -p.y); m.rond.scale.set(a + .34, 1, b + .34); } }
/* les lampes posées éclairent le soir ; l'ombre du soleil est redessinée quand quelque chose bouge */
function eclairer() { const l = S.poses.filter(p => F[p.o].eclaire).slice(0, 4); J.D.u.lam.value.forEach((v, i) => l[i] ? v.set(l[i].x, F[l[i].o].eclaire + (l[i].z || 0), -l[i].y, .55) : v.set(0, 0, 0, 0)); commun.posees = l.map(p => [p.x, p.y, 1.2, .55]); J.D.ombrer([...M3, ...P3].map(m => { m.updateMatrixWorld(); return { geo: m.geometry, matrice: m.matrixWorld, centre: m.u.centre.value }; })); }
/* les petites images de la réserve et de l'album sont prises sur les vrais modèles */
function vignette(o, c) {
  const cle = o + (c || ''); return images[cle] || (images[cle] = AC.cliche(J.D, OBJ[modele(o)], teinte(o, c), { face: F[o]?.pose === 'mur', dessus: o === 'tapis' }));
}
const image = (o, c) => el('img', { src: vignette(o, c), alt: '', draggable: false });

/* ---------- où un meuble peut aller ---------- */
const taille = p => { const f = F[p.o]; return p.r % 2 ? [f.p, f.l] : [f.l, f.p]; }, rect = p => { const [a, b] = taille(p); return [p.x - a / 2, p.x + a / 2, p.y - b / 2, p.y + b / 2]; }, touche = (a, b, e = .01) => a[0] < b[1] - e && a[1] > b[0] + e && a[2] < b[3] - e && a[3] > b[2] + e, dans = (a, z) => a[0] >= z[0] - .01 && a[1] <= z[1] + .01 && a[2] >= z[2] - .01 && a[3] <= z[3] + .01, genre = p => F[p.o].pose || 'sol';
const dessus = p => F[p.o].plateau ? S.poses.filter(q => genre(q) === 'dessus' && Math.abs((q.z || 0) - F[p.o].plateau) < .02 && dans([q.x, q.x, q.y, q.y], rect(p))) : [], appui = (x, y) => S.poses.filter(q => F[q.o].plateau && dans([x, x, y, y], rect(q))).sort((a, b) => F[b.o].plateau - F[a.o].plateau)[0];
function tient(p) {
  const g = genre(p), a = rect(p), autres = S.poses.filter(q => q !== p && q.o !== p.o);
  if (g === 'mur') { const f = F[p.o], z = p.z, m = [p.x - f.l / 2, p.x + f.l / 2, z, z + f.h]; return m[0] > PLAN.mur.x[0] && m[1] < PLAN.mur.x[1] && z > .9 && m[3] < Math.min(plafond(m[0]), plafond(m[1])) - .12 && !PLAN.fenetres.some(w => touche(m, w)) && !autres.some(q => genre(q) === 'mur' && touche(m, [q.x - F[q.o].l / 2, q.x + F[q.o].l / 2, q.z, q.z + F[q.o].h])); }
  const dedans = dans(a, PLAN.piece); if (!dedans && !dans(a, PLAN.terrasse)) return false; if (dedans && Math.min(plafond(a[0]), plafond(a[1])) < F[p.o].h + (p.z || 0) + .05) return false;
  if (g === 'dessus' && p.z > .1) { const s = appui(p.x, p.y); return !!s && dans(a, rect(s).map((v, i) => v + (i % 2 ? .06 : -.06))) && !autres.some(q => genre(q) === 'dessus' && Math.abs(q.z - p.z) < .1 && touche(a, rect(q), .04)); }
  return !PRIS.some(b => touche(a, b)) && !autres.some(q => (g === 'tapis' ? genre(q) === 'tapis' : ['sol', 'dessus'].includes(genre(q)) && (q.z || 0) < .1) && touche(a, rect(q)));
}
/* un meuble gagné se pose de lui-même là où il irait bien (« ideal » du plan), ou au plus près */
function placeLibre(o) {
  const g = F[o].pose || 'sol', [ix, iy, ir = 0] = PLAN.ideal[o] || [PLAN.piece[0] / 2 + PLAN.piece[1] / 2, 2.1], l = [], tente = (x, y, z, r, n) => l.push([{ o, x, y, z, r }, n]);
  if (g === 'mur') { tente(ix, PLAN.mur.y, iy, 0, 0); for (let z = 1.3; z < 3.2; z += .15) for (let x = PLAN.mur.x[0]; x < PLAN.mur.x[1]; x += .125) tente(x, PLAN.mur.y, z, 0, Math.hypot(x - ix, z - iy)); }
  else {
    if (g === 'dessus') for (const s of S.poses.filter(q => F[q.o].plateau)) { const b = rect(s); for (let x = b[0]; x <= b[1]; x += PAS) for (let y = b[2]; y <= b[3]; y += PAS) tente(x, y, F[s.o].plateau, 0, Math.hypot(x - s.x, y - s.y) * .1 + F[s.o].plateau); }
    const [a, b, , d] = PLAN.piece, [e, f] = PLAN.terrasse, fond = d - F[o].p / 2; tente(ix, iy, 0, ir, g === 'dessus' ? 5 : 0); for (let x = Math.min(a, e) + .25; x < Math.max(b, f); x += .25) for (let y = .25; y < d; y += .25) { const v = F[o].dos && y > d - .4 ? fond : y; tente(x, v, 0, ir % 2 && v === fond ? 0 : ir, 5 + Math.hypot(x - ix, v - iy) + (F[o].dos ? (fond - v) * .8 : 0) + (x > a && x < b ? 0 : 12)); }
  }
  l.sort((a, b) => a[1] - b[1]); for (const [p] of l) if (tient(p)) return p; return null;
}
/* les obstacles pour marcher */
export const obstacles = () => S.poses.filter(p => genre(p) === 'sol').flatMap(p => { const [a, b, c, d] = rect(p), n = Math.max(1, Math.round((b - a) / .35)), m = Math.max(1, Math.round((d - c) / .35)), o = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) o.push([a + (b - a) * (i + .5) / n, c + (d - c) * (j + .5) / m, .15]); return o; });
function bouge() { sauver(); eclairer(); J.refaireSol(); const m = J.moi; if (!J.sol.libre(m.x, m.y)) { const q = J.sol.proche(m.x, m.y); if (q) { m.x = q[0]; m.y = q[1]; m.trajet = null; } } const y = J.M.hab.find(p => p.id === 'maya'); if (y && S.poses.length >= 5) y.cache = false; J.objectif(); }

/* ---------- toucher un meuble, le faire glisser ---------- */
const rayon = e => { const c = J.D.R.domElement, d = new T.Vector3(e.clientX / c.clientWidth * 2 - 1, 1 - e.clientY / c.clientHeight * 2, .5).unproject(J.D.cam), o = J.D.oeil.clone(); return new T.Ray(o, d.sub(o).normalize()); };
function vise(ray) { let m = null, d = 1e9; const q = new T.Vector3(); for (const k of M3) { const b = OBJ[modele(k.pose.o)].boite.clone().expandByScalar(genre(k.pose) === 'sol' ? 0 : .06).applyMatrix4(k.matrixWorld); if (ray.intersectBox(b, q)) { const e = q.distanceTo(ray.origin) + (genre(k.pose) === 'tapis' ? .6 : 0) - (k.pose === choisi ? .4 : 0); if (e < d) { d = e; m = k; } } } return m; }
const auSol = (ray, h = 0) => { const t = (h - ray.origin.y) / ray.direction.y; return t > 0 ? [ray.origin.x + ray.direction.x * t, -(ray.origin.z + ray.direction.z * t)] : null; }, auMur = ray => { const t = (-PLAN.mur.y - ray.origin.z) / ray.direction.z; return t > 0 ? [ray.origin.x + ray.direction.x * t, ray.origin.y + ray.direction.y * t] : null; };
const cran = v => Math.round(v / PAS) * PAS;
/* renvoie vrai quand la maison s'occupe du geste ; sinon le jeu marche ou parle comme d'habitude */
export function geste(type, e, pince) {
  if (!V || J.dlg || $('#recit')) return false; if (pince > 1) { if (prise) lacher(false); return true; }
  if (type === 'down') { if (cherche || J.sous(e.clientX, e.clientY)) return false; const ray = rayon(e), m = vise(ray); if (!m) return false; const p = m.pose, a = genre(p) === 'mur' ? auMur(ray) : auSol(ray, p.z || 0); prise = { m, p, x0: e.clientX, y0: e.clientY, dec: a ? [p.x - a[0], (genre(p) === 'mur' ? p.z : p.y) - a[1]] : [0, 0], avant: S.poses.map(q => ({ ...q })), suit: dessus(p).map(q => [q, q.x - p.x, q.y - p.y]), va: false }; return true; }
  if (type === 'move') { if (!prise) { if (e.pointerType === 'mouse') { const m = !cherche && !J.sous(e.clientX, e.clientY) && vise(rayon(e)); survol(m || null); if (m) { J.D.R.domElement.style.cursor = 'grab'; return true; } } return false; } if (!prise.va && Math.hypot(e.clientX - prise.x0, e.clientY - prise.y0) < 7) return true; if (!prise.va) { prise.va = true; choisir(prise.p); } glisser(rayon(e)); return true; }
  if (type === 'up') { if (cherche) { const m = vise(rayon(e)); if (m && !J.sous(e.clientX, e.clientY)) { montrer(m); return true; } return false; } if (prise) { const va = prise.va, p = prise.p; if (va) lacher(true); else { prise = null; choisir(p); } return true; } if (choisi) { choisir(null); return true; } }
  return false;
}
function survol(m) { for (const k of M3) k.vise = k === m; }
function glisser(ray) {
  const { m, p, dec, suit } = prise, g = genre(p); let q = null, z = 0; if (g === 'mur') { const a = auMur(ray); if (!a) return; p.x = cran(a[0] + dec[0]); p.z = cran(Math.max(.9, a[1] + dec[1])); situer(m); return marquer(p); }
  if (g === 'dessus') for (const s of S.poses.filter(k => F[k.o].plateau).sort((a, b) => F[b.o].plateau - F[a.o].plateau)) { const a = auSol(ray, F[s.o].plateau); if (a && dans([a[0], a[0], a[1], a[1]], rect(s))) { q = a; z = F[s.o].plateau; break; } } q = q || auSol(ray); if (!q) return; const k = z ? [0, 0] : dec; p.x = cran(q[0] + k[0]); p.y = cran(q[1] + k[1]); p.z = z; coller(p); for (const [r, dx, dy] of suit) { r.x = p.x + dx; r.y = p.y + dy; situer(M3.find(k => k.pose === r)); } situer(m); marquer(p);
}
/* tout près d'un mur, le meuble s'y colle */
function coller(p) { const [a, b] = taille(p); if (p.z) return; for (const z of [PLAN.piece, PLAN.terrasse]) if (p.x > z[0] - .3 && p.x < z[1] + .3) { if (p.y + b / 2 > z[3] - .14) p.y = z[3] - b / 2; if (p.y - b / 2 < z[2] + .1) p.y = z[2] + b / 2; if (p.x - a / 2 < z[0] + .14 && z === PLAN.piece) p.x = z[0] + a / 2; if (p.x + a / 2 > z[1] - .1 && z === PLAN.terrasse) p.x = z[1] - a / 2; break; } }
function marquer(p) { const ok = tient(p); matPlace.uniforms.c.value.set(ok ? '#9be08a' : '#ff5a43'); const f = F[p.o]; if (genre(p) === 'mur') { place.rotation.x = Math.PI / 2; place.position.set(p.x, p.z + f.h / 2, -p.y + .075); place.scale.set(f.l + .06, 1, f.h + .06); } else { const [a, b] = taille(p); place.rotation.x = 0; place.position.set(p.x, (p.z || 0) + .035, -p.y); place.scale.set(a, 1, b); } if (!place.parent) G.add(place); return ok; }
function lacher(garde) { const { p, avant } = prise, ok = garde && tient(p); if (!ok) { S.poses.forEach((q, i) => Object.assign(q, avant[i])); if (garde) dire(u().interdit); M3.forEach(situer); } prise = null; bouge(); if (choisi) marquer(choisi); }
function tourner() { const p = choisi; if (!p || genre(p) === 'mur') return; const suit = dessus(p), av = { ...p }; for (let k = 0; k < 4; k++) { p.r = (p.r + 1) % 4; if (tient(p)) { const n = (p.r - av.r + 4) % 4; for (const q of suit) { let dx = q.x - p.x, dy = q.y - p.y; for (let i = 0; i < n; i++) [dx, dy] = [-dy, dx]; q.x = p.x + dx; q.y = p.y + dy; q.r = (q.r + n) % 4; } break; } } if (p.r === av.r) dire(u().interdit); M3.forEach(situer); marquer(p); bouge(); }
function ranger() { const p = choisi; if (!p) return; const suit = dessus(p); S.poses = S.poses.filter(q => q !== p && !suit.includes(q)); choisir(null); refaire(); bouge(); }
/* plus de place au mur : l'objet prend sa place prévue, ceux qui s'y trouvaient vont un peu plus loin, ou retournent dans la réserve */
function pousser(o) {
  if (F[o].pose !== 'mur' || !PLAN.ideal[o]) return null; const avant = S.poses, [x, z] = PLAN.ideal[o], p = { o, x, y: PLAN.mur.y, z, r: 0 }, gene = q => genre(q) === 'mur' && Math.abs(q.x - x) < (F[q.o].l + F[o].l) / 2 + .03 && q.z < z + F[o].h + .03 && z < q.z + F[q.o].h + .03, l = avant.filter(gene);
  S.poses = avant.filter(q => !l.includes(q)); if (!tient(p)) { S.poses = avant; return null; }
  S.poses.push(p); for (const q of l) { const n = placeLibre(q.o); if (n) S.poses.push({ ...q, ...n }); } S.poses = S.poses.filter(q => q !== p); return p;
}
function poser(o) { const p = placeLibre(o) || pousser(o); if (!p) return dire(u().non_place); p.c = S.couleurs[o] || COULEUR[o]; S.poses.push(p); refaire(); bouge(); choisir(p); }
function choisir(p) { choisi = p; if (!p) { G.remove(place); $('#objet').classList.remove('la'); plateau(); return; } marquer(p); fiche(p); plateau(); }
addEventListener('keydown', e => {
  if (!V || !choisi || J.dlg || $('#recit')) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (e.key === 'Escape') { choisir(null); return e.stopPropagation(); } if (e.key === 'Delete' || e.key === 'Backspace') { ranger(); return e.preventDefault(); } if (e.key.toLowerCase() === 'r') return tourner(); if (!d) return;
  e.preventDefault(); e.stopPropagation(); const p = choisi, av = { ...p }, suit = dessus(p), mur = genre(p) === 'mur'; p.x = cran(p.x) + d[0] * PAS; if (mur) p.z += d[1] * PAS; else p.y = cran(p.y) + d[1] * PAS; if (!tient(p)) Object.assign(p, av); else for (const q of suit) { q.x += p.x - av.x; q.y += p.y - av.y; } M3.forEach(situer); marquer(p); bouge();
}, true);

/* ---------- ce qui s'affiche ---------- */
let effacer = 0; function dire(t, bon) { const m = $('#mot'); if (!m) return; m.textContent = t; m.classList.toggle('bon', !!bon); m.classList.remove('la'); void m.offsetWidth; m.classList.add('la'); clearTimeout(effacer); effacer = setTimeout(() => m.classList.remove('la'), 2600); }
function bouton(t, f, classe = '') { return el('button', { type: 'button', textContent: t, className: classe, onclick: f }); }
/* une réplique de l'histoire, avec le prénom du joueur ; celles qui dépendent d'autre chose ne sont pas reprises */
const dite = t => { const l = ligne(t).map(q => q.replace('{n}', lire('chatter_nom', 'Alex'))); return /\{/.test(l.join('')) ? null : l; };
/* chaque objet parle : son nom, et la phrase qui l'a fait gagner */
function fiche(p) {
  const f = F[p.o], t = X.objets[p.o], g = GAINS[p.o], ph = g ? g.dit && dite(g.dit[niveau()] || g.dit[0]) : t.phrases && ligne(t.phrases[S.phrase[p.o] ?? niveau()]), b = $('#objet'), n = ligne(t.mot); b.lang = J.E.aide; const teintes = el('div', { className: 'teintes' }, ...(f.teint ? Object.entries(X.couleurs).map(([k, c]) => { const q = el('button', { type: 'button', title: c.mot[0], onclick: () => { p.c = S.couleurs[p.o] = k; M3.find(m => m.pose === p).u.teinte.value.copy(teinte(p.o, k)); sauver(); fiche(p); dire(c.mot[0], true); } }); q.style.setProperty('--c', c.teinte); q.setAttribute('aria-label', c.mot[0]); q.setAttribute('aria-pressed', (p.c || COULEUR[p.o] || 'white') === k); return q; }) : []));
  b.replaceChildren(el('div', { className: 'nom' }, el('b', { textContent: n[0], lang: X.langue }), el('span', { textContent: n[1] })), el('p', {}, el('small', { textContent: g ? `${mission(g)} : ${trad(g.but)}` : u().gagne }), ...(ph ? [el('q', { textContent: ph[0].replace(/«\s*/g, '“').replace(/\s*»/g, '”'), lang: X.langue }), el('span', { textContent: ph[1] })] : []), ...(g?.don ? [el('em', { textContent: trad(g.don) })] : [])), teintes, el('div', { className: 'gestes' }, ...(genre(p) === 'mur' ? [] : [bouton(u().tourner, tourner)]), bouton(u().ranger, ranger), bouton(u().ok, () => choisir(null), 'oui'))); b.classList.add('la');
}
function plateau() {
  const r = $('#reserve'); if (!r) return; const l = aPlacer(), tous = collection(), n = tous.filter(o => possede().includes(o)).length; r.lang = J.E.aide; r.classList.toggle('la', !choisi); r.classList.toggle('vide', !l.length);
  r.replaceChildren(...(l.length ? [el('small', { textContent: u().reserve })] : []), el('div', {}, el('button', { type: 'button', className: 'album', onclick: album }, el('b', { textContent: `${n} / ${tous.length}` }), el('span', { textContent: u().album })), ...l.map(o => el('button', { type: 'button', onclick: () => poser(o) }, image(o), el('span', { textContent: X.objets[o].mot[0], lang: X.langue })))));
}
/* tous les objets de la maison, dans l'ordre où on peut les avoir ; ceux qui manquent restent en ombre, avec l'endroit où les gagner */
const ordre = o => GAINS[o] ? GAINS[o].ch * 100 + GAINS[o].n : debut().some(p => p.o === o) ? -1 : 9999, collection = () => Object.keys(X.objets).filter(o => F[o]).sort((a, b) => ordre(a) - ordre(b));
/* « mission 3 », ou « chapitre 2, mission 3 » quand la ville a plusieurs chapitres */
const mission = g => (CH.chapitres(V) > 1 ? `${u().chapitre} ${g.ch}, ${u().mission.toLowerCase()}` : u().mission) + ` ${g.n + 1}`;
function album() {
  const a = possede(), suivant = prochain(), ou = o => GAINS[o] ? mission(GAINS[o]) : AC.CATALOGUE[o] ? AC.u('aumagasin') : o === 'miroir' ? u().chez_maya : u().au_potager;
  const d = el('section', { id: 'recit', className: 'tout', lang: J.E.aide }, el('div', {}, el('small', { textContent: u().album }), el('p', { textContent: suivant ? `${u().prochain} : ${trad(enCours())}` : bilan() }), el('div', { className: 'collection' }, ...collection().map(o => { const la = a.includes(o); return el('div', { className: la ? '' : o === suivant ? 'manque suivant' : 'manque' }, image(o), la ? el('b', { textContent: X.objets[o].mot[0], lang: X.langue }) : el('b', { textContent: '?' }), el('span', { textContent: la ? aide(X.objets[o].mot) : ou(o) })); })), el('button', { type: 'button', textContent: u().ok, onclick: () => fermer() })));
  const fermer = () => { d.remove(); removeEventListener('keydown', echap, true); }, echap = e => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } }; d.setAttribute('role', 'dialog'); d.onclick = e => { if (e.target === d) fermer(); }; addEventListener('keydown', echap, true); document.body.append(d); d.querySelector('button').focus({ preventScroll: true });
}
export function traduire() { nommer(); plateau(); if (choisi) fiche(choisi); }
const plante = g => X.plantes[g];
function nommer() { for (const p of J.M.hab) { const i = p.id.startsWith('bac') ? +p.id[3] : -1; if (p.id === 'sortie') p.c.invite = u().dehors; if (i < 0) continue; const b = S.jardin[i]; p.c.nom = b ? plante(b.g).mot[0] : u().jardin; p.c.invite = !b ? u().seme : b.eau >= 5 ? u().recolte : plante(b.g).mot[0]; } }

/* ---------- la conversation ---------- */
const attendre = f => new Promise((oui, non) => { rompre = non; f(v => { if (rompre === non) rompre = null; oui(v); }); });
export function arreter() { if (rompre) { const r = rompre; rompre = null; r(ARRET); } }
const proposer = (l, parlee = true) => attendre(ok => J.reponses(l.map((t, i) => [t, () => { if (parlee) J.moi.parle = .8; $('#reponses').replaceChildren(); setTimeout(() => ok(i), parlee ? 400 : 0); }]), parlee)), parle = t => { J.dlg.libre = 0; J.dlg.p.parle = .6 + t[0].length * .05; J.bulle(ligne(t)); }, narre = t => { J.dlg.libre = 1; J.bulle([t, '']); };
const secoue = () => { const e = $('#bulle'); e.classList.remove('secoue'); void e.offsetWidth; e.classList.add('secoue'); };
function carte(o, c) { const t = X.objets[o], b = el('button', { type: 'button', textContent: u().ok }), d = el('section', { id: 'recit', lang: J.E.aide }, el('div', {}, el('div', { className: 'gain' }, image(o, c)), el('small', { textContent: u().reserve }), el('p', { textContent: t.mot[0], lang: X.langue }), b)); d.setAttribute('role', 'dialog'); $('#bulle').classList.remove('la'); $('#reponses').replaceChildren(); document.body.append(d); b.focus({ preventScroll: true }); IU.sons.bravo(); return attendre(ok => { b.onclick = () => ok(); }).finally(() => d.remove()); }
async function gagner(o, c) { ajouter(o); if (c) S.couleurs[o] = c; S.phrase[o] = niveau(); sauver(); await carte(o, c); J.fermer(); poser(o); }
export async function parler(p) {
  choisir(null); try { if (p.id === PLAN.hote) await hote(); else if (p.id === 'maya') await maya(); else await bac(p, +p.id[3]); } catch (e) { if (e !== ARRET) throw e; return; } if (J.dlg) J.fermer(); J.objectif();
}
/* qui loge le joueur : échange les récoltes et rappelle où gagner des meubles */
async function hote() {
  const L = X.hote, n = niveau(); if (S.recolte.length) { const g = S.recolte[0], o = plante(g).prix; parle(L.quoi[n]); await proposer([ligne(X.objets[o].phrases[n])]); parle(L.recolte[g][n]); await proposer([ligne(L.merci)]); S.recolte.shift(); sauver(); if (!possede().includes(o)) return gagner(o, 'white'); return; }
  /* les meubles se gagnent sur la place : l'hôte le rappelle et montre ceux qui manquent */
  if (!aGagner().length) { parle(L.rien[n]); await proposer([ligne(L.merci)]); return; }
  parle(L.bonjour[n]); if (await proposer([ligne(L.lesquels), ligne(L.merci)]) === 0) { J.fermer(); album(); }
}
/* Maya visite : elle nomme un objet, on le lui montre dans la pièce */
async function maya() {
  const L = X.maya, n = niveau(); if (cherche?.fini) { cherche = null; const neuf = !possede().includes('miroir'); parle((neuf ? L.fin : L.fin2)[n]); await proposer([ligne(L.merci)]); if (neuf) return gagner('miroir', 'yellow'); return; }
  parle(L.bonjour[n]); if (await proposer([ligne(L.oui), ligne(L.plus_tard)])) return; cherche = { l: melange(S.poses.map(p => p.o)).slice(0, 4), i: 0 };
}
function montrer(m) { const o = m.pose.o, v = cherche.l[cherche.i]; m.eclat = 1; if (cherche.fini) return; if (o !== v) return dire(u().pas_ca.replace('{x}', X.objets[o].mot[0])); IU.sons.choix(); dire(u().bravo + ' ' + X.objets[o].mot[0], true); if (++cherche.i >= cherche.l.length) cherche.fini = true; J.objectif(); }
export const cible = () => { const h = id => J.M.hab.find(p => p.id === id); return cherche ? cherche.fini ? h('maya') : null : S.recolte.length ? h(PLAN.hote) : !aPlacer().length && !aSoif() && prochain() ? h('sortie') : null; };
export const but = () => cherche && !cherche.fini ? u().montre + ' : ' + X.maya.montre[0].replace('{x}', X.objets[cherche.l[cherche.i]].mot[0]) : S.recolte.length ? u().montre_recolte.replace('{x}', J.M.hab.find(p => p.id === PLAN.hote).c.nom) : aPlacer().length ? u().place : aSoif() ? u().soif + ' : ' + plante(aSoif().g).mot[0] : prochain() ? `${u().prochain} : ${trad(enCours())}` : S.jardin.every(b => !b) ? u().plante : bilan();
const bilan = () => collection().filter(o => !AC.CATALOGUE[o]).every(o => possede().includes(o)) ? u().complet : u().reste;
const aSoif = () => S.jardin.find(b => b && b.eau < 5 && jour() >= b.du);

/* ---------- le potager ---------- */
const DELAIS = [0, 1, 2, 4, 7], AGES = [['semis', .55], ['semis', 1.15], ['1', 1], ['2', .85], ['2', 1.05], ['3', 1]];
function planter() { vider(P3); S.jardin.forEach((b, i) => { if (!b) return; const [a, k] = AGES[Math.min(5, b.eau)], m = J.D.meuble(OBJ[a === 'semis' ? a : b.g + a]), [x, y] = BACS[i]; m.pousse = m.pousse0 = k; m.bac = i; m.position.set(x, .375, -y); m.scale.setScalar(k); m.scale.x = m.scale.z = 1; m.u.ambJ.value.fromArray(lumiere(x, y - .75, Lj)); m.u.ambS.value.fromArray(lumiere(x, y - .75, Ls)); m.updateMatrixWorld(); G.add(m); P3.push(m); }); eclairer(); }
/* les mots portés par une plante : ceux du chapitre, ou les objets de la maison */
const motAide = m => [m.mot, ...X.aides.map(a => m[a])], motsDe = g => { const [d, a, b] = plante(g).mots; return d === 'objets' ? Object.values(X.objets).slice(a, b).map(o => o.mot) : mots.slice(a, b).map(motAide); };
async function bac(p, i) {
  if (p.id === 'sortie') return; let b = S.jardin[i]; if (!b) { narre(u().seme); const l = Object.keys(X.plantes), k = await proposer(l.map(g => ligne(plante(g).seme))); b = S.jardin[i] = { g: l[k], eau: 0, du: jour() }; sauver(); planter(); nommer(); }
  if (b.eau >= 5) { narre(u().mure); await proposer([[u().recolte, '']], false); S.recolte.push(b.g); S.jardin[i] = null; sauver(); planter(); nommer(); IU.sons.bravo(); J.fermer(); J.objectif(); dire($('#objectif').textContent, true); return; }
  const du = jour() >= b.du; if (!du) { const n = b.du - jour(); narre(n === 1 ? u().demain1 : u().demain.replace('{n}', n)); if (await proposer([[u().repete, ''], [u().plus_tard, '']], false)) return; } else { narre(u().croissance.replace('{n}', b.eau + 1)); await proposer([[u().soif, '']], false); }
  const tous = motsDe(b.g), autres = [...mots.map(motAide), ...Object.values(X.objets).map(o => o.mot)], file = melange(tous).slice(0, 4), fr = X.aides.includes(J.E.aide) ? X.aides.indexOf(J.E.aide) + 1 : 1; let su = 0; const n = file.length;
  while (file.length) { const m = file.shift(); let faute = false, l = melange([m, ...melange(autres.filter(q => q[0] !== m[0] && q[fr] !== m[fr])).slice(0, 2)]); narre(u().comment.replace('{x}', m[fr])); for (;;) { const k = await proposer(l.map(q => [q[0], ''])); if (l[k] === m) break; faute = true; l = l.filter((_, j) => j !== k); secoue(); } if (faute) { if (file.length < 6 && !m.revu) { const r = [...m]; r.revu = 1; file.push(r); } } else if (!m.revu) su++; arroser(i); }
  if (du) { b.eau++; b.du = jour() + (DELAIS[b.eau] || 0); sauver(); planter(); nommer(); IU.sons.objectif(); } narre(u().appris.replace('{n}', su)); await proposer([[b.eau >= 5 ? u().mure : b.du - jour() === 1 ? u().demain1 : u().demain.replace('{n}', b.du - jour()), '']], false);
}
function arroser(i) { const [x, y] = BACS[i]; for (let k = 0; k < 22; k++) gouttes.push({ x: x + (Math.random() - .5) * 1.4, y: y + (Math.random() - .5) * .5, z: 1.5 + Math.random() * .5, t: Math.random() * .35 }); const m = P3.find(q => q.bac === i); if (m) m.saut = 1; }
export const passerJour = () => { S.decal++; sauver(); nommer(); J.objectif(); const n = S.jardin.filter(b => b && b.eau < 5 && jour() >= b.du).length; dire(u().jour + ' ✓' + (n ? ' · ' + u().soif + ' : ' + n : '')); }, texte = k => u()[k], textes = async a => (U = U || await json('langues/maison/interface.json'))[a];

/* ---------- à chaque image ---------- */
export function pas(dt, met) {
  for (const m of M3) { const c = m.vise || m.pose === choisi ? .5 : 0; m.eclat = Math.max(0, (m.eclat || 0) - dt); m.u.vif.value += (Math.max(c, m.eclat) - m.u.vif.value) * Math.min(1, dt * 10); }
  for (const m of P3) if (m.saut) { m.saut = Math.max(0, m.saut - dt * 1.6); m.scale.y = m.pousse * (1 + Math.sin(m.saut * 9) * .22 * m.saut); }
  gouttes = gouttes.filter(g => (g.t -= dt) > 0 || (g.z -= dt * 3.4) > .5); for (const g of gouttes) if (g.t <= 0) met(g.x, g.y, g.z, .11, .5, .75, .95, .6);
}
/* la caméra : de face, comme devant une maison de poupée ; elle suit le joueur quand tout ne tient pas à l'écran */
export function cadrer(cw, cl, asp, moi, cam) {
  const f = 26, t = 2 * Math.tan(f * Math.PI / 360), port = asp < 1; if (J.dlg?.p.id.startsWith('bac')) { const { x, y } = J.dlg.p, d = Math.max(3.1, 2.9 / asp) / t; cl.set(x + (port ? 0 : .5), port ? -.35 : .1, -y); cw.set(cl.x, cl.y + d * .5, -y + d * .86); return f; }
  const l = cam.vue || (cherche && !cherche.fini && !port) ? 15.4 : Math.min(15.4, Math.max(port ? 5.6 : 7, asp * 6.5) * cam.zoom), h = l / asp, [a, b] = PLAN.camera, vx = choisi && !prise ? choisi.x : moi.x, x = l >= b - a ? (a + b) / 2 : Math.max(a + l / 2, Math.min(b - l / 2, prise ? cl.x : vx)), p = choisi ? .36 : .2, d = h / t, y = (port ? 1.9 : Math.min(1.75, Math.max(1.05, h * .285))) - (choisi ? h * .16 : 0); cl.set(x, y, -1.6); cw.set(x, y + d * Math.sin(p), -1.6 + d * Math.cos(p)); return f;
}
