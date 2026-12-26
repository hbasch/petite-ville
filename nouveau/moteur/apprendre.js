/* Apprendre : ce qui aide à retenir. Ne sert que dans une ville qui a un mot à mot (histoires/<ville>-mots.md, rangé par atelier/chapitres.py).
   - le mot à mot : un mot, survolé ou touché, donne son sens, sa prononciation quand la ville l'écrit et parfois une remarque ;
   - les rappels : le joueur retrouve lui-même une phrase, mot par mot, au lieu de la lire. « rappels » dans l'histoire : {réplique: [mots intrus]}, ou [autres répliques] quand la phrase se choisit d'un bloc ;
   - le voile : la traduction d'un habitant se cache quand tous ses mots ont déjà été vus deux fois ; on la touche pour vérifier ;
   - les sept bougies (Stockholm) : sept phrases à retrouver, prises dans « cartes » (dans l'histoire, les plus utiles d'abord). Une phrase sue revient après 1, 3, 7, 14 puis 30 jours.
   La mémoire du joueur est dans « chatter_appris_<ville> » ; elle suit la ville d'un chapitre à l'autre. Une réplique y est rangée sous « 2.1 » au chapitre 1, « 2:2.1 » au chapitre 2. */
import { json } from './reseau.js'; import { sons, silence } from './interface.js';
const $ = s => document.querySelector(s), el = (nom, o = {}, ...enfants) => { const e = Object.assign(document.createElement(nom), o); e.append(...enfants.filter(x => x !== '' && x != null)); return e; };
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };
const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const secouer = e => { e.classList.remove('secoue'); void e.offsetWidth; e.classList.add('secoue'); };
const SUS = 2, BOUGIES = 7, JOURS = [0, 1, 3, 7, 14, 30], QUITTER = Symbol('plus tard');
/* A : ce que le joueur a appris ici, null dans une ville sans mot à mot ; O : ce que chapitre.js prête ; bonne : le bouton attendu (pour l'essai automatique) */
let J = null, C = null, O = null, T = null, A = null, bonne = null, ouverte = false;
const t = () => T[J.E.aide] || T.en, cle = () => 'chatter_appris_' + C.ville, sauver = () => garder(cle(), A), langueAide = () => Math.max(0, C.t.aides.indexOf(J.E.aide));
export const preparer = async () => { T = T || await json('langues/apprendre.json'); }, attendu = () => bonne?.(), ouvert = () => ouverte;

/* ---------- la mémoire ---------- */
/* C est le chapitre en cours, C.avant ceux d'avant ; id : une réplique et son chapitre, en un nom ; carte : le contraire */
const tous = () => [...C.avant, C], id = (k, c = C) => c.n > 1 ? c.n + ':' + k : k, carte = x => { const [k, n = 1] = x.split(':').reverse(); return [k, tous()[n - 1]]; };
export function commencer(c, jeu, outils) {
  fermer(); J = jeu; C = c; O = outils; A = c.t.mots ? { mots: {}, vues: {}, cartes: {}, astuces: {}, essais: 0, justes: 0, jour: 0, oui: true, ...lire(cle(), {}) } : null;
  $('#trad').classList.remove('voile'); reglage();
  if (A) {
    const lue = (k, q) => vue(k, O.replique(k, true, q).textes[0], q), parcourir = (l, q) => { for (const s of l || []) if (typeof s === 'string') lue(s, q); else { for (const b of s.choix || []) parcourir(b, q); if (s.dis) lue(s.dis, q); parcourir(s.alors, q); } }, deja = new Set(Object.keys(A.vues).map(x => carte(x)[1]));
    for (const q of tous()) { const passees = q.h.etapes.slice(0, q.etape); if (!deja.has(q)) passees.forEach(e => parcourir(e.suite, q)); /* un chapitre joué avant l'arrivée de ce module */ if (passees.some(e => e.suite.some(s => s.revoir))) A.lieu = 1; } sauver();
  } bouton();
}
/* une phrase en morceaux : a ce qui précède le premier mot (« ¿ »), t le texte, m le mot du lexique (ou null : un prénom), s ce qui suit ; une expression (« hej då », « s'il vous plaît ») reste d'un bloc.
   Ce qu'est un mot, comme dans atelier/chapitres.py : « don't » d'un bloc en anglais, « l' » puis « étage » en français, « Belkıs'a » d'un bloc en turc, où İ donne i et I donne ı */
