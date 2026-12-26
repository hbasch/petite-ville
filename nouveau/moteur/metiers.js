/* Les activités qu'on refait quand on veut, en dehors de l'histoire : tenir le stand de pain, livrer des colis, pêcher, compter les canards, cueillir des fleurs.
   Tous les textes sont dans langues/metiers/<ville>.json : [langue apprise, français, espagnol]. {n} un nombre en lettres, {x} une liste d'objets.
   Chaque activité a trois niveaux, qui montent quand on la refait. L'avancée est dans le sac de la ville (achats.js), sous « metiers » : fois {activité: combien}, vu {chemins et annonces}.
   Pendant une activité et dans un quartier, ce module mène la partie à la place de chapitre.js (cible, but, parler…) ; quartiers.js pose les décors. */
import { json } from './reseau.js'; import * as AC from './achats.js'; import * as IU from './interface.js'; import * as CH from './chapitre.js'; import * as QU from './quartiers.js'; import { voiler } from './boutique.js'; import { dessin, ajouter } from './objets.js'; import { tenir } from './habitants.js'; import { bruit } from './ambiance.js';
const { $, el, melange } = AC, LANGUES = ['en', 'fr', 'es'], ARRET = Symbol('fermé'), auHasard = l => l[Math.floor(Math.random() * l.length)], entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
let T = null, V = null, J = null, Q = null, MI = null, rompre = null, affiche = false, marcheurs = [], S = {}, canards = [], bouchon = null, fleurs = [], t = 0; const mots = new Map(), dits = {};
export async function charger(v) { if (V === v) return; T = v ? await json(`langues/metiers/${v}.json`) : null; V = v; if (T) ajouter2(); }
const ajouter2 = () => ajouter(T.dessins);
export const gens = () => T.gens, nomLieu = id => T.noms[id], u = (k, a = {}) => T.interface[T.interface[J.E.aide] ? J.E.aide : 'en'][k].replace(/\{(\w+)\}/g, (_, q) => a[q] ?? '');
export const memoire = () => { const s = AC.sac(); s.metiers = s.metiers || {}; s.metiers.fois = s.metiers.fois || {}; s.metiers.vu = s.metiers.vu || {}; return s.metiers; }, faites = () => Object.keys(memoire().fois).length;
const niveau = k => Math.min(3, 1 + (memoire().fois[k] || 0));

/* ---------- les phrases ---------- */
const langue = () => Math.max(0, LANGUES.indexOf(J.E.aide)), nombre = n => T && LANGUES.map(l => T.nombres[l][n]), maj = s => s.replace(/\p{L}/u, c => c.toLocaleUpperCase());
/* remplit une phrase dans ses trois langues */
const phrase = (p, a = {}) => p.map((s, i) => maj(s.replace(/\{(\w+)\}/g, (_, q) => { const v = a[q] ?? a[q.toLowerCase()], w = typeof v === 'number' ? T.nombres[LANGUES[i]][v] : Array.isArray(v) ? v[i] : v; return q !== q.toLowerCase() ? maj(w) : w; })));
const lue = p => [p[0], langue() ? p[langue()] : '', ''], liste = l => LANGUES.map((_, i) => l.map(q => q[i]).reduce((a, b, k) => k === l.length - 1 ? a + T.et[i] + b : a + ', ' + b));

/* ---------- la conversation ---------- */
const attendre = f => new Promise((oui, non) => { rompre = non; f(v => { if (rompre === non) rompre = null; oui(v); }); });
/* « cache » : on lit ou on écoute d'abord ; toucher la bulle grisée montre la traduction */
function dit(p, cache, qui) { const l = lue(p); J.dlg.libre = 0; J.dlg.p.parle = .6 + l[0].length * .05; J.bulle(l); if (cache) voiler(); if (qui) $('#qui').textContent = qui; }
const proposer = (l, image) => { const r = attendre(ok => J.reponses(l.map((p, i) => [lue(p), () => { J.moi.parle = .8; $('#reponses').replaceChildren(); setTimeout(() => ok(i), 350); }]), true)); if (image) $('#reponses').prepend(el('div', { className: 'montre', innerHTML: dessin(image) })); return r; };
const secouer = () => { const e = $('#bulle'); e.classList.remove('secoue'); void e.offsetWidth; e.classList.add('secoue'); IU.sons.rate(); };
function paie(p, n) { AC.gagner(n); bruit('caisse'); IU.sons.bravo(); const l = lue(p); J.dlg.p.parle = 1.5; J.bulle([l[0], [l[1], u('gagne', { p: AC.signe(n) })].filter(Boolean).join(' '), '']); }
const compter = k => { const f = memoire().fois; f[k] = (f[k] || 0) + 1; AC.sauver(); };
/* un message au milieu de l'écran */
export async function carte(texte) { $('#recit')?.remove(); affiche = true; J.moi.trajet = null; const b = el('button', { type: 'button', textContent: u('ok') }), d = el('section', { id: 'recit', lang: J.E.aide }, el('div', {}, el('p', { textContent: texte }), b)); d.setAttribute('role', 'dialog'); document.body.append(d); b.focus({ preventScroll: true }); await new Promise(ok => { b.onclick = ok; }); d.remove(); affiche = false; }

