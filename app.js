{
const $ = id => document.getElementById(id);
const CFG = window.PV_CONFIG || {};
const SB = (CFG.url && CFG.key && window.supabase) ? window.supabase.createClient(CFG.url, CFG.key) : null;
const ONLINE = /[?&]enligne\b/.test(location.search); /* (30/11) place en ligne (essai) : sans histoire, rien n'est enregistré */
const W = PV.WORDS, IDS = Object.keys(W), GOAL = 12;
const ymd = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const today = () => ymd(new Date());
const dayNum = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
const monthKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
/* (30/11) ligue de la semaine, comme Duolingo : semaine ISO (lundi → dimanche), rangée à part dans la table scores (month = « W2026-48 ») */
const weekKey = () => { const d = new Date(), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7); return 'W' + y + '-' + String(w).padStart(2, '0'); };
const weekDaysLeft = () => { const d = new Date().getDay(); return d === 0 ? 1 : 8 - d; };
let weekBroken = false, myRank = null;
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }, del(k) { try { localStorage.removeItem(k); } catch (e) { /* */ } } };
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] ?? m));
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const icon = (id) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); const u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#i-' + id); s.appendChild(u); return s; };

document.body.classList.add('tab-town');
/* (29/11) langue de l'interface : celle du navigateur si on la propose (français, espagnol, portugais, italien, allemand, polonais), sinon le français */
const NAV_UI = (navigator.language || '').toLowerCase().slice(0, 2);
/* (04/12) l'anglais reste au choix dans la liste, mais n'est plus pris tout seul : on apprend l'anglais, et l'histoire n'existe
   qu'en français (et polonais) ; un navigateur anglais tombait sur la « pratique libre » qui commence par Rosa */
const UI_AUTO = l => l !== 'en' && (PV.UI_LANGS || ['fr', 'pl']).includes(l);
const UI_PICKED = !!store.get('pv_ui_pick');
/* (11/12) décision de l'utilisateur : « globalement l'appli est en anglais, le français est en option » : un nouveau visiteur arrive en anglais,
   quelle que soit la langue de son navigateur ; un choix déjà enregistré (ou fait dans la liste de l'accueil) est gardé */
let ui = store.get('pv_ui') || 'en';
if (!PV.UI[ui]) ui = 'en';
let T = 'en', U = PV.UI[ui], S, D, user = null, P = null, L = null, started = false, tab = 'town', place = 'town', town = null, bakeryBuilt = false;
const TOWN = new Set(PV.TOWN_IDS || []);
const tasks = { talk: false, order: false, pay: false };
let mistakes = 0, spokenSession = 0, xpSession = 0;

/* ---------- textes ---------- */
function applyUI() {
  U = PV.UI[ui] || PV.UI.fr; document.documentElement.lang = ui;
  document.querySelectorAll('[data-i]').forEach(e => { const v = U[e.dataset.i]; if (typeof v === 'string') e.textContent = v; });
  /* (03/12) les aria-label écrits en français dans index.html suivent la langue choisie (l'original est gardé dans data-ia) */
  const ARIA = { 'Fermer': 'close', 'Photo': 'photo', 'Écouter': 'listen', 'Heure': 'hourLbl', 'Mes affaires': 'bagTitle', 'Langue': 'langTitle', 'Commandes': 'helpTitle' };
  document.querySelectorAll('[aria-label]').forEach(e => { const o = e.dataset.ia || e.getAttribute('aria-label'); const k = ARIA[o]; if (!k) return; e.dataset.ia = o; const v = U[k]; if (typeof v === 'string') e.setAttribute('aria-label', v); });
  if ($('uiSel')) $('uiSel').value = ui;
  storyLang();
}
/* (03/12) histoire dans la langue choisie : le français est l'original ; le polonais vient de i18n/story-pl.js (déjà chargé, ou chargé ici à la demande) */
function storyLang() {
  if (!PV.applyStoryLang) return;
  if (PV.hasStoryLang(ui)) { PV.applyStoryLang(ui); return; }
  if (ui === 'pl' && !storyLang.busy) {
    storyLang.busy = true; const s = document.createElement('script'); s.src = 'i18n/story-pl.js?v=2';
    s.onload = () => { storyLang.busy = false; if (ui === 'pl') PV.applyStoryLang('pl'); }; s.onerror = () => { storyLang.busy = false; };
    document.head.appendChild(s);
  } else if (ui !== 'pl') PV.applyStoryLang('fr');
}
function toast(msg) { const t = $('toast'); const m = /^« ([\s\S]+) » — ([\s\S]+)$/.exec(msg || ''); if (m) { t.textContent = ''; t.appendChild(document.createTextNode('« ' + m[1] + ' »')); t.appendChild(el('small', null, m[2])); } else t.textContent = msg; t.classList.remove('hidden'); t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.add('hidden'), Math.min(5200, 2200 + String(msg || '').length * 30)); }

/* ---------- voix ---------- */
let voice = null, lastAct = Date.now();
function pickVoice() { try { const v = speechSynthesis.getVoices(), lang = S ? S.voice : 'en-GB'; voice = v.find(x => x.lang === lang && x.localService) || v.find(x => x.lang === lang) || v.find(x => x.lang.slice(0, 2) === lang.slice(0, 2)) || null; } catch (e) { /* none */ } }
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = pickVoice;
/* voix enregistrées (ElevenLabs) : audio/<langue>/index.json = { "qui|réplique": "fichier.mp3" }.
   Une réplique sans fichier passe par la voix du navigateur, comme avant. File d'attente commune aux deux. */
let VOX = {}, voxLang = null, voxQ = [], voxBusy = false, voxGen = 0;
const vox = new Audio(); vox.preload = 'auto';
/* (06/12) « la voix joue-t-elle ? » d'après les événements du lecteur : l'état paused/ended pouvait rester « en cours » sur un fichier
   qui ne démarrait pas (ou le son muet de déblocage), et la bulle de fin de dialogue restait alors 12 s à l'écran */
let voxOn = false;
vox.addEventListener('playing', () => { voxOn = !String(vox.src).startsWith('data:'); });
['pause', 'ended', 'error', 'emptied', 'abort'].forEach(e => vox.addEventListener(e, () => { voxOn = false; }));
const SILENT = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAABAAAAlgAenp6enp6enp6enp6enp6enp6enp6enp6pqampqampqampqampqampqampqampqamptPT09PT09PT09PT09PT09PT09PT09PT09P/////////////////////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQCcQAAAAAAAAJY+/rsqgAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
function loadVox() { if (voxLang === T) return; const l = voxLang = T; VOX = {}; fetch('audio/' + (PV.VOX_DIR || l) + '/index.json?v=7').then(r => r.ok ? r.json() : {}).then(j => { if (voxLang === l) VOX = j || {}; }).catch(() => { /* pas de voix enregistrées */ }); }
/* iPhone : un lecteur audio « débloqué » par un premier toucher peut ensuite parler tout seul (habitants qui viennent te voir) */
document.addEventListener('pointerdown', () => { try { vox.src = SILENT; const p = vox.play(); if (p) p.catch(() => { /* none */ }); } catch (e) { /* none */ } }, { once: true, capture: true });
function tts(t, o, after) {
  const end = () => { if (o.onend) o.onend(); if (after) after(); };
  try {
    const u = new SpeechSynthesisUtterance(t); u.lang = S.voice; if (voice) u.voice = voice; u.rate = o.rate || .9; u.pitch = o.pitch || 1;
    if (o.onboundary) u.onboundary = o.onboundary;
    u.onend = end; u.onerror = end;
    speechSynthesis.speak(u);
  } catch (e) { end(); }
}
function runVox(it) {
  const g = voxGen; voxBusy = true; let done = false, h = 0;
  const next = () => { if (done || g !== voxGen) return; done = true; clearTimeout(h); voxBusy = false; const n = voxQ.shift(); if (n) runVox(n); };
  /* (04/12) demandé par l'utilisateur : la voix du navigateur sonnait faux ; sans enregistrement ElevenLabs, on reste muet
     (le texte/la bulle restent affichés) plutôt que de parler avec une voix robotique */
  /* (06/12) réplique muette : temps de lecture raccourci (avant 1,5 s + 0,12 s par lettre, et ces temps s'additionnaient dans la file :
     la bulle de fin d'un dialogue restait jusqu'à 12 s, le jeu semblait figé). La bulle reste au moins 3,2 s (whenQuiet). */
  const viaTts = () => { h = setTimeout(() => { if (it.o.onend) it.o.onend(); next(); }, 700 + it.t.length * 40 / (it.o.rate || .9)); };
  let f = VOX[(it.o.who || '') + '|' + String(it.t).trim()];
  /* (04/12) polonais : le haut-parleur d'une réponse à dire (« Dziękuję! », « Dobranoc! », « Smacznego! ») reprend le mot enregistré par Maya */
  if (!f && it.o.who === 'you' && T === 'pl') f = VOX['maya|' + String(it.t).trim().replace(/[!?.…]+$/, '').toLowerCase()];
  if (!f) { viaTts(); return; }
  vox.onended = () => { if (g === voxGen && it.o.onend) it.o.onend(); next(); };
  vox.onerror = () => { if (g === voxGen && !done) viaTts(); };
  vox.src = 'audio/' + (PV.VOX_DIR || T) + '/' + f; /* (12/12) PV.VOX_DIR : copie turque d'Édimbourg (?dil=tr) */ vox.playbackRate = it.o.slow ? .8 : 1;
  const p = vox.play(); if (p) p.catch(() => { if (g === voxGen && !done) viaTts(); });
}
let skipping = false; /* (11/12) « Passer » : on déroule le dialogue d'histoire sans voix */
function say(t, o) {
  o = o || {}; lastAct = Date.now(); if (skipping) return;
  if (!o.queue) { voxGen++; voxQ = []; voxBusy = false; try { vox.pause(); } catch (e) { /* none */ } try { speechSynthesis.cancel(); } catch (e) { /* none */ } }
  const it = { t, o };
  if (voxBusy) voxQ.push(it); else runVox(it);
}
window.PVSay = (t, who) => say(t, { who: who || 'maya' }); /* (04/12) « Tes premiers mots » */
window.PVSpeaking = () => (voxOn && !vox.paused && !vox.ended) || speechSynthesis.speaking;
/* (01/12) attendre que les voix (en cours et en file) se taisent : au moins min ms, au plus max ms */
function whenQuiet(fn, min, max) { const t0 = Date.now(), tick = () => { const e = Date.now() - t0; if (e >= max || (e >= min && !voxBusy && !voxQ.length && !window.PVSpeaking())) fn(); else setTimeout(tick, 150); }; setTimeout(tick, Math.min(min, 300)); }
function shush() { voxGen++; voxQ = []; voxBusy = false; try { vox.pause(); } catch (e) { /* none */ } try { speechSynthesis.cancel(); } catch (e) { /* none */ } }

/* ---------- reconnaissance vocale ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
/* iPhone : tant qu'un flux micro reste ouvert dans la page, Safari ne redemande plus l'autorisation */
let micStream = null, micAsked = false, sess = null;
/* sans écho ni réduction de bruit : sur iPhone (iOS 26–27), un micro « avec annulation d'écho » ouvert fait grésiller le son
   des voix, et ce traitement abîme aussi ce que la reconnaissance entend */
function holdMic() {
  if (micAsked || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve(); micAsked = true;
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(st => { micStream = st; mlog0('micro ouvert'); }).catch(e => { mlog0('micro refusé ' + (e && e.name)); });
}
/* page cachée (autre appli, écran éteint) : on rend le micro, on le reprendra au prochain appui */
document.addEventListener('visibilitychange', () => { if (document.hidden && micStream) { try { micStream.getTracks().forEach(t => t.stop()); } catch (e) { /* */ } micStream = null; micAsked = false; } });
/* journal des dernières écoutes, joint au rapport de bug (ce que le navigateur a fait, ce qu'il a entendu, ce qu'on a compris) */
const MICLOG = []; window.PVMIC = MICLOG;
function mlog0(m) { MICLOG.push(new Date().toTimeString().slice(0, 8) + ' ' + m); if (MICLOG.length > 60) MICLOG.splice(0, MICLOG.length - 60); }
let mT0 = 0; const mlog = m => mlog0('+' + ((Date.now() - mT0) / 1000).toFixed(1) + 's ' + m);
/* micro : demandé une seule fois, AVANT la reconnaissance vocale, puis gardé ouvert pour toute la visite.
   Avant, Safari posait deux questions (micro puis reconnaissance) et les reposait. La première fois, une petite explication. */
function micReady(go) {
  /* micro ElevenLabs : AudioContext lancé pendant l'appui, et jeton préparé d'avance (le premier envoi va plus vite) */
  if (useEL()) { primeAudio(); if (!micReady.tok) micReady.tok = sttToken().catch(e => { mlog0('jeton refusé ' + ((e && e.message) || e)); micReady.tok = null; }); }
  if (micStream || micAsked) { go(); return; }
  if (!store.get('pv_micInfo')) { store.set('pv_micInfo', 1); toast(IOS ? U.micInfoIOS : U.micInfo); }
  holdMic().then(go);
}
/* jouer sans micro : on répond seulement en touchant, et le navigateur ne demande jamais l'autorisation */
const noMic = () => !!store.get('pv_nomic');
function setNoMic(on) { store.set('pv_nomic', on ? 1 : 0); document.body.classList.remove('askmic'); document.body.classList.toggle('nomic', on); if (on) { try { if (micStream) micStream.getTracks().forEach(t => t.stop()); } catch (e) { /* */ } micStream = null; micAsked = false; } }
document.body.classList.toggle('nomic', noMic());
/* le micro est facultatif : à la première conversation, on demande comment tu veux répondre (rien n'est demandé au navigateur avant) */
if (store.get('pv_nomic') === null) document.body.classList.add('askmic');
/* écoute : on laisse le temps de finir sa phrase (les débutants hésitent), on s'arrête après un court silence,
   et on valide tout de suite dès que la réponse est sûre (early). iPhone : mode continu peu fiable, on garde le simple. */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* Android : le mode continu y répète les morceaux déjà entendus, on garde aussi le mode simple */
const CONT = !IOS && !/Android/i.test(navigator.userAgent);
/* o.ready : appelé quand le micro écoute vraiment (avant, les premiers mots se perdaient : on parlait trop tôt)
   o.phrases : réponses attendues, pour aider la reconnaissance (Chrome récent)
   o.good : la réponse est-elle déjà claire ? Sinon, quand le navigateur s'arrête au premier silence (iPhone, Android),
   on relance l'écoute pour laisser finir la phrase (les débutants hésitent : « Can I… have… »).
   Un module d'écoute NEUF à chaque fois : sur iPhone, un module réutilisé après que l'habitant a parlé se fige sans rien dire
   (ni résultat, ni erreur, ni fin) : « ça marche la première fois, plus la deuxième ». Et des garde-fous : si rien ne démarre,
   on recrée et on réessaie une fois ; si la fin n'arrive jamais, on la force. Le bouton ne reste plus jamais bloqué. */
let noPhr = false;
function detachRec(r) { if (r) r.onstart = r.onaudiostart = r.onspeechstart = r.onresult = r.onerror = r.onend = null; }
function stopListen() { if (sess) sess.stop(); }
function listenNav(onInterim, onFinal, onError, onEnd, early, o) {
  o = o || {};
  if (!SR) { onError('unsupported'); if (onEnd) onEnd(); return; }
  /* Firefox reconnaît la voix sur l'appareil : la première fois, il veut télécharger ~140 Mo. On prévient avant, une seule fois ;
     si tu refuses, le jeu passe en réponses touchées (le micro reste possible plus tard). */
  if (/Firefox\//.test(navigator.userAgent) && !store.get('pv_ffsr')) {
    const ok = window.confirm(U.ffSr || 'Firefox doit télécharger une seule fois environ 140 Mo pour reconnaître ta voix sur ton appareil (rien ne part sur Internet).\n\nOK : télécharger et parler.\nAnnuler : répondre en touchant (ou jouer avec Chrome, Edge ou Safari, sans téléchargement).');
    if (!ok) { setNoMic(true); if (onEnd) onEnd(); return; }
    store.set('pv_ffsr', 1);
  }
  shush();
  if (sess) sess.cancel();
  let done = false, ended = false, alts = [], acc = '', restarts = 0, retried = false, ready = false, quiet = 0, hard = 0, rdyT = 0, dog = 0, cur = null;
  const me = {};
  sess = me;
  mT0 = Date.now();
  const clr = () => { clearTimeout(quiet); clearTimeout(hard); clearTimeout(rdyT); clearTimeout(dog); };
  const endUp = () => { if (ended) return; ended = true; clr(); if (rec === cur) rec = null; if (sess === me) sess = null; if (onEnd) onEnd(); };
  const isReady = why => { if (ready) return; ready = true; clearTimeout(rdyT); mlog(why); if (o.ready) o.ready(); };
  const finish = () => {
    if (done) return; done = true; clearTimeout(quiet); clearTimeout(hard); clearTimeout(rdyT);
    try { if (cur) cur.stop(); } catch (e) { /* none */ }
    /* la fin doit arriver vite ; sinon on la force */
    dog = setTimeout(() => { mlog('fin forcée'); detachRec(cur); try { cur.abort(); } catch (e) { /* none */ } endUp(); }, 1500);
    mlog(alts.length ? 'fini « ' + alts.slice(0, 3).join(' | ') + ' »' : 'fini, rien entendu');
    if (alts.length) onFinal(alts); else onError('no-speech');
  };
  /* appui sur le micro pendant l'écoute : on termine (et si c'est figé, on coupe tout de suite) */
  me.stop = () => { if (!ready) { mlog('annulé'); me.cancel(); return; } if (!done) finish(); else { detachRec(cur); try { cur.abort(); } catch (e) { /* none */ } endUp(); } };
  /* une nouvelle écoute remplace celle-ci : plus aucun de ses événements ni minuteurs */
  me.cancel = () => { done = true; clr(); detachRec(cur); try { if (cur) cur.abort(); } catch (e) { /* none */ } if (rec === cur) rec = null; if (sess === me) sess = null; if (!ended) { ended = true; if (onEnd) onEnd(); } };
  const seg = () => {
    const r = new SR(); cur = r; rec = r;
    r.lang = S.voice; r.interimResults = true; r.maxAlternatives = 5; r.continuous = CONT;
    const usePhr = !noPhr && o.phrases && o.phrases.length && 'phrases' in r && typeof window.SpeechRecognitionPhrase === 'function';
    try { if (usePhr) r.phrases = o.phrases.map(p => new window.SpeechRecognitionPhrase(p, 3)); } catch (e) { /* none */ }
    const tr = micStream && micStream.getAudioTracks()[0];
    mlog0('écoute ' + r.lang + (CONT ? ' continu' : ' simple') + (usePhr ? ' +phrases' : '') + (restarts ? ' (relance ' + restarts + ')' : '') + (retried ? ' (nouvel essai)' : '') + (tr ? ' · micro ' + tr.readyState + (tr.muted ? ' muet' : '') : ' · sans flux'));
    let started = false, segFinal = false, again = false;
    r.onstart = () => { started = true; rdyT = setTimeout(() => isReady('prêt (start)'), 700); };
    r.onaudiostart = () => { started = true; isReady('prêt (audio)'); };
    r.onspeechstart = () => { started = true; isReady('voix'); };
    r.onresult = e => {
      started = true; isReady('résultat');
      /* phrase entière = ce qu'on avait avant une relance + tous les morceaux déjà entendus + chaque variante du dernier morceau */
      const res = e.results, last = res[res.length - 1];
      let pre = ''; for (let i = 0; i < res.length - 1; i++) { const t = res[i][0].transcript.trim(), nx = res[i + 1][0].transcript.trim().toLowerCase(); if (!nx.startsWith(t.toLowerCase())) pre += t + ' '; }
      const a = []; for (let k = 0; k < last.length; k++) { const t = ((acc ? acc + ' ' : '') + pre + last[k].transcript).replace(/\s+/g, ' ').trim(); if (t && !a.includes(t)) a.push(t); }
      if (!a.length || done) return;
      alts = a; onInterim(a[0]);
      if (early && early(a)) { mlog('sûr tout de suite'); finish(); return; }
      clearTimeout(quiet); quiet = setTimeout(finish, last.isFinal ? 1300 : 1900);
      if (!CONT && last.isFinal) { segFinal = true; if (!o.good || o.good(a) || restarts >= 2) finish(); }
    };
    r.onerror = e => {
      mlog('erreur ' + e.error);
      if (done) return;
      if (e.error === 'phrases-not-supported' && usePhr) { noPhr = true; again = true; return; }
      if (e.error === 'aborted') return;
      if (e.error === 'no-speech') { finish(); return; }
      done = true; clearTimeout(quiet); clearTimeout(hard); clearTimeout(rdyT); onError(e.error);
    };
    r.onend = () => {
      if (again && !done) { seg(); return; }
      /* phrase pas finie : on réécoute aussitôt (module neuf), ce qu'on a entendu reste */
      if (!done && alts.length && (segFinal || CONT) && o.good && !o.good(alts) && restarts < 2 && Date.now() - mT0 < 8500) {
        restarts++; acc = alts[0]; mlog('relance (phrase pas finie)'); clearTimeout(quiet); quiet = setTimeout(finish, 2600);
        setTimeout(() => { if (!done && sess === me) seg(); }, 40); return;
      }
      mlog('fin'); finish(); endUp();
    };
    try { r.start(); lastAct = Date.now(); } catch (e) { mlog('démarrage refusé ' + (e && e.name)); }
    /* rien du tout au bout de 2,5 s : module figé, on en recrée un et on réessaie une fois */
    setTimeout(() => {
      if (r !== cur || started || done || sess !== me) return;
      mlog('ne démarre pas'); detachRec(r); try { r.abort(); } catch (e) { /* none */ }
      if (!retried) { retried = true; seg(); } else { done = true; clr(); onError('busy'); endUp(); }
    }, 2500);
  };
  hard = setTimeout(finish, 10000);
  seg();
}

/* ---------- micro via ElevenLabs : enregistrer, puis envoyer (chantier 1b, 28/11) ----------
   La reconnaissance du navigateur ne marche pas partout (Brave la coupe, Safari se fige, Firefox télécharge 140 Mo).
   Ici, la page enregistre la phrase avec le micro déjà ouvert, coupe au silence, puis envoie l'extrait à la fonction
   Supabase « ecoute » (supabase/functions/ecoute), qui garde la clé ElevenLabs et renvoie le texte.
   Invité sans compte : une session anonyme sur un client à part (stockage séparé), pour ne pas toucher à la partie.
   ?micnav = ancienne reconnaissance du navigateur (comparer) ; ?micel = forcer ce micro même en ?local (tests). */
const MICNAV = /[?&]micnav\b/.test(location.search), MICEL = /[?&]micel\b/.test(location.search);
const STT_URL = (CFG.url || 'https://pafnoukayvgibwixqsgl.supabase.co') + '/functions/v1/ecoute';
const CAN_EL = !MICNAV && !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && (!!SB || MICEL);
let elDown = 0; /* échecs du service de suite : au 2e, on repasse sur la reconnaissance du navigateur (s'il en a une) */
const useEL = () => CAN_EL && !(elDown >= 2 && SR);
const micOK = () => useEL() || !!SR;
const SIL = 1100; /* silence (ms) qui termine la phrase : les débutants hésitent, on ne coupe pas trop tôt */
let actx = null, micSB = null;
/* (29/11) petits sons de retour, synthétisés (aucun fichier) : pièce, achat, étape franchie, cadeau, chat, poste.
   Coupés avec localStorage pv_sfx = '0'. Le contexte audio se débloque au premier toucher (iPhone). */
const PVSFX = window.PVSFX = (() => {
  const on = () => { try { return localStorage.getItem('pv_sfx') !== '0'; } catch (e) { return true; } };
  function tone(c, f, t0, d, type, vol, f2) {
    const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d * .8);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + d + .03);
  }
  const P = {
    coin: (c, t) => { tone(c, 988, t, .1, 'square', .045); tone(c, 1319, t + .08, .28, 'square', .045); },
    buy: (c, t) => { [523, 659, 784, 1047].forEach((f, i) => tone(c, f, t + i * .07, .22, 'triangle', .09)); tone(c, 2093, t + .3, .25, 'sine', .04); },
    step: (c, t) => { [587, 740, 880].forEach((f, i) => tone(c, f, t + i * .1, .3, 'sine', .08)); tone(c, 1175, t + .32, .55, 'sine', .07); },
    gift: (c, t) => { [784, 988, 1175, 1568].forEach((f, i) => tone(c, f, t + i * .065, .35, 'sine', .07)); },
    ok: (c, t) => { tone(c, 880, t, .09, 'sine', .06); tone(c, 1320, t + .07, .16, 'sine', .06); },
    no: (c, t) => { tone(c, 330, t, .14, 'triangle', .07); tone(c, 247, t + .12, .22, 'triangle', .07); },
    purr: (c, t) => { for (let i = 0; i < 7; i++) tone(c, i % 2 ? 62 : 54, t + i * .1, .11, 'sawtooth', .025); },
    meow: (c, t) => { tone(c, 620, t, .42, 'triangle', .06, 980); tone(c, 980, t + .3, .25, 'triangle', .05, 560); },
    post: (c, t) => { tone(c, 900, t, .35, 'sine', .05, 160); tone(c, 1568, t + .3, .2, 'sine', .04); }
  };
  /* (29/11) de vrais bruitages (générés avec ElevenLabs) s'ils sont dans assets/sons/ ; sinon, le son synthétisé ci-dessus */
  const FILES = { coin: 'piece', buy: 'caisse', step: 'etape', gift: 'cadeau', purr: 'ronron', meow: 'miaou', post: 'poste', door: 'clochette', tap: 'clic', no: 'erreur' }, BUF = {}, VOL = { coin: .35, no: .5, step: 1, door: .15, meow: 1, gift: 1.6, buy: 1.3, tap: 1.2, purr: 2, post: 4 }; /* (04/12) clochette des portes trop forte, baissée (.9 → .4) */ /* (30/11) niveaux mesurés (volumedetect) pour qu'ils sonnent tous pareil */
  /* assets/sons/sons.json liste les fichiers présents : une seule requête, pas de 404 en série tant qu'ils ne sont pas là */
  let LIST = null;
  const listP = () => LIST || (LIST = fetch('assets/sons/sons.json').then(r => r.ok ? r.json() : []).catch(() => []));
  function load(name) {
    const f = FILES[name]; if (!f || BUF[name] !== undefined || !actx) return; BUF[name] = null;
    listP().then(l => { if (!l.includes(f)) { BUF[name] = false; return; } fetchBuf(name, f); });
  }
  function fetchBuf(name, f) {
    fetch('assets/sons/' + f + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => new Promise((ok, ko) => actx.decodeAudioData(a, ok, ko))).then(b => { BUF[name] = b; }).catch(() => { BUF[name] = false; });
  }
  document.addEventListener('pointerdown', () => { setTimeout(() => { primeAudio(); Object.keys(FILES).forEach(load); }, 50); }, { once: true });
  return name => {
    if (!on()) return;
    try {
      primeAudio(); if (!actx || actx.state !== 'running') return;
      const b = BUF[name];
      if (b) { const src = actx.createBufferSource(), g = actx.createGain(); g.gain.value = VOL[name] || .75; src.buffer = b; src.connect(g); g.connect(actx.destination); src.start(); return; }
      if (b === undefined) load(name);
      if (P[name]) P[name](actx, actx.currentTime + .01);
    } catch (e) { /* */ }
  };
})();
document.addEventListener('pointerdown', () => { try { primeAudio(); } catch (e) { /* */ } }, { once: true, capture: true });
/* (29/11) le zoom du navigateur (Ctrl + molette, pincement du pavé tactile) agrandissait la page et piégeait l'écran (Firefox) : on le bloque, la molette zoome la caméra */
document.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => e.preventDefault()));
/* (29/11) musique : « Afternoon in the Village » en ville, « Two Chairs » pendant les discussions, en fondu.
   Passe par le contexte audio (sur iPhone, le volume d'un <audio> ne se règle pas) ; se tait pendant que le micro écoute.
   Coupée avec localStorage pv_music = '0' (réglage dans « Progrès »). */
