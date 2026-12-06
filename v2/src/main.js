import * as THREE from 'three';
import { SHARED_UNIFORMS, MOODS, createTapRingMaterial } from './shaders.js';
import { buildTown } from './town.js';
import { buildBakeryInterior } from './bakery.js';
import { buildCafeInterior } from './cafe.js';
import {
  buildCast,
  animatePerson,
  walkPersonTo,
  updateFigurineLook,
  upgradeToMeshy,
  addMeshyProp,
  addInstancedMeshyProp,
  setPlayerAccessory,
} from './characters.js';
import { WORLDS } from './worlds.js';
import { STORY_EN } from './story-en.js';
import { STORY_PL } from './story-pl.js';
import {
  preloadVoices,
  playVoice,
  stopVoice,
  playSfx,
  isMuted,
  setMuted,
  startAmbiance,
  pauseAmbiance,
} from './audio.js';

const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
  || (navigator.maxTouchPoints > 1 && innerWidth < 1024);

const qs = new URLSearchParams(location.search);
const qsLang = qs.get('lang');
const savedLang = (() => { try { return localStorage.getItem('chatterville_v2_lang'); } catch (_) { return null; } })();
const activeLang = (qsLang === 'pl' || qsLang === 'en') ? qsLang : (savedLang === 'pl' ? 'pl' : 'en');
const isPL = activeLang === 'pl';
const WORLD = WORLDS[activeLang];
try { localStorage.setItem('chatterville_v2_lang', activeLang); } catch (_) {}

// -----------------------------------------------------------------------------
// 1. RENDERER & SCÈNE (0 post-processing, 0 shadowMap, 0 allocation en boucle)
// -----------------------------------------------------------------------------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  stencil: false,
  powerPreference: 'high-performance',
});
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

const scene = new THREE.Scene();
const bgColor = new THREE.Color(MOODS[0].bg);
scene.background = bgColor;

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.5, 175);
camera.position.set(0, 10.5, 19.5);

const QUAL_MODES = ['AUTO', 'ECO', 'MAX'];
let qualIdx = 0;
let currentDpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75);

function applyResolution(dpr) {
  currentDpr = dpr;
  renderer.setPixelRatio(currentDpr);
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
applyResolution(currentDpr);
window.addEventListener('resize', () => applyResolution(currentDpr), { passive: true });

// -----------------------------------------------------------------------------
// 2. MONDE, INTÉRIEURS, HABITANTS & DÉCORS MESHY
// -----------------------------------------------------------------------------
const town = buildTown(scene, activeLang);
const bakery = buildBakeryInterior(scene, activeLang);
const cafe = buildCafeInterior(scene);
const { player, npcs, thief, indoorCustomer, cat, setSuitcaseHolder } = buildCast(scene, activeLang);

const npcById = Object.fromEntries(npcs.map((n) => [n.id, n]));
const tomNpc = npcById.tom;
const mayaNpc = npcById.maya;
const rosaNpc = npcById.rosa;
const leoNpc = npcById.leo;
const okaforNpc = npcById.okafor;
const fionaNpc = npcById.fiona;
const brodieNpc = npcById.brodie;
const jonesNpc = npcById.jones;
const pembertonNpc = npcById.pemberton;

const outdoorProps = [];
preloadVoices(activeLang);

let compileTimer = null;
const onMeshyReady = () => {
  clearTimeout(compileTimer);
  compileTimer = setTimeout(() => renderer.compile(scene, camera), 180);
};

upgradeToMeshy(player, '../assets/player.glb', 1.56, onMeshyReady);
const npcMeshyMap = {
  tom:    ['../assets/tom.glb',    1.65],
  rosa:   ['../assets/rosa.glb',   1.58],
  leo:    ['../assets/leo.glb',    1.62],
  maya:   ['../assets/maya.glb',   1.56],
  okafor: ['../assets/okafor.glb', 1.62],
};
for (const n of npcs) {
  const m = npcMeshyMap[n.id];
  if (m) upgradeToMeshy(n.person, m[0], m[1], onMeshyReady);
}
upgradeToMeshy(cat, '../assets/cat.glb', 0.56, onMeshyReady);

// Portes sculptées Meshy instanciées sur toutes les façades (1 seul draw call !)
addInstancedMeshyProp(town.group, '../assets/door.glb', town.doorSpots, onMeshyReady);

// Cabine téléphonique rouge à Édimbourg + vélo vintage + train sur la voie ferrée sud
const PHONEBOX_POS = { x: -5.2, z: 9.2 };
if (!isPL) {
  addMeshyProp(scene, '../assets/phonebox.glb', {
    x: PHONEBOX_POS.x,
    y: town.getGroundY(PHONEBOX_POS.x, PHONEBOX_POS.z),
    z: PHONEBOX_POS.z,
    ry: 0.45,
    h: 2.38,
  }, (w) => { outdoorProps.push(w); onMeshyReady(); });
  town.colliders.push({ x: PHONEBOX_POS.x, z: PHONEBOX_POS.z, r: 0.72 });
  town.wordSpots.push({ x: PHONEBOX_POS.x, z: PHONEBOX_POS.z, en: 'the red phone box', pl: 'budka telefoniczna', fr: 'la cabine rouge', r: 2.5 });
}

addMeshyProp(scene, '../assets/bicycle.glb', {
  x: 11.2,
  y: town.getGroundY(11.2, 2.4),
  z: 2.4,
  ry: -0.95,
  h: 1.15,
}, (w) => { outdoorProps.push(w); onMeshyReady(); });
town.colliders.push({ x: 11.2, z: 2.4, r: 0.65 });
town.wordSpots.push({ x: 11.2, z: 2.4, en: 'a bicycle', pl: 'rower', fr: 'un vélo', r: 2.3 });

let trainObj = null;
let trainMode = 'pass'; // 'pass' | 'depart' | 'parked'
let trainX = 0;
addMeshyProp(scene, '../assets/train.glb', {
  x: 0,
  y: 0.14,
  z: 20.6,
  ry: Math.PI * 0.5,
  h: 2.45,
}, (wrap) => {
  trainObj = wrap;
  outdoorProps.push(wrap);
  onMeshyReady();
});

const ringGeo = new THREE.RingGeometry(0.28, 0.42, 24);
ringGeo.rotateX(-Math.PI / 2);
const tapRing = new THREE.Mesh(ringGeo, createTapRingMaterial());
tapRing.position.y = 0.09;
tapRing.visible = false;
scene.add(tapRing);

renderer.compile(scene, camera);

// -----------------------------------------------------------------------------
// 3. AMBIANCES LUMINEUSES (Matin / Doré / Soir)
// -----------------------------------------------------------------------------
let moodIdx = 0;
let moodTransition = 0;
const targetMood = {
  bg: new THREE.Color(MOODS[0].bg),
  sunDir: new THREE.Vector3(...MOODS[0].sunDir).normalize(),
  sunColor: new THREE.Color(MOODS[0].sunColor),
  skyColor: new THREE.Color(MOODS[0].skyColor),
  skyZenith: new THREE.Color(MOODS[0].skyZenith),
  skyHorizon: new THREE.Color(MOODS[0].skyHorizon),
  groundColor: new THREE.Color(MOODS[0].groundColor),
  fogColor: new THREE.Color(MOODS[0].fogColor),
  rimColor: new THREE.Color(MOODS[0].rimColor),
  night: MOODS[0].night,
};

function selectMood(idx) {
  moodIdx = ((idx % MOODS.length) + MOODS.length) % MOODS.length;
  moodTransition = 1.5;
  const m = MOODS[moodIdx];
  targetMood.bg.set(m.bg);
  targetMood.sunDir.set(...m.sunDir).normalize();
  targetMood.sunColor.set(m.sunColor);
  targetMood.skyColor.set(m.skyColor);
  targetMood.skyZenith.set(m.skyZenith);
  targetMood.skyHorizon.set(m.skyHorizon);
  targetMood.groundColor.set(m.groundColor);
  targetMood.fogColor.set(m.fogColor);
  targetMood.rimColor.set(m.rimColor);
  targetMood.night = m.night;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) themeMeta.setAttribute('content', m.bg);
}

// -----------------------------------------------------------------------------
// 4. ÉTAT PERSISTANT PAR VILLE + RÉGLAGES JOUEUR
// -----------------------------------------------------------------------------
const SAVE_KEY = `chatterville_v2_state_v13_${activeLang}`;
const GLOBAL_KEY = 'chatterville_v2_profile';

let profile = {
  name: 'Alex',
  enReg: 'deb', // 'deb' | 'conf'
  plUi: 'fr',   // 'fr' | 'en'
};
try {
  const rawP = localStorage.getItem(GLOBAL_KEY);
  if (rawP) Object.assign(profile, JSON.parse(rawP));
} catch (_) {}

function saveProfile() {
  try { localStorage.setItem(GLOBAL_KEY, JSON.stringify(profile)); } catch (_) {}
}

const state = {
  started: false,
  ch: 1,
  step: isPL ? 'station' : 'start',
  coins: 0,
  flags: {},
  owned: [],
  worn: { head: null, neck: null, hand: null, back: null },
  catFood: 0,
  catAdopted: false,
  catName: isPL ? 'Mruczek' : 'Marmalade',
  collectedCoins: [],
  krasnale: [],
  phrases: [],
  lastPhoto: null,
  photoCount: 0,
  cardPhotoCount: 0,
  cardLines: [0, 0, 0],
};

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (_) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      Object.assign(state, parsed);
      state.flags = state.flags || {};
      state.worn = Object.assign({ head: null, neck: null, hand: null, back: null }, state.worn || {});
      state.owned = Array.isArray(state.owned) ? state.owned : [];
      state.collectedCoins = Array.isArray(state.collectedCoins) ? state.collectedCoins : [];
      state.krasnale = Array.isArray(state.krasnale) ? state.krasnale : [];
      state.phrases = Array.isArray(state.phrases) ? state.phrases : [];
    }
  } catch (_) {}
}
loadState();

town.setCollectedCoins(state.collectedCoins);
for (const slot of ['head', 'neck', 'hand', 'back']) {
  if (state.worn[slot]) setPlayerAccessory(player, slot, state.worn[slot]);
}
if (state.catAdopted && state.catName) cat.name = state.catName;

// -----------------------------------------------------------------------------
// 5. ÉLÉMENTS DOM & UTILITAIRES D'INTERFACE
// -----------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const splashEl = $('splash');
const hudTopEl = $('hudTop');
const dockEl = $('dock');
const bakeryDockEl = $('bakeryDock');
const promptWrap = $('promptWrap');
const talkBtn = $('talkBtn');
const talkLabel = $('talkLabel');
const enterDoorBtn = $('enterDoorBtn');
const worldActionBtn = $('worldActionBtn');
const sitBtn = $('sitBtn');
const wordTagEl = $('wordTag');
const wordTagTarget = $('wordTagTarget');
const wordTagFr = $('wordTagFr');
const captionBar = $('captionBar');
const captionTxt = $('captionTxt');
const captionNextBtn = $('captionNextBtn');
const nightOverlay = $('nightOverlay');
const nightTxt = $('nightTxt');
const dlgBox = $('dlgBox');
const dlgName = $('dlgName');
const dlgRole = $('dlgRole');
const dlgPhotoEl = $('dlgPhoto');
const revealTextBtn = $('revealTextBtn');
const dlgText = $('dlgText');
const dlgSub = $('dlgSub');
const dlgTip = $('dlgTip');
const dlgChoices = $('dlgChoices');
const dlgReplay = $('dlgReplay');
const dlgSkipTest = $('dlgSkipTest');
const micBtn = $('micBtn');
const micStatus = $('micStatus');
const storyModal = $('storyModal');
const storyCardInner = $('storyCardInner');
const fionaModal = $('fionaModal');
const bagModal = $('bagModal');
const postcardModal = $('postcardModal');
const mapModal = $('mapModal');
const wordsModal = $('wordsModal');
const settingsModal = $('settingsModal');
const photoModal = $('photoModal');
const serveBox = $('serveBox');
const toastEl = $('toast');

let inMenu = qs.get('go') !== '1';
let dlgOpen = false;
let serveOpen = false;
let captionOpen = false;
let scriptedBusy = false;
let indoorPlace = null; // null | 'bakery' | 'cafe'
let sittingBench = null;
let nearBench = null;
let nearestNpc = null;
let nearDoor = null;
let nearWorldAction = null;
let lastPromptSignature = '';
let lastWordKey = null;
let savedOutdoorPos = null;
let cafeOrderIdx = 0;
let plNagTimer = 0;

let toastTimer = null;
function showToast(msg, ms = 2600) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
}

function plTx(objOrEn, frFallback) {
  if (objOrEn && typeof objOrEn === 'object') {
    return profile.plUi === 'en' ? objOrEn.en : objOrEn.fr;
  }
  return profile.plUi === 'en' ? objOrEn : frFallback;
}

function recordPhrase(voice, target, fr) {
  if (!target) return;
  if (state.phrases.some((p) => p.target === target)) return;
  state.phrases.push({ voice: voice || null, target, fr: fr || '' });
  saveState();
}

// -----------------------------------------------------------------------------
// 6. CARTE POSTALE DE MAMAN (ÉTAT) & RAFRAÎCHISSEMENT DU HUD
// -----------------------------------------------------------------------------
function getPostcardStep() {
  if (isPL || !state.flags.call) return null;
  if (state.flags.mailGot) {
    if (state.flags.cardBought && !state.flags.cardWritten) return 'write';
    if (state.flags.cardWritten && !state.flags.cardSent) return 'box';
    if (state.photoCount > state.cardPhotoCount && state.lastPhoto) return 'post';
    return null;
  }
  if (state.flags.cardSent) {
    // Le courrier de maman arrive dès le Chapitre 2 (ou après une nuit / fin du chap. 1) !
    if (state.ch >= 2 || state.step === 'done1' || state.step === 'done2') return 'mail';
    return 'wait';
  }
  if (state.flags.cardWritten) return 'box';
  if (state.flags.cardBought) return 'write';
  return state.lastPhoto ? 'post' : 'photo';
}

function getObjectiveText() {
  if (isPL) {
    const o = STORY_PL.obj[state.step] || STORY_PL.obj.done2;
    return plTx(o);
  }
  const st = state.step;
  if (st === 'prologue' || st === 'start') return STORY_EN.obj.fountain;
  if (st === 'tom' || st === 'work') return STORY_EN.obj.work;
  if (st === 'errands') {
    if (state.flags.police && !state.flags.brush) return STORY_EN.obj.brush;
    if (!state.flags.police && state.flags.brush) return STORY_EN.obj.police;
    return STORY_EN.obj.errands;
  }
  if (st === 'phone') return STORY_EN.obj.phone;
  if (st === 'clue') return STORY_EN.obj.clue;
  if (st === 'lie') return STORY_EN.obj.lie;
  if (st === 'done1') return STORY_EN.obj.done1;
  if (st === 'c2morning') return STORY_EN.obj.c2morning;
  if (st === 'c2posters') {
    const n = [0, 1, 2].filter((i) => state.flags[`poster${i}`]).length;
    return STORY_EN.obj.c2posters.replace('{n}', n);
  }
  if (STORY_EN.obj[st]) return STORY_EN.obj[st];
  return STORY_EN.obj.done2;
}

