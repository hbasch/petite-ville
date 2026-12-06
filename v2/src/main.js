import * as THREE from 'three';
import { SHARED_UNIFORMS, MOODS, createTapRingMaterial } from './shaders.js?v=12';
import { buildTown } from './town.js?v=12';
import { buildBakeryInterior } from './bakery.js?v=12';
import { buildCafeInterior } from './cafe.js?v=12';
import { buildCast, animatePerson, upgradeToMeshy, addMeshyProp, addInstancedMeshyProp, setPlayerAccessory } from './characters.js?v=12';
import { WORLDS } from './worlds.js?v=12';
import { preloadVoices, playVoice, stopVoice, playSfx, isMuted, setMuted, startAmbiance, pauseAmbiance } from './audio.js?v=12';

const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth < 1024);

// Sélection de la ville / langue (?lang=pl ou ?lang=en, sinon dernier choix mémorisé)
const qsLang = new URLSearchParams(location.search).get('lang');
const savedLang = (() => { try { return localStorage.getItem('chatterville_v2_lang'); } catch (_) { return null; } })();
const activeLang = (qsLang === 'pl' || qsLang === 'en') ? qsLang : (savedLang === 'pl' ? 'pl' : 'en');
const WORLD = WORLDS[activeLang];
const DIALOGUES = WORLD.dialogues;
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

const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.5, 165);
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
// 2. MONDE, PERSONNAGES & DÉCORS MESHY (file séquentielle optimisée)
// -----------------------------------------------------------------------------
const town = buildTown(scene, activeLang);
const bakery = buildBakeryInterior(scene);
const cafe = buildCafeInterior(scene);
const { player, npcs, cat } = buildCast(scene);
const tomNpc = npcs.find((n) => n.id === 'tom');
const mayaNpc = npcs.find((n) => n.id === 'maya');
const outdoorProps = [];

// Synchronise les noms/rôles des habitants selon la ville (Édimbourg vs Wrocław)
for (const n of npcs) {
  if (DIALOGUES[n.id]) {
    n.name = DIALOGUES[n.id].name;
    n.role = DIALOGUES[n.id].role;
  }
}
if (DIALOGUES.marmalade) {
  cat.name = DIALOGUES.marmalade.name;
  cat.role = DIALOGUES.marmalade.role;
}

// Précharge l'index des voix dès le démarrage (lecture synchrone OK sur iPhone Safari)
preloadVoices(activeLang);

// Positionne une seule fois les ombres statiques des 5 PNJ (seuls joueur et chat bougent)
for (let i = 0; i < npcs.length; i++) {
  town.setDynamicShadow(1 + i, npcs[i].person.x, npcs[i].person.z, 1.0);
}

// Compile une seule fois après le chargement des modèles Meshy (évite 10 micro-saccades au démarrage)
let compileTimer = null;
const onMeshyReady = () => {
  clearTimeout(compileTimer);
  compileTimer = setTimeout(() => renderer.compile(scene, camera), 180);
};
upgradeToMeshy(player, '../assets/player.glb', 1.56, onMeshyReady, { x: 0.15, y: 0.56, ay: 0.46, s: 0.65, f: 0.04 });

const npcMeshyMap = {
  tom:  ['../assets/tom.glb',    1.65, { x: 0.16,  y: 0.53,  ay: 0.47, s: 0.65, f: 0.04 }],
  rosa: ['../assets/rosa.glb',   1.58, { x: 0.12,  y: 0.555, ay: 0.47, s: 0.65, f: 0.04 }],
  leo:  ['../assets/leo.glb',    1.62, { x: 0.15,  y: 0.56,  ay: 0.47, s: 0.72, f: 0.04 }],
  maya: ['../assets/maya.glb',   1.56, { x: 0.145, y: 0.49,  ay: 0.43, s: 0.65, f: 0.04 }],
  sam:  ['../assets/okafor.glb', 1.62, { x: 0.15,  y: 0.56,  ay: 0.47, s: 0.65, f: 0.04 }],
};
for (const n of npcs) {
  const m = npcMeshyMap[n.id];
  if (m) upgradeToMeshy(n.person, m[0], m[1], onMeshyReady, m[2]);
}
upgradeToMeshy(cat, '../assets/cat.glb', 0.56, onMeshyReady);

// Portes sculptées Meshy instanciées sur les 6 façades (1 seul draw call pour les 6 portes !)
addInstancedMeshyProp(town.group, '../assets/door.glb', town.doorSpots, onMeshyReady);

// Cabine téléphonique rouge (uniquement à Édimbourg !) + vélo vintage + petit train au loin
if (activeLang === 'en') {
  addMeshyProp(scene, '../assets/phonebox.glb', { x: -9.8, y: town.getGroundY(-9.8, 3.6), z: 3.6, ry: 0.55, h: 2.35 }, (w) => { outdoorProps.push(w); onMeshyReady(); });
  town.colliders.push({ x: -9.8, z: 3.6, r: 0.72 });
  town.wordSpots.push({ x: -9.8, z: 3.6, en: 'a phone box', pl: 'budka telefoniczna', fr: 'une cabine téléphonique', r: 2.4 });
}

addMeshyProp(scene, '../assets/bicycle.glb', { x: 10.2, y: town.getGroundY(10.2, 2.2), z: 2.2, ry: -0.95, h: 1.15 }, (w) => { outdoorProps.push(w); onMeshyReady(); });
town.colliders.push({ x: 10.2, z: 2.2, r: 0.65 });
town.wordSpots.push({ x: 10.2, z: 2.2, en: 'a bicycle', pl: 'rower', fr: 'un vélo', r: 2.4 });

let trainObj = null;
addMeshyProp(scene, '../assets/train.glb', { x: -40, y: 0.05, z: -24.5, ry: Math.PI * 0.5, h: 2.4 }, (wrap) => {
  trainObj = wrap;
  outdoorProps.push(wrap);
  onMeshyReady();
});

// Anneau animé au sol pour le tap-to-walk (suit la courbure Animal Crossing)
const ringGeo = new THREE.RingGeometry(0.28, 0.42, 24);
ringGeo.rotateX(-Math.PI / 2);
const tapRing = new THREE.Mesh(ringGeo, createTapRingMaterial());
tapRing.position.y = 0.09;
tapRing.visible = false;
scene.add(tapRing);

renderer.compile(scene, camera);

