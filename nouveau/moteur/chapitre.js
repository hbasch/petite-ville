/* Joue un chapitre : histoires/<ville>-<n>.json (le déroulé) et langues/chapitres/<ville>-<n>.json (les répliques, faites par atelier/chapitres.py).
   Une étape = un habitant à aller voir, puis une suite de pas :
   "5.7"                         réplique ; dite par un habitant, ou à dire par le joueur
   {recit}                       narration dans la langue d'aide
   {choix: [[pas…], …]}          la première réplique de chaque branche est proposée au joueur ; {aide: {…}} pour un geste
   {dis, pieges}                 la bonne réplique à retrouver parmi d'autres (bilan)
   {touche, parmi, montre, faux} le bon objet ; {panier} les bonnes quantités ; {ordre} dans le bon ordre
   {barre: [5], faux}            le calendrier de la semaine : barrer les jours impossibles (0 = lundi) ; ils restent barrés ; {reste: 4} toucher le seul jour libre
   {demande: "nom" | "pays"}, {maison, nom, recit} (un objet gagné ; « recit » dit de qui il vient), {met} et {si, alors, sinon} pour ce que l'histoire retient
   {fuit, de, vers}              un habitant s'en va en courant et disparaît
   {fuit, de, vers, reste: 1}    un habitant arrive en courant et reste là
   {fuit, vers, ouvert: 1}       il s'en va, et la conversation continue avec les autres ; sans « ouvert », la suite n'a plus de réplique
   {revoir: 1}                   les sept bougies (apprendre.js) ; « rappels » et « cartes », à côté des étapes, ne servent qu'à une langue qui a un mot à mot
   Avec {dis} : « repond » donne la réaction à chaque piège, « ardoise » affiche une liste de prix. {recit, dessin} montre un objet.
   place: {id: [repère ou x, …]} déplace un habitant, null le ramène, false le cache ; un quatrième élément donne l'attitude d'un chat (moteur/minou.js).
   tient: {id: "paquet" | "moufles" | null} ce qu'il porte (moteur/habitants.js) ; « joueur » pour le joueur. « place » et « tient » vont dans l'étape, relus quand on reprend la partie, ou parmi les pas, tout de suite. Dans « persos » : « lieu » (un endroit à qui parler, sans personnage), h, vari.
   noir: 0 à 1                  dans l'étape ou parmi les pas : le soir, les lumières de la ville s'éteignent (les lettres sur le toit de l'hôtel, seulement à 1). Dure le temps de l'étape.
   signal: n                    dans l'étape : le soir, la lampe « signal » de decor.json s'allume n fois, puis attend ; vaut aussi pour les étapes suivantes.
   dresse: "nom" | null         de même, dans l'étape ou parmi les pas : une table de fête, rangée dans « tables » (moteur/tablee.js). */
import { json } from './reseau.js'; import { dessin, ajouter } from './objets.js'; import { menu } from './interface.js'; import * as AP from './apprendre.js'; import { bruit } from './ambiance.js'; import { tenir } from './habitants.js'; import * as TA from './tablee.js'; import { syllabaire, sait, lecture, romaji } from './comprendre.js'; import * as ACH from './acheter.js';
const $ = s => document.querySelector(s);
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };
const el = (nom, o = {}, ...enfants) => { const e = Object.assign(document.createElement(nom), o); e.append(...enfants); return e; };
const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const ARRET = Symbol('conversation fermée');
let J = null, UI = null, C = null, niveau = lire('chatter_niveau', 0) ? 1 : 0, tour = 0, rompre = null, recit = false; const VUS = {}; /* narrations déjà lues : elles ne reviennent pas quand on ressort de la maison */