/* ---------- ce que jeu.js demande ---------- */
export const mene = () => !!T && (!!MI || !!Q || affiche), actif = () => true, occupe = () => affiche, enCours = () => MI?.type;
const hab = id => J.M.hab.find(p => p.id === id), QUI = { angus: 'pecher', isla: 'compter', hamish: 'cueillir' };
export const cible = () => affiche ? null : MI ? MI.rendre ? hab('hamish') : null : Q ? Object.entries(QUI).filter(([, k]) => !memoire().fois[k]).map(([id]) => hab(id)).find(Boolean) || null : null;
export const but = () => !MI ? u('but_' + Q) : MI.type === 'livrer' ? u('but_livrer', { x: MI.indice[0] }) : MI.type === 'cueillir' ? MI.rendre ? u('but_rendre') : u('but_cueillir', { x: MI.demande[0], n: MI.fait, m: MI.total }) : MI.type === 'vendre' ? u('but_vendre') : u('but_' + Q);
export function arreter() { if (rompre) { const r = rompre; rompre = null; r(ARRET); } if (MI?.type === 'vendre') { MI = null; for (const c of clients()) { c.cache = true; } marcheurs = []; } if (J?.dlg) J.dlg.recul = 1; }
export function quitter() { arreter(); MI = null; if (J?.moi) tenir(J.moi, null); marcheurs = []; S = {}; canards = []; fleurs = []; bouchon = null; affiche = false; for (const e of mots.values()) e.remove(); mots.clear(); Q = null; }
/* les endroits et les objets des activités ; « L » : les endroits à qui l'on parle */
export function installer(q, jeu, L) {
  J = jeu; Q = q || null; MI = null; const c = QU.config();
  if (!q) {
    const st = c.stands.find(s => s.o === 'pain'), r = J.M.decor.reperes, po = r['POST OFFICE']; S.vendre = QU.endroit('vendre', st.x + Math.sin(st.cap) * 1.15, st.y - Math.cos(st.cap) * 1.15, { nom: 'Tom', metier: 'vendre' }); S.livrer = QU.endroit('livrer', po[0] - .15, po[1] - 1, { nom: 'Post Office', metier: 'livrer' });
    S.portes = T.livrer.lieux.map((l, i) => { const e = QU.endroit('livraison-' + i, r[l.r][0] + l.dx, r[l.r][1] + l.dy, { nom: maj(l.nom[0].replace('the ', '')), metier: 'porte', h: 1.3 }); e.l = l; e.i = i; e.cache = true; return e; }); L.push(S.vendre, S.livrer, ...S.portes);
  } else {
    const k = c.quartiers[q]; canards = (k.canards || []).map(([x, y, cap, o]) => { const m = QU.pose({ o, x, y, cap, z: -.72, ombre: 0 }); m.libre = 1; m.ph = Math.random() * 6; m.x0 = x; m.y0 = y; m.scale.setScalar(1.35); return m; }); if (k.bouchon) { bouchon = QU.pose({ o: 'bouchon', x: k.bouchon[0], y: k.bouchon[1], z: -.72, ombre: 0 }); bouchon.libre = 1; }
    fleurs = (k.fleurs || []).map(([x, y, o, c], i) => { const m = QU.pose({ o: o === 't' ? 'tulipe' : 'marguerite', x, y, cap: i * 1.3, z: .09, c: T.couleurs[c], ombre: 0 }); m.libre = 1; m.scale.setScalar(1.5); const e = QU.endroit('fleur-' + i, x, y, { nom: 'Hamish', metier: 'fleur', fleur: c, h: .5 }); e.m = m; e.cache = true; L.push(e); return e; });
  }
}
/* les activités s'ouvrent après la matinée de travail du premier chapitre */
const ouvertes = () => !!Q || QU.avance(3);
export function nommer() { if (!J || !T) return; for (const k of ['vendre', 'livrer']) if (S[k]) { S[k].cache = !ouvertes(); S[k].c.invite = u(k); } for (const p of S.portes || []) p.c.invite = u('ici'); for (const f of fleurs) f.c.invite = u('cueille'); for (const [id, k] of Object.entries(QUI)) { const p = hab(id); if (p) p.c.invite = u(k); } }
/* cueillir une bonne fleur ne demande pas de conversation */
export function prendre(e) {
  if (MI?.type !== 'cueillir' || !MI.reste[e.c.fleur]) return false; MI.reste[e.c.fleur]--; MI.fait++; e.cache = true; e.m.cachee = true; IU.sons.pose(MI.fait); J.saluer(J.moi); if (MI.fait === MI.total) { MI.rendre = true; for (const f of fleurs) f.cache = true; IU.sons.trouve(); } J.objectif(); return true;
}
export async function parler(p) {
  let ouvert = false; try { const k = p.c.metier || (Q ? QUI[p.id] : null); if (k === 'vendre') await vendre(p); else if (k === 'livrer') await livrer(p); else if (k === 'porte') await porte(p); else if (k === 'fleur') await gronder(); else if (k === 'pecher') await pecher(p); else if (k === 'compter') await regarder(p); else if (k === 'cueillir') await cueillir(p); else if (MI?.type === 'livrer' && !Q) ouvert = await demander(p); else await bavarder(p); } catch (e) { if (e === ARRET) return; throw e; }
  if (ouvert) return; if (J.dlg) J.fermer(); J.objectif(); nommer();
}
async function bavarder(p) { const l = T.bavardages[p.id] || T.bavardages['*'], i = dits[p.id] = ((dits[p.id] ?? -1) + 1) % l.length; dit(l[i]); await proposer([T.au_revoir[i % 2]]); }