// -----------------------------------------------------------------------------
// 3. AMBIANCES (Matin / Doré / Soir)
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
  moodIdx = idx % MOODS.length;
  moodTransition = 1.4;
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
// 4. CONTRÔLES MOBILE-FIRST (Tap-to-walk + Joystick tactile + Clavier + Zoom)
// -----------------------------------------------------------------------------
const keys = Object.create(null);
window.addEventListener('keydown', (e) => { keys[e.code] = true; });
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

const joyEl = document.getElementById('joy');
const joyKnob = document.getElementById('joyKnob');

const input = {
  joyX: 0,
  joyZ: 0,
  hasTarget: false,
  targetX: 0,
  targetZ: 0,
};

function walkTo(tx, tz) {
  const r = Math.hypot(tx, tz + 1.5);
  if (r > 18.2) {
    const s = 18.2 / r;
    tx *= s;
    tz = -1.5 + (tz + 1.5) * s;
  }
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

function tapToWalk(clientX, clientY) {
  _ndc.set((clientX / innerWidth) * 2 - 1, -(clientY / innerHeight) * 2 + 1);
  _ray.setFromCamera(_ndc, camera);
  if (_ray.ray.intersectPlane(_groundPlane, _hit)) {
    walkTo(_hit.x, _hit.z);
  }
}

canvas.addEventListener('pointerdown', (e) => {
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
    input.joyX = 0;
    input.joyZ = 0;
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
    if (!isDragging && !wasPinching && activePointers.size === 0) {
      tapToWalk(e.clientX, e.clientY);
    }
    primaryId = null;
    isDragging = false;
    if (activePointers.size === 0) wasPinching = false;
    input.joyX = 0;
    input.joyZ = 0;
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
// 5. UI COMPLÈTE (Splash, Toast, Dialogues + Voix + Micro, Carte, Carnet de mots)
// -----------------------------------------------------------------------------
const splashEl = document.getElementById('splash');
const hudTopEl = document.getElementById('hudTop');
const dockEl = document.getElementById('dock');
const bakeryDockEl = document.getElementById('bakeryDock');
const enterBakeryBtn = document.getElementById('enterBakeryBtn');
const sitBtn = document.getElementById('sitBtn');
const wordTagEl = document.getElementById('wordTag');
const wordTagTarget = document.getElementById('wordTagTarget');
const wordTagFr = document.getElementById('wordTagFr');
const dlgPhotoEl = document.getElementById('dlgPhoto');
const photoModal = document.getElementById('photoModal');
const photoPreview = document.getElementById('photoPreview');
const photoDownload = document.getElementById('photoDownload');
const serveBox = document.getElementById('serveBox');
const serveCustomer = document.getElementById('serveCustomer');
const serveText = document.getElementById('serveText');
const serveHint = document.getElementById('serveHint');
const serveGrid = document.getElementById('serveGrid');
const promptWrap = document.getElementById('promptWrap');
const pickEnBtn = document.getElementById('pickEnBtn');
const pickPlBtn = document.getElementById('pickPlBtn');
const cityLabelEl = document.getElementById('cityLabel');
const missionPill = document.getElementById('missionPill');
const missionTxt = document.getElementById('missionTxt');
const settingsModal = document.getElementById('settingsModal');
const soundToggle = document.getElementById('soundToggle');
const fpsToggle = document.getElementById('fpsToggle');

let inMenu = true;
let dlgOpen = false;
let serveOpen = false;
let indoorPlace = null; // null | 'bakery' | 'cafe'
let sittingBench = null;
let nearBench = null;
let lastWordKey = null;
let catFood = 0;
let catAdopted = false;

cityLabelEl.textContent = WORLD.city;
document.getElementById('mapTitle').textContent = WORLD.mapTitle.replace(/^🗺️\s*/, '');
document.getElementById('wordsTitle').textContent = WORLD.wordsTitle.replace(/^📖\s*/, '');
document.getElementById('enterBakeryBtn').textContent = WORLD.enterBakeryLabel.replace(/^🥐\s*/, '');
document.getElementById('serveBtn').textContent = `Servir (+${WORLD.formatMoney(2)})`;
document.getElementById('serveSubLabel').textContent = `Commande au comptoir (+${WORLD.formatMoney(2)})`;
if (activeLang === 'pl') pickPlBtn.classList.add('selected');
else pickEnBtn.classList.add('selected');

function refreshMenuMeta() {
  for (const [lid, elId] of [['en', 'metaEn'], ['pl', 'metaPl']]) {
    const el = document.getElementById(elId);
    if (!el) continue;
    const w = WORLDS[lid];
    try {
      const raw = localStorage.getItem(`chatterville_v2_save_${lid}`);
      const s = raw ? JSON.parse(raw) : null;
      const st = s && typeof s.storyStep === 'number' ? Math.min(s.storyStep, w.story.steps.length) : 0;
      const c = s && typeof s.coins === 'number' ? s.coins : 0;
      el.textContent = `${st}/${w.story.steps.length} · ${w.formatMoney(c)}`;
    } catch (_) {
      el.textContent = `0/${w.story.steps.length} · ${w.formatMoney(0)}`;
    }
  }
}
refreshMenuMeta();

function switchWorld(lang) {
  try { localStorage.setItem('chatterville_v2_lang', lang); } catch (_) {}
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  url.searchParams.set('go', '1');
  location.href = url.toString();
}

function enterCurrentWorld() {
  inMenu = false;
  splashEl.classList.add('hidden');
  hudTopEl.classList.remove('hidden');
  if (indoorPlace) bakeryDockEl.classList.remove('hidden');
  else dockEl.classList.remove('hidden');
  playSfx('clochette', 0.45);
  startAmbiance();
}

function openMainMenu() {
  inMenu = true;
  if (dlgOpen) closeDialog();
  if (serveOpen) closeServe();
  settingsModal.classList.add('hidden');
  mapModal.classList.add('hidden');
  wordsModal.classList.add('hidden');
  shopModal.classList.add('hidden');
  refreshMenuMeta();
  hudTopEl.classList.add('hidden');
  dockEl.classList.add('hidden');
  bakeryDockEl.classList.add('hidden');
  promptWrap.classList.add('hidden');
  splashEl.classList.remove('hidden');
}

pickEnBtn.addEventListener('click', () => {
  if (activeLang === 'en') enterCurrentWorld();
  else switchWorld('en');
});
pickPlBtn.addEventListener('click', () => {
  if (activeLang === 'pl') enterCurrentWorld();
  else switchWorld('pl');
});
document.getElementById('openMenuBtn').addEventListener('click', openMainMenu);
document.getElementById('goMenuBtn').addEventListener('click', openMainMenu);

// Si on vient de choisir l'autre ville depuis le menu principal, on entre directement en jeu
if (new URLSearchParams(location.search).get('go') === '1') {
  inMenu = false;
  splashEl.classList.add('hidden');
  hudTopEl.classList.remove('hidden');
  dockEl.classList.remove('hidden');
}

const toastEl = document.getElementById('toast');
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2200);
}

const talkBtn = document.getElementById('talkBtn');
const talkLabel = document.getElementById('talkLabel');
const dlgBox = document.getElementById('dlgBox');
const dlgName = document.getElementById('dlgName');
const dlgRole = document.getElementById('dlgRole');
const dlgText = document.getElementById('dlgText');
const dlgSub = document.getElementById('dlgSub');
const dlgChoices = document.getElementById('dlgChoices');
const dlgReplay = document.getElementById('dlgReplay');
const micBtn = document.getElementById('micBtn');
const micStatus = document.getElementById('micStatus');
const progPill = document.getElementById('progPill');
const coinPill = document.getElementById('coinPill');

let nearestNpc = null;
let lastPromptId = null;
let savedOutdoorPos = null;
let savedHostPos = null;
let orderIdx = 0;
let activeDlg = null;
let activeNode = null;
let coins = 0;
const collectedCoins = new Set();
const metHumans = new Set();
const heardPhrases = new Map(); // en -> { en, fr, voice }
const ownedItems = new Set();
const wornItems = { head: null, neck: null };

let storyStep = 0;
let storyRewarded = false;

// Sauvegarde séparée par ville dans localStorage
const SAVE_KEY = `chatterville_v2_save_${activeLang}`;
function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins,
      storyStep,
      storyRewarded,
      catFood,
      catAdopted,
      collectedCoins: Array.from(collectedCoins),
      met: Array.from(metHumans),
      phrases: Array.from(heardPhrases.values()),
      owned: Array.from(ownedItems),
      worn: wornItems,
    }));
  } catch (_) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (typeof s.coins === 'number') coins = s.coins;
    if (typeof s.storyStep === 'number') storyStep = s.storyStep;
    if (typeof s.storyRewarded === 'boolean') storyRewarded = s.storyRewarded;
    if (typeof s.catFood === 'number') catFood = s.catFood;
    if (typeof s.catAdopted === 'boolean') catAdopted = s.catAdopted;
    if (Array.isArray(s.collectedCoins)) {
      s.collectedCoins.forEach((idx) => collectedCoins.add(idx));
      town.setCollectedCoins(s.collectedCoins);
    }
    if (Array.isArray(s.met)) s.met.forEach((id) => metHumans.add(id));
    if (Array.isArray(s.phrases)) s.phrases.forEach((p) => { if (p && p.target) heardPhrases.set(p.target, p); });
    if (Array.isArray(s.owned)) s.owned.forEach((id) => ownedItems.add(id));
    if (s.worn) {
      if (s.worn.head) { wornItems.head = s.worn.head; setPlayerAccessory(player, 'head', s.worn.head); }
      if (s.worn.neck) { wornItems.neck = s.worn.neck; setPlayerAccessory(player, 'neck', s.worn.neck); }
    }
  } catch (_) {}
}
loadState();