/* ---------- charger ---------- */
/* histoires/chapitres.json : le nombre de chapitres jouables par ville (1 si elle n'y est pas). Le chapitre en cours est dans « chatter_chapitre_<ville> », l'avancée de chacun dans « chatter_ch<n>_<ville> ». */
let COMBIEN = null; const cle = (v, n) => `chatter_ch${n}_${v}`;
/* avant la vente (25/12) : le site public ne propose que le premier chapitre, sauf d'une ville achetée (acheter.js). Ouvrir une fois l'adresse avec « ?complet » rend les autres, pour essayer. */
if (/[?&]complet\b/.test(location.search)) garder('chatter_complet', 1);
const PREMIER = ACH.prives || location.hostname === 'hadrienbasch.com' && !lire('chatter_complet', 0);
/* le premier chapitre est sur le site ; les suivants aussi, sauf quand ils sont réservés aux acheteurs */
const histoire = async (v, i) => i > 1 && ACH.prives ? (await ACH.chapitre(v, i)).h : json(`histoires/${v}-${i}.json`), repliques = async (v, i) => i > 1 && ACH.prives ? (await ACH.chapitre(v, i)).t : json(`langues/chapitres/${v}-${i}.json`);
export const chapitres = v => (PREMIER && !ACH.possede(v) ? 1 : COMBIEN?.[v] || 1), numero = v => Math.min(lire('chatter_chapitre_' + v, 1), chapitres(v)), choisir = (v, n) => garder('chatter_chapitre_' + v, n), etapeDe = (v, n) => lire(cle(v, n), {}).etape || 0;
export async function charger(ville) { [UI, COMBIEN] = await Promise.all([UI || json('langues/chapitres/interface.json'), COMBIEN || json('histoires/chapitres.json')]); const n = numero(ville), textes = i => repliques(ville, i); let h, t; try { [h, t] = await Promise.all([histoire(ville, n), textes(n)]); } catch (e) { if (e.refuse) return charger(ville); throw e; } /* remboursé : retour au premier chapitre */ ajouter(h.dessins); if (t.mots) await AP.preparer(); if (t.langue === 'zh' && !sait()) syllabaire(await json('langues/syllabes-zh.json')); if (t.langue === 'ja') lecture(t.mots, t.aides.length);
  /* les chapitres d'avant : qui commence plus loin a déjà leurs meubles ; là où il y a un mot à mot, leurs mots, leurs voix et leurs phrases à revoir servent encore */
  const avant = await Promise.all(Array.from({ length: n - 1 }, async (_, i) => { const [a, b] = await Promise.all([histoire(ville, i + 1), t.mots && textes(i + 1)]); for (const e of a.etapes) gagner(e.suite, ville); return { n: i + 1, etape: etapeDe(ville, i + 1), h: a, t: b }; }));
  if (t.mots) for (const q of ['mots', 'remarques', 'selon', 'voix']) t[q] = Object.assign({}, ...avant.map(a => a.t[q]), t[q]); return { ville, n, h, t, avant }; }
/* tous les chapitres d'une ville : la maison y lit d'où vient chaque meuble */
export async function histoires(v) { COMBIEN = COMBIEN || await json('histoires/chapitres.json'); return Promise.all(Array.from({ length: chapitres(v) }, async (_, i) => { const [h, t] = await Promise.all([histoire(v, i + 1), repliques(v, i + 1)]); return { h, t }; })); }
/* un personnage du chapitre reprend un modèle existant sous un autre nom */
export function personnages(c, persos) { const o = { ...persos }; for (const [id, q] of Object.entries(c.h.persos || {})) { const m = persos[q.modele] ? q.modele : 'fiona'; o[id] = { ...persos[m], modele: persos[m].modele || m, nom: q.nom }; for (const k of ['h', 'vari', 'lieu']) if (q[k]) o[id][k] = q[k]; } return o; }
export function demarrer(c, jeu) {
  arreter(); J = jeu; C = c; let s = lire(cle(c.ville, c.n), {}); if ((s.version || 1) !== (c.h.version || 1)) s = {}; for (const p of J.M.hab) p.cache = false; for (const q of c.h.habitants) { const p = J.M.hab.find(z => z.id === q.id); p.cache = !!q.cache; p.fuit = 0; p.pose = null; } C.etape = Math.min(s.etape || 0, c.h.etapes.length); C.vu = VUS[cle(c.ville, c.n)] || (VUS[cle(c.ville, c.n)] = {}); C.retient = s.retient || {}; for (const e of c.h.etapes.slice(0, C.etape)) gagner(e.suite); /* une partie commencée avant l'ajout d'un meuble le reçoit */ C.maisons = Object.fromEntries(J.M.hab.map(p => [p.id, [p.x, p.y, p.cap]])); C.prom = [...J.M.prom];
  TA.ranger(); if (c.h.tables) { TA.preparer(J.D); const e = c.h.etapes.slice(0, C.etape + 1).findLast(q => q.dresse !== undefined); if (e?.dresse) dresser(e.dresse); }
  for (const p of gens()) tenir(p); for (let i = 0; i <= C.etape && i < c.h.etapes.length; i++) { deplacer(c.h.etapes[i].place); porter(c.h.etapes[i].tient); } J.refaireSol(); AP.commencer(C, J, { ARRET, attendre, replique, occupe, sansAide }); reglage(); const t = tour, go = () => { if (t === tour) ouvrir(); };
  if (document.body.classList.contains('debut')) $('#partir').addEventListener('click', go, { once: true }); else go();
}
/* coupe la conversation ou la narration en cours (changement de ville, de langue, touche Échap) */
export function arreter() { tour++; if (rompre) { const r = rompre; rompre = null; r(ARRET); } $('#recit')?.remove(); recit = false; AP.fermer(); }
export const attendu = AP.attendu, traduire = () => { AP.traduire(); reglage(); }, actif = () => !!C, occupe = () => recit || AP.ouvert(), fini = () => C.etape >= C.h.etapes.length, etape = () => C.h.etapes[C.etape];
export const but = () => fini() ? UI[J.E.aide].libre.replace('{c}', C.n) : trad(etape().but), cible = () => fini() || recit ? null : J.M.hab.find(p => p.id === etape().qui);
export const mots = () => C.h.mots.map(m => [m.lit ? m.mot + ' ' + m.lit : m.mot, C.t.langue === J.E.aide ? '' : trad(m)]), titreMots = () => UI[J.E.aide].mots.replace('{c}', C.n);
const trad = o => o[J.E.aide] ?? o.en ?? Object.values(o)[0], sauver = () => garder(cle(C.ville, C.n), { version: C.h.version || 1, etape: C.etape, retient: C.retient });
/* attendre un geste du joueur, sauf si la conversation est fermée entre-temps */
const attendre = f => new Promise((oui, non) => { rompre = non; f(v => { if (rompre === non) rompre = null; oui(v); }); });

