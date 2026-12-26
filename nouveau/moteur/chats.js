/* Les chats errants de la place : on leur parle, on les nourrit, et quand ils ont trois cœurs on peut leur demander de vivre avec soi. Un chat adopté suit le joueur sur la place et dans les magasins, et vit dans sa maison.
   Au-dessus de chacun, une étiquette : un cœur pour un chat errant, son nom pour un chat adopté.
   Rien ne tourne mal : un chat qui n'a pas mangé attend, il ne s'en va pas. Ce ne sont pas les chats de l'histoire (« chat », Marmalade), que ce module ne touche pas.
   Leur état est dans « chatter_sac_<ville> » (moteur/achats.js) ; le squelette et les attitudes dans moteur/minou.js. */
import * as IU from './interface.js'; import { bruit } from './ambiance.js'; import * as AC from './achats.js'; import * as BO from './boutique.js';
const { $, el, phrase, u, lire } = AC, COEURS = 3, REPAS = ['poisson', 'croquettes'];
/* [robe, promenade…] ; le numéro d'un chat est sa place dans la liste : en ajouter à la fin */
const ERRANTS = {
  edimbourg: [['tigre', [-6.6, -5.2], [-10.5, -4.4], [-3, -6.2]], ['noirblanc', [6.2, -5.4], [10.5, -4.2], [2.6, -6.4]], ['gris', [12.6, 1.4], [10.6, -1.6], [6.6, .6]]],
  coyoacan: [['calico', [-4.6, -6], [-9.5, -4.6], [-1, -6.4]], ['noir', [5.6, -5.8], [11, -4.4], [2.4, -4.8]], ['siamois', [12.4, .8], [10.8, -2], [15, -1.6]]],
  paris: [['noir', [-6.4, -5.4], [-10.6, -4.2], [-2.6, -6.2]], ['tigre', [5.4, -5.6], [11, -4.4], [8.4, -6.4]], ['siamois', [12.6, .8], [9.4, 1.2], [14.6, -1.6]]],
  istanbul: [['calico', [-5.6, -5.6], [-10.4, -4.4], [-2, -6.4]], ['gris', [5.6, -5.6], [11, -4.4], [2.6, -6.2]], ['noirblanc', [9.6, 1], [12.6, 1.4], [6.6, -.6]], ['tigre', [-9.6, 1.2], [-7, -2.4], [-12, -1.4]]],
  stockholm: [['gris', [-5.6, -5.8], [-10.4, -5], [-1.6, -6.4]], ['tigre', [5.4, -5.8], [11, -4.8], [2.6, -6.2]], ['noir', [12.6, 1.2], [11, -2], [14.6, -1]]],
  perouse: [['calico', [-6.2, -5.6], [-10.4, -4.4], [-2.4, -6.4]], ['gris', [5.6, -5.8], [11, -4.6], [2.8, -6.4]], ['tigre', [11.2, 1.2], [14.4, .6], [9.6, -1.8]]],
  paraty: [['roux', [-5.6, -5.8], [-9.4, -5.2], [-2, -6.4]], ['siamois', [6, -5.6], [10.6, -4.8], [3, -6.4]], ['calico', [8.4, 1], [12.6, -1.4], [6.8, -1.6]]],
  suzhou: [['tigre', [-6.2, -5.6], [-10.4, -4.4], [-2.4, -6.4]], ['noir', [5.6, -5.8], [11, -4.6], [2.8, -6.4]], ['calico', [10.9, .6], [14.2, .9], [8.6, -1.8]]],
  onomichi: [['tigre', [-6.2, -5.6], [-10.4, -4.4], [-2.4, -6.4]], ['noir', [5.6, -5.8], [11, -4.6], [2.8, -6.4]], ['roux', [10.9, .6], [14.2, .9], [8.6, -1.8]]],
  wroclaw: [['noirblanc', [-5.6, -5.8], [-9.8, -5.2], [-2, -6.4]], ['tigre', [5.6, -5.8], [11, -4.6], [2.8, -6.4]], ['siamois', [8.6, .4], [13.4, -1.6], [9.4, -2.4]]]
};
let J = null, L = [], maison = false, rompre = null; const ARRET = Symbol('fermé'), colliers = new Map();
export const etat = i => { const S = AC.sac(); return S.chats[i] || (S.chats[i] = { coeurs: 0 }); };
export const adoptes = () => (AC.sac()?.chats || []).map((c, i) => [c, i]).filter(([c]) => c?.adopte), robe = i => ERRANTS[AC.ville()][i][0], repu = c => c.nourri === AC.jour();
const perso = (v, i, h = .66) => ({ minou: 1, modele: 'minou', robe: ERRANTS[v][i][0], h, nom: '' }), id = (v, i) => `minou-${v}-${i}`;
/* ceux de la place (jeu.js les crée avec les habitants), puis ceux de la maison */
export const habitants = v => (ERRANTS[v] || []).map(([, [x, y]], i) => [id(v, i), perso(v, i), x, y]);
export const gens = v => Object.fromEntries(adoptes().map(([, i], n) => [id(v, i), [perso(v, i), -1 + n, 1.2, 0]]));
/* dans un magasin : seulement ceux qui suivent le joueur */
export const suite = (v, [x, y]) => Object.fromEntries(adoptes().map(([, i], n) => [id(v, i), [perso(v, i), x - .9 - n * .5, y - .3, 0]]));
export function installer(v, jeu, chezSoi) {
  J = jeu; maison = !!chezSoi; L = J.M.hab.filter(p => p.c.minou); const lits = maison ? (lire('chatter_chezmoi_' + v, {}).poses || []).filter(q => ['panier_chat', 'couchette', 'coussin'].includes(q.o) && !q.z) : [];
  L.forEach((p, n) => { p.n = +p.id.split('-')[2]; p.haut = 0; p.trajet = null; p.calme = 0; p.pose = 'assis'; p.regarde = null; const c = etat(p.n);
    if (maison && lits[n]) { [p.x, p.y] = [lits[n].x, lits[n].y]; p.haut = .09; p.pose = 'dort'; p.calme = -25; } else { const d = !maison && c.adopte ? [J.moi.x - .9 - n * .5, J.moi.y - .5] : [p.x, p.y], q = J.sol.libre(...d) ? d : J.sol.proche(...d); if (q) [p.x, p.y] = q; }
    if (!maison && !c.adopte) J.M.prom.push({ p, pts: ERRANTS[v][p.n].slice(1), k: 0, att: 4 + n * 3, minou: 1 }); });
  nommer();
}
export function nommer() { for (const p of L) { const c = etat(p.n); p.c.nom = c.nom || u('chat'); p.c.invite = c.adopte ? repu(c) ? c.nom : u('nourrir').replace('{x}', c.nom) : u(c.coeurs >= COEURS ? 'adopter' : 'approcher'); } }
/* pour l'invitation à parler : les gens passent avant ; un chat à soi qui a mangé n'interrompt plus, on le touche pour lui parler */
export const recul = p => { const c = etat(p.n); return c.adopte && repu(c) && !maison ? 99 : .7; };

