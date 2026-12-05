/**
 * Moteur audio ultra-léger (précharge index.json au démarrage pour préserver
 * le geste utilisateur synchrone sur iPhone Safari).
 */
let voiceIndex = null;
let voiceIndexPromise = null;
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

export function preloadVoices() {
  if (voiceIndex) return Promise.resolve(voiceIndex);
  if (!voiceIndexPromise) {
    voiceIndexPromise = fetch('../audio/en/index.json')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((data) => {
        voiceIndex = data;
        return data;
      });
  }
  return voiceIndexPromise;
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

function launchVoiceFile(file, token) {
  if (muted || token !== voiceToken) return;
  if (currentVoice) {
    currentVoice.pause();
    currentVoice.currentTime = 0;
  }
  const audio = new Audio(`../audio/en/${file}`);
  audio.volume = 0.95;
  currentVoice = audio;
  audio.play().catch(() => {});
}

/**
 * Joue la réplique enregistrée d'un habitant (synchrone si index.json est préchargé -> OK iOS Safari).
 */
export function playVoice(voiceKey, text) {
  if (muted || !voiceKey || !text) return;
  const token = ++voiceToken;
  if (voiceIndex) {
    const file = voiceIndex[`${voiceKey}|${text}`];
    if (file) launchVoiceFile(file, token);
    return;
  }
  preloadVoices().then((idx) => {
    const file = idx[`${voiceKey}|${text}`];
    if (file) launchVoiceFile(file, token);
  });
}

export function stopVoice() {
  voiceToken++;
  if (currentVoice) {
    currentVoice.pause();
    currentVoice.currentTime = 0;
  }
}

/**
 * Joue un petit bruitage court sans bloquer les sons qui se chevauchent (safe iOS Safari).
 */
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