/* ---------- les étapes ---------- */
const endroit = l => { if (typeof l[0] !== 'string') return l; const r = J.M.decor.reperes[l[0]]; return [r[0] + l[1], r[1] + l[2], 0, l[3]]; }; /* [x, y, cap, attitude] ou [repère, dx, dy, attitude] */
const dresser = nom => TA.dresser(J.D, C.h.tables, nom, J.refaireSol);
const gens = () => [J.moi, ...J.M.hab], porter = tient => { for (const [id, quoi] of Object.entries(tient || {})) tenir(gens().find(p => p.id === id), quoi); };
function deplacer(place) {
  for (const [id, l] of Object.entries(place || {})) {
    const p = J.M.hab.find(q => q.id === id); if (!p) continue; if (l === false) { if (!p.fuit) p.cache = true; continue; } p.fuit = 0; p.cache = false; const m = C.prom.find(q => q.p === p); let [x, y, cap, pose] = l ? endroit(l) : C.maisons[id]; p.pose = pose;
    if (!J.sol.libre(x, y)) [x, y] = J.sol.proche(x, y); Object.assign(p, { x, y, cap: cap || 0, cap0: cap || 0, trajet: null, vit: 0 }); if (m) J.M.prom = l ? J.M.prom.filter(q => q !== m) : J.M.prom.includes(m) ? J.M.prom : [...J.M.prom, m];
  }
}
/* la dernière valeur de « signal » donnée par les étapes : elle dure jusqu'à la suivante */
export const signal = () => C ? C.h.etapes.slice(0, C.etape + 1).reduce((n, e) => e.signal ?? n, 0) : 0;
async function ouvrir() {
  const t = tour, e = etape(); J.noir(e?.noir ?? 0); J.objectif(); if (!e) return; if (e.soir !== undefined && e.soir !== J.E.soir) { recit = true; await J.moment(e.soir); if (t !== tour) return; recit = false; }
  if ((e.avant || !C.etape && C.h.resume) && !C.vu[C.etape]) { C.vu[C.etape] = 1; try { if (!C.etape && C.h.resume) await carte(titreResume(), resume()); if (e.avant) await narrer(e.avant.recit, e.avant.dessin); } catch (x) { if (x !== ARRET) throw x; } }
}
async function suivante() { C.etape++; sauver(); reglage(); if (fini()) { J.objectif(); J.finir(); return; } const e = etape(); porter(e.tient); if (e.dresse !== undefined) dresser(e.dresse); if (e.place) { deplacer(e.place); J.refaireSol(); } await ouvrir(); }
/* le joueur aborde un habitant : l'étape si c'est lui qu'on cherche, sinon un bavardage */
export async function parler(p) {
  tour++; AP.conversation(); if (fini() || etape().qui !== p.id) return bavarder(p); const e = etape();
  try { await jouer(e.suite, e); } catch (x) { if (x === ARRET) return; throw x; } J.fermer(); await suivante();
}
function bavarder(p) {
  const l = C.t.bavardages[p.id], u = J.UI[J.E.aide]; J.dlg.libre = 1; const signe = [[u.repondre, ''], () => { J.saluer(J.moi); J.fermer(); }]; if (!l) { J.bulle([p.c.nom + ' ' + u.signe, '']); return J.reponses([signe]); }
  const i = J.E.soir ? 2 : C.etape >= (C.h.bavarde[p.id] ?? 99) ? 1 : 0, q = l[i][niveau] ?? l[i][0], r = ligne(q, p.id); J.dlg.libre = 0; J.dlg.p.parle = .6 + r[0].length * .05; J.voix(C.t.voix[p.id + '|' + q[0]]); if (p.c.felin) bruit('miaou'); J.bulle(r); AP.entendre(null, r); J.reponses([signe]);
}