/* ---------- marcher jusqu'à un endroit ---------- */
const aller = (p, x, y, v = 1.7) => { p.trajet = J.sol.aller([p.x, p.y], [x, y]); return new Promise(ok => marcheurs.push({ p, v, ok })); }, venir = (p, x, y) => attendre(ok => { aller(p, x, y, 2.1).then(ok); });
export function pas(dt) {
  t += dt; if (!J || !T) return;
  marcheurs = marcheurs.filter(m => { const { p } = m; let r = m.v * dt; while (p.trajet?.length && r > 0) { const [x, y] = p.trajet[0], d = Math.hypot(x - p.x, y - p.y), q = Math.min(r, d); if (d > 1e-3) { p.cap = p.cap0 = Math.atan2(x - p.x, -(y - p.y)); p.x += (x - p.x) / d * q; p.y += (y - p.y) / d * q; } r -= q; if (q >= d - 1e-6) p.trajet.shift(); } const va = !!p.trajet?.length; p.vit += ((va ? m.v : 0) - p.vit) * Math.min(1, dt * 8); if (va) return true; p.cap = p.cap0 = 0; p.vit = 0; m.ok(); return false; });
  for (const m of canards) { m.position.set(m.x0 + Math.sin(t * .21 + m.ph) * .35, -.72 + Math.sin(t * 1.7 + m.ph) * .012, -(m.y0 + Math.cos(t * .17 + m.ph) * .25)); m.rotation.y += Math.sin(t * .3 + m.ph) * dt * .25; } if (bouchon) bouchon.position.y = -.72 + Math.sin(t * 2.2) * .02 - (bouchon.tire ? .1 + .05 * Math.sin(t * 17) : 0);
  etiquettes();
}
/* une étiquette jaune au-dessus de chaque activité */
function etiquettes() {
  const l = Q ? Object.entries(QUI).map(([id, k]) => [hab(id), k]) : [[S.vendre, 'vendre'], [S.livrer, 'livrer']], oui = !J.dlg && !MI && !affiche && !$('#recit') && !document.body.classList.contains('debut') && ouvertes();
  for (const [p, k] of l) { if (!p) continue; let e = mots.get(k); if (!e) { e = el('div', { className: 'etiquette metier' }); e.setAttribute('aria-hidden', 'true'); document.body.append(e); mots.set(k, e); } const w = u('e_' + k), la = oui && !p.cache && Math.hypot(p.x - J.moi.x, p.y - J.moi.y) > 2; if (e.textContent !== w) e.textContent = w; e.classList.toggle('la', la); if (la) { const [x, y] = J.ecran(p.x, p.y, p.endroit ? 2.55 : p.c.h + .25); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; } }
}