function updateProgress() {
  progPill.textContent = `${metHumans.size}/5`;
  coinPill.textContent = WORLD.formatMoney(coins);
  const steps = WORLD.story.steps;
  if (storyStep >= steps.length) {
    missionTxt.textContent = `${WORLD.story.title} · Terminé`;
    missionPill.classList.add('done');
  } else {
    missionTxt.textContent = `${storyStep + 1}/${steps.length} · ${steps[storyStep].label}`;
    missionPill.classList.remove('done');
  }
}
updateProgress();

missionPill.addEventListener('click', () => {
  const steps = WORLD.story.steps;
  if (storyStep >= steps.length) {
    openChapterModal();
    return;
  }
  if (indoorPlace) exitIndoor();
  const st = steps[storyStep];
  playSfx('clic', 0.4);
  walkTo(st.x, st.z);
});

function recordPhrase(voice, target, fr) {
  if (!voice || !target || heardPhrases.has(target)) return;
  heardPhrases.set(target, { target, fr, voice });
  saveState();
}

// Reconnaissance vocale native (iPhone Safari & Chrome), avec repli clic instantané
const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let activeRec = null;

function stopMic() {
  if (activeRec) {
    try { activeRec.stop(); } catch (_) {}
    activeRec = null;
  }
  micBtn.classList.remove('listening');
  micBtn.textContent = '🎙️ Répondre à voix haute';
}

function matchChoiceBySpeech(transcript, choices) {
  const clean = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
  const spoken = clean(transcript);
  if (!spoken.length) return null;
  let best = null;
  let bestScore = 0;
  for (const ch of choices) {
    const words = clean(ch.target);
    let hits = 0;
    for (const w of spoken) {
      if (words.includes(w)) hits++;
    }
    const score = hits / Math.max(1, Math.min(words.length, spoken.length));
    if (score > bestScore) {
      bestScore = score;
      best = ch;
    }
  }
  return bestScore >= 0.34 ? best : null;
}

if (!SpeechRec) {
  micBtn.style.display = 'none';
} else {
  micBtn.addEventListener('click', () => {
    if (!activeDlg || !activeNode) return;
    if (activeRec) {
      stopMic();
      micStatus.textContent = '';
      return;
    }
    stopVoice();
    const rec = new SpeechRec();
    rec.lang = WORLD.speechLang;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    activeRec = rec;
    micBtn.classList.add('listening');
    micBtn.textContent = '🎙️ J’écoute…';
    micStatus.textContent = WORLD.micHint;

    rec.onresult = (ev) => {
      const heard = ev.results?.[0]?.[0]?.transcript || '';
      stopMic();
      const matched = matchChoiceBySpeech(heard, activeNode.choices || []);
      if (matched) {
        micStatus.textContent = `✓ « ${heard} »`;
        playSfx(matched.sfx || 'clic', 0.45);
        setTimeout(() => {
          if (!dlgOpen || !activeDlg) return;
          if (matched.to) showDialogNode(activeDlg, matched.to);
          else closeDialog();
        }, 380);
      } else {
        micStatus.textContent = `Entendu « ${heard} » — réessaie ou touche une réponse`;
      }
    };
    rec.onerror = () => {
      stopMic();
      micStatus.textContent = 'Micro indisponible — touche une réponse';
    };
    rec.onend = () => stopMic();
    try { rec.start(); } catch (_) { stopMic(); }
  });
}