function updateHud() {
  $('cityLabel').textContent = WORLD.city;
  $('coinPill').textContent = WORLD.formatMoney(state.coins);
  if (isPL) {
    const dayLbl = state.step === 'done2' ? 'Jours 1–2 ✓' : /^d2_/.test(state.step) ? 'Jour 2' : 'Jour 1';
    $('progPill').textContent = dayLbl;
  } else {
    const chLbl = state.step === 'done2' ? 'Chap. 1–2 ✓' : `Chap. ${state.ch || 1}`;
    $('progPill').textContent = chLbl;
  }

  const objTxt = getObjectiveText();
  $('missionTxt').textContent = objTxt;
  const isDone = state.step === 'done2';
  $('missionPill').classList.toggle('done', isDone);

  // Quête annexe Carte Postale (Édimbourg)
  const pcStep = getPostcardStep();
  const sidePill = $('sideQuestPill');
  const photoBtn = $('photoBtn');
  photoBtn.classList.toggle('needed', pcStep === 'photo');
  if (pcStep && pcStep !== 'wait') {
    const labels = {
      photo: '📷 Carte maman : prends une photo',
      post:  '📮 Carte maman : va voir Mrs Brodie à la poste',
      write: '✍️ Carte maman : écris ta carte (touche ici)',
      box:   '📮 Carte maman : glisse-la dans la boîte rouge',
      mail:  '💌 Du courrier de maman t’attend à la poste !',
    };
    $('sideQuestTxt').textContent = labels[pcStep] || '';
    sidePill.classList.toggle('hidden', !labels[pcStep]);
  } else {
    sidePill.classList.add('hidden');
  }

  // Visibilité des pièces au sol (débloquées dès le premier salaire à Édimbourg, ou libres à Wrocław)
  town.setCoinsVisible(isPL || !!state.flags.paid);

  // Visibilité des affiches « Lost dog » et des lunettes rouges de Leo
  if (!isPL) {
    for (let i = 0; i < 3; i++) {
      town.setPosterStuck(i, !!state.flags[`poster${i}`]);
    }
    town.leoGlassesMesh.visible = (state.ch >= 2 && !state.flags.key);
  } else {
    town.lostSuitcasesMesh.visible = (state.step === 'd2_town' || state.step === 'd2_counter');
  }
}

function refreshMenuMeta() {
  for (const [lid, elId] of [['en', 'metaEn'], ['pl', 'metaPl']]) {
    const el = $(elId);
    if (!el) continue;
    const w = WORLDS[lid];
    try {
      const raw = localStorage.getItem(`chatterville_v2_state_v13_${lid}`);
      const s = raw ? JSON.parse(raw) : null;
      const c = s && typeof s.coins === 'number' ? s.coins : 0;
      const tag = lid === 'pl'
        ? (s?.step === 'done2' ? 'Jours 1–2 ✓' : /^d2_/.test(s?.step || '') ? 'Jour 2' : 'Jour 1')
        : (s?.step === 'done2' ? 'Chap. 2 ✓' : `Chap. ${s?.ch || 1}`);
      el.textContent = `${tag} · ${w.formatMoney(c)}`;
    } catch (_) {
      el.textContent = lid === 'pl' ? 'Jour 1 · 0 zł' : 'Chap. 1 · £0';
    }
  }
}
refreshMenuMeta();

// -----------------------------------------------------------------------------
// 7. BANDEAU DE LÉGENDE (CAPTION), MODALES D'HISTOIRE & NUIT ÉTOILÉE
// -----------------------------------------------------------------------------
let captionCallback = null;
function showCaption(text, onNext = null) {
  captionOpen = true;
  input.hasTarget = false;
  tapRing.visible = false;
  captionTxt.textContent = text;
  captionNextBtn.textContent = (isPL && profile.plUi === 'en') ? 'Continue ›' : 'Continuer ›';
  captionCallback = onNext;
  promptWrap.classList.add('hidden');
  captionBar.classList.remove('hidden');
}

captionNextBtn.addEventListener('click', () => {
  playSfx('clic', 0.4);
  captionBar.classList.add('hidden');
  captionOpen = false;
  const cb = captionCallback;
  captionCallback = null;
  if (cb) cb();
});

function showStoryCard({ title, text, extraHtml = '', buttons = [] }) {
  storyCardInner.innerHTML = '';
  if (title) {
    const h2 = document.createElement('h2');
    h2.textContent = title;
    storyCardInner.appendChild(h2);
  }
  if (text) {
    const p = document.createElement('p');
    p.textContent = text;
    storyCardInner.appendChild(p);
  }
  if (extraHtml) {
    const wrap = document.createElement('div');
    wrap.innerHTML = extraHtml;
    storyCardInner.appendChild(wrap);
  }
  const actions = document.createElement('div');
  actions.className = 'story-actions';
  for (const btnCfg of buttons) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = btnCfg.secondary ? 'seg-btn' : 'talk-btn';
    b.textContent = btnCfg.label;
    b.addEventListener('click', () => {
      playSfx('clic', 0.45);
      storyModal.classList.add('hidden');
      if (btnCfg.onClick) btnCfg.onClick();
    });
    actions.appendChild(b);
  }
  storyCardInner.appendChild(actions);
  storyModal.classList.remove('hidden');
}

function playNightTransition(text, onMidpoint, onWake) {
  scriptedBusy = true;
  if (dlgOpen) closeDialog();
  nightTxt.textContent = text;
  nightOverlay.classList.remove('hidden');
  selectMood(2); // Soir
  setTimeout(() => {
    if (onMidpoint) onMidpoint();
  }, 1400);
  setTimeout(() => {
    selectMood(0); // Matin
    nightOverlay.classList.add('hidden');
    scriptedBusy = false;
    if (onWake) onWake();
  }, 3400);
}

// -----------------------------------------------------------------------------
// 8. MOTEUR DE DIALOGUE UNIFIÉ (EN Débutant/Confirmé + PL TPR/ALG + Micro)
// -----------------------------------------------------------------------------
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let activeRec = null;
let activeSession = null; // { name, role, voice, pitch, nodes, opts, currentKey, onEnd, isTest }
let testTracker = null;

function stopMic() {
  if (activeRec) {
    try { activeRec.stop(); } catch (_) {}
    activeRec = null;
  }
  micBtn.classList.remove('listening');
  micBtn.querySelector('span').textContent = 'Répondre à voix haute';
}

function fillNameTokens(str) {
  if (typeof str !== 'string') return '';
  const cleanName = (profile.name || 'Alex').replace(/[^A-Za-zÀ-ÿ\- ]/g, '').trim() || 'Alex';
  const letters = cleanName.toUpperCase().replace(/[^A-Z]/g, '').split('');
  const sp = letters.length ? letters.join(' - ') : 'A - L - E - X';
  const wrong = letters.slice();
  if (wrong.length > 1) {
    const tmp = wrong[0]; wrong[0] = wrong[1]; wrong[1] = tmp;
  } else {
    wrong.push('E');
  }
  return str
    .replace(/\{n\}/g, cleanName)
    .replace(/\{sp\}/g, sp)
    .replace(/\{sw\}/g, wrong.join(' - '));
}

function openStoryDialogue(whoKey, dlgSpec, onEnd = null, startKey = 'start') {
  if (isPL) {
    const info = STORY_PL.who[whoKey] || [whoKey, '', 1.0, whoKey];
    const nodes = {};
    for (const [k, arr] of Object.entries(dlgSpec.nodes)) {
      nodes[k] = {
        target: arr[0],
        fr: plTx(arr[1], arr[2]),
        optKey: arr[3],
        listen: !!dlgSpec.listenAll,
      };
    }
    startSession({
      id: whoKey,
      name: info[0],
      role: info[1],
      voice: dlgSpec.voice !== undefined ? dlgSpec.voice : info[3],
      pitch: info[2],
      nodes,
      opts: dlgSpec.opts,
      onEnd,
      startKey,
    });
    return;
  }

  // Anglais (Édimbourg) : gestion Débutant / Confirmé + {n} / {sp} / {sw}
  const info = STORY_EN.who[whoKey] || [whoKey, '', 1.0, null];
  const conf = profile.enReg === 'conf';
  const nodes = {};
  for (const [k, v] of Object.entries(dlgSpec.nodes)) {
    const targetRaw = (conf && v[3]) ? v[3] : v[0];
    const frObj = (conf && v[4]) ? v[4] : v[1];
    nodes[k] = {
      target: fillNameTokens(targetRaw),
      fr: fillNameTokens(frObj?.fr || ''),
      optKey: v[2],
      listen: Array.isArray(dlgSpec.listen) && dlgSpec.listen.includes(k),
    };
  }
  const opts = {};
  for (const [k, list] of Object.entries(dlgSpec.opts)) {
    opts[k] = list
      .filter((o) => !o.need || checkRequirement(o.need))
      .map((o) => ({
        ...o,
        target: fillNameTokens(conf && o.tc ? o.tc : o.t),
        fr: fillNameTokens((conf && o.trc ? o.trc.fr : o.tr?.fr) || ''),
        replyTarget: o.reply ? fillNameTokens(conf && o.reply[2] ? o.reply[2] : o.reply[0]) : null,
        replyFr: o.reply ? fillNameTokens(o.reply[1]?.fr || '') : null,
      }));
  }
  startSession({
    id: whoKey,
    name: info[0],
    role: info[1],
    voice: info[3],
    pitch: info[2],
    nodes,
    opts,
    onEnd,
    startKey,
    isTest: dlgSpec === STORY_EN.dlg.test,
  });
}

function openFreeDialogue(npcId, dlgObj) {
  const nodes = {};
  const opts = {};
  for (const [k, n] of Object.entries(dlgObj.nodes)) {
    nodes[k] = { target: n.target, fr: n.fr, optKey: k, done: n.done };
    opts[k] = (n.choices || []).map((c) => ({
      target: c.target,
      fr: c.fr,
      to: c.to || 'END',
      sfx: c.sfx,
      feedCat: c.feedCat,
    }));
  }
  startSession({
    id: npcId,
    name: dlgObj.name,
    role: dlgObj.role,
    voice: dlgObj.voice,
    pitch: dlgObj.pitch || 1.0,
    sfx: dlgObj.sfx,
    nodes,
    opts,
    startKey: dlgObj.start,
  });
}

function startSession(session) {
  activeSession = session;
  dlgOpen = true;
  input.hasTarget = false;
  tapRing.visible = false;
  promptWrap.classList.add('hidden');
  dockEl.classList.add('hidden');
  bakeryDockEl.classList.add('hidden');
  dlgBox.classList.remove('hidden');
  dlgSkipTest.classList.toggle('hidden', !session.isTest);
  playSfx('clochette', 0.35);
  renderSessionNode(session.startKey || 'start');
}

function renderSessionNode(nodeKey, customNode = null, tipText = '') {
  if (!activeSession) return;
  const node = customNode || activeSession.nodes[nodeKey];
  if (!node) {
    finishSession();
    return;
  }
  activeSession.currentKey = nodeKey;
  activeSession.currentNode = node;
  stopMic();
  micStatus.textContent = '';

  dlgName.textContent = activeSession.name;
  dlgRole.textContent = activeSession.role;
  dlgText.textContent = node.target;
  dlgSub.textContent = node.fr || '';

  // Mode TPR / Écoute pure : masque le texte cible par défaut (« Voir le texte »)
  if (node.listen) {
    dlgText.classList.add('hidden');
    revealTextBtn.classList.remove('hidden');
    revealTextBtn.textContent = (isPL && profile.plUi === 'en') ? '👂 Listen · Show Polish text' : '👂 Écoute bien · Voir le texte';
  } else {
    dlgText.classList.remove('hidden');
    revealTextBtn.classList.add('hidden');
  }

  if (node.photo) {
    dlgPhotoEl.src = node.photo;
    dlgPhotoEl.classList.remove('hidden');
  } else {
    dlgPhotoEl.classList.add('hidden');
  }

  if (tipText) {
    dlgTip.textContent = `💡 ${tipText}`;
    dlgTip.classList.remove('hidden');
  } else {
    dlgTip.classList.add('hidden');
  }

  const canSpeakNpc = !!(activeSession.voice || !isPL);
  dlgReplay.style.display = canSpeakNpc && !activeSession.sfx ? 'inline-flex' : 'none';
  if (activeSession.sfx && nodeKey === activeSession.startKey) {
    playSfx(activeSession.sfx, 0.55);
  } else if (canSpeakNpc && node.target) {
    recordPhrase(activeSession.voice || activeSession.id, node.target, node.fr);
    playVoice(activeSession.voice || activeSession.id, node.target, activeLang, activeSession.pitch || 1.0);
  }

  // Réponses proposées
  dlgChoices.innerHTML = '';
  const rawChoices = node.customChoices || activeSession.opts[node.optKey] || [];
  let hasSpokenChoice = false;

  for (const ch of rawChoices) {
    const labelTarget = ch.target ?? ch.t ?? '';
    const labelFr = ch.fr ?? (ch.tr ? plTx(ch.tr) : '');
    if (!ch.gesture) hasSpokenChoice = true;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `choice-btn${ch.gesture ? ' gesture' : ''}`;
    btn.innerHTML = `<span class="choice-en">${labelTarget}</span><span class="choice-fr">${labelFr}</span>`;
    btn.addEventListener('click', () => handleChoicePick(ch));
    dlgChoices.appendChild(btn);
  }

  micBtn.style.display = (SpeechRec && hasSpokenChoice && !activeSession.sfx) ? 'inline-flex' : 'none';
}

revealTextBtn.addEventListener('click', () => {
  dlgText.classList.remove('hidden');
  revealTextBtn.classList.add('hidden');
});

dlgSkipTest.addEventListener('click', () => {
  if (testTracker) testTracker.skipped = true;
  finishSession();
});

function handleChoicePick(ch) {
  if (!activeSession) return;
  playSfx(ch.sfx || 'clic', 0.45);

  if (ch.feedCat) {
    state.catFood = Math.max(0, state.catFood - 1);
    closeDialog();
    openCatAdoptCard();
    return;
  }

  if (ch.flag) applyStoryFlag(ch.flag);
  if (ch.photo) {
    dlgPhotoEl.src = ch.photo;
    dlgPhotoEl.classList.remove('hidden');
  }

  // Suivi du petit test de niveau CECRL avec Tom
  if (testTracker && ch.pl != null) {
    const lv = ch.lv || 1;
    testTracker.ans[lv] = (testTracker.ans[lv] || 0) + 1;
    if (ch.pl === 1) testTracker.ok[lv] = (testTracker.ok[lv] || 0) + 1;
    else testTracker.fail[lv] = true;
    if (testTracker.fail[lv] && testTracker.ans[lv] >= 2 && ch.to !== 'END') {
      renderReplyBridge("Don't worry. Let's talk in simple English!", 'Pas de souci, on va parler simplement !', 'END');
      return;
    }
  }

  // Si la réponse déclenche une réplique intermédiaire (ex: correction bienveillante ou remerciement final)
  const rTarget = ch.replyTarget || (Array.isArray(ch.reply) ? ch.reply[0] : null);
  const rFr = ch.replyFr || (Array.isArray(ch.reply) ? (typeof ch.reply[1] === 'string' ? plTx(ch.reply[1], ch.reply[2]) : ch.reply[1]?.fr || '') : '');
  if (rTarget) {
    renderReplyBridge(rTarget, rFr, ch.to, ch.tip || '', ch.photo || null);
    return;
  }

  // (06/12) comme le jeu principal : sans réplique, le personnage dit sa phrase de fin (« end »)
  const endNode = activeSession.nodes && activeSession.nodes.end;
  if ((!ch.to || ch.to === 'END') && endNode && endNode.target && activeSession.currentKey !== '_reply') {
    renderReplyBridge(endNode.target, endNode.fr, 'END');
    return;
  }
  if (!ch.to || ch.to === 'END') finishSession();
  else renderSessionNode(ch.to);
}

function renderReplyBridge(target, fr, nextKey, tip = '', photo = null) {
  renderSessionNode('_reply', {
    target,
    fr,
    photo,
    listen: false,
    customChoices: [
      {
        target: (!nextKey || nextKey === 'END')
          ? ((isPL && profile.plUi === 'en') ? 'Continue ›' : 'Continuer ›')
          : ((isPL && profile.plUi === 'en') ? 'Try again ›' : 'Réessayer ›'),
        fr: '',
        gesture: false,
        to: nextKey || 'END',
      },
    ],
  }, tip);
}