/* ---------- tenir le stand : l'ordre, le panier, le prix, la monnaie ---------- */
const clients = () => ['ailsa', 'graham', 'ewan', 'priya'].map(hab).filter(Boolean);
const quoi = (p, n) => T.vendre.produits[p][n > 1 ? 'des' : 'un'].map((s, i) => s.replace('{n}', T.nombres[LANGUES[i]][n])), panierDit = o => liste(Object.entries(o).map(([p, n]) => quoi(p, n)));
/* des images à toucher : combien de chaque ; rend ce qu'on a mis */
function panier(noms, prix) {
  J.taire(); return attendre(ok => { const mis = {}, l = el('div', { className: 'objets' }, ...noms.map(o => { const b = el('button', { type: 'button', className: 'objet', innerHTML: dessin(o) }); b.dataset.objet = o; b.setAttribute('aria-label', T.vendre.produits[o].un[0]); if (prix) b.append(el('small', { className: 'prix', textContent: AC.signe(T.vendre.produits[o].prix) })); b.onclick = () => { mis[o] = ((mis[o] || 0) + 1) % 7; b.dataset.nombre = mis[o] || ''; IU.sons.pose(mis[o] || 1); }; return b; }));
    $('#reponses').replaceChildren(el('div', { className: 'plateau' }, l, el('button', { type: 'button', className: 'pret', lang: J.E.aide, textContent: u('pret'), onclick: () => { if (Object.values(mis).some(Boolean)) ok(mis); } }))); J.attendre(); });
}
function commande(niv) { const r = {}, noms = melange(Object.keys(T.vendre.produits)).slice(0, niv === 1 ? entre(1, 2) : entre(2, niv === 3 ? 3 : 2)); for (const p of noms) r[p] = entre(1, niv === 1 ? 3 : 4); return r; }
async function vendre(stand) {
  const D = T.vendre, niv = niveau('vendre'), l = melange(clients()); dit(D.debut[memoire().fois.vendre ? 1 : 0]); if (await proposer([D.oui, D.non])) return; MI = { type: 'vendre' }; J.objectif(); let gain = 0;
  for (const [i, c] of l.entries()) {
    const qui = `${c.c.nom} · ${u('client', { n: i + 1, m: l.length })}`, cote = i % 2 ? -1 : 1, d = J.sol.proche(stand.x + cote * 4.2, stand.y - 2.4); $('#bulle').classList.remove('la'); $('#reponses').replaceChildren(); Object.assign(c, { x: d[0], y: d[1], cache: false }); await venir(c, stand.x, stand.y); J.tourner(c);
    let voulu = commande(niv), faute = false; const x = phrase(auHasard(D.commandes), { x: panierDit(voulu) }), s = auHasard(D.saluts); dit(x.map((q, k) => s[k] + ' ' + q), true, qui);
    if (niv === 3 && i % 2) { const a = Object.keys(voulu)[0], b = auHasard(Object.keys(D.produits).filter(p => !voulu[p])); const n = voulu[a], m = entre(1, 3); await attendre(ok => setTimeout(ok, window.ARRET ? 0 : 3200)); delete voulu[a]; voulu[b] = m; dit(phrase(D.change, { a: quoi(a, n), b: quoi(b, m) }), true, qui); }
    const etal = melange([...Object.keys(voulu), ...melange(Object.keys(D.produits).filter(p => !voulu[p])).slice(0, 4 - Object.keys(voulu).length)]);
    for (;;) { const mis = await panier(etal); if (etal.every(o => (mis[o] || 0) === (voulu[o] || 0))) break; faute = true; secouer(); dit(phrase(D.faux, { x: panierDit(voulu) }), false, qui); }
    IU.sons.trouve(); const total = Object.entries(voulu).reduce((s, [p, n]) => s + n * D.produits[p].prix, 0);
    if (niv > 1 && total <= 25) { dit(D.combien, false, qui); let choix = melange([total, ...melange([total - 2, total - 1, total + 1, total + 2, total + 3].filter(n => n > 0 && n <= 25)).slice(0, 2)]); for (;;) { const r = proposer(choix.map(n => n === 1 ? D.total1 : phrase(D.total, { n }))); $('#reponses').prepend(tarif(voulu)); const k = await r; if (choix[k] === total) break; faute = true; choix = choix.filter((_, i) => i !== k); secouer(); dit(D.sur, false, qui); }
      const billet = [5, 10, 20, 25].find(n => n > total); if (niv === 3 && billet && billet < 25) { dit(phrase(D.billet, { n: billet }), false, qui); while (await monnaie() !== billet - total) { faute = true; secouer(); dit(D.mal, false, qui); } } }
    gain += (faute ? 1 : 2) + (niv > 2 ? 1 : 0); const m = auHasard(D.merci); dit(m, false, qui); await proposer([auHasard(D.revoir)]); J.tourner(stand); aller(c, ...J.sol.proche(stand.x - cote * 4.6, stand.y - 2.6)).then(() => { c.cache = true; });
  }
  $('#bulle').classList.remove('la'); await attendre(ok => setTimeout(ok, window.ARRET ? 0 : 500)); MI = null; compter('vendre'); paie(D.fin, gain); await proposer([D.merci_moi]);
}
const tarif = o => el('dl', { className: 'ardoise' }, ...Object.entries(o).flatMap(([p, n]) => [el('dt', { innerHTML: dessin(p) }), el('dd', { textContent: `${n} × ${AC.signe(T.vendre.produits[p].prix)}` })]));
function monnaie() { J.taire(); return attendre(ok => { let s = 0; const total = el('b'), voir = () => { total.textContent = AC.signe(s); rendre.disabled = !s; }, rendre = el('button', { type: 'button', className: 'pret', textContent: u('rendre'), onclick: () => ok(s) }), non = el('button', { type: 'button', className: 'vider', textContent: u('effacer'), onclick: () => { s = 0; voir(); } }); $('#reponses').replaceChildren(el('div', { className: 'plateau caisse' }, el('div', { className: 'objets' }, ...[1, 2, 5, 10].map(k => { const b = el('button', { type: 'button', className: 'piece', onclick: () => { s += k; voir(); } }, el('span', { textContent: AC.signe(k) })); b.dataset.k = k; return b; })), el('div', { className: 'poses' }, total, non, rendre))); J.attendre(); voir(); }); }