function showDialogNode(dlg, nodeId) {
  const node = dlg.nodes[nodeId];
  if (!node) {
    closeDialog();
    return;
  }
  stopMic();
  micStatus.textContent = '';
  activeDlg = dlg;
  activeNode = node;

  dlgName.textContent = dlg.name;
  dlgRole.textContent = dlg.role;
  dlgText.textContent = node.target;
  dlgSub.textContent = node.fr;
  if (node.photo) {
    dlgPhotoEl.src = node.photo;
    dlgPhotoEl.classList.remove('hidden');
  } else {
    dlgPhotoEl.classList.add('hidden');
  }
  dlgReplay.style.display = dlg.voice ? 'inline-flex' : 'none';
  micBtn.style.display = (SpeechRec && dlg.voice) ? 'inline-flex' : 'none';

  if (dlg.voice) {
    recordPhrase(dlg.voice, node.target, node.fr);
    playVoice(dlg.voice, node.target, activeLang);
  } else if (dlg.sfx && nodeId === dlg.start) {
    playSfx(dlg.sfx, 0.55);
  }

  if (node.done && dlg.voice) {
    let changed = false;
    if (!metHumans.has(dlg.id)) {
      metHumans.add(dlg.id);
      coins += 2;
      changed = true;
      playSfx('etape', 0.5);
      showToast(`✨ ${dlg.name} rencontré ! +${WORLD.formatMoney(2)} (${metHumans.size}/5)`);
    }
    // Avance le fil de l'histoire si c'est le personnage attendu !
    const steps = WORLD.story.steps;
    if (storyStep < steps.length && steps[storyStep].npc === dlg.id) {
      storyStep++;
      changed = true;
      if (storyStep >= steps.length && !storyRewarded) {
        storyRewarded = true;
        coins += WORLD.story.reward;
        playSfx('cadeau', 0.6);
        showToast(WORLD.story.completeToast);
        setTimeout(openChapterModal, 900);
      } else if (storyStep < steps.length) {
        showToast(`Suite : ${steps[storyStep].label}`);
      }
    }
    if (changed) {
      updateProgress();
      saveState();
    }
  }

  dlgChoices.innerHTML = '';
  const choices = [...(node.choices || [])];
  // Si tu as des croquettes et que tu parles au chat, propose de le nourrir pour qu'il te suive !
  if (dlg.id === 'marmalade' && nodeId === dlg.start && catFood > 0 && !catAdopted) {
    choices.unshift({
      target: `Donner des croquettes (${catFood})`,
      fr: 'Il va ronronner et te suivre partout sur la place !',
      feedCat: true,
    });
  }
  for (const ch of choices) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.innerHTML = `<span class="choice-en">${ch.target}</span><span class="choice-fr">${ch.fr}</span>`;
    btn.addEventListener('click', () => {
      if (ch.feedCat) {
        catFood = Math.max(0, catFood - 1);
        catAdopted = true;
        saveState();
        playSfx('cadeau', 0.55);
        playSfx('ronron', 0.6);
        showToast(`${cat.name} t’a adopté et te suit sur la place !`);
        closeDialog();
        return;
      }
      playSfx(ch.sfx || 'clic', 0.45);
      if (ch.to) showDialogNode(dlg, ch.to);
      else closeDialog();
    });
    dlgChoices.appendChild(btn);
  }
}

function openDialog(npc) {
  const dlg = DIALOGUES[npc.id];
  if (!dlg) return;
  dlg.id = npc.id;
  dlgOpen = true;
  input.hasTarget = false;
  tapRing.visible = false;
  dlgBox.classList.remove('hidden');
  promptWrap.classList.add('hidden');
  dockEl.classList.add('hidden');
  bakeryDockEl.classList.add('hidden');
  playSfx('clochette', 0.35);
  showDialogNode(dlg, dlg.start);
}

function closeDialog() {
  dlgOpen = false;
  activeDlg = null;
  activeNode = null;
  stopMic();
  stopVoice();
  dlgBox.classList.add('hidden');
  if (indoorPlace) bakeryDockEl.classList.remove('hidden');
  else dockEl.classList.remove('hidden');
  lastPromptId = null;
}

// --- INTÉRIEURS 3D UNIFIÉS (Boulangerie Chez Tom + Café Le Petit Matin : 3-4 draw calls !) ---
function getIndoorHost() {
  return indoorPlace === 'cafe' ? mayaNpc : tomNpc;
}

function enterIndoor(place) {
  if (indoorPlace) return;
  indoorPlace = place;
  if (dlgOpen) closeDialog();
  input.hasTarget = false;
  tapRing.visible = false;
  sittingBench = null;
  savedOutdoorPos = { x: player.x, z: player.z, yaw: player.yaw };
  const host = getIndoorHost();
  if (host) {
    savedHostPos = { x: host.person.x, z: host.person.z, yaw: host.person.yaw };
  }

  town.group.visible = false;
  for (const w of outdoorProps) w.visible = false;
  for (const n of npcs) {
    n.person.root.visible = (n === host);
  }
  cat.root.visible = false;
  bakery.group.visible = (place === 'bakery');
  cafe.group.visible = (place === 'cafe');
  SHARED_UNIFORMS.uBendK.value = 0.0;
  bgColor.set(place === 'cafe' ? '#24323f' : '#3b2c23');

  player.x = -0.35; player.z = 1.45; player.yaw = Math.PI;
  if (host) {
    host.person.x = 0.0; host.person.z = -1.55; host.person.yaw = 0;
  }

  document.getElementById('talkTomInBtn').textContent = host ? host.name : 'Parler';
  wordTagEl.classList.add('hidden');
  lastWordKey = null;
  promptWrap.classList.add('hidden');
  dockEl.classList.add('hidden');
  bakeryDockEl.classList.remove('hidden');
  playSfx('clochette', 0.55);
  showToast(place === 'cafe' ? WORLD.cafeWelcome : WORLD.bakeryWelcome);
}