const PVMUS = window.PVMUS = (() => {
  const on = () => { try { return localStorage.getItem('pv_music') !== '0'; } catch (e) { return true; } };
  /* (30/11) boucle sans trou : les morceaux Suno finissent par un fondu ; deux lecteurs par morceau, le second repart du début
     quand le premier entre dans son fondu final (loopAt, mesuré : −4 s et −5 s), et le premier s'éteint tout seul */
  const SILENCE = 'assets/musique/silence.mp3';
  const TR = { town: { src: 'assets/musique/village.mp3', vol: .16, loopAt: 179.6 }, talk: { src: 'assets/musique/dialogue.mp3', vol: .12, loopAt: 172.7 } };
  /* (29/11) ambiance de la place (ElevenLabs, en boucle) : dehors seulement, avec le réglage « Sons » ; plus bas pendant les discussions */
  /* (30/11) trois couches en boucle (ElevenLabs) : le fond de la place (oiseaux, pas), le murmure du marché, et la fontaine,
     plus forte quand on s'en approche. Lues en tampons WebAudio (boucle sans trou : on saute le silence du début du mp3). */
  const LAY = { ambiance: { vol: .9 }, marche: { vol: .35 } /* (11/12) « clochettes qui reviennent souvent » : les cloches de ce fichier (3,5 s et 9,5 s de la boucle de 30 s) sont presque effacées, et le marché un peu moins fort */, fontaine: { vol: 1.6, near: true } }; /* fichiers très doux (−35 à −45 dB) : environ 10 dB sous la musique */ let layOk = [];
  fetch('assets/sons/sons.json').then(r => r.ok ? r.json() : []).then(l => { layOk = Object.keys(LAY).filter(k => Array.isArray(l) && l.includes(k)); apply(); }).catch(() => {});
  function layNode(k) {
    const L = LAY[k]; if (L.g) return L; if (L.loading || !actx) return null; L.loading = true;
    fetch('assets/sons/' + k + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => new Promise((ok, ko) => actx.decodeAudioData(a, ok, ko))).then(b => {
      const d = b.getChannelData(0), n = d.length; let i0 = 0, i1 = n - 1; while (i0 < n / 4 && Math.abs(d[i0]) < 2e-4) i0++; while (i1 > n * .75 && Math.abs(d[i1]) < 2e-4) i1--;
      const src = actx.createBufferSource(); src.buffer = b; src.loop = true; src.loopStart = i0 / b.sampleRate; src.loopEnd = (i1 + 1) / b.sampleRate;
      L.g = actx.createGain(); L.g.gain.value = 0; src.connect(L.g); L.g.connect(actx.destination); src.start(0, src.loopStart); applyLay();
    }).catch(() => { L.loading = false; layOk = layOk.filter(x => x !== k); });
    return null;
  }
  function applyLay() {
    if (!layOk.length || !actx) return;
    const out = place === 'town' && tab === 'town' && !document.body.classList.contains('sheet-open'), live = sfxOn() && out && !document.hidden && !ducked;
    const fd = window.PVTownDist ? PVTownDist() : 8, near = Math.max(.12, Math.min(1, 1 - (fd - 2.5) / 9));
    /* (03/12) près de la gare et de la voie, tout l'ambiance baisse peu à peu (plein volume au-delà de 14 m, 15 % à 4 m ou moins) ; le fondu de setTargetAtTime lisse le passage */
    const td = window.PVTrainDist ? PVTrainDist() : 99, duck = 1 - .85 * Math.max(0, Math.min(1, (14 - td) / 10));
    layOk.forEach(k => { const L = layNode(k); if (!L) return; const v = live ? L.vol * (L.near ? near : 1) * duck * (cur === 'talk' ? .45 : 1) : 0; L.g.gain.setTargetAtTime(v, actx.currentTime, v ? .8 : .35); });
  }
  setInterval(() => { if (layOk.length && LAY.fontaine.g) applyLay(); }, 400);
  const sfxOn = () => { try { return localStorage.getItem('pv_sfx') !== '0'; } catch (e) { return true; } };
  let cur = null, ducked = false, ready = false;
  function node(k) {
    const t = TR[k]; if (t.els) return t; if (!actx) return null;
    try { t.g = actx.createGain(); t.g.gain.value = 0; t.g.connect(actx.destination); } catch (e) { t.g = null; }
    /* (30/11) musique plus légère : seul le lecteur qui joue tout de suite charge le morceau ; les autres reçoivent un silence de 0,3 s
       (assez pour être « débloqués » sur iPhone pendant le premier toucher) et le vrai fichier seulement quand il en faut :
       la musique des discussions à la première discussion, le second lecteur 15 s avant le raccord de la boucle */
    t.cur = 0; t.els = [0, 1].map(i => {
      const first = k === 'town' && i === 0, el = new Audio(first ? t.src : SILENCE); el.preload = first ? 'auto' : 'none'; let g = null;
      try { if (t.g) { g = actx.createGain(); actx.createMediaElementSource(el).connect(g); g.connect(t.g); } } catch (e) { g = null; }
      const p = { el, g, real: first };
      el.addEventListener('timeupdate', () => { if (i !== t.cur || !p.real) return; if (el.currentTime >= t.loopAt - 15) arm(t, 1 - i); if (el.currentTime >= t.loopAt) handoff(t); });
      el.addEventListener('ended', () => { if (i === t.cur && p.real) handoff(t); });
      return p;
    });
    t.el = t.els[0].el;
    return t;
  }
  function arm(t, i) { const p = t.els[i]; if (p.real) return; p.real = true; try { p.el.src = t.src; p.el.preload = 'auto'; p.el.load(); } catch (e) { /* */ } }
  function handoff(t) {
    arm(t, 1 - t.cur); const n = t.els[1 - t.cur]; t.cur = 1 - t.cur; t.el = n.el;
    try { n.el.currentTime = 0; } catch (e) { /* */ }
    if (n.g) { n.g.gain.cancelScheduledValues(actx.currentTime); n.g.gain.setValueAtTime(0, actx.currentTime); n.g.gain.linearRampToValueAtTime(1, actx.currentTime + .8); }
    if (t.want) n.el.play().catch(() => {});
  }
  function apply() {
    if (!ready) return;
    Object.keys(TR).forEach(k => {
      const t = node(k); if (!t) return; const want = on() && !document.hidden && k === cur && !ducked ? t.vol : 0; t.want = !!want;
      if (t.g) t.g.gain.setTargetAtTime(want, actx.currentTime, want ? .6 : .35); else t.els.forEach(p => { p.el.volume = want; });
      if (want) arm(t, t.cur); if (want && t.el.paused) t.el.play().catch(() => {});
      clearTimeout(t.h); if (!want) t.h = setTimeout(() => { if (!(on() && k === cur && !ducked && !document.hidden)) t.els.forEach(p => p.el.pause()); }, 1600);
    });
    applyLay();
  }
  const want = () => document.body.classList.contains('dlg-open') ? 'talk' : 'town';
  function update() { cur = want(); apply(); }
  document.addEventListener('pointerdown', () => { primeAudio(); if (!actx) return; ready = true; cur = want();
    /* iPhone : chaque lecteur doit avoir joué une fois pendant un geste, sinon le relais de la boucle serait bloqué */
    Object.keys(TR).forEach(k => { const t = node(k); if (t) t.els.forEach((p, i) => { if (k === cur && i === t.cur) return; const v = p.el.volume; p.el.muted = true; p.el.play().then(() => { p.el.pause(); p.el.muted = false; p.el.currentTime = 0; p.el.volume = v; }).catch(() => { p.el.muted = false; }); }); });
    apply(); }, { once: true });
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', apply);
  return { _tr: TR, refresh: () => apply(), duck(d) { ducked = !!d; apply(); }, set(v) { try { localStorage.setItem('pv_music', v ? '1' : '0'); } catch (e) { /* */ } apply(); }, on };
})();
/* le détecteur de silence a besoin d'un AudioContext, lancé pendant l'appui (sinon l'iPhone le laisse en pause) */
function primeAudio() {
  try { if (!actx) { const C = window.AudioContext || window.webkitAudioContext; if (C) actx = new C(); } if (actx && actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; }
  /* mesure du niveau sur le fil audio (20 ms par mesure, avec l'heure audio exacte) : ne dépend pas de la charge de la page */
  if (actx && actx.audioWorklet && !primeAudio.wk) {
    const code = "class N extends AudioWorkletProcessor{constructor(){super();this.s=0;this.n=0}process(i){const c=i[0]&&i[0][0];if(c){for(let k=0;k<c.length;k++)this.s+=c[k]*c[k];this.n+=c.length;if(this.n>=sampleRate/50){this.port.postMessage([currentTime,Math.sqrt(this.s/this.n)]);this.s=0;this.n=0}}return true}}registerProcessor('pv-niveau',N)";
    primeAudio.wk = actx.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'application/javascript' }))).then(() => true, e => { mlog0('mesure audio indisponible ' + ((e && e.name) || '')); return false; });
  }
}
function recMime() { for (const m of ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) { /* */ } } return ''; }
/* jeton de session : celui du compte, sinon un invité anonyme (client séparé, stockage « pv-mic-auth ») */
function sttToken() {
  if (!SB) return Promise.resolve(window.PV_TEST_TOKEN || null); /* tests sans serveur (?local&micel) */
  return SB.auth.getSession().then(({ data }) => {
    if (data && data.session && !data.session.user.is_anonymous) return data.session.access_token;
    if (!micSB) micSB = window.supabase.createClient(CFG.url, CFG.key, { auth: { storageKey: 'pv-mic-auth' } });
    return micSB.auth.getSession().then(({ data: d2 }) => (d2 && d2.session) ? d2.session
      : micSB.auth.signInAnonymously().then(r => { if (r.error) throw r.error; mlog0('invité anonyme créé'); return r.data.session; })).then(s => s.access_token);
  });
}
/* réponses attendues → mots-clés pour Scribe (5 mots et 50 caractères au plus chacun) */
function sttTerms(ph) {
  const out = [];
  (ph || []).forEach(p => {
    const w = String(p).replace(/[^\p{L}\p{N}'’ -]/gu, ' ').split(/\s+/).filter(Boolean);
    for (let i = 0; i < w.length; i += 4) { const c = w.slice(i, i + 5).join(' '); if (c.length <= 50 && !out.includes(c)) out.push(c); if (i + 5 >= w.length) break; }
  });
  return out.slice(0, 80);
}
function listenEL(onInterim, onFinal, onError, onEnd, early, o) {
  o = o || {};
  shush();
  if (sess) sess.cancel();
  const me = {}; sess = me; mT0 = Date.now();
  document.body.classList.add('micel');
  let ended = false, done = false, ready = false, mr = null, chunks = [], tick = 0, hard = 0, ctl = null, src = null, an = null;
  let startT = 0, spoke = 0, floor = Infinity, peak = 0, reopened = false, mime = '';
  const hist = []; /* [temps, niveau] de chaque mesure */
  const lvl = v => document.body.style.setProperty('--miclvl', v.toFixed(2));
  const cleanup = () => { if (window.PVMUS) PVMUS.duck(false); clearInterval(tick); clearTimeout(hard); try { if (src) src.disconnect(); } catch (e) { /* */ } try { if (an) { if (an.port) an.port.onmessage = null; an.disconnect(); } } catch (e) { /* */ } src = an = null; lvl(0); };
  const endUp = () => { if (ended) return; ended = true; cleanup(); if (sess === me) sess = null; if (onEnd) onEnd(); };
  const fail = err => { if (done) return; done = true; cleanup(); try { if (mr && mr.state !== 'inactive') { mr.onstop = null; mr.stop(); } } catch (e) { /* */ } onError(err); endUp(); };
  const stopRec = why => { if (!mr || mr.state === 'inactive' || done) return; mlog('fin (' + why + (an ? ', crête ' + peak.toFixed(3) + ', fond ' + (floor === Infinity ? '?' : floor.toFixed(4)) : '') + ')'); clearInterval(tick); clearTimeout(hard); try { mr.stop(); } catch (e) { fail('audio-capture'); } };
  /* appui pendant l'écoute : on termine et on envoie (avant que ça écoute vraiment : on annule) */
  me.stop = () => { if (!ready) { mlog('annulé'); me.cancel(); return; } stopRec('appui'); };
  /* une nouvelle écoute remplace celle-ci : rien n'est envoyé, aucune réponse n'arrivera */
  me.cancel = () => { done = true; cleanup(); try { if (mr && mr.state !== 'inactive') { mr.onstop = null; mr.stop(); } } catch (e) { /* */ } try { if (ctl) ctl.abort(); } catch (e) { /* */ } if (sess === me) sess = null; if (!ended) { ended = true; if (onEnd) onEnd(); } };
  /* vaut-il la peine d'envoyer ? (sans détecteur : oui dès 0,6 s ; avec : seulement si une voix a été entendue) */
  const worth = dur => !an ? dur > 0.6 : (spoke > 0 || peak > Math.max(0.008, (floor === Infinity ? 0.002 : floor) * 2.5));
  const upload = (blob, type, dur) => {
    if (blob.size < 800) { done = true; mlog('extrait vide'); onError('no-speech'); endUp(); return; }
    onInterim('…');
    mlog('envoi ' + Math.round(blob.size / 1024) + ' Ko, ' + dur.toFixed(1) + ' s');
    const ext = /mp4|aac|m4a/.test(type) ? 'mp4' : /ogg/.test(type) ? 'ogg' : /wav/.test(type) ? 'wav' : 'webm';
    const t1 = Date.now();
    const send = tok => {
      const fd = new FormData();
      fd.append('file', blob, 'voix.' + ext); fd.append('lang', String((S && S.voice) || 'en').slice(0, 2)); fd.append('terms', JSON.stringify(sttTerms(o.phrases)));
      const h = {}; if (tok) h.Authorization = 'Bearer ' + tok; if (CFG.key) h.apikey = CFG.key;
      ctl = new AbortController(); const to = setTimeout(() => { try { ctl.abort(); } catch (e) { /* */ } }, 15000);
      return fetch(STT_URL, { method: 'POST', headers: h, body: fd, signal: ctl.signal }).finally(() => clearTimeout(to));
    };
    sttToken().then(send).then(r => r.json().catch(() => ({})).then(d => [r, d])).then(([r, d]) => {
      if (done) return;
      done = true;
      if (!r.ok) {
        mlog('service ' + r.status + ' ' + (d.error || '')); elDown++;
        if (r.status === 401 && micSB) { try { micSB.auth.signOut(); } catch (e) { /* */ } }
        onError(r.status === 429 ? 'quota' : 'network'); endUp(); return;
      }
      elDown = 0;
      const txt = String(d.text || '').trim();
      mlog((txt ? 'entendu « ' + txt + ' »' : 'rien entendu') + ' en ' + ((Date.now() - t1) / 1000).toFixed(1) + ' s' + (d.n ? ' · ' + d.n + ' aujourd\'hui' : ''));
      if (txt) onFinal([txt]); else onError('no-speech');
      endUp();
    }).catch(e => { if (done) return; done = true; mlog('envoi raté ' + (e && (e.name || e.message))); elDown++; onError('network'); endUp(); });
  };
  const go = () => {
    if (done || sess !== me) return;
    const tr = micStream && micStream.getAudioTracks()[0];
    if (!tr || tr.readyState !== 'live') {
      if (reopened || (micAsked && !micStream)) { mlog('micro indisponible'); fail(micStream ? 'audio-capture' : 'not-allowed'); return; }
      reopened = true; micAsked = false; micStream = null; mlog('micro rouvert');
      holdMic().then(go); return;
    }
    mime = recMime();
    try { mr = mime ? new MediaRecorder(micStream, { mimeType: mime }) : new MediaRecorder(micStream); } catch (e) { mlog('enregistreur refusé ' + (e && e.name)); fail('audio-capture'); return; }
    mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onerror = e => { mlog('erreur enregistreur ' + ((e && e.error && e.error.name) || '')); fail('audio-capture'); };
    mr.onstart = () => { startT = Date.now(); ready = true; mlog('prêt (enregistre ' + (mr.mimeType || mime || '?') + ', mesure ' + (an ? an.kind : 'aucune') + ')'); if (o.ready) o.ready(); };
    mr.onstop = () => {
      const dur = startT ? (Date.now() - startT) / 1000 : 0, type = mr.mimeType || mime || 'audio/webm', ok = worth(dur);
      const blob = new Blob(chunks, { type }); cleanup();
      if (done) return;
      if (!ok) { done = true; mlog('pas de voix, rien envoyé'); onError('no-speech'); endUp(); return; }
      upload(blob, type, dur);
    };
    /* détecteur de silence, en temps réel (pas en nombre de passages : un téléphone chargé en saute) :
       bruit de fond = le niveau des 10 % de moments les plus calmes de tout l'enregistrement (si on parle dès l'appui,
       le fond se corrige quand on se tait, et la voix est retrouvée après coup) ; voix = 3 fois plus fort, 150 ms cumulées ;
       fin = SIL ms sans rien de fort après la voix. Les crêtes et le fond vont dans le journal (rapport de bug). */
    const feed = (t, rms) => {
      if (!ready || done) return;
      hist.push([t, rms]); peak = Math.max(peak, rms);
      if (hist.length % 5 === 1) { const q = hist.map(h => h[1]).filter(v => v > 1e-5).sort((a, b) => a - b); floor = q.length ? q[Math.floor(q.length * 0.1)] : Infinity; }
      const thr = Math.max(0.006, (floor === Infinity ? 0.002 : floor) * 3);
      lvl(Math.min(1, rms / (thr * 4)));
      if (t < 400) return;
      let voiced = 0, lastLoud = -1e9;
      for (let k = 1; k < hist.length; k++) if (hist[k][1] > thr) { voiced += Math.min(120, hist[k][0] - hist[k - 1][0]); lastLoud = hist[k][0]; }
      if (!spoke && voiced >= 150) { spoke = t; mlog('voix'); }
      if (spoke && t - lastLoud > SIL) stopRec('silence');
      else if (!spoke && t > 6000) stopRec('6 s sans voix');
    };
    let wkT0 = -1;
    const startMeter = useWk => {
      if (actx && actx.state === 'running') {
        try {
          src = actx.createMediaStreamSource(micStream);
          if (useWk) {
            an = new AudioWorkletNode(actx, 'pv-niveau'); const mute = actx.createGain(); mute.gain.value = 0;
            src.connect(an); an.connect(mute); mute.connect(actx.destination);
            an.port.onmessage = e => { if (!startT) return; const ct = e.data[0]; if (wkT0 < 0) wkT0 = ct - (Date.now() - startT) / 1000; feed((ct - wkT0) * 1000, e.data[1]); };
            an.kind = 'fil audio';
          } else { an = actx.createAnalyser(); an.fftSize = 1024; src.connect(an); an.kind = 'relevé'; }
        } catch (e) { mlog('mesure refusée ' + ((e && e.name) || '')); an = null; }
      }
      const buf = an && !useWk ? new Float32Array(an.fftSize) : null;
      /* le relevé (secours) et les garde-fous tournent ici ; avec le fil audio, feed() est appelé par ses messages */
      tick = setInterval(() => {
        if (!ready || done) return;
        const t = Date.now() - startT;
        if (!an) { if (t > 7000) stopRec('7 s, sans détecteur'); return; }
        if (buf) { an.getFloatTimeDomainData(buf); let s2 = 0; for (let i = 0; i < buf.length; i++) s2 += buf[i] * buf[i]; feed(t, Math.sqrt(s2 / buf.length)); }
        else if (t > 6500 && !spoke) stopRec('6 s sans voix');
      }, 50);
    };
    primeAudio();
    const begin = useWk => {
      if (done || sess !== me) return;
      startMeter(useWk);
      hard = setTimeout(() => stopRec('12 s'), 12000);
      if (window.PVMUS) PVMUS.duck(true); try { mr.start(); } catch (e) { mlog('démarrage refusé ' + (e && e.name)); fail('audio-capture'); }
    };
    if (primeAudio.wk) Promise.race([primeAudio.wk, new Promise(r => setTimeout(() => r(false), 600))]).then(ok => begin(!!ok)); else begin(false);
  };
  go();
}
/* le micro : ElevenLabs si possible, sinon la reconnaissance du navigateur */
function listen(onInterim, onFinal, onError, onEnd, early, o) {
  if (useEL()) return listenEL(onInterim, onFinal, onError, onEnd, early, o);
  document.body.classList.remove('micel');
  return listenNav(onInterim, onFinal, onError, onEnd, early, o);
}
const NUM = {
  en: { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve', 15: 'fifteen', 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 100: 'hundred' },
  pl: { 1: 'jeden', 2: 'dwa', 3: 'trzy', 4: 'cztery', 5: 'piec', 6: 'szesc', 7: 'siedem', 8: 'osiem', 9: 'dziewiec', 10: 'dziesiec', 15: 'pietnascie', 20: 'dwadziescia', 30: 'trzydziesci', 50: 'piecdziesiat', 100: 'sto' } };
const EXP = { heres: 'here is', thats: 'that is', its: 'it is', whats: 'what is', id: 'i would', ill: 'i will', im: 'i am', wanna: 'want to', gonna: 'going to', thanx: 'thanks', ok: 'okay', o: 'oh' };
function norm(s) {
  return s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’']s\b/g, ' is').replace(/[’']ll\b/g, ' will').replace(/[’']d\b/g, ' would').replace(/[’']m\b/g, ' am').replace(/n[’']t\b/g, ' not')
    .replace(/£\s?(\d+)(?:[.,](\d+))?/g, (m, a, b) => ' ' + a + ' pounds ' + (b || '')).replace(/£/g, ' ').replace(/(\d+)[.,](\d+)/g, '$1 $2').replace(/'/g, '').replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/).filter(Boolean).flatMap(w => (EXP[w] || w).split(' ')).map(w => NUM[T][w] || (w === 'zl' ? 'zlotych' : w));
}
function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
/* deux mots « pareils » : identiques, même début (pluriels, déclinaisons polonaises), ou une à deux lettres de différence (accent, mauvaise reconnaissance) */
const stem = w => T === 'en' ? w.replace(/(es|s)$/, '') : w;
/* terminaisons anglaises (indulgence, 28/11) : « I'm trying » vaut « I try », « tried », « tries » aussi ; « baked » = « bake » */
const stemEn = w => { if (w.length < 4) return w; let r = w.replace(/ies$|ied$/, 'y').replace(/(ing|ed)$/, '').replace(/(es|s)$/, ''); if (/([b-df-hj-np-tv-z])\1$/.test(r) && r.length > 3) r = r.slice(0, -1); return r.length >= 2 ? r : w; };
/* homophones fréquents de la reconnaissance (« to croissants ») */
const HOMO = { en: { to: 'two', too: 'two', for: 'four', fore: 'four', won: 'one', ate: 'eight', there: 'their', theyre: 'their', no: 'know', right: 'write', by: 'bye', buy: 'bye', hear: 'here', pair: 'pear', pare: 'pear', flour: 'flower', whether: 'weather', sea: 'see', meat: 'meet', sun: 'son', wood: 'would', ya: 'you', yeah: 'yes', yep: 'yes', nope: 'no', sure: 'course', certainly: 'course', thanks: 'thank', cheers: 'thank', hi: 'hello', hey: 'hello' }, pl: {} };
/* son approximatif d'un mot anglais : rattrape l'accent et les erreurs de reconnaissance (« for »/« four », « sink »/« think »).
   On garde la première lettre, on enlève les voyelles et les h, on rapproche les consonnes qui sonnent pareil. */
function snd(w) {
  if (T !== 'en' || w.length < 3) return w;
  const s = w.replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/ph/g, 'f').replace(/th/g, 't').replace(/ck/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/[cq]/g, 'k')
    .replace(/x/g, 'ks').replace(/z/g, 's').replace(/dg/g, 'j').replace(/gh/g, '').replace(/h/g, '').replace(/(.)\1+/g, '$1');
  return s[0] + s.slice(1).replace(/[aeiouyw]+/g, '');
}
let strictPron = false;
function same(a, b, loose) {
  const h = HOMO[T] || {};
  if (a === b || stem(a) === stem(b) || h[a] === b || h[b] === a || (h[a] && h[a] === h[b])) return true;
  if (loose && T === 'en' && !strictPron && (a.length >= 4 || b.length >= 4) && stemEn(a) === stemEn(b)) return true;
  if (strictPron) { const L = Math.max(a.length, b.length); return L >= 6 && lev(a, b) <= 1; }
  const n = Math.min(a.length, b.length);
  if (n >= 5 && a.slice(0, 5) === b.slice(0, 5)) return true;
  if (n >= 4 && T === 'pl' && a.slice(0, 4) === b.slice(0, 4) && Math.abs(a.length - b.length) <= 3) return true;
  const L = Math.max(a.length, b.length);
  if (L >= 4 && lev(a, b) <= (L >= 8 ? 2 : 1)) return true;
  /* en conversation, on est plus indulgent : même son à peu près */
  if (loose && T === 'en' && n >= 3) { const x = snd(stem(a)), y = snd(stem(b)); if (x.length >= 2 && (x === y || (x.length >= 3 && lev(x, y) <= 1 && x[0] === y[0]))) return true; }
  return false;
}
/* petits mots qui comptent peu : on peut les avaler sans rater sa réponse */
const LIGHT = { en: new Set('a an the is am are to of and i you it please oh so well um uh can could have want would may do does did get got'.split(' ')), pl: new Set('i w z na to jest sie a no prosze poprosze chce chcialbym chcialabym mnie'.split(' ')) /* (11/12) politesses : pas des mots en trop */ };
/* les prénoms des habitants (« hello Rosa ») ne sont jamais des mots « en trop » */
if (typeof PV !== 'undefined' && PV.NPCS) Object.values(PV.NPCS).forEach(n => { const w = (n.name || '').toLowerCase(); if (w) { LIGHT.en.add(w); LIGHT.pl.add(w); } });
['tom', 'rosa', 'leo', 'maya', 'sam'].forEach(w => LIGHT.en.add(w));
/* un mot attendu est-il dans ce qui a été entendu ? (aussi coupé en deux : « bag it » pour « baguette ») */
function findW(a, w, used, loose) {
  let i = a.findIndex((x, j) => !used.has(j) && same(x, w, loose));
  if (i < 0 && w.length >= 5) { i = a.findIndex((x, j) => j + 1 < a.length && !used.has(j) && !used.has(j + 1) && same(x + a[j + 1], w, loose)); if (i >= 0) used.add(i + 1); }
  if (i >= 0) used.add(i);
  return i >= 0;
}
function score(said, opt, loose, det) {
  const a = Array.isArray(said) ? said : norm(said), b = norm(opt); if (!a.length || !b.length) return 0;
  const lt = w => LIGHT[T] && LIGHT[T].has(w), wt = w => lt(w) ? .35 : 1;
  let got = 0, all = 0, mc = 0; const used = new Set();
  b.forEach(w => { all += wt(w); if (findW(a, w, used, loose)) { got += wt(w); if (!lt(w)) mc++; } });
  const rest = a.filter((x, j) => !used.has(j)), extra = rest.reduce((s, w) => s + wt(w), 0);
  /* mots importants entendus en trop (« good MORNING » n'est pas « good night ») */
  if (det) { det.mc = mc; det.ex = rest.filter(w => !lt(w) && !b.some(x => same(w, x, loose))).length; det.nc = b.filter(w => !lt(w)).length; }
  return got / all * .8 + got / (got + extra || 1) * .2;
}
/* meilleure réponse parmi les variantes entendues.
   Les mots propres à chaque réponse (« five » contre « four », « yes » contre « not ») comptent presque autant que la phrase entière :
   un débutant qui avale la moitié de la phrase mais dit le bon mot est compris. */
function bestOpt(alts, opts) {
  const ST = o => o.say || o.t; /* (07/12) un geste peut se dire en polonais (o.say) */
  const content = o => [...new Set(norm(ST(o)).filter(w => !(LIGHT[T] && LIGHT[T].has(w))))];
  const W = opts.map(content);
  const uniq = W.map((ws, i) => ws.filter(w => !W.some((o, j) => j !== i && o.some(x => same(x, w)))));
  const R = opts.map(o => ({ o, s: 0, base: 0, d: 0, heard: '' }));
  /* mots collés par la reconnaissance (« goodnight » pour « good night ») : on les recoupe */
  const pairs = {}; opts.forEach(o => { const b = norm(ST(o)); for (let k = 0; k + 1 < b.length; k++) pairs[b[k] + b[k + 1]] = [b[k], b[k + 1]]; });
  alts.forEach(t => {
    const a = norm(t).flatMap(w => pairs[w] || [w]); if (!a.length) return;
    opts.forEach((o, i) => {
      const det = {}, base = score(a, ST(o), true, det), u = uniq[i];
      const d = u.length ? u.filter(w => findW(a, w, new Set(), true)).length / u.length : base;
      const s = base * .55 + d * .45;
      if (s > R[i].s) Object.assign(R[i], { s, base, d, heard: t, mc: det.mc, ex: det.ex, nc: det.nc });
    });
  });
  const rk = R.slice().sort((x, y) => y.s - x.s);
  let b = rk[0] || { s: 0 }, sec = rk[1] || { s: 0, d: 0 };
  const out = (x, sure) => ({ best: x.o || null, bs: x.s, gap: x.s - ((rk.find(y => y !== x) || { s: 0 }).s), heard: x.heard || alts[0] || '', sure: !!(sure && x.o), ranked: rk });
  /* une seule réponse possible (« Hello! ») : sûr dès que la plupart de ses mots importants sont là (60 %), quels que soient les mots en plus ;
     une réponse faite seulement de petits mots (« Got it! ») : sûre dès que la moitié est entendue (avant : jamais sûre) */
  if (opts.length === 1) return out(b, b.nc > 0 ? b.mc >= Math.max(1, Math.ceil(b.nc * .6)) : b.base >= .5);
  /* réponse « piège » (avec conseil) : seulement si elle est dite presque exactement ; sinon on prend la meilleure réponse correcte
     si ses mots importants sont là (« yes I like flowers » = « Yes, I love flowers! », pas le piège « Yes, I like. ») */
  if (b.o && b.o.tip && !(b.ex === 0 && b.base >= .9)) {
    const g = rk.find(x => x.o && !x.o.tip);
    return out(g || b, !!g && g.mc >= 2 && g.d > 0 && g.mc >= g.ex);
  }
  /* sûr : nettement devant, ou ses mots à elle entendus et aucun mot propre aux autres */
  /* (28/11 : un peu plus indulgent, les petites fautes ne doivent pas frustrer) */
  /* (11/12) polonais (débutants, réponses d'un ou deux mots) : « Jeden rogalik proszę » pour « Rogalik. » était refusé (« jeden » = mot en trop) ;
     on accepte quand tous les mots propres à la réponse sont entendus, aucun de ceux des autres, avec une nette avance */
  const sure = !!b.o && (b.mc > b.ex || (b.nc === 0 && b.base >= .6) || (T === 'pl' && b.d === 1 && sec.d === 0 && b.s - sec.s >= .3)) && ((b.s >= .45 && b.s - sec.s >= .1) || (b.d > 0 && sec.d === 0 && b.base >= .3 && b.s - sec.s >= .08));
  return out(b, sure);
}
/* prononciation d'un mot ou d'une phrase seule */
function pronScore(alts, target) {
  strictPron = true; try { return pronScore0(alts, target); } finally { strictPron = false; }
}
function pronScore0(alts, target) {
  let best = 0, heard = alts[0] || '';
  const tw = target.split(' ');
  alts.forEach(a => {
    const nw = norm(a), n = nw.join(' ');
    let s = (' ' + n + ' ').includes(' ' + target + ' ') ? 1 : 1 - lev(n, target) / Math.max(n.length, target.length, 1);
    /* un mot seul : juste s'il est entendu tel quel (ou presque, pour les mots longs) ; un mot voisin (« take » pour « cake ») reste « presque » */
    if (tw.length === 1) s = Math.max(...nw.map(w => same(w, target) ? 1 : (1 - lev(w, target) / Math.max(w.length, target.length)) * .7), 0);
    /* le mot attendu dit au milieu d'autres mots (« a croissant please ») */
    s = Math.max(s, score(a, target));
    if (s > best) { best = s; heard = a; }
  });
  return { best, heard };
}
function micError(err, out) {
  out.textContent = err === 'unsupported' ? U.noMic : (err === 'service-not-allowed' && IOS) ? U.micSiri : (err === 'not-allowed' || err === 'service-not-allowed') ? fill(U.micDenied, { b: (!$('dlg').classList.contains('hidden') && $('dWho').textContent) || S.baker })
    : err === 'audio-capture' ? U.micBusy : err === 'network' ? U.micNet : err === 'quota' ? (U.micQuota || U.notUnderstood) : U.notUnderstood;
}

/* ---------- progression ---------- */
const blankLang = () => ({ found: [], cards: {}, pron: {}, missions: 0, stories: {}, met: {}, firstWin: 0, friend: {}, coll: {}, quest: null, talked: {} });
function normalizeP(d) {
  d = d || {};
  const p = Object.assign({ pseudo: '', ui, t: 'en', xp: 0, streak: 0, lastDay: '', dailyXp: 0, dailyDay: '', spoken: 0, goal: 15, secToday: 0, secDay: '', month: '', monthXp: 0, quizDay: '', quizRes: '', quizPick: '' }, d);
  p.L = { en: Object.assign(blankLang(), (d.L || {}).en), pl: Object.assign(blankLang(), (d.L || {}).pl), es: Object.assign(blankLang(), (d.L || {}).es) /* (07/12) essai Mexique */, it: Object.assign(blankLang(), (d.L || {}).it) /* (08/12) essai Florence */ };
  return p;
}
const levelOf = xp => { let i = 0; PV.LEVELS.forEach((t, k) => { if (xp >= t) i = k; }); return i; };
let saveH = null;
function save(now) {
  if (ONLINE) return;
  clearTimeout(saveH);
  const run = async () => {
    store.set('pv_guest', P);
    if (SB && user) {
      const r1 = await SB.from('progress').upsert({ user_id: user.id, data: P, updated_at: new Date().toISOString() });
      if (r1.error) console.warn(r1.error);
      const r2 = await SB.from('scores').upsert({ user_id: user.id, pseudo: (P.pseudo || 'Anonyme').slice(0, 24), month: P.month, xp: P.monthXp, updated_at: new Date().toISOString() });
      if (r2.error) console.warn(r2.error);
      /* la semaine : une ligne de plus (clé user_id + month) ; si la table n'a pas cette clé, on arrête sans rien écraser */
      if (!weekBroken && P.week) { const r3 = await SB.from('scores').upsert({ user_id: user.id, pseudo: (P.pseudo || 'Anonyme').slice(0, 24), month: P.week, xp: P.weekXp || 0, updated_at: new Date().toISOString() }, { onConflict: 'user_id,month' }); if (r3.error) { weekBroken = true; console.warn('classement de la semaine', r3.error.message); } }
    }
  };
  if (now) return run();
  saveH = setTimeout(run, 1200);
}
function touchDay() {
  const t = today(), yd = ymd(new Date(Date.now() - 864e5));
  if (P.lastDay !== t) { P.streak = P.lastDay === yd ? P.streak + 1 : 1; P.lastDay = t; }
  if (P.dailyDay !== t) { P.dailyXp = 0; P.dailyDay = t; }
  if (P.secDay !== t) { P.secToday = 0; P.secDay = t; }
  if (P.month !== monthKey()) { P.month = monthKey(); P.monthXp = 0; }
  if (P.week !== weekKey()) { P.week = weekKey(); P.weekXp = 0; }
}
function addXP(n, msg) {
  const before = levelOf(P.xp);
  P.xp += n; P.dailyXp += n; P.monthXp += n; P.weekXp = (P.weekXp || 0) + n; xpSession += n;
  const after = levelOf(P.xp);
  if (msg) toast(msg);
  if (after > before) setTimeout(() => toast(fill(U.levelUp, { l: U.levelNames[after] })), msg ? 1600 : 0);
  updHud(); if (tab === 'progress') renderProgress();
  save();
}
function updHud() {
  const lv = levelOf(P.xp), lo = PV.LEVELS[lv], hi = PV.LEVELS[lv + 1];
  $('ring').style.setProperty('--p', hi ? Math.round((P.xp - lo) / (hi - lo) * 100) : 100);
  $('av').textContent = ((P.pseudo || U.levelNames[lv])[0] || '?').toUpperCase();
  $('lvlTxt').textContent = U.level + ' ' + (lv + 1) + (myRank ? ' · 🏆 ' + fill(U.rankShort || '{n}e', { n: myRank }) : '');
  $('stN').textContent = P.streak;
  const min = Math.floor(P.secToday / 60);
  $('goalTxt').textContent = Math.min(min, P.goal) + '/' + P.goal + ' ' + U.minUnit;
  $('goalRing').style.setProperty('--p', Math.min(100, Math.round(P.secToday / (P.goal * 60) * 100)));
  const due = dueCount(); $('dueBadge').textContent = due; $('dueBadge').classList.toggle('hidden', !due);
}
function updMission() {
  const n = L.found.length; $('fc').textContent = n + '/' + IDS.length; $('fb').style.width = Math.min(100, n / IDS.length * 100) + '%';
  const t = Object.assign({ town: L.found.filter(id => TOWN.has(id)).length >= 6 }, tasks);
  let done = 0;
  document.querySelectorAll('.tasks li').forEach(li => { const d = !!t[li.dataset.t]; li.classList.toggle('done', d); if (d) done++; });
  $('misN').textContent = done + '/4';
  const q = questToday(), qb = $('questBox');
  if (qb) { qb.classList.toggle('hidden', !q); if (q) { qb.classList.toggle('done', !!L.quest.done); $('questWho').textContent = U.questTitle + ' · ' + PV.NPCS[q.giver].name; $('questTxt').textContent = L.quest.told || L.quest.done ? questHint() : fill(U.questFrom, { n: PV.NPCS[q.giver].name }); $('questOk').textContent = L.quest.done ? U.questOk : ''; } }
  const cId = { gb: 'unicorn', pl: 'dwarf' }[country()], cr = $('collRow');
  if (cr) { cr.classList.toggle('hidden', !cId); if (cId) { $('collName').textContent = U.collTitle + ' · ' + W[cId][T]; $('collN').textContent = Object.keys(L.coll).filter(c => c.startsWith(cId)).length + '/' + (PV.COLLECT[cId] || 5); } }
}
/* minutes actives, pour l'objectif du jour */
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true }));
setInterval(() => {
  if (!P || !started || document.hidden || Date.now() - lastAct > 90000) return;
  touchDay(); const before = P.secToday; P.secToday += 15;
  if (before < P.goal * 60 && P.secToday >= P.goal * 60) addXP(20, U.goalDone); else { updHud(); save(); }
  if (tab === 'progress' && $('bigRing')) renderProgress();
}, 15000);