/* ---------- les répliques ---------- */
/* « zh_lit », « ja_lit » : la ligne de pinyin ou de romaji, où le pays et les mots gardent leur prononciation */
const PAYS = () => UI.pays[lire('chatter_pays', 0)] || UI.pays[0], jokers = (s, l) => (s || '').replace('{n}', lire('chatter_nom', 'Alex')).replace('{sp}', () => epeler()).replace('{sw}', () => epeler(true)).replace(l === 'fr' ? /de \{pays\}/ : /\{(country|país|ülke|paese|lugar|kraj|国)\}/, () => PAYS()[l] || PAYS().en);
/* le prénom lettre par lettre ; « faux » échange deux lettres différentes */
function epeler(faux) { const l = [...lire('chatter_nom', 'Alex').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase()]; if (!l.length) l.push(...'ALEX'); if (faux) { const i = l.findIndex((c, k) => k && c !== l[k - 1]); if (i > 0) [l[i - 1], l[i]] = [l[i], l[i - 1]]; else l.push('E'); } return l.join(' - '); }
const sansAide = () => !!(C.etape < C.h.etapes.length && etape().sansAide);
const ligne = (q, qui, toujours) => { const a = C.t.aides, i = a.indexOf(J.E.aide), sans = !toujours && sansAide(); return [jokers(q[0], C.t.langue), sans ? '' : J.E.aide === C.t.langue ? '' : jokers(q[i < 0 ? 1 : i + 1], i < 0 ? a[0] : J.E.aide), ...(C.t.mots ? [C.t.selit === '*' || !sans && C.t.selit === J.E.aide ? jokers(q[a.length + 1], C.t.langue + '_lit') : '', enregistree(q[0], qui)] : [])]; };
/* la voix d'une réplique ; celles du joueur sont muettes, sauf si un habitant dit exactement la même phrase */
const enregistree = (t, qui) => C.t.voix[qui + '|' + t] || Object.entries(C.t.voix).find(([c]) => c.slice(c.indexOf('|') + 1) === t)?.[1];
/* « c » : un chapitre d'avant, pour une phrase à revoir */
const replique = (k, toujours, c = C) => { const r = c.t.repliques[k]; if (!r) throw new Error('réplique ' + k); const q = r.niveaux[niveau] ?? r.niveaux[0]; return { k, qui: r.qui, textes: ligne(q, r.qui, toujours), voix: C.t.voix[r.qui + '|' + q[0]] }; };
let dite = ['', '']; /* la dernière réplique, pour la remettre à l'écran après une erreur */
function dire(qui, textes, voix, k) { dite = textes; const p = J.M.hab.find(q => q.id === qui) || J.dlg.p; if (p !== J.dlg.p) J.tourner(p); p.parle = .6 + textes[0].length * .05; J.voix(voix); if (p.c.felin) bruit('miaou'); J.bulle(textes); AP.entendre(k, textes); }
const proposer = (l, parlee = true) => attendre(ok => { J.reponses(l.map((t, i) => [t, () => { if (parlee) J.moi.parle = .8; $('#reponses').replaceChildren(); setTimeout(() => ok(i), parlee ? 450 : 0); }]), parlee); if (parlee) AP.reponses(); });
/* une réplique du joueur : à lire et à toucher, ou à retrouver lui-même ; « Voir la phrase » la redonne comme d'habitude */
const repondre = async r => { if (!AP.rappel(r.k, r.textes) || await attendre(ok => AP.composer(r.k, r.textes, ok)) === 'voir') await proposer([r.textes]); AP.vue(r.k, r.textes[0]); };
const suite = () => proposer([[UI[J.E.aide].suite, '']], false), duJoueur = s => (typeof s === 'string' && C.t.repliques[s].qui === 'joueur') || s?.choix || s?.dis || s?.touche || s?.panier || s?.ordre || s?.barre || s?.reste !== undefined || s?.demande;

