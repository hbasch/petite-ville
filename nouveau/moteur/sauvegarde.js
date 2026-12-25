/* La partie sauvegardée en ligne (tables et fonctions : supabase/sql/parties.sql).
   Le jeu continue d'écrire dans le navigateur, sans rien savoir d'ici : ce module relit ses clés, date celles qui ont changé et les envoie.
   Au chargement, avant le jeu, il rapporte ce qu'un autre appareil a joué. Sans réseau, sans réglage ou sans la table, le jeu marche comme avant.
   Le joueur n'a pas de compte : un code de 12 signes, créé à la première étape réussie, rouvre sa partie ailleurs. */
import { json } from './reseau.js';
const CFG = window.PV_CONFIG || {}, SITE = 'https://hadrienbasch.com/chatterville/play/', ETAT = 'chatter_partie';
/* ce qui part en ligne, et rien d'autre : les réglages d'un appareil (son, musique, micro, « ?complet ») restent chez lui */
const GARDEES = /^chatter_(?:(?:ch\d|chapitre|sac|appris|chezmoi)_[a-z]+|maison|niveau|nom|pays|aide|sait)$/, DEVILLE = /^chatter_(?:ch\d|chapitre|sac|appris|chezmoi)_([a-z]+)$/;
const SIGNES = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', RYTHME = 20000; /* ni 0, O, 1, I : un code se recopie à la main */
const $ = s => document.querySelector(s), lu = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrit = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, objet = v => { try { return JSON.parse(v); } catch (e) { return null; } };
/* { code, rev : dernière révision vue (-1 : à refondre au prochain chargement), k : { clé : [date, empreinte] }, sale : reste à envoyer, note : le code a été montré, non : le joueur ne veut pas } ; relu à chaque fois, un autre onglet a pu écrire */
const etat = () => ({ rev: 0, k: {}, ...objet(lu(ETAT)) }), noter = s => ecrit(ETAT, JSON.stringify(s));
const empreinte = t => { let a = 5381; for (let i = 0; i < t.length; i++) a = (a * 33 ^ t.charCodeAt(i)) >>> 0; return a.toString(36) + t.length; };
export const nettoyer = t => String(t || '').toUpperCase().replace(/[^0-9A-Z]/g, ''), valide = c => c.length === 12 && [...c].every(x => SIGNES.includes(x)), lisible = c => c.match(/.{4}/g).join('-');
const nouveauCode = () => [...crypto.getRandomValues(new Uint8Array(12))].map(n => SIGNES[n & 31]).join('');

/* ---------- la partie : { clé : [date, valeur] } ---------- */
function relever() { /* date ce qui a changé depuis la dernière fois */
  const s = etat(), P = {}; let change = false;
  for (const k of Object.keys(localStorage)) { if (!GARDEES.test(k)) continue; const v = lu(k), e = empreinte(v), a = s.k[k]; if (!a || a[1] !== e) { s.k[k] = [Math.max(Date.now(), (a?.[0] || 0) + 1), e]; change = true; } P[k] = [s.k[k][0], v]; }
  if (change) { s.sale = 1; noter(s); } return P;
}
const etapeDe = (P, k) => objet(P[k]?.[1])?.etape || 0;
/* où en est une ville : le dernier chapitre entamé, puis l'étape */
const avance = (P, v) => { for (let n = 9; n; n--) { const e = etapeDe(P, `chatter_ch${n}_${v}`); if (e) return n * 1000 + e; } return 0; }, entamee = P => Object.keys(P).some(k => /^chatter_ch\d_/.test(k) && etapeDe(P, k) > 0);
/* les meubles gagnés s'ajoutent, ils ne se perdent jamais */
const meubles = (a, b) => { const x = objet(a) || {}, y = objet(b) || {}; return JSON.stringify(Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map(v => [v, [...new Set([...(x[v] || []), ...(y[v] || [])])]]))); };
/* d'un appareil à l'autre, la dernière écriture gagne, clé par clé. « reprise » : on ouvre une partie par son code sur un appareil qui a déjà la sienne ;
   les dates ne veulent alors rien dire : chaque ville vient tout entière de la partie la plus avancée, le reste de la partie ouverte. */
