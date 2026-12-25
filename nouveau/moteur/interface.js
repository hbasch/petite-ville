/* L'interface : ce qui s'écrit, sonne et s'affiche par-dessus la ville.
   Le jeu garde bulle(), reponses(), objectif() ; ce module s'occupe du rendu : lettres qui s'écrivent, petits sons, réglages, invitation à parler.
   Il suit le jeu en regardant la page (langue de #mission, texte de #objectif…), pour que la logique de l'histoire n'ait pas à le connaître. */
import { json } from './reseau.js';
const $ = s => document.querySelector(s), tous = s => document.querySelectorAll(s);
const garde = { lire: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* */ } } };

/* ---------- les sons : quelques notes douces, fabriquées sur place (aucun fichier) ---------- */
let ctx = null, muet = garde.lire('chatter_son') === '0', voixEnCours = null;
/* un seul contexte audio pour toute la page ; ambiance.js s'en sert aussi */
export const contexte = () => ctx;
const reveil = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch (e) { ctx = null; } };
addEventListener('pointerdown', reveil, true); addEventListener('keydown', reveil, true);
function note(f, { d = .09, v = .05, quand = 0, forme = 'sine', glisse = 1 } = {}) {
  if (muet || !ctx || ctx.state !== 'running') return; const t = ctx.currentTime + quand, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = forme; o.frequency.setValueAtTime(f, t); if (glisse !== 1) o.frequency.exponentialRampToValueAtTime(f * glisse, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d + .02);
}
const accord = (l, o) => l.forEach((f, i) => note(f, { quand: i * .085, d: .22, ...o }));
export const sons = {
  lettre: ton => note(ton * (.94 + Math.random() * .12), { d: .05, v: .035, forme: 'triangle' }),
  survol: () => note(620, { d: .03, v: .012 }),
  choix: () => { note(587, { d: .07, v: .05 }); note(880, { d: .11, v: .05, quand: .06 }); },
  ouvre: () => note(420, { d: .09, v: .045, glisse: 1.5 }),
  objectif: () => accord([523, 659, 784], { v: .045 }),
  /* retrouver une phrase : chaque mot posé monte d'une note ; une erreur descend ; une bougie s'allume */
  pose: n => note([523, 587, 659, 698, 784, 880, 988, 1047][Math.min(n, 8) - 1], { d: .16, v: .05 }),
  rate: () => note(233, { d: .2, v: .05, glisse: .75 }),
  trouve: () => accord([659, 784, 1047], { v: .045 }),
  flamme: n => accord([523, 587, 659, 784, 880, 1047, 1175].slice(n, n + 1).flatMap(f => [f, f * 1.5]), { v: .04, d: .4 }),
  bravo: () => accord([523, 659, 784, 1047, 1319], { v: .05 })
};
/* la réplique enregistrée qui joue : pendant qu'on l'entend, les lettres s'écrivent sans bruit */
export const silence = () => muet;
export const voix = a => { voixEnCours = a; };

/* ---------- la bulle : le texte s'écrit lettre à lettre ; un clic, Espace ou Entrée l'affiche d'un coup ---------- */
const VITESSE = 42, COULEURS = ['#e2553f', '#2f9c95', '#d9822b', '#7a63c7', '#3b82c4', '#c44d8a', '#5d9b3a'], code = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
let ecrit = null;
export function ecrire(el, qui) {
  if (ecrit) ecrit.fin(); const P = $('#parole'), texte = el.textContent, a = document.createElement('span'), b = document.createElement('span'); b.className = 'reste'; el.replaceChildren(a, b);
  $('#bulle').style.setProperty('--perso', COULEURS[code(qui) % COULEURS.length]); const ton = 340 + (code(qui) % 7) * 55, t0 = performance.now(); let n = 0;
  const e = ecrit = { fin() { clearInterval(e.h); if (ecrit === e) ecrit = null; a.textContent = texte; b.textContent = ''; P.classList.remove('ecrit'); el.dispatchEvent(new CustomEvent('ecrit', { bubbles: true })); tous('#reponses button').forEach(x => { x.disabled = x.classList.contains('place'); }); } };
  if (!texte || matchMedia('(prefers-reduced-motion:reduce)').matches) return e.fin();
  P.classList.add('ecrit'); b.textContent = texte; sons.ouvre();
  e.h = setInterval(() => { const m = Math.min(texte.length, Math.floor((performance.now() - t0) / 1000 * VITESSE)); if (m > n) { const parle = voixEnCours && !voixEnCours.paused && !voixEnCours.ended; for (let k = n; k < m; k++) if (k % 3 === 0 && /\p{L}/u.test(texte[k]) && !parle) { sons.lettre(ton); break; } n = m; a.textContent = texte.slice(0, n); b.textContent = texte.slice(n); } if (n >= texte.length) e.fin(); }, 30);
}
/* les réponses attendent la fin de la phrase : on lit d'abord, on répond ensuite */
export const attendre = () => { if (ecrit) tous('#reponses button').forEach(x => { x.disabled = true; }); };
export const passer = () => { if (!ecrit) return false; ecrit.fin(); return true; };
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && passer()) e.preventDefault(); }, true);
/* quand il n'y a qu'à lire, toucher la bulle (ou Espace, Entrée) fait la suite ; pas le même geste que celui qui finit la phrase */
let finie = false; $('#parole').addEventListener('pointerdown', () => { finie = passer(); });
const enchainer = () => { const l = tous('#reponses .rep'), b = l.length === 1 && l[0]; if (!b || b.dataset.suite !== '1' || b.disabled) return false; b.click(); return true; };
$('#bulle').addEventListener('click', e => { if (!finie && !e.target.closest('.mot,button,.voile')) enchainer(); });
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.defaultPrevented && document.activeElement === document.body && enchainer()) e.preventDefault(); });
/* les premiers pas : au téléphone, une phrase dit comment marcher et parler, jusqu'à la première conversation */
document.body.classList.toggle('premierspas', !garde.lire('chatter_sait')); export const sait = () => { if (document.body.classList.contains('premierspas')) { document.body.classList.remove('premierspas'); garde.ecrire('chatter_sait', 1); } };