const MOT = { en: /[\p{L}\p{M}\d]+(?:['’][\p{L}\p{M}]+)*/gu, get tr() { return this.en; }, fr: /[\p{L}\p{M}\d]+['’]?/gu, get it() { return this.fr; } }, HAN = /\p{Script=Han}/u, clef = x => x.toLocaleLowerCase(C.t.langue).replace(/’/g, "'");
function morceaux(phrase) {
  if (C.t.langue === 'zh' || C.t.langue === 'ja') return serre(phrase);
  const l = [...phrase.matchAll(MOT[C.t.langue] || /[\p{L}\p{M}\d]+/gu)], out = [], fin = q => q.index + q[0].length;
  for (let i = 0; i < l.length; i++) {
    let j = Math.min(l.length - 1, i + 3); while (j > i && !C.t.mots[clef(phrase.slice(l[i].index, fin(l[j])))]) j--;
    const x = phrase.slice(l[i].index, fin(l[j])), m = clef(x); out.push({ a: i ? '' : phrase.slice(0, l[0].index), t: x, m: C.t.mots[m] ? m : null, p: l[i].index, s: phrase.slice(fin(l[j]), l[j + 1]?.index) }); i = j;
  } return out;
}
/* le chinois n'a pas d'espaces, et le japonais n'en a que quelques-uns : à chaque caractère, le plus long mot du lexique, comme dans atelier/chapitres.py ; ce qui n'y est pas (un pays, un prénom) reste d'un bloc */
function serre(phrase) {
  const l = [], dedans = c => c && /[\p{L}\p{M}\d]/u.test(c); let i = 0;
  while (i < phrase.length) {
    if (!dedans(phrase[i])) { i++; continue; } let j = Math.min(phrase.length, i + 12); while (j > i && !C.t.mots[clef(phrase.slice(i, j))]) j--;
    if (j > i) { l.push([i, j, clef(phrase.slice(i, j))]); i = j; continue; } const d = l.at(-1), han = HAN.test(phrase[i]); if (d && !d[2] && d[1] === i && HAN.test(phrase[i - 1]) === han) d[1] = ++i; else l.push([i, ++i, null]);
  } return l.map(([a, b, m], k) => ({ a: k ? '' : phrase.slice(0, a), t: phrase.slice(a, b), m, p: a, s: phrase.slice(b, l[k + 1]?.[0]) }));
}
/* « se lit » : écrit pour une seule langue d'aide (le suédois, en français), ou pour toutes (« * », le pinyin) */
const prononce = () => C.t.selit === '*' || C.t.selit === J.E.aide, tout = () => C.t.selit === '*';
/* le lexique est en minuscules ; ces mots-là prennent toujours une majuscule */
const PROPRE = /^(i|i'\w+|mrs?|english|scottish|scotland|edinburgh|france|(mon|tues|wednes|thurs|fri|satur|sun)days?|march|paris|bretagne|noël|eiffel|edmond|davis|miles|perugia|brasil|wroc\p{L}+|helena|kuźnicza|adele|oaxaca|veracruz|coyoacán|(atina|istanbul|boğaz|allah|belkıs|eleni|levent|maya|pertev|selim|ptt)('\p{L}+)?|türkçe\p{L}*)$/u, beau = m => PROPRE.test(m) && !(m === 'i' && C.t.langue === 'it') ? m.startsWith('ptt') ? 'PTT' + m.slice(3) : m[0].toLocaleUpperCase(C.t.langue) + m.slice(1) : m;
/* le mot à mot n'a pas de sens quand on joue sans traduction, dans la langue apprise */
const traduit = () => A && C.t.langue !== J.E.aide && !O.sansAide();
/* une réplique entendue ou dite : ses mots comptent, et elle peut devenir une bougie */
export function vue(k, texte, c) { if (!A) return; for (const { m } of morceaux(texte)) if (m) A.mots[m] = (A.mots[m] || 0) + 1; if (k) A.vues[id(k, c)] = 1; sauver(); }
const sue = texte => { const l = morceaux(texte).filter(q => q.m); return l.length > 0 && l.every(q => A.mots[q.m] >= SUS); };