export function fondre(loin, ici, reprise) {
  const R = {};
  for (const k of new Set([...Object.keys(loin), ...Object.keys(ici)])) {
    const a = loin[k], b = ici[k]; if (!GARDEES.test(k)) continue;
    if (k === 'chatter_maison' && a && b) { const m = meubles(a[1], b[1]); R[k] = [Math.max(a[0], b[0]) + (m !== a[1]), m]; continue; }
    if (!reprise) { R[k] = !a || (b && b[0] > a[0]) ? b : a; continue; }
    const v = DEVILLE.exec(k)?.[1], dIci = v ? avance(ici, v) > avance(loin, v) || !Object.keys(loin).some(q => DEVILLE.exec(q)?.[1] === v) : !a;
    if (!dIci) { if (a) R[k] = a; } else if (b) R[k] = [Math.max(b[0], (a?.[0] || 0) + 1), b[1]];
  }
  return R;
}
/* écrit la partie dans le navigateur ; rend vrai si quelque chose a changé */
function poser(P) { const s = etat(); let change = false; for (const [k, [t, v]] of Object.entries(P)) { if (lu(k) !== v) { if (!ecrit(k, v)) continue; change = true; } s.k[k] = [t, empreinte(v)]; } noter(s); return change; }
const recue = d => Object.fromEntries(Object.entries(d?.k || {}).filter(([k, x]) => GARDEES.test(k) && Array.isArray(x) && typeof x[1] === 'string').map(([k, x]) => [k, [+x[0] || 0, x[1]]]));

/* ---------- le serveur ---------- */
let la = null; /* vrai : il répond ; faux : la table n'est pas installée ; null : on ne sait pas encore */
async function appeler(nom, corps, ms, adieu) {
  const texte = JSON.stringify(corps), r = await fetch(`${CFG.url}/rest/v1/rpc/${nom}`, { method: 'POST', headers: { apikey: CFG.key, 'Content-Type': 'application/json' }, body: texte, signal: AbortSignal.timeout(ms), keepalive: !!adieu && texte.length < 20000 });
  if (r.status === 404) la = false; if (!r.ok) throw new Error(nom + ' ' + r.status); la = true; return r.json();
}
let enCours = false;
async function envoyer(adieu) {
  if (la === false || enCours) return; let P = relever(), s = etat(); if (s.non || !s.sale) return;
  if (!s.code) { if (boite?.open || !entamee(P)) return; /* il ouvre peut-être la sienne par son code : pas de deuxième partie en ligne */ s.code = nouveauCode(); s.rev = 0; noter(s); }
  enCours = true; const code = s.code, ici = P; let base = s.rev, enRetard = false;
  try {
    for (let n = 0; n < 4; n++) {
      const envoi = Object.fromEntries(Object.entries(ici).map(([k, x]) => [k, x[0]])), r = await appeler('partie_garder', { code, base, donnees: { v: 1, k: P } }, 15000, adieu);
      s = etat(); if (s.code !== code) return;
      if (r.absente) { oublier(); break; } /* effacée depuis un autre appareil */
      if (!r.donnees) { s.rev = enRetard ? -1 : r.rev; if (Object.keys(s.k).every(k => s.k[k][0] === envoi[k])) delete s.sale; noter(s); break; }
      /* un autre appareil a joué entre-temps : on garde le plus récent de chaque clé. Ce qui vient de lui attend le prochain chargement, car le jeu tourne déjà avec le sien */
      P = fondre(recue(r.donnees), ici); base = r.rev; enRetard = Object.keys(P).some(k => P[k][1] !== ici[k]?.[1]);
    }
  } catch (e) { /* on réessaiera au prochain passage */ } finally { enCours = false; dessiner(); }
}
/* plus de copie en ligne : la partie reste sur l'appareil, et ne repart pas toute seule */
function oublier() { const s = etat(); noter({ k: s.k, rev: 0, non: 1, note: 1, sale: 1 }); }
async function rapporter(ms) { /* rend vrai si un autre appareil a changé quelque chose */
  const s = etat(); if (!s.code || s.non) return false; const r = await appeler('partie_lire', { code: s.code }, ms); if (!r) { if (s.rev) oublier(); return false; }
  if (r.rev === s.rev) return false; const ici = relever(), P = fondre(recue(r.donnees), ici), change = poser(P), z = etat(); z.rev = r.rev; noter(z); return change;
}