/* ---------- à chaque image : suivre le joueur, se promener dans la maison, s'asseoir ---------- */
function marcher(p, dt, v) { let r = v * dt; while (p.trajet?.length && r > 0) { const [x, y] = p.trajet[0], d = Math.hypot(x - p.x, y - p.y); if (d > 1e-3) p.cap = p.cap0 = Math.atan2(x - p.x, -(y - p.y)); const q = Math.min(r, d); if (d > 0) { p.x += (x - p.x) / d * q; p.y += (y - p.y) / d * q; } r -= q; if (q >= d - 1e-6) p.trajet.shift(); else break; } }
export function pas(dt) {
  if (!J) return; for (const [n, p] of L.entries()) {
    if (p.cache) continue; const c = etat(p.n), parle = J.dlg?.p === p; collier(p, c); if (parle) { p.vit += (0 - p.vit) * Math.min(1, dt * 8); continue; }
    if (maison) { p.calme += dt; if (!p.trajet?.length && p.calme > 9 + n * 4) { p.calme = -Math.random() * 8; for (let k = 0; k < 12; k++) { const x = p.x + (Math.random() - .5) * 5, y = p.y + (Math.random() - .5) * 3; if (J.sol.libre(x, y)) { p.trajet = J.sol.aller([p.x, p.y], [x, y]); p.haut = 0; break; } } p.pose = Math.random() < .35 ? 'dort' : 'assis'; } }
    else if (c.adopte) {
      const m = J.moi, d = Math.hypot(p.x - m.x, p.y - m.y); p.att = (p.att || 0) - dt; if (d > 9) p.presse = true; if (d > 2 && p.att < 0) { p.att = .45; const a = m.G.rotation.y + Math.PI + (n % 2 ? .7 : -.7), r = 1.05 + n * .35, q = [m.x + Math.sin(a) * r, m.y - Math.cos(a) * r]; p.trajet = J.sol.aller([p.x, p.y], J.sol.libre(...q) ? q : [m.x, m.y]); } if (d < 1.15 && p.trajet?.length < 2) p.trajet = null; p.allure = Math.min(5.2, 1.3 + d * .9); p.pose = 'assis'; if (!p.trajet?.length && d < 3) p.regarde = m; else p.regarde = null;
    } else continue;
    const v = maison ? .9 : p.allure, va = !!p.trajet?.length; if (va) marcher(p, dt, v); p.vit += ((va ? Math.min(2.6, v) : 0) - p.vit) * Math.min(1, dt * 8);
  }
}
/* ---------- les étiquettes au-dessus des chats, et une seule fois par ville le conseil qui explique l'adoption ---------- */
const mots = new Map(); let libre = 0;
function conseiller(dt, oui) {
  const S = AC.sac(), d = $('#conseil'); if (d) { libre -= dt; if (!oui || libre < 0) { d.remove(); libre = 0; } return; }
  if (S.conseil || !oui || document.body.classList.contains('premierspas')) { libre = 0; return; } if (adoptes().length) { S.conseil = 1; AC.sauver(); return; } if ((libre += dt) < 4) return;
  S.conseil = 1; AC.sauver(); libre = 16; document.body.append(el('button', { id: 'conseil', type: 'button', lang: J.E.aide, textContent: u('conseil'), onclick: () => { libre = -1; } }));
}
/* « pres » : celui à qui l'invitation propose déjà de parler */
export function etiquettes(dt, oui, pres) {
  if (!J) return; oui = oui && !$('#recit'); for (const [p, e] of mots) if (!L.includes(p)) { e.remove(); mots.delete(p); }
  for (const p of L) {
    let e = mots.get(p); if (!e) { e = el('div', { className: 'etiquette' }); e.setAttribute('aria-hidden', 'true'); document.body.append(e); mots.set(p, e); }
    const c = etat(p.n), t = c.adopte ? c.nom : '♥', la = oui && !maison && p !== pres && !p.cache; if (e.textContent !== t) e.textContent = t; e.classList.toggle('errant', !c.adopte); e.classList.toggle('faim', !!c.adopte && !repu(c)); e.classList.toggle('la', la);
    if (la) { const [x, y] = J.ecran(p.x, p.y, p.c.h + (p.haut || 0) + .12); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  }
  conseiller(dt, oui && !maison && L.some(p => !etat(p.n).adopte));
}
/* le collier : le petit modèle du magasin, accroché au cou */
function collier(p, c) { const m = colliers.get(p); if (m && m.couleur === c.collier) { m.u.ambJ.value.copy(p.ici.value).multiplyScalar(.8); m.u.ambS.value.copy(p.ici.value); return; } if (m) { m.parent.remove(m); m.material.dispose(); colliers.delete(p); } if (!c.collier || !AC.pieces()) return; const q = AC.accroche(J.D, 'collier_nu', c.collier); q.couleur = c.collier; q.position.set(0, .015, .02); q.rotation.x = .5; q.scale.setScalar(1.15); p.R.minou.O.tete.add(q); colliers.set(p, q); }

/* ---------- la conversation ---------- */
const attendre = f => new Promise((oui, non) => { rompre = non; f(v => { if (rompre === non) rompre = null; oui(v); }); });
export function arreter() { if (rompre) { const r = rompre; rompre = null; r(ARRET); } }
const proposer = l => attendre(ok => J.reponses(l.map((t, i) => [t, () => { J.moi.parle = .8; $('#reponses').replaceChildren(); setTimeout(() => ok(i), 400); }]), true));
/* le chat miaule dans la langue de la ville ; en dessous, ce qu'il fait, dans la langue du joueur */
const raconte = (t, cri = 'miaou') => { const m = phrase(cri); bruit(cri); J.dlg.libre = 0; J.dlg.p.parle = .8; J.bulle([m[0], t, m[2]]); }, coeurs = c => '♥'.repeat(Math.min(COEURS, c.coeurs)) + '♡'.repeat(Math.max(0, COEURS - c.coeurs));
export async function parler(p) { try { await causer(p); } catch (e) { if (e !== ARRET) throw e; return; } finally { p.pose = 'assis'; } if (J.dlg) J.fermer(); }
async function causer(p) {
  const c = etat(p.n), auj = AC.jour(); let dit = c.adopte ? repu(c) ? u('repu') : u('afaim').replace('{x}', c.nom) : c.coeurs >= COEURS ? u('pret') : c.coeurs ? u('frotte') : u('peur'), cri = c.adopte && repu(c) ? 'ronron' : 'miaou'; p.pose = 'assis';
  for (;;) {
    raconte(c.adopte ? dit : `${dit} ${coeurs(c)}`, cri); const l = [], faim = c.adopte ? !repu(c) : c.coeurs < COEURS, a = (t, f) => l.push([t, f]);
    if (c.coeurs >= COEURS && !c.adopte) a(phrase('adopter'), () => adopter(p, c));
    if (faim) { const r = REPAS.filter(o => AC.combien(o)); for (const o of r) a(phrase('tiens', { o }), () => manger(p, c, o)); if (!r.length) a(phrase('faim'), async () => { dit = u('rien').replace('{x}', BO.enseigne(0)); }); }
    if (c.adopte && AC.combien('collier') && c.collier !== AC.sac().couleurs.collier) a(phrase('tiens', { o: 'collier' }), async () => { c.collier = AC.sac().couleurs.collier || 'red'; AC.user('collier'); dit = u('collier').replace('{x}', c.nom); IU.sons.bravo(); });
    if (c.salut !== auj) a(phrase(c.coeurs ? 'beau' : 'coucou'), async () => { c.salut = auj; aimer(c, 1); dit = u('frotte'); cri = 'ronron'; });
    if (AC.combien('pelote') && c.joue !== auj) a(phrase('jouer'), async () => { c.joue = auj; aimer(c, 1); dit = u('joue'); p.pose = 'joue'; IU.sons.trouve(); });
    const r = l.slice(0, 3), k = await proposer([...r.map(q => q[0]), phrase('plustard')]); if (k >= r.length) return; cri = 'miaou'; if (await r[k][1]() === true) return; AC.sauver(); nommer();
    function manger(p, c, o) { return attendre(ok => { AC.user(o); c.nourri = auj; aimer(c, AC.CATALOGUE[o].coeurs); dit = u('mange'); cri = 'ronron'; if (c.adopte && Math.random() < .5) { AC.gagner(1); dit = u('piece').replace('{x}', c.nom).replace('{p}', AC.signe(1)); } p.pose = 'mange'; IU.sons.objectif(); $('#bulle').classList.remove('la'); setTimeout(() => ok(), 1500); }); }
  }
}
const aimer = (c, n) => { c.coeurs = Math.min(COEURS, c.coeurs + n); };
/* adopter : on lui choisit un nom */
async function adopter(p, c) {
  const l = AC.noms().filter(n => !adoptes().some(([q]) => q.nom === n)), champ = el('input', { type: 'text', maxLength: 16, value: l[0] || '', autocomplete: 'off', spellcheck: false }), b = el('button', { type: 'button', textContent: u('ok') }), d = el('section', { id: 'recit', lang: J.E.aide }, el('div', {}, el('p', { textContent: u('nom') }), champ, el('div', { className: 'liste noms' }, ...l.map(n => el('button', { type: 'button', textContent: n, onclick: () => { champ.value = n; } }))), b)); champ.setAttribute('aria-label', u('nom')); d.setAttribute('role', 'dialog');
  $('#bulle').classList.remove('la'); $('#reponses').replaceChildren(); document.body.append(d); b.focus({ preventScroll: true });
  await attendre(ok => { const fin = () => { const n = champ.value.trim(); if (n) ok(n); else champ.focus(); }; b.onclick = fin; champ.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') fin(); }; }).then(n => { c.nom = n[0].toLocaleUpperCase() + n.slice(1); c.adopte = 1; c.nourri = AC.jour(); J.M.prom = J.M.prom.filter(q => q.p !== p); AC.sauver(); nommer(); IU.sons.bravo(); }).finally(() => d.remove());
  raconte(`${u('adopte').replace('{x}', c.nom)} ${u('adopte2').replace('{x}', c.nom)}`, 'ronron'); p.pose = 'joue'; await proposer([phrase('beau')]); return true;
}
