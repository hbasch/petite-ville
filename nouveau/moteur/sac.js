/* Le sac du joueur : son argent, ses habits, ce qu'il a pour ses chats ; et les habits portés, accrochés à son squelette. */
import * as AC from './achats.js'; import * as CT from './chats.js';
const { $, el, CATALOGUE, u } = AC; let J = null, P = null, portes = {};
/* où s'accroche chaque habit : os (« cou » : mesuré depuis la base du cou), place en mètres, inclinaison, échelle */
const PLACES = { tete: { os: 'tete', p: [0, .4, 0], r: [-.08, 0, 0] }, yeux: { os: 'tete', p: [0, .2, .24], r: [0, 0, 0] }, cou: { os: 'buste', cou: 1, p: [0, -.01, .01], r: [0, 0, 0] }, dos: { os: 'buste', cou: 1, p: [0, -.02, -.03], r: [0, 0, 0] } };
export function installer(jeu) { J = jeu; AC.suivreArgent(bourse); $('#sac').onclick = ouvrir; bourse(); habiller(); }
export function bourse() { if (!AC.sac()) return; const b = $('#sac'), t = AC.signe(AC.argent()); if (b.lastElementChild.textContent !== t) b.lastElementChild.textContent = t; b.title = u('sac'); b.setAttribute('aria-label', `${u('sac')}, ${t}`); b.hidden = false; }
/* ---------- les habits ---------- */
export function habiller() {
  const m = J?.moi, S = AC.sac(); if (!m?.R.O || !S) return; if (P !== m) { for (const k in portes) portes[k].removeFromParent(); portes = {}; P = m; }
  for (const k in PLACES) { const o = S.porte[k], c = S.couleurs[o] || CATALOGUE[o]?.teint, a = portes[k]; if (a && a.o === o && a.couleur === c) continue; if (a) { a.removeFromParent(); a.material.dispose(); delete portes[k]; } if (!o || !AC.pieces()) continue; const q = AC.accroche(J.D, o, c), l = PLACES[k], e = m.R.H / m.c.h; q.o = o; q.couleur = c; q.position.fromArray(l.p).multiplyScalar(e); if (l.cou) q.position.y += m.R.O.tete.position.y; q.rotation.fromArray(l.r); q.scale.setScalar(e * (l.e || 1)); m.R.O[l.os].add(q); portes[k] = q; }
}
export function pas() { for (const k in portes) { const { u: v } = portes[k]; v.ambJ.value.copy(P.ici.value).multiplyScalar(.8); v.ambS.value.copy(P.ici.value); } }
/* ---------- le panneau ---------- */
export const ouvert = () => !!$('#recit.sac');
export function fermer() { const d = $('#recit.sac'); if (d) { d.remove(); removeEventListener('keydown', echap, true); } }
const echap = e => { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } };
function ouvrir() { if (J.dlg || $('#recit')) return; const d = el('section', { id: 'recit', className: 'tout sac' }); d.setAttribute('role', 'dialog'); d.onclick = e => { if (e.target === d) fermer(); }; addEventListener('keydown', echap, true); document.body.append(d); remplir(); d.querySelector('.fin').focus({ preventScroll: true }); }
function remplir() {
  const d = $('#recit.sac'), S = AC.sac(), l = AC.langue(), haut = d.firstElementChild?.scrollTop || 0; d.lang = J.E.aide;
  const nom = o => { const t = AC.mot(o); return [el('b', { textContent: t[0], lang: l }), el('span', { textContent: t[1] }), t[2] ? el('em', { textContent: t[2] }) : null]; }, titre = k => el('h3', { textContent: u(k) }), grille = (...x) => el('div', { className: 'collection' }, ...x);
  const habits = Object.keys(S.sac).filter(o => CATALOGUE[o].sur), chat = Object.keys(S.sac).filter(o => !CATALOGUE[o].sur), miens = CT.adoptes();
  const teintes = o => { const b = el('div', { className: 'teintes' }, ...Object.entries(AC.couleurs()).map(([k, c]) => { const q = el('button', { type: 'button', title: AC.motCouleur(k)[0], onclick: () => { S.couleurs[o] = k; AC.sauver(); habiller(); remplir(); } }); q.style.setProperty('--c', c.teinte); q.setAttribute('aria-label', AC.motCouleur(k)[0]); q.setAttribute('aria-pressed', (S.couleurs[o] || CATALOGUE[o].teint) === k); return q; })); return b; };
  d.replaceChildren(el('div', {}, el('small', { textContent: u('bourse') }), el('p', { className: 'somme', textContent: AC.signe(AC.argent()) }), el('p', { className: 'don', textContent: u('gagner') }),
    ...(habits.length + chat.length ? [] : [el('p', { className: 'don', textContent: u('vide') })]),
    ...(habits.length ? [titre('habits'), grille(...habits.map(o => { const k = CATALOGUE[o].sur, mis = S.porte[k] === o; return el('div', { className: mis ? 'suivant' : '' }, AC.image(J.D, o), ...nom(o), teintes(o), el('button', { type: 'button', className: 'mettre', textContent: u(mis ? 'enlever' : 'mettre'), onclick: () => { if (mis) delete S.porte[k]; else S.porte[k] = o; AC.sauver(); habiller(); remplir(); } })); }))] : []),
    ...(chat.length ? [titre('pourchats'), grille(...chat.map(o => { const q = el('div', {}, AC.image(J.D, o), ...nom(o)); if (AC.combien(o) > 1) q.dataset.n = AC.combien(o); return q; }))] : []),
    titre('chats'), ...(miens.length ? [grille(...miens.map(([c, i]) => el('div', {}, el('i', { className: 'robe', style: `background-image:url(personnages/robes/${CT.robe(i)}.jpg)` }), el('b', { textContent: c.nom }), el('span', { textContent: CT.repu(c) ? '♥♥♥' : u('afaim').replace('{x}', c.nom) }))))] : [el('p', { className: 'don', textContent: u('aucun') })]),
    el('button', { type: 'button', className: 'fin', textContent: u('ok'), onclick: fermer }))); d.firstElementChild.scrollTop = haut;
}
export function traduire() { bourse(); if (ouvert()) remplir(); }