/* ---------- au chargement, avant le jeu ---------- */
let lien = '';
export async function debut() {
  const m = /^#partie=([^&]*)$/.exec(location.hash); if (m) { lien = nettoyer(m[1]); history.replaceState(null, '', location.pathname + location.search); }
  if (!CFG.url || !window.crypto?.getRandomValues || !ecrit('chatter_essai', '1')) return; localStorage.removeItem('chatter_essai'); relever();
  try { await rapporter(2500); } catch (e) { /* le jeu n'attend pas le réseau */ }
  suivre();
}
async function suivre() {
  T = await json('langues/sauvegarde.json').catch(() => null); if (!T) return;
  if (la === null) await appeler('partie_lire', { code: etat().code || '' }, 12000).catch(() => {});
  while ($('#charge').classList.contains('la')) await new Promise(r => setTimeout(r, 200)); /* la langue du joueur est connue une fois la ville chargée */
  installer(); envoyer(); setInterval(() => { if (!document.hidden) { envoyer(); rappeler(); } }, RYTHME);
  let parti = 0; const partir = () => { parti = parti || Date.now(); envoyer(true); }; addEventListener('pagehide', partir); addEventListener('online', () => envoyer());
  document.addEventListener('visibilitychange', async () => { if (document.hidden) return partir(); const long = Date.now() - parti > 60000; parti = 0; if (!long) return;
    /* de retour après avoir joué ailleurs : on repart de la partie la plus récente */
    try { if (await rapporter(8000)) location.reload(); } catch (e) { /* */ } });
}

