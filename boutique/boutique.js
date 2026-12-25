/* La boutique : une seule page, trois états. Accueil ; « ?ville=paris », quand on vient de finir le chapitre 1 ; « ?achat=… », au retour du paiement.
   Tous les textes sont dans textes.js, tous les réglages dans config.js. */
import { VILLES, ORDRE, T } from './textes.js';
const C = window.BOUTIQUE, $ = s => document.querySelector(s), Q = new URLSearchParams(location.search);
const lu = () => { try { return localStorage.getItem('chatter_aide'); } catch (e) { return null; } };
let L = [Q.get('l'), lu(), navigator.language.slice(0, 2)].find(l => T[l]) || 'en';
const el = (n, o = {}, ...f) => { const e = Object.assign(document.createElement(n), o); e.append(...f.flat().filter(Boolean)); return e; };
const met = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);
/* en français, l'espace devant : ; ! ? » et après « se colle au mot */
const coller = o => typeof o === 'string' ? o.replace(/ (?=[:;!?»])/g, '\u00a0').replace(/« /g, '«\u00a0') : Array.isArray(o) ? o.map(coller) : Object.fromEntries(Object.entries(o).map(([k, x]) => [k, coller(x)]));
T.fr = coller(T.fr); for (const v of Object.values(VILLES)) if (v.fr) v.fr = coller(v.fr);
const prix = () => new Intl.NumberFormat({ en: 'en-IE', fr: 'fr-FR', es: 'es-ES' }[L], { style: 'currency', currency: C.devise }).format(C.prix);
/* une ville n'a pas de texte dans toutes les langues : on montre alors l'anglais */
const dite = v => VILLES[v][L] || VILLES[v].en, connue = v => Object.hasOwn(VILLES, v || '') ? v : null;
const jeu = (v, suite = '') => `${C.jeu}?l=${L}#${suite || v}`;
const image = (v, tailles, tot) => el('img', { src: `img/${v}.jpg`, srcset: `img/${v}-petit.jpg 800w, img/${v}.jpg 1600w`, sizes: tailles, width: 1600, height: 900, alt: '', loading: tot ? 'eager' : 'lazy' });
const peindre = (e, v) => { e.style.setProperty('--fond', VILLES[v].fond); e.style.setProperty('--sur', VILLES[v].encre); e.style.setProperty('--police', VILLES[v].police); e.classList.toggle('clair', VILLES[v].encre !== '#ffffff'); return e; };

