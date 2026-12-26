/* L'air de la ville : la musique de l'utilisateur, les bruits de la place et quelques bruitages (chat, clochette, caisse, cadeau).
   Les fichiers et leurs volumes sont ceux du jeu d'origine (../assets) : rien de neuf, rien à payer. Tout se charge au premier toucher, une fois la ville affichée.
   Tout se tait pendant que le micro écoute ou quand la page est cachée, et baisse sous la voix d'un habitant. */
import { contexte, silence, traduire } from './interface.js';
const $ = s => document.querySelector(s), lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* navigation privée */ } };
/* une musique dehors et à la maison, une autre pendant les discussions */
const MUSIQUE = { ville: { f: 'village', v: .16 }, parle: { f: 'dialogue', v: .12 } }, VIDE = '../assets/musique/silence.mp3', fichier = f => `../assets/musique/${f}.mp3`;
/* ces fichiers sont très doux : à ces volumes, ils restent environ 10 dB sous la musique */
const COUCHES = { ambiance: { v: .9 }, marche: { v: .35 }, fontaine: { v: 1.6 } }, BRUITS = { miaou: 1, ronron: 2, clochette: .15, caisse: 1.3, cadeau: 1.6 };
/* où coule l'eau, et avec quelle force */
export const FONTAINES = { edimbourg: [.2, .8, 1], paris: [-3.2, .6, .45], istanbul: [5, 2.6, .6], perouse: [.3, 2.3, 1], suzhou: [0, 7.6, .5], riviere: [0, 6, 1] };
let etat = null, sansMusique = (lire('chatter_musique') ?? (silence() ? '0' : '1')) === '0', pret = false; const tampons = {};
const tampon = nom => tampons[nom] = tampons[nom] || fetch(`../assets/sons/${nom}.mp3`).then(r => r.arrayBuffer()).then(a => new Promise((ok, non) => contexte().decodeAudioData(a, ok, non))).catch(() => null);
const vers = (g, v) => { const t = contexte().currentTime; g.gain.setTargetAtTime(v, t, v ? .6 : .3); };

/* un <audio> par musique, branché sur le contexte : sur iPhone, le volume d'un <audio> seul ne se règle pas. Il faut qu'il ait joué une fois pendant un toucher : la musique des discussions joue d'abord un silence, et son vrai fichier ne se charge qu'à la première discussion */
function lecteur(m, tout) { const c = contexte(); m.a = new Audio(tout ? fichier(m.f) : VIDE); m.vrai = tout; m.a.loop = true; m.g = c.createGain(); m.g.gain.value = 0; c.createMediaElementSource(m.a).connect(m.g).connect(c.destination); m.a.play().catch(() => {}); }
function jouer(m, v) {
  if (v && !m.vrai) { m.vrai = true; m.a.src = fichier(m.f); } if (v && m.a.paused) m.a.play().catch(() => {});
  if (m.voulu === v) return; m.voulu = v; vers(m.g, v); clearTimeout(m.h); if (!v) m.h = setTimeout(() => m.a.pause(), 1600);
}
/* une boucle sans trou : on saute le silence que le mp3 ajoute au début et à la fin */
async function couche(nom, q) { q.charge = true; const b = await tampon(nom); if (!b) return; const d = b.getChannelData(0), n = d.length; let i = 0, j = n - 1; while (i < n / 4 && Math.abs(d[i]) < 2e-4) i++; while (j > n * .75 && Math.abs(d[j]) < 2e-4) j--; const c = contexte(), s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = i / b.sampleRate; s.loopEnd = (j + 1) / b.sampleRate; q.g = c.createGain(); q.g.gain.value = 0; s.connect(q.g).connect(c.destination); s.start(0, s.loopStart); }
function regler() {
  const c = contexte(); if (!pret || !etat || c?.state !== 'running') return; const e = etat(), la = !document.hidden && !e.ecoute, m = la && !sansMusique && (e.parle ? 'parle' : 'ville');
  for (const k in MUSIQUE) jouer(MUSIQUE[k], k === m ? MUSIQUE[k].v * (e.voix ? .4 : 1) : 0);
  const f = FONTAINES[e.ville], pres = f ? f[2] * Math.max(.12, Math.min(1, 1 - (Math.hypot(e.x - f[0], e.y - f[1]) - 2.5) / 9)) : 0;
  for (const [k, q] of Object.entries(COUCHES)) { const v = la && !silence() && !e.dedans ? q.v * (k === 'fontaine' ? pres : e.soir ? .45 : 1) * (e.parle ? .45 : 1) : 0; if (!q.g) { if (v && !q.charge) couche(k, q); continue; } if (Math.abs((q.voulu ?? 0) - v) > .01 || !v && q.voulu) { q.voulu = v; vers(q.g, v); } }
}
export function suivre(f) { etat = f; setInterval(regler, 400); document.addEventListener('visibilitychange', regler); }
/* au premier toucher : les navigateurs, l'iPhone surtout, n'acceptent le son qu'à ce moment-là */
function debloquer() { if (pret || !contexte()) return; pret = true; lecteur(MUSIQUE.ville, !sansMusique); lecteur(MUSIQUE.parle, false); }
for (const g of ['pointerdown', 'pointerup', 'keydown']) addEventListener(g, debloquer);
/* un bruitage du jeu d'origine : le chat, la clochette d'un magasin, la caisse, un cadeau */
export async function bruit(nom) { const c = contexte(); if (silence() || c?.state !== 'running') return; const b = await tampon(nom); if (!b) return; const s = c.createBufferSource(), g = c.createGain(); g.gain.value = BRUITS[nom] || 1; s.buffer = b; s.connect(g).connect(c.destination); s.start(); }

/* le réglage « Musique » */
const bouton = $('#musique'), dire = () => { bouton.dataset.t = sansMusique ? 'musique_non' : 'musique_oui'; bouton.setAttribute('aria-pressed', !sansMusique); traduire(); }; dire();
bouton.onclick = () => { sansMusique = !sansMusique; ecrire('chatter_musique', sansMusique ? '0' : '1'); dire(); regler(); };
