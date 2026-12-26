/* Ce qui s'achète : le catalogue, l'argent, le sac, et les phrases des magasins et des chats (langues/boutique.json, une seule table pour toutes les langues).
   L'argent vient des missions (jamais perdu si on rejoue un chapitre), du travail dans les magasins et des chats. Tout se compte en « unités » ; la monnaie de la ville les multiplie (5 unités = £5, 50 pesos).
   Une partie par ville, dans « chatter_sac_<ville> ». Les objets de la maison vont aussi dans « chatter_maison », comme les meubles gagnés. */
import { json } from './reseau.js'; import * as T from './lib/three.module.min.js'; import { commun } from './habitants.js'; import * as CH from './chapitre.js';
export const $ = s => document.querySelector(s);
export const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };
export const el = (nom, o = {}, ...enfants) => { const e = Object.assign(document.createElement(nom), o); e.append(...enfants.filter(x => x != null)); return e; };
export const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const jour = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);

/* prix en unités ; ou : le magasin (0 les affaires de chat, 1 le bazar) ; va : où l'objet arrive (sac : se dépense, garde : reste dans le sac, corps : se porte, maison) ; teint : on choisit la couleur
   f : pour la maison, les mesures de maison.js (moteur/maison.js, table F) */
export const CATALOGUE = {
  croquettes: { ou: 0, prix: 2, va: 'sac', coeurs: 1 }, poisson: { ou: 0, prix: 4, va: 'sac', coeurs: 2 }, pelote: { ou: 0, prix: 3, va: 'garde', teint: 'red' }, collier: { ou: 0, prix: 6, va: 'sac', teint: 'red' },
  gamelle: { ou: 0, prix: 5, va: 'maison', teint: 'blue', f: { l: .4, p: .4, h: .1 } }, panier_chat: { ou: 0, prix: 12, va: 'maison', teint: 'red', f: { l: .76, p: .76, h: .22 } }, arbre: { ou: 0, prix: 25, va: 'maison', teint: 'green', f: { dos: 1, l: .95, p: .6, h: 1.5 } },
  bonnet: { ou: 1, prix: 8, va: 'corps', sur: 'tete', teint: 'red' }, chapeau: { ou: 1, prix: 12, va: 'corps', sur: 'tete', teint: 'blue' }, lunettes: { ou: 1, prix: 9, va: 'corps', sur: 'yeux', teint: 'red' }, echarpe: { ou: 1, prix: 10, va: 'corps', sur: 'cou', teint: 'yellow' }, sac_a_dos: { ou: 1, prix: 15, va: 'corps', sur: 'dos', teint: 'green' },
  bougies: { ou: 1, prix: 4, va: 'maison', f: { l: .36, p: .36, h: .37, pose: 'dessus', eclaire: .3 } }, coussin: { ou: 1, prix: 7, va: 'maison', teint: 'yellow', f: { l: .7, p: .7, h: .19 } }, lumieres: { ou: 1, prix: 10, va: 'maison', f: { l: 1.64, p: .1, h: .4, pose: 'mur' } }, globe: { ou: 1, prix: 14, va: 'maison', f: { l: .42, p: .4, h: .58, pose: 'dessus' } }, aquarium: { ou: 1, prix: 18, va: 'maison', f: { l: .42, p: .38, h: .37, pose: 'dessus' } }, tourne_disque: { ou: 1, prix: 30, va: 'maison', f: { l: .56, p: .54, h: .89, pose: 'dessus' } }
};
const OFFERT = 3; /* les croquettes déjà dans le sac, une fois par ville : de quoi adopter un premier chat sans passer par un magasin */
const MISSION = 5; /* l'argent de chaque mission ; on arrive sans rien, comme dans l'histoire */
/* les sommes que l'histoire remet au joueur, en plus des 5 de la mission : « chapitre.étape » (le colis de la mère, la première paie de Lupita, la matinée chez Tom, les 400 € de l'annonce) */
const PRIMES = { edimbourg: { '1.12': 15 }, coyoacan: { '3.1': 15 }, paris: { '1.10': 15, '3.14': 395 }, perouse: { '1.9': 20 }, paraty: { '3.4': 20 } };
let X = null, OBJ = null, V = null, S = null, E = null, paquet = null, change = () => {};
export const textes = async () => X = X || await json('langues/boutique.json');
export const objets = async D => OBJ || (paquet = paquet || D.charger('maisons/achats/').then(l => { const { gramophone: tourne_disque, guirlande: lumieres, ...o } = D.objets(l); return OBJ = { ...o, tourne_disque, lumieres }; }));
export const pieces = () => OBJ, sac = () => S, ville = () => V, suivreArgent = f => { change = f; };
/* changer de ville : on relit ce qu'on y a acheté */
export function ouvrir(v, etat) { V = v; E = etat; S = { depense: 0, gagne: 0, missions: 0, primes: 0, sac: {}, porte: {}, couleurs: {}, chats: [], ...lire('chatter_sac_' + v, {}) }; if (!S.offert) { S.offert = 1; S.sac.croquettes = combien('croquettes') + OFFERT; garder('chatter_sac_' + v, S); } compter(); }
export const sauver = () => { garder('chatter_sac_' + V, S); change(); };
export function compter() {
  let n = 0, p = 0; for (let i = 1; i <= CH.chapitres(V); i++) n += CH.etapeDe(V, i); for (const [k, v] of Object.entries(PRIMES[V] || {})) { const [c, e] = k.split('.').map(Number); if (CH.etapeDe(V, c) >= e) p += v; }
  if (n > S.missions || p > S.primes) { S.missions = Math.max(n, S.missions); S.primes = Math.max(p, S.primes); garder('chatter_sac_' + V, S); } return MISSION * S.missions + S.primes + S.gagne - S.depense;
}
export const argent = compter, gagner = n => { S.gagne += n; sauver(); }, depenser = n => { S.depense += n; sauver(); };
export const possede = o => { const c = CATALOGUE[o]; return c.va === 'maison' ? (lire('chatter_maison', {})[V] || []).includes(o) : c.va !== 'sac' && !!S.sac[o]; }, combien = o => S.sac[o] || 0;
export function recevoir(o, c) { if (CATALOGUE[o].va === 'maison') { const m = lire('chatter_maison', {}); m[V] = [...new Set([...(m[V] || []), o])]; garder('chatter_maison', m); } else S.sac[o] = CATALOGUE[o].va === 'sac' ? combien(o) + 1 : 1; if (c) S.couleurs[o] = c; if (CATALOGUE[o].sur) S.porte[CATALOGUE[o].sur] = o; sauver(); }
export function user(o) { if (!(S.sac[o] = combien(o) - 1)) delete S.sac[o]; sauver(); }

