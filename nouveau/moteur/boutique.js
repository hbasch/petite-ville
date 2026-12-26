/* Les deux magasins de chaque ville : on y entre par la porte d'une façade, on touche un objet, on demande le prix, on choisit la couleur et on compte la monnaie, tout dans la langue apprise.
   On peut aussi y travailler : quatre clients demandent un objet, il faut leur donner le bon.
   Ce module a la même forme que maison.js (actif, charger, installer, parler, pas, cadrer…) : jeu.js s'adresse à l'un ou à l'autre. Décors : maisons/epicerie et maisons/bazar (atelier/magasin.py). Textes : langues/boutique.json. */
import { json, points } from './reseau.js'; import * as T from './lib/three.module.min.js'; import { lireImage } from './decor.js'; import { lireLumiere, lumiere } from './habitants.js'; import * as IU from './interface.js'; import { bruit } from './ambiance.js'; import * as AC from './achats.js'; import { ouverte } from './maison.js';
const { $, el, CATALOGUE, phrase, u } = AC;
/* dans chaque ville : [les affaires de chat, le bazar]. « ou » : l'enseigne de la façade et l'endroit de la porte ; « qui » : un habitant de l'histoire, ou un modèle à rhabiller */
const HOTES = {
  edimbourg: [{ ou: ['MARKET', 1.9, -1.1], nom: 'Mrs Baird', tete: 'baird', modele: 'brodie', vari: { de: [-30, 14], vers: 205, vif: .5, clair: .95, sature: .5 } }, { ou: ['Fiona Gifts', -.9, -1.1], qui: 'fiona' }],
  coyoacan: [{ ou: ['Mercado', 0, -1.1], nom: 'Don Chucho', modele: 'tom', vari: { de: [180, 260], vers: 130, vif: .5 } }, { ou: ['Artesanías', -1.9, -1.2], nom: 'Doña Pilar', modele: 'rosa', vari: { de: [-30, 14], vers: 285, vif: .5, clair: 1, sature: .5 } }],
  paris: [{ ou: ['FROMAGERIE', 0, -1.1], nom: 'M. Fournier', modele: 'leo', vari: { de: [180, 260], vers: 20, vif: .5 } }, { ou: ['LIBRAIRIE', 0, -1.1], nom: 'Mme Vidal', modele: 'fiona', vari: { de: [-30, 14], vers: 190, vif: .5, clair: 1, sature: .5 } }],
  istanbul: [{ ou: ['Manav', 0, -1.1], nom: 'Kemal Bey', modele: 'tom', vari: { de: [180, 260], vers: 15, vif: .5 } }, { ou: ['Antika', -1.7, -1.6], qui: 'pertev' }],
  stockholm: [{ ou: ['MARKNAD', 1.9, -1.1], nom: 'Gunnar', modele: 'leo', vari: { de: [180, 260], vers: 350, vif: .5 } }, { ou: ['Presenter', -.9, -1.1], nom: 'Astrid', modele: 'fiona', vari: { de: [-30, 14], vers: 225, vif: .5, clair: 1, sature: .5 } }],
  perouse: [{ ou: ['Alimentari', 0, -1.1], nom: 'Signora Pina', modele: 'rosa', vari: { de: [-30, 14], vers: 150, vif: .5, clair: 1, sature: .5 } }, { ou: ['Cartoleria', 0, -1.1], qui: 'fiona' }],
  paraty: [{ ou: ['Mercadinho', 0, -1.1], nom: 'Dona Neide', modele: 'rosa', vari: { de: [-30, 14], vers: 40, vif: .8, clair: .9, sature: .8 } }, { ou: ['Ateliê da Flora', 0, -1.1], qui: 'fiona' }],
  suzhou: [{ ou: ['小卖部', 0, -1.1], nom: '陈阿姨 Chén āyí', modele: 'rosa', vari: { de: [-30, 14], vers: 150, vif: .5, clair: 1, sature: .5 }, lit: 'Xiǎomàibù' }, { ou: ['灯笼店', 0, -1.1], qui: 'fiona', lit: 'Dēnglong diàn' }],
  onomichi: [{ ou: ['ひなた商店', 0, -1.1], nom: 'ひなたさん Hinata-san', modele: 'rosa', vari: { de: [-30, 14], vers: 40, vif: .7, clair: 1, sature: .7 }, lit: 'Hinata shōten' }, { ou: ['ねこの店', 0, -1.1], qui: 'fiona', lit: 'Neko no mise' }],
  wroclaw: [{ ou: ['Koci Kąt', 0, -1.1], nom: 'Pani Zofia', modele: 'rosa', vari: { de: [-30, 14], vers: 150, vif: .5, clair: 1, sature: .5 } }, { ou: ['Butik', 0, -1.1], nom: 'Pani Ewa', modele: 'fiona', vari: { de: [-30, 14], vers: 285, vif: .5, clair: 1, sature: .5 } }]
};
const DOSSIERS = ['epicerie', 'bazar'], VENDEUR = [2.45, 2.85], CLIENTS = 4;
/* les objets sur les étagères et par terre : [x, y, hauteur, échelle] ; les planches sont à .52, 1.16 et 1.8 (atelier/magasin.py) */
const ETALAGE = {
  panier_chat: [[-2.35, 3.68, .52, .9]], gamelle: [[-1.35, 3.68, .52, 1], [-.85, 3.68, .52, 1]], pelote: [[-.15, 3.65, .52, 1], [.4, 3.65, .52, 1]], croquettes: [[-2.5, 3.7, 1.16, 1], [-1.95, 3.7, 1.16, 1], [-1.4, 3.7, 1.16, 1]], collier: [[-.6, 3.65, 1.16, 1.2], [0, 3.65, 1.16, 1.2], [.55, 3.65, 1.16, 1.2]], poisson: [[-2.2, 3.65, 1.8, 1], [-1.4, 3.65, 1.8, 1], [-.6, 3.65, 1.8, 1], [.2, 3.65, 1.8, 1]], arbre: [[-4, 1.5, 0, 1]],
  sac_a_dos: [[-2.5, 3.6, .97, 1]], coussin: [[-1.75, 3.68, .52, 1]], bougies: [[-1.05, 3.65, .52, 1]], aquarium: [[-.4, 3.68, .52, 1]], tourne_disque: [[.45, 3.62, .52, .64]], echarpe: [[-2.5, 3.65, 1.54, 1]], bonnet: [[-1.7, 3.66, 1.19, 1]], chapeau: [[-.7, 3.66, 1.18, .95]], globe: [[.35, 3.66, 1.16, .95]], lunettes: [[-1.9, 3.6, 1.92, 1.2], [-1, 3.6, 1.92, 1.2]], lumieres: [[-.95, 3.92, 2.36, 1.3]]
};
let J = null, V = null, N = 0, G = null, M3 = [], rompre = null, travail = null, demande = null; const ARRET = Symbol('fermé');
export const actif = () => V != null, occupe = () => !!$('#recit'), magasins = v => HOTES[v] || [];
/* les objets de maison ne se vendent qu'une fois le joueur logé */
const vend = (v, n) => Object.keys(CATALOGUE).filter(o => CATALOGUE[o].ou === n && (CATALOGUE[o].va !== 'maison' || ouverte(v)));
/* ce qu'on vend ailleurs que dans ce magasin : où trouver à manger pour un chat */
export const enseigne = n => { const h = magasins(AC.ville())[n]; return h.lit ? h.ou[0] + ' ' + h.lit : h.ou[0]; }, place = (v, reperes, n) => { const [r, dx, dy] = HOTES[v][n].ou; return [reperes[r][0] + dx, reperes[r][1] + dy]; };
export const portes = (v, reperes) => magasins(v).map((_, n) => ['boutique' + n, ...place(v, reperes, n)]);

