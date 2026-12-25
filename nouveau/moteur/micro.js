/* Le micro du jeu d'origine (app.js), rangé dans un module : la page enregistre la phrase, coupe au silence, puis l'envoie à la
   fonction Supabase « ecoute », qui garde les clés (Cloudflare, ElevenLabs) et renvoie le texte. Aucune clé secrète ici : seule la clé publique de ../config.js sert.
   Quand ce service refuse, la reconnaissance du navigateur prend la suite (navigateur.js) ; s'il n'en a pas, le bouton du micro disparaît le temps de la panne. */
import * as NAV from './navigateur.js';
const CFG = window.PV_CONFIG || {}, SILENCE = 1100; /* ms de silence qui terminent la phrase : un débutant hésite, on ne coupe pas trop tôt */
/* une panne se retient le temps de l'onglet, une heure au plus : rouvrir le jeu suffit pour réessayer le service */
const HEURE = 3600e3, jusque = k => { try { return +sessionStorage.getItem(k) || 0; } catch (e) { return 0; } }, noter = (k, ms) => { try { sessionStorage.setItem(k, Date.now() + ms); } catch (e) { /* */ } };
const PANNE = 'chatter_ecoute_panne', SOURD = 'chatter_ecoute_sourd', enCours = k => jusque(k) > Date.now(); let rates = 0; /* envois ratés de suite */
const reserve = () => NAV.possible() && !enCours(SOURD);
/* vrai quand c'est le navigateur qui écoute : le joueur doit le savoir, sa phrase ne va plus au même endroit */
export const parNavigateur = () => enCours(PANNE) && reserve();
export const disponible = () => !!(CFG.url && window.MediaRecorder && window.isSecureContext && navigator.mediaDevices?.getUserMedia) && (!enCours(PANNE) || reserve());
/* le service ne répond plus : on passe à la réserve pour `ms`, puis on lui redonne sa chance */
const relayer = (ms, sinon) => { noter(PANNE, ms); return { erreur: reserve() ? 'relais' : sinon }; };