function finishSession() {
  const cb = activeSession?.onEnd || null;
  closeDialog();
  if (cb) setTimeout(cb, 180);
}

function closeDialog() {
  dlgOpen = false;
  activeSession = null;
  stopMic();
  stopVoice();
  dlgBox.classList.add('hidden');
  dlgSkipTest.classList.add('hidden');
  if (!inMenu && !captionOpen) {
    if (indoorPlace) bakeryDockEl.classList.remove('hidden');
    else dockEl.classList.remove('hidden');
  }
  lastPromptSignature = '';
}

dlgReplay.addEventListener('click', () => {
  if (activeSession && activeSession.currentNode) {
    playVoice(activeSession.voice || activeSession.id, activeSession.currentNode.target, activeLang, activeSession.pitch || 1.0);
  }
});
$('dlgClose').addEventListener('click', () => {
  if (scriptedBusy && activeSession?.onEnd) return; // Protège les séquences scénarisées en cours
  closeDialog();
});

// Reconnaissance vocale Web Speech API
function matchChoiceBySpeech(transcript, choices) {
  const clean = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
  const spoken = clean(transcript);
  if (!spoken.length) return null;
  let best = null, bestScore = 0;
  for (const ch of choices) {
    if (ch.gesture && !/[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(ch.target || ch.t || '')) continue;
    const words = clean(ch.target || ch.t || '');
    if (!words.length) continue;
    let hits = 0;
    for (const w of spoken) if (words.includes(w)) hits++;
    const score = hits / Math.max(1, Math.min(words.length, spoken.length));
    if (score > bestScore) { bestScore = score; best = ch; }
  }
  return bestScore >= 0.34 ? best : null;
}

if (SpeechRec) {
  micBtn.addEventListener('click', () => {
    if (!activeSession || !activeSession.currentNode) return;
    if (activeRec) { stopMic(); micStatus.textContent = ''; return; }
    stopVoice();
    const rec = new SpeechRec();
    rec.lang = WORLD.speechLang;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    activeRec = rec;
    micBtn.classList.add('listening');
    micBtn.querySelector('span').textContent = 'J’écoute…';
    micStatus.textContent = WORLD.micHint;

    rec.onresult = (ev) => {
      const heard = ev.results?.[0]?.[0]?.transcript || '';
      stopMic();
      const rawChoices = activeSession.currentNode.customChoices || activeSession.opts[activeSession.currentNode.optKey] || [];
      const matched = matchChoiceBySpeech(heard, rawChoices);
      if (matched) {
        micStatus.textContent = `✓ « ${heard} »`;
        setTimeout(() => handleChoicePick(matched), 320);
      } else {
        // (06/12) le personnage dit « Pardon ? » (« huh ») comme dans le jeu principal
        const huh = activeSession.nodes && activeSession.nodes.huh;
        micStatus.textContent = (huh && huh.target ? `${huh.target} ` : '') + `Entendu « ${heard} » : réessaie ou touche un bouton`;
        if (huh && huh.target) playVoice(activeSession.voice || activeSession.id, huh.target, activeLang, activeSession.pitch || 1.0);
      }
    };
    rec.onerror = () => { stopMic(); micStatus.textContent = 'Micro indisponible — touche une réponse'; };
    rec.onend = () => stopMic();
    try { rec.start(); } catch (_) { stopMic(); }
  });
}

// -----------------------------------------------------------------------------
// 9. DRAPEAUX D'HISTOIRE, BOUTIQUE DE FIONA, CARTE POSTALE & CHAT
// -----------------------------------------------------------------------------
let pendingShopPurchase = null;

function checkRequirement(req) {
  if (req === 'coins2') return state.coins >= 2;
  return !!state.flags[req];
}

function applyStoryFlag(flag) {
  state.flags[flag] = true;
  if (flag === 'paid' || flag === 'paid2') {
    state.coins += 5;
    playSfx('caisse', 0.6);
    showToast('Salaire de Tom reçu : +£5 !');
  } else if (flag === 'brush') {
    state.coins = Math.max(0, state.coins - 2);
    playSfx('cadeau', 0.5);
    showToast('🪥 Brosse à dents achetée (-£2) !');
  } else if (flag === 'police') {
    playSfx('etape', 0.5);
    showToast('📋 Plainte enregistrée · Dossier n° 247');
  } else if (flag === 'photo') {
    playSfx('cadeau', 0.55);
    showToast('📸 Photo de Maya ajoutée à tes affaires !');
  } else if (flag === 'key') {
    playSfx('cadeau', 0.65);
    showToast('🔑 Tu as le double des clés de la maison d’Arthur !');
  } else if (flag === 'buy' && pendingShopPurchase) {
    const it = pendingShopPurchase;
    pendingShopPurchase = null;
    state.coins = Math.max(0, state.coins - it.price);
    if (it.food) {
      state.catFood = (state.catFood || 0) + 1;
      playSfx('cadeau', 0.55);
      showToast(`${it.e} Pâtée achetée (×${state.catFood}) !`);
    } else {
      if (!state.owned.includes(it.id)) state.owned.push(it.id);
      state.worn[it.slot] = it.id;
      setPlayerAccessory(player, it.slot, it.id);
      playSfx('cadeau', 0.6);
      showToast(`${it.e} ${it.fr[0].toUpperCase() + it.fr.slice(1)} équipé(e) !`);
    }
  }
  updateHud();
  saveState();
}

// --- ÉTAL DE SOUVENIRS DE FIONA / KASIA (« la boutique est quelqu'un ! ») ---
function openFionaStall() {
  if (!isPL && !state.flags.paid) {
    const l = STORY_EN.after.fionaLocked;
    openFreeDialogue('fiona', {
      name: 'Fiona', role: 'La vendeuse de souvenirs', voice: null, pitch: 1.12, start: 's1',
      nodes: { s1: { target: l[0], fr: l[1], choices: [{ target: 'See you soon!', fr: 'À tout à l’heure !', to: null }] } },
    });
    return;
  }

  const items = isPL ? STORY_PL.shopItems : STORY_EN.shopItems;
  $('fionaTitle').textContent = isPL ? 'Étal de Kasia · Sklep z pamiątkami' : 'Étal de Fiona · Highland Gifts';
  $('fionaTip').textContent = `Tu as ${WORLD.formatMoney(state.coins)}. Touche un article neuf pour en demander le prix à ${fionaNpc.name} !`;
  const list = $('fionaList');
  list.innerHTML = '';

  for (const it of items) {
    const isFood = !!it.food;
    const owned = !isFood && state.owned.includes(it.id);
    const worn = owned && state.worn[it.slot] === it.id;
    const tag = isFood
      ? `${WORLD.formatMoney(it.price)}${state.catFood ? ` (×${state.catFood})` : ''}`
      : (worn ? '✓ Porté' : owned ? 'À toi · Porter' : WORLD.formatMoney(it.price));

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'map-item';
    btn.innerHTML = `
      <div>
        <span class="map-title">${it.e} ${it.fr[0].toUpperCase() + it.fr.slice(1)}</span>
        <span class="map-sub">${it.en}</span>
      </div>
      <span class="map-tag ${worn ? 'done' : ''}">${tag}</span>
    `;
    btn.addEventListener('click', () => {
      if (owned) {
        state.worn[it.slot] = worn ? null : it.id;
        setPlayerAccessory(player, it.slot, state.worn[it.slot]);
        playSfx('clic', 0.45);
        saveState();
        openFionaStall();
        return;
      }
      if (state.coins < it.price) {
        fionaModal.classList.add('hidden');
        showCaption(`Tu n’as pas assez d’argent : il te faut ${WORLD.formatMoney(it.price)} (tu as ${WORLD.formatMoney(state.coins)}). Ramasse des pièces sur la place ou sers des clients à la boulangerie !`);
        return;
      }
      fionaModal.classList.add('hidden');
      startFionaBuyConversation(it);
    });
    list.appendChild(btn);
  }
  fionaModal.classList.remove('hidden');
}

function startFionaBuyConversation(it) {
  pendingShopPurchase = it;
  if (isPL) {
    // Conversation d'achat simple en polonais avec Kasia
    openFreeDialogue('fiona', {
      name: 'Kasia', role: 'Sklep z pamiątkami', voice: null, pitch: 1.12, start: 's1',
      nodes: {
        s1: {
          target: 'Dzień dobry! W czym mogę pomóc?',
          fr: 'Bonjour ! Comment puis-je vous aider ?',
          choices: [{ target: `Ile kosztuje ${it.en}?`, fr: `Combien coûte ${it.fr} ?`, to: 's2' }],
        },
        s2: {
          target: `To kosztuje ${it.price} zł.`,
          fr: `Ça coûte ${it.price} zł.`,
          choices: [
            { target: 'Poproszę! Proszę bardzo.', fr: `Je le prends ! Voilà (${it.price} zł).`, to: 's3' },
            { target: 'Za drogo, dziękuję.', fr: 'C’est un peu trop cher, merci.', to: null },
          ],
        },
        s3: {
          target: 'Dziękuję bardzo! Pasuje ci idealnie!',
          fr: 'Merci beaucoup ! Ça te va à merveille !',
          choices: [{ target: 'Dziękuję!', fr: 'Merci !', to: null }],
        },
      },
    });
    // Valide l'achat quand on arrive à s3 : attachons un petit listener propre
    const origHandle = activeSession;
    if (origHandle) {
      origHandle.opts.s2[0].flag = 'buy';
    }
    return;
  }

  // Dialogue authentique V1 d'achat avec Fiona en anglais !
  const n = it.price;
  const w = `${STORY_EN.numbers[n] || n} ${n === 1 ? 'pound' : 'pounds'}`;
  const W = w[0].toUpperCase() + w.slice(1);
  const ce = /^une /.test(it.fr) ? `Cette ${it.fr.slice(4)}` : `Ce ${it.fr.replace(/^un /, '')}`;
  const thx = it.food ? 'Your cat will love it!' : 'It looks lovely on you!';
  const thxFr = it.food ? 'Ton chat va adorer !' : 'Ça te va à ravir !';

  const replaceVars = (str) => str
    .replace(/\{it\}/g, it.it)
    .replace(/\{en\}/g, it.en)
    .replace(/\{the\}/g, it.en.replace(/^an? /, 'the '))
    .replace(/\{w\}/g, w)
    .replace(/\{W\}/g, W)
    .replace(/\{fr\}/g, it.fr)
    .replace(/\{ce\}/g, ce)
    .replace(/\{n\}/g, String(n))
    .replace(/\{s\}/g, n > 1 ? 's' : '')
    .replace(/\{thx\}/g, thx)
    .replace(/\{thxFr\}/g, thxFr);

  const raw = STORY_EN.dlg.buy;
  const cloned = { nodes: {}, opts: {} };
  for (const [k, arr] of Object.entries(raw.nodes)) {
    cloned.nodes[k] = arr.map((x) => (typeof x === 'string' ? replaceVars(x) : x?.fr ? { fr: replaceVars(x.fr) } : x));
  }
  for (const [k, list] of Object.entries(raw.opts)) {
    cloned.opts[k] = list.map((o) => ({
      ...o,
      t: replaceVars(o.t),
      tc: o.tc ? replaceVars(o.tc) : undefined,
      tr: { fr: replaceVars(o.tr.fr) },
      reply: o.reply ? [replaceVars(o.reply[0]), { fr: replaceVars(o.reply[1].fr) }] : undefined,
    }));
  }
  openStoryDialogue('fiona', cloned);
}

$('fionaClose').addEventListener('click', () => fionaModal.classList.add('hidden'));
fionaModal.addEventListener('click', (e) => { if (e.target === fionaModal) fionaModal.classList.add('hidden'); });

// --- COMPOSITEUR DE CARTE POSTALE POUR MAMAN (Édimbourg · Mrs Brodie) ---
function openPostcardComposer() {
  const C = STORY_EN.postcard;
  $('pcThumb').src = state.lastPhoto || '../assets/logo.jpg';
  const addrEl = $('pcLiveAddr');
  addrEl.innerHTML = C.address.map((l) => `<div>${l}</div>`).join('');

  const msgEl = $('pcLiveMsg');
  const rowsEl = $('pcRows');
  const picks = state.cardLines.slice();

  const renderLiveText = () => {
    const cleanName = (profile.name || 'Alex').trim() || 'Alex';
    const lines = [
      `<strong>${C.dear}</strong>`,
      ...C.rows.map((r, idx) => r[picks[idx] || 0][0]),
      `<em>${C.love} ${cleanName}</em>`,
    ];
    msgEl.innerHTML = lines.map((l) => `<div>${l}</div>`).join('');
  };

  rowsEl.innerHTML = '';
  C.rows.forEach((rowOpts, rIdx) => {
    const rowDiv = document.createElement('div');
    rowDiv.className = 'pc-row';
    rowOpts.forEach((opt, oIdx) => {
      if (opt[2] && !state.flags[opt[2]]) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `pc-opt${picks[rIdx] === oIdx ? ' on' : ''}`;
      b.innerHTML = `<b>${opt[0]}</b><small>${opt[1]}</small>`;
      b.addEventListener('click', () => {
        picks[rIdx] = oIdx;
        rowDiv.querySelectorAll('.pc-opt').forEach((el) => el.classList.remove('on'));
        b.classList.add('on');
        renderLiveText();
        playVoice('you', opt[0], 'en', 1.05);
      });
      rowDiv.appendChild(b);
    });
    rowsEl.appendChild(rowDiv);
  });

  renderLiveText();
  $('pcConfirmBtn').onclick = () => {
    state.cardLines = picks;
    state.flags.cardWritten = true;
    saveState();
    updateHud();
    postcardModal.classList.add('hidden');
    playSfx('etape', 0.5);
    showCaption('✉️ Ta carte postale est écrite ! Approche-toi de la boîte aux lettres rouge juste à côté de la poste pour l’envoyer en France.');
  };
  postcardModal.classList.remove('hidden');
}

$('pcWriteClose').addEventListener('click', () => postcardModal.classList.add('hidden'));
$('sideQuestPill').addEventListener('click', () => {
  const k = getPostcardStep();
  if (k === 'write') openPostcardComposer();
  else if (k === 'photo') showCaption('Touche le bouton Appareil photo 📷 en haut à droite pour prendre une jolie vue d’Édimbourg !');
  else if (k === 'post' || k === 'mail') walkTo(9.0, 5.4);
  else if (k === 'box' && town.postboxSpot) walkTo(town.postboxSpot.x, town.postboxSpot.z + 1.0);
});

// --- ADOPTION DU CHAT ---
function openCatAdoptCard() {
  const names = isPL ? ['Mruczek', 'Pieróg', 'Krasnal', 'Bursztyn'] : ['Marmalade', 'Nessie', 'Haggis', 'Shortbread'];
  showStoryCard({
    title: `Adopter ${cat.name} ?`,
    text: 'Il te suivra partout dans la ville ! Choisis son petit nom :',
    buttons: names.map((nm) => ({
      label: `🐱 ${nm}`,
      onClick: () => {
        state.catAdopted = true;
        state.catName = nm;
        cat.name = nm;
        saveState();
        playSfx('ronron', 0.65);
        showToast(`${nm} t’a adopté et te suit partout !`);
      },
    })),
  });
}

// -----------------------------------------------------------------------------
// 10. SCÉNARIO ÉDIMBOURG (CHAPITRE 1 & CHAPITRE 2 COMPLETS)
// -----------------------------------------------------------------------------
function bootEdinburghStory() {
  if (!state.started || state.step === 'start') {
    const sc = STORY_EN.startCard;
    showStoryCard({
      title: sc.title,
      text: sc.text,
      buttons: [
        { label: sc.deb, onClick: () => startEnPrologue('deb', false) },
        { label: sc.test, onClick: () => startEnPrologue('deb', true) },
        { label: sc.conf, secondary: true, onClick: () => startEnPrologue('conf', false) },
      ],
    });
    return;
  }
  if (state.step === 'prologue') {
    placePlayerAtStationWithSuitcase();
    showCaption(STORY_EN.cap.arrive);
  } else if (state.step === 'tom') {
    triggerTomRescue();
  } else if (state.step === 'done1') {
    setTimeout(() => { if (state.step === 'done1' && !anyModalOpen() && !scriptedBusy) showEndCard1(); }, 1200);
  }
  updateHud();
}

function startEnPrologue(reg, withTest) {
  profile.enReg = reg;
  saveProfile();
  syncLangModeButton();
  state.started = true;
  state.ch = 1;
  state.step = 'prologue';
  state.flags.wantTest = !!withTest;
  saveState();
  placePlayerAtStationWithSuitcase();
  updateHud();
  showCaption(STORY_EN.cap.arrive);
}

function placePlayerAtStationWithSuitcase() {
  player.x = 0.0;
  player.z = 17.2;
  player.yaw = Math.PI;
  setSuitcaseHolder('player');
  trainMode = 'depart';
  trainX = 0;
}

function triggerThiefScene() {
  if (scriptedBusy || state.step !== 'prologue') return;
  scriptedBusy = true;
  input.hasTarget = false;
  tapRing.visible = false;

  thief.x = player.x - 4.8;
  thief.z = player.z - 3.6;
  thief.yaw = Math.atan2(player.x - thief.x, player.z - thief.z);
  thief.root.visible = true;

  walkPersonTo(thief, [[player.x - 0.95, player.z - 0.65]], 3.6, () => {
    openStoryDialogue('thief', STORY_EN.dlg.thief, () => {
      // Finn s'empare de ta grande valise rouge et détale !
      setSuitcaseHolder(thief);
      playSfx('erreur', 0.45);
      walkPersonTo(thief, [[-8.5, 8.5], [-16.0, 14.5]], 5.4, () => {
        thief.root.visible = false;
        setSuitcaseHolder(null);
      });
      setTimeout(() => {
        showCaption(STORY_EN.cap.stolen, () => {
          state.step = 'tom';
          saveState();
          updateHud();
          scriptedBusy = false;
          triggerTomRescue();
        });
      }, 1100);
    });
  });
}

function triggerTomRescue() {
  scriptedBusy = true;
  showCaption(STORY_EN.cap.someone, () => {
    // Tom sort exceptionnellement en courant de sa boulangerie !
    tomNpc.outdoorOverride = true;
    tomNpc.person.x = -7.1;
    tomNpc.person.z = -8.2;
    tomNpc.person.root.visible = true;
    walkPersonTo(tomNpc.person, [[player.x - 0.9, player.z - 0.8]], 3.5, () => {
      if (state.flags.wantTest) {
        delete state.flags.wantTest;
        testTracker = { ok: {}, fail: {}, ans: {}, skipped: false };
        openStoryDialogue('tom', STORY_EN.dlg.test, () => {
          let lv = 0;
          if (!testTracker.skipped) {
            for (let k = 1; k <= 3; k++) {
              if ((testTracker.ok[k] || 0) >= 2 && !testTracker.fail[k]) lv = k;
              else break;
            }
          }
          const cefr = ['A0', 'A1', 'A2', 'B1'][lv];
          profile.enReg = (cefr === 'A2' || cefr === 'B1') ? 'conf' : 'deb';
          saveProfile();
          syncLangModeButton();
          testTracker = null;
          showStoryCard({
            title: `Niveau estimé : ${cefr}`,
            text: profile.enReg === 'conf'
              ? 'Tu te débrouilles déjà bien ! L’histoire passe en anglais enrichi (modifiable à tout moment dans les Réglages).'
              : 'L’histoire démarre en version débutant claire et progressive (modifiable dans les Réglages).',
            buttons: [{
              label: 'Continuer avec Tom ›',
              onClick: () => openStoryDialogue('tom', STORY_EN.dlg.tomHelp, finishTomRescue, 'f1'),
            }],
          });
        });
      } else {
        openStoryDialogue('tom', STORY_EN.dlg.tomHelp, finishTomRescue);
      }
    });
  });
}

function finishTomRescue() {
  // Tom rentre À L'INTÉRIEUR de sa boulangerie !
  walkPersonTo(tomNpc.person, [[-7.1, -8.3]], 3.4, () => {
    tomNpc.outdoorOverride = false;
    if (!indoorPlace) tomNpc.person.root.visible = false;
  });
  scriptedBusy = false;
  state.step = 'work';
  saveState();
  updateHud();
  showToast('Suis Tom et entre dans la boulangerie !');
}

function runBakeryShift(customers, introKey, payKey, onDone) {
  scriptedBusy = true;
  const serveNext = (idx) => {
    if (idx >= customers.length) {
      indoorCustomer.root.visible = false;
      if (payKey) {
        openStoryDialogue('tom', STORY_EN.dlg[payKey], () => {
          scriptedBusy = false;
          if (onDone) onDone();
        });
      } else {
        scriptedBusy = false;
        if (onDone) onDone();
      }
      return;
    }
    const custId = customers[idx];
    updateFigurineLook(indoorCustomer, STORY_EN.customerLooks[custId]);
    indoorCustomer.x = -0.2;
    indoorCustomer.z = 2.6;
    indoorCustomer.yaw = Math.PI;
    indoorCustomer.root.visible = true;
    playSfx('clochette', 0.45);
    walkPersonTo(indoorCustomer, [[0.55, 0.72]], 2.5, () => {
      openStoryDialogue(custId, STORY_EN.dlg[custId], () => {
        walkPersonTo(indoorCustomer, [[-0.2, 2.7]], 2.8, () => {
          indoorCustomer.root.visible = false;
          serveNext(idx + 1);
        });
      });
    });
  };

  if (introKey) {
    openStoryDialogue('tom', STORY_EN.dlg[introKey], () => serveNext(0));
  } else {
    serveNext(0);
  }
}

function finishChapter1() {
  scriptedBusy = true;
  // On aperçoit le ciré jaune qui détale au sud !
  thief.x = 2.5;
  thief.z = 11.5;
  thief.root.visible = true;
  walkPersonTo(thief, [[0.0, 17.5]], 5.0, () => { thief.root.visible = false; });

  const C = STORY_EN.cap;
  showCaption(C.end, () => {
    showCaption(C.recap, () => {
      showCaption(C.recap2, () => {
        selectMood(2); // Soir pour écouter la cassette d'Arthur !
        showCaption(C.cassette1, () => {
          scriptedBusy = false;
          state.step = 'done1';
          saveState();
          updateHud();
          showEndCard1();
        });
      });
    });
  });
}

// (06/12) carte de fin du chapitre 1. Avant, « Explorer d’abord » ou un rechargement laissaient bloqué en « done1 » :
// on la repropose au chargement et en entrant chez Tom (le jeu principal relançait aussi le chapitre 2 au chargement).
function showEndCard1() {
  const ec = STORY_EN.endCard1;
  showStoryCard({
    title: ec.title,
    text: ec.text,
    buttons: [
      { label: ec.ok, onClick: startChapter2 },
      { label: ec.later, secondary: true, onClick: () => { selectMood(0); showToast('Entre chez Tom quand tu veux commencer le Chapitre 2.'); } },
    ],
  });
}

function startChapter2() {
  playNightTransition(
    STORY_EN.c2.cap.night,
    () => {
      if (indoorPlace) exitIndoor();
      player.x = -6.8;
      player.z = -7.2;
      player.yaw = 0.2;
    },
    () => {
      showCaption(STORY_EN.c2.cap.morning, () => {
        const c = STORY_EN.c2.card;
        showStoryCard({
          title: c.title,
          text: c.text,
          buttons: [{
            label: c.ok,
            onClick: () => {
              state.ch = 2;
              state.step = 'c2morning';
              saveState();
              updateHud();
            },
          }],
        });
      });
    }
  );
}

function stickLostDogPoster(idx) {
  if (state.flags[`poster${idx}`]) return;
  state.flags[`poster${idx}`] = true;
  town.setPosterStuck(idx, true);
  playSfx('etape', 0.55);
  saveState();
  updateHud();

  const count = [0, 1, 2].filter((i) => state.flags[`poster${i}`]).length;
  const afterStick = () => {
    showCaption(STORY_EN.c2.cap.poster.replace('{n}', count), () => {
      if (count >= 3) {
        showCaption(STORY_EN.c2.cap.postersDone, () => {
          state.step = 'c2intro';
          saveState();
          updateHud();
        });
      }
    });
  };

  if (idx === 0) {
    const bp = STORY_EN.after.brodiePoster;
    showToast(`Mrs Brodie : « ${bp[0]} »`, 3000);
  }
  afterStick();
}

function enterArthursHouseFinale() {
  scriptedBusy = true;
  const C = STORY_EN.c2.cap;
  playSfx('clochette', 0.55);
  showCaption(C.inside, () => {
    selectMood(2); // Soir
    showCaption(C.cassette2, () => {
      showCaption(C.crane, () => {
        showCaption(C.teaser, () => {
          scriptedBusy = false;
          state.step = 'done2';
          state.coins += 5;
          saveState();
          selectMood(0);
          updateHud();
          playSfx('cadeau', 0.65);
          showStoryCard({
            title: STORY_EN.c2.endCard.title,
            text: STORY_EN.c2.endCard.text,
            buttons: [{ label: STORY_EN.c2.endCard.ok }],
          });
        });
      });
    });
  });
}

// -----------------------------------------------------------------------------
// 11. SCÉNARIO WROCŁAW (JOUR 1 & JOUR 2 TPR/ALG + TOUTES LES VOIX ENREGISTRÉES)
// -----------------------------------------------------------------------------
function bootWroclawStory() {
  state.started = true;
  const st = state.step;
  if (st === 'station') {
    player.x = 0.0;
    player.z = 17.2;
    player.yaw = Math.PI;
    setSuitcaseHolder(null);
    trainMode = 'depart';
    trainX = 0;
    mayaNpc.person.x = 3.2;
    mayaNpc.person.z = 16.8;
    mayaNpc.person.root.visible = true;
    scriptedBusy = true;
    setTimeout(() => {
      showCaption(plTx(STORY_PL.cap.station1), () => {
        walkPersonTo(mayaNpc.person, [[0.9, 17.0]], 2.8, () => {
          openStoryDialogue('maya', STORY_PL.dlg.maya1, () => {
            scriptedBusy = false;
            state.step = 'follow';
            saveState();
            updateHud();
            // Maya marche vers la fontaine du Rynek !
            walkPersonTo(mayaNpc.person, [[0.0, 10.5], [1.6, 2.2]], 2.5);
          });
        });
      });
    }, 650);
  } else if (st === 'follow') {
    mayaNpc.person.x = 1.6;
    mayaNpc.person.z = 2.2;
  } else if (st === 'hungry') {
    mayaNpc.person.x = 1.6;
    mayaNpc.person.z = 2.2;
  } else if (st === 'bakery') {
    mayaNpc.person.x = -5.6;
    mayaNpc.person.z = -7.6;
  } else if (st === 'd2_morning') {
    startWroclawDay2Morning();
  } else if (st === 'd2_maya') {
    mayaNpc.person.x = -5.4;
    mayaNpc.person.z = -7.2;
  } else if (st === 'd2_station') {
    okaforNpc.person.x = 1.8;
    okaforNpc.person.z = 17.2;
    okaforNpc.person.root.visible = true;
    mayaNpc.person.x = -1.4;
    mayaNpc.person.z = 16.9;
    trainMode = 'parked';
  } else if (st === 'd2_town' || st === 'd2_counter') {
    setupRatuszCounterActors();
  } else if (st === 'd2_maya6') {
    setSuitcaseHolder('player');
    mayaNpc.person.x = 1.8;
    mayaNpc.person.z = -7.8;
  } else if (st === 'd2_milk') {
    setupMilkBarEveningActors();
  } else if (st === 'done2') {
    okaforNpc.person.x = -10.8;
    okaforNpc.person.z = -1.8;
    okaforNpc.person.root.visible = true;
  }
  updateHud();
}

function showPolishWordsModal(wordList, titleEn, titleFr, onContinue) {
  // Enregistre aussi chaque mot dans le carnet du joueur !
  for (const [w, , en, fr] of wordList) {
    recordPhrase('maya', w, profile.plUi === 'en' ? en : fr);
  }
  const title = plTx(titleEn, titleFr);
  const sub = plTx(
    'You heard and understood these 12 Polish words today! Tap any card to hear Maya pronounce it:',
    'Tu as entendu et compris ces 12 mots polonais aujourd’hui ! Touche une carte pour réécouter la voix de Maya :'
  );

  storyCardInner.innerHTML = '';
  const h2 = document.createElement('h2');
  h2.textContent = title;
  const p = document.createElement('p');
  p.textContent = sub;
  const grid = document.createElement('div');
  grid.className = 'plw-grid';

  for (const [w, ico, en, fr] of wordList) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'plw-btn';
    b.innerHTML = `<i>${ico}</i><b>${w}</b><small>${plTx(en, fr)}</small>`;
    b.addEventListener('click', () => playVoice('maya', w, 'pl', 1.1));
    grid.appendChild(b);
  }

  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'talk-btn';
  ok.style.width = '100%';
  ok.style.justifyContent = 'center';
  ok.textContent = plTx('Continue ›', 'Continuer ›');
  ok.addEventListener('click', () => {
    playSfx('clic', 0.45);
    storyModal.classList.add('hidden');
    if (onContinue) onContinue();
  });

  storyCardInner.append(h2, p, grid, ok);
  storyModal.classList.remove('hidden');
}