/* ---------- la bulle : mot à mot, voile et premières astuces ---------- */
/* chapitre.js l'appelle juste après avoir montré la réplique d'un habitant */
export function entendre(k, textes) {
  cacher(); if (!A) return; const e = $('#trad'), voile = !!(A.oui && textes[1] && sue(textes[0])); e.classList.toggle('voile', voile); e.dataset.voile = voile ? t().voile : ''; e.onclick = () => e.classList.remove('voile');
  $('#astuce')?.remove(); const i = ['lit', 'mot', 'oreille'].find(x => !A.astuces[x] && (x === 'mot' || textes[x === 'lit' ? 2 : 3])); if (i && traduit()) { A.astuces[i] = 1; const a = el('p', { id: 'astuce', lang: J.E.aide, textContent: (i === 'lit' && t().astuces['lit_' + C.t.langue]) || t().astuces[i] }); a.dataset.nom = i; $('#bulle').append(a); } vue(k, textes[0]);
}
/* le sens d'un mot dans cette phrase-là : « till » est « la caisse » dans « on the till ». « selon » donne, pour un mot, les bouts de phrase où il change de sens (« ^ » : le début de la phrase) ; sinon, son sens du lexique. p : la place du mot */
function sens(m, phrase, p) {
  const f = '^' + clef(phrase), s = C.t.selon?.[m]?.find(([x]) => { for (let d = f.indexOf(x); d >= 0; d = f.indexOf(x, d + 1)) if (d <= p + 1 && p + 1 < d + x.length) return true; }); return s ? s.slice(1) : C.t.mots[m];
}
function mot(texte, m, touche, q) {
  const b = el('span', { className: 'mot', textContent: texte }), souris = e => e.pointerType === 'mouse'; b.onpointerenter = e => souris(e) && gloser(b, m, q); b.onpointerleave = e => souris(e) && cacher(); if (!touche) return b;
  b.tabIndex = 0; b.setAttribute('role', 'button'); b.onclick = () => gloser(b, m, q); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); gloser(b, m, q); } }; return b;
}
const habille = (texte, touche) => morceaux(texte).flatMap(({ a, t: x, m, p, s }) => [a, m ? mot(x, m, touche, sens(m, texte, p)) : x, s]);
/* la phrase est écrite : chaque mot s'ouvre au toucher. Dans les réponses, seulement au survol : les toucher, c'est répondre */
document.addEventListener('ecrit', () => { const d = $('#dit'); if (traduit() && d.lang === C.t.langue) d.replaceChildren(...habille(d.textContent, true)); });
export function reponses() { if (traduit()) for (const b of document.querySelectorAll('#reponses .rep')) if (b.firstChild?.nodeType === 3) b.firstChild.replaceWith(...habille(b.firstChild.data, false)); }
function gloser(b, m, q) {
  const i = langueAide(), note = C.t.remarques[m]?.[i], g = $('#glose') || document.body.appendChild(el('div', { id: 'glose' })); g.setAttribute('role', 'tooltip'); g.lang = J.E.aide;
  g.replaceChildren(el('b', { textContent: beau(m), lang: C.t.langue }), ...(prononce() ? [el('em', { textContent: q[C.t.aides.length] })] : []), el('span', { textContent: q[i] }), ...(note ? [el('small', { textContent: note })] : [])); g.classList.add('la');
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, w = g.offsetWidth / 2 + 8, X = Math.max(w, Math.min(innerWidth - w, x)), haut = r.top - g.offsetHeight - 14; g.classList.toggle('dessous', haut < 6); g.style.left = X + 'px'; g.style.top = (haut < 6 ? r.bottom + 12 : haut) + 'px'; g.style.setProperty('--x', x - X + 'px');
}
function cacher() { $('#glose')?.classList.remove('la'); }
addEventListener('pointerdown', e => { if (!e.target.closest?.('.mot')) cacher(); }, true); addEventListener('resize', cacher);