export async function charger(v, D, n) { const d = DOSSIERS[n], [dec, lieu, lo, ls] = await Promise.all([json(`maisons/${d}/decor.json`), D.charger(`maisons/${d}/`), lireImage(`maisons/${d}/ombre-lumiere.png`), lireImage(`maisons/${d}/soir-lumiere.png`), AC.textes(), AC.objets(D)]); return { v, n, dossier: d, dec, lieu, lo, ls }; }
export function gens(persos, c) { const h = HOTES[c.v][c.n], lieu = { modele: 'fiona', ...persos.fiona, vari: null, nom: '', lieu: 1, h: .8 }, [x, y] = c.dec.reperes.sortie; return { ['vendeur' + c.n + c.v]: [h.qui ? { modele: h.qui, ...persos[h.qui] } : persos[h.tete] ? { ...persos[h.tete], nom: h.nom } : { ...persos[h.modele], modele: persos[h.modele].modele || h.modele, nom: h.nom, vari: h.vari }, ...VENDEUR, 0], sortie: [lieu, x, y + .4, 0] }; }
export const depart = c => [c.dec.reperes.sortie[0] + .3, 2], logement = () => ({ porte: HOTES[V][N].ou });
export function installer(c, jeu) {
  J = jeu; V = c.v; N = c.n; travail = demande = null; const d = c.dec, Lj = lireLumiere(c.lo, d.feuille, d.lumiere.ombre), Ls = lireLumiere(c.ls, d.feuille, d.lumiere.soir); G = new T.Group(); J.scene.add(G); document.body.classList.add('magasin'); document.body.append(el('div', { id: 'reserve' }));
  for (const o of vend(V, N)) ETALAGE[o].forEach(([x, y, z, k], i) => { const f = AC.pieces()[o], m = J.D.meuble(f), t = Object.keys(AC.couleurs()); m.objet = o; m.position.set(x, z, -y); m.scale.setScalar(k); if (o === 'sac_a_dos' || o === 'echarpe') m.rotation.y = o === 'echarpe' ? 0 : Math.PI; m.u.teinte.value.copy(AC.teinte(i ? t[(t.indexOf(CATALOGUE[o].teint) + i) % t.length] : CATALOGUE[o].teint)); m.u.ambJ.value.fromArray(lumiere(x, Math.min(y, 3.1), Lj)); m.u.ambS.value.fromArray(lumiere(x, Math.min(y, 3.1), Ls)); m.updateMatrixWorld(); m.boite = f.boite.clone().expandByScalar(.04).applyMatrix4(m.matrixWorld); G.add(m); M3.push(m); });
  J.D.ombrer(M3.map(m => ({ geo: m.geometry, matrice: m.matrixWorld, centre: m.u.centre.value }))); traduire(); J.refaireSol();
}
export function quitter() { if (V == null) return; arreter(); for (const m of M3.splice(0)) { G.remove(m); m.material.dispose(); } J.scene.remove(G); G = null; V = null; document.body.classList.remove('magasin'); $('#reserve')?.remove(); $('#recit')?.remove(); }
export const obstacles = () => vend(V, N).includes('arbre') ? [[-4, 1.5, .4]] : [];
const vendeur = () => J.M.hab.find(p => p.id.startsWith('vendeur'));
export const cible = () => null, but = () => u(travail ? 'travail' : 'but').replace('{x}', vendeur().c.nom);