async function appeler(corps) {
  const r = await fetch(C.url, { method: 'POST', headers: { apikey: C.cle, 'Content-Type': 'application/json' }, body: JSON.stringify(corps), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error('boutique ' + r.status); return r.json();
}
/* un seul paiement à la fois ; le bouton dit ce qui se passe */
async function payer(v, b) {
  const t = T[L], avant = b.textContent, mot = b.parentElement.querySelector('[role=status]'); document.querySelectorAll('.acheter').forEach(x => { x.disabled = true; }); b.textContent = t.ouvre; mot.textContent = '';
  try { const { url } = await appeler({ action: 'payer', ville: v, langue: L, accord: true }); location.href = url; }
  catch (e) { mot.textContent = t.erreur; b.textContent = avant; document.querySelectorAll('.acheter').forEach(x => { x.disabled = false; }); }
}
/* revenu en arrière depuis la page de paiement : les boutons gelés reviennent */
addEventListener('pageshow', e => { if (e.persisted) dessiner(); });
/* avant tout paiement : l'accord sans lequel l'acheteur garde 14 jours pour se faire rembourser (Code de la consommation, L221-28, 13°). La case n'est jamais cochée d'avance. */
function demander(v, b) {
  const t = T[L], o = { v: VILLES[v].nom, p: prix() }, vrai = C.service, d = $('#avant'); d.lang = L;
  const f = el('form', { onsubmit: e => { e.preventDefault(); d.close(); if (vrai) payer(v, b); else aller({ l: L, achat: 'essai_' + v }); } },
    el('h2', { textContent: vrai ? t.avant_titre : t.simu_titre }), el('p', { textContent: met(vrai ? t.avant : t.simu, o) }),
    el('label', {}, el('input', { type: 'checkbox', required: true }), el('span', { textContent: t.accord })),
    el('button', { className: 'fort', textContent: vrai ? t.avant_ok : t.simu_ok }), el('button', { type: 'button', className: 'lien', textContent: t.simu_non, onclick: () => d.close() }));
  d.replaceChildren(f); d.showModal();
}
function aller(o) { for (const k of [...Q.keys()]) Q.delete(k); for (const k in o) Q.set(k, o[k]); try { history.pushState(null, '', '?' + Q); } catch (e) { /* page sans adresse */ } dessiner(); scrollTo(0, 0); }
addEventListener('popstate', () => { const n = new URLSearchParams(location.search); for (const k of [...Q.keys()]) Q.delete(k); for (const [k, x] of n) Q.set(k, x); if (T[Q.get('l')]) L = Q.get('l'); dessiner(); });

const achat = (v, cadet) => { const t = T[L], b = el('button', { type: 'button', className: 'fort acheter', textContent: met(t.acheter, { v: VILLES[v].nom }) }); b.onclick = () => demander(v, b); return el('div', { className: 'achat' }, el('p', { className: 'prix', textContent: met(t.prix, { p: prix() }) }), b, cadet, el('p', { role: 'status', textContent: Q.get('annule') && connue(Q.get('ville')) === v ? t.annule : '' })); };

function carte(v) {
  const t = T[L], d = dite(v), V = VILLES[v];
  return peindre(el('article', { id: v, className: 'ville' }, image(v, '(min-width:900px) 58vw, 100vw'), el('div', { className: 'dit' },
    el('h3', { textContent: V.nom }), el('p', { className: 'apprends', textContent: `${met(t.apprends, { l: d.langue })} · ${d.lieu}` }), el('p', {}, el('strong', { textContent: d.titre + '. ' }), d.recit), el('ul', {}, d.liste.map(x => el('li', { textContent: x }))),
    el('p', { className: 'compte', textContent: `${met(t.compte, { c: V.chapitres, m: V.missions })}. ${d.niveau}.` }), achat(v, el('a', { href: jeu(v), textContent: t.gratuit })))), v);
}
function accueil() {
  const t = T[L], v = connue(Q.get('ville')); let haut;
  if (v) { const n = VILLES[v].chapitres - 1; haut = peindre(el('section', { className: 'suite' }, image(v, '100vw', true), el('div', { className: 'dit' }, el('h1', { textContent: met(t.suite_titre, { v: VILLES[v].nom }) }), el('p', { textContent: met(t.suite_texte, { n: n > 1 ? met(t.plusieurs, { n }) : t.un }) }), achat(v, el('a', { href: jeu(v), textContent: t.retour })))), v); }
  else haut = el('section', { className: 'affiche' }, image('perouse', '100vw', true), el('div', { className: 'dit' }, el('h1', { textContent: t.titre }), el('p', { textContent: t.chapeau }), el('p', {}, el('strong', { textContent: met(t.offre, { p: prix() }) })), el('div', { className: 'boutons' }, el('a', { className: 'bouton fort', href: C.jeu + '?l=' + L, textContent: t.essayer }), el('a', { className: 'bouton', href: '#villes', textContent: t.voir }))));
  return [haut, el('section', { id: 'villes' }, el('h2', { textContent: t.villes }), ORDRE[L].filter(x => x !== v).map(carte)),
    el('section', { id: 'marche' }, el('h2', { textContent: t.marche }), el('ol', {}, t.etapes.map(([a, b]) => el('li', {}, el('h3', { textContent: a }), el('p', { textContent: b }))))),
    el('section', { id: 'questions' }, el('h2', { textContent: t.questions }), el('dl', {}, t.faq.map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b })))))];
}
/* au retour du paiement : c'est le service qui dit si la ville est payée, jamais l'adresse */
let tour = 0;
function merci() {
  const t = T[L], a = Q.get('achat'), n = ++tour, titre = el('h1', { textContent: t.verifie }), corps = el('div'), boite = el('section', { className: 'suite merci' }, el('div', { className: 'dit' }, titre, corps));
  const ouvert = (v, essai) => {
    const o = { v: VILLES[v].nom }, lien = jeu(v, 'achat=' + a), copie = el('button', { type: 'button', textContent: t.copier, onclick: async () => { try { await navigator.clipboard.writeText(location.href); copie.textContent = t.copie; } catch (e) { copie.replaceWith(el('output', { textContent: location.href })); } } });
    peindre(boite, v); boite.prepend(image(v, '100vw', true)); titre.textContent = met(t.merci, o); corps.replaceChildren(el('p', { textContent: essai ? t.merci_essai : met(t.merci_texte, o) }), el('div', { className: 'boutons' }, el('a', { className: 'bouton fort', href: lien, textContent: t.jouer }), !essai && copie));
  };
  const rate = m => { titre.textContent = m; corps.replaceChildren(el('div', { className: 'boutons' }, el('a', { className: 'bouton', href: './?l=' + L, textContent: t.voir }))); };
  const essai = !C.service && /^essai_/.test(a) && connue(a.slice(6));
  if (essai) ouvert(essai, true);
  else if (!C.service || !/^cs_\w+$/.test(a)) rate(t.pas_paye);
  else (async () => {
    /* le paiement peut être confirmé quelques secondes après le retour */
    for (let k = 0; k < 4; k++) { let r = null; try { r = await appeler({ action: 'ouvrir', achat: a }); } catch (e) { /* on réessaie */ } if (n !== tour) return; if (r?.etat === 'paye' && connue(r.ville)) return ouvert(r.ville, false); if (r?.etat === 'rembourse') return rate(t.rembourse); await new Promise(s => setTimeout(s, 1500 * (k + 1))); }
    if (n === tour) rate(t.pas_paye);
  })();
  return [boite];
}
function dessiner() {
  const t = T[L], NOMS = { en: 'English', fr: 'Français', es: 'Español' }; document.documentElement.lang = L; document.title = t.page; $('#essai').hidden = !C.test; $('#essai').textContent = t.essai_bandeau + (C.service ? ' ' + t.essai_carte : ''); $('#marque').href = './?l=' + L;
  $('#langues').replaceChildren(...Object.keys(NOMS).map(l => { const b = el('button', { type: 'button', lang: l, textContent: NOMS[l], onclick: () => { L = l; Q.set('l', l); try { history.replaceState(null, '', '?' + Q); } catch (e) { /* */ } dessiner(); } }); b.setAttribute('aria-pressed', l === L); return b; }));
  tour++; $('#page').replaceChildren(...(Q.get('achat') ? merci() : accueil()));
  $('#pied').replaceChildren(el('p', { textContent: t.autres_texte }), el('p', { textContent: t.fait }), el('nav', {}, el('a', { href: C.contact, textContent: t.contact }), el('a', { href: 'mentions.html', textContent: t.legal })));
}
dessiner(); if (location.hash && !Q.get('achat')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