/* ---------- ce que voit le joueur ---------- */
let T = null, boite = null; const t = () => T[$('#mission').lang] || T.en, el = (n, o = {}, ...f) => { const e = Object.assign(document.createElement(n), o); e.append(...f); return e; };
const bouton = (texte, onclick, className = '') => el('button', { type: 'button', textContent: texte, onclick, className });
function installer() {
  $('#partir').after(bouton('', () => ouvrir(), 'mapartie')); $('#demain').before(bouton('', () => ouvrir(), 'mapartie')); dessiner();
  new MutationObserver(dessiner).observe($('#mission'), { attributes: true, attributeFilter: ['lang'] }); if (lien) ouvrir(lien);
}
function dessiner() {
  if (!T) return; const s = etat(), vu = la || !!s.code; document.querySelectorAll('.mapartie').forEach(b => { b.hidden = !vu; b.lang = $('#mission').lang; b.textContent = s.code || s.non ? t().ma_partie : t().retrouver; b.classList.toggle('point', !!s.code && !s.note); });
}
const adresse = c => (location.hostname === 'hadrienbasch.com' ? location.origin + location.pathname : SITE) + '#partie=' + lisible(c);
function ouvrir(propose = '') {
  const u = t(), s = etat(), B = boite = boite || document.body.appendChild(el('dialog', { id: 'partie' })), dire = (e, x) => { e.textContent = x; };
  B.lang = $('#mission').lang; B.onkeydown = e => e.stopPropagation(); B.onclick = e => { if (e.target === B) B.close(); }; $('#notepartie')?.remove();
  const haut = [el('h2', { textContent: propose ? u.retrouver : u.titre })];
  if (propose); /* venu par un lien : une seule chose à faire */
  else if (s.code) {
    if (!s.note) { s.note = 1; noter(s); dessiner(); }
    const partage = !!navigator.share && matchMedia('(pointer:coarse)').matches, b = bouton(partage ? u.envoyer : u.copier, async () => {
      const url = adresse(s.code); if (partage) return navigator.share({ title: u.message, url }).catch(() => {}); /* fermer la feuille de partage n'est pas une erreur */
      try { await navigator.clipboard.writeText(url); dire(b, u.copie); setTimeout(() => dire(b, u.copier), 2500); } catch (e) { getSelection().selectAllChildren($('#partie output')); }
    }, 'fort');
    haut.push(el('p', { textContent: s.rev ? u.gardee : u.attente }), el('output', { textContent: lisible(s.code), ariaLabel: u.code }), b);
  } else if (s.non) haut.push(el('p', { textContent: u.coupee }), bouton(u.activer, async () => { const z = etat(); delete z.non; z.sale = 1; noter(z); await envoyer(); ouvrir(); }, 'fort'));
  else haut.push(el('p', { textContent: u.vide }));
  /* ouvrir une autre partie par son code */
  const champ = el('input', { type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, maxLength: 24, placeholder: 'XXXX-XXXX-XXXX', value: propose ? propose.match(/.{1,4}/g).join('-') : '' }), mot = el('small', { textContent: u.reprise }), ok = bouton(u.reprendre, null);
  mot.setAttribute('role', 'status'); champ.setAttribute('aria-label', u.deja); ok.type = 'submit';
  const f = el('form', { className: propose ? 'seul' : '', onsubmit: async e => {
    /* coller le lien entier marche aussi */
    e.preventDefault(); const c = nettoyer(champ.value.split('partie=').pop()); if (!valide(c)) return dire(mot, u.invalide); ok.disabled = true;
    try { if (!await reprendre(c)) dire(mot, u.inconnu); } catch (x) { dire(mot, u.reseau); } ok.disabled = false;
  } }, ...(propose ? [] : [el('h3', { textContent: u.deja })]), el('div', {}, champ, ok), mot);
  const bas = [el('small', { textContent: u.contenu })];
  if (s.code && !propose) { let sur = false; const b = bouton(u.effacer, async () => { if (!sur) { sur = true; dire(b, u.certain); return setTimeout(() => { sur = false; dire(b, u.effacer); }, 4000); } b.disabled = true; try { await appeler('partie_effacer', { code: s.code }, 12000); oublier(); dessiner(); ouvrir(); } catch (e) { dire(bas[0], u.reseau); b.disabled = false; } }, 'effacer'); bas.push(b); }
  B.replaceChildren(...haut, f, ...bas, bouton(u.fermer, () => B.close(), 'fermer')); if (!B.open) B.showModal(); if (propose) { f.scrollIntoView({ block: 'center' }); ok.focus(); }
}
async function reprendre(code) {
  if (etat().code === code) { boite.close(); return true; } const r = await appeler('partie_lire', { code }, 12000); if (!r) return false;
  poser(fondre(recue(r.donnees), relever(), true)); const s = etat(); noter({ k: s.k, code, rev: r.rev, sale: 1, note: 1 }); history.replaceState(null, '', location.pathname + location.search); location.reload(); return true; /* sans ville dans l'adresse : on revient à l'accueil */
}
/* une seule fois, après trois étapes et hors d'une conversation : le code existe, il faut le garder */
function rappeler() {
  const s = etat(); if (!s.code || !s.rev || s.note || $('#notepartie') || boite?.open || document.body.matches('.debut,.parle,.menu') || $('#recit') || $('#fin').classList.contains('la')) return;
  const P = relever(); if (!Object.keys(P).some(k => /^chatter_ch\d_/.test(k) && etapeDe(P, k) > 2)) return;
  const u = t(), n = el('section', { id: 'notepartie', lang: $('#mission').lang }, el('p', { textContent: u.note }), bouton(u.voir, () => ouvrir(), 'fort'), bouton(u.tard, () => { const z = etat(); z.note = 1; noter(z); n.remove(); dessiner(); })); n.setAttribute('role', 'status'); document.body.append(n);
}