/* ---------- l'étalage : la rangée d'images en bas de l'écran, et les vrais objets qu'on touche ---------- */
export function traduire() { const s = J.M.hab.find(p => p.id === 'sortie'); if (s) s.c.invite = u('sortir'); etal(); }
export function etal() {
  const r = $('#reserve'); if (!r || V == null) return; r.lang = J.E.aide; r.classList.add('la');
  r.replaceChildren(el('small', { textContent: u('bourse') + points(J.E.aide) + AC.signe(AC.argent()) }), el('div', {}, ...vend(V, N).map(o => el('button', { type: 'button', className: AC.possede(o) ? 'eu' : '', onclick: () => choisir(o) }, AC.image(J.D, o), el('span', { textContent: AC.mot(o)[0], lang: AC.langue() }, ...(AC.signes() ? [el('small', { textContent: AC.mot(o)[2] })] : []))))));
}
function choisir(o) { if (J.dlg) return; demande = o; J.parler(vendeur()); }
const vise = e => { const c = J.D.R.domElement, d = new T.Vector3(e.clientX / c.clientWidth * 2 - 1, 1 - e.clientY / c.clientHeight * 2, .5).unproject(J.D.cam), o = J.D.oeil.clone(), r = new T.Ray(o, d.sub(o).normalize()), q = new T.Vector3(); let m = null, k = 1e9; for (const x of M3) if (r.intersectBox(x.boite, q)) { const e = q.distanceTo(o); if (e < k) { k = e; m = x; } } return m; };
let pris = null;
export function geste(type, e, pince) {
  if (V == null || J.dlg || pince > 1 || $('#recit')) return false; const m = type === 'down' || type === 'up' || e.pointerType === 'mouse' ? vise(e) : null;
  if (type === 'move') { for (const k of M3) k.vise = !!m && k.objet === m.objet; if (m) J.D.R.domElement.style.cursor = 'pointer'; return !!m; }
  if (type === 'down') { pris = m; return !!m; } const p = pris; pris = null; if (p && m === p) { choisir(p.objet); return true; } return !!p;
}
export function pas(dt) { for (const m of M3) m.u.vif.value += ((m.vise ? .5 : 0) - m.u.vif.value) * Math.min(1, dt * 10); }
/* la caméra : de face, comme dans la maison */
export function cadrer(cw, cl, asp, moi, cam) { const f = 26, t = 2 * Math.tan(f * Math.PI / 360), port = asp < 1, l = cam.vue ? 10.4 : Math.min(10.4, Math.max(port ? 4.9 : 7, asp * 5.2) * cam.zoom), h = l / asp, x = l >= 9.6 ? 0 : Math.max(-4.8 + l / 2, Math.min(4.8 - l / 2, moi.x)), y = port ? 1.15 : 1.05, d = h / t; cl.set(x, y, -1.8); cw.set(x, y + d * Math.sin(.2), -1.8 + d * Math.cos(.2)); return f; }