/* ---------- les phrases : [dans la langue apprise, dans celle du joueur, prononciation] ---------- */
const LG = { edimbourg: 'en', coyoacan: 'es', paris: 'fr', istanbul: 'tr', stockholm: 'sv', perouse: 'it', paraty: 'pt', suzhou: 'zh', onomichi: 'ja', wroclaw: 'pl' }, lue = l => l.endsWith('lit'), maj = (t, l) => t.replace(/\p{L}/u, c => c.toLocaleUpperCase(lue(l) ? 'fr' : l));
/* le chinois et le japonais : une autre écriture, toujours suivie de sa prononciation */
export const signes = () => langue() === 'zh' || langue() === 'ja';
/* la colonne de prononciation à montrer : le pinyin ou les romaji pour tous, celle du suédois en français seulement */
const lit = () => signes() ? langue() + '_lit' : langue() === 'sv' && E.aide === 'fr' ? 'lit' : null;
export const langue = () => LG[V], aide = () => E.aide, u = k => X.interface[E.aide][k], couleurs = () => X.couleurs, noms = () => X.noms[langue()], teinte = c => new T.Color(X.couleurs[c]?.teinte || '#ece3d0');
const niveau = () => lire('chatter_niveau', 0) ? 1 : 0;
export const intermediaire = () => V === 'istanbul' || !['stockholm', 'perouse', 'paraty', 'suzhou', 'onomichi', 'wroclaw'].includes(V) && !!niveau();
export const pluriel = o => X.objets[o][langue()][2], signe = n => { const m = X.monnaies[V]; return m.signe.replace('{n}', n * m.x); };
const montant = (n, l) => { const m = X.monnaies[V], w = X.nombres; return lue(l) ? m.lit.replace('{n}', w[l][n]) : m.mot.replace('{n}', w[l][n]); };
/* « a » : { o: objet, c: couleur, n: prix } ; le prix se lit en chiffres dans la langue du joueur */
function rendre(k, a, l) {
  const p = X.phrases[k + (k === 'combien' && X.objets[a.o][l][2] ? 's' : '')][l]; if (!p) return ''; const v = { le: a.o && X.objets[a.o][l][0], un: a.o && X.objets[a.o][l][1], acc: a.o && X.objets[a.o][l][3], c: a.c && X.couleurs[a.c][l], prix: a.n && (l !== langue() && !lue(l) ? signe(a.n) : montant(a.n, l)) };
  return p.replace(/\{(\w+)\}/g, (_, q) => { const t = v[q.toLowerCase()]; return q[0] === q[0].toUpperCase() ? maj(t, l) : t; });
}
export const phrase = (k, a = {}) => [rendre(k, a, langue()), E.aide === langue() ? '' : rendre(k, a, E.aide), lit() ? rendre(k, a, lit()) : ''];
export const mot = (o, sansArticle) => { const l = langue(), t = q => X.objets[o][q][sansArticle ? 0 : 1]; return [t(l), E.aide === l ? '' : t(E.aide), lit() ? t(lit()) : '']; };
export const motCouleur = c => [X.couleurs[c][langue()], E.aide === langue() ? '' : X.couleurs[c][E.aide], signes() ? X.couleurs[c][lit()] : ''];
/* pour l'album et la fiche de la maison : la langue apprise puis les langues d'aide de la ville */
export const pourMaison = aides => { const l = [langue(), ...aides]; return Object.fromEntries(Object.keys(CATALOGUE).filter(o => CATALOGUE[o].va === 'maison').map(o => [o, { mot: l.map(q => X.objets[o][q][1]), phrases: [0, 1].map(() => l.map(q => rendre('combien', { o }, q))) }])); };