/* ---------- livrer : un indice, une porte ---------- */
/* les boutiques de gauche à droite, la poste à sa place : pour dire « à côté », « entre » */
const rue = () => { const l = [...T.livrer.lieux]; l.splice(T.livrer.poste.rang, 0, T.livrer.poste); return l; };
function indice(l, sorte) {
  const r = rue(), i = r.indexOf(l), a = r[i - 1], b = r[i + 1], D = T.livrer.indices; if (sorte === 'vend') return phrase(D.vend, { x: l.vend }); if (sorte === 'couleur') return phrase(D.couleur, { c: l.couleur, d: (a && (!b || Math.random() < .5) ? a : b).de });
  return a && b && Math.random() < .6 ? phrase(D.entre, { a: a.nom, b: b.nom }) : b && (!a || Math.random() < .5) ? phrase(D.gauche, { d: b.de }) : phrase(D.droite, { d: a.de });
}
function colis(i) { const niv = niveau('livrer'), D = T.livrer, l = auHasard(D.lieux.filter(l => !MI?.faits?.includes(l))), sorte = niv === 1 ? i < 3 ? 'vend' : 'pres' : niv === 2 ? i < 2 ? 'couleur' : 'pres' : auHasard(['couleur', 'pres']); MI = { type: 'livrer', i, l, sorte, indice: indice(l, sorte), v: auHasard(D.villes), gain: MI?.gain || 0, faits: [...(MI?.faits || []), l], faute: false }; }
const postiere = p => { const b = hab('brodie'); if (b && !b.cache && Math.hypot(b.x - p.x, b.y - p.y) < 3) J.tourner(b); };
async function livrer(p) {
  const D = T.livrer; postiere(p); if (MI?.type === 'livrer') { dit(phrase(D.encore, { i: MI.indice })); if (await proposer([D.compris, D.non]) === 1) { MI = null; portes(false); tenir(J.moi, null); } return; }
  dit(D.debut[memoire().fois.livrer ? 1 : 0]); if (await proposer([D.oui, D.non])) return; colis(1); tenir(J.moi, 'paquet'); const v = niveau('livrer') > 1 ? ' ' + phrase(D.venu, { v: MI.v })[0] : '', w = phrase(D.venu, { v: MI.v }); dit(D.voila.map((s, k) => `${s} ${MI.indice[k]}${v ? ' ' + w[k] : ''}`)); await proposer([D.compris]); portes(true);
}
const portes = o => { for (const e of S.portes || []) e.cache = !o; };
async function porte(p) {
  const D = T.livrer; if (!MI) return; if (p.l !== MI.l) { MI.faute = true; IU.sons.rate(); dit(phrase(D.mauvaise, { a: p.l.nom })); await proposer([D.pardon]); return; }
  if (niveau('livrer') > 1) { dit(D.dou); let l = melange([MI.v, ...melange(D.villes.filter(v => v !== MI.v)).slice(0, 2)]); for (;;) { const k = await proposer(l.map(v => phrase(D.venu, { v }))); if (l[k] === MI.v) break; MI.faute = true; l = l.filter((_, i) => i !== k); secouer(); dit(D.pas); } } else { dit(D.bonne); await proposer([D.tiens]); }
  tenir(J.moi, null); MI.gain += MI.faute ? 1 : 3; bruit('cadeau'); dit(D.merci); await proposer([D.derien]);
  if (MI.i < 3) { colis(MI.i + 1); tenir(J.moi, 'paquet'); const w = phrase(D.venu, { v: MI.v }), v = niveau('livrer') > 1; J.objectif(); dit(phrase(D.reviens, { i: MI.indice }).map((s, k) => s + (v ? ' ' + w[k] : '')), false, u('colis', { n: MI.i, m: 3 })); await proposer([D.compris]); return; }
  const g = MI.gain; MI = null; portes(false); compter('livrer'); paie(D.fin, g); $('#qui').textContent = 'Post Office'; await proposer([D.merci_aide]);
}
/* pendant une livraison, on peut demander son chemin à tout le monde ; l'histoire garde la priorité */
async function demander(p) {
  const D = T.livrer; if (CH.cible() === p) { CH.parler(p); return true; } dit(T.vendre.saluts[1]); if (await proposer([D.aide, D.parler]) === 1) { if (T.bavardages[p.id]) { await bavarder(p); return false; } CH.parler(p); return true; }
  dit(phrase(D.reponse, { i: indice(MI.l, MI.sorte === 'vend' ? 'couleur' : MI.sorte === 'couleur' ? 'pres' : 'vend') })); await proposer([D.merci_aide]); return false;
}