/* ---------- la conversation ---------- */
const attendre = f => new Promise((oui, non) => { rompre = non; f(v => { if (rompre === non) rompre = null; oui(v); }); });
export function arreter() { travail = demande = null; if (rompre) { const r = rompre; rompre = null; r(ARRET); } }
const proposer = l => attendre(ok => J.reponses(l.map((t, i) => [t, () => { J.moi.parle = .8; $('#reponses').replaceChildren(); setTimeout(() => ok(i), 400); }]), true));
/* « cache » : le joueur a choisi « Je me débrouille », il écoute d'abord ; il touche la bulle grisée pour lire la traduction */
const dit = (t, cache) => { J.dlg.p.parle = .6 + t[0].length * .05; J.bulle(t); if (cache) voiler(); };
export function voiler() { const e = $('#trad'); if (!e.textContent) return; e.classList.add('voile'); e.onclick = () => e.classList.remove('voile'); }
export async function parler() { const o = demande; demande = null; try { if (o) await acheter(o); else await accueillir(); } catch (e) { if (e !== ARRET) throw e; return; } if (J.dlg) J.fermer(); J.objectif(); }
async function accueillir() { dit(phrase('bonjour')); const r = await proposer([phrase('regarde'), phrase('aider'), phrase('revoir')]); if (r === 1) await travailler(); else if (r === 2) { J.fermer(); J.sortir(); } }
async function acheter(o) {
  const c = CATALOGUE[o], fort = AC.intermediaire(); if (AC.possede(o)) { dit(phrase('deja', { o })); await proposer([phrase('merci')]); return; }
  dit(phrase('choix', { o })); if (await proposer([phrase('combien', { o }), phrase('non')])) return; dit(phrase('prix', { n: c.prix }), fort);
  if (await proposer([phrase('prends'), phrase('cher')])) { dit(phrase('plustard')); await proposer([phrase('revoir')]); return; }
  if (AC.argent() < c.prix) { dit(phrase('pauvre')); if (await proposer([phrase('aider'), phrase('revoir')]) === 0) await travailler(); return; }
  let t = null; if (c.teint) { dit(phrase('couleur')); const l = AC.melange(Object.keys(AC.couleurs())).slice(0, 4); t = l[await proposer(l.map(c => phrase('encoul', { c })))]; }
  await payer(c.prix); AC.depenser(c.prix); AC.recevoir(o, t); bruit('caisse'); dit(phrase('voila')); etal(); await proposer([phrase('merci')]); await carte(o, t);
}
/* compter la monnaie : le montant est dit en toutes lettres, on donne les pièces */
function payer(n) {
  const pieces = [1, 2, 5, 10, 20].filter(k => k <= Math.max(n, 5)); let mis = []; dit(phrase('payer', { n }), true);
  return attendre(ok => {
    const total = el('b'), bas = el('div', { className: 'poses' }), ok_ = el('button', { type: 'button', className: 'pret', textContent: u('payer') }), non = el('button', { type: 'button', className: 'vider', textContent: u('effacer') }), voir = () => { const s = mis.reduce((a, b) => a + b, 0); total.textContent = AC.signe(s); non.hidden = ok_.disabled = !s; return s; };
    const haut = el('div', { className: 'objets' }, ...pieces.map(k => { const b = el('button', { type: 'button', className: 'piece', onclick: () => { mis.push(k); voir(); } }, el('span', { textContent: AC.signe(k) })); b.dataset.k = k; return b; }));
    ok_.onclick = () => { const s = voir(); if (s === n) { $('#reponses').replaceChildren(); return ok(); } const e = $('#bulle'); e.classList.remove('secoue'); void e.offsetWidth; IU.sons.rate(); mis = []; voir(); dit(phrase(s < n ? 'peu' : 'trop', { n })); e.classList.add('secoue'); };
    non.onclick = () => { mis = []; voir(); }; bas.append(total, non, ok_); J.taire(); $('#reponses').replaceChildren(el('div', { className: 'plateau caisse' }, haut, bas)); voir(); J.attendre(); voir();
  });
}
/* l'objet acheté : son image, son nom, et où le retrouver */
function carte(o, c) { const va = CATALOGUE[o].va, t = AC.mot(o), b = el('button', { type: 'button', textContent: u('ok') }), d = el('section', { id: 'recit', lang: J.E.aide }, el('div', {}, el('div', { className: 'gain achat' }, AC.image(J.D, o, c)), el('small', { textContent: t[1] }), el('p', { textContent: AC.signes() ? t[0] + ' ' + t[2] : t[0], lang: AC.langue() }), el('p', { className: 'don', textContent: u(va === 'maison' ? 'chezmoi' : va === 'corps' ? 'porte' : 'danssac') }), b)); d.setAttribute('role', 'dialog'); $('#bulle').classList.remove('la'); $('#reponses').replaceChildren(); document.body.append(d); b.focus({ preventScroll: true }); return attendre(ok => { b.onclick = () => ok(); }).finally(() => d.remove()); }
/* aider au magasin : un client demande un objet, on touche la bonne image ; la traduction ne vient qu'après une erreur */
async function travailler() {
  dit(phrase('boulot')); await proposer([phrase('daccord')]); travail = 1; J.objectif(); const tous = Object.keys(CATALOGUE).filter(o => CATALOGUE[o].ou === N); let gain = 0, avant = [];
  for (let i = 1; i <= CLIENTS; i++) {
    const o = AC.melange(tous.filter(q => !avant.includes(q)))[0], t = phrase('commande' + +AC.intermediaire(), { o }); avant = [...avant, o].slice(-3); dit([t[0], '', t[2]]); $('#qui').textContent = u('client').replace('{n}', i); let faute = false;
    await attendre(ok => { const l = AC.melange([o, ...AC.melange(tous.filter(q => q !== o)).slice(0, 3)]); J.taire(); $('#reponses').replaceChildren(el('div', { className: 'plateau' }, el('div', { className: 'objets' }, ...l.map(q => { const b = el('button', { type: 'button', className: 'objet' }, AC.image(J.D, q)); b.dataset.objet = q; b.setAttribute('aria-label', AC.mot(q)[0]); b.onclick = () => { if (q === o) { IU.sons.trouve(); $('#reponses').replaceChildren(); return setTimeout(ok, 350); } faute = true; b.disabled = true; IU.sons.rate(); const n = phrase('nonpas'); dit([n[0] + ' ' + t[0], [n[1], t[1]].join(' ').trim(), t[2]]); $('#qui').textContent = u('client').replace('{n}', i); }; return b; })))); J.attendre(); });
    gain += faute ? 1 : 2;
  }
  travail = null; J.objectif(); AC.gagner(gain); etal(); IU.sons.bravo(); dit(phrase('paie', { n: gain })); await proposer([phrase('merci')]);
}

/* ---------- sur la place : un petit panneau à côté de chaque porte ---------- */
const PANNEAUX = ['chevalet_chat', 'chevalet_cadeau']; let P3 = [];
export const chevalets = () => P3.map(m => [m.position.x, -m.position.z, .12]);
export function dehors(v, jeu) { rentrer(); if (!AC.pieces()) return; magasins(v).forEach((h, n) => { const [x, y] = place(v, jeu.M.decor.reperes, n), m = jeu.D.meuble(AC.pieces()[PANNEAUX[n]]); m.position.set(x + (h.cote ?? .85), .1, -y - .3); m.rotation.y = x > 0 ? -.25 : .25; jeu.D.groupe.add(m); P3.push(m); }); eclairer(); }
export function rentrer() { for (const m of P3.splice(0)) { m.removeFromParent(); m.material.dispose(); } }
export function eclairer() { for (const m of P3) { const l = lumiere(m.position.x, -m.position.z - .3).map(v => v * .75); m.u.ambJ.value.fromArray(l); m.u.ambS.value.fromArray(l); } }