function finishWroclawDay1() {
  playNightTransition(
    'Dobranoc… 🌙',
    () => {
      if (indoorPlace) exitIndoor();
      player.x = -6.8;
      player.z = -7.2;
      player.yaw = 0.2;
    },
    () => {
      showPolishWordsModal(STORY_PL.wordsDay1, 'Your first words', 'Tes premiers mots en polonais', () => {
        state.step = 'd2_morning';
        state.coins += 5;
        saveState();
        startWroclawDay2Morning();
      });
    }
  );
}

function startWroclawDay2Morning() {
  updateHud();
  if (!indoorPlace) enterIndoor('bakery');
  showCaption(plTx(STORY_PL.cap.morning2), () => {
    openStoryDialogue('tom', STORY_PL.dlg.tom2, () => {
      exitIndoor();
      state.step = 'd2_maya';
      mayaNpc.person.x = -5.4;
      mayaNpc.person.z = -7.2;
      mayaNpc.person.yaw = -0.6;
      saveState();
      updateHud();
    });
  });
}

function setupRatuszCounterActors() {
  okaforNpc.person.root.visible = false;
  town.lostSuitcasesMesh.visible = true;
  rosaNpc.person.x = -0.9;
  rosaNpc.person.z = -8.6;
  rosaNpc.person.yaw = 0.1;
  mayaNpc.person.x = 2.2;
  mayaNpc.person.z = -8.2;
  mayaNpc.person.yaw = -0.4;
}

function showBabciaPostcardModal() {
  state.flags.babciaCard = true;
  saveState();
  showStoryCard({
    title: plTx('Babcia’s Postcard', 'La carte postale de Babcia'),
    text: plTx(STORY_PL.cap.postcardIntro),
    extraHtml: `
      <div class="babcia-card">
        <div class="babcia-pic">
          <i>🏛️</i>
          <span>Wrocław · Rynek</span>
          <span style="font-size:24px;margin-top:4px;">👵</span>
        </div>
        <div class="babcia-txt">
          <em>« Kochanie,<br>czekam na ciebie.<br>Babcia »</em>
          <b>📍 ul. Kuźnicza 7</b>
        </div>
      </div>
    `,
    buttons: [{
      label: plTx('Show Maya ›', 'Montrer à Maya ›'),
      onClick: () => {
        state.step = 'd2_maya6';
        saveState();
        updateHud();
        openStoryDialogue('maya', STORY_PL.dlg.maya6, () => {
          state.step = 'd2_milk';
          saveState();
          setupMilkBarEveningActors();
          updateHud();
        });
      },
    }],
  });
}