/* ---------- accueil sans compte ---------- */
let onbT = /[?&]pays=pl\b/.test(location.search) ? 'pl' : 'en'; /* (11/12) lien ?pays=pl : la carte « Polonais » déjà choisie (sinon on apprenait l'anglais dans le décor de Wrocław) */
function renderOnb() {
  applyUI();
  if (ui === 'pl' && onbT === 'pl') onbT = 'en';
  document.querySelectorAll('.learnCard').forEach(b => {
    const t = b.dataset.t; b.querySelector('.ln').textContent = (t === 'en' ? '🇬🇧 ' : t === 'pl' ? '🇵🇱 ' : '') + U.learnLangs[t]; b.querySelector('small').textContent = U.learnSub[t];
    b.disabled = (t === 'pl' && ui === 'pl'); b.classList.toggle('on', t === onbT);
  });
}
/* (29/11) six langues d'interface : une liste déroulante (les boutons ne tenaient plus) */
if ($('uiSel')) $('uiSel').onchange = () => { ui = $('uiSel').value; store.set('pv_ui', ui); store.set('pv_ui_pick', '1'); renderOnb(); };
document.querySelectorAll('.learnCard').forEach(b => b.onclick = () => { onbT = b.dataset.t; if (!store.get('pv_ui_pick')) { ui = store.get('pv_ui') || 'en'; /* (11/12) anglais par défaut */ if ($('uiSel')) $('uiSel').value = ui; } /* (04/12) apprendre le polonais : l'interface passe en anglais */ renderOnb(); });
$('onbGo').onclick = () => { P = normalizeP({ ui, t: onbT }); save(true); start(); };
$('onbLogin').onclick = () => openAuth('login');

/* ---------- compte facultatif ---------- */
let mode = 'signup';
function openAuth(m) { mode = m; authMsg(''); renderAuth(); $('authOv').classList.remove('hidden'); }
function renderAuth() {
  document.querySelectorAll('#authForm .su').forEach(e => e.classList.toggle('hidden', mode === 'login'));
  $('authTitle').textContent = mode === 'login' ? U.loginTitle : U.signupTitle;
  $('authWhy').classList.toggle('hidden', mode === 'login');
  $('authBtn').textContent = mode === 'login' ? U.login : U.create;
  $('authSwitch').textContent = mode === 'login' ? U.noAcc : U.haveAcc;
  $('aPass').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
  if (P && P.pseudo && !$('aPseudo').value) $('aPseudo').value = P.pseudo;
}
function authMsg(t, ok) { const m = $('authMsg'); m.textContent = t; m.classList.toggle('ok', !!ok); m.classList.toggle('hidden', !t); }
$('authClose').onclick = () => $('authOv').classList.add('hidden');
$('authSwitch').onclick = () => { mode = mode === 'login' ? 'signup' : 'login'; authMsg(''); renderAuth(); };
$('authForm').onsubmit = async e => {
  e.preventDefault(); authMsg('');
  if (!SB) { authMsg(U.errGeneric + 'offline'); return; }
  const email = $('aEmail').value.trim(), pass = $('aPass').value, pseudo = $('aPseudo').value.trim();
  if (!email || pass.length < 6 || (mode === 'signup' && !pseudo)) { authMsg(U.errFields); return; }
  const btn = $('authBtn'); btn.disabled = true;
  try {
    const before = P ? P.ui + P.t : '';
    if (mode === 'signup') {
      const { data, error } = await SB.auth.signUp({ email, password: pass, options: { data: { pseudo } } });
      if (error) throw error;
      if (!data.session) { authMsg(U.checkMail, true); mode = 'login'; renderAuth(); return; }
      user = data.user; if (!P) P = normalizeP({ ui, t: onbT }); P.pseudo = pseudo;
    } else {
      const { data, error } = await SB.auth.signInWithPassword({ email, password: pass });
      if (error) throw error;
      user = data.user;
      const row = await SB.from('progress').select('data').eq('user_id', user.id).maybeSingle();
      if (row.data && row.data.data) P = normalizeP(row.data.data);
      else { if (!P) P = normalizeP({ ui, t: onbT }); if (!P.pseudo) P.pseudo = (user.user_metadata || {}).pseudo || ''; }
    }
    await save(true);
    $('authOv').classList.add('hidden');
    if (started && before && before !== P.ui + P.t) { location.reload(); return; }
    if (!started) start();
    else { toast(U.accSaved); updHud(); updMission(); renderDeck(); if (tab === 'progress') renderProgress(); }
  } catch (err) { authMsg(U.errGeneric + (err.message || err)); }
  finally { btn.disabled = false; }
};

async function boot() {
  applyUI();
  if (SB) {
    try {
      const { data } = await SB.auth.getSession();
      if (data.session) {
        user = data.session.user;
        const row = await SB.from('progress').select('data').eq('user_id', user.id).maybeSingle();
        P = normalizeP((row.data && row.data.data) || store.get('pv_guest'));
        return start();
      }
    } catch (e) { console.warn(e); }
  }
  const g = store.get('pv_guest');
  if (g) { P = normalizeP(g); return start(); }
  if (ONLINE) { P = normalizeP({ ui, t: 'en' }); return start(); } /* (30/11) place en ligne : rien n'est enregistré, donc pas d'accueil à chaque visite */
  renderOnb(); $('onb').classList.remove('hidden');
}