/* ---------- la session : le compte du joueur s'il est connecté, sinon un invité anonyme (le même que dans le jeu actuel) ---------- */
const INVITE = 'pv-mic-auth', lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, valide = s => s && s.access_token && s.expires_at * 1000 > Date.now() + 60000;
let invite = null;
async function auth(chemin, corps) {
  const r = await fetch(CFG.url + '/auth/v1/' + chemin, { method: 'POST', headers: { apikey: CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(corps), signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('session ' + r.status);
  const s = await r.json(); s.expires_at = s.expires_at || Math.floor(Date.now() / 1000) + s.expires_in; invite = s; try { localStorage.setItem(INVITE, JSON.stringify(s)); } catch (e) { /* */ } return s;
}
async function jeton() {
  const compte = lire('sb-' + new URL(CFG.url).hostname.split('.')[0] + '-auth-token'); if (valide(compte) && !compte.user?.is_anonymous) return compte.access_token;
  invite = invite || lire(INVITE); if (valide(invite)) return invite.access_token;
  if (invite?.refresh_token) try { return (await auth('token?grant_type=refresh_token', { refresh_token: invite.refresh_token })).access_token; } catch (e) { /* session expirée : nouvel invité */ }
  return (await auth('signup', { data: {} })).access_token;
}
function oublier() { invite = null; try { localStorage.removeItem(INVITE); } catch (e) { /* */ } }

/* ---------- le micro reste ouvert pendant un dialogue, et se ferme à la fin ---------- */
let flux = null, actx = null, fil = null;
export function rendre() { flux?.getTracks().forEach(t => t.stop()); flux = null; }
document.addEventListener('visibilitychange', () => { if (document.hidden) rendre(); });
/* le niveau se mesure sur le fil audio (20 ms par mesure) : une page chargée ne fait rien manquer */
const NIVEAU = "registerProcessor('niveau',class extends AudioWorkletProcessor{constructor(){super();this.s=0;this.n=0}process(i){const c=i[0]&&i[0][0];if(c){for(let k=0;k<c.length;k++)this.s+=c[k]*c[k];this.n+=c.length;if(this.n>=sampleRate/50){this.port.postMessage([currentTime,Math.sqrt(this.s/this.n)]);this.s=0;this.n=0}}return true}})";
function preparer() { /* à appeler pendant l'appui, sinon l'iPhone laisse le son en pause */
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') actx.resume(); fil = fil || (actx.audioWorklet ? actx.audioWorklet.addModule(URL.createObjectURL(new Blob([NIVEAU], { type: 'application/javascript' }))).then(() => true, () => false) : Promise.resolve(false)); } catch (e) { actx = null; fil = Promise.resolve(false); }
}
const format = () => ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'].find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } }) || '';
/* les réponses attendues aident la reconnaissance : morceaux de 5 mots et 50 caractères au plus */
function indices(phrases) { const l = new Set(); for (const p of phrases) { const m = p.replace(/[^\p{L}\p{N}'’ -]/gu, ' ').split(/\s+/).filter(Boolean); for (let i = 0; i < m.length; i += 4) { const c = m.slice(i, i + 5).join(' '); if (c.length <= 50) l.add(c); if (i + 5 >= m.length) break; } } return [...l].slice(0, 80); }

/* une écoute : ecouter({ langue, phrases, etat }) → { fini, stop, annuler }.
   `etat(nom, niveau)` suit l'affichage (« ouvre », « ecoute », « envoie »). `fini` donne { texte, autres } ou { erreur : refus, micro, rien, quota, reseau, relais, pause, annule } ;
   « relais » = redis ta phrase, le navigateur écoute maintenant ; « pause » = plus personne n'écoute pour l'instant. */
export function ecouter({ langue, phrases, etat }) {
  if (parNavigateur()) { rendre(); const n = NAV.ecouter({ langue, etat }); return { ...n, fini: n.fini.then(r => { if (r.erreur !== 'sourd') return r; noter(SOURD, HEURE); return { erreur: 'pause' }; }) }; } /* le micro ouvert par la page rend sourde la reconnaissance de Safari : on le ferme d'abord */
  let rec = null, mort = false, rompre = null; const abandon = new AbortController(); preparer(); const cle = jeton(); cle.catch(() => 0); /* préparée d'avance : le premier envoi va plus vite */
  const annule = new Promise(r => { rompre = () => { mort = true; abandon.abort(); if (rec && rec.state !== 'inactive') rec.stop(); r({ erreur: 'annule' }); }; });
  const suite = (async () => {
    etat('ouvre', 0);
    if (!flux || flux.getAudioTracks()[0]?.readyState !== 'live') try { const f = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); flux = f; } catch (e) { return { erreur: /NotAllowed|Security/.test(e.name) ? 'refus' : 'micro' }; }
    if (mort) { rendre(); return { erreur: 'annule' }; }
    const son = await enregistrer(); if (mort) return { erreur: 'annule' }; if (son.erreur) return son; etat('envoie', 0);
    const f = new FormData(); f.append('file', son, 'voix.' + (/mp4|aac|m4a/.test(son.type) ? 'mp4' : /ogg/.test(son.type) ? 'ogg' : 'webm')); f.append('lang', langue); f.append('terms', JSON.stringify(indices(phrases)));
    try {
      const t = setTimeout(() => abandon.abort(), 15000), r = await fetch(CFG.url + '/functions/v1/ecoute', { method: 'POST', headers: { Authorization: 'Bearer ' + await cle, apikey: CFG.key }, body: f, signal: abandon.signal }); const d = await r.json().catch(() => ({})); clearTimeout(t);
      if (r.status === 401) { oublier(); return { erreur: 'reseau' }; }
      /* 401 ou 402 du service = plus de crédits ou clé refusée : cela dure ; le reste passe souvent tout seul */
      if (!r.ok) { console.warn('écoute', r.status, d.error, d.status || ''); return r.status === 429 ? relayer(HEURE, 'quota') : relayer(/^40[123]$/.test(d.status) ? HEURE : HEURE / 6, 'pause'); }
      rates = 0; const texte = String(d.text || '').trim(); return texte ? { texte } : { erreur: 'rien' };
    } catch (e) { if (mort) return { erreur: 'annule' }; console.warn('écoute', e.message); return ++rates < 2 ? { erreur: 'reseau' } : (rates = 0, relayer(HEURE / 6, 'pause')); }
  })();
  async function enregistrer() {
    const parFil = actx ? await Promise.race([fil, new Promise(r => setTimeout(r, 600, false))]) : false; if (mort) return { erreur: 'annule' };
    const bouts = [], mime = format(); try { rec = new MediaRecorder(flux, mime ? { mimeType: mime } : {}); } catch (e) { return { erreur: 'micro' }; }
    const mesures = []; let debut = 0, crete = 0, fond = Infinity, voix = false, source = null, sonde = null, t0 = -1, heure = 0;
    const arret = () => { if (rec.state !== 'inactive') rec.stop(); };
    /* bruit de fond = les 10 % de moments les plus calmes ; voix = 3 fois plus fort pendant 150 ms ; fin = SILENCE ms sans rien de fort */
    const mesurer = (t, n) => {
      mesures.push([t, n]); crete = Math.max(crete, n); if (mesures.length % 5 === 1) { const q = mesures.map(m => m[1]).filter(v => v > 1e-5).sort((a, b) => a - b); fond = q.length ? q[Math.floor(q.length * .1)] : Infinity; }
      const seuil = Math.max(.006, (fond === Infinity ? .002 : fond) * 3); etat('ecoute', Math.min(1, n / (seuil * 4))); if (t < 400) return;
      let duree = 0, fort = -1e9; for (let k = 1; k < mesures.length; k++) if (mesures[k][1] > seuil) { duree += Math.min(120, mesures[k][0] - mesures[k - 1][0]); fort = mesures[k][0]; }
      if (duree >= 150) voix = true; if (voix ? t - fort > SILENCE : t > 6000) arret();
    };
    if (actx?.state === 'running') try {
      source = actx.createMediaStreamSource(flux);
      if (parFil) { sonde = new AudioWorkletNode(actx, 'niveau'); const muet = actx.createGain(); muet.gain.value = 0; source.connect(sonde).connect(muet).connect(actx.destination); sonde.port.onmessage = e => { if (!debut || rec.state !== 'recording') return; if (t0 < 0) t0 = e.data[0] - (Date.now() - debut) / 1000; mesurer((e.data[0] - t0) * 1000, e.data[1]); }; }
      else { sonde = actx.createAnalyser(); sonde.fftSize = 1024; source.connect(sonde); }
    } catch (e) { sonde = null; }
    const tampon = sonde && !parFil ? new Float32Array(sonde.fftSize) : null;
    const fin = new Promise(r => { rec.onstop = r; rec.onerror = r; }); rec.ondataavailable = e => { if (e.data?.size) bouts.push(e.data); }; rec.onstart = () => { debut = Date.now(); etat('ecoute', 0); };
    try { rec.start(); } catch (e) { return { erreur: 'micro' }; }
    heure = setInterval(() => { if (!debut) return; const t = Date.now() - debut; if (t > 12000 || (!sonde && t > 7000) || (parFil && !voix && t > 6500)) return arret(); if (tampon) { sonde.getFloatTimeDomainData(tampon); mesurer(t, Math.sqrt(tampon.reduce((s, v) => s + v * v, 0) / tampon.length)); } }, 50);
    await fin; clearInterval(heure); if (sonde?.port) sonde.port.onmessage = null; source?.disconnect(); sonde?.disconnect();
    const entendu = sonde ? voix || crete > Math.max(.008, (fond === Infinity ? .002 : fond) * 2.5) : Date.now() - debut > 600, son = new Blob(bouts, { type: rec.mimeType || mime || 'audio/webm' });
    return entendu && son.size >= 800 ? son : { erreur: 'rien' };
  }
  return { fini: Promise.race([suite, annule]), annuler: rompre, stop: () => { if (rec?.state === 'recording') rec.stop(); else rompre(); } };
}