function setupMilkBarEveningActors() {
  selectMood(1); // Heure dorée du soir !
  setSuitcaseHolder(null); // Valise déposée dans ta chambre chez Tom
  tomNpc.outdoorOverride = true;
  tomNpc.person.x = -10.8;
  tomNpc.person.z = -1.6;
  tomNpc.person.yaw = 0.7;
  tomNpc.person.root.visible = true;
  walkPersonTo(mayaNpc.person, [[-9.8, -0.6]], 2.6);
}

function runMilkBarPierogiScene() {
  scriptedBusy = true;
  openStoryDialogue('tom', STORY_PL.dlg.tom3, () => {
    playVoice('maya', 'Smacznego!', 'pl', 1.12);
    showToast('Maya : « Smacznego! » 🥟');
    setTimeout(() => {
      playNightTransition(
        'Smacznego! … Dobranoc 🌙',
        () => {
          tomNpc.outdoorOverride = false;
          tomNpc.person.root.visible = false;
          okaforNpc.person.x = -10.8;
          okaforNpc.person.z = -1.8;
          okaforNpc.person.root.visible = true;
          mayaNpc.person.x = 8.5;
          mayaNpc.person.z = 1.2;
          player.x = 0.0;
          player.z = 3.2;
        },
        () => {
          scriptedBusy = false;
          showPolishWordsModal(STORY_PL.wordsDay2, 'Your new words', 'Tes nouveaux mots du Jour 2', () => {
            state.step = 'done2';
            state.coins += 10;
            saveState();
            updateHud();
            playSfx('cadeau', 0.6);
            showCaption(plTx(STORY_PL.cap.done2));
          });
        }
      );
    }, 1200);
  });
}

// -----------------------------------------------------------------------------
// 12. INTERACTION AVEC LES HABITANTS, LES PORTES & LES OBJETS DU MONDE
// -----------------------------------------------------------------------------
function handleTalkToNpc(npc) {
  if (!npc || scriptedBusy) return;

  // Chat Marmalade / Kotek
  if (npc.isCat) {
    const choices = [{ target: `Caresser ${cat.name} 🐾`, fr: 'Il ronronne au soleil.', to: null, sfx: 'ronron' }];
    if (state.catFood > 0 && !state.catAdopted) {
      choices.unshift({ target: `Donner la pâtée (${state.catFood}) 🥫`, fr: 'L’adopter pour qu’il te suive partout !', feedCat: true });
    }
    openFreeDialogue('marmalade', {
      name: cat.name, role: cat.role, voice: null, sfx: 'miaou', start: 's1',
      nodes: { s1: { target: 'Mrrrrow… ♪', fr: `${cat.name} se frotte joyeusement contre tes jambes.`, choices } },
    });
    return;
  }

  // Boutique de souvenirs : Fiona (EN) / Kasia (PL) EST la boutique !
  if (npc.id === 'fiona') {
    openFionaStall();
    return;
  }

  // --- WROCŁAW (PL) ---
  if (isPL) {
    const st = state.step;
    if (npc.id === 'tom') {
      if (st === 'bakery') {
        openStoryDialogue('tom', STORY_PL.dlg.tom1, finishWroclawDay1);
        return;
      }
      if (st === 'd2_morning') {
        openStoryDialogue('tom', STORY_PL.dlg.tom2, () => {
          exitIndoor();
          state.step = 'd2_maya';
          mayaNpc.person.x = -5.4;
          mayaNpc.person.z = -7.2;
          saveState();
          updateHud();
        });
        return;
      }
      if (st === 'd2_milk') {
        runMilkBarPierogiScene();
        return;
      }
      openStoryDialogue('tom', STORY_PL.dlg.bakerFree);
      return;
    }

    if (npc.id === 'maya') {
      if (st === 'hungry' || st === 'follow') {
        openStoryDialogue('maya', STORY_PL.dlg.maya3, () => {
          state.step = 'bakery';
          saveState();
          updateHud();
          walkPersonTo(mayaNpc.person, [[-5.6, -7.6]], 2.6);
        });
        return;
      }
      if (st === 'd2_maya') {
        openStoryDialogue('maya', STORY_PL.dlg.maya4, () => {
          state.step = 'd2_station';
          okaforNpc.person.x = 1.8;
          okaforNpc.person.z = 17.2;
          okaforNpc.person.root.visible = true;
          trainMode = 'parked';
          saveState();
          updateHud();
          walkPersonTo(mayaNpc.person, [[-1.4, 16.9]], 3.2);
        });
        return;
      }
      if (st === 'd2_maya6') {
        openStoryDialogue('maya', STORY_PL.dlg.maya6, () => {
          state.step = 'd2_milk';
          saveState();
          setupMilkBarEveningActors();
          updateHud();
        });
        return;
      }
      if (st === 'd2_milk') {
        runMilkBarPierogiScene();
        return;
      }
      if ( st !== 'done2') {
        const line = /^d2_/.test(st) ? 'Szybko!' : 'Chodź!';
        playVoice('maya', line, 'pl', 1.12);
        showToast(`Maya : « ${line} »`);
        return;
      }
    }

    if (npc.id === 'okafor' && st === 'd2_station') {
      playVoice('maya', 'Walizka? Gdzie jest walizka?', 'pl', 1.12);
      openStoryDialogue('okafor', STORY_PL.dlg.okafor1, () => {
        state.step = 'd2_town';
        setupRatuszCounterActors();
        saveState();
        updateHud();
        playVoice('maya', 'Ratusz? Chodź!', 'pl', 1.12);
        showToast('Maya : « Ratusz? Chodź! »');
      });
      return;
    }

    if (npc.id === 'rosa' && (st === 'd2_town' || st === 'd2_counter')) {
      state.step = 'd2_counter';
      showCaption(plTx(STORY_PL.cap.counter), () => {
        openStoryDialogue('rosa', STORY_PL.dlg.rosa1, () => {
          setSuitcaseHolder('player');
          town.lostSuitcasesMesh.visible = false;
          walkPersonTo(rosaNpc.person, [[rosaNpc.homeX, rosaNpc.homeZ]], 2.4);
          playSfx('cadeau', 0.6);
          showBabciaPostcardModal();
        });
      });
      return;
    }

    if (WORLD.freeDialogues[npc.id]) {
      openFreeDialogue(npc.id, WORLD.freeDialogues[npc.id]);
    } else {
      showToast(`${npc.name} te salue chaleureusement !`);
    }
    return;
  }

  // --- ÉDIMBOURG (EN) ---
  const st = state.step;

  // Mrs Brodie à la Poste (Carte postale de maman)
  if (npc.id === 'brodie') {
    const pc = getPostcardStep();
    if (pc === 'photo') {
      showCaption('Mrs Brodie : « D’abord une photo, mon petit ! Touche le bouton 📷 en haut à droite pour photographier la ville. »');
      return;
    }
    if (pc === 'post') {
      if (state.coins < 2) {
        showCaption('Il te faut £2 pour la carte postale et le timbre vers la France. Ramasse deux pièces sur la place ou aide Tom !');
        return;
      }
      if (state.flags.mailGot) {
        delete state.flags.cardBought;
        delete state.flags.cardWritten;
        delete state.flags.cardSent;
      }
      openStoryDialogue('brodie', STORY_EN.dlg.postCard, () => {
        if (state.flags.cardBought) {
          state.coins = Math.max(0, state.coins - 2);
          state.cardPhotoCount = state.photoCount;
          saveState();
          updateHud();
          openPostcardComposer();
        }
      });
      return;
    }
    if (pc === 'write') {
      openPostcardComposer();
      return;
    }
    if (pc === 'box') {
      showCaption('Glisse ta carte écrite dans la boîte aux lettres rouge Royal Mail juste à côté !');
      return;
    }
    if (pc === 'mail') {
      openStoryDialogue('brodie', STORY_EN.dlg.postMail, () => {
        if (state.flags.mailGot) {
          state.coins += 5;
          saveState();
          updateHud();
          playSfx('cadeau', 0.65);
          showCaption(STORY_EN.postcard.reply);
        }
      });
      return;
    }
    const idle = STORY_EN.after.brodieIdle;
    openFreeDialogue('brodie', {
      name: 'Mrs Brodie', role: 'La postière au gilet rouge', voice: null, pitch: 1.02, start: 's1',
      nodes: { s1: { target: idle[0], fr: idle[1], choices: [{ target: 'Thank you!', fr: 'Merci !', to: null }] } },
    });
    return;
  }

  // Tom (À L'INTÉRIEUR de la boulangerie !)
  if (npc.id === 'tom') {
    if (st === 'work') {
      runBakeryShift(['jack', 'patel'], 'shop', 'pay', () => {
        state.step = 'errands';
        saveState();
        updateHud();
      });
      return;
    }
    if (st === 'c2morning') {
      runBakeryShift(['fraser', 'macleod'], 'shop2', 'pay2', () => {
        state.step = 'c2posters';
        saveState();
        updateHud();
      });
      return;
    }
    if (st === 'c2tom') {
      openStoryDialogue('tom', STORY_EN.dlg.tomK, () => {
        if (state.flags.k_tom) {
          state.step = 'c2rosa';
          saveState();
          updateHud();
        }
      });
      return;
    }
    openStoryDialogue('tom', STORY_EN.dlg.tomLater, () => {
      if (state.flags.rework) {
        delete state.flags.rework;
        const pair = state.ch >= 2 ? ['ewan', 'fraser'] : ['jack', 'patel'];
        runBakeryShift([pair[0]], null, null, () => {
          state.coins += 2;
          saveState();
          updateHud();
          playSfx('caisse', 0.55);
          showToast('Bon travail au comptoir : +£2 !');
        });
      }
    });
    return;
  }

  if (npc.id === 'okafor') {
    if (st === 'errands' && !state.flags.brush) {
      openStoryDialogue('okafor', STORY_EN.dlg.okafor, () => {
        if (state.flags.brush && state.flags.police) state.step = 'phone';
        saveState();
        updateHud();
      });
      return;
    }
    const aft = STORY_EN.after.okafor;
    openFreeDialogue('okafor', {
      name: 'Mr Okafor', role: 'Le pharmacien', voice: null, pitch: 0.85, start: 's1',
      nodes: { s1: { target: aft[0], fr: aft[1], choices: [{ target: 'Thank you!', fr: 'Merci !', to: null }] } },
    });
    return;
  }

  if (npc.id === 'jones') {
    if (st === 'errands' && !state.flags.police) {
      openStoryDialogue('jones', STORY_EN.dlg.jones, () => {
        if (state.flags.brush && state.flags.police) state.step = 'phone';
        saveState();
        updateHud();
      });
      return;
    }
    const aft = STORY_EN.after.jones;
    openFreeDialogue('jones', {
      name: 'PC Jones', role: 'Le policier', voice: null, pitch: 0.80, start: 's1',
      nodes: { s1: { target: aft[0], fr: aft[1], choices: [{ target: 'Thank you, officer!', fr: 'Merci !', to: null }] } },
    });
    return;
  }

  if (npc.id === 'maya') {
    if (st === 'clue') {
      openStoryDialogue('maya', STORY_EN.dlg.maya, () => {
        if (state.flags.photo) {
          state.step = 'lie';
          saveState();
          updateHud();
        }
      });
      return;
    }
    if (st === 'lie') {
      const aft = STORY_EN.after.maya;
      showToast(`Maya : « ${aft[0]} »`);
      return;
    }
  }

  if (npc.id === 'pemberton') {
    if (st === 'lie') {
      openStoryDialogue('pemberton', STORY_EN.dlg.pemberton, () => {
        if (state.flags.truth) finishChapter1();
        else showCaption(STORY_EN.cap.lied);
      });
      return;
    }
    if (st === 'c2intro') {
      openStoryDialogue('pemberton', STORY_EN.dlg.pem2, () => {
        if (state.flags.c2go) {
          state.step = 'c2tom';
          saveState();
          updateHud();
        }
      });
      return;
    }
    const line = st === 'done2' ? STORY_EN.after.pemDone : state.ch >= 2 ? STORY_EN.after.pem2 : STORY_EN.after.pemberton;
    openFreeDialogue('pemberton', {
      name: 'Mr Pemberton', role: 'Le notaire', voice: null, pitch: 0.82, start: 's1',
      nodes: { s1: { target: line[0], fr: line[1], choices: [{ target: 'Good day!', fr: 'Bonne journée !', to: null }] } },
    });
    return;
  }

  if (npc.id === 'rosa' && st === 'c2rosa') {
    openStoryDialogue('rosa', STORY_EN.dlg.rosaK, () => {
      if (state.flags.k_rosa) {
        state.step = 'c2leo';
        saveState();
        updateHud();
      }
    });
    return;
  }

  if (npc.id === 'leo' && st === 'c2leo') {
    openStoryDialogue('leo', STORY_EN.dlg.leoK, () => {
      if (state.flags.key) {
        state.step = 'c2house';
        saveState();
        updateHud();
      }
    });
    return;
  }

  if (WORLD.freeDialogues[npc.id]) {
    openFreeDialogue(npc.id, WORLD.freeDialogues[npc.id]);
  }
}

// -----------------------------------------------------------------------------
// 13. INTÉRIEURS 3D (Boulangerie Chez Tom & Café Le Petit Matin)
// -----------------------------------------------------------------------------
function enterIndoor(place) {
  if (indoorPlace) return;
  indoorPlace = place;
  if (dlgOpen) closeDialog();
  input.hasTarget = false;
  tapRing.visible = false;
  sittingBench = null;
  savedOutdoorPos = { x: player.x, z: player.z, yaw: player.yaw };

  town.group.visible = false;
  for (const w of outdoorProps) w.visible = false;
  thief.root.visible = false;
  cat.root.visible = false;

  const host = place === 'bakery' ? tomNpc : mayaNpc;
  for (const n of npcs) {
    n.person.root.visible = (n === host);
  }
  if (host) {
    host.person.waypoints = null;
    host.person.x = 0.0;
    host.person.z = -1.65;
    host.person.yaw = 0;
  }
  indoorCustomer.root.visible = false;

  bakery.group.visible = (place === 'bakery');
  cafe.group.visible = (place === 'cafe');
  SHARED_UNIFORMS.uBendK.value = 0.0;
  bgColor.set(place === 'cafe' ? '#24323f' : '#3b2c23');

  player.x = -0.45;
  player.z = 1.65;
  player.yaw = Math.PI;

  $('talkHostInBtn').textContent = host ? `Parler à ${host.name}` : 'Parler';
  $('serveBtn').textContent = `Servir (+${WORLD.formatMoney(2)})`;
  wordTagEl.classList.add('hidden');
  lastWordKey = null;
  promptWrap.classList.add('hidden');
  dockEl.classList.add('hidden');
  bakeryDockEl.classList.remove('hidden');
  playSfx('clochette', 0.55);
  showToast(place === 'cafe' ? WORLD.cafeWelcome : WORLD.bakeryWelcome);

  // Déclenchement automatique de la scène d'histoire en entrant dans la boulangerie !
  if (place === 'bakery') {
    if (!isPL && (state.step === 'work' || state.step === 'c2morning' || state.step === 'c2tom')) {
      setTimeout(() => { if (indoorPlace === 'bakery' && !dlgOpen) handleTalkToNpc(tomNpc); }, 450);
    } else if (isPL && state.step === 'bakery') {
      setTimeout(() => { if (indoorPlace === 'bakery' && !dlgOpen) handleTalkToNpc(tomNpc); }, 450);
    }
  }
}