/* ce que l'histoire donne pour la maison */
function gagner(pas, v = C.ville) { if (!pas.some(s => s.maison)) return; const m = lire('chatter_maison', {}); m[v] = [...new Set([...(m[v] || []), ...pas.filter(s => s.maison).map(s => s.maison)])]; garder('chatter_maison', m); }
async function jouer(pas, e, apres) {
  /* « apres » : ce qui suit la branche, pour ne pas demander « Suite » juste avant une réponse du joueur */
  for (let i = 0; i < pas.length; i++) {
    const s = pas[i], puis = pas[i + 1] ?? apres; if (typeof s === 'string') { const r = replique(s); if (r.qui === 'joueur') { await repondre(r); continue; } dire(r.qui, r.textes, r.voix, s); if (!duJoueur(puis)) await suite(); }
    else if (s.dit) { dire(s.qui, ligne(s.dit)); await suite(); }
    else if (s.recit && !s.maison) await narrer(s.recit, s.dessin);
    else if (s.fuit) await fuir(s);
    else if (s.noir !== undefined) J.noir(s.noir);
    else if (s.place || s.tient || s.dresse !== undefined) { deplacer(s.place); porter(s.tient); if (s.dresse !== undefined) dresser(s.dresse); }
    else if (s.revoir) await AP.reviser(true);
    else if (s.choix) { const o = s.choix.map(b => typeof b[0] === 'string' ? replique(b[0]).textes : [trad(b[0].aide), '']), k = await proposer(o, s.choix.some(b => typeof b[0] === 'string')); if (typeof s.choix[k][0] === 'string') AP.vue(s.choix[k][0], o[k][0]); await jouer(s.choix[k].slice(1), e, puis); }
    else if (s.dis) { let l = melange([s.dis, ...s.pieges]); for (;;) { const choix = proposer(l.map(q => replique(q).textes)); if (s.ardoise) $('#reponses').prepend(ardoise(s.ardoise)); const k = await choix; if (l[k] === s.dis) { AP.vue(s.dis, replique(s.dis).textes[0]); break; } const faux = l[k], r = s.repond?.[faux]; l = l.filter(q => q !== faux); if (r) { const v = replique(r); dire(v.qui, v.textes, v.voix, r); } secouer($('#bulle')); } }
    else if (s.touche || s.panier || s.ordre) await toucher(s);
    else if (s.barre || s.reste !== undefined) await calendrier(s);
    else if (s.demande) await demander(s.demande);
    else if (s.maison) { gagner([s]); bruit('cadeau'); await carte(el('div', { className: 'gain', innerHTML: dessin(s.maison) }), el('small', { textContent: UI[J.E.aide].maison }), el('p', { textContent: s.nom, lang: C.t.langue }), ...(s.recit ? [el('p', { className: 'don', textContent: trad(s.recit) })] : [])); }
    else if (s.met) C.retient[s.met] = 1;
    else if (s.si) await jouer(C.retient[s.si] ? s.alors : s.sinon, e, puis);
    else throw new Error('pas inconnu : ' + JSON.stringify(s));
  }
}