/* ---------- démarrage ---------- */
function start() {
  /* (07/12) essai « espagnol à Coyoacán » : seulement avec ?mexico dans l'adresse ; sans lui on revient à l'anglais */
  if (/[?&]mexico\b/.test(location.search)) { if (P.t !== 'es') P._t0 = P.t; P.t = 'es'; } else if (P.t === 'es') { P.t = P._t0 || 'en'; }
  /* (08/12) essai « Il registro » (italien, niveau intermédiaire) : seulement avec ?italia */
  if (/[?&]italia\b/.test(location.search)) { if (P.t !== 'it') P._t0 = P.t; P.t = 'it'; } else if (P.t === 'it') { P.t = P._t0 || 'en'; }
  /* (11/12) le lien ?pays=pl ouvre la version polonaise même avec une partie d'anglais déjà commencée (sinon : l'histoire d'Édimbourg dans le décor de Wrocław) ; la progression en anglais est gardée */
  if (/[?&]pays=pl\b/.test(location.search) && P.t !== 'pl' && P.ui !== 'pl') P.t = 'pl';
  if (P.t === 'pl' && !UI_PICKED && P.ui !== 'en') P.ui = 'en'; /* (04/12) ceux qui apprennent le polonais parlent anglais : interface en anglais, sauf choix explicite */
  ui = P.ui; T = (P.ui === 'pl' && P.t === 'pl') ? 'en' : P.t; P.t = T; store.set('pv_ui', ui); /* (03/12) version polonaise de nouveau là (on ne peut pas apprendre sa propre langue) */
  S = PV.SCENE[T]; D = PV.DLG[T]; L = P.L[T]; pickVoice(); loadVox();
  touchDay(); applyUI(); save();
  $('onb').classList.add('hidden');
  ['hud', 'nav'].forEach(id => $(id).classList.remove('hidden'));
  $('dWho').textContent = S.baker;
  setPlaceUI();
  if (!micOK()) $('dMic').disabled = true;
  updHud(); updMission(); renderDeck(); renderMap();
  if (!started && window.THREE && window.buildTown) {
    /* (29/11) les lieux des missions montrent toujours leur nom (avant : « ? » tant que le mot n'était pas appris) */
    const H = { palette: palette(), country: country(), label: id => (L.found.includes(id) || PLACE_TAGS.has(id)) && W[id] ? W[id][T] : '?',
      pick: (id, obj) => { if (tab !== 'town' || place !== 'town') return; if (id === 'npc:passerby') greetPasserby(obj); else if (id.startsWith('npc:')) openNpc(id.slice(4)); else if (window.PVStory && PVStory.obj(id, obj)) { /* l'histoire répond */ } else if (!OBJ_ON && !OBJ_KEEP.has(id) && !(obj && obj.userData && obj.userData.collect) && !questTarget(id)) { /* (11/12) l'objet cherché pour la demande du jour (kiosque de Leo…) restait muet : demande impossible à finir */ /* (07/12) les figurines à collectionner (krasnale, licornes) restaient muettes au toucher */ /* objets non touchables pour l'instant (28/11) */ } else { showWord(id); const cid = obj && obj.userData && obj.userData.collect; if (cid) setTimeout(() => collect(id, cid), 900); setTimeout(() => questProgress('find', id), cid ? 2200 : 1100); } },
      active: () => place === 'town' && tab === 'town' && !document.hidden, /* (03/12) onglets Histoires, Mots, Progrès : page opaque par-dessus, inutile de dessiner la ville derrière */
      /* (29/11) les chats : caresser (toujours), nourrir (une fois par jour et par chat) ; chaque geste fait dire une petite phrase */
      /* (29/11) trois pièces par terre chaque jour (mêmes places toute la journée) ; ramassées = une livre dans l'histoire, de l'XP sinon */
      coins: () => ({ day: today(), got: L.coinDay === today() ? (L.coinGot || []) : [] }),
      coin: i => { PVSFX('coin'); if (L.coinDay !== today()) { L.coinDay = today(); L.coinGot = []; } L.coinGot.push(i); save(); if (!(window.PVStory && PVStory.coin && PVStory.coin())) { addXP(3); say(T === 'pl' ? 'Moneta!' : 'A coin!', { who: 'me' }); } },
      catLabels: () => ({ pet: U.catPet, feed: U.catFeed, adopt: U.catAdopt }),
      /* (29/11) adopter un chat : il te suit ; sa pâtée s'achète à la boutique de souvenirs (une boîte par jour) */
      myCat: () => L.myCat && L.myCat.id,
      catInfo: id => { const mine = !!(L.myCat && L.myCat.id === id); return { mine, name: mine ? L.myCat.name : '', food: L.catFood || 0, canAdopt: !L.myCat && id !== 'cat0' }; },
      catAct: (id, kind) => {
        L.cats = L.cats || {};
        const lines = T === 'pl' ? { pet: ['Dobry kotek!', U.catPetTr], feed: ['Proszę, kotku!', U.catFeedTr], full: ['Już jadłeś dzisiaj!', U.catFullTr] }
          : { pet: ['Good kitty!', U.catPetTr], feed: ['Here you are, kitty!', U.catFeedTr], full: ['You already ate today!', U.catFullTr] };
        const mine = !!(L.myCat && L.myCat.id === id), nm = mine ? L.myCat.name : '';
        if (kind === 'adopt') { adoptCard(id); return false; }
        if (kind === 'feed' && L.cats[id] === today()) { PVSFX('no'); say(lines.full[0], { who: 'me' }); toast('« ' + lines.full[0] + ' » — ' + lines.full[1]); return false; }
        if (kind === 'feed' && mine) {
          /* ton chat mange sa pâtée ; sans pâtée (et si l'argent existe dans ta partie), on te dit où en acheter */
          const story = window.PVStory && L.story && !L.story.off && L.story.has && L.story.has.paid;
          if (!(L.catFood > 0) && story) { PVSFX('meow'); toast(CAT_TXT().noFood.replace('{n}', nm)); return false; }
          if (L.catFood > 0) { L.catFood--; addXP(10); } else addXP(5);
          L.cats[id] = today(); save(); PVSFX('ok'); const l = [CAT_TXT().feedMine[0].replace('{n}', nm), CAT_TXT().feedMine[1].replace('{n}', nm)]; say(l[0], { who: 'me' }); toast('« ' + l[0] + ' » — ' + l[1]); return true;
        }
        if (kind === 'feed') { L.cats[id] = today(); addXP(5); save(); PVSFX('ok'); }
        if (kind === 'pet') PVSFX('purr');
        const l = mine && kind === 'pet' ? [CAT_TXT().petMine[0].replace('{n}', nm), CAT_TXT().petMine[1].replace('{n}', nm)] : lines[kind]; say(l[0], { who: 'me' }); toast('« ' + l[0] + ' » — ' + l[1]); return true;
      } };
    if (P.items && P.items.rose) PVClay.playerLook.rose = true;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (window.PVStory && PVStory.applyLook) PVStory.applyLook(false); town = window.buildTown(H); refreshMarkers(); if (PVNet) setTimeout(() => PVNet.start(), 800); updTime(); setTimeout(maybeReview, 9000); const stOn = !!(window.PVStory && PVStory.boot()); if (!stOn && !L.found.some(id => TOWN.has(id))) showIntro('town'); if (!store.get('pv_help') && !stOn) setTimeout(() => helpShow(true), 1200); /* (10/12) plus de « Comment jouer » par-dessus le début de l'histoire (il cachait la valise et la carte de départ) */ if (L.firstWin || L.found.length) { L.firstWin = 1; setTimeout(announceQuest, 2500); } });
  }
  started = true;
}
function showIntro(kind) { if (ONLINE) return; /* (30/11) pas de tutoriel sur la place en ligne */
  const t = kind === 'town';
  $('introTitleTxt').textContent = t ? U.townIntroTitle : U.introTitle;
  $('shopName').textContent = t ? CV().c : ''; /* (30/11) le nom de la ville (Edinburgh), plus « Petite Ville » écrit en dur */
  $('introText').textContent = fill(t ? U.townIntroText : U.introText, { l: PV.IN_LANG[ui][T], b: S.baker });
  $('step1').textContent = t ? U.tstep1 : U.step1; $('step2').textContent = t ? U.tstep2 : U.step2;
  $('step3').textContent = fill(t ? U.tstep3 : U.step3, { b: S.baker });
  $('intro').classList.remove('hidden');
}
$('enter').onclick = () => { $('intro').classList.add('hidden'); if (place === 'town' && !L.firstWin) firstWin(); else say(T === 'pl' ? 'Dzień dobry!' : 'Hello!', { who: 'passerby' }); };

/* ---------- la place et la boulangerie ---------- */
function setPlaceUI() {
  if (window.PVMUS) setTimeout(() => PVMUS.refresh(), 0);
  const inB = place === 'bakery'; document.body.classList.toggle('inBakery', inB);
  $('timeBtn').classList.toggle('hidden', inB); if (inB) timePop(false);
  /* (29/11) on ne voyait pas que ce bouton ouvre la carte ; sur téléphone, l'icône seule (tout tient sur une ligne) */
  $('placeName').innerHTML = ''; $('placeName').append(el('span', 'ic', inB ? '←' : '🗺️'), el('span', 'lbl', ' ' + (inB ? U.backToSquare : (U.mapTip || U.placeSquare)))); $('placeBtn').classList.toggle('mapMode', !inB);
  $('ct').classList.toggle('hidden', inB); $('c').classList.toggle('hidden', !inB);
  $('photoBtn').classList.toggle('hidden', inB); $('exitBtn').classList.toggle('hidden', !inB);
}
/* (30/11) fondu crème quand on entre ou qu'on sort : le changement de lieu ne se fait plus d'un coup */
let veilBusy = false;
/* msg : un message et une petite animation (en CSS, elle tourne même pendant que la page construit), et le voile ne se lève
   qu'après les premières images de la nouvelle scène (01/12 : à la première entrée dans la boulangerie, le fondu restait blanc) */
function veil(fn, msg) {
  let v = $('veil'); if (!v) { v = el('div'); v.id = 'veil'; document.body.appendChild(v); }
  if (veilBusy) return; if (!msg && matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { fn(); return; }
  v.innerHTML = msg ? '<div class="vIn"><span class="vIco" aria-hidden="true">🥐</span><p></p><i class="vDots" aria-hidden="true"><b></b><b></b><b></b></i></div>' : '';
  if (msg) v.querySelector('p').textContent = msg;
  veilBusy = true; v.classList.toggle('msg', !!msg); v.classList.add('on');
  const off = () => { v.classList.remove('on'); veilBusy = false; };
  setTimeout(() => {
    const t0 = Date.now();
    try { fn(); } finally {
      if (msg) requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(off, Math.max(200, 900 - (Date.now() - t0))))));
      else setTimeout(off, 80);
    }
  }, msg ? 450 : 240);
}
function enterBakery() { veil(enterBakeryNow, !bakeryBuilt && window.THREE ? (U.bakeryOpening || 'La boulangerie ouvre ses portes…') : null); }
function enterBakeryNow() {
  PVSFX('door');
  /* (30/11) la première fois (hors du travail du chapitre 1) : où sont les histoires */
  setTimeout(() => { const sw = L.story && !L.story.off && L.story.step === 'work'; if (!L.bookTip && !sw && place === 'bakery') { L.bookTip = 1; save(); toast(U.bookTip || '📖'); } }, 2600);
  place = 'bakery'; show(null); setPlaceUI();
  if (!bakeryBuilt && window.THREE) {
    bakeryBuilt = true;
    const H = { board: S.board, open: S.open, flour: S.flour, pal: (PV.PALS || {})[palette()],
      label: id => L.found.includes(id) ? W[id][T] : '?', found: id => L.found.includes(id), objOn: OBJ_ON,
      pick: id => { if (tab !== 'town' || place !== 'bakery') return; if (id === 'book') { openStories(); return; } if (id === 'baker' || id === 'till') /* (30/11) la caisse : on paie chez Tom */ { if (!(window.PVStory && PVStory.bakerTalk && PVStory.bakerTalk())) openDlg(); } else if (OBJ_ON) showWord(id); },
      busy: () => toast(U.busyJob || 'Pas maintenant : les clients attendent !'),
      bubble: () => !tasks.pay, active: () => place === 'bakery' && tab === 'town' && !document.hidden, exit: () => { if (place === 'bakery') exitBakery(); } };
    window.buildScene(H);
  }
  if (window.PVBakery && PVBakery.reset) PVBakery.reset();
  if (!(window.PVStory && PVStory.place('bakery')) && !L.found.some(id => !TOWN.has(id))) showIntro('bakery');
  say(T === 'pl' ? 'Dzień dobry!' : 'Hello!', { who: 'passerby' });
}
function exitBakery() { veil(exitBakeryNow); }
function exitBakeryNow() { place = 'town'; show(null); if (town) town.placeAtBakery(); setPlaceUI(); }


/* ---------- (30/11) place en ligne (essai) : ?enligne ----------
   Une place à part, sans l'histoire et sans rien enregistrer. On y voit les autres joueurs (Supabase Realtime : « présence » pour
   savoir qui est là, « broadcast » pour les déplacements, 3 par seconde au plus et seulement quand on bouge), on leur fait coucou et
   on leur parle avec des phrases anglaises toutes prêtes (pas de texte libre : rien à modérer). */
const NET_PH = [["Hello!", {"fr": "Bonjour !", "es": "¡Hola!", "pt": "Olá!", "it": "Ciao!", "de": "Hallo!", "pl": "Cześć!"}],
  ["Hi! How are you?", {"fr": "Salut ! Ça va ?", "es": "¡Hola! ¿Qué tal?", "pt": "Oi! Tudo bem?", "it": "Ciao! Come stai?", "de": "Hallo! Wie geht's?", "pl": "Cześć! Jak się masz?"}],
  ["I'm fine, thanks! And you?", {"fr": "Ça va bien, merci ! Et toi ?", "es": "Bien, ¡gracias! ¿Y tú?", "pt": "Tudo bem, obrigado! E você?", "it": "Bene, grazie! E tu?", "de": "Gut, danke! Und dir?", "pl": "Dobrze, dzięki! A ty?"}],
  ["What's your name?", {"fr": "Comment tu t'appelles ?", "es": "¿Cómo te llamas?", "pt": "Como você se chama?", "it": "Come ti chiami?", "de": "Wie heißt du?", "pl": "Jak masz na imię?"}],
  ["My name is {name}.", {"fr": "Je m'appelle {name}.", "es": "Me llamo {name}.", "pt": "Meu nome é {name}.", "it": "Mi chiamo {name}.", "de": "Ich heiße {name}.", "pl": "Mam na imię {name}."}],
  ["Nice to meet you!", {"fr": "Enchanté(e) !", "es": "¡Encantado/a!", "pt": "Prazer em conhecer!", "it": "Piacere!", "de": "Freut mich!", "pl": "Miło cię poznać!"}],
  ["Where are you from?", {"fr": "Tu viens d'où ?", "es": "¿De dónde eres?", "pt": "De onde você é?", "it": "Di dove sei?", "de": "Woher kommst du?", "pl": "Skąd jesteś?"}],
  ["I'm learning English.", {"fr": "J'apprends l'anglais.", "es": "Estoy aprendiendo inglés.", "pt": "Estou aprendendo inglês.", "it": "Sto imparando l'inglese.", "de": "Ich lerne Englisch.", "pl": "Uczę się angielskiego."}],
  ["Do you like this town?", {"fr": "Tu aimes cette ville ?", "es": "¿Te gusta este pueblo?", "pt": "Você gosta desta cidade?", "it": "Ti piace questa città?", "de": "Gefällt dir die Stadt?", "pl": "Podoba ci się to miasteczko?"}],
  ["Yes, I love it!", {"fr": "Oui, j'adore !", "es": "¡Sí, me encanta!", "pt": "Sim, eu adoro!", "it": "Sì, la adoro!", "de": "Ja, ich liebe sie!", "pl": "Tak, uwielbiam je!"}],
  ["Follow me!", {"fr": "Suis-moi !", "es": "¡Sígueme!", "pt": "Me segue!", "it": "Seguimi!", "de": "Folge mir!", "pl": "Chodź za mną!"}],
  ["Let's go to the bakery!", {"fr": "Allons à la boulangerie !", "es": "¡Vamos a la panadería!", "pt": "Vamos à padaria!", "it": "Andiamo al forno!", "de": "Lass uns zur Bäckerei gehen!", "pl": "Chodźmy do piekarni!"}],
  ["Thank you!", {"fr": "Merci !", "es": "¡Gracias!", "pt": "Obrigado!", "it": "Grazie!", "de": "Danke!", "pl": "Dziękuję!"}],
  ["Goodbye! See you soon!", {"fr": "Au revoir ! À bientôt !", "es": "¡Adiós! ¡Hasta pronto!", "pt": "Tchau! Até logo!", "it": "Ciao! A presto!", "de": "Tschüss! Bis bald!", "pl": "Do widzenia! Do zobaczenia!"}]];
const PVNet = (() => {
  if (!ONLINE) return null;
  let ch = null, myId = null, joined = false, last = 0, lastSent = null, count = 1, failed = false;
  const names = {}, guest = (() => { try { let v = sessionStorage.getItem('pv_netname'); if (!v) { const N = ['Robin', 'Alex', 'Charlie', 'Jamie', 'Sam', 'Lou', 'Max', 'Kim', 'Noa', 'Eli']; v = N[Math.floor(Math.random() * N.length)] + ' ' + (10 + Math.floor(Math.random() * 90)); sessionStorage.setItem('pv_netname', v); } return v; } catch (e) { return 'Guest'; } })(),
    myName = () => String(P.pseudo || guest).slice(0, 14); /* sans compte : un prénom au hasard par onglet (tout le monde s'appelait « Player ») */
  const netId = () => { try { let v = sessionStorage.getItem('pv_netid'); if (!v) { v = 'g' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('pv_netid', v); } return v; } /* un identifiant par onglet : deux onglets du même ordinateur se voient */ catch (e) { return 'g' + Math.random().toString(36).slice(2, 10); } };
  const phText = (k, nm) => (NET_PH[k] ? NET_PH[k][0] : '').replace('{name}', nm || '');
  const phTr = (k, nm) => (NET_PH[k] && NET_PH[k][1][ui] ? NET_PH[k][1][ui] : '').replace('{name}', nm || '');
  function bar() {
    let b = $('netBar'); if (!b) {
      b = el('div', null); b.id = 'netBar'; document.body.appendChild(b);
      const tl = el('div', 'nbT'), q = el('button', 'nbQ', '✕'); q.type = 'button'; q.setAttribute('aria-label', U.netQuit || 'Quitter'); q.onclick = leave; b.append(tl, q);
      const acts = el('div', null); acts.id = 'netActs'; const w = el('button', 'btn honey', '👋 ' + (U.netWave || 'Coucou')), t = el('button', 'btn honey', '💬 ' + (U.netTalk || 'Parler'));
      w.type = t.type = 'button'; w.onclick = wave; t.onclick = phrases; acts.append(w, t); document.body.appendChild(acts);
    }
    b.querySelector('.nbT').textContent = '🌍 ' + (U.netTitle || 'Place en ligne') + ' · ' + (failed ? (U.netOff || 'hors ligne') : count > 1 ? fill(U.netN || '{n}', { n: count }) : (U.netOne || ''));
    b.classList.toggle('off', failed);
  }
  function leave() { try { if (ch) ch.unsubscribe(); } catch (e) { /* */ } location.href = location.pathname + location.search.replace(/([?&])enligne\b&?/, '$1').replace(/[?&]$/, ''); }
  function sync() {
    const st = ch.presenceState(), ids = Object.keys(st).filter(k => k !== myId);
    ids.forEach(k => { const p = (st[k] && st[k][0]) || {}; names[k] = p.name || '?'; town.net.add(k, { name: names[k], x: p.x, z: p.z }); });
    town.net.ids().forEach(k => { if (!ids.includes(k)) town.net.del(k); });
    count = ids.length + 1; bar();
  }
  function start() {
    bar(); toast(U.netNoSave || '');
    if (!SB || !town || !town.net) { failed = true; bar(); return; }
    myId = netId();
    ch = SB.channel('chatterville-place-essai', { config: { presence: { key: myId }, broadcast: { self: false } } });
    ch.on('presence', { event: 'sync' }, sync)
      .on('presence', { event: 'join' }, ({ key, newPresences }) => { if (key === myId) return; lastSent = null; const p = newPresences && newPresences[0]; if (p && p.name && !names[key]) toast(fill(U.netJoin || '{name}', { name: p.name })); })
      .on('presence', { event: 'leave' }, ({ key }) => { if (key !== myId && names[key]) toast(fill(U.netLeave || '{name}', { name: names[key] })); })
      .on('broadcast', { event: 'mv' }, ({ payload: p }) => { if (p && p.id && p.id !== myId) town.net.move(p.id, +p.x || 0, +p.z || 0, +p.r || 0); })
      .on('broadcast', { event: 'say' }, ({ payload: p }) => { if (!p || p.id === myId || !NET_PH[p.k]) return; const nm = String(p.n || '').slice(0, 14); town.net.say(p.id, phText(p.k, nm), phTr(p.k, nm)); say(phText(p.k, nm), { who: 'passerby' }); })
      .on('broadcast', { event: 'emo' }, ({ payload: p }) => { if (p && p.id !== myId && p.k === 'wave') town.net.gest(p.id, 'wave'); })
      .subscribe(s => {
        if (s === 'SUBSCRIBED') { joined = true; failed = false; const m = town.net.me(); ch.track({ name: myName(), x: +m.x.toFixed(2), z: +m.z.toFixed(2) }); bar(); }
        else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' || s === 'CLOSED') { joined = false; failed = true; bar(); }
      });
    setInterval(tick, 330);
  }
  function tick() {
    if (!joined || document.hidden || place !== 'town') return;
    const m = town.net.me(), now = Date.now(), moved = !lastSent || Math.hypot(m.x - lastSent.x, m.z - lastSent.z) > .08 || Math.abs(m.r - lastSent.r) > .25;
    if (moved || now - last > 5000) { ch.send({ type: 'broadcast', event: 'mv', payload: { id: myId, x: +m.x.toFixed(2), z: +m.z.toFixed(2), r: +m.r.toFixed(2) } }); last = now; lastSent = m; }
  }
  function wave() { town.net.wave(); if (joined) ch.send({ type: 'broadcast', event: 'emo', payload: { id: myId, k: 'wave' } }); }
  function send(k) { const sh = $('netSheet'); if (sh) sh.classList.add('hidden'); const nm = myName(); town.net.sayMe(phText(k, nm), phTr(k, nm)); say(phText(k, nm), { who: 'me' }); if (joined) ch.send({ type: 'broadcast', event: 'say', payload: { id: myId, k, n: nm } }); }
  function phrases() {
    let sh = $('netSheet'); if (!sh) { sh = el('div', 'hidden'); sh.id = 'netSheet'; sh.setAttribute('role', 'dialog'); document.body.appendChild(sh); }
    sh.innerHTML = ''; const inner = el('div', 'netList'); inner.appendChild(el('h2', null, '💬 ' + (U.netTalk || 'Parler')));
    NET_PH.forEach((p, k) => { const b = el('button', 'netPh'); b.type = 'button'; b.append(el('b', null, phText(k, myName())), el('small', null, phTr(k, myName()))); b.onclick = () => send(k); inner.appendChild(b); });
    const x = el('button', 'btn sm ghost netClose', '✕'); x.type = 'button'; x.onclick = () => sh.classList.add('hidden'); inner.appendChild(x);
    sh.appendChild(inner); sh.classList.remove('hidden');
  }
  return { start, send, wave, phrases };
})();
/* ---------- mode photo ---------- */
/* pays de la ville : celui de la langue apprise (anglais → Édimbourg, polonais → Wrocław) ; ?pays=fr|gb|pl pour tester */
function country() { const q = (location.search.match(/[?&]pays=(fr|gb|pl|mx|it)\b/) || [])[1]; return q || ({ en: 'gb', pl: 'pl', es: 'mx', it: 'it' })[T] || 'fr'; }
function palette() { const q = (location.search.match(/palette=([abcd])/) || [])[1]; if (q) store.set('pv_pal', q); return q || store.get('pv_pal') || 'a'; }
document.querySelectorAll('[data-pal]').forEach(b => { b.classList.toggle('on', b.dataset.pal === palette()); b.onclick = () => { store.set('pv_pal', b.dataset.pal); location.href = location.pathname + '?palette=' + b.dataset.pal; }; });
const fmtH = h => { const hh = Math.floor(h) % 24, mm = Math.round((h - Math.floor(h)) * 60); return String(hh).padStart(2, '0') + ':' + String(mm === 60 ? 0 : mm).padStart(2, '0'); };
$('photoBtn').onclick = () => {
  if (!town) return; timePop(false); show(null); document.body.classList.add('photo'); $('photoBar').classList.remove('hidden');
  town.setPhoto(true); const h = town.hour(); $('phSlider').value = h; $('phHour').textContent = fmtH(h);
};
$('phSlider').oninput = () => { const h = +$('phSlider').value; $('phHour').textContent = fmtH(h); town.setHour(h); updTime(); };
$('phReal').onclick = () => { town.setHour(null); const h = town.hour(); $('phSlider').value = h; $('phHour').textContent = fmtH(h); };
$('phClose').onclick = () => { town.setPhoto(false); document.body.classList.remove('photo'); $('photoBar').classList.add('hidden'); updTime(); };
/* aide aux commandes : s'affiche la première fois que la ville apparaît, puis avec le bouton « ? » */
function helpShow(on) { $('ctrlHelp').classList.toggle('hidden', !on); if (!on) store.set('pv_help', '1'); }
/* (30/11) entrée de la place en ligne (essai) dans « Aide et réglages » */
(() => { const box = $('ctrlHelp'); if (!box) return; const u = U || {}, row = el('div', 'helpBtns'), b = el('button', 'btn sm ghost', ONLINE ? (u.netQuit || 'Quitter') : (u.netEnter || '🌍')); b.type = 'button'; b.id = 'netGo'; b.dataset.i = ONLINE ? 'netQuit' : 'netEnter';
  b.onclick = () => { const q = location.search; location.href = location.pathname + (ONLINE ? q.replace(/([?&])enligne\b&?/, '$1').replace(/[?&]$/, '') : (q ? q + '&enligne' : '?enligne')); };
  row.appendChild(b); const last = box.querySelectorAll('.helpBtns'); if (last.length) last[last.length - 1].after(row); else box.appendChild(row); if (ONLINE) document.body.classList.add('online'); })();
/* (30/11) bouton « retour » du navigateur ou du téléphone : il ne quitte plus le jeu (on arrivait sur l'onglet vide) ;
   il ferme ce qui est ouvert (discussion, fenêtre), sinon il ramène de la boulangerie à la place */