function exitIndoor() {
  if (!indoorPlace) return;
  // (06/12) sortir pendant une scène (service chez Tom…) bloquait la partie : on attend la fin de la scène
  if (scriptedBusy) { showToast(isPL && profile.plUi === 'en' ? 'Finish here first!' : 'Termine d’abord ici !'); return; }
  indoorPlace = null;
  serveOpen = false;
  serveBox.classList.add('hidden');
  indoorCustomer.root.visible = false;
  if (dlgOpen) closeDialog();

  bakery.group.visible = false;
  cafe.group.visible = false;
  town.group.visible = true;
  for (const w of outdoorProps) w.visible = true;

  for (const n of npcs) {
    if (n.id === 'tom') {
      n.person.root.visible = !!n.outdoorOverride;
    } else if (n.id === 'okafor' && isPL) {
      n.person.root.visible = (state.step === 'd2_station' || state.step === 'done2');
    } else {
      n.person.root.visible = true;
    }
  }
  if (mayaNpc && !isPL) {
    mayaNpc.person.x = mayaNpc.homeX;
    mayaNpc.person.z = mayaNpc.homeZ;
    mayaNpc.person.yaw = mayaNpc.homeYaw;
  }
  cat.root.visible = true;
  SHARED_UNIFORMS.uBendK.value = 0.010;
  bgColor.set(MOODS[moodIdx].bg);

  if (savedOutdoorPos) {
    player.x = savedOutdoorPos.x;
    player.z = savedOutdoorPos.z;
    player.yaw = savedOutdoorPos.yaw;
  }

  bakeryDockEl.classList.add('hidden');
  if (!inMenu && !captionOpen) dockEl.classList.remove('hidden');
  lastPromptSignature = '';
  playSfx('clochette', 0.4);
}

// Service rapide (+2£ / +2 zł) en intérieur
function openQuickServe() {
  if (indoorPlace === 'bakery' && !isPL) {
    const pair = state.ch >= 2 ? 'ewan' : 'jack';
    runBakeryShift([pair], null, null, () => {
      state.coins += 2;
      saveState();
      updateHud();
      playSfx('caisse', 0.55);
      showToast('Client servi avec le sourire : +£2 !');
    });
    return;
  }

  serveOpen = true;
  bakeryDockEl.classList.add('hidden');
  const orders = WORLD.cafeOrders;
  const items = WORLD.cafeItems;
  const ord = orders[cafeOrderIdx % orders.length];
  $('serveCustomer').textContent = ord.customer;
  $('serveSubLabel').textContent = `Commande (+${WORLD.formatMoney(2)})`;
  $('serveText').textContent = ord.line;
  $('serveHint').textContent = ord.hint;
  const grid = $('serveGrid');
  grid.innerHTML = '';
  for (const item of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'serve-item';
    btn.innerHTML = `<span class="serve-ico">${item.icon}</span><span class="serve-en">${item.target}</span><span class="serve-fr">${item.fr}</span>`;
    btn.addEventListener('click', () => {
      if (item.id === ord.want) {
        state.coins += 2;
        cafeOrderIdx++;
        updateHud();
        saveState();
        playSfx('caisse', 0.55);
        showToast(`${ord.thanks} (+${WORLD.formatMoney(2)})`);
        serveOpen = false;
        serveBox.classList.add('hidden');
        if (indoorPlace && !dlgOpen) bakeryDockEl.classList.remove('hidden');
      } else {
        playSfx('erreur', 0.45);
        $('serveHint').textContent = `Oups ! Ce n’est pas « ${item.target} ». Réessaie !`;
      }
    });
    grid.appendChild(btn);
  }
  serveBox.classList.remove('hidden');
}

$('talkHostInBtn').addEventListener('click', () => {
  const host = indoorPlace === 'bakery' ? tomNpc : mayaNpc;
  if (host) handleTalkToNpc(host);
});
$('serveBtn').addEventListener('click', openQuickServe);
$('serveClose').addEventListener('click', () => {
  serveOpen = false;
  serveBox.classList.add('hidden');
  if (indoorPlace && !dlgOpen) bakeryDockEl.classList.remove('hidden');
});
$('exitIndoorBtn').addEventListener('click', exitIndoor);

// -----------------------------------------------------------------------------
// 14. CONTRÔLES TACTILES & CLAVIER (Tap-to-walk + Joystick + Pinch-zoom)
// -----------------------------------------------------------------------------
const keys = Object.create(null);
window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  keys[e.code] = true;
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

const joyEl = $('joy');
const joyKnob = $('joyKnob');
const input = { joyX: 0, joyZ: 0, hasTarget: false, targetX: 0, targetZ: 0 };

function walkTo(tx, tz) {
  tx = Math.max(-18.5, Math.min(18.5, tx));
  tz = Math.max(-15.5, Math.min(18.8, tz));
  input.hasTarget = true;
  input.targetX = tx;
  input.targetZ = tz;
  stuckTimer = 0;
  tapRing.position.set(tx, town.getGroundY(tx, tz) + 0.02, tz);
  tapRing.visible = true;
}

const activePointers = new Map();
let primaryId = null;
let downX = 0, downY = 0;
let isDragging = false;
let wasPinching = false;
let pinchStartDist = 0;
let pinchStartZoom = 1;
let camZoom = 1.0;
let camWide = false;
let playerWaveTimer = 0;
let stuckTimer = 0;

const _ray = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _hit = new THREE.Vector3();

canvas.addEventListener('pointerdown', (e) => {
  if (anyModalOpen() || captionOpen || scriptedBusy) return;
  if (dlgOpen) closeDialog();
  canvas.setPointerCapture(e.pointerId);
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePointers.size === 1) {
    primaryId = e.pointerId;
    downX = e.clientX;
    downY = e.clientY;
    isDragging = false;
    wasPinching = false;
  } else if (activePointers.size === 2) {
    const pts = Array.from(activePointers.values());
    pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
    pinchStartZoom = camZoom;
    isDragging = false;
    wasPinching = true;
    input.joyX = 0; input.joyZ = 0;
    joyEl.classList.remove('active');
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (!activePointers.has(e.pointerId)) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePointers.size === 2) {
    const pts = Array.from(activePointers.values());
    const d = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    camZoom = Math.min(1.45, Math.max(0.70, pinchStartZoom * (pinchStartDist / Math.max(20, d))));
    return;
  }
  if (e.pointerId !== primaryId) return;
  const dx = e.clientX - downX;
  const dy = e.clientY - downY;
  const dist = Math.hypot(dx, dy);
  if (!isDragging && dist > 12) {
    isDragging = true;
    input.hasTarget = false;
    tapRing.visible = false;
    joyEl.style.left = `${downX}px`;
    joyEl.style.top = `${downY}px`;
    joyEl.classList.add('active');
  }
  if (isDragging) {
    const maxR = 42;
    const clamped = Math.min(dist, maxR);
    const nx = dx / (dist || 1);
    const nz = dy / (dist || 1);
    joyKnob.style.transform = `translate3d(${nx * clamped}px, ${nz * clamped}px, 0)`;
    input.joyX = nx * (clamped / maxR);
    input.joyZ = nz * (clamped / maxR);
  }
});

function endPointer(e) {
  if (!activePointers.has(e.pointerId)) return;
  const wasPrimary = e.pointerId === primaryId;
  activePointers.delete(e.pointerId);
  if (wasPrimary) {
    if (!isDragging && !wasPinching && activePointers.size === 0 && !indoorPlace) {
      _ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
      _ray.setFromCamera(_ndc, camera);
      if (_ray.ray.intersectPlane(_groundPlane, _hit)) {
        walkTo(_hit.x, _hit.z);
      }
    }
    primaryId = null;
    isDragging = false;
    if (activePointers.size === 0) wasPinching = false;
    input.joyX = 0; input.joyZ = 0;
    joyEl.classList.remove('active');
    joyKnob.style.transform = 'translate3d(0,0,0)';
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('wheel', (e) => {
  camZoom = Math.min(1.45, Math.max(0.70, camZoom + e.deltaY * 0.0008));
}, { passive: true });

// -----------------------------------------------------------------------------
// 15. BOUTONS CONTEXTUELS, MENU PRINCIPAL, SAC « AFFAIRES », CARTE, CARNET, PHOTO
// -----------------------------------------------------------------------------
talkBtn.addEventListener('click', () => { if (nearestNpc) handleTalkToNpc(nearestNpc); });
enterDoorBtn.addEventListener('click', () => {
  if (nearDoor === 'bakery' && !isPL && state.step === 'done1') { showEndCard1(); return; } // (06/12) chapitre 2 depuis chez Tom
  if (nearDoor === 'bakery') enterIndoor('bakery');
  else if (nearDoor === 'cafe') enterIndoor('cafe');
});
worldActionBtn.addEventListener('click', () => {
  if (!nearWorldAction || scriptedBusy) return;
  const act = nearWorldAction;
  if (act.type === 'phone') {
    openStoryDialogue('operator', STORY_EN.dlg.operator, () => {
      if (state.flags.call) {
        showCaption(STORY_EN.cap.mum, () => {
          state.step = 'clue';
          saveState();
          updateHud();
        });
      }
    });
  } else if (act.type === 'poster') {
    stickLostDogPoster(act.idx);
  } else if (act.type === 'postbox') {
    playSfx('poste', 0.65);
    state.flags.cardSent = true;
    saveState();
    updateHud();
    showCaption(STORY_EN.postcard.posted);
  } else if (act.type === 'arthur') {
    enterArthursHouseFinale();
  }
});

sitBtn.addEventListener('click', () => {
  if (sittingBench) {
    player.x = sittingBench.x + Math.sin(sittingBench.ry) * 1.15;
    player.z = sittingBench.z + Math.cos(sittingBench.ry) * 1.15;
    sittingBench = null;
    playSfx('clic', 0.4);
  } else if (nearBench) {
    sittingBench = nearBench;
    input.hasTarget = false;
    tapRing.visible = false;
    playSfx('clic', 0.4);
    showToast('Tu t’assieds sur le banc pour admirer la place.');
  }
  lastPromptSignature = '';
});

// Navigation vers l'objectif actif en touchant la pilule d'objectif !
$('missionPill').addEventListener('click', () => {
  const targets = getActiveStoryTargets();
  if (targets.length > 0) {
    if (indoorPlace) exitIndoor();
    playSfx('clic', 0.4);
    walkTo(targets[0].x, targets[0].z + 1.1);
  }
});

// Menu Principal
if (isPL) $('pickPlBtn').classList.add('selected');
else $('pickEnBtn').classList.add('selected');

function switchWorld(lang) {
  try { localStorage.setItem('chatterville_v2_lang', lang); } catch (_) {}
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  url.searchParams.set('go', '1');
  location.href = url.toString();
}

function enterWorldFromMenu() {
  inMenu = false;
  splashEl.classList.add('hidden');
  hudTopEl.classList.remove('hidden');
  if (indoorPlace) bakeryDockEl.classList.remove('hidden');
  else dockEl.classList.remove('hidden');
  playSfx('clochette', 0.45);
  startAmbiance();
  if (isPL) bootWroclawStory();
  else bootEdinburghStory();
}

function openMainMenu() {
  inMenu = true;
  if (dlgOpen) closeDialog();
  settingsModal.classList.add('hidden');
  mapModal.classList.add('hidden');
  wordsModal.classList.add('hidden');
  bagModal.classList.add('hidden');
  fionaModal.classList.add('hidden');
  refreshMenuMeta();
  hudTopEl.classList.add('hidden');
  dockEl.classList.add('hidden');
  bakeryDockEl.classList.add('hidden');
  promptWrap.classList.add('hidden');
  splashEl.classList.remove('hidden');
}

$('pickEnBtn').addEventListener('click', () => {
  if (!isPL) enterWorldFromMenu();
  else switchWorld('en');
});
$('pickPlBtn').addEventListener('click', () => {
  if (isPL) enterWorldFromMenu();
  else switchWorld('pl');
});
$('openMenuBtn').addEventListener('click', openMainMenu);
$('goMenuBtn').addEventListener('click', openMainMenu);

if (!inMenu) {
  splashEl.classList.add('hidden');
  hudTopEl.classList.remove('hidden');
  dockEl.classList.remove('hidden');
  setTimeout(() => {
    if (isPL) bootWroclawStory();
    else bootEdinburghStory();
  }, 120);
}

// Modale Sac « Mes affaires & indices »
function openBagModal() {
  const list = $('bagList');
  list.innerHTML = '';

  const addClueRow = (icon, title, sub, onClick = null) => {
    const div = document.createElement('button');
    div.type = 'button';
    div.className = 'map-item';
    div.innerHTML = `<div><span class="map-title">${icon} ${title}</span><span class="map-sub">${sub}</span></div><span class="map-tag">${onClick ? 'Voir' : 'Indice'}</span>`;
    if (onClick) div.addEventListener('click', onClick);
    list.appendChild(div);
  };

  if (!isPL) {
    addClueRow('🎧', 'Cassette d’Arthur', state.step === 'done2'
      ? 'Mots compris : « house… bakery… thank you… my dear… the garden… yellow roses »'
      : state.flags.truth
        ? 'Mots compris : « house… bakery… thank you »'
        : 'Une vieille cassette audio laissée par ton grand-père.');
    if (state.flags.police) addClueRow('📋', 'Récépissé de police n° 247', 'Grande valise rouge déclarée volée auprès de PC Jones.');
    if (state.flags.brush) addClueRow('🪥', 'Brosse à dents neuve', 'Achetée £2 à la pharmacie de Mr Okafor.');
    if (state.flags.photo) {
      addClueRow('📸', 'Photo de Maya', 'Mr Pemberton parlant au jeune homme en ciré jaune devant le café.', () => {
        bagModal.classList.add('hidden');
        showStoryCard({
          title: 'La photo de Maya',
          text: 'Prise hier devant le café : Mr Pemberton discutait avec le jeune homme en ciré jaune !',
          extraHtml: '<img src="../assets/photo-maya.jpg" class="dlg-photo" alt="Photo de Maya">',
          buttons: [{ label: 'Fermer' }],
        });
      });
    }
    if (state.flags.key) addClueRow('🔑', 'Double des clés d’Arthur', 'Confié par Arthur à son ami Leo près du banc.');
  } else {
    addClueRow('🎫', 'Billet de train n° 3 · 1 · 2', 'Ton billet d’arrivée à Wrocław Główny.');
    addClueRow('🧙', `Krasnale en bronze (${state.krasnale.length}/6)`, 'Approche-toi des petits lutins sur le Rynek pour les collectionner !');
    if (state.flags.babciaCard) {
      addClueRow('💌', 'Carte postale de Babcia', '« Kochanie, czekam na ciebie. Babcia — ul. Kuźnicza 7 »', () => {
        bagModal.classList.add('hidden');
        showStoryCard({
          title: 'Carte postale de Babcia',
          text: 'Trouvée au fond de ta grande valise rouge :',
          extraHtml: '<div class="babcia-card"><div class="babcia-pic"><i>🏛️</i><span>Wrocław · Rynek</span></div><div class="babcia-txt"><em>« Kochanie,<br>czekam na ciebie.<br>Babcia »</em><b>📍 ul. Kuźnicza 7</b></div></div>',
          buttons: [{ label: 'Fermer' }],
        });
      });
    }
  }

  if (state.catFood > 0) {
    addClueRow('🥫', `Pâtée pour chat (×${state.catFood})`, `Approche-toi de ${cat.name} sur la place pour le nourrir.`);
  }

  // Vêtements achetés chez Fiona / Kasia
  const catalog = isPL ? STORY_PL.shopItems : STORY_EN.shopItems;
  for (const id of state.owned) {
    const it = catalog.find((x) => x.id === id);
    if (!it) continue;
    const worn = state.worn[it.slot] === it.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'map-item';
    btn.innerHTML = `<div><span class="map-title">${it.e} ${it.fr[0].toUpperCase() + it.fr.slice(1)}</span><span class="map-sub">${it.en}</span></div><span class="map-tag ${worn ? 'done' : ''}">${worn ? '✓ Porté' : 'Porter'}</span>`;
    btn.addEventListener('click', () => {
      state.worn[it.slot] = worn ? null : it.id;
      setPlayerAccessory(player, it.slot, state.worn[it.slot]);
      playSfx('clic', 0.4);
      saveState();
      openBagModal();
    });
    list.appendChild(btn);
  }

  bagModal.classList.remove('hidden');
}
$('bagBtn').addEventListener('click', openBagModal);
$('bagClose').addEventListener('click', () => bagModal.classList.add('hidden'));
bagModal.addEventListener('click', (e) => { if (e.target === bagModal) bagModal.classList.add('hidden'); });

// Modale Carte
$('mapTitle').textContent = WORLD.mapTitle;
$('mapBtn').addEventListener('click', () => {
  const list = $('mapList');
  list.innerHTML = '';
  for (const s of WORLD.mapSpots) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'map-item';
    btn.innerHTML = `<div><span class="map-title">${s.icon} ${s.title}</span><span class="map-sub">${s.sub}</span></div><span class="map-tag">Y aller</span>`;
    btn.addEventListener('click', () => {
      playSfx('clic', 0.4);
      mapModal.classList.add('hidden');
      if (indoorPlace) exitIndoor();
      walkTo(s.x, s.z);
    });
    list.appendChild(btn);
  }
  mapModal.classList.remove('hidden');
});
$('mapClose').addEventListener('click', () => mapModal.classList.add('hidden'));
mapModal.addEventListener('click', (e) => { if (e.target === mapModal) mapModal.classList.add('hidden'); });

// Modale Carnet de mots & phrases
$('wordsTitle').textContent = WORLD.wordsTitle;
$('wordsBtn').addEventListener('click', () => {
  const list = $('wordsList');
  list.innerHTML = '';
  if (state.phrases.length === 0) {
    list.innerHTML = '<div class="word-item"><span class="map-sub">Parle aux habitants pour remplir ton carnet de phrases et les réécouter ici !</span></div>';
  } else {
    for (let i = state.phrases.length - 1; i >= 0; i--) {
      const item = state.phrases[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'word-item';
      btn.innerHTML = `<div><span class="map-title">${item.target}</span><span class="map-sub">${item.fr || ''}</span></div><span class="map-tag">🔊</span>`;
      btn.addEventListener('click', () => playVoice(item.voice || 'maya', item.target, activeLang));
      list.appendChild(btn);
    }
  }
  wordsModal.classList.remove('hidden');
});
$('wordsClose').addEventListener('click', () => wordsModal.classList.add('hidden'));
wordsModal.addEventListener('click', (e) => { if (e.target === wordsModal) wordsModal.classList.add('hidden'); });

$('waveBtn').addEventListener('click', () => {
  playerWaveTimer = 1.15;
  playSfx('clochette', 0.4);
});

// Appareil Photo (garde aussi la photo pour la Carte Postale de maman !)
$('photoBtn').addEventListener('click', () => {
  renderer.render(scene, camera);
  const src = renderer.domElement;
  const out = document.createElement('canvas');
  const w = Math.min(1000, src.width);
  const h = Math.round(w * (src.height / Math.max(1, src.width)));
  out.width = w;
  out.height = h + 64;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#fbf5ea';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(src, 12, 12, w - 24, h - 12);
  ctx.fillStyle = '#2c221c';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText(`Chatterville · ${WORLD.city}`, 20, h + 40);
  ctx.fillStyle = '#c8563c';
  ctx.font = '700 14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${WORLD.flag} ${WORLD.langName}`, w - 20, h + 39);
  const dataUrl = out.toDataURL('image/jpeg', 0.86);

  state.lastPhoto = dataUrl;
  state.photoCount = (state.photoCount || 0) + 1;
  saveState();
  updateHud();

  $('photoPreview').src = dataUrl;
  $('photoDownload').href = dataUrl;
  $('photoSavedHint').textContent = (!isPL && state.flags.call)
    ? '📷 Photo gardée pour la carte de maman ! Va maintenant voir Mrs Brodie devant la Poste.'
    : '📷 Jolie photo souvenir de la ville !';
  photoModal.classList.remove('hidden');
  playSfx('clic', 0.45);
});
$('photoClose').addEventListener('click', () => photoModal.classList.add('hidden'));
photoModal.addEventListener('click', (e) => { if (e.target === photoModal) photoModal.classList.add('hidden'); });

// Réglages (Prénom, Niveau EN / Langue d'aide PL, Son, Qualité, FPS, Reset)
const playerNameInput = $('playerNameInput');
const langModeBtn = $('langModeBtn');
playerNameInput.value = profile.name || 'Alex';
playerNameInput.addEventListener('input', () => {
  profile.name = playerNameInput.value.trim() || 'Alex';
  saveProfile();
});

function syncLangModeButton() {
  if (isPL) {
    $('langSettingTitle').textContent = 'Traductions (Wrocław)';
    $('langSettingSub').textContent = 'Langue d’accompagnement des gestes';
    langModeBtn.textContent = profile.plUi === 'en' ? 'English' : 'Français';
  } else {
    $('langSettingTitle').textContent = 'Niveau d’anglais';
    $('langSettingSub').textContent = 'Débutant (A0–A1) ou Confirmé (A2–B1)';
    langModeBtn.textContent = profile.enReg === 'conf' ? 'Confirmé' : 'Débutant';
  }
}
syncLangModeButton();

langModeBtn.addEventListener('click', () => {
  if (isPL) {
    profile.plUi = profile.plUi === 'en' ? 'fr' : 'en';
  } else {
    profile.enReg = profile.enReg === 'conf' ? 'deb' : 'conf';
  }
  saveProfile();
  syncLangModeButton();
  updateHud();
});

let showPerf = qs.has('debug');
const perfBtn = $('perfBtn');
function syncPerfVisibility() {
  perfBtn.classList.toggle('hidden', !showPerf);
  $('fpsToggle').textContent = showPerf ? 'Affiché' : 'Masqué';
}
syncPerfVisibility();

$('settingsBtn').addEventListener('click', () => settingsModal.classList.remove('hidden'));
$('menuSettingsBtn').addEventListener('click', () => settingsModal.classList.remove('hidden'));
$('settingsClose').addEventListener('click', () => settingsModal.classList.add('hidden'));
settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) settingsModal.classList.add('hidden'); });