function exitIndoor() {
  if (!indoorPlace) return;
  const host = getIndoorHost();
  indoorPlace = null;
  closeServe();
  if (dlgOpen) closeDialog();

  bakery.group.visible = false;
  cafe.group.visible = false;
  town.group.visible = true;
  for (const w of outdoorProps) w.visible = true;
  for (const n of npcs) n.person.root.visible = true;
  cat.root.visible = true;
  SHARED_UNIFORMS.uBendK.value = 0.011;
  bgColor.set(MOODS[moodIdx].bg);

  if (savedOutdoorPos) {
    player.x = savedOutdoorPos.x;
    player.z = savedOutdoorPos.z;
    player.yaw = savedOutdoorPos.yaw;
  }
  if (host && savedHostPos) {
    host.person.x = savedHostPos.x;
    host.person.z = savedHostPos.z;
    host.person.yaw = savedHostPos.yaw;
  }

  bakeryDockEl.classList.add('hidden');
  dockEl.classList.remove('hidden');
  lastPromptId = null;
  playSfx('clochette', 0.4);
}

function openServeOrder() {
  serveOpen = true;
  bakeryDockEl.classList.add('hidden');
  const isCafe = indoorPlace === 'cafe';
  const orders = isCafe ? WORLD.cafeOrders : WORLD.bakeryOrders;
  const items = isCafe ? WORLD.cafeItems : WORLD.bakeryItems;
  const ord = orders[orderIdx % orders.length];
  serveCustomer.textContent = ord.customer;
  serveText.textContent = ord.line;
  serveHint.textContent = ord.hint;
  serveGrid.innerHTML = '';
  for (const item of items) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'serve-item';
    btn.innerHTML = `<span class="serve-ico">${item.icon}</span><span class="serve-en">${item.target}</span><span class="serve-fr">${item.fr}</span>`;
    btn.addEventListener('click', () => {
      if (item.id === ord.want) {
        coins += 2;
        orderIdx++;
        updateProgress();
        saveState();
        playSfx('caisse', 0.55);
        showToast(`${ord.thanks} (+${WORLD.formatMoney(2)})`);
        closeServe();
      } else {
        playSfx('erreur', 0.45);
        serveHint.textContent = `Oups ! Ce n'est pas « ${item.target} ». Relis bien la commande !`;
      }
    });
    serveGrid.appendChild(btn);
  }
  serveBox.classList.remove('hidden');
}

function closeServe() {
  serveOpen = false;
  serveBox.classList.add('hidden');
  if (indoorPlace && !dlgOpen) bakeryDockEl.classList.remove('hidden');
}

enterBakeryBtn.addEventListener('click', () => {
  if (nearestNpc && nearestNpc.id === 'maya') enterIndoor('cafe');
  else enterIndoor('bakery');
});
document.getElementById('exitBakeryBtn').addEventListener('click', exitIndoor);
document.getElementById('serveBtn').addEventListener('click', openServeOrder);
document.getElementById('serveClose').addEventListener('click', closeServe);
document.getElementById('talkTomInBtn').addEventListener('click', () => {
  const host = getIndoorHost();
  if (host) openDialog(host);
});

// Modale Fin de Chapitre / Cassette d'Arthur
const chapterModal = document.getElementById('chapterModal');
function openChapterModal() {
  document.getElementById('chapterTitle').textContent = WORLD.story.cassetteTitle;
  document.getElementById('chapterText').textContent = WORLD.story.cassetteText;
  const other = activeLang === 'en' ? 'Wrocław (Polonais)' : 'Édimbourg (Anglais)';
  document.getElementById('chapterOtherBtn').textContent = `Découvrir ${other}`;
  chapterModal.classList.remove('hidden');
}
document.getElementById('chapterClose').addEventListener('click', () => chapterModal.classList.add('hidden'));
document.getElementById('chapterStayBtn').addEventListener('click', () => chapterModal.classList.add('hidden'));
document.getElementById('chapterOtherBtn').addEventListener('click', () => switchWorld(activeLang === 'en' ? 'pl' : 'en'));
chapterModal.addEventListener('click', (e) => { if (e.target === chapterModal) chapterModal.classList.add('hidden'); });

talkBtn.addEventListener('click', () => { if (nearestNpc) openDialog(nearestNpc); });
dlgReplay.addEventListener('click', () => {
  if (activeDlg && activeNode && activeDlg.voice) playVoice(activeDlg.voice, activeNode.target, activeLang);
});
document.getElementById('dlgClose').addEventListener('click', closeDialog);

// Modale Carte
const mapModal = document.getElementById('mapModal');
const mapList = document.getElementById('mapList');

function openMap() {
  mapList.innerHTML = '';
  for (const s of WORLD.mapSpots) {
    const done = metHumans.has(s.id);
    const tx = s.liveCat ? cat.x * 0.85 : s.x;
    const tz = s.liveCat ? cat.z + 0.9 : s.z;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'map-item';
    btn.innerHTML = `
      <div>
        <span class="map-title">${s.icon} ${s.title}</span>
        <span class="map-sub">${s.sub}</span>
      </div>
      <span class="map-tag ${done ? 'done' : ''}">${done ? '✓ Vu' : 'Y aller'}</span>
    `;
    btn.addEventListener('click', () => {
      playSfx('clic', 0.4);
      mapModal.classList.add('hidden');
      walkTo(tx, tz);
    });
    mapList.appendChild(btn);
  }
  mapModal.classList.remove('hidden');
}

document.getElementById('mapBtn').addEventListener('click', openMap);
document.getElementById('mapClose').addEventListener('click', () => mapModal.classList.add('hidden'));
mapModal.addEventListener('click', (e) => { if (e.target === mapModal) mapModal.classList.add('hidden'); });

// Modale Carnet de mots
const wordsModal = document.getElementById('wordsModal');
const wordsList = document.getElementById('wordsList');

function openWords() {
  wordsList.innerHTML = '';
  if (heardPhrases.size === 0) {
    wordsList.innerHTML = '<div class="word-item"><span class="map-sub">Parle à un habitant sur la place pour débloquer tes premières phrases !</span></div>';
  } else {
    for (const item of heardPhrases.values()) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'word-item';
      btn.innerHTML = `
        <div>
          <span class="map-title">${item.target}</span>
          <span class="map-sub">${item.fr}</span>
        </div>
        <span class="map-tag">🔊</span>
      `;
      btn.addEventListener('click', () => playVoice(item.voice, item.target, activeLang));
      wordsList.appendChild(btn);
    }
  }
  wordsModal.classList.remove('hidden');
}

