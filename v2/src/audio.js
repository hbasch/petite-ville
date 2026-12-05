/**
 * Moteur audio ultra-léger (chargement à la demande, 0 décodage inutile au démarrage).
 * Lit les voix enregistrées de audio/en/ (via index.json) et les bruitages de assets/sons/.
 */
let voiceIndex = null;
let voiceIndexPromise = null;
let currentVoice = null;
let ambianceAudio = null;
let muted = false;
const sfxCache = new Map();

export function isMuted() {
  return muted;
}

export function setMuted(val) {
  muted = !!val;
  if (muted && currentVoice) {
    currentVoice.pause();
    currentVoice.currentTime = 0;
  }
  if (ambianceAudio) {
    if (muted) ambianceAudio.pause();
    else ambianceAudio.play().catch(() => {});
  }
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

async function getVoiceIndex() {
  if (voiceIndex) return voiceIndex;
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

/**
 * Joue la réplique enregistrée d'un habitant (ex: voiceKey='baker', text='Good morning!...').
 * Retourne true si un fichier audio existe et a été lancé.
 */
export async function playVoice(voiceKey, text) {
  if (muted || !voiceKey || !text) return false;
  const idx = await getVoiceIndex();
  const file = idx[`${voiceKey}|${text}`];
  if (!file) return false;

  if (currentVoice) {
    currentVoice.pause();
    currentVoice.currentTime = 0;
  }
  const audio = new Audio(`../audio/en/${file}`);
  audio.volume = 0.95;
  currentVoice = audio;
  audio.play().catch(() => {});
  return true;
}

export function stopVoice() {
  if (currentVoice) {
    currentVoice.pause();
    currentVoice.currentTime = 0;
  }
}

/**
 * Joue un petit bruitage court (mis en cache après la première lecture).
 */
export function playSfx(name, volume = 0.55) {
  if (muted) return;
  let audio = sfxCache.get(name);
  if (!audio) {
    audio = new Audio(`../assets/sons/${name}.mp3`);
    sfxCache.set(name, audio);
  }
  audio.volume = volume;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}