$('soundToggle').addEventListener('click', () => {
  setMuted(!isMuted());
  $('soundToggle').textContent = isMuted() ? 'Coupé' : 'Activé';
});
$('fpsToggle').addEventListener('click', () => {
  showPerf = !showPerf;
  syncPerfVisibility();
});
$('moodBtn').addEventListener('click', () => selectMood(moodIdx + 1));
$('qualBtn').addEventListener('click', () => {
  qualIdx = (qualIdx + 1) % QUAL_MODES.length;
  const mode = QUAL_MODES[qualIdx];
  $('qualBtn').textContent = mode;
  if (mode === 'ECO') applyResolution(1.0);
  else if (mode === 'MAX') applyResolution(Math.min(window.devicePixelRatio || 1, 2.0));
  else applyResolution(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
});
$('camBtn').addEventListener('click', () => { camWide = !camWide; });
$('resetBtn').addEventListener('click', () => {
  try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  location.reload();
});

// -----------------------------------------------------------------------------
// 16. CIBLES DE QUÊTE DYNAMIQUES & COLLISIONS
// -----------------------------------------------------------------------------
function getActiveStoryTargets() {
  const out = [];
  if (isPL) {
    const st = state.step;
    if (st === 'station' || st === 'follow' || st === 'hungry' || st === 'd2_maya' || st === 'd2_maya6') {
      out.push({ x: mayaNpc.person.x, z: mayaNpc.person.z });
    } else if (st === 'bakery' || st === 'd2_morning') {
      out.push({ x: town.doorTriggers.bakery.x, z: town.doorTriggers.bakery.z, h: 2.5 });
    } else if (st === 'd2_station') {
      out.push({ x: okaforNpc.person.x, z: okaforNpc.person.z });
    } else if (st === 'd2_town' || st === 'd2_counter') {
      // (06/12) le repère suit Rosa (guichet) : au repère fixe, Maya était plus proche et on ne pouvait parler qu'à elle
      out.push({ x: rosaNpc.person.x, z: rosaNpc.person.z });
    } else if (st === 'd2_milk') {
      out.push({ x: -10.6, z: -1.6, h: 2.3 });
    }
    return out;
  }

  const st = state.step;
  if (st === 'prologue') out.push({ x: 0.0, z: -1.2, h: 2.6 });
  else if (st === 'work' || st === 'c2morning' || st === 'c2tom' || st === 'done1') out.push({ x: town.doorTriggers.bakery.x, z: town.doorTriggers.bakery.z, h: 2.5 });
  else if (st === 'errands') {
    if (!state.flags.police && jonesNpc) out.push({ x: jonesNpc.person.x, z: jonesNpc.person.z });
    if (!state.flags.brush && okaforNpc) out.push({ x: okaforNpc.person.x, z: okaforNpc.person.z });
  } else if (st === 'phone') out.push({ x: PHONEBOX_POS.x, z: PHONEBOX_POS.z, h: 2.65 });
  else if (st === 'clue') out.push({ x: mayaNpc.person.x, z: mayaNpc.person.z });
  else if (st === 'lie' || st === 'c2intro') out.push({ x: pembertonNpc.person.x, z: pembertonNpc.person.z });
  else if (st === 'c2posters') {
    town.posterSpots.forEach((ps, i) => {
      if (!state.flags[`poster${i}`]) out.push({ x: ps.x, z: ps.z, h: 2.15 });
    });
  } else if (st === 'c2rosa') out.push({ x: rosaNpc.person.x, z: rosaNpc.person.z });
  else if (st === 'c2leo') out.push({ x: leoNpc.person.x, z: leoNpc.person.z });
  else if (st === 'c2house' && town.doorTriggers.arthur) {
    out.push({ x: town.doorTriggers.arthur.x, z: town.doorTriggers.arthur.z, h: 2.5 });
  }

  const pc = getPostcardStep();
  if (pc === 'post' || pc === 'mail') out.push({ x: brodieNpc.person.x, z: brodieNpc.person.z });
  else if (pc === 'box' && town.postboxSpot) out.push({ x: town.postboxSpot.x, z: town.postboxSpot.z, h: 1.75 });
  return out;
}

function resolveCollisions(ent, radius) {
  ent.x = Math.max(-19.5, Math.min(19.5, ent.x));
  ent.z = Math.max(-16.2, Math.min(19.2, ent.z));
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < town.colliders.length; i++) {
      const c = town.colliders[i];
      const dx = ent.x - c.x;
      const dz = ent.z - c.z;
      const minD = c.r + radius;
      const d2 = dx * dx + dz * dz;
      if (d2 < minD * minD && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const push = (minD - d) / d;
        ent.x += dx * push;
        ent.z += dz * push;
      }
    }
  }
}

function anyModalOpen() {
  return inMenu
    || !storyModal.classList.contains('hidden')
    || !fionaModal.classList.contains('hidden')
    || !bagModal.classList.contains('hidden')
    || !postcardModal.classList.contains('hidden')
    || !settingsModal.classList.contains('hidden')
    || !photoModal.classList.contains('hidden')
    || !mapModal.classList.contains('hidden')
    || !wordsModal.classList.contains('hidden')
    || !nightOverlay.classList.contains('hidden');
}

// Exposé léger pour vérification / tests QA rapides
window.ChattervilleApp = {
  state,
  profile,
  enterIndoor,
  exitIndoor,
  walkTo,
  renderer,
};

// -----------------------------------------------------------------------------
// 17. BOUCLE PRINCIPALE 60+ FPS
// -----------------------------------------------------------------------------
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _camCurrentLook = new THREE.Vector3(0, 1.0, 2.0);

let lastTime = performance.now();
let elapsed = 0;
let frames = 0;
let fpsAcc = 0;
let hudTimer = 0;
let paused = false;

document.addEventListener('visibilitychange', () => {
  paused = document.hidden;
  if (paused) pauseAmbiance();
  else {
    lastTime = performance.now();
    if (!inMenu) startAmbiance();
  }
});