/* ---------- retrouver une phrase ---------- */
const faits = new Set(); /* une phrase n'est demandée qu'une fois par conversation */
export const conversation = () => { faits.clear(); bouton(); }, rappel = (k, textes) => !!(A?.oui && C.h.rappels?.[k] && textes[1] && !O.sansAide() && !faits.has(k) && morceaux(textes[0]).length < 11);
/* les intrus d'une phrase : des mots, ou d'autres phrases entières si elle est trop courte pour être démontée */
function intrus(k, texte, c) {
  const l = c.h.rappels?.[k], phrase = x => { const [a, , lit] = O.replique(x, true, c).textes; return { phrase: a, lit }; }; if (l) return l.map(x => c.t.repliques[x] ? phrase(x) : x); const m = morceaux(texte), connus = new Set(m.map(q => q.m));
  if (m.length < 2) return melange(c.h.cartes.filter(x => x !== k && c.t.repliques[x].qui === 'joueur')).slice(0, 2).map(phrase); return melange(Object.keys(A.mots).filter(x => !connus.has(x) && !x.includes(' '))).slice(0, m.length > 3 ? 1 : 2);
}
/* le panneau : le sens, la phrase à trous, les mots mélangés. On ne pose que le bon mot, au bon endroit ; après deux erreurs, il brille.
   fini('juste') du premier coup, fini('faute') sinon, fini('voir') si le joueur demande la phrase */
function panneau(k, textes, fini, c = C) {
  const m = morceaux(textes[0]), faux = intrus(k, textes[0], c).filter(x => x.phrase || !m.some(q => q.m === x)), bloc = !!faux[0]?.phrase, d = el('div', { className: 'composer' }), trous = el('p', { className: 'trous', lang: C.t.langue }), pieces = el('div', { className: bloc ? 'phrases' : 'tuiles', lang: C.t.langue }); let rang = 0, rates = 0, fautes = 0, dit = null;
  const nom = q => q.m ? beau(q.m) : q.t, pose = q => tout() && q.m ? el('ruby', {}, q.t, el('rt', { textContent: sens(q.m, textes[0], q.p)[C.t.aides.length] })) : q.t, montrer = () => trous.replaceChildren(...m.flatMap((q, i) => [q.a, i < rang ? pose(q) : el('i', { className: i === rang ? 'trou ici' : 'trou' }), q.s])), juste = b => b.dataset.x === (bloc ? textes[0] : nom(m[rang]));
  const reussi = () => { if (d.classList.contains('trouvee')) return; bonne = null; rang = m.length; J.taire(); dit?.remove(); d.classList.add('trouvee'); pieces.replaceChildren(...(textes[2] ? [el('em', { textContent: textes[2] })] : [])); montrer(); d.append(trous, pieces); sons.trouve(); J.moi.parle = .8; J.voix(textes[3]); setTimeout(() => fini(fautes ? 'faute' : 'juste'), textes[3] ? 1900 : 1300); };
  const essayer = b => {
    if (!juste(b)) { fautes++; secouer(b); sons.rate(); if (bloc) { b.disabled = true; b.classList.add('place'); } if (++rates > 1) [...pieces.children].find(x => !x.disabled && juste(x))?.classList.add('brille'); return; }
    if (bloc) return reussi(); b.disabled = true; b.classList.add('place'); b.classList.remove('brille'); rang++; rates = 0; sons.pose(rang); montrer(); if (rang === m.length) reussi();
  };
  const lus = new Map(tout() ? bloc ? [[textes[0], textes[2]], ...faux.map(q => [q.phrase, q.lit])] : [...m.filter(q => q.m).map(q => [nom(q), sens(q.m, textes[0], q.p)[C.t.aides.length]]).reverse(), ...faux.map(x => [beau(x), C.t.mots[x][C.t.aides.length]])] : []);
  let noms = melange(bloc ? [textes[0], ...faux.map(q => q.phrase)] : [...m.map(nom), ...faux.map(beau)]); while (!bloc && m.length > 1 && noms[0] === nom(m[0])) noms = melange(noms);
  pieces.append(...noms.map((x, i) => { const b = el('button', { type: 'button', className: bloc ? 'rep' : 'tuile', textContent: x }); b.dataset.x = x; if (lus.get(x)) b.append(el('em', { textContent: lus.get(x) })); b.style.setProperty('--i', i); b.onclick = () => essayer(b); return b; }));
  montrer(); d.append(el('p', { className: 'consigne', lang: J.E.aide }, el('small', { textContent: bloc ? t().phrase : t().mots }), el('span', { textContent: textes[1] })), ...(bloc ? [] : [trous]), pieces);
  bonne = () => [...pieces.children].find(x => !x.disabled && juste(x)); const bas = el('div', { className: 'bas' }); dit = bas; const mic = J.micro([[textes, reussi]]); if (mic) bas.append(mic); bas.append(el('button', { type: 'button', className: 'voir', lang: J.E.aide, textContent: t().voir, onclick: () => { bonne = null; J.taire(); fini('voir'); } })); d.append(bas); return d;
}
/* dans un dialogue : à la place des réponses. Une seule nouveauté à la fois : une astuce à l'écran attend la réplique d'après */
export function composer(k, textes, fini) { faits.add(k); const a = $('#astuce'); if (a) { delete A.astuces[a.dataset.nom]; a.remove(); } $('#reponses').replaceChildren(panneau(k, textes, r => { A.essais++; if (r === 'juste') A.justes++; sauver(); fini(r); })); J.attendre(); }