/* ---------- l'invitation à parler, au-dessus de l'habitant le plus proche ---------- */
let agir = null; const inv = $('#invite');
export function invite(pos, nom, action, texte) {
  agir = pos ? action : null; inv.classList.toggle('la', !!pos); if (!pos) return;
  inv.style.transform = `translate(${pos[0]}px,${pos[1]}px) translate(-50%,-100%)`; const s = inv.lastElementChild, t = texte || (textes().parler_a || '').replace('{x}', nom); if (s.textContent !== t) s.textContent = t;
}
inv.onclick = () => agir && agir();

/* ---------- les textes de l'interface, dans la langue du joueur ---------- */
let T = null; const textes = () => (T && T[$('#mission').lang] || {}).iu || {};
export function traduire() { const u = textes(); tous('[data-t]').forEach(e => { let v = u[e.dataset.t]; if (v == null) return; e.lang = $('#mission').lang; if (e.id === 'son') v = muet ? u.son_non : u.son_oui; if (e.dataset.ta) { e.setAttribute('aria-label', v); e.title = v; } else e.textContent = v; }); $('#accueil').dataset.pret = 1; }
json('langues/interface.json').then(j => { T = j; traduire(); });
const suivre = (el, f, o) => new MutationObserver(f).observe(el, o);
suivre($('#mission'), traduire, { attributes: true, attributeFilter: ['lang'] });
/* un nouvel objectif se fait remarquer */
let premier = true; suivre($('#objectif'), () => { const m = $('#mission'); m.classList.remove('neuf'); void m.offsetWidth; m.classList.add('neuf'); if (!premier && !document.body.classList.contains('debut')) sons.objectif(); premier = false; }, { childList: true, characterData: true, subtree: true });
/* la plaque en haut à droite reprend le nom du lieu et de la langue */
const plaque = () => { $('#plieu').textContent = $('#lieu').textContent; $('#plangue').textContent = $('#langue').textContent; }; for (const q of ['#lieu', '#langue']) suivre($(q), plaque, { childList: true, characterData: true, subtree: true });
/* la fin : les mots arrivent un par un */
suivre($('#mots'), () => [...$('#mots').children].forEach((d, i) => d.style.setProperty('--i', i)), { childList: true });
suivre($('#fin'), () => { if ($('#fin').classList.contains('la')) sons.bravo(); }, { attributes: true, attributeFilter: ['class'] });

/* ---------- les réglages ---------- */
export const menu = o => { document.body.classList.toggle('menu', o); $('#reglage').setAttribute('aria-expanded', o); };
$('#reglage').onclick = () => menu(!document.body.classList.contains('menu'));
addEventListener('pointerdown', e => { if (document.body.classList.contains('menu') && !e.target.closest('#barre,#reglage')) menu(false); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
$('#son').onclick = () => { muet = !muet; garde.ecrire('chatter_son', muet ? '0' : '1'); $('#son').setAttribute('aria-pressed', !muet); traduire(); reveil(); sons.choix(); }; $('#son').setAttribute('aria-pressed', !muet);
/* tous les boutons répondent : un souffle au survol, deux notes au choix */
addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.target.closest?.('button:not(:disabled)') && !e.relatedTarget?.closest?.('button')) sons.survol(); });
addEventListener('click', e => { if (e.target.closest?.('button') && e.target.id !== 'son') sons.choix(); });