/* ---------- narration, questions, objets ---------- */
/* une carte au milieu de l'écran, sans personnage ; le reste du jeu attend */
async function carte(...contenu) {
  $('#recit')?.remove(); recit = true; $('#bulle').classList.remove('la'); $('#reponses').replaceChildren(); const b = el('button', { textContent: UI[J.E.aide].suite, type: 'button' }), d = el('section', { id: 'recit', lang: J.E.aide }, el('div', {}, ...contenu, b)); d.setAttribute('role', 'dialog'); document.body.append(d); b.focus({ preventScroll: true });
  try { return await attendre(ok => { b.onclick = () => ok(); d.valider = ok; }); } finally { d.remove(); recit = false; }
}
let lue = null; /* la narration à l'écran, pour la traduire si le joueur change de langue */
export function traduireRecit() { const p = $('#recit .lue'); if (!p) return; p.textContent = trad(lue); $('#recit').lang = J.E.aide; $('#recit > div > button').textContent = UI[J.E.aide].suite; }
const narrer = (r, d) => { lue = r; if (J.dlg) J.voix(null); return carte(...(d ? [el('div', { className: 'gain', innerHTML: dessin(d) })] : []), el('p', { className: 'lue', textContent: trad(r) })); };
/* « resume » du déroulé : l'histoire des chapitres d'avant, montrée au début du chapitre puis dans le journal, qui s'ouvre en touchant l'objectif et redit les missions déjà faites */
const titreResume = () => el('small', { textContent: UI[J.E.aide].jusquici }), resume = () => { lue = C.h.resume; return el('p', { className: 'lue resume', textContent: trad(lue) }); };
export async function journal() {
  if (!C || recit || J.dlg || document.body.classList.contains('debut')) return; const l = el('ol', { className: 'journal' }, ...C.h.etapes.slice(0, C.etape + 1).map((e, i) => el('li', { className: i < C.etape ? 'fait' : 'encours', textContent: trad(e.but) })));
  try { await carte(el('h2', { textContent: trad(C.h.titre) }), ...(C.h.resume ? [titreResume(), resume()] : []), l); } catch (x) { if (x !== ARRET) throw x; }
}
const ardoise = l => el('dl', { className: 'ardoise' }, ...l.flatMap(([o, prix]) => [el('dt', { innerHTML: dessin(o) }), el('dd', { textContent: prix })]));
async function fuir({ fuit, de, vers, reste, ouvert }) {
  if (reste || ouvert) { $('#bulle').classList.remove('la'); $('#reponses').replaceChildren(); } else J.fermer(); const p = J.M.hab.find(q => q.id === fuit); if (de) deplacer({ [fuit]: de }); p.cache = false; J.refaireSol(); p.trajet = J.sol.aller([p.x, p.y], endroit(vers)); p.fuit = 1; p.reste = reste; recit = true;
  try { await attendre(ok => setTimeout(ok, 2200)); } finally { recit = false; }
  if (reste || ouvert) J.refaireSol();
}
async function demander(quoi) {
  const u = UI[J.E.aide]; if (quoi === 'pays') { const g = el('div', { className: 'liste' }, ...UI.pays.map((p, i) => [p, i]).filter(([p]) => p[C.t.langue] && !(C.t.langue === 'fr' && p.fr === 'de France')).sort((a, b) => (b[0].dabord === J.E.aide) - (a[0].dabord === J.E.aide)).map(([p, i]) => el('button', { type: 'button', textContent: p[C.t.langue + '_nom'] || p[C.t.langue].replace(C.t.langue === 'it' ? /^(dall'|dal |dalla |dagli |da )/ : C.t.langue === 'pt' ? /^(dos |do |da |de )/ : /^(du |de |des |d')/, ''), lang: C.t.langue, onclick: () => { garder('chatter_pays', i); $('#recit').valider(); } }, ...(C.t.selit === '*' ? [el('small', { textContent: p[C.t.langue + '_lit'] + ' · ' + (J.E.aide === 'fr' ? p.fr.replace(/^(du |de |des |d')/, '') : p[J.E.aide]), lang: J.E.aide })] : [])))), fini = carte(el('p', { textContent: u.pays }), g); $('#recit > div > button').remove(); return fini; }
  const c = el('input', { type: 'text', maxLength: 16, value: lire('chatter_nom', ''), autocomplete: 'off' }); c.setAttribute('aria-label', u.nom); c.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') $('#recit').valider(); }; const fin = carte(el('p', { textContent: u.nom }), c); $('#recit > div > button').textContent = u.valider; c.focus({ preventScroll: true }); await fin; const n = c.value.trim(); garder('chatter_nom', n || 'Alex');
}
const secouer = e => { e.classList.remove('secoue'); void e.offsetWidth; e.classList.add('secoue'); };
/* on se trompe : quelqu'un corrige, puis la demande revient à l'écran */
function corriger(s, boite) {
  const demande = [J.dlg.p, dite]; let retour = 0;
  return b => { secouer(b); if (!s.faux) return; const r = replique(s.faux); dire(r.qui, r.textes, r.voix, s.faux); clearTimeout(retour); retour = setTimeout(() => { if (boite.isConnected) dire(demande[0].id, demande[1]); }, 2600); };
}
/* la semaine, dans la langue apprise ; les jours barrés restent dans ce que l'histoire retient */
function calendrier(s) {
  const boite = el('div', { className: 'plateau' }), g = el('div', { className: 'semaine' }), rate = corriger(s, boite), deja = C.retient.barres || [], choisis = new Set(), nom = (i, l) => new Date(2024, 0, 1 + i).toLocaleDateString(l, { weekday: 'long' });
  return attendre(ok => {
    const fin = () => { $('#reponses').replaceChildren(); ok(); };
    for (let i = 0; i < 7; i++) {
      const b = el('button', { type: 'button', className: 'jour' }, el('b', { textContent: nom(i, C.t.langue), lang: C.t.langue }), ...(sansAide() || niveau || J.E.aide === C.t.langue ? [] : [el('small', { textContent: nom(i, J.E.aide), lang: J.E.aide })])); b.dataset.jour = i; if (deja.includes(i)) { b.disabled = true; b.classList.add('place'); } g.append(b);
      b.onclick = () => { if (s.reste !== undefined) return i === s.reste ? fin() : rate(b); choisis.has(i) ? choisis.delete(i) : choisis.add(i); b.setAttribute('aria-pressed', choisis.has(i)); };
    }
    boite.append(g); if (s.barre) boite.append(el('button', { type: 'button', className: 'pret', lang: J.E.aide, textContent: UI[J.E.aide].pret, onclick: () => { const bon = s.barre.filter(i => !deja.includes(i)); if (choisis.size === bon.length && bon.every(i => choisis.has(i))) { C.retient.barres = [...deja, ...bon]; return fin(); } choisis.clear(); for (const b of g.children) b.removeAttribute('aria-pressed'); rate(g); } }));
    $('#reponses').replaceChildren(boite); J.attendre();
  });
}
/* un mot à toucher dans une langue qui s'écrit autrement : sa prononciation dessous ; un kana montré seul se lit comme une lettre (« は » : ha) */
const prononciation = (o, tous) => C.t.selit !== '*' ? '' : C.t.langue === 'ja' && tous.every(x => x.length < 2) ? romaji(o) : C.t.mots[o]?.[C.t.aides.length] || '';
function toucher(s) {
  const boite = el('div', { className: 'plateau' }), voulu = s.panier || {}, mis = {}, rate = corriger(s, boite); let rang = 0;
  if (s.montre) boite.append(el('div', { className: 'montre', innerHTML: dessin(s.montre) }));
  return attendre(ok => {
    const fin = () => { $('#reponses').replaceChildren(); ok(); }, l = el('div', { className: 'objets' }), objets = s.ordre ? melange(s.ordre) : s.parmi;
    for (const o of objets) {
      const d = dessin(o), b = el('button', { type: 'button', className: 'objet' }); if (d) b.innerHTML = d; else { b.textContent = o; b.lang = C.t.langue; const l = prononciation(o, objets); if (l) { b.classList.add('lu'); b.append(el('em', { textContent: l })); } } b.dataset.objet = o; b.setAttribute('aria-label', o.replace('_', ' ')); l.append(b);
      b.onclick = () => {
        if (s.touche) { if (o === s.touche) fin(); else rate(b); }
        else if (s.ordre) { if (o !== s.ordre[rang]) return rate(b); b.disabled = true; b.classList.add('place'); b.dataset.nombre = ++rang; if (rang === s.ordre.length) fin(); }
        else { mis[o] = ((mis[o] || 0) + 1) % Math.max(6, (voulu[o] || 0) + 3); b.dataset.nombre = mis[o] || ''; }
      };
    }
    boite.append(l); if (s.panier) boite.append(el('button', { type: 'button', className: 'pret', lang: J.E.aide, textContent: UI[J.E.aide].pret, onclick: () => { if (objets.every(o => (mis[o] || 0) === (voulu[o] || 0))) return fin(); for (const b of l.children) { mis[b.dataset.objet] = 0; b.dataset.nombre = ''; } rate(l); } }));
    $('#reponses').replaceChildren(boite); J.attendre();
  });
}

/* ---------- accueil et fin ---------- */
/* « Mon niveau » sous les deux questions de l'accueil ; « seul » : la langue n'a qu'un niveau, on l'annonce sans le demander */
export async function accueil(aide, seul) {
  UI = UI || await json('langues/chapitres/interface.json'); COMBIEN = COMBIEN || await json('histoires/chapitres.json'); const u = UI[aide]; if (!$('#r3')) $('#partir').before(el('p', { id: 'q3' }), el('div', { id: 'r3' })); $('#q3').textContent = u.niveau;
  if (seul !== undefined) { $('#r3').replaceChildren(el('span', { className: 'seul', textContent: u.seul[seul] })); return; }
  $('#r3').replaceChildren(...u.niveaux.map((t, i) => { const b = el('button', { type: 'button', textContent: t, onclick: () => { niveau = i; garder('chatter_niveau', i); accueil(aide); } }); b.setAttribute('aria-pressed', i === niveau); return b; }));
}
const relancer = () => { $('#fin').classList.remove('la'); menu(false); J.ville(C.ville, true); }, recommencer = () => { garder(cle(C.ville, C.n), {}); delete VUS[cle(C.ville, C.n)]; relancer(); };
/* dans les réglages, dès la deuxième étape : repartir du début du chapitre ; un deuxième appui confirme */
let retour = 0;
function reglage() {
  const u = UI[J.E.aide], b = $('#recommencer') || el('button', { id: 'recommencer', type: 'button' }), dire = sur => { clearTimeout(retour); b.classList.toggle('sur', sur); b.textContent = sur ? u.certain : u.rejouer; if (sur) retour = setTimeout(dire, 4000, false); };
  $('#demain').hidden = PREMIER; // bouton d'essai : pas pour les joueurs du site
  $('#demain').before(b); b.hidden = !C.etape; b.lang = J.E.aide; dire(false); b.onclick = () => b.classList.contains('sur') ? recommencer() : dire(true);
}
export function boutonRejouer() { let b = $('#rejouer'); if (!b) { b = el('button', { id: 'rejouer', type: 'button' }); $('#fin').append(b); } AP.bilan(C, J.E.aide); b.textContent = UI[J.E.aide].rejouer; b.onclick = recommencer;
  annoncer(C.ville, J.E.aide, $('#encore'));
  /* le chapitre d'après, s'il existe */
  let s = $('#chapitresuivant'); garder('chatter_fini_' + C.ville, 1); const vendu = C.n >= chapitres(C.ville) && C.n < (COMBIEN?.[C.ville] || 1) && ACH.enVente(); if (C.n >= chapitres(C.ville) && !vendu) return s?.remove(); if (!s) { s = el('button', { id: 'chapitresuivant', type: 'button' }); $('#encore').before(s); } s.textContent = vendu ? UI[J.E.aide].acheter.replace('{p}', ACH.prix(J.E.aide)) : UI[J.E.aide].suivant.replace('{c}', C.n + 1); s.onclick = () => { if (vendu) { location.href = ACH.lien(C.ville, J.E.aide); return; } choisir(C.ville, C.n + 1); relancer(); }; }
/* le premier chapitre est gratuit, la suite se paie : dit en court à l'accueil et en entier à la fin du chapitre (« gratuit » : [avant la vente, en vente, et les deux en court]), pour une ville dont la suite n'est pas ouverte */
function annoncer(v, aide, avant) {
  const id = avant.id + '-gratuit'; let p = $('#' + id); if (!ACH.vend || chapitres(v) >= (COMBIEN?.[v] || 1)) return p?.remove();
  if (!p) { p = el('p', { id, className: 'gratuit' }); avant.before(p); } p.lang = aide; p.textContent = UI[aide].gratuit[(ACH.enVente() ? 1 : 0) + (avant.id === 'partir' ? 2 : 0)].replace('{p}', ACH.prix(aide));
}
/* le choix du chapitre, sous « Mon niveau », pour une ville qui en a plusieurs ; « change » recharge la ville */
export function choixChapitre(v, aide, change) {
  if (!$('#r4')) $('#partir').before(el('p', { id: 'q4' }), el('div', { id: 'r4' })); const k = chapitres(v), u = UI[aide]; $('#q4').hidden = $('#r4').hidden = k < 2; $('#q4').textContent = u.chapitre; annoncer(v, aide, $('#partir'));
  $('#r4').replaceChildren(...Array.from({ length: k }, (_, i) => { const b = el('button', { type: 'button', textContent: i + 1, onclick: () => { if (numero(v) === i + 1) return; choisir(v, i + 1); change(); } }); b.setAttribute('aria-label', `${u.chapitre} ${i + 1}`); b.setAttribute('aria-pressed', numero(v) === i + 1); return b; }));
}