(() => { try { history.replaceState({ pv: 0 }, ''); history.pushState({ pv: 1 }, ''); } catch (e) { return; }
  addEventListener('popstate', () => {
    const ns = $('netSheet'), open = SHEETS.some(p => $(p) && !$(p).classList.contains('hidden'));
    if (ns && !ns.classList.contains('hidden')) ns.classList.add('hidden');
    else if (open) show(null);
    /* (30/11) page des histoires : une histoire ouverte revient à la liste, la liste revient d'où l'on venait (boulangerie) ; Mots et Progrès reviennent à la ville */
    else if (tab === 'stories') { stopStory(); if (reading) { reading = null; renderStories(); } else { storiesFrom = null; showTab('town'); } }
    else if (tab !== 'town') showTab('town');
    else if (place === 'bakery') exitBakery();
    try { history.pushState({ pv: 1 }, ''); } catch (e) { /* */ }
  }); })();
$('helpBtn').onclick = e => { e.stopPropagation(); helpShow($('ctrlHelp').classList.contains('hidden')); };
setTimeout(() => { try { updToggles(); } catch (e) { /* */ } }, 0);
$('helpOk').onclick = () => helpShow(false);
$('restartStory').onclick = () => { helpShow(false); if (window.PVStory) PVStory.restart(false); };
$('restartAll').onclick = () => { helpShow(false); if (window.PVStory) PVStory.restart(true); };
/* (03/12) « Revenir au départ » : remet cet appareil à zéro (profil invité, réglages, session) puis recharge : on retombe sur l'accueil avec le choix de la langue. Deux touchers (le premier demande confirmation). Un compte en ligne garde sa progression sur le serveur : on s'en déconnecte seulement. */ $('resetStart').onclick = async () => { const b = $('resetStart'); if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = U.resetSure || 'OK ?'; clearTimeout(b.h); b.h = setTimeout(() => { delete b.dataset.sure; b.textContent = U.resetStart || ''; }, 5000); return; } try { if (SB) await SB.auth.signOut(); } catch (e) { /* */ } try { Object.keys(localStorage).filter(k => /^(pv_|sb-)/.test(k)).forEach(k => localStorage.removeItem(k)); sessionStorage.clear(); } catch (e) { /* */ } location.href = location.pathname; };
/* rapport de bug : appareil, écran, carte graphique, dernières erreurs ; copié pour être collé dans la conversation */
/* (29/11) le sac « Mes affaires » : argent, objets reçus, vêtements (à mettre ou enlever), ton chat ; en bas, l'aide et les réglages */
function renderBag() {
  const box = $('bagIn'); box.innerHTML = ''; const s = L.story && !L.story.off ? L.story : null, h = (s && s.has) || {};
  const row = (ico, txt, sub, on) => { const r = el('div', 'bagRow'); r.append(el('i', null, ico), el('b', null, txt)); if (sub) r.appendChild(el('small', null, sub)); if (on) { r.classList.add('tap'); r.onclick = on; } return r; };
  const sec = t => { const d = el('div', 'bagSec'); d.appendChild(el('h4', null, t)); box.appendChild(d); return d; };
  if (s) sec(U.bagMoney).appendChild(row('👛', '£' + (s.coins || 0)));
  const it = [];
  if (P.items && P.items.rose) it.push(row('🌹', U.bagRose));
  if (h.photo) it.push(row('📸', U.bagPhoto, '', () => { show(null); PVA.photoCard(U.bagPhoto); }));
  if (h.key) it.push(row('🗝️', U.bagKey));
  if (h.mailGot) it.push(row('💌', U.bagMail));
  if (cardPhoto && !h.cardSent) it.push(row('🖼️', U.bagCard));
  if (L.catFood) it.push(row('🥫', L.catFood + ' ' + U.bagFood));
  const si = sec(U.bagItems); if (it.length) it.forEach(r => si.appendChild(r)); else si.appendChild(el('p', 'bagEmpty', U.bagEmpty));
  const wr = window.PVStory && PVStory.wardrobe ? PVStory.wardrobe() : [];
  if (wr.length) { const sw = sec(U.bagWear); sw.appendChild(el('p', 'bagEmpty', U.bagTapWear)); wr.forEach(w => { const r = row(w.e, w.name, w.on ? '✓' : '', () => { PVStory.toggleWear(w.id); renderBag(); }); if (w.on) r.classList.add('on'); sw.appendChild(r); }); }
  const sc = sec(U.bagCat);
  if (L.myCat) sc.appendChild(row('🐈', L.myCat.name, L.cats && L.cats[L.myCat.id] === today() ? U.bagFed : U.bagHungry)); else sc.appendChild(el('p', 'bagEmpty', U.bagNoCat));
  /* (30/11) « Aide et réglages » est passé dans le menu du bas */
}
$('bagBtn').onclick = () => { renderBag(); show('bagSheet'); };
function updToggles() {
  const m = PVMUS.on(), f = (() => { try { return localStorage.getItem('pv_sfx') !== '0'; } catch (e) { return true; } })();
  $('musicTgl').textContent = '🎵 ' + U.musicLbl + ' : ' + (m ? U.onTxt : U.offTxt); $('perfTgl').textContent = '⚡ ' + (U.perfLbl || 'Performance') + ' : ' + (U['perf_' + perfMode()] || perfMode()); $('sfxTgl').textContent = '🔔 ' + U.sfxLbl + ' : ' + (f ? U.onTxt : U.offTxt);
}
/* (03/12) performance : auto (détecte les saccades et allège), complète, allégée. Auto → complète → allégée → auto ; on recharge pour repartir d'un état propre. */
const perfMode = () => { try { return localStorage.getItem('pv_perf') || 'auto'; } catch (e) { return 'auto'; } };
$('perfTgl').onclick = () => { const n = { auto: 'high', high: 'low', low: 'auto' }[perfMode()]; try { localStorage.setItem('pv_perf', n); } catch (e) { /* */ } save(); location.reload(); };
addEventListener('pv:perf', () => { toast(U.perfToast || ''); });
$('musicTgl').onclick = () => { PVMUS.set(!PVMUS.on()); updToggles(); };
/* (30/11) vue : à la troisième personne (on voit son personnage, par défaut) ou à la première personne (par ses yeux) ; on recharge la page */

/* (03/12) la vue à la première personne est retirée : la caméra est toujours à la troisième personne */
$('sfxTgl').onclick = () => { const f = (() => { try { return localStorage.getItem('pv_sfx') !== '0'; } catch (e) { return true; } })(); try { localStorage.setItem('pv_sfx', f ? '0' : '1'); } catch (e) { /* */ } updToggles(); PVMUS.refresh(); if (!f) PVSFX('ok'); };
$('bugBtn').onclick = () => {
  let gpu = '?'; try { const g = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl'); const x = g && g.getExtension('WEBGL_debug_renderer_info'); gpu = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?'; try { const lc = g && g.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); } catch (e2) { /* */ } } catch (e) { /* */ }
  const lines = ['Rapport Chatterville ' + new Date().toISOString(), location.href, navigator.userAgent, 'écran ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio, 'GPU ' + (window.PVGPU ? window.PVGPU + ' (celui du jeu)' : gpu), 'lieu ' + place + ' · mode compatible ' + (window.PVClay && PVClay.SAFE ? 'oui' : 'non'), 'images/s ' + (window.PVFPS || '?') + ' · écran ' + screen.width + 'x' + screen.height + ' · ' + (window.PVHZ || '?') + ' Hz', 'saccades (images de plus de 45 ms) :'].concat((window.PVSPIKES || []).slice(-20).map(l => '  ' + l), [ 'micro ' + (useEL() ? 'ElevenLabs (' + (recMime() || '?') + ')' : 'navigateur') + ' · reconnaissance du navigateur ' + (SR ? (window.SpeechRecognition ? 'oui' : 'webkit') : 'non') + (noMic() ? ' · mode sans micro' : ''), 'erreurs :']).concat((window.PVLOG || []).slice(-15), ['micro :'], MICLOG.slice(-40));
  const txt = lines.join('\n');
  const done = () => toast(U.bugCopied);
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, () => { prompt('Copie ce texte :', txt); });
  else prompt('Copie ce texte :', txt);
};
/* heure de la ville sans passer par le mode photo : une pastille dans le haut de l'écran, un curseur, et « Heure réelle » pour revenir au temps vrai */
function updTime() {
  if (!town || !town.hour) return; const h = town.hour(), man = !!(town.manual && town.manual());
  $('timeTxt').textContent = fmtH(h); $('timeIco').setAttribute('href', h >= 6.5 && h < 19.5 ? '#i-sun' : '#i-moon');
  $('timeBtn').classList.toggle('manual', man); $('tpHour').textContent = fmtH(h); $('tpReal').disabled = !man;
}
function timePop(open) {
  $('timePop').classList.toggle('hidden', !open); $('timeBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) { const r = $('timeBtn').getBoundingClientRect(), p = $('timePop'), w = p.offsetWidth; p.style.top = (r.bottom + 8) + 'px'; p.style.left = Math.max(12, Math.min(r.left, innerWidth - w - 12)) + 'px'; p.style.right = 'auto'; }
  if (open && town) $('tpSlider').value = town.hour(); updTime();
}
$('timeBtn').onclick = e => { e.stopPropagation(); timePop($('timePop').classList.contains('hidden')); };
$('tpSlider').oninput = () => { if (town) { town.setHour(+$('tpSlider').value); updTime(); } };
$('tpReal').onclick = () => { if (town) { town.setHour(null); $('tpSlider').value = town.hour(); updTime(); } };
document.addEventListener('pointerdown', e => { if (!$('timePop').classList.contains('hidden') && !e.target.closest('#timePop,#timeBtn')) timePop(false); });
setInterval(updTime, 20000);
let cardPhoto = (() => { try { return localStorage.getItem('pv_card') || null; } catch (e) { return null; } })();
function keepCardPhoto(url) {
  const img = new Image(); img.onload = () => { const w = 520, h = Math.round(w * img.height / img.width), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); cardPhoto = c.toDataURL('image/jpeg', .82); try { localStorage.setItem('pv_card', cardPhoto); } catch (e) { /* */ } if (window.PVStory) PVStory.photoTaken(); }; img.src = url;
}
$('phShoot').onclick = () => {
  const url = town.snapshot();
  if (window.PVStory && PVStory.wantsPhoto && PVStory.wantsPhoto()) { keepCardPhoto(url); const fx = $('flashFx'); fx.classList.remove('hidden'); fx.style.animation = 'none'; void fx.offsetWidth; fx.style.animation = ''; setTimeout(() => fx.classList.add('hidden'), 500); toast(PV_SIDE_KEPT()); return; } const a = document.createElement('a'); a.href = url; a.download = 'petite-ville-' + fmtH(town.hour()).replace(':', 'h') + '.jpg';
  document.body.appendChild(a); a.click(); a.remove();
  const fx = $('flashFx'); fx.classList.remove('hidden'); fx.style.animation = 'none'; void fx.offsetWidth; fx.style.animation = ''; setTimeout(() => fx.classList.add('hidden'), 500);
  toast(U.photoSaved);
};

/* ---------- onglets ---------- */
function showTab(t) {
  tab = t; document.body.classList.toggle('tab-town', t === 'town'); /* (29/11) l'étiquette « bakery » restait affichée dans « Mots » */
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  $('pgStories').classList.toggle('hidden', t !== 'stories');
  $('pgWords').classList.toggle('hidden', t !== 'words');
  $('pgProgress').classList.toggle('hidden', t !== 'progress');
  $('hud').classList.toggle('hidden', t !== 'town');
  /* « Sortir » seulement dans la boutique, sur l'onglet Ville (il restait visible dans « Tes progrès ») */
  $('exitBtn').classList.toggle('hidden', !(t === 'town' && place === 'bakery'));
  if (t !== 'town') show(null);
  if (t !== 'stories') stopStory();
  if (t === 'stories') renderStories();
  if (t === 'words') renderDeck();
  if (t === 'progress') renderProgress();
}
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => { if (b.dataset.tab === 'help') { show(null); helpShow(true); return; } showTab(b.dataset.tab); });

/* ---------- feuilles ---------- */
const SHEETS = ['card', 'dlg', 'misSheet', 'mapSheet', 'bagSheet'];
function show(id) {
  /* (29/11) on ferme une discussion : l'habitant se tait aussi (avant, sa voix continuait) */
  if (id !== 'dlg' && !$('dlg').classList.contains('hidden')) shush();
  SHEETS.forEach(p => $(p).classList.toggle('hidden', p !== id));
  document.body.classList.toggle('dlg-open', id === 'dlg');
  document.body.classList.toggle('sheet-open', !!id && id !== 'dlg');
  if (id !== 'dlg' && town && town.endTalk) town.endTalk();
  if (id !== 'dlg' && id !== 'card' && sess) sess.cancel();
}
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => show(null));
$('misBtn').onclick = () => { updMission(); show('misSheet'); };
/* pendant le service au comptoir, on ne sort pas (sinon le service se rejouait : Jack revenait deux fois) */
$('exitBtn').onclick = () => { if (place !== 'bakery') return; if (window.PVBakery && PVBakery.inJob && PVBakery.inJob()) { toast(U.busyJob || 'Pas maintenant : les clients attendent !'); return; } exitBakery(); };
$('placeBtn').onclick = () => { if (place === 'bakery') exitBakery(); else { renderMap(); show('mapSheet'); } };
$('meBtn').onclick = () => showTab('progress');
$('goalPill').onclick = () => showTab('progress');
/* Échap ne ferme pas une scène de l'histoire (sinon l'histoire attendait sa fin et le joueur restait bloqué) */
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!document.body.classList.contains('storyDlg')) show(null); $('authOv').classList.add('hidden'); } });

function discover(id) { if (!L.found.includes(id)) { L.found.push(id); addXP(5, U.xpWord); updMission(); } }

/* mot */
let curWord = null;
function stemOf(w) { const f = w.toLowerCase().split(' ')[0]; return f.length <= 5 ? f.slice(0, Math.max(3, f.length - 1)) : f.slice(0, 5); }
function markWord(p, sentence, word) {
  p.textContent = ''; const st = stemOf(word);
  sentence.split(/(\s+)/).forEach(tok => {
    const clean = tok.toLowerCase().replace(/[^\p{L}]/gu, '');
    if (clean && clean.startsWith(st)) p.appendChild(el('mark', null, tok)); else p.appendChild(document.createTextNode(tok));
  });
}
function showWord(id) {
  const w = W[id]; curWord = id; discover(id);
  $('wT').textContent = w[T]; $('wUi').textContent = w[ui];
  markWord($('wEx'), w.ex[T], w[T]); $('wExUi').textContent = w.ex[ui];
  const note = ((PV.NOTES[T] || {})[id] || {})[ui];
  $('wNoteTxt').textContent = note || ''; $('wNote').classList.toggle('hidden', !note);
  $('wPron').classList.add('hidden'); $('wRepeat').disabled = !micOK();
  const canEnter = place === 'town' && (id === 'bakeryShop' || id === 'cafe');
  $('wEnter').classList.toggle('hidden', !canEnter);
  /* (29/11) devant une boutique où l'on entre : un seul gros bouton (« Répéter » et « Garder » faisaient trop de boutons) */
  $('wRepeat').classList.toggle('hidden', canEnter); $('wSave').classList.toggle('hidden', canEnter);
  if (canEnter) $('wEnterTxt').textContent = id === 'cafe' ? U.soon : U.enterBtn + ' · ' + S.baker;
  updSave(); show('card'); say(w[T], { who: 'word' });
}
function updSave() { $('wSaveTxt').textContent = L.cards[curWord] ? U.saved : U.save; }
/* gros bouton « Entrer » quand on est devant la porte de la boulangerie (plus simple que l'étiquette) */
$('enterBtn').onclick = () => { $('enterBtn').classList.add('hidden'); enterBakery(); };
setInterval(() => { const ok = started && town && town.nearDoor && tab === 'town' && place === 'town' && !document.body.classList.contains('dlg-open') && !document.body.classList.contains('sheet-open') && town.nearDoor(); if (ok) { const w = W.bakeryShop && W.bakeryShop[T], t = (U.enterBtn || 'Entrer') + (w ? ' · ' + w[0].toUpperCase() + w.slice(1) : ''); if ($('enterBtn').textContent !== t) $('enterBtn').textContent = t; } /* (11/12) traduit (restait « Entrer » en interface anglaise) */ $('enterBtn').classList.toggle('hidden', !ok); }, 300);
$('wEnter').onclick = () => { if (curWord === 'bakeryShop') enterBakery(); else toast(U.soon); }; /* pas de paiement pour l'instant : le café arrive bientôt, gratuit */
$('wListen').onclick = () => { const w = W[curWord]; say(w[T], { who: 'word' }); say(w.ex[T], { queue: true, who: 'word' }); };
$('wSave').onclick = () => { if (L.cards[curWord]) delete L.cards[curWord]; else L.cards[curWord] = { box: 1, due: dayNum() }; save(); updSave(); updHud(); };
$('wRepeat').onclick = () => { if (sess) { stopListen(); return; } micReady(wRepeatGo); };
function wRepeatGo() {
  const btn = $('wRepeat'), out = $('wPron'), target = norm(W[curWord][T]).join(' ');
  btn.classList.add('on'); out.className = 'pron'; out.textContent = U.micWait;
  listen(t => { out.textContent = '« ' + t + ' »'; }, alts => {
    const { best, heard } = pronScore(alts, target);
    out.textContent = '';
    if (best >= .75) { out.append(icon('check'), document.createTextNode(U.pronGood)); praise(true, true); if (!L.pron[curWord]) { L.pron[curWord] = 1; addXP(10); } }
    else { out.className = 'pron bad'; out.textContent = fill(U.pronClose, { h: heard }); }
  }, err => { out.className = 'pron bad'; micError(err, out); }, () => btn.classList.remove('on'), alts => pronScore(alts, target).best >= .92,
  { ready: () => { out.textContent = U.listening; }, good: alts => pronScore(alts, target).best >= .75 });
}

/* plan de la ville */
/* (29/11) la carte de la ville : la rue vue d'en haut, toi, ton chat, les lieux de mission (en orange), les pièces du jour ;
   toucher un bâtiment = y aller */
const PLAN_ICO = { bakeryShop: '🥐', cafe: '☕', pharmacy: '💊', post: '✉️', florist: '🌷', townhall: '🏛️', bookshop: '🎁', pub: '🍺', house: '🏠', phonebox: '☎️', postbox: '📮', fountain: '⛲', bench: '🪑' };
/* (30/11) carte peinte (à faire avec Gemini d'après outils/carte/plan_vue_dessus.png) : mettre ici son adresse quand elle existe ;
   seuls les personnages (toi, les habitants, ton chat) sont posés par-dessus */