/* ---------- les sept bougies ---------- */
const FENETRE = () => { const x = i => 108 + i * 34, y = i => 150 - (3 - Math.abs(i - 3)) * 22; return `<svg viewBox="0 0 420 200" aria-hidden="true"><defs><linearGradient id="nuit" x2="0" y2="1"><stop stop-color="#141c3d"/><stop offset="1" stop-color="#3d4f86"/></linearGradient><radialGradient id="halo"><stop stop-color="#ffd98a" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb648" stop-opacity=".38"/><stop offset="1" stop-color="#ffb648" stop-opacity="0"/></radialGradient></defs>
<rect width="420" height="200" rx="16" fill="#fffaf0"/><rect x="12" y="12" width="396" height="162" rx="8" fill="url(#nuit)"/>${[[40, 34], [92, 58], [126, 28], [172, 34], [190, 62], [272, 46], [318, 34], [362, 24], [390, 62]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.700" fill="#fff" opacity=".8"/>`).join('')}
<path d="M12 174V112L38 92 64 112V98L86 80l22 18v16l30-24 30 24v10l24-18 24 18v6l22-14 22 14v4h30V84l9-46 9 46v50h4v-28l24-18 24 18v14h4l22-17 22 17v54z" fill="#28315c"/><circle cx="299" cy="37" r="2.600" fill="#e3b04b"/><path d="M14 111l24-18 24 18M66 97l20-16 20 16M110 113l28-22 28 22M170 123l22-17 22 17M218 129l20-13 20 13M314 105l22-17 22 17M366 119l20-15 20 15" stroke="#e8eefb" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<g fill="#ffd27a">${[[32, 124], [44, 124], [80, 112], [92, 112], [132, 126], [146, 126], [299, 100], [299, 118], [330, 118], [342, 118], [380, 134], [392, 134]].map(([a, b]) => `<rect x="${a - 4}" y="${b}" width="7" height="10" rx="1.500"/>`).join('')}</g><path d="M138 12h6v162h-6zM276 12h6v162h-6z" fill="#fffaf0"/><rect y="172" width="420" height="28" rx="10" fill="#fffaf0"/><path d="M0 178h420" stroke="#e0d0b4" stroke-width="3"/>
<path d="M104 160L210 90l106 70" fill="none" stroke="#a52f25" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M96 164h228" stroke="#8a231b" stroke-width="13" stroke-linecap="round"/>${Array.from({ length: BOUGIES }, (_, i) => `<g class="bougie" transform="translate(${x(i)} ${y(i)})"><circle class="halo" cy="-38" r="34" fill="url(#halo)"/><rect x="-4.500" y="-27" width="9" height="27" rx="2" fill="#fffdf6" stroke="#dccba8"/><path d="M-9 0h18l-2 6H-7z" fill="#e3b04b"/><path class="flamme" d="M0-46c5 7 6.500 10 6.500 13.500a6.500 6.500 0 0 1-13 0C-6.500-36-5-39 0-46z" fill="#ffb326"/><path class="flamme" d="M0-39c2.500 4 3 5.500 3 7a3 3 0 0 1-6 0c0-1.500.5-3 3-7z" fill="#fff3c4"/></g>`).join('')}</svg>`; };
const jour = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), vues = () => [C, ...C.avant].flatMap(c => (c.h.cartes || []).map(k => id(k, c))).filter(x => A.vues[x]);
/* cinq phrases à revoir au plus, de n'importe quel chapitre, puis des nouvelles, celles du chapitre en cours d'abord : on avance un peu chaque jour */
function choisir() { const j = jour(), l = vues(), quand = x => A.cartes[x][1], tri = (a, b) => quand(a) - quand(b), connues = l.filter(x => A.cartes[x]).sort(tri), dues = connues.filter(x => quand(x) <= j); return [...new Set([...dues.slice(0, 5), ...l.filter(x => !A.cartes[x]), ...connues])].slice(0, BOUGIES); }
/* une phrase sue, mais redemandée avant sa date, garde sa date : refaire les bougies dix fois le même jour n'éloigne rien */
function noter(x, juste) { const c = A.cartes[x]; if (!juste || !(c?.[1] > jour())) { const n = juste ? Math.min((c?.[0] || 0) + 1, JOURS.length - 1) : 0; A.cartes[x] = [n, jour() + (juste ? JOURS[n] : 1)]; } A.essais++; if (juste) A.justes++; sauver(); }
/* le bouton en haut à droite, une fois le premier chandelier allumé dans l'histoire ; la pastille dit qu'on ne l'a pas encore fait aujourd'hui */
function bouton() {
  let b = $('#bougie'); const la = !!(A?.lieu); if (!la) return b?.remove(); if (!b) { b = el('button', { id: 'bougie', className: 'rond', type: 'button', innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 20v-7h4v7z" fill="currentColor"/><path d="M5.500 20.500h13"/><path d="M12 .8c2.700 2.900 3.700 4.400 3.700 6a3.700 3.700 0 0 1-7.400 0c0-1.600 1-3.100 3.700-6z" fill="var(--soleil)" stroke-width="1.600"/></svg>' }); $('#plaque').after(b); }
  b.title = t().bougies; b.setAttribute('aria-label', t().bougies); if (A.jour !== jour()) b.dataset.n = BOUGIES; else delete b.dataset.n; b.onclick = () => { if (!O.occupe()) reviser().catch(e => { if (e !== O.ARRET) throw e; }); };
}
export async function reviser(histoire) {
  if (!A || ouverte) return; if (histoire) { A.lieu = 1; sauver(); } const l = choisir(); if (l.length < 3) return bouton(); ouverte = true; let bons = 0, finir = null; J.voix(null); $('#bulle').classList.remove('la'); $('#reponses').replaceChildren();
  const corps = el('div', { className: 'corps' }), croix = el('button', { type: 'button', className: 'croix', title: t().plus_tard, innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', onclick: () => finir?.(QUITTER) }), f = el('div', { className: 'fenetre', innerHTML: FENETRE() }), d = el('section', { id: 'bougies', lang: J.E.aide }, el('div', {}, croix, f, corps)); croix.setAttribute('aria-label', t().plus_tard); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', t().bougies); document.body.append(d);
  /* Échap ferme les bougies, pas la conversation ; 1, 2, 3 choisissent */
  const touche = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); finir?.(QUITTER); } else if (/^[1-3]$/.test(e.key)) corps.querySelectorAll('.sens button,.phrases button')[e.key - 1]?.click(); }; addEventListener('keydown', touche, true);
  const attendre = async g => { const v = await O.attendre(ok => { finir = ok; g(ok); }); if (v === QUITTER) throw QUITTER; return v; }, bougies = f.querySelectorAll('.bougie'), suite = (texte, ...contenu) => attendre(ok => { const b = el('button', { type: 'button', className: 'suite', textContent: texte, onclick: () => ok() }); corps.replaceChildren(...contenu, b); b.focus({ preventScroll: true }); bonne = () => b; });
  try {
    await suite(t().allumer, el('h2', { textContent: t().bougies }), el('p', { textContent: t().but }));
    for (const [i, x] of l.entries()) {
      const [k, c] = carte(x), { qui, textes } = O.replique(k, true, c); let r = await attendre(ok => corps.replaceChildren(qui === 'joueur' ? panneau(k, textes, ok, c) : ecouter(k, textes, ok, c))); if (r === 'voir') r = 'faute'; J.taire(); noter(x, r === 'juste'); if (r === 'juste') bons++; bougies[i].classList.add('allumee'); sons.flamme(i);
      await suite(t().suite, el('p', { className: 'trouvee', lang: C.t.langue }, ...habille(textes[0], true)), ...(textes[2] ? [el('em', { textContent: textes[2] })] : []), el('p', { textContent: textes[1] }), ...(textes[3] ? [oreille(textes[3])] : [])); cacher();
    }
    A.jour = jour(); sauver(); f.classList.add('pleine'); sons.bravo(); await suite(t().fermer, el('h2', { textContent: t().allumee }), el('p', { textContent: t().resultat.replace('{b}', bons).replace('{n}', l.length) }), el('p', { textContent: t().demain }));
  } catch (e) { if (e !== QUITTER) throw e; } finally { removeEventListener('keydown', touche, true); fermer(); J.voix(null); bouton(); }
}
const oreille = (f, grande) => J.oreille(el('button', { type: 'button', className: grande ? 'oreille grande' : 'oreille' }), f, false);
/* entendre un habitant, choisir ce qu'il a dit ; sans le son, la phrase est écrite */
function ecouter(k, textes, fini, c) {
  const son = textes[3] && !silence(), autres = melange(c.h.cartes.filter(x => x !== k && c.t.repliques[x].qui !== 'joueur').map(x => O.replique(x, true, c).textes[1]).filter(x => x !== textes[1])).slice(0, 2), ecrit = el('p', { className: 'trouvee', lang: C.t.langue }); let fautes = 0; const reveler = () => { ecrit.replaceChildren(...habille(textes[0], true)); };
  const choix = el('div', { className: 'sens' }, ...melange([textes[1], ...autres]).map(x => { const b = el('button', { type: 'button', textContent: x }); b.onclick = () => { if (x === textes[1]) { bonne = null; return fini(fautes ? 'faute' : 'juste'); } fautes++; b.disabled = true; secouer(b); sons.rate(); reveler(); if (son) J.voix(textes[3], true); }; return b; }));
  bonne = () => [...choix.children].find(b => b.textContent === textes[1]); if (son) J.voix(textes[3]); else reveler(); return el('div', { className: 'ecouter' }, el('p', { className: 'consigne' }, el('small', { textContent: son ? t().entends : t().sens })), ...(son ? [oreille(textes[3], true)] : []), ecrit, choix);
}
export function fermer() { bonne = null; ouverte = false; cacher(); $('#bougies')?.remove(); $('#astuce')?.remove(); }

/* ---------- le réglage et le bilan ---------- */
function reglage() {
  $('#exercices')?.remove(); if (!A) return; const b = el('button', { type: 'button' }), s = el('span'), dire = () => { s.textContent = t().exercices; b.textContent = A.oui ? t().oui : t().non; b.setAttribute('aria-pressed', !!A.oui); }; b.onclick = () => { A.oui = !A.oui; sauver(); dire(); }; dire(); const d = el('div', { id: 'exercices', className: 'choix' }, s, b); d.setAttribute('role', 'group'); $('#demain').before(d);
}
/* la langue d'aide a changé */
export function traduire() { if (!A) return; $('#bougies .croix')?.click(); reglage(); bouton(); }
/* sur la carte de fin : ce que le joueur sait faire maintenant (« sais » dans l'histoire), au-dessus de ses mots, et ce qu'il a vraiment appris */
export async function bilan(c, aide) {
  $('#bilan')?.remove(); $('#mots .sais')?.remove(); await preparer(); const u = T[aide] || T.en, l = c.h.sais?.[aide];
  if (l) $('#mots').prepend(el('div', { className: 'sais' }, el('dt', { textContent: u.sais }), ...l.map(x => el('dd', { textContent: x }))));
  if (!A) return; const n = Object.values(A.mots).length; $('#mots').after(el('p', { id: 'bilan', textContent: u.bilan.replace('{m}', n) + (A.essais ? ' ' + u.justes.replace('{b}', A.justes).replace('{n}', A.essais) : '') }));
}