document.getElementById('wordsBtn').addEventListener('click', openWords);
document.getElementById('wordsClose').addEventListener('click', () => wordsModal.classList.add('hidden'));
wordsModal.addEventListener('click', (e) => { if (e.target === wordsModal) wordsModal.classList.add('hidden'); });

// Modale Boutique d'accessoires 3D
const shopModal = document.getElementById('shopModal');
const shopList = document.getElementById('shopList');
const shopTip = document.getElementById('shopTip');

function renderShop() {
  shopTip.textContent = `Tu as ${WORLD.formatMoney(coins)}. Ramasse des pièces ou parle aux habitants (+${WORLD.formatMoney(2)}).`;
  shopList.innerHTML = '';
  for (const it of WORLD.shopItems) {
    const isTreat = it.slot === 'treat';
    const owned = !isTreat && ownedItems.has(it.id);
    const worn = !isTreat && wornItems[it.slot] === it.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'map-item';
    const tagTxt = isTreat
      ? (catFood > 0 ? `${WORLD.formatMoney(it.price)} (×${catFood})` : WORLD.formatMoney(it.price))
      : (worn ? '✓ Porté' : owned ? 'Porter' : WORLD.formatMoney(it.price));
    btn.innerHTML = `
      <div>
        <span class="map-title">${it.icon} ${it.name}</span>
        <span class="map-sub">${it.target}</span>
      </div>
      <span class="map-tag ${worn ? 'done' : ''}">${tagTxt}</span>
    `;
    btn.addEventListener('click', () => {
      if (isTreat) {
        if (coins < it.price) {
          showToast(`Il te faut ${WORLD.formatMoney(it.price)} (tu as ${WORLD.formatMoney(coins)})`);
          return;
        }
        coins -= it.price;
        catFood++;
        playSfx('cadeau', 0.5);
        showToast(`Croquettes achetées ! Va voir ${cat.name} pour le nourrir.`);
      } else if (!owned) {
        if (coins < it.price) {
          showToast(`Il te faut ${WORLD.formatMoney(it.price)} (tu as ${WORLD.formatMoney(coins)})`);
          return;
        }
        coins -= it.price;
        ownedItems.add(it.id);
        wornItems[it.slot] = it.id;
        setPlayerAccessory(player, it.slot, it.id);
        playSfx('cadeau', 0.55);
        showToast(`${it.icon} ${it.name} ${it.fem ? 'équipée' : 'équipé'} !`);
      } else if (worn) {
        wornItems[it.slot] = null;
        setPlayerAccessory(player, it.slot, null);
        playSfx('clic', 0.4);
      } else {
        wornItems[it.slot] = it.id;
        setPlayerAccessory(player, it.slot, it.id);
        playSfx('clic', 0.4);
      }
      updateProgress();
      saveState();
      renderShop();
    });
    shopList.appendChild(btn);
  }
}

document.getElementById('shopBtn').addEventListener('click', () => {
  renderShop();
  shopModal.classList.remove('hidden');
});
document.getElementById('shopClose').addEventListener('click', () => shopModal.classList.add('hidden'));
shopModal.addEventListener('click', (e) => { if (e.target === shopModal) shopModal.classList.add('hidden'); });

// Bouton Coucou
document.getElementById('waveBtn').addEventListener('click', () => {
  playerWaveTimer = 1.15;
  playSfx('clochette', 0.4);
});

// S'asseoir / se lever d'un banc (comme la V1)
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
  lastPromptId = null;
});

// Carte postale photo (rend 1 image propre et l'encadre avec le tampon Chatterville)
document.getElementById('photoBtn').addEventListener('click', () => {
  renderer.render(scene, camera);
  const src = renderer.domElement;
  const out = document.createElement('canvas');
  const w = Math.min(1200, src.width);
  const h = Math.round(w * (src.height / Math.max(1, src.width)));
  out.width = w;
  out.height = h + 68;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#fbf5ea';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(src, 14, 14, w - 28, h - 14);
  ctx.fillStyle = '#2c221c';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText(`Chatterville · ${WORLD.city}`, 22, h + 44);
  ctx.fillStyle = '#c8563c';
  ctx.font = '700 15px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${WORLD.flag} ${WORLD.langName}`, w - 22, h + 43);
  const dataUrl = out.toDataURL('image/jpeg', 0.92);
  photoPreview.src = dataUrl;
  photoDownload.href = dataUrl;
  photoModal.classList.remove('hidden');
  playSfx('clic', 0.45);
});
document.getElementById('photoClose').addEventListener('click', () => photoModal.classList.add('hidden'));
photoModal.addEventListener('click', (e) => { if (e.target === photoModal) photoModal.classList.add('hidden'); });

// Réglages (son, qualité, compteur FPS masqué par défaut sauf ?debug)
let showPerf = /[?&]debug\b/.test(location.search);
const perfBtn = document.getElementById('perfBtn');
const perfFps = document.getElementById('perfFps');
const perfCalls = document.getElementById('perfCalls');
const perfTris = document.getElementById('perfTris');

function syncPerfVisibility() {
  perfBtn.classList.toggle('hidden', !showPerf);
  fpsToggle.textContent = showPerf ? 'Affiché' : 'Masqué';
}
syncPerfVisibility();

document.getElementById('settingsBtn').addEventListener('click', () => settingsModal.classList.remove('hidden'));
document.getElementById('menuSettingsBtn').addEventListener('click', () => settingsModal.classList.remove('hidden'));
document.getElementById('settingsClose').addEventListener('click', () => settingsModal.classList.add('hidden'));
settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) settingsModal.classList.add('hidden'); });

soundToggle.addEventListener('click', () => {
  setMuted(!isMuted());
  soundToggle.textContent = isMuted() ? 'Coupé' : 'Activé';
});

fpsToggle.addEventListener('click', () => {
  showPerf = !showPerf;
  syncPerfVisibility();
});

document.getElementById('moodBtn').addEventListener('click', () => selectMood(moodIdx + 1));