/* ---------- pêcher : comprendre un ordre et agir vite ---------- */
function geste(l, temps) {
  J.taire(); let h = 0; const r = attendre(ok => { $('#reponses').replaceChildren(el('div', { className: 'plateau' }, el('div', { className: 'objets gestes_' }, ...l.map(g => { const b = el('button', { type: 'button', className: 'objet', innerHTML: dessin(g), onclick: () => ok(g) }, ); b.dataset.objet = g; b.append(el('small', { className: 'prix', textContent: T.interface[LANGUES[langue()]].gestes[g] })); return b; })), ...(temps ? [el('i', { className: 'temps' })] : []))); J.attendre(); if (temps) { $('#reponses .temps').style.animationDuration = temps + 's'; h = setTimeout(() => ok(null), temps * 1000); } }); return r.finally(() => clearTimeout(h));
}
async function pecher(p) {
  const D = T.pecher, niv = niveau('pecher'), l = ['ga_attendre', 'ga_tirer', ...(niv > 1 ? ['ga_gauche', 'ga_droite'] : []), ...(niv > 2 ? ['ga_lacher'] : [])]; J.dlg.recul = 1.35; dit(D.debut[memoire().fois.pecher ? 1 : 0]); if (await proposer([D.oui, D.non])) return; dit(D.regle); await proposer([D.pret]); let pris = 0;
  for (let i = 1; i <= 3; i++) {
    const ordres = ['ga_attendre', ...Array.from({ length: niv }, () => auHasard(l.filter(g => g !== 'ga_tirer'))), 'ga_tirer']; let rate = null, k = 0;
    for (const g of ordres) { const o = D.ordres[g][k++ % D.ordres[g].length]; if (bouchon) bouchon.tire = g !== 'ga_attendre'; dit(o, true, `${p.c.nom} · ${u('prise', { n: i, m: 3 })}`); if (await geste(l, niv > 1 ? 9 - niv : 0) !== g) { rate = o; break; } IU.sons.pose(k); }
    if (bouchon) bouchon.tire = false; if (rate) { secouer(); dit(phrase(D.parti, { o: rate })); await proposer([D.encore]); continue; }
    const q = auHasard(['truite', 'truite', 'saumon', 'saumon', 'brochet', 'botte']); IU.sons.trouve(); J.saluer(J.moi); dit(D.prises[q]); if (q === 'botte') { await proposer([D.rire], q); continue; } pris++;
    if (await proposer([D.chat, D.vends], q)) { AC.gagner(2 + niv); bruit('caisse'); dit(D.achete); } else { AC.recevoir('poisson'); dit(D.garde); } await proposer([D.merci]);
  }
  if (pris) compter('pecher'); dit(D.fin); await proposer([D.merci]);
}
/* ---------- compter les canards ---------- */
async function regarder() {
  const D = T.compter; J.dlg.recul = 1.5; const l = canards, milieu = i => l.reduce((a, m) => a + m[i], 0) / l.length; J.dlg.vue = [milieu('x0'), milieu('y0') + .3, 3.4]; dit(D.debut); if (await proposer([D.oui, D.non])) return; let gain = 1; const reponse = n => n === 0 ? D.reponse0 : n === 1 ? D.reponse1 : phrase(D.reponse, { n });
  for (const k of melange(['tous', 'canard', 'cane'])) {
    for (const m of canards) m.cachee = false; for (const m of melange(canards).slice(0, entre(0, 3))) m.cachee = true; const n = canards.filter(m => !m.cachee && (k === 'tous' || m.quoi === k)).length; let l = melange([n, ...melange([n - 2, n - 1, n + 1, n + 2].filter(q => q >= 0 && q < 8)).slice(0, 2)]), juste = true; dit(D.questions[k]);
    for (;;) { const i = await proposer(l.map(reponse)); if (l[i] === n) break; juste = false; l = l.filter((_, q) => q !== i); secouer(); dit(D.faux.map((s, q) => s + ' ' + D.questions[k][q])); } if (juste) gain++; IU.sons.trouve(); dit(auHasard(D.juste)); await attendre(ok => setTimeout(ok, window.ARRET ? 0 : 1300));
  }
  for (const m of canards) m.cachee = false; compter('compter'); paie(D.fin, gain); await proposer([D.merci]);
}
/* ---------- cueillir : la couleur et le nombre ---------- */
const bouquet = r => liste(Object.entries(r).filter(([, n]) => n).map(([c, n]) => T.cueillir.especes[c].map((f, i) => n > 1 ? f[1].replace('{n}', T.nombres[LANGUES[i]][n]) : f[0])));
async function cueillir() {
  const D = T.cueillir; if (MI?.rendre) { const g = 4 + niveau('cueillir'); MI = null; for (const f of fleurs) { f.cache = true; f.m.cachee = false; } compter('cueillir'); paie(D.fin, g); await proposer([D.merci]); return; }
  if (MI) { dit(phrase(D.encore, { x: bouquet(MI.reste) })); await proposer([D.suis]); return; } dit(D.debut[memoire().fois.cueillir ? 1 : 0]); if (await proposer([D.oui, D.non])) return;
  const reste = {}; for (const c of melange(Object.keys(D.especes)).slice(0, 1 + niveau('cueillir'))) reste[c] = entre(1, 3); const demande = phrase(D.demande, { x: bouquet(reste) }), total = Object.values(reste).reduce((a, b) => a + b); dit(demande); if (await proposer([D.suis, D.compris])) { dit(D.regarde); await proposer([D.suis]); }
  MI = { type: 'cueillir', reste, demande, total, fait: 0 }; for (const f of fleurs) { f.cache = false; f.m.cachee = false; }
}
async function gronder() { const D = T.cueillir; IU.sons.rate(); if (!MI) return; dit(phrase(D.pascelle, { x: bouquet(MI.reste) })); await proposer([D.pardon]); }