/* ---------- la petite image d'un objet, prise sur le vrai modèle (aussi pour les meubles, voir maison.js) ---------- */
export function cliche(D, f, teinte, { face, dessus } = {}) {
  const n = 176, R = D.R, rt = new T.WebGLRenderTarget(n, n, { samples: 4 }), sc = new T.Scene(), m = D.meuble(f, { VIGNETTE: 1 }), b = f.boite, ce = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2, ca = new T.PerspectiveCamera(24, 1, .1, 60), g = commun, av = [g.soir.value, g.style.value, g.courbe.value.y], fond = new T.Color(); m.position.set(100, 0, 0); m.rotation.y = face ? 0 : -.5; m.u.teinte.value.copy(teinte); m.u.ambJ.value.set(.85, .85, .88); sc.add(m);
  const d = r / Math.sin(12 * Math.PI / 180) * .98; ca.position.set(100, ce.y + d * (dessus ? .72 : .34), d * (dessus ? .69 : .94)); ca.lookAt(100, ce.y, 0); g.soir.value = 0; g.style.value = 0; g.courbe.value.y = 0; const co = D.u.coupe.value.y; D.u.coupe.value.y = 900; R.getClearColor(fond); const al = R.getClearAlpha(); R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(sc, ca); const px = new Uint8Array(n * n * 4); R.readRenderTargetPixels(rt, 0, 0, n, n, px); R.setRenderTarget(null); R.setClearColor(fond, al); [g.soir.value, g.style.value, g.courbe.value.y] = av; D.u.coupe.value.y = co; rt.dispose(); m.material.dispose();
  const cv = el('canvas', { width: n, height: n }), q = cv.getContext('2d'), im = q.createImageData(n, n); for (let y = 0; y < n; y++) im.data.set(px.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), y * n * 4); q.putImageData(im, 0, 0); return cv.toDataURL();
}
const images = {};
export const image = (D, o, c) => { c = c || S.couleurs[o] || CATALOGUE[o].teint; const k = o + c; return el('img', { src: images[k] || (images[k] = cliche(D, OBJ[o], teinte(c), { face: CATALOGUE[o].f?.pose === 'mur' })), alt: '', draggable: false }); };
/* un objet porté (chapeau, collier…) : il ne s'ajoure pas devant la caméra et ne bouge pas au vent */
export function accroche(D, o, c) { const m = D.meuble(OBJ[o]); m.u.rayon = { value: 1e-4 }; m.u.dehors = { value: 0 }; m.u.teinte.value.copy(teinte(c)); m.renderOrder = 3; return m; }