const qualBtn = document.getElementById('qualBtn');
qualBtn.addEventListener('click', () => {
  qualIdx = (qualIdx + 1) % QUAL_MODES.length;
  const mode = QUAL_MODES[qualIdx];
  qualBtn.textContent = mode;
  if (mode === 'ECO') applyResolution(1.0);
  else if (mode === 'MAX') applyResolution(Math.min(window.devicePixelRatio || 1, 2.0));
  else applyResolution(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
});
document.getElementById('camBtn').addEventListener('click', () => { camWide = !camWide; });
document.getElementById('resetBtn').addEventListener('click', () => {
  try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  location.reload();
});

// -----------------------------------------------------------------------------
// 6. COLLISIONS RAPIDES
// -----------------------------------------------------------------------------
function resolveCollisions(ent, radius) {
  const dxC = ent.x;
  const dzC = ent.z + 1.5;
  const distC = Math.hypot(dxC, dzC);
  if (distC > 18.8) {
    const s = 18.8 / distC;
    ent.x = dxC * s;
    ent.z = -1.5 + dzC * s;
  }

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
    || !settingsModal.classList.contains('hidden')
    || !chapterModal.classList.contains('hidden')
    || !photoModal.classList.contains('hidden')
    || !mapModal.classList.contains('hidden')
    || !wordsModal.classList.contains('hidden')
    || !shopModal.classList.contains('hidden');
}

// -----------------------------------------------------------------------------
// 7. BOUCLE PRINCIPALE 60+ FPS (pause auto si onglet caché + DPR adaptatif)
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
    if (splashEl.classList.contains('hidden')) startAmbiance();
  }
});