const MAP_IMG_URL = 'assets/carte/plan.jpg?v=1'; /* (30/11) carte peinte avec Gemini d'après la vue de dessus (originale : outils/carte/plan_peint_2400.jpg) */
function renderPlanImg(box) {
  const P = town.planImg(), qNpc = new Set((window.PVStory && PVStory.marks) ? PVStory.marks() : []), quest = new Set(questMarks()), wrap = el('div', 'planImg'), im = el('img'); im.src = MAP_IMG_URL; im.alt = ''; wrap.appendChild(im);
  /* (30/11) les bâtiments de la carte peinte se touchent pour « y aller » (comme sur l'ancienne carte) ; ceux d'une mission ont leur nom en orange */
  P.bld.forEach((b, k) => { const w = W_LABEL(b.id) || '?', g = el('button', 'pb' + (quest.has(b.id) ? ' quest' : '') + (k % 2 ? ' alt' : '')); g.type = 'button'; g.style.left = (b.x * 100) + '%'; g.style.top = (b.y * 100) + '%'; g.setAttribute('aria-label', w);
    g.appendChild(el('span', 'lab' + (quest.has(b.id) ? ' on' : ''), w)); g.addEventListener('click', () => { if (town.walkToBld && town.walkToBld(b.id)) { show(null); toast((U.goingTo || 'En route : ') + w); } }); wrap.appendChild(g); });
  (P.coins || []).forEach(c => { const d = el('span', 'pCoin', T === 'pl' ? 'zł' : '£'); d.style.left = (c[0] * 100) + '%'; d.style.top = (c[1] * 100) + '%'; wrap.appendChild(d); });
  const dot = (x, y, cls, txt) => { const d = el('span', 'pDot ' + cls, txt || ''); d.style.left = (x * 100) + '%'; d.style.top = (y * 100) + '%'; wrap.appendChild(d); return d; };
  /* deux habitants presque au même endroit : on écarte un peu le second ; seuls ceux d'une mission gardent leur nom écrit */
  const placed = [];
  P.people.forEach(p => { const nm = ((PV.NPCS[p.id] && PV.NPCS[p.id].name) || (PV.STORY1 && PV.STORY1.who && PV.STORY1.who[p.id] ? PV.STORY1.who[p.id].split(' · ')[0] : p.id)).replace(/^(Mrs?|PC|Dr)\.? /, '');
    let x = p.x, y = p.y, nudged = false; placed.forEach(q => { if (Math.abs(q[0] - x) < .035 && Math.abs(q[1] - y) < .07) { x += .04; nudged = true; } }); placed.push([x, y]);
    const qd = qNpc.has(p.id), d = dot(x, y, 'npc' + (qd ? ' pQ' : '') + (nudged ? ' up' : ''), nm[0]); d.title = nm; if (qd) d.appendChild(el('small', null, nm)); });
  if (P.cat) dot(P.cat[0], P.cat[1], 'cat', '🐈');
  const me = dot(P.me[0], P.me[1], 'me', '▲'); me.style.transform = 'translate(-50%,-50%) rotate(' + P.ang + 'rad)';
  box.appendChild(wrap);
}
function renderPlan() {
  const box = $('townPlan'); box.innerHTML = ''; if (!town || !town.plan || place !== 'town') { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  if (MAP_IMG_URL && town.planImg) { renderPlanImg(box); return; }
  /* (29/11) une vraie petite carte illustrée : façades avec toit et auvent, rue pavée, arbres, fontaine, bancs, habitants,
     lieux de mission en orange, pièces, ton chat, toi avec ta direction ; toucher un bâtiment = y aller */
  const P0 = town.plan(), W = 320, Hh = 250, umax = P0.umax, sx = u => (umax - u) / (2 * umax) * (W - 16) + 8; /* (30/11) +u est à gauche quand on regarde les façades : la carte était en miroir */
  const BT = 14, BB = 66, ST = 104, vTop = P0.front + .3, vBot = -8, sy = v => ST + (vTop - v) / (vTop - vBot) * (Hh - 14 - ST), inMap = v => v <= vTop + .6 && v >= vBot - .3;
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${Hh}`); svg.setAttribute('class', 'plan');
  const add = (tag, at, txt, par) => { const e = document.createElementNS(ns, tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); if (txt != null) e.textContent = txt; (par || svg).appendChild(e); return e; };
  const defs = add('defs', {});
  const pat = add('pattern', { id: 'cob', width: 10, height: 8, patternUnits: 'userSpaceOnUse' }, null, defs);
  add('rect', { width: 10, height: 8, fill: '#ecdcbd' }, null, pat); add('ellipse', { cx: 3, cy: 3, rx: 2.4, ry: 1.7, fill: '#e2cfab' }, null, pat); add('ellipse', { cx: 8, cy: 7, rx: 2.2, ry: 1.6, fill: '#e2cfab' }, null, pat);
  const gr = add('pattern', { id: 'grs', width: 14, height: 14, patternUnits: 'userSpaceOnUse' }, null, defs);
  add('rect', { width: 14, height: 14, fill: '#a4d27e' }, null, gr); add('path', { d: 'M3 10 l1-3 l1 3 M10 5 l1-3 l1 3', stroke: '#8cc067', 'stroke-width': 1, fill: 'none' }, null, gr);
  add('rect', { x: 0, y: 0, width: W, height: Hh, rx: 16, fill: 'url(#grs)' });
  add('path', { d: `M6 ${BB - 2} H${W - 6} V${sy(-2.6)} Q${W / 2} ${sy(-3.6)} 6 ${sy(-2.6)} Z`, fill: 'url(#cob)', stroke: '#d6c09a', 'stroke-width': 1.5 });
  const quest = new Set(questMarks()), qNpc = new Set((window.PVStory && PVStory.marks) ? PVStory.marks() : []);
  /* arbres, étal, repères */
  (P0.trees || []).filter(t => inMap(t[1])).forEach(t => { add('circle', { cx: sx(t[0]) + 1.5, cy: sy(t[1]) + 2, r: 7, fill: 'rgba(40,70,30,.18)' }); add('circle', { cx: sx(t[0]), cy: sy(t[1]), r: 7, fill: '#5f9d48', stroke: '#467a35', 'stroke-width': 1.5 }); add('circle', { cx: sx(t[0]) - 2, cy: sy(t[1]) - 2, r: 2.6, fill: '#7dbb5c' }); });
  (P0.stall || []).filter(t => inMap(t[1])).forEach(t => add('text', { x: sx(t[0]), y: sy(t[1]) + 1, class: 'ico sm' }, '🍎'));
  P0.marks.filter(m => inMap(m.v)).forEach(m => { if (m.id === 'fountain') { add('circle', { cx: sx(m.u), cy: sy(m.v), r: 9, fill: '#bfe3f2', stroke: '#8fbcd0', 'stroke-width': 2 }); add('circle', { cx: sx(m.u), cy: sy(m.v), r: 3, fill: '#fff' }); } else add('text', { x: sx(m.u), y: sy(m.v) + 1, class: 'ico sm' + (quest.has(m.id) ? ' q' : '') }, PLAN_ICO[m.id] || '•'); });
  /* façades */
  P0.bld.sort((a, b) => a.u - b.u).forEach((b, k) => {
    const x0 = sx(b.u + b.w / 2 - .2), x1 = sx(b.u - b.w / 2 + .2), cx = (x0 + x1) / 2, wd = x1 - x0, g = add('g', { class: 'pb' + (quest.has(b.id) ? ' quest' : '') });
    add('path', { d: `M${x0 - 2} ${BT + 12} L${cx} ${BT - 4} L${x1 + 2} ${BT + 12} Z`, fill: b.roof || '#b5654a', stroke: 'rgba(60,30,20,.35)', 'stroke-width': 1 }, null, g);
    add('rect', { x: x0, y: BT + 10, width: wd, height: BB - BT - 10, rx: 3, fill: b.col || '#e8d8b8', class: 'wall' }, null, g);
    if (b.awning) for (let i = 0; i < 6; i++) add('rect', { x: x0 + wd * i / 6, y: BB - 16, width: wd / 6 + .2, height: 6, fill: i % 2 ? '#fff8ee' : b.awning }, null, g);
    add('rect', { x: cx - 4, y: BB - 10, width: 8, height: 10, rx: 3, fill: 'rgba(60,40,30,.55)' }, null, g);
    add('circle', { cx, cy: BT + 24, r: 10, fill: '#fff8ee', stroke: 'rgba(60,40,30,.2)' }, null, g);
    add('text', { x: cx, y: BT + 25, class: 'ico' }, PLAN_ICO[b.id] || '🏠', g);
    const w = W_LABEL(b.id) || '?', ly = BB + 12 + (k % 2) * 15, tw = Math.max(26, w.length * 6.2 + 10);
    add('rect', { x: cx - tw / 2, y: ly - 9, width: tw, height: 14, rx: 7, fill: quest.has(b.id) ? '#ff8a3d' : '#fff8ee', stroke: 'rgba(60,40,30,.25)' }, null, g);
    add('text', { x: cx, y: ly + 1, class: 'lab' + (quest.has(b.id) ? ' on' : '') }, w, g);
    g.addEventListener('click', () => { if (town.walkToBld && town.walkToBld(b.id)) { show(null); toast((U.goingTo || 'En route : ') + w); } });
  });
  /* habitants (initiale dans une pastille de couleur), pièces, chat */
  const NPC_COL = { tom: '#e8a33a', rosa: '#e98aa0', leo: '#9a6a44', maya: '#2fae86', sam: '#c8322f', jones: '#1d2a4a', okafor: '#2a7a8a', pemberton: '#5a5a6a', fiona: '#b8322f', brodie: '#c8322f', thief: '#e2b400' };
  (P0.people || []).filter(p => inMap(p.v)).forEach(p => {
    const nm = ((PV.NPCS[p.id] && PV.NPCS[p.id].name) || (PV.STORY1 && PV.STORY1.who && PV.STORY1.who[p.id] ? PV.STORY1.who[p.id].split(' · ')[0] : p.id)).replace(/^(Mrs?|PC|Dr)\.? /, ''), x = sx(p.u), y = sy(p.v), q = qNpc.has(p.id);
    if (q) add('circle', { cx: x, cy: y, r: 11, fill: 'none', stroke: '#ff8a3d', 'stroke-width': 3, class: 'pulse' });
    add('circle', { cx: x, cy: y, r: 6.5, fill: NPC_COL[p.id] || '#7a6a8a', stroke: '#fff', 'stroke-width': 1.8 });
    add('text', { x, y: y + 2.6, class: 'ini' }, nm[0]);
    add('text', { x, y: y + 15, class: 'nm' + (q ? ' on' : '') }, nm);
  });
  (P0.coins || []).forEach(c => { add('circle', { cx: sx(c[0]), cy: sy(c[1]), r: 4.5, fill: '#f2c94c', stroke: '#a8781a', 'stroke-width': 1.5 }); add('text', { x: sx(c[0]), y: sy(c[1]) + 2.2, class: 'ini dk' }, '£'); });
  if (P0.cat) add('text', { x: sx(P0.cat[0]), y: sy(P0.cat[1]) + 1, class: 'ico sm' }, '🐈');
  /* toi : pastille orange + flèche de direction */
  const mx = sx(P0.me[0]), my = Math.max(ST - 6, Math.min(Hh - 10, sy(P0.me[1]))), dl = Math.hypot(P0.dir[0], P0.dir[1]) || 1, ax = -P0.dir[0] / dl, ay = -P0.dir[1] / dl;
  add('path', { d: `M${mx + ax * 16} ${my + ay * 16} L${mx - ay * 6 + ax * 6} ${my + ax * 6 + ay * 6} L${mx + ay * 6 + ax * 6} ${my - ax * 6 + ay * 6} Z`, fill: '#ff8a3d', stroke: '#fff', 'stroke-width': 1.5 });
  add('circle', { cx: mx, cy: my, r: 8, fill: '#ff8a3d', stroke: '#fff', 'stroke-width': 3 });
  add('text', { x: mx, y: my + 22, class: 'nm me' }, U.you || 'Toi');
  /* boussole */
  add('circle', { cx: W - 20, cy: Hh - 20, r: 11, fill: 'rgba(255,248,238,.85)', stroke: 'rgba(60,40,30,.25)' }); add('path', { d: `M${W - 20} ${Hh - 29} L${W - 16} ${Hh - 20} L${W - 24} ${Hh - 20} Z`, fill: '#c8322f' }); add('text', { x: W - 20, y: Hh - 12, class: 'ini dk' }, 'N');
  box.appendChild(svg);
}
const W_LABEL = id => (W[id] && (L.found.includes(id) || PLACE_TAGS.has(id))) ? W[id][T] : '';
const NPC_AT = { rosa: 'florist', tom: 'bakeryShop', okafor: 'pharmacy', jones: 'townhall', pemberton: 'cafe', leo: 'bench', maya: 'fountain' };
function questMarks() { const ids = []; if (ONLINE) return ids; try { if (window.PVStory && PVStory.marks) PVStory.marks().forEach(i => ids.push(NPC_AT[i] || i)); const st0 = L.story; if (st0 && !st0.off && st0.step === 'phone') ids.push('phonebox'); if (st0 && !st0.off && st0.step === 'c2tom') ids.push('bakeryShop'); if (window.PVStory && PVStory.shopMarks) PVStory.shopMarks().forEach(i => ids.push(i)); const s = L.story; if (s && !s.off && s.step === 'work') ids.push('bakeryShop'); } catch (e) { /* */ } return ids; }
function renderMap() {
  renderPlan();
  const box = $('places'); box.innerHTML = '';
  /* (29/11) seulement les lieux où l'on peut aller : plus de « Bientôt », plus de rue de Londres (le plan dessiné suffit) */
  PV.PLACES.filter(pl => pl.status === 'open').forEach(pl => {
    const cur = (pl.id === 'square' && place === 'town') || (pl.id === 'bakery' && place === 'bakery'), open = pl.status === 'open' || pl.status === 'square';
    const b = el('button', 'place' + (cur ? ' cur' : '') + (!open ? ' locked' : '')); b.type = 'button';
    const roof = el('span', 'roof'); roof.style.background = pl.color; b.appendChild(roof);
    b.appendChild(el('span', 'tag ' + (open ? 'open' : pl.status), open ? U.open : pl.status === 'plus' ? U.plusTag : U.soon));
    b.appendChild(el('b', null, U[pl.key]));
    b.appendChild(el('small', null, cur ? U.here : pl.status === 'square' ? U.onSquare : ''));
    b.onclick = () => { if (pl.id === 'bakery') { if (place !== 'bakery') enterBakery(); else show(null); } else if (pl.id === 'square' || pl.status === 'square') { if (place === 'bakery') exitBakery(); else show(null); } else toast(pl.status === 'plus' ? U.plusTag + ' · ' + (ui === 'pl' ? '45 zł' : '10 €') : U.soon); };
    box.appendChild(b);
  });
}

/* ---------- dialogue ---------- */
let qLine = '', qLineTr = '', lastLine = '', lastLineTr = '', lastWho = '', curOpts = [], curNpc = null;
const whoNow = () => curNpc || 'baker';
let curDlg = null, dlgMode = null;
const CV = () => ({ c: PV.CITY_NAME[country()] || 'Petite Ville', cl: PV.CITY_LOC[country()] || 'w Petite Ville' });
const DD = () => curDlg || (curNpc ? PV.NPCS[curNpc].dlg[T] : D);
let storyPitch = 1;
const voiceP = () => dlgMode === 'story' ? storyPitch : (curNpc && PV.NPCS[curNpc]) ? PV.NPCS[curNpc].pitch : .95;
/* réponses « peut-être » : le micro a hésité entre elles ; les toucher compte comme une réponse parlée */
let maybe = new Set();
function markMaybe(list) { maybe = new Set(list); document.querySelectorAll('#dOpts .opt').forEach((b, i) => b.classList.toggle('maybe', maybe.has(curOpts[i]))); }
/* objets : plus touchables pour l'instant (demande du 28/11) ; restent les lieux où l'on entre et ceux de l'histoire. ?objets pour réactiver */
const OBJ_ON = /[?&]objets\b/.test(location.search), OBJ_KEEP = new Set(['bakery', 'bakeryShop', 'pharmacy', 'townhall', 'phonebox']);
let micFails = 0;
function render(line, tr, key) {
  line = fill(line, CV()); lastLine = line; lastLineTr = fill((tr || {})[ui] || '', CV()); $('dLine').textContent = line; $('dTrTxt').textContent = fill((tr || {})[ui] || '', CV());
  curOpts = key ? DD().opts[key].filter(o => !o.need || (window.PVStory && PVStory.has(o.need))) : [];
  const box = $('dOpts'); box.innerHTML = '';
  const rc = (L && L.recall) || {}, recallAll = curOpts.some(o => !o.again && !o.dk && !o.g && (rc[o.t] || 0) >= 3 && !!(o.tr[ui]));
  curOpts.forEach(o => {
    const b = el('button', 'opt' + (o.g ? ' gest' : '')); b.type = 'button';
    /* petite icône pour entendre comment se dit la réponse (rien ne se lit tout seul) */
    const sp = el('span', 'optSpk'); sp.setAttribute('role', 'button'); sp.setAttribute('aria-label', U.listen); sp.appendChild(icon('spk'));
    sp.onclick = e => { e.stopPropagation(); say(o.say || o.t, { who: 'you', rate: 1 }); };
    /* une réponse fausse (celles qui ont une astuce) ne se fait pas prononcer : on n'entend que de l'anglais correct */
    if (o.tip || (o.g && !o.say)) sp.style.display = 'none'; /* (04/12) o.g : un geste ou un objet (jour 1 polonais), rien à prononcer */
    /* retrouver de mémoire : une réplique déjà réussie 3 fois s'affiche d'abord en français ; il faut la dire en anglais,
       ou toucher une première fois pour voir l'anglais, puis une seconde pour la choisir (la recherche : le rappel apprend plus que la reconnaissance) */
    /* tout ou rien : si une réponse est à retrouver de mémoire, toutes passent en français (sinon la seule en français trahit la bonne) */
    const hide = recallAll && !o.again && !o.dk && !o.g && !!(o.tr[ui]);
    if (hide) {
      const en = el('span', null, o.tr[ui]), hint = el('div', 'fr', U.recallHint || 'Dis-le en anglais · touche pour voir');
      sp.style.visibility = 'hidden'; b.classList.add('recall'); b.append(en, hint, sp);
      b.onclick = () => { if (!b.classList.contains('shown')) { b.classList.add('shown'); en.textContent = o.t; hint.textContent = o.tr[ui]; sp.style.visibility = ''; return; } choose(o, maybe.has(o)); };
    } else {
      if (o.say) { const h = el('span', null, o.t + ' '); h.appendChild(el('b', 'say', o.say)); b.append(h, el('div', 'fr', o.tr[ui] || ''), sp); } else
      b.append(el('span', null, o.t), el('div', 'fr', o.tr[ui] || ''), sp);
      b.onclick = () => choose(o, maybe.has(o));
    }
    box.appendChild(b);
  });
  maybe = new Set();
  $('dMic').disabled = !micOK() || !curOpts.length;
  $('dHeard').textContent = curOpts.length ? (micOK() ? U.speakNow : U.noMic) : '';
}
/* slow : « Sorry, could you say that again? » → le personnage répète plus lentement ; une question d'écoute (n[3] = 'listen') ne s'affiche pas */
function go(id, line, queue, slow) { const n = DD().nodes[id]; if (dlgMode === 'review' && n[4]) curNpc = n[4]; const l = fill(line ? line[0] : n[0], CV()); render(l, line ? line[1] : n[1], n[2]); if (!line) { qLine = l; qLineTr = fill((n[1] || {})[ui] || '', CV()); } if (!line && n[3] === 'listen') { /* (30/11) question d'écoute : le texte reste caché, mais un bouton le montre, et il s'affiche seul après 8 s (sans voix enregistrée, on ne pouvait pas répondre) */
    const dl = $('dLine'), tok = (go.lt = (go.lt || 0) + 1), show = () => { if (go.lt === tok && dl.querySelector('.lsnBtn')) dl.textContent = l; };
    dl.textContent = '🔊 … '; const sb = el('button', 'lsnBtn', U.showTxt || 'Voir le texte'); sb.type = 'button'; sb.onclick = e => { e.stopPropagation(); show(); }; dl.appendChild(sb); $('dTrTxt').textContent = ''; setTimeout(show, 8000); } else go.lt = (go.lt || 0) + 1; lastWho = whoNow(); say(l, { queue, pitch: voiceP(), who: lastWho, rate: slow ? .72 : undefined, slow: !!slow }); }
function choose(o, spoken) {
  if (dlgMode === 'story' && window.PVStory) { const alt = PVStory.choose(o); if (alt) o = Object.assign({}, o, alt, { tip: null }); }
  /* une réponse touchée pendant que le micro écoute : on arrête l'écoute (sinon elle répondrait à la question suivante) */
  if (sess) sess.cancel();
  document.querySelectorAll('#dOpts .opt').forEach(b => b.classList.toggle('picked', b.firstChild && b.firstChild.textContent === o.t));
  $('dMe').textContent = U.you + ' : « ' + o.t + ' »';
  if (o.task) tasks[o.task] = true;
  if (o.task === 'order') setTimeout(() => questProgress('bakery'), 2600);
  if (!o.tip && !o.again && !o.dk && L) { L.recall = L.recall || {}; L.recall[o.t] = (L.recall[o.t] || 0) + 1; }
  if (L && dlgMode !== 'review' && dlgMode !== 'first' && !o.again && !o.dk && o.pl !== 0 && qLine && !/\{\w+\}/.test(o.t + qLine)) revLog(o);
  micFails = 0;
  if (o.tip && o.tip[ui]) { mistakes++; $('dTip').textContent = o.tip[ui]; $('dTip').classList.remove('hidden'); } else { if (o.tip) mistakes++; $('dTip').classList.add('hidden'); }
  if (spoken) { spokenSession++; P.spoken++; if (!o.tip) { addXP(5); praise(true); } setTimeout(() => questProgress('say'), 1500); }
  else if (!o.tip) praise(false);
  updMission();
  if (o.give) setTimeout(() => giveItem(o.give), 1600);
  if (o.to === 'END') {
    const e = (o.self && o.self[curNpc]) || o.reply || DD().nodes.end; render(e[0], e[1], null); lastWho = whoNow(); say(fill(e[0], CV()), { queue: true, pitch: voiceP(), who: lastWho });
    if (dlgMode === 'first') celebrateFirst();
    /* (01/12) on ferme quand l'habitant a fini de parler (au moins 3,2 s, au plus 12 s) : fermer coupait sa dernière phrase
       (« … for you », le policier qui parle de Maya) quand on touchait vite */
    if (curNpc) { const who = curNpc, fast = skipping; whenQuiet(() => { if (curNpc === who) { show(null); finishNpc(who); } }, fast ? 0 : 3200, fast ? 0 : 12000); return; }
    whenQuiet(() => { if (tasks.order && tasks.pay) win(); else show(null); }, 2400, 12000); return;
  }
  go(o.to, (o.self && o.self[curNpc]) || o.reply, true, o.again);
}
/* (11/12) bouton « Passer » des dialogues d'histoire (demande du 11/12) : choisit la bonne réponse à chaque étape, sans voix, jusqu'à la fin */
function skipDlg() {
  if (dlgMode !== 'story' || skipping) return;
  shush(); if (sess) sess.cancel(); skipping = true;
  try { for (let i = 0; i < 40 && dlgMode === 'story' && curOpts.length; i++) { const ok = x => !x.tip && !x.again && !x.dk; const o = curOpts.find(x => ok(x) && !/^no\d*$/.test(x.to)) || curOpts.find(ok) || curOpts[0]; /* (11/12) en polonais les mauvaises réponses mènent à « no… » sans astuce : Skip tournait en boucle (Maya, jour 3) */ const end = o.to === 'END'; choose(o, false); if (end) break; } }
  finally { skipping = false; }
}
if ($('dSkip')) $('dSkip').onclick = skipDlg;
function openDlg() { if (window.PVStory && PVStory.npc('baker')) return; curNpc = null; curDlg = null; dlgMode = null; $('dWho').textContent = S.baker; tasks.talk = true; discover('baker'); updMission(); $('dMe').textContent = ''; $('dTip').classList.add('hidden'); show('dlg'); go('start'); }
$('dReplay').onclick = () => say(lastLine, { pitch: voiceP(), who: lastWho });
let trManual = false;
$('dTr').onclick = () => { trManual = true; $('dlg').classList.toggle('tr'); };
/* débutant (A0/A1, ou version débutant de l'histoire) : traduction visible d'office ; A2 et plus : cachée, à la demande */
function beginner() { const s = L && L.story; if (s && s.cefr) return s.cefr === 'A0' || s.cefr === 'A1'; if (s && s.reg) return s.reg !== 'conf'; return true; }
function trDefault() { if (!trManual) $('dlg').classList.toggle('tr', beginner()); }
$('dMic').onclick = () => { if (sess) { stopListen(); return; } micReady(dMicGo); };
$('dNoMic').onclick = () => { setNoMic(true); toast(U.noMicOn); };
$('dUseMic').onclick = () => { setNoMic(false); toast(U.noMicOff); };
$('micNo').onclick = () => { setNoMic(true); toast(U.noMicOn); };
$('micYes').onclick = () => { setNoMic(false); micReady(dMicGo); };
function dMicGo() {
  const mic = $('dMic'), out = $('dHeard');
  markMaybe([]); $('dTip').classList.add('hidden');
  /* (11/12) « Dziękuję! » écrit et le geste 🙏 (dit « Dziękuję. ») menaient au même endroit mais restaient ex æquo : « pas sûr » à chaque fois */
  const mOpts = curOpts.filter((o, i) => !curOpts.slice(0, i).some(p => p.to === o.to && norm(p.say || p.t).join(' ') === norm(o.say || o.t).join(' ')));
  /* « une seconde… » tant que le navigateur n'écoute pas encore, puis « à toi » : sinon les premiers mots se perdent */
  mic.classList.add('wait'); out.textContent = U.micWait;
  listen(t => { out.textContent = '« ' + t + ' »'; }, alts => {
    const r = bestOpt(alts, mOpts);
    mlog('compris : ' + (r.sure ? '« ' + r.best.t + ' »' : 'pas sûr') + ' (' + r.ranked.slice(0, 3).map(x => x.s.toFixed(2)).join(' / ') + ')');
    out.textContent = '« ' + r.heard + ' »'; out.appendChild(el('small', null, U.heard));
    if (r.sure) { choose(r.best, true); return; }
    /* pas sûr : on montre les réponses possibles au lieu d'un simple « pas compris » */
    const cand = r.ranked.filter(x => x.s >= .3 && x.s >= r.bs - .15).slice(0, 2);
    if (cand.length) { markMaybe(cand.map(x => x.o)); $('dTip').textContent = fill(U.maybe, { h: r.heard }); $('dTip').classList.remove('hidden'); }
    else { micFails++; $('dTip').textContent = micFails >= 2 ? (U.touchIt || 'Pas grave : touche ta réponse, ou réessaie.') : U.notUnderstood; $('dTip').classList.remove('hidden'); const hu = DD().nodes.huh; if (hu) say(fill(hu[0], CV()), { pitch: voiceP(), who: whoNow() }); } /* (04/12) les dialogues du jour 1 polonais n'ont pas de « huh » : un micro qui ne comprenait pas plantait */
  }, err => micError(err, out), () => mic.classList.remove('on', 'wait'), alts => { const r = bestOpt(alts, mOpts); return r.sure && r.bs >= .85 && r.gap >= .25; },
  { ready: () => { mic.classList.remove('wait'); mic.classList.add('on'); out.textContent = U.listening; }, phrases: mOpts.map(o => o.say || o.t), good: alts => bestOpt(alts, mOpts).sure });
}

function openNpc(id) {
  if (window.PVStory && PVStory.npc(id)) return;
  const n = PV.NPCS[id]; if (!n) return;
  trDefault(); curNpc = id; curDlg = null; dlgMode = 'npc';
  const q = questToday();
  if (q && q.giver === id && !L.quest.told && !L.quest.done) { curDlg = questDlg(q); dlgMode = 'quest'; }
  else if ((L.friend[id] || 0) >= 1 && L.talked[id] !== today()) { const vs = [PV.FOLLOW[T]].concat((PV.FOLLOW2 || {})[T] || []); curDlg = vs[(dayNum() + Object.keys(PV.NPCS).indexOf(id)) % vs.length]; dlgMode = 'follow'; }
  $('dWho').textContent = n.name + ' · ' + (n.role[ui] || '') + '  ' + hearts(id);
  $('dMe').textContent = ''; $('dTip').classList.add('hidden');
  if (town && town.talkTo) town.talkTo(id);
  show('dlg'); go('start');
}
/* ---------- révision du jour « Hier à Édimbourg… » ----------
   La recherche (docs/recherche-apprentissage.md) : revoir une phrase un autre jour aide beaucoup à la retenir, et retrouver la réponse
   apprend plus que la reconnaître. On garde chaque question d'un personnage avec la bonne réponse ; le lendemain, on rejoue 3 à 4 de ces
   questions (les plus ratées et les plus anciennes d'abord). Les autres choix sont d'autres bonnes répliques : toujours de l'anglais correct. */
function revLog(o) {
  L.rev = L.rev || [];
  let r = L.rev.find(x => x.q === qLine);
  if (!r) { r = { q: qLine, qt: qLineTr, w: whoNow(), miss: 0, seen: 0, d: today() }; L.rev.push(r); if (L.rev.length > 60) L.rev.shift(); }
  if (o.tip) { r.miss++; return; }
  if (r.a !== o.t) { r.a = o.t; r.at = (o.tr || {})[ui] || ''; }
  r.d = today();
}
function maybeReview() {
  if (!L || !L.rev || L.revDay === today() || place !== 'town' || tab !== 'town') return;
  const busy = document.body.classList.contains('dlg-open') || !$('stCard').classList.contains('hidden') || !$('intro').classList.contains('hidden');
  if (busy) { setTimeout(maybeReview, 8000); return; }
  const pool = L.rev.filter(r => r.a && r.d !== today());
  if (pool.length < 3) return;
  const items = pool.slice().sort((a, b) => (b.miss - a.miss) || (a.seen - b.seen) || (a.d < b.d ? -1 : 1)).slice(0, 4);
  appCard(U.revTitle || (T === 'pl' ? (ui === 'fr' ? 'Hier à Wrocław…' : 'Yesterday in Wrocław…') : (ui === 'en' ? 'Yesterday in Edinburgh…' : 'Hier à Édimbourg…')), fill(U.revText || '{n} répliques à retrouver, environ une minute. Revoir les phrases un autre jour aide vraiment à les retenir.', { n: items.length }),
    [[U.revGo || 'C’est parti', () => startReview(items, pool)], [U.later || 'Plus tard', () => { L.revDay = today(); save(); }, 'btn ghost']]);
}
function appCard(title, text, buttons) {
  const c = $('stCard'); c.innerHTML = '';
  const box = el('div', 'stBox'); box.append(el('h2', null, title), el('p', null, text));
  buttons.forEach(([label, fn, cls]) => { const b = el('button', cls || 'btn', label); b.type = 'button'; b.onclick = () => { c.classList.add('hidden'); fn(); }; box.appendChild(b); });
  c.appendChild(box); c.classList.remove('hidden');
}
function startReview(items, pool) {
  const nodes = {}, opts = {};
  items.forEach((r, i) => {
    const id = i ? 'q' + i : 'start', next = i < items.length - 1 ? 'q' + (i + 1) : 'END';
    nodes[id] = [r.q, { [ui]: r.qt }, 'k' + i, undefined, r.w && r.w !== 'baker' ? r.w : null];
    /* leurres : d'abord d'autres répliques du même personnage (moins évidentes), puis les autres */
    const others = pool.filter(x => x !== r && x.a !== r.a && !r.a.includes(x.a) && !x.a.includes(r.a)).sort(() => Math.random() - .5).sort((x, y) => (y.w === r.w) - (x.w === r.w)).slice(0, 2);
    const list = [{ t: r.a, tr: { [ui]: r.at }, to: next }].concat(others.map(x => ({ t: x.a, tr: { [ui]: x.at }, to: id, reply: ['Sorry? ' + r.q, { [ui]: r.qt }], tip: { [ui]: U.revTry || 'Réécoute la question et réessaie.' } })));
    opts['k' + i] = list.sort(() => Math.random() - .5);
    r.seen = (r.seen || 0) + 1;
  });
  nodes.end = T === 'pl' ? ['Brawo! Do zobaczenia we Wrocławiu!', { [ui]: ui === 'fr' ? 'Bravo ! À tout de suite à Wrocław.' : 'Well done! See you in Wrocław.' }] : ['Well done! See you in Edinburgh.', { [ui]: ui === 'en' ? 'Well done! See you in Edinburgh.' : 'Bravo ! À tout de suite à Édimbourg.' }]; /* (04/12) Wrocław pour le polonais */
  nodes.huh = ['Sorry?', { [ui]: 'Pardon ?' }];
  curNpc = 'review'; curDlg = { nodes, opts }; dlgMode = 'review'; trDefault();
  $('dWho').textContent = U.revTitle || (T === 'pl' ? (ui === 'fr' ? 'Hier à Wrocław…' : 'Yesterday in Wrocław…') : (ui === 'en' ? 'Yesterday in Edinburgh…' : 'Hier à Édimbourg…')); $('dMe').textContent = ''; $('dTip').classList.add('hidden');
  show('dlg'); go('start');
}
function finishNpc(id) {
  const mode = dlgMode; curNpc = null; curDlg = null; dlgMode = null;
  document.body.classList.remove('storyDlg');
  if (mode === 'story') { if (window.PVStory) PVStory.dlgEnd(id); return; }
  if (mode === 'review') { L.revDay = today(); addXP(10, U.revDone || 'Révision du jour faite'); save(); return; }
  if (mode === 'quest') { L.quest.told = true; refreshMarkers(); toast(U.questTitle + ' · ' + questHint()); save(); return; }
  if (mode === 'first') { if (town && town.marker) town.marker(FIRST_WHO, 'heart', 4); setTimeout(announceQuest, 3500); return; }
  const first = !L.met[id];
  if (first) { L.met[id] = 1; addXP(15, fill(U.newFriend, { n: PV.NPCS[id].name })); }
  L.talked[id] = today(); friendUp(id, !first);
  setTimeout(() => questProgress('talk', id), 1400);
}
/* la photo de Maya dessinée (secours si la vraie prise de vue échoue) */
const MAYA_PHOTO = { url: 'assets/photo-maya.jpg?v=1', x: .374, y: .532 };
setTimeout(() => { try { new Image().src = MAYA_PHOTO.url; } catch (e) { /* */ } }, 6000); /* préchargée : la photo de Maya s'affiche sans attendre */
const PHOTO_SVG = `<div class="pol"><svg viewBox='0 0 300 210' xmlns='http://www.w3.org/2000/svg'><rect width='300' height='210' fill='#efe2cc'/><rect x='0' y='0' width='300' height='34' fill='#f6efe2'/><path d='M0 0h30v34q-15 10-30 0z' fill='#d8574a'/><path d='M30 0h30v34q-15 10-30 0z' fill='#f6efe2'/><path d='M60 0h30v34q-15 10-30 0z' fill='#d8574a'/><path d='M90 0h30v34q-15 10-30 0z' fill='#f6efe2'/><path d='M120 0h30v34q-15 10-30 0z' fill='#d8574a'/><path d='M150 0h30v34q-15 10-30 0z' fill='#f6efe2'/><path d='M180 0h30v34q-15 10-30 0z' fill='#d8574a'/><path d='M210 0h30v34q-15 10-30 0z' fill='#f6efe2'/><path d='M240 0h30v34q-15 10-30 0z' fill='#d8574a'/><path d='M270 0h30v34q-15 10-30 0z' fill='#f6efe2'/><rect x='196' y='54' width='84' height='72' rx='8' fill='#9cc3cf' stroke='#8a6a4a' stroke-width='6'/><path d='M238 54v72M196 90h84' stroke='#8a6a4a' stroke-width='4'/><rect x='0' y='168' width='300' height='42' fill='#c9a77c'/><rect x='58' y='112' width='56' height='64' rx='20' fill='#8a6a4a'/><rect x='76' y='118' width='20' height='40' fill='#f4efe6'/><path d='M86 120l-5 30h10z' fill='#3f6b4a'/><circle cx='86' cy='92' r='26' fill='#eec2a2'/><path d='M60 84q26-24 52 0z' fill='#6a6a72'/><rect x='58' y='80' width='60' height='8' rx='4' fill='#5a5a62'/><path d='M74 101q12 7 24 0q-12 3-24 0z' fill='#b8b8c0' stroke='#9a9aa4' stroke-width='3'/><circle cx='78' cy='92' r='5' fill='none' stroke='#3a2e26' stroke-width='2'/><circle cx='95' cy='92' r='5' fill='none' stroke='#3a2e26' stroke-width='2'/><ellipse cx='150' cy='150' rx='40' ry='10' fill='#f6efe2'/><rect x='146' y='150' width='8' height='30' fill='#7a5a3a'/><rect x='134' y='136' width='12' height='12' rx='3' fill='#ffffff'/><rect x='156' y='136' width='12' height='12' rx='3' fill='#ffffff'/><rect x='186' y='110' width='58' height='66' rx='22' fill='#f2c230'/><circle cx='215' cy='92' r='27' fill='#f2c230'/><circle cx='208' cy='96' r='17' fill='#e0b08e'/><circle cx='203' cy='95' r='2.5' fill='#3a2e26'/><path d='M200 105q6 3 11 0' stroke='#3a2e26' stroke-width='2' fill='none'/><circle cx='206' cy='130' r='4' fill='#c99a1c'/><circle cx='206' cy='148' r='4' fill='#c99a1c'/></svg><p></p></div>`;
/* (29/11) adopter un chat : choisir son nom (en anglais, des noms écossais), puis il te suit */
const CAT_PL = () => ({ title: ui === 'fr' ? 'Adopter ce chat ?' : 'Adopt this cat?', text: ui === 'fr' ? 'Il te suivra partout dans la ville. Choisis son nom :' : 'It will follow you all around town. Pick a name:', names: ['Mruczek', 'Filemon', 'Kluska', 'Pierożek'], later: ui === 'fr' ? 'Pas maintenant' : 'Not now', hello: ['Cześć, {n}! Teraz mieszkasz ze mną!', ui === 'fr' ? 'Salut, {n} ! Tu vis avec moi maintenant !' : 'Hi, {n}! You live with me now!'], petMine: ['Grzeczny kotek, {n}!', ui === 'fr' ? 'Gentil {n} !' : 'Good {n}!'], feedMine: ['Proszę, {n}! Smacznego!', ui === 'fr' ? 'Tiens, {n} ! Bon appétit !' : 'Here you are, {n}! Enjoy!'] });
const CAT_TXT = () => T === 'pl' ? Object.assign({}, (PV.STORY1 && PV.STORY1.side && PV.STORY1.side.cat) || {}, CAT_PL()) : (PV.STORY1 && PV.STORY1.side && PV.STORY1.side.cat) || { title: 'Adopter ce chat ?', text: 'Il te suivra partout. Choisis son nom :', names: ['Nessie', 'Haggis', 'Shortbread', 'Tartan'], later: 'Pas maintenant', hello: ['Hello, {n}! You live with me now!', 'Salut, {n} ! Tu vis avec moi maintenant !'], petMine: ['Good {n}!', 'Gentil chat !'], feedMine: ['Here you are, {n}!', 'Tiens, {n} !'], noFood: '« Meow! » {n} a faim, mais tu n’as plus de pâtée : la boutique de souvenirs en vend (£1 la boîte).', got: 'Adopté !' };
function adoptCard(id) {
  const X = CAT_TXT(), c = $('stCard') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'stCard' });
  c.innerHTML = ''; const box = el('div', 'stBox'); box.append(el('h2', null, X.title), el('p', null, X.text));
  const row = el('div', 'catNames');
  X.names.forEach(n => { const b = el('button', 'btn', n); b.type = 'button'; b.onclick = () => {
    c.classList.add('hidden'); L.myCat = { id, name: n, since: today() }; save(); if (town && town.adoptCat) town.adoptCat(id);
    const l = [X.hello[0].replace('{n}', n), X.hello[1].replace('{n}', n)]; say(l[0], { who: 'me' });
    PVA.gift('🐈', n, X.got, 'gift'); addXP(20); setTimeout(() => toast('« ' + l[0] + ' » — ' + l[1]), 1200);
  }; row.appendChild(b); });
  const no = el('button', 'btn ghost', X.later); no.type = 'button'; no.onclick = () => c.classList.add('hidden');
  box.append(row, no); c.appendChild(box); c.classList.remove('hidden');
}
const PV_SIDE_KEPT = () => (PV.STORY1 && PV.STORY1.side ? PV.STORY1.side.card.kept : '📷');
const PLACE_TAGS = new Set(['bakeryShop', 'bakery', 'pharmacy', 'townhall', 'phonebox', 'post', 'bookshop', 'cafe', 'florist', 'pub', 'milkbar']); /* (30/11) le café et le fleuriste gardaient un « ? » pour toujours : on ne peut pas encore découvrir leur mot */
/* ---------- cadeaux (29/11) : ce qu'un habitant t'offre se voit (la rose de Rosa à ta veste) ---------- */
const ITEMS = { rose: { e: '🌹', name: { fr: 'Rosa t’offre une rose', pl: 'Rosa daje ci różę' }, sub: { fr: 'Tu la portes à ta veste.', pl: 'Nosisz ją przy kurtce.' }, again: { fr: 'Tu portes déjà sa rose.', pl: 'Już nosisz jej różę.' }, wear: 'rose' } };
function giveItem(id) {
  const it = ITEMS[id]; if (!it || !P) return; P.items = P.items || {}; const first = !P.items[id]; if (first) { P.items[id] = today(); save(true); }
  if (it.wear === 'rose') { PVClay.playerLook.rose = true; if (town && town.wearRose) town.wearRose(); }
  const el = $('gift') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'gift' });
  el.innerHTML = '<i>' + it.e + '</i><b></b><span></span>'; el.querySelector('b').textContent = first ? (it.name[ui] || it.name.fr) : (it.again[ui] || it.again.fr); el.querySelector('span').textContent = first ? (it.sub[ui] || it.sub.fr) : '';
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); clearTimeout(giveItem.h); giveItem.h = setTimeout(() => el.classList.remove('show'), 3400); PVSFX('gift');
  if (first) { addXP(10); confetti(); }
}
/* ---------- les habitants viennent te voir ---------- */
let idleT = 0, lastVisit = 0, visits = 0;
const busyUI = () => (window.PVStory && PVStory.busy()) || SHEETS.some(p => !$(p).classList.contains('hidden')) || ['intro', 'win', 'onb', 'authOv'].some(p => $(p) && !$(p).classList.contains('hidden')) || document.body.classList.contains('photo');
/* les habitants ne viennent plus te chercher d'eux-mêmes (décidé le 28/11) ; ?visites pour réactiver */
const VISITS = /[?&]visites\b/.test(location.search);
setInterval(() => {
  if (!VISITS) return;
  if (!started || !town || !town.approach || place !== 'town' || tab !== 'town' || document.hidden || busyUI() || town.approaching()) { idleT = 0; return; }
  idleT++;
  const q = questToday(), pending = q && L.firstWin && !L.quest.told && !L.quest.done;
  if (pending && idleT >= (visits ? 45 : 8)) { if (town.approach(q.giver, () => { if (!busyUI()) openNpc(q.giver); })) { visits++; idleT = 0; } return; }
  if (!pending && idleT >= 35 && Date.now() - lastVisit > 150000) {
    const friends = Object.keys(PV.NPCS).filter(id => (L.friend[id] || 0) >= 1 && L.talked[id] !== today());
    const id = friends[(Math.random() * friends.length) | 0];
    if (id && town.approach(id, () => { if (!busyUI()) openNpc(id); })) { lastVisit = Date.now(); idleT = 0; }
  }
}, 1000);
/* ---------- amitié, demande du jour, collection, petite fête ---------- */
const hearts = id => { const f = (L && L.friend[id]) || 0; return '♥'.repeat(f) + '♡'.repeat(5 - f); };
function friendUp(id, tell) {
  const f = L.friend[id] || 0; if (f >= 5) return; L.friend[id] = f + 1; save();
  if (town && town.marker) town.marker(id, 'heart', 4);
  if (tell && f >= 1) setTimeout(() => toast(fill(U.friendUp, { n: PV.NPCS[id].name }) + ' ' + hearts(id)), 1800);
}
function questToday() {
  if (!L) return null;
  const d = dayNum(), c = country();
  if (!L.quest || L.quest.day !== d || !PV.QUESTS.some(q => q.id === L.quest.id && q[T])) {
    const pool = PV.QUESTS.filter(q => (q.c === '*' || q.c === c) && q[T]); if (!pool.length) return null;
    const q = pool[Math.floor(rng(d * 7 + (T === 'pl' ? 3 : 1))() * pool.length)];
    L.quest = { day: d, id: q.id, told: false, done: false, n: 0 };
  }
  return PV.QUESTS.find(q => q.id === L.quest.id);
}
function questDlg(q) { const ok = PV.QUEST_OK[T], f = q.type === 'find' && PV.QUEST_FIND && PV.QUEST_FIND[T]; return { nodes: { start: [q[T][0], q[T][1], 'a'], end: ok.reply, huh: PV.FOLLOW[T].nodes.huh }, opts: { a: [{ t: (f || ok).t, tr: (f || ok).tr, to: 'END' }] } }; }
function questHint() {
  const q = questToday(); if (!q) return '';
  const w = id => W[id] ? W[id][T] + ' (' + W[id][ui] + ')' : (PV.NPCS[id] ? PV.NPCS[id].name : id);
  return q.type === 'find' ? fill(U.questFind, { w: w(q.target) }) : q.type === 'talk' ? fill(U.questTalk, { w: w(q.target) }) : q.type === 'say' ? fill(U.questSay, { k: Math.min(L.quest.n || 0, q.n), t: q.n }) : U.questBakery;
}
function announceQuest() { const q = questToday(); if (!q || L.quest.told || L.quest.done || place !== 'town') return; refreshMarkers(); toast(fill(U.questFrom, { n: PV.NPCS[q.giver].name })); }
/* pendant le chapitre en cours, pas de demande du jour en parallèle : une seule mission à la fois */
function refreshMarkers() { if (!town || !town.marker) return; if (town.prop) town.prop('glasses', !!(L.story && !L.story.off && L.story.step === 'c2leo')); const sto = L.story && !L.story.off && L.story.step !== 'done', q = sto ? null : questToday(), sm = (window.PVStory && PVStory.marks) ? PVStory.marks() : []; Object.keys(PV.NPCS).forEach(id => town.marker(id, sm.includes(id) || (q && q.giver === id && !L.quest.told && !L.quest.done) ? 'quest' : null));
  /* boutiques à visiter : la boulangerie quand l'histoire t'envoie travailler, la cible d'une quête « trouve » en cours */
  if (town.shopMarks) { const s = L.story, ids = []; if (s && !s.off && (s.step === 'work' || s.step === 'c2tom' || s.step === 'c2morning')) ids.push('bakeryShop'); if (q && q.type === 'find' && L.quest.told && !L.quest.done) ids.push(q.target); if (window.PVStory && PVStory.shopMarks) PVStory.shopMarks().forEach(i => ids.push(i)); town.shopMarks(ids); }
  /* (01/12) grande affiche orange au-dessus de la cabine pendant l'appel à maman (le brief : on ne la voyait pas) */
  if (town.sign) { const sg = window.PVStory && PVStory.sign ? PVStory.sign() : null; town.sign(sg ? sg[0] : null, sg ? sg[1] : ''); } }
function questTarget(id) { const q = questToday(); return !!(q && q.type === 'find' && q.target === id && L.quest.told && !L.quest.done); }
function questProgress(type, id) {
  const q = questToday(); if (!q || !L.quest.told || L.quest.done || q.type !== type) return;
  let ok = false;
  if (type === 'find' || type === 'talk') ok = q.target === id;
  else if (type === 'say') { L.quest.n = (L.quest.n || 0) + 1; ok = L.quest.n >= q.n; if (!ok) { save(); updMission(); return; } }
  else ok = true;
  if (!ok) return;
  L.quest.done = true; refreshMarkers(); const g = PV.NPCS[q.giver];
  addXP(30, fill(U.questDone, { n: g.name })); friendUp(q.giver, false); confetti();
  if (town && town.cheer) { town.cheer(q.giver); town.marker(q.giver, 'heart', 5); }
  say(T === 'pl' ? 'Dziękuję!' : 'Thank you!', { pitch: g.pitch, who: q.giver }); updMission();
}
function collect(id, cid) {
  if (L.coll[cid]) return; L.coll[cid] = 1;
  const k = Object.keys(L.coll).filter(c => c.startsWith(id)).length, t = PV.COLLECT[id] || 5;
  if (k >= t) { addXP(50, U.collDone); confetti(); } else addXP(10, fill(U.collFound, { w: W[id][T], k, t }));
  updMission();
}
/* bravo ! grand mot qui rebondit, +XP qui s'envole, option en vert, petite pluie de confettis, l'habitant saute de joie */
const PRAISE = { fr: ['Parfait !', 'Super !', 'Excellent !', 'Bien dit !', 'Bravo !'], pl: ['Świetnie!', 'Super!', 'Doskonale!', 'Brawo!', 'Pięknie!'] };
function praise(spoken, word) {
  const words = PRAISE[ui] || PRAISE.fr, w = words[(Math.random() * words.length) | 0];
  const box = el('div', 'praise' + (spoken ? ' big' : '')); box.append(el('b', null, '✓ ' + w)); if (spoken) box.append(el('small', null, '+' + (word ? 10 : 5) + ' XP'));
  document.body.appendChild(box); setTimeout(() => box.remove(), 1600);
  const sel = document.querySelector('#dOpts .opt.picked'); if (sel) sel.classList.add('good');
  if (spoken) { burst(); if (curNpc && town && town.cheer) town.cheer(curNpc); if (navigator.vibrate) try { navigator.vibrate([18, 40, 18]); } catch (e) { /* none */ } }
}
function burst() {
  const box = el('div', 'burst'), C = ['#ffb547', '#7fd99a', '#ff7d6b', '#8ec5ff', '#fff8ee'];
  for (let i = 0; i < 26; i++) { const c = el('i'), a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110; c.style.setProperty('--dx', Math.cos(a) * d + 'px'); c.style.setProperty('--dy', Math.sin(a) * d - 40 + 'px'); c.style.background = C[i % C.length]; box.appendChild(c); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 1200);
}
function confetti(title) {
  const box = el('div', 'confetti'); const C = ['#ffb547', '#ff7d6b', '#7fd99a', '#8ec5ff', '#fff8ee', '#c8b6f0'];
  for (let i = 0; i < 70; i++) { const c = el('i'); c.style.left = (Math.random() * 100) + '%'; c.style.background = C[i % C.length]; c.style.animationDelay = (Math.random() * .5) + 's'; c.style.animationDuration = (1.6 + Math.random() * 1.4) + 's'; c.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)'; box.appendChild(c); }
  if (title) { const b = el('b', 'confTitle', title); box.appendChild(b); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3400);
}
const FIRST_WHO = 'maya';
function firstWin() {
  if (ONLINE) return; /* (30/11) pas de première leçon sur la place en ligne */
  if (!town) { setTimeout(firstWin, 300); return; }
  /* (04/12) on n'apparaît plus devant la fleuriste avec Rosa qui parle tout de suite : on arrive à la gare, et Maya vient te dire bonjour
     (comme le jour 1 prévu pour Wrocław, HISTOIRE-POLONAIS.md) */
  const W = FIRST_WHO, open = () => {
    curNpc = W; curDlg = PV.FIRST[T]; dlgMode = 'first';
    $('dWho').textContent = PV.NPCS[W].name + ' · ' + (PV.NPCS[W].role[ui] || '');
    $('dMe').textContent = ''; $('dTip').classList.add('hidden');
    if (town.talkTo) town.talkTo(W);
    setTimeout(() => { show('dlg'); go('start'); }, 600);
  };
  if (town.placeAtStation) town.placeAtStation();
  setTimeout(() => { if (!(town.approach && town.approach(W, open))) open(); }, 1800);
}
function celebrateFirst() {
  L.firstWin = 1; L.met[FIRST_WHO] = 1; L.talked[FIRST_WHO] = today(); friendUp(FIRST_WHO, false);
  confetti(U.firstWinTitle);
  if (town && town.cheer) town.cheer(FIRST_WHO);
  addXP(10, fill(U.firstWinText, { l: PV.IN_LANG[ui][T] }));
}
function greetPasserby(obj) {
  const list = PV.GREET[T] || [], g = list[(Math.random() * list.length) | 0]; if (!g) return;
  if (town && town.greet) town.greet(obj);
  say(g[0], { pitch: .9 + Math.random() * .4, who: 'passerby' }); toast('« ' + g[0] + ' » — ' + (g[1][ui] || ''));
}
function win() {
  show(null); L.missions++; addXP(50, U.xpMission);
  if (window.PVStory && PVStory.wage) setTimeout(() => PVStory.wage(), 900); /* (29/11) deux livres par client servi */
  $('winTitle').textContent = fill(U.winTitle, { l: PV.IN_LANG[ui][T] });
  $('winText').textContent = fill(U.winText, { b: S.baker });
  $('sW').textContent = L.found.length; $('sS').textContent = spokenSession; $('sX').textContent = '+' + xpSession;
  $('win').classList.remove('hidden'); save(true);
}
$('again').onclick = () => { $('win').classList.add('hidden'); tasks.order = tasks.pay = false; mistakes = 0; spokenSession = 0; xpSession = 0; updMission(); openDlg(); };
$('explore').onclick = () => $('win').classList.add('hidden');

/* ---------- histoires lues à voix haute ---------- */
let reading = null, playing = false, playTok = 0, slow = false, curSent = 0, storiesFrom = null;
function openStories() { storiesFrom = place; reading = null; showTab('stories'); renderStories(); }
function stopStory() { playing = false; playTok++; try { speechSynthesis.cancel(); } catch (e) { /* none */ } }
function renderStories() {
  const box = $('storiesIn'); box.innerHTML = '';
  if (reading) { renderReader(); return; }
  /* (30/11) les histoires se lisent dans la boulangerie (le livre sur la table du fond) : un bouton pour y retourner */
  if (storiesFrom) { const bk = el('button', 'btn sm'); bk.type = 'button'; bk.append(icon('back'), document.createTextNode(' ' + (U.backBakery || 'Retour à la boulangerie'))); bk.onclick = () => { stopStory(); reading = null; storiesFrom = null; showTab('town'); }; box.appendChild(bk); }
  box.append(el('h1', null, U.storiesTitle), el('p', 'lead', U.storiesSub + (U.storiesWhy ? ' ' + U.storiesWhy : '')));
  const grid = el('div', 'stories');
  PV.STORIES[T].forEach(st => {
    const b = el('button', 'story'); b.type = 'button';
    const cov = el('div', 'cover'); cov.style.background = st.bg; cov.appendChild(icon(st.icon));
    if (L.stories[st.id]) cov.appendChild(el('span', 'readTag', U.readDone + ' ✓'));
    const meta = el('div', 'meta'); meta.append(el('b', null, st.title), el('small', null, (st.tr[ui] || '') + ' · ' + U.beginner + ' · ' + fill(U.minRead, { n: st.min })));
    b.append(cov, meta); b.onclick = () => { reading = st; curSent = 0; readSeen = new Set(); renderStories(); };
    grid.appendChild(b);
  });
  box.appendChild(grid);
}
function renderReader() {
  const box = $('storiesIn'), st = reading; box.innerHTML = '';
  const top = el('div', 'rTop');
  const back = el('button', 'btn sm'); back.type = 'button'; back.append(icon('back'), document.createTextNode(U.back));
  back.onclick = () => { stopStory(); reading = null; renderStories(); };
  top.append(back, el('h2', null, st.title)); box.appendChild(top);
  box.appendChild(el('p', 'lead', (st.tr[ui] || '') + ' · ' + U.tapHint));
  const list = el('div', 'reader');
  st.s.forEach((s, i) => {
    const b = el('button', 'sent'); b.type = 'button'; b.dataset.i = i;
    let pos = 0;
    s[0].split(/(\s+)/).forEach(tok => {
      if (!tok || /^\s+$/.test(tok)) b.appendChild(document.createTextNode(tok));
      else { const w = el('span', 'w', tok); w.dataset.s = pos; b.appendChild(w); }
      pos += tok.length;
    });
    const tr = el('span', 'tr hidden', s[1][ui] || ''); b.appendChild(tr);
    b.onclick = () => { tr.classList.toggle('hidden'); if (!playing) { curSent = i; speakOne(i); } };
    list.appendChild(b);
  });
  box.appendChild(list);
  const ctl = el('div', 'rCtl');
  const pb = el('button', 'btn honey'); pb.type = 'button'; pb.id = 'pPlay';
  const sb = el('button', 'btn ghost', U.slow); sb.type = 'button'; sb.setAttribute('aria-pressed', String(slow)); if (slow) sb.style.borderColor = 'var(--honey)';
  sb.onclick = () => { slow = !slow; sb.setAttribute('aria-pressed', String(slow)); sb.style.borderColor = slow ? 'var(--honey)' : ''; };
  pb.onclick = () => { if (playing) { stopStory(); updPlay(); } else { playing = true; updPlay(); speakFrom(curSent); } };
  ctl.append(pb, sb); box.appendChild(ctl); updPlay();
}
function updPlay() { const pb = $('pPlay'); if (!pb) return; pb.textContent = ''; pb.append(icon(playing ? 'pause' : 'play'), document.createTextNode(playing ? U.pause : U.play)); }
function sentEl(i) { return document.querySelector('.sent[data-i="' + i + '"]'); }
function highlightSent(i) {
  document.querySelectorAll('.sent').forEach(s => s.classList.toggle('cur', +s.dataset.i === i));
  document.querySelectorAll('.w.hl').forEach(w => w.classList.remove('hl'));
  const s = sentEl(i); if (s) s.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function boundary(i) {
  return e => {
    if (e.name && e.name !== 'word') return;
    const s = sentEl(i); if (!s) return; let pick = null;
    s.querySelectorAll('.w').forEach(w => { if (+w.dataset.s <= e.charIndex) pick = w; });
    s.querySelectorAll('.w.hl').forEach(w => w.classList.remove('hl')); if (pick) pick.classList.add('hl');
  };
}
/* (30/11) fin d'histoire : chaque phrase entendue compte (en lecture continue ou en touchant les phrases une à une) ;
   quand toutes l'ont été, une carte de fin s'affiche sous le texte (son, récompense la 1re fois, relire / autres histoires) */
let readSeen = new Set();
function seenSent(i) { if (!reading) return; readSeen.add(i); if (readSeen.size >= reading.s.length && !reading.endShown) { reading.endShown = true; setTimeout(finishStory, 900); } }
function finishStory() {
  if (!reading || !$('storiesIn').querySelector('.reader')) return;
  const st = reading, first = !L.stories[st.id], box = $('storiesIn'); let paid = false;
  if (first) { L.stories[st.id] = 1; addXP(20, U.storyDone); paid = !!(window.PVStory && PVStory.bonus && PVStory.bonus(1)); save(); }
  const old = box.querySelector('.storyEnd'); if (old) old.remove();
  const card = el('div', 'storyEnd'); card.append(el('div', 'seIco', '🎉'), el('b', null, U.storyEnd || 'Bravo !'), el('p', null, first ? '+20 XP' + (paid ? ' · +£1' : '') : (U.storyAgainDone || '')));
  const row = el('div', 'seBtns'), again = el('button', 'btn sm ghost', U.storyAgain || '↺'), more = el('button', 'btn sm honey', U.storyMore || '📚');
  again.type = more.type = 'button';
  again.onclick = () => { stopStory(); readSeen = new Set(); st.endShown = false; curSent = 0; renderStories(); const r = $('storiesIn').querySelector('.reader'); if (r) r.scrollIntoView({ block: 'start' }); };
  more.onclick = () => { stopStory(); st.endShown = false; reading = null; renderStories(); };
  row.append(again, more); card.appendChild(row); box.appendChild(card);
  PVSFX('gift'); if (first && window.PVA && PVA.gift) PVA.gift('📖', st.title, (U.storyEnd || '') + ' +20 XP' + (paid ? ' · +£1' : ''), 'gift');
  card.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function speakOne(i) { highlightSent(i); seenSent(i); say(reading.s[i][0], { rate: slow ? .7 : .9, onboundary: boundary(i) }); }
function speakFrom(i) {
  if (!reading) return;
  if (i >= reading.s.length) {
    playing = false; curSent = 0; updPlay(); highlightSent(-1);
    if (!reading.endShown) { reading.endShown = true; finishStory(); }
    return;
  }
  curSent = i; highlightSent(i); seenSent(i); const tok = ++playTok;
  say(reading.s[i][0], { rate: slow ? .7 : .9, onboundary: boundary(i), onend: () => { if (tok !== playTok || !playing) return; setTimeout(() => { if (tok === playTok && playing) speakFrom(i + 1); }, 300); } });
}

/* ---------- mots : répétition espacée ---------- */
const GAP = [0, 1, 3, 7, 14, 30];
function dueCount() { if (!L) return 0; const d = dayNum(); return Object.values(L.cards).filter(c => c.due <= d).length; }
function renderDeck() {
  const ul = $('cards'); ul.innerHTML = ''; const ids = Object.keys(L.cards), d = dayNum();
  ids.sort((a, b) => L.cards[a].due - L.cards[b].due).forEach(id => {
    const w = W[id]; if (!w) return; const li = el('li');
    const box = el('div'); const b = el('b', null, w[T]);
    if (L.cards[id].due <= d) b.appendChild(el('span', 'due', U.due));
    box.append(b, el('div', 't', w[ui]));
    const p = el('button', 'ib'); p.type = 'button'; p.setAttribute('aria-label', U.listen); p.appendChild(icon('spk')); p.onclick = () => say(w[T], { who: 'word' });
    const r = el('button', 'ib', '×'); r.type = 'button'; r.setAttribute('aria-label', U.close);
    r.onclick = () => { delete L.cards[id]; save(); renderDeck(); if (curWord === id) updSave(); };
    li.append(box, p, r); ul.appendChild(li);
  });
  const due = dueCount();
  $('emptyDeck').classList.toggle('hidden', ids.length > 0); $('revBtn').classList.toggle('hidden', !ids.length);
  $('revTxt').textContent = U.review + (due ? ' · ' + fill(U.dueN, { n: due }) : '');
  updHud();
}
let queue = [];
function flash() {
  if (!queue.length) { $('fQ').textContent = U.reviewDone; $('fA').classList.add('hidden'); ['fShow', 'fAgain', 'fKnew'].forEach(i => $(i).classList.add('hidden')); return; }
  const w = W[queue[0]]; $('fQ').textContent = w[ui]; $('fA').textContent = w[T]; $('fA').classList.add('hidden');
  $('fShow').classList.remove('hidden'); $('fAgain').classList.add('hidden'); $('fKnew').classList.add('hidden');
}
$('revBtn').onclick = () => { const d = dayNum(); queue = Object.keys(L.cards).filter(id => L.cards[id].due <= d); $('flash').classList.remove('hidden'); flash(); $('flash').scrollIntoView({ behavior: 'smooth' }); };
$('fShow').onclick = () => { $('fA').classList.remove('hidden'); $('fShow').classList.add('hidden'); $('fAgain').classList.remove('hidden'); $('fKnew').classList.remove('hidden'); say(W[queue[0]][T], { who: 'word' }); };
$('fKnew').onclick = () => { const id = queue.shift(), c = L.cards[id]; c.box = Math.min(5, c.box + 1); c.due = dayNum() + GAP[c.box]; addXP(2); renderDeck(); flash(); };
$('fAgain').onclick = () => { const id = queue.shift(), c = L.cards[id]; c.box = 1; c.due = dayNum(); queue.push(id); save(); renderDeck(); flash(); };

/* ---------- progrès ---------- */
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function quizOfDay() {
  const r = rng(dayNum() * 31 + (T === 'pl' ? 7 : 0)), pool = IDS.slice();
  const pick = pool.splice(Math.floor(r() * pool.length), 1)[0], opts = [pick];
  while (opts.length < 4) opts.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return { id: pick, opts: opts.sort(() => r() - .5) };
}
function section(title) { const c = el('section', 'card'); if (title) c.appendChild(el('h3', null, title)); return c; }
function subP(txt, margin) { const p = el('p', 'sub', txt); p.style.margin = margin; return p; }
function renderProgress() {
  const box = $('progIn'); box.innerHTML = '';
  box.appendChild(el('h1', null, U.progTitle));
  const lv = levelOf(P.xp), lo = PV.LEVELS[lv], hi = PV.LEVELS[lv + 1];
  /* profil */
  const pc = section(null); const pr = el('div', 'profile');
  const av = el('div', 'bigAv', ((P.pseudo || U.levelNames[lv])[0] || '?').toUpperCase());
  const who = el('div'); who.append(el('b', null, P.pseudo || U.levelNames[lv]), el('span', 'lvl', U.level + ' ' + (lv + 1) + ' · ' + U.levelNames[lv] + ' · ' + P.xp + ' XP'));
  pr.append(av, who); pc.appendChild(pr);
  const bar = el('div', 'bar'); const bi = el('i'); bi.style.width = (hi ? (P.xp - lo) / (hi - lo) * 100 : 100) + '%'; bar.appendChild(bi); pc.appendChild(bar);
  pc.appendChild(subP(hi ? fill(U.nextLevel, { n: hi - P.xp, l: U.levelNames[lv + 1] }) : U.maxLevel, '8px 0 12px'));
  const s3 = el('div', 'stats3');
  [[L.found.length, U.wordsLearned], [Object.keys(L.met || {}).length, U.friends], [Object.keys(L.stories).length, U.storiesRead], [L.missions, U.missionsDone]].forEach(([n, t]) => { const d = el('div'); d.append(el('b', null, n), el('span', null, t)); s3.appendChild(d); });
  pc.appendChild(s3); box.appendChild(pc);
  /* (30/11) le classement en haut, mis en avant (ligue de la semaine) */
  if (SB) {
    const bc = section(null); bc.classList.add('league');
    const hd = el('div', 'lgHead'); hd.append(el('span', 'lgCup', '🏆'), el('b', 'lgT', U.weekTitle || U.boardTitle), el('small', 'lgLeft', fill(U.weekLeft || '', { n: weekDaysLeft() })));
    const ol = el('ol', 'board'); ol.id = 'boardList'; ol.appendChild(el('li', null, U.boardLoading));
    bc.append(hd, ol); const nx = el('p', 'lgNext'); nx.id = 'boardNext'; bc.appendChild(nx); if (!user) bc.appendChild(subP(U.boardGuest, '10px 0 0'));
    box.appendChild(bc); loadBoard();
  }
  /* objectif + série */
  const two = el('div', 'two');
  const gc = section(U.goalTitle); const gb = el('div', 'goalBox');
  const ring = el('div', 'bigRing'); ring.id = 'bigRing'; ring.style.setProperty('--p', Math.min(100, Math.round(P.secToday / (P.goal * 60) * 100)));
  const rin = el('div'); rin.append(document.createTextNode(Math.floor(P.secToday / 60)), el('small', null, '/ ' + P.goal + ' ' + U.minUnit)); ring.appendChild(rin);
  gb.appendChild(ring); gc.appendChild(gb);
  gc.appendChild(subP(U.goalPick, '10px 0 0'));
  const chips = el('div', 'chips');
  [5, 10, 15, 20].forEach(m => { const c = el('button', 'chip' + (P.goal === m ? ' on' : ''), m + ' ' + U.minUnit); c.type = 'button'; c.onclick = () => { P.goal = m; save(); updHud(); renderProgress(); }; chips.appendChild(c); });
  gc.appendChild(chips);
  const sc = section(null); const sb = el('div', 'streakBox'); sb.appendChild(icon('flame'));
  const sbt = el('div'); sbt.append(el('b', null, P.streak), el('div', 'sub', U.streakTitle)); sb.appendChild(sbt); sc.appendChild(sb);
  sc.appendChild(subP(U.streakHint, '10px 0 0'));
  two.append(gc, sc); box.appendChild(two);
  /* amis et collection */
  const fcs = section(U.friendsTitle), flist = el('div', 'friendList');
  Object.keys(PV.NPCS).forEach(id => { const known = (L.friend[id] || 0) > 0 || L.met[id]; const row = el('div', 'friendRow' + (known ? '' : ' unknown')); row.append(el('b', null, known ? PV.NPCS[id].name : '?'), el('span', 'sub', PV.NPCS[id].role[ui] || ''), el('span', 'hearts', hearts(id))); flist.appendChild(row); });
  fcs.appendChild(flist);
  const cId = { gb: 'unicorn', pl: 'dwarf' }[country()];
  if (cId) {
    const tot = PV.COLLECT[cId] || 5, got = Object.keys(L.coll).filter(c => c.startsWith(cId)).length;
    fcs.appendChild(el('h3', 'collH', U.collTitle + ' · ' + W[cId][T] + ' ' + got + '/' + tot));
    const slots = el('div', 'collSlots'); for (let i = 0; i < tot; i++) { const on = !!L.coll[cId + i]; slots.appendChild(el('span', 'slot ' + cId + (on ? ' on' : ''), on ? '' : '?')); }
    fcs.appendChild(slots); fcs.appendChild(subP(got >= tot ? U.collAll : fill(U.collLeft, { n: tot - got }), '8px 0 0'));
  }
  box.appendChild(fcs);
  /* quiz du jour */
  const qc = section(U.quizTitle); const q = quizOfDay(), key = dayNum() + '-' + T, doneQ = P.quizDay === key;
  qc.appendChild(subP(fill(U.quizQ, { w: W[q.id][T] }), '0'));
  const qo = el('div', 'qOpts');
  q.opts.forEach(id => {
    const b = el('button', 'qOpt', W[id][ui]); b.type = 'button';
    if (doneQ) { b.disabled = true; if (id === q.id) b.classList.add('ok'); else if (id === P.quizPick) b.classList.add('no'); }
    b.onclick = () => {
      P.quizDay = key; P.quizPick = id; P.quizRes = id === q.id ? 'ok' : 'no'; say(W[q.id][T], { who: 'word' });
      if (id === q.id) addXP(15, U.quizOk); else { toast(fill(U.quizNo, { a: W[q.id][ui] })); save(); }
      renderProgress();
    };
    qo.appendChild(b);
  });
  qc.appendChild(qo); if (doneQ) qc.appendChild(subP(U.quizDone, '10px 0 0'));
  box.appendChild(qc);
  /* compte */
  const ac = section(U.accTitle);
  if (user) {
    ac.appendChild(subP(fill(U.loggedAs, { e: user.email || '' }), '0 0 10px'));
    const out = el('button', 'btn line', U.logout); out.type = 'button';
    out.onclick = async () => { await SB.auth.signOut(); store.del('pv_guest'); location.reload(); };
    ac.appendChild(out);
  } else {
    ac.appendChild(subP(U.guestTxt, '0 0 10px'));
    const sv = el('button', 'btn honey wide', U.saveProg); sv.type = 'button'; sv.onclick = () => openAuth('signup');
    const li = el('button', 'link', U.haveAcc); li.type = 'button'; li.style.color = 'var(--coralD)'; li.onclick = () => openAuth('login');
    ac.append(sv, li);
  }
  box.appendChild(ac);
  /* langues */
  const lc = section(U.langTitle); const lt = el('div', 'two');
  const f1 = el('label', 'f'); f1.appendChild(el('span', null, U.speak)); const s1 = el('select'); (PV.UI_LANGS || ['fr', 'pl']).forEach(k => s1.add(new Option(U.langs[k] || k, k, false, k === ui))); f1.appendChild(s1);
  const f2 = el('label', 'f'); f2.appendChild(el('span', null, U.learn)); const s2 = el('select'); f2.appendChild(s2);
  const fillT = () => { s2.innerHTML = ''; ['en', 'pl'].forEach(k => { const o = new Option(U.learnLangs[k], k, false, k === T); o.disabled = k === 'pl' && s1.value === 'pl'; s2.add(o); }); if (s1.value === 'pl') s2.value = 'en'; };
  fillT(); s1.onchange = fillT;
  lt.append(f1, f2); lc.appendChild(lt);
  const ch = el('button', 'btn line', U.saveLang); ch.type = 'button';
  ch.onclick = async () => { P.ui = s1.value; P.t = s2.value; await save(true); location.reload(); };
  lc.appendChild(ch); box.appendChild(lc);
  box.appendChild(el('p', 'credit', U.voiceCredit));
}
async function loadBoard() {
  /* la semaine d'abord ; s'il n'y a encore personne (ou si la table ne garde pas les semaines), le mois */
  const q = k => SB.from('scores').select('user_id,pseudo,xp').eq('month', k).order('xp', { ascending: false }).limit(20);
  let res, weekly = true;
  try { res = await q(weekKey()); if (res.error || !res.data || !res.data.length) { weekly = false; res = await q(monthKey()); } } catch (e) { res = { error: e }; }
  const ol = $('boardList'); if (!ol) return; ol.innerHTML = '';
  const t = document.querySelector('.league .lgT'), lf = document.querySelector('.league .lgLeft'); if (t) t.textContent = weekly ? (U.weekTitle || U.boardTitle) : U.boardTitle; if (lf) lf.classList.toggle('hidden', !weekly);
  if (res.error || !res.data || !res.data.length) { ol.appendChild(el('li', null, U.boardEmpty)); return; }
  const MED = ['🥇', '🥈', '🥉']; let mi = -1;
  res.data.forEach((r, i) => {
    const me = user && r.user_id === user.id; if (me) mi = i;
    const li = el('li', (me ? 'me ' : '') + (i < 3 ? 'top' : ''));
    li.append(el('span', 'rk', MED[i] || String(i + 1)), el('span', null, r.pseudo || '—'), el('span', 'xp', r.xp + ' XP'));
    ol.appendChild(li);
  });
  const nx = $('boardNext');
  if (mi > 0 && nx) nx.textContent = fill(U.passX || '', { n: res.data[mi - 1].xp - res.data[mi].xp + 1, p: res.data[mi - 1].pseudo || '—' });
  else if (mi === 0 && nx) nx.textContent = U.firstPlace || '';
  if (weekly && mi >= 0) { myRank = mi + 1; updHud(); }
}
/* ton rang de la semaine (affiché à côté du niveau, en haut à gauche) : rafraîchi au démarrage puis toutes les 3 minutes */
async function refreshRank() {
  if (!SB || !user || weekBroken) return;
  try { const r = await SB.from('scores').select('user_id', { count: 'exact', head: true }).eq('month', weekKey()).gt('xp', P.weekXp || 0); if (!r.error && r.count != null) { myRank = r.count + 1; updHud(); } } catch (e) { /* */ }
}
setInterval(refreshRank, 180000); setTimeout(refreshRank, 6000);

boot().catch(err => { console.error(err); renderOnb(); $('onb').classList.remove('hidden'); });
/* accès pour l'histoire (story.js) */
/* (29/11) on s'éloigne d'un habitant en pleine discussion : on ferme (comme le bouton ×) */
window.PVWalkAway = () => { if ($('dlg').classList.contains('hidden')) return; show(null); };
window.PVA = {
  signup: () => openAuth('signup'), guest: () => !user, canAuth: () => typeof SB !== 'undefined' && !!SB, /* (08/12) proposer un compte */
  L: () => L, P: () => P, t: () => T, save: () => save(), town: () => town, today: () => today(), cardPhoto: () => cardPhoto, ui: () => ui,
  addFood(n) { L.catFood = Math.max(0, (L.catFood || 0) + n); save(); }, catFood: () => L.catFood || 0, hasCat: () => !!L.myCat,
  /* (29/11) une petite carte « objet ajouté » (accessoire acheté, cadeau) */
  gift(e, title, sub, snd) { const el = $('gift') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'gift' }); el.innerHTML = '<i></i><b></b><span></span>'; el.querySelector('i').textContent = e; el.querySelector('b').textContent = title; el.querySelector('span').textContent = sub || ''; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); clearTimeout(giveItem.h); giveItem.h = setTimeout(() => el.classList.remove('show'), 3400); confetti(); PVSFX(snd || 'gift'); },
  /* (29/11) une photo montrée par un habitant (la photo de Maya) : un polaroïd qu'on touche pour fermer */
  photoCard(cap) {
    const el = $('photoCard') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'photoCard' });
    /* (29/11) une vraie photo prise dans la ville (Pemberton et le ciré jaune devant le café), entourée au feutre par Maya,
       puis on zoome sur le ciré jaune ; dessin de secours si la prise de vue échoue */
    /* (01/12) image fixe préparée une fois (la scène posée devant le café, rendue sans l'horizon arrondi) : elle s'affiche tout de suite ;
       la prise de vue en direct montrait un mur et mettait longtemps */
    const sh = MAYA_PHOTO;
    if (sh) {
      const X = Math.max(.12, Math.min(.88, sh.x)) * 100, Y = Math.max(.15, Math.min(.85, sh.y)) * 100;
      el.innerHTML = `<div class="pol"><div class="shot"><div class="zw" style="transform-origin:${X}% ${Y}%"><img alt=""><span class="ring" style="left:${X}%;top:${Y}%"></span><span class="note" style="left:${X}%;top:${Y}%">?!</span></div></div><p></p></div>`;
      const im = el.querySelector('img'); im.onerror = () => { el.innerHTML = PHOTO_SVG; el.querySelector('p').textContent = cap || ''; }; im.src = sh.url;
    } else el.innerHTML = PHOTO_SVG;
    el.querySelector('p').textContent = cap || '';
    el.classList.remove('zoom'); el.classList.add('show'); el.onclick = () => el.classList.remove('show', 'zoom');
    clearTimeout(el.z); el.z = setTimeout(() => el.classList.add('zoom'), 1600);
    clearTimeout(el.h); el.h = setTimeout(() => el.classList.remove('show', 'zoom'), 9000);
  },
  /* une seule réplique, sans ouvrir de discussion (habitant déjà vu dans l'histoire) */
  line(who, en, tr, pitch) { if (town && town.wave) town.wave(who); say(en, { who, pitch: pitch || 1 }); toast('« ' + en + ' »' + (tr ? ' — ' + tr : '')); },
  openStory(who, label, dlg, pitch) { trDefault(); curNpc = who; curDlg = dlg; dlgMode = 'story'; storyPitch = pitch || 1; $('dWho').textContent = label; $('dMe').textContent = ''; $('dTip').classList.add('hidden'); document.body.classList.add('storyDlg'); if ($('dSkip')) $('dSkip').textContent = ({ fr: 'Passer ⏭', en: 'Skip ⏭', pl: 'Pomiń ⏭', es: 'Saltar ⏭', pt: 'Pular ⏭', it: 'Salta ⏭', de: 'Überspringen ⏭' })[ui] || 'Skip ⏭'; if (place === 'town' && town && town.talkTo && PV.NPCS[who]) town.talkTo(who); show('dlg'); go('start'); },
  closeDlg() { const who = curNpc; show(null); finishNpc(who); },
  freeStart() { if (!L.found.some(id => TOWN.has(id))) showIntro('town'); },
  reward(n) { addXP(n); },
  refreshMarkers: () => refreshMarkers(),
  stories: () => openStories(),
  /* recommencer : l'histoire seule (les mots restent), ou tout (nouveau joueur) */
  restart(all) {
    if (all) { P = normalizeP({ ui: P.ui, t: P.t }); ['pv_help', 'pv_nomic', 'pv_micInfo'].forEach(k => { try { localStorage.removeItem(k); } catch (e) { /* */ } }); }
    else L.story = null;
    /* on attend que la progression remise à zéro soit bien enregistrée (en ligne aussi) avant de recharger */
    clearTimeout(saveH); store.set('pv_guest', P);
    const go = () => location.reload();
    if (SB && user) SB.from('progress').upsert({ user_id: user.id, data: P, updated_at: new Date().toISOString() }).then(go, go); else setTimeout(go, 150);
  }
};
/* tests automatiques seulement (?test) */
if (/[?&]test\b/.test(location.search)) window.PVT = { give: id => giveItem(id), review: rv => { L.rev = rv; L.revDay = null; maybeReview(); }, trOn: () => $('dlg').classList.contains('tr'), openNpc, opts: () => curOpts, markMaybe, enterBakery, exitBakery, story: () => L && L.story, dlgOpen: () => !$('dlg').classList.contains('hidden') };
}
