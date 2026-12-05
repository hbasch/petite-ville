/**
 * Moteur audio bilingue (EN + PL) :
 * - Lit les vrais MP3 enregistrés dans audio/<lang>/ (index.json préchargé -> OK iOS Safari)
 * - Repli propre sur speechSynthesis (<lang>) si une réplique n'a pas encore de MP3 (0 coût API)
 */
const voiceIndexes = { en: null, pl: null };
const voicePromises = { en: null, pl: null };
let currentVoice = null;
let voiceToken = 0;
let ambianceAudio = null;
let muted = false;
const sfxCache = new Map();

export function isMuted() {
  return muted;
}

export function setMuted(val) {
  muted = !!val;
  if (muted) stopVoice();
  if (ambianceAudio) {
    if (muted) ambianceAudio.pause();
    else ambianceAudio.play().catch(() => {});
  }
}

export function preloadVoices(lang = 'en') {
  if (voiceIndexes[lang]) return Promise.resolve(voiceIndexes[lang]);
  if (!voicePromises[lang]) {
    voicePromises[lang] = fetch(`../audio/${lang}/index.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((data) => {
        voiceIndexes[lang] = data;
        return data;
      });
  }
  return voicePromises[lang];
}

export function startAmbiance() {
  if (muted) return;
  if (!ambianceAudio) {
    ambianceAudio = new Audio('../assets/sons/ambiance.mp3');
    ambianceAudio.loop = true;
    ambianceAudio.volume = 0.18;
  }
  ambianceAudio.play().catch(() => {});
}

export function pauseAmbiance() {
  if (ambianceAudio) ambianceAudio.pause();
}

function speakFallback(text, lang) {
  if (muted || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'pl' ? 'pl-PL' : 'en-GB';
    u.rate = 0.94;
    window.speechSynthesis.speak(u);
  } catch (_) {}
}

function launchVoiceFile(lang, file, token) {
  if (muted || token !== voiceToken) return;
  if (currentVoice) {
    currentVoice.pause();
    currentVoice.currentTime = 0;
  }
  if (window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
  const audio = new Audio(`../audio/${lang}/${file}`);
  audio.volume = 0.95;
  currentVoice = audio;
  audio.play().catch(() => {});
}

export function playVoice(voiceKey, text, lang = 'en') {
  if (muted || !voiceKey || !text) return;
  const token = ++voiceToken;
  const idx = voiceIndexes[lang];
  if (idx) {
    const file = idx[`${voiceKey}|${text}`];
    if (file) launchVoiceFile(lang, file, token);
    else speakFallback(text, lang);
    return;
  }
  preloadVoices(lang).then((loaded) => {
    if (muted || token !== voiceToken) return;
    const file = loaded[`${voiceKey}|${text}`];
    if (file) launchVoiceFile(lang, file, token);
    else speakFallback(text, lang);
  });
}

export function stopVoice() {
  voiceToken++;
  if (currentVoice) {
    currentVoice.pause();
    currentVoice.currentTime = 0;
  }
  if (window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
}

export function playSfx(name, volume = 0.55) {
  if (muted) return;
  let base = sfxCache.get(name);
  if (!base) {
    base = new Audio(`../assets/sons/${name}.mp3`);
    sfxCache.set(name, base);
  }
  if (base.readyState >= 2 && !base.paused) {
    const clone = base.cloneNode();
    clone.volume = volume;
    clone.play().catch(() => {});
    return;
  }
  base.volume = volume;
  if (base.readyState >= 1) {
    try { base.currentTime = 0; } catch (_) {}
  }
  base.play().catch(() => {});
}