function tick(now) {
  requestAnimationFrame(tick);
  if (paused) return;

  const rawDt = (now - lastTime) * 0.001;
  lastTime = now;
  const dt = Math.min(rawDt, 0.05);
  elapsed += dt;

  SHARED_UNIFORMS.uTime.value = elapsed;
  if (moodTransition > 0) {
    moodTransition = Math.max(0, moodTransition - dt);
    const mLerp = 1 - Math.exp(-dt * 4.8);
    bgColor.lerp(targetMood.bg, mLerp);
    SHARED_UNIFORMS.uSunDir.value.lerp(targetMood.sunDir, mLerp).normalize();
    SHARED_UNIFORMS.uSunColor.value.lerp(targetMood.sunColor, mLerp);
    SHARED_UNIFORMS.uSkyColor.value.lerp(targetMood.skyColor, mLerp);
    SHARED_UNIFORMS.uSkyZenith.value.lerp(targetMood.skyZenith, mLerp);
    SHARED_UNIFORMS.uSkyHorizon.value.lerp(targetMood.skyHorizon, mLerp);
    SHARED_UNIFORMS.uGroundColor.value.lerp(targetMood.groundColor, mLerp);
    SHARED_UNIFORMS.uFogColor.value.lerp(targetMood.fogColor, mLerp);
    SHARED_UNIFORMS.uRimColor.value.lerp(targetMood.rimColor, mLerp);
    SHARED_UNIFORMS.uNight.value += (targetMood.night - SHARED_UNIFORMS.uNight.value) * mLerp;
  }

  // --- MODE INTÉRIEUR (Boulangerie ou Café : 3-5 draw calls au total !) ---
  if (indoorPlace) {
    const host = indoorPlace === 'bakery' ? tomNpc : mayaNpc;
    if (playerWaveTimer > 0) playerWaveTimer = Math.max(0, playerWaveTimer - dt);
    animatePerson(player, dt, elapsed, 0, Math.PI, playerWaveTimer > 0, false, 0);
    if (host) {
      const hostTalking = (dlgOpen && activeSession?.id === host.id) || serveOpen;
      animatePerson(host.person, dt, elapsed, 0, 0, false, hostTalking, 0);
    }
    if (indoorCustomer.root.visible) {
      const custTalking = dlgOpen && activeSession && activeSession.id !== 'tom';
      animatePerson(indoorCustomer, dt, elapsed, 0, Math.PI, false, custTalking, 0);
    }
    _camGoal.set(0.25, 3.25, 5.35);
    _lookGoal.set(0.0, 1.45, -0.95);
    const camDamp = 1 - Math.exp(-dt * 7.0);
    camera.position.lerp(_camGoal, camDamp);
    _camCurrentLook.lerp(_lookGoal, camDamp);
    camera.lookAt(_camCurrentLook);
    renderer.render(scene, camera);
  } else {
    // --- MODE EXTÉRIEUR (Ville vivante) ---
    const uiBlocking = anyModalOpen() || captionOpen || scriptedBusy;
    let vx = uiBlocking ? 0 : input.joyX;
    let vz = uiBlocking ? 0 : input.joyZ;
    if (!uiBlocking) {
      if (keys.KeyW || keys.ArrowUp) vz -= 1;
      if (keys.KeyS || keys.ArrowDown) vz += 1;
      if (keys.KeyA || keys.ArrowLeft) vx -= 1;
      if (keys.KeyD || keys.ArrowRight) vx += 1;
    }

    if (Math.hypot(vx, vz) > 0.05) {
      if (sittingBench) {
        player.x = sittingBench.x + Math.sin(sittingBench.ry) * 1.15;
        player.z = sittingBench.z + Math.cos(sittingBench.ry) * 1.15;
        sittingBench = null;
      }
      input.hasTarget = false;
      tapRing.visible = false;
      if (dlgOpen && !scriptedBusy) closeDialog();
      const len = Math.hypot(vx, vz);
      if (len > 1) { vx /= len; vz /= len; }
    } else if (input.hasTarget && !dlgOpen && !uiBlocking) {
      if (sittingBench) {
        player.x = sittingBench.x + Math.sin(sittingBench.ry) * 1.15;
        player.z = sittingBench.z + Math.cos(sittingBench.ry) * 1.15;
        sittingBench = null;
      }
      const dx = input.targetX - player.x;
      const dz = input.targetZ - player.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.28) {
        input.hasTarget = false;
        tapRing.visible = false;
      } else {
        const f = Math.min(1, d * 1.4);
        vx = (dx / d) * f;
        vz = (dz / d) * f;
      }
    }

    const maxSpeed = 4.7;
    const speed = Math.hypot(vx, vz) * maxSpeed;
    let wantYaw = player.yaw;

    if (speed > 0.08 && !dlgOpen && !uiBlocking) {
      const prevX = player.x, prevZ = player.z;
      player.x += vx * maxSpeed * dt;
      player.z += vz * maxSpeed * dt;
      resolveCollisions(player, 0.42);
      wantYaw = Math.atan2(vx, vz);
      if (input.hasTarget) {
        if (Math.hypot(player.x - prevX, player.z - prevZ) < 0.015) {
          stuckTimer += dt;
          if (stuckTimer > 0.45) { input.hasTarget = false; tapRing.visible = false; stuckTimer = 0; }
        } else {
          stuckTimer = 0;
        }
      }
    }

    if (playerWaveTimer > 0) playerWaveTimer = Math.max(0, playerWaveTimer - dt);
    if (sittingBench) {
      player.x = sittingBench.x;
      player.z = sittingBench.z;
      animatePerson(player, dt, elapsed, 0, sittingBench.ry, playerWaveTimer > 0, false, town.getGroundY(player.x, player.z) + 0.34);
    } else {
      animatePerson(player, dt, elapsed, (dlgOpen || uiBlocking) ? 0 : speed, wantYaw, playerWaveTimer > 0, false, town.getGroundY(player.x, player.z));
    }
    town.setDynamicShadow(0, player.x, player.z, 1.05);

    if (tapRing.visible) tapRing.scale.setScalar(0.85 + Math.sin(elapsed * 7.5) * 0.16);

    // Déclencheurs automatiques de scènes en marchant !
    if (!inMenu && !uiBlocking && !dlgOpen) {
      // Édimbourg prologue : arrivée près de la fontaine -> vol de la valise !
      if (!isPL && state.step === 'prologue' && Math.hypot(player.x, player.z + 1.2) < 4.2) {
        triggerThiefScene();
      }
      // Wrocław Jour 1 : suivre Maya jusqu'à la fontaine du Rynek !
      if (isPL && state.step === 'follow') {
        if (Math.hypot(player.x, player.z + 1.2) < 4.8) {
          state.step = 'hungry';
          saveState();
          updateHud();
          handleTalkToNpc(mayaNpc);
        } else {
          plNagTimer += dt;
          if (plNagTimer > 12.0) {
            plNagTimer = 0;
            playVoice('maya', 'Chodź!', 'pl', 1.12);
            showToast('Maya : « Chodź! »');
          }
        }
      }
      // Wrocław collection libre des 6 Krasnale en bronze !
      if (isPL && town.krasnaleSpots.length) {
        town.krasnaleSpots.forEach((kr, idx) => {
          if (!state.krasnale.includes(idx) && Math.hypot(player.x - kr.x, player.z - kr.z) < 1.05) {
            state.krasnale.push(idx);
            state.coins += 1;
            saveState();
            updateHud();
            playSfx('etape', 0.55);
            playVoice('maya', 'krasnal', 'pl', 1.1);
            showToast(`🧙 Krasnal trouvé : ${kr.name} ! (${state.krasnale.length}/6 · +1 zł)`);
          }
        });
      }
    }

    // Animation du voleur Finn s'il est visible
    if (thief.root.visible) {
      animatePerson(thief, dt, elapsed, 0, thief.yaw, false, dlgOpen && activeSession?.id === 'thief', town.getGroundY(thief.x, thief.z));
      town.setDynamicShadow(12, thief.x, thief.z, 1.0);
    } else {
      town.setDynamicShadow(12, 0, -999, 0);
    }

    // Habitants visibles en extérieur & proximité
    let bestNpc = null;
    let bestDist = 3.0;

    for (let i = 0; i < npcs.length; i++) {
      const n = npcs[i];
      const p = n.person;
      if (!p.root.visible) {
        town.setDynamicShadow(2 + i, 0, -999, 0);
        continue;
      }
      const dx = player.x - p.x;
      const dz = player.z - p.z;
      const dist = Math.hypot(dx, dz);
      const near = dist < 3.4;
      let yaw = n.baseYaw;
      if (near && !p.waypoints) {
        const toPlayer = Math.atan2(dx, dz);
        let diff = Math.atan2(Math.sin(toPlayer - n.baseYaw), Math.cos(toPlayer - n.baseYaw));
        diff = Math.max(-1.25, Math.min(1.25, diff));
        yaw = n.baseYaw + diff;
      }
      const isTalking = dlgOpen && activeSession?.id === n.id;

      if (near && !n.greeted && !dlgOpen && !p.waypoints) {
        n.greeted = true;
        n.waveTimer = 1.4;
      } else if (dist > 5.4) {
        n.greeted = false;
      }
      if (n.waveTimer > 0) n.waveTimer = Math.max(0, n.waveTimer - dt);

      animatePerson(p, dt, elapsed, 0, yaw, n.waveTimer > 0 && !dlgOpen, isTalking, town.getGroundY(p.x, p.z));
      town.setDynamicShadow(2 + i, p.x, p.z, 1.0);

      if (dist < bestDist) {
        bestDist = dist;
        bestNpc = n;
      }
    }

    // Chat Marmalade / Kotek
    const pettingCat = dlgOpen && activeSession?.id === 'marmalade';
    let catMoving = false;
    if (!pettingCat) {
      if (state.catAdopted) {
        const goalX = player.x - Math.sin(player.yaw) * 1.35;
        const goalZ = player.z - Math.cos(player.yaw) * 1.35;
        const cdx = goalX - cat.x, cdz = goalZ - cat.z;
        const cd = Math.hypot(cdx, cdz);
        if (cd > 0.35) {
          catMoving = true;
          const step = Math.min(cd, 3.9 * dt);
          cat.x += (cdx / cd) * step;
          cat.z += (cdz / cd) * step;
          cat.yaw = Math.atan2(cdx, cdz);
        }
      } else {
        catMoving = true;
        cat.angle += dt * 0.42;
        const nextCx = 3.1 * Math.cos(cat.angle);
        const nextCz = -1.2 + 3.1 * Math.sin(cat.angle);
        const cdx = nextCx - cat.x, cdz = nextCz - cat.z;
        if (Math.hypot(cdx, cdz) > 0.0001) cat.yaw = Math.atan2(cdx, cdz);
        cat.x = nextCx; cat.z = nextCz;
      }
    }
    cat.root.position.set(cat.x, town.getGroundY(cat.x, cat.z) + (catMoving ? Math.abs(Math.sin(elapsed * 6.5)) * 0.035 : 0), cat.z);
    cat.root.rotation.y = cat.yaw;
    town.setDynamicShadow(1, cat.x, cat.z, 0.72);
    if (Math.hypot(player.x - cat.x, player.z - cat.z) < bestDist) bestNpc = cat;

    // Animation du train sur la voie ferrée sud (z = 20.6)
    if (trainObj) {
      if (trainMode === 'depart') {
        trainX += dt * 7.5;
        if (trainX > 55) trainMode = 'pass';
      } else if (trainMode === 'parked') {
        trainX += (0 - trainX) * Math.min(1, dt * 3.0);
      } else {
        trainX = ((elapsed * 4.2) % 110) - 55;
      }
      trainObj.position.set(trainX, 0.14, 20.6);
    }

    // Pièces & repères d'histoire
    town.updateCoins(elapsed, player.x, player.z, (coinIdx) => {
      state.coins += 1;
      if (!state.collectedCoins.includes(coinIdx)) state.collectedCoins.push(coinIdx);
      updateHud();
      saveState();
      playSfx('piece', 0.55);
      showToast(`${WORLD.formatMoney(1)} ramassé ! (Total : ${WORLD.formatMoney(state.coins)})`);
    });
    town.updateTargetMarkers(elapsed, getActiveStoryTargets());
    town.flushShadows();
    town.updateAtmosphere(elapsed);

    // Détection des portes d'entrée (Boulangerie & Café) + Actions monde (Cabine rouge, Affiches, Boîte rouge, Maison d'Arthur)
    nearDoor = null;
    if (town.doorTriggers.bakery && Math.hypot(player.x - town.doorTriggers.bakery.x, player.z - town.doorTriggers.bakery.z) < 2.65) {
      nearDoor = 'bakery';
    } else if (town.doorTriggers.cafe && Math.hypot(player.x - town.doorTriggers.cafe.x, player.z - town.doorTriggers.cafe.z) < 2.55) {
      nearDoor = 'cafe';
    }

    nearWorldAction = null;
    if (!isPL) {
      if (state.step === 'phone' && Math.hypot(player.x - PHONEBOX_POS.x, player.z - PHONEBOX_POS.z) < 2.75) {
        nearWorldAction = { type: 'phone', label: '📞 Appeler maman (PCV)' };
      } else if (state.step === 'c2posters') {
        town.posterSpots.forEach((ps, idx) => {
          if (!state.flags[`poster${idx}`] && Math.hypot(player.x - ps.x, player.z - ps.z) < 2.45) {
            nearWorldAction = { type: 'poster', idx, label: '📌 Coller l’affiche « Lost dog »' };
          }
        });
      } else if (state.step === 'c2house' && town.doorTriggers.arthur
        && Math.hypot(player.x - town.doorTriggers.arthur.x, player.z - town.doorTriggers.arthur.z) < 3.1) {
        nearWorldAction = { type: 'arthur', label: '🔑 Ouvrir la maison d’Arthur' };
      }
      if (!nearWorldAction && getPostcardStep() === 'box' && town.postboxSpot
        && Math.hypot(player.x - town.postboxSpot.x, player.z - town.postboxSpot.z) < 2.4) {
        nearWorldAction = { type: 'postbox', label: '📮 Poster la carte pour maman' };
      }
    }

    nearBench = null;
    if (!sittingBench) {
      for (let i = 0; i < town.benchSpots.length; i++) {
        const bs = town.benchSpots[i];
        if (Math.hypot(player.x - bs.x, player.z - bs.z) < 2.0) { nearBench = bs; break; }
      }
    }

    // Étiquette de vocabulaire passif
    let bestWord = null;
    if (!dlgOpen && !uiBlocking) {
      let bestWD = 99;
      for (let i = 0; i < town.wordSpots.length; i++) {
        const ws = town.wordSpots[i];
        const d = Math.hypot(player.x - ws.x, player.z - ws.z);
        if (d < ws.r && d < bestWD) { bestWD = d; bestWord = ws; }
      }
    }
    const wKey = bestWord ? bestWord.en : null;
    if (wKey !== lastWordKey) {
      lastWordKey = wKey;
      if (bestWord) {
        wordTagTarget.textContent = isPL ? bestWord.pl : bestWord.en;
        wordTagFr.textContent = bestWord.fr;
        wordTagEl.classList.remove('hidden');
      } else {
        wordTagEl.classList.add('hidden');
      }
    }

    // Mise à jour propre des boutons contextuels
    nearestNpc = bestNpc;
    const sig = (!dlgOpen && !uiBlocking)
      ? `${sittingBench ? 'stand' : ''}|${nearestNpc?.id || ''}|${nearDoor || ''}|${nearWorldAction?.label || ''}|${nearBench ? 'sit' : ''}`
      : 'hidden';

    if (sig !== lastPromptSignature) {
      lastPromptSignature = sig;
      if (sig === 'hidden' || sig === '||||') {
        promptWrap.classList.add('hidden');
      } else {
        talkBtn.classList.toggle('hidden', !nearestNpc || !!sittingBench);
        if (nearestNpc) {
          talkLabel.textContent = nearestNpc.isCat
            ? `Caresser ${nearestNpc.name}`
            : (nearestNpc.id === 'fiona' ? `Voir l’étal de ${nearestNpc.name}` : `Parler à ${nearestNpc.name}`);
        }

        enterDoorBtn.classList.toggle('hidden', !nearDoor || !!sittingBench);
        if (nearDoor) {
          enterDoorBtn.textContent = nearDoor === 'bakery' ? `🥐 ${WORLD.enterBakeryLabel}` : `☕ ${WORLD.enterCafeLabel}`;
        }

        worldActionBtn.classList.toggle('hidden', !nearWorldAction || !!sittingBench);
        if (nearWorldAction) worldActionBtn.textContent = nearWorldAction.label;

        const showSit = !!sittingBench || (!!nearBench && !nearestNpc && !nearDoor && !nearWorldAction);
        sitBtn.classList.toggle('hidden', !showSit);
        if (showSit) sitBtn.textContent = sittingBench ? 'Se lever' : 'S’asseoir';

        promptWrap.classList.remove('hidden');
      }
    }

    // Caméra panoramique au Menu Principal vs Caméra Animal Crossing en jeu
    town.skyMesh.position.set(player.x, 0, player.z);
    SHARED_UNIFORMS.uBendOrigin.value.set(inMenu ? 0 : player.x, inMenu ? -1.5 : player.z);
    if (inMenu) {
      const orbit = Math.sin(elapsed * 0.14) * 6.5;
      _camGoal.set(orbit, 10.2, 18.0);
      _lookGoal.set(0, 2.2, -5.8);
    } else {
      const zOff = (camWide ? 16.0 : 10.8) * camZoom;
      const yOff = (camWide ? 10.5 : 6.8) * camZoom;
      const py = town.getGroundY(player.x, player.z);
      _camGoal.set(player.x * 0.90, py + yOff, player.z + zOff);
      _lookGoal.set(player.x, py + 1.05, player.z - 2.2);
    }

    const camDamp = 1 - Math.exp(-dt * (inMenu ? 2.8 : 6.5));
    camera.position.lerp(_camGoal, camDamp);
    _camCurrentLook.lerp(_lookGoal, camDamp);
    camera.lookAt(_camCurrentLook);

    renderer.render(scene, camera);
  }

  // Télémétrie & DPR adaptatif
  frames++;
  fpsAcc += rawDt;
  hudTimer += rawDt;
  if (hudTimer >= 0.5) {
    const fps = Math.round(frames / fpsAcc);
    const avgMs = (fpsAcc / frames) * 1000;
    $('perfFps').textContent = `${fps} FPS`;
    $('perfCalls').textContent = `${renderer.info.render.calls} draws`;
    $('perfTris').textContent = `${(renderer.info.render.triangles / 1000).toFixed(1)}k tris`;

    if (QUAL_MODES[qualIdx] === 'AUTO') {
      const maxDpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75);
      if (avgMs > 22 && currentDpr > 0.85) {
        applyResolution(Math.max(0.85, +(currentDpr - 0.15).toFixed(2)));
      } else if (avgMs < 14 && currentDpr < maxDpr) {
        applyResolution(Math.min(maxDpr, +(currentDpr + 0.1).toFixed(2)));
      }
    }
    frames = 0; fpsAcc = 0; hudTimer = 0;
  }
}

requestAnimationFrame(tick);

// (06/12) Outil de test (?debug) : état, position du joueur et cibles d'histoire, pour les parcours automatiques sans écran
if (qs.has('debug')) {
  window.V2DBG = {
    state, player, npcById, town, isPL,
    targets: () => getActiveStoryTargets(),
    objective: () => getObjectiveText(),
    tp(x, z) { player.x = x; player.z = z; },
    get session() { return activeSession ? { id: activeSession.id, key: activeSession.currentKey } : null; },
    get near() { return { npc: nearestNpc?.id || null, door: nearDoor, action: nearWorldAction?.type || null, indoor: indoorPlace }; },
  };
}