function tick(now) {
  requestAnimationFrame(tick);
  if (paused) return;

  const rawDt = (now - lastTime) * 0.001;
  lastTime = now;
  const dt = Math.min(rawDt, 0.05);
  elapsed += dt;

  // Transition douce d'ambiance (uniquement pendant le fondu pour 0 coût inutile)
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

  // Mode INTÉRIEUR (Boulangerie ou Café) : caméra diorama fixe + hôte & joueur animés (3-4 draw calls !)
  if (indoorPlace) {
    const host = getIndoorHost();
    if (playerWaveTimer > 0) playerWaveTimer = Math.max(0, playerWaveTimer - dt);
    animatePerson(player, dt, elapsed, 0, Math.PI, playerWaveTimer > 0, false, 0);
    if (host) {
      const hostTalking = (dlgOpen && activeDlg && activeDlg.id === host.id) || serveOpen;
      animatePerson(host.person, dt, elapsed, 0, 0, false, hostTalking, 0);
    }
    _camGoal.set(0.25, 3.15, 5.15);
    _lookGoal.set(0.0, 1.35, -0.85);
    const camDamp = 1 - Math.exp(-dt * 7.0);
    camera.position.lerp(_camGoal, camDamp);
    _camCurrentLook.lerp(_lookGoal, camDamp);
    camera.lookAt(_camCurrentLook);
    renderer.render(scene, camera);
  } else {
  // Déplacement du joueur (bloqué quand une modale ou l'accueil est ouvert)
  const uiBlocking = anyModalOpen();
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
      lastPromptId = null;
    }
    input.hasTarget = false;
    tapRing.visible = false;
    if (dlgOpen) closeDialog();
    const len = Math.hypot(vx, vz);
    if (len > 1) { vx /= len; vz /= len; }
  } else if (input.hasTarget && !dlgOpen && !uiBlocking) {
    if (sittingBench) {
      player.x = sittingBench.x + Math.sin(sittingBench.ry) * 1.15;
      player.z = sittingBench.z + Math.cos(sittingBench.ry) * 1.15;
      sittingBench = null;
      lastPromptId = null;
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

  const maxSpeed = 4.6;
  const speed = Math.hypot(vx, vz) * maxSpeed;
  let wantYaw = player.yaw;

  if (speed > 0.08 && !dlgOpen && !uiBlocking) {
    const prevX = player.x, prevZ = player.z;
    player.x += vx * maxSpeed * dt;
    player.z += vz * maxSpeed * dt;
    resolveCollisions(player, 0.42);
    wantYaw = Math.atan2(vx, vz);
    // Stoppe la marche auto si bloqué contre un obstacle (ex: fontaine)
    if (input.hasTarget) {
      const moved = Math.hypot(player.x - prevX, player.z - prevZ);
      if (moved < 0.015) {
        stuckTimer += dt;
        if (stuckTimer > 0.45) {
          input.hasTarget = false;
          tapRing.visible = false;
          stuckTimer = 0;
        }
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
    const playerY = town.getGroundY(player.x, player.z);
    animatePerson(player, dt, elapsed, (dlgOpen || uiBlocking) ? 0 : speed, wantYaw, playerWaveTimer > 0, false, playerY);
  }
  town.setDynamicShadow(0, player.x, player.z, 1.05);

  if (tapRing.visible) {
    tapRing.scale.setScalar(0.85 + Math.sin(elapsed * 7.5) * 0.16);
  }

  // PNJ & détection de proximité
  let bestNpc = null;
  let bestDist = 3.0;

  for (let i = 0; i < npcs.length; i++) {
    const n = npcs[i];
    const p = n.person;
    const dx = player.x - p.x;
    const dz = player.z - p.z;
    const dist = Math.hypot(dx, dz);
    const near = dist < 3.4;
    let yaw = n.baseYaw;
    if (near) {
      // L'habitant se tourne vers toi mais reste dans ±65° de sa façade (ne tourne jamais le dos à la caméra)
      const toPlayer = Math.atan2(dx, dz);
      let diff = Math.atan2(Math.sin(toPlayer - n.baseYaw), Math.cos(toPlayer - n.baseYaw));
      diff = Math.max(-1.15, Math.min(1.15, diff));
      yaw = n.baseYaw + diff;
    }
    const isTalking = dlgOpen && activeDlg && activeDlg.id === n.id;

    if (near && !n.greeted && !dlgOpen) {
      n.greeted = true;
      n.waveTimer = 1.5;
    } else if (dist > 5.5) {
      n.greeted = false;
    }
    if (n.waveTimer > 0) n.waveTimer = Math.max(0, n.waveTimer - dt);

    animatePerson(p, dt, elapsed, 0, yaw, n.waveTimer > 0 && !dlgOpen, isTalking, town.getGroundY(p.x, p.z));

    if (dist < bestDist) {
      bestDist = dist;
      bestNpc = n;
    }
  }

  // Balade douce du chat Marmalade/Kotek (te suit partout s'il est adopté !)
  const pettingCat = dlgOpen && activeDlg && activeDlg.id === 'marmalade';
  let catMoving = false;
  if (!pettingCat) {
    if (catAdopted) {
      const goalX = player.x - Math.sin(player.yaw) * 1.35;
      const goalZ = player.z - Math.cos(player.yaw) * 1.35;
      const cdx = goalX - cat.x;
      const cdz = goalZ - cat.z;
      const cd = Math.hypot(cdx, cdz);
      if (cd > 0.35) {
        catMoving = true;
        const step = Math.min(cd, 3.8 * dt);
        cat.x += (cdx / cd) * step;
        cat.z += (cdz / cd) * step;
        cat.yaw = Math.atan2(cdx, cdz);
      }
    } else {
      catMoving = true;
      cat.angle += dt * 0.42;
      const nextCx = 3.1 * Math.cos(cat.angle);
      const nextCz = -1.2 + 3.1 * Math.sin(cat.angle);
      const cdx = nextCx - cat.x;
      const cdz = nextCz - cat.z;
      if (Math.hypot(cdx, cdz) > 0.0001) cat.yaw = Math.atan2(cdx, cdz);
      cat.x = nextCx;
      cat.z = nextCz;
    }
  }
  const catY = town.getGroundY(cat.x, cat.z) + (catMoving ? Math.abs(Math.sin(elapsed * 6.5)) * 0.035 : 0);
  cat.root.position.set(cat.x, catY, cat.z);
  cat.root.rotation.y = cat.yaw;
  town.setDynamicShadow(6, cat.x, cat.z, 0.72);

  if (Math.hypot(player.x - cat.x, player.z - cat.z) < bestDist) {
    bestNpc = cat;
  }

  // Petit train au loin sur la colline (derrière les arbres)
  if (trainObj) {
    const tx = ((elapsed * 3.8) % 96) - 48;
    trainObj.position.set(tx, 0.05, -24.5);
  }

  // Pièces d'or & repères de quête
  town.updateCoins(elapsed, player.x, player.z, (coinIdx) => {
    coins++;
    collectedCoins.add(coinIdx);
    updateProgress();
    saveState();
    playSfx('piece', 0.55);
    showToast(`${WORLD.formatMoney(1)} trouvé ! (Total : ${WORLD.formatMoney(coins)})`);
  });
  town.updateMarkers(elapsed, npcs, metHumans);
  town.flushShadows();
  town.updateAtmosphere(elapsed);

  // Détection d'un banc proche + étiquette de mot passif (comme la V1)
  nearBench = null;
  if (!sittingBench) {
    for (let i = 0; i < town.benchSpots.length; i++) {
      const bSpot = town.benchSpots[i];
      if (Math.hypot(player.x - bSpot.x, player.z - bSpot.z) < 2.1) { nearBench = bSpot; break; }
    }
  }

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
      wordTagTarget.textContent = activeLang === 'pl' ? bestWord.pl : bestWord.en;
      wordTagFr.textContent = bestWord.fr;
      wordTagEl.classList.remove('hidden');
    } else {
      wordTagEl.classList.add('hidden');
    }
  }

  // Bouton contextuel (habitant OU banc, masqué si modale/dialogue ouvert)
  nearestNpc = bestNpc;
  const nextId = (!dlgOpen && !uiBlocking)
    ? (sittingBench ? 'stand' : nearestNpc ? nearestNpc.id : nearBench ? 'sit' : null)
    : null;
  if (nextId !== lastPromptId) {
    lastPromptId = nextId;
    if (nextId === 'stand' || nextId === 'sit') {
      talkBtn.classList.add('hidden');
      enterBakeryBtn.classList.add('hidden');
      sitBtn.textContent = nextId === 'stand' ? 'Se lever' : 'S’asseoir';
      sitBtn.classList.remove('hidden');
      promptWrap.classList.remove('hidden');
    } else if (nextId) {
      talkBtn.classList.remove('hidden');
      talkLabel.textContent = nearestNpc.isCat ? `Caresser ${nearestNpc.name}` : `Parler à ${nearestNpc.name}`;
      const canEnter = nextId === 'tom' || nextId === 'maya';
      if (canEnter) enterBakeryBtn.textContent = nextId === 'maya' ? WORLD.enterCafeLabel : WORLD.enterBakeryLabel;
      enterBakeryBtn.classList.toggle('hidden', !canEnter);
      sitBtn.classList.add('hidden');
      promptWrap.classList.remove('hidden');
    } else {
      promptWrap.classList.add('hidden');
    }
  }

  // Caméra panoramique vivante dans le Menu Principal, ou caméra Animal Crossing en jeu
  town.skyMesh.position.set(player.x, 0, player.z);
  SHARED_UNIFORMS.uBendOrigin.value.set(inMenu ? 0 : player.x, inMenu ? -1.5 : player.z);
  if (inMenu) {
    const orbit = Math.sin(elapsed * 0.14) * 5.5;
    _camGoal.set(orbit, 9.2, 16.5);
    _lookGoal.set(0, 2.2, -5.5);
  } else {
    const zOff = (camWide ? 15.5 : 10.6) * camZoom;
    const yOff = (camWide ? 10.2 : 6.6) * camZoom;
    _camGoal.set(player.x * 0.88, yOff, player.z + zOff);
    _lookGoal.set(player.x, 1.05, player.z - 2.2);
  }

  const camDamp = 1 - Math.exp(-dt * (inMenu ? 2.8 : 6.5));
  camera.position.lerp(_camGoal, camDamp);
  _camCurrentLook.lerp(_lookGoal, camDamp);
  camera.lookAt(_camCurrentLook);

  renderer.render(scene, camera);
  }

  // Télémétrie & DPR adaptatif (2x/s max)
  frames++;
  fpsAcc += rawDt;
  hudTimer += rawDt;
  if (hudTimer >= 0.5) {
    const fps = Math.round(frames / fpsAcc);
    const avgMs = (fpsAcc / frames) * 1000;
    perfFps.textContent = `${fps} FPS`;
    perfCalls.textContent = `${renderer.info.render.calls} draws`;
    perfTris.textContent = `${(renderer.info.render.triangles / 1000).toFixed(1)}k tris`;

    if (QUAL_MODES[qualIdx] === 'AUTO') {
      const maxDpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75);
      if (avgMs > 22 && currentDpr > 0.85) {
        applyResolution(Math.max(0.85, +(currentDpr - 0.15).toFixed(2)));
      } else if (avgMs < 14 && currentDpr < maxDpr) {
        applyResolution(Math.min(maxDpr, +(currentDpr + 0.1).toFixed(2)));
      }
    }
    frames = 0;
    fpsAcc = 0;
    hudTimer = 0;
  }
}

requestAnimationFrame(tick);
