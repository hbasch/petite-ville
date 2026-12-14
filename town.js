/* La place de Petite Ville, en pâte à modeler, visitée à la première personne.
   Tout est modelé ici dans le code (aucun modèle externe) : formes arrondies et un peu bosselées, traces de doigts,
   pavés posés un à un, enseignes en pictogrammes pour que la ville soit la même dans toutes les langues. */
window.buildTown = function (H) {
const $ = id => document.getElementById(id);
/* chronométrage du chargement, par étape (lu avec ?debug : PVDBG.times()) */
const T0 = performance.now(), TIMES = [], tmark = n => TIMES.push([n, Math.round(performance.now() - T0)]);
/* (06/12) journal d'événements lourds (chargement de modèle, ombres refaites, résolution…) pour relier une saccade à sa cause */
const PVEV = window.PVEV = [], evt = l => { PVEV.push([Math.round(performance.now()), l]); if (PVEV.length > 80) PVEV.shift(); };
const canvas = $('ct');
const mobile = Math.min(innerWidth, innerHeight) < 700;
let lowShadow = false, doorW = null;
/* (03/12) performance : réglage « Performance » (pv_perf : auto | high | low). En auto, si l'image rame, on allège par paliers (lagLvl) : 1 = un seul passant, 2 = aucun passant, 3 = ombres réduites */
let perfMode = (() => { try { return localStorage.getItem('pv_perf') || 'auto'; } catch (e) { return 'auto'; } })(), lagLvl = 0, lagSlow = 0, lagWin = 0;
/* (30/11) chargements de modèles un par un (avant : tous en même temps juste après le premier affichage, d'où des à-coups au début) ;
   chaque modèle est lu, envoyé à la carte graphique et compilé, puis le suivant part 120 ms plus tard */
const glbQ = []; let glbBusy = false;
function qLoad(url, onLoad, onProg, onErr, first) {
  glbQ[first ? 'unshift' : 'push']([url, onLoad, onErr]); if (!glbBusy) glbPump(); /* (11/12) first : passe devant (client qui entre à la boulangerie) */
}
/* (06/12) « ça lague quand on passe d'une zone à l'autre » : three.js ne prépare un matériau (shader) et n'envoie une texture à la
   carte graphique qu'au premier affichage de l'objet ; sur iPhone, chaque premier affichage coûte des dizaines à des centaines de ms.
   On fait donc un rendu « à blanc » de TOUTE la ville (sans le tri par champ de vision) dans une petite image hors écran :
   au départ, puis quand les modèles Meshy ont fini d'arriver. */
let warmed = 0;
function prewarm(why) {
  if (typeof cam === 'undefined' || !R) return; if (why === 'ville' && warmed) return;
  const t0 = performance.now(), off = [];
  try {
    scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.frustumCulled) { o.frustumCulled = false; off.push(o); } });
    R.compile(scene, cam);
    const rt = new THREE.WebGLRenderTarget(8, 8); rt.texture.encoding = R.outputEncoding;
    const prevRT = R.getRenderTarget(), prevSh = R.shadowMap.needsUpdate; R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(prevRT); R.shadowMap.needsUpdate = prevSh;
    rt.dispose();
  } catch (e) { console.warn('prewarm', e); }
  off.forEach(o => { o.frustumCulled = true; }); warmed++;
  evt('préchauffage ' + why + ' ' + Math.round(performance.now() - t0) + ' ms');
}
function glbPump() {
  const job = glbQ.shift(); if (!job) { if (glbBusy) setTimeout(() => prewarm('modèles'), 400); glbBusy = false; return; } glbBusy = true;
  const next = () => setTimeout(glbPump, 120);
  new THREE.GLTFLoader().load(job[0], gl => { evt('modèle ' + job[0].split('/').pop()); try { job[1](gl); } catch (e) { console.warn('modèle', job[0], e); } next(); }, undefined, e => { try { if (job[2]) job[2](e); } catch (x) { /* */ } next(); });
}
window.PVGlbQ = qLoad;
/* (30/11) la porte Meshy commune (door.glb, « Clay Doorway ») : chargée une fois, copiée sur chaque maison et sur la mairie.
   Le modèle a un bloc de mur rouge derrière l'encadrement : on l'enfonce dans la façade, seuls l'encadrement et la porte dépassent. */
let doorTpl = null, doorBox = null, doorAsked = false;
function putDoor(dg) {
  const o = dg.userData.doorSpot, g = dg.parent; if (!o || !g || dg.userData.doorDone) return; dg.userData.doorDone = true;
  const s = o.h / (doorBox.max.y - doorBox.min.y), dep = doorBox.max.z - doorBox.min.z, w = doorTpl.clone(true);
  w.scale.set(s * (o.sx || 1), s, s);
  w.position.set(o.x - (doorBox.min.x + doorBox.max.x) / 2 * s * (o.sx || 1), o.y0 - doorBox.min.y * s, o.z0 + .3 - (doorBox.max.z - dep * .23) * s); /* (30/11) devant la corniche de la façade, qui barrait l'imposte */
  dg.visible = false; w.userData.isDoor = true; g.add(w); w.updateMatrixWorld(true);
}
/* le décor peut être copié ou regroupé après sa construction : on marque la place de la porte, et on cherche les marques dans la scène au chargement */
function glbDoor(g, dg, o) {
  dg.userData.doorSpot = o; if (!THREE.GLTFLoader || /[?&]glb=0/.test(location.search)) return;
  /* cachée tout de suite : sinon le grand regroupement du décor (bigBake) emporte la porte en code, et on ne peut plus la cacher */
  dg.traverse(m => { m.visible = false; }); /* chaque morceau, pas seulement le groupe : bigBake ne regarde que le morceau lui-même */
  if (doorAsked) return; doorAsked = true;
  qLoad('assets/door.glb?v=1', gl => {
    doorTpl = gl.scene; doorTpl.updateMatrixWorld(true); doorBox = new THREE.Box3().setFromObject(doorTpl);
    const wallC = (spots0 => { for (const n of spots0) if (n.userData.doorSpot.wall) return n.userData.doorSpot.wall; return null; })((() => { const a = []; scene.traverse(n => { if (n.userData && n.userData.doorSpot) a.push(n); }); return a; })());
    /* le bloc de mur rouge du modèle prend la couleur de la façade : ses bords ne se voient plus */
    if (wallC) { const c = new THREE.Color(wallC), hsl = {}; c.getHSL(hsl); doorTpl.traverse(x => { if (x.isMesh && x.material.map) recolorMap(x.material, { from: [-1, -1], red: true, hue: hsl.h * 360, sat: hsl.s, light: hsl.l, skin: 1 }); }); }
    doorTpl.traverse(x => { if (x.isMesh) { x.castShadow = false; x.receiveShadow = false; if (typeof propMat === 'function') propMat(x.material); x.material.color.setScalar(1.3); x.material.envMapIntensity = 1; } }); /* plus clair : sous la corniche, la porte paraissait presque noire */
    const spots = []; scene.traverse(n => { if (n.userData && n.userData.doorSpot) spots.push(n); });
    spots.forEach(n => { try { putDoor(n); } catch (e) { console.warn('porte', e); } });
    if (R.shadowMap.autoUpdate === false) R.shadowMap.needsUpdate = true;
  }, undefined, () => { scene.traverse(n => { if (n.userData && n.userData.doorSpot) n.traverse(m => { m.visible = true; }); }); /* modèle absent : on remet la porte en code */ });
}
 /* qualité réduite activée par la boucle si le téléphone rame */
/* (07/12) sur PC, la chaîne d'effets rend déjà en multi-échantillons : le canvas n'a pas besoin du sien (mémoire et résolution en moins à chaque image) */
const MS_FX = !mobile && !!window.WebGL2RenderingContext && !!THREE.EffectComposer && !!THREE.WebGLMultisampleRenderTarget;
/* (09/12) style « Pop-up papier » (?rendu=popup) : la ville en cartes imprimées du moteur Cozy (popup.js), posée sur la ville d'origine devenue invisible */
const POPUP = /[?&]rendu=popup\b/.test(location.search) && !!window.PVPopup && !!window.Cozy; let popup = null;
/* (10/12) piste « Lumière d'hiver » (?rendu=hiver) : décor modélisé et éclairé dans Blender, lumière cuite (hiver.js) */
const HIVER = /[?&]rendu=hiver\b/.test(location.search) && !!window.PVHiver; let hiver = null;
/* (11/12) écran noir sous Firefox : quand la 3D est indisponible (WebGL coupé) ou que l'image reste noire, un message dit quoi faire au lieu d'un écran noir muet */
function glHelp(why) {
  if (document.getElementById('glHelp')) return;
  let gpu = '?'; try { const g = R.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); gpu = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); } catch (e) { /* */ }
  const fr = (document.documentElement.lang || 'fr') === 'fr', ff = /Firefox\//.test(navigator.userAgent);
  const d = document.createElement('div'); d.id = 'glHelp';
  d.style.cssText = 'position:fixed;z-index:90;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100% - 32px));background:#fff8e6;color:#4a3a2a;padding:20px 22px;border-radius:20px;font:16px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px #0006;user-select:text';
  d.innerHTML = (fr ? '<b>La ville 3D ne s’affiche pas</b> sur ce navigateur.<br>' + (ff ? 'Dans Firefox : Paramètres → Général → Performances, cochez « Utiliser l’accélération graphique si disponible », vérifiez que <code>webgl.disabled</code> vaut false dans <code>about:config</code>, désactivez la protection anti-empreinte pour ce site (bouclier dans la barre d’adresse), puis relancez Firefox.' : 'Activez l’accélération matérielle du navigateur, puis relancez-le.') + ' Sinon, essayez Chrome ou Edge.'
    : '<b>The 3D town can’t be drawn</b> in this browser.<br>' + (ff ? 'In Firefox: Settings → General → Performance, tick “Use hardware acceleration when available”, make sure <code>webgl.disabled</code> is false in <code>about:config</code>, turn off fingerprinting protection for this site (shield in the address bar), then restart Firefox.' : 'Turn on hardware acceleration in your browser, then restart it.') + ' Otherwise, try Chrome or Edge.')
    + '<br><small style="opacity:.6">' + why + ' · ' + String(gpu).replace(/[<>&]/g, '') + '</small><br><button style="margin-top:12px;padding:8px 18px;border-radius:12px;border:0;background:#22b5a0;color:#fff;font-weight:700;cursor:pointer">' + (fr ? 'Recharger' : 'Reload') + '</button>';
  d.querySelector('button').onclick = () => location.reload(); document.body.appendChild(d); console.error('Chatterville 3D : ' + why + ' · ' + gpu);
}
let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: !mobile && !MS_FX, powerPreference: 'high-performance', stencil: POPUP }); } catch (e) { glHelp('WebGL indisponible'); throw e; }
/* (11/12) écran noir sous Firefox (PC de l'utilisateur) : si la carte graphique perd le contexte 3D, la ville restait noire pour toujours.
   On demande au navigateur de le rendre, puis on recharge la page (la partie est enregistrée) ; deux fois au plus par séance, pour ne pas boucler. */
canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault(); console.error('contexte WebGL perdu');
  const again = () => { let n = 0; try { n = +sessionStorage.getItem('pv_glr') || 0; sessionStorage.setItem('pv_glr', n + 1); } catch (x) { /* */ } if (n < 2) location.reload(); };
  canvas.addEventListener('webglcontextrestored', again, { once: true }); setTimeout(again, 4000);
}, false);
/* (05/12) version légère (?lite) : moins de pixels sur téléphone, ombres en un seul échantillon, pas de filtres finaux */
const LITE = !!(window.PVClay && PVClay.LITE);
R.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.15 : 1.25)); R.setSize(innerWidth, innerHeight);
R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .86;
R.shadowMap.enabled = !POPUP && !HIVER; R.shadowMap.type = (LITE || mobile) ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
/* (03/12) rectangle du canevas gardé en mémoire : le relire à chaque image forçait le navigateur à recalculer la mise en page (lag sur iPhone) */
let _cvR = null; const cvRect = () => _cvR || (_cvR = canvas.getBoundingClientRect());
['resize', 'orientationchange'].forEach(ev => addEventListener(ev, () => { _cvR = null; }));
const scene = new THREE.Scene();
/* plan proche à 0,2 : le tampon de profondeur intermédiaire n'a que 16 bits, il faut le ménager */
const cam = new THREE.PerspectiveCamera(mobile ? 70 : 62, innerWidth / innerHeight, .2, 420);
const rnd = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const SEG = mobile ? 3 : 6;

/* ---------- palettes (choisies avec Claude Design) ---------- */
const PALS = {
  a: { walls: ['#d9774b', '#e3a84a', '#9db58a', '#efe3cf', '#d99b8c'], roofs: ['#a8492f', '#5b6577'], ground: '#e6cfa8', leaf: '#7a9a4a', accent: '#2f6f6b' },
  b: { walls: ['#d9a62e', '#8f3b3b', '#3f6b5a', '#9fb6c4', '#efe6d6'], roofs: ['#3a3f4a', '#6b4a3a'], ground: '#cfc6b8', leaf: '#4a7a4a', accent: '#c27a3e' },
  c: { walls: ['#f28c28', '#f2d03b', '#2f5fb3', '#8fd3b6', '#f6efe2'], roofs: ['#23305a', '#c4473a'], ground: '#d8cfc2', leaf: '#5fae4a', accent: '#e84a7a' },
  d: { walls: ['#f0a77a', '#b8cf8f', '#b7a3d6', '#f2d68a', '#eaa3a8'], roofs: ['#7a4a3a', '#6a4a6a'], ground: '#efe0c8', leaf: '#86b86a', accent: '#4a2f2a' }
};
/* ---------- pays : la ville dépend de la langue apprise (anglais → Édimbourg, polonais → Wrocław) ---------- */
const COUNTRY = ['fr', 'gb', 'pl', 'mx', 'it'].includes(H.country) ? H.country : 'fr';
/* (07/12) Wrocław : noms polonais pour les habitants dont le nom ne colle pas à la ville */
if (COUNTRY === 'pl' && typeof PV !== 'undefined' && PV.NPCS) { const PLN = { okafor: 'Pan Nowak', brodie: 'Pani Brodzka' }; for (const k in PLN) if (PV.NPCS[k]) PV.NPCS[k].name = PLN[k]; }
/* essai de direction artistique « village douillet » (?da=ac) : herbe vive, couleurs crème et pastel, lumière claire et douce */
const DA_AC = !/[?&]da=old\b/.test(location.search);
/* caméra à la troisième personne, vue de trois quarts au-dessus de ton personnage (?cam=fp : ancienne vue à la première personne) */
/* (30/11) vue à la première personne : réglage « Vue » dans l'aide (mémorisé, pv_cam), ou ?cam=fp */
const ACCAM = true; /* (03/12) la vue à la première personne est retirée */
/* (29/11) essai « petite place ronde » (?place=ronde) : les maisons restent sur leur cercle d'origine, fermé presque tout autour,
   au lieu d'être déroulées en rue ; seulement pour regarder l'ambiance (l'histoire, la carte et les pièces ne sont pas adaptées) */
const RONDE = /[?&]place=ronde\b/.test(location.search);
/* (07/12) essai Coyoacán (Mexico, espagnol) : façades bleu cobalt, ocre, rose mexicain, terre cuite ; atteint seulement par ?mexico */
if (COUNTRY === 'mx' && typeof PV !== 'undefined' && PV.NPCS && PV.NPCS.brodie) PV.NPCS.brodie.name = 'Tía Lupita';
/* (08/12) essai Florence : Ines Ferri (la restauratrice) et Giulia (étudiante aux archives) prennent les modèles de Mrs Brodie et de Maya */
if (COUNTRY === 'it' && typeof PV !== 'undefined' && PV.NPCS) { if (PV.NPCS.brodie) PV.NPCS.brodie.name = 'Ines'; if (PV.NPCS.maya) PV.NPCS.maya.name = 'Giulia'; }
const MX_AC = { walls: ['#2f6fd0', '#f2b233', '#ee6fa0', '#e07a4a', '#fbf3e4'], roofs: ['#b8502e', '#8a3a2a'], ground: '#dcc59a', leaf: '#4f9e3f', accent: '#e0218a' };
const CITY_PALS = {
  gb: { walls: ['#cdbfa6', '#b3a99a', '#e9dfcc', '#c98a64', '#a9b6bc'], roofs: ['#4a505c', '#5e5550'], ground: '#9d978e', leaf: '#5f8a4a', accent: '#2f4f8a' },
  pl: { walls: ['#f0b8a8', '#a8d4b8', '#f2d27c', '#9cc4e0', '#e8a8c8'], roofs: ['#b5452f', '#8a3a2a'], ground: '#c2b29c', leaf: '#6a9a4a', accent: '#a8323c' }
};
/* (04/12) Wrocław a sa propre palette même en version village : kamienice du Rynek, plus saturées que les crèmes d'Édimbourg,
   toits de tuiles rouges, sol de granit, accent rouge de la ville */
const PL_AC = { walls: ['#f4a98f', '#93d1b2', '#f5cf5f', '#8fbfe6', '#eda0c2'], roofs: ['#c2462e', '#93392a'], ground: '#b4a58b', leaf: '#5aa640', accent: '#b8323c' };
/* (08/12) Florence, Oltrarno : ocres, terre de Sienne, crème et vert de gris ; tuiles canal ; pierre forte au sol ; olivier ; bordeaux */
const IT_AC = { walls: ['#e6b86e', '#d4895a', '#f0e0bf', '#e7b79c', '#c9c49a'], roofs: ['#b65a3b', '#9a4a33'], ground: '#cbb28a', leaf: '#6d8848', accent: '#7a2e2a' };
const PAL = DA_AC && COUNTRY === 'pl' ? PL_AC : DA_AC && COUNTRY === 'mx' ? MX_AC : DA_AC && COUNTRY === 'it' ? IT_AC : DA_AC ? { walls: ['#f7e7c4', '#f6cf6e', '#a9dcc2', '#f3ad8e', '#9fcbef'], roofs: ['#e2604e', '#4b8fd8'], ground: '#ecdcaa', leaf: '#62bf45', accent: '#22b2a0' } : CITY_PALS[COUNTRY] || ((window.PV && PV.PALS) || PALS)[H.palette] || PALS.a;
const SCN = (window.PV && PV.SCENE) || {};
const CITY = {
  fr: { signs: { bakeryShop: 'BOULANGERIE', cafe: 'CAFÉ ROSIE', pharmacy: 'PHARMACIE', post: 'POSTE', bookshop: 'SOUVENIRS', florist: 'FLEURISTE', townhall: 'MAIRIE' }, sign: { fg: '#fff8ee', font: '"Baloo 2",Nunito,sans-serif' }, bunting: null, postbox: '#f2c200', tower: null },
  gb: { signs: (SCN.en || {}).signs, sign: { fg: '#f2d27a', font: 'Georgia,"Times New Roman",serif', border: '#e8c35a' }, bunting: ['#2f5fa8', '#fff8ee', '#2f5fa8', '#e8c35a'], postbox: '#c8202a', tower: '#bfae90' },
  mx: { signs: { bakeryShop: 'PANADERÍA', cafe: 'FONDA LUPITA', pharmacy: 'FARMACIA', post: 'CORREOS', bookshop: 'ARTESANÍAS', florist: 'FLORES', townhall: 'MERCADO' }, sign: { fg: '#fff8ee', font: '"Baloo 2",Nunito,sans-serif' }, bunting: ['#e0218a', '#f2b233', '#2f6fd0', '#3fae6a', '#f26b3a'], postbox: '#c8202a', tower: null },
  it: { signs: { bakeryShop: 'FORNO', cafe: 'CAFFÈ', pharmacy: 'FARMACIA', post: 'POSTE', bookshop: 'LEGATORIA FERRI', florist: 'FIORI', townhall: 'ARCHIVIO' }, sign: { bg: '#f1e4c6', fg: '#4a2a1e', font: 'Georgia,"Times New Roman",serif', border: '#7a4a2e' }, bunting: null, postbox: '#c8202a', tower: '#d9c39c' },
  pl: { signs: (SCN.pl || {}).signs, sign: { bg: '#f6ecd8', fg: '#5a1e22', font: 'Georgia,"Times New Roman",serif', border: '#8a3a2a' }, bunting: ['#fff8ee', '#d8323c'], postbox: '#d8323c', tower: '#a8553f' }
}[COUNTRY];
const TRIM = '#fff4e2', GLASS = '#2f3550', EARTH = '#9a6a46';
/* Édimbourg est en pierre de taille : joints tracés dans la pâte des murs ; ailleurs, enduit lisse */
const STONE = COUNTRY === 'gb' ? 1 : 0;

/* ---------- outils ---------- */
function tex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
function shade(hex, k) { const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + k))); return '#' + c.getHexString(); }
const matCache = {};
function C(color, o) {
  const opts = Object.assign({}, o || {}), uniq = opts.unique; delete opts.unique;
  const key = color + JSON.stringify(opts);
  if (!uniq && matCache[key]) return matCache[key];
  const amt = opts.bumpScale === 0 ? 0 : (opts.bumpScale ? opts.bumpScale * 1.9 : .04), sss = opts.sss, stone = opts.stone; delete opts.bumpScale; delete opts.sss; delete opts.stone;
  const m = PVClay.apply(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .5 }, opts)), amt, sss, stone);
  if (uniq) m.userData.unique = true; else matCache[key] = m; return m;
}
function rbox(w, h, d, r, seg) {
  /* (07/12) sans nombre de segments demandé : 3 segments par axe, les lignes posées juste au début de l'arrondi (là où elles servent),
     au lieu de 6 lignes régulières dont la plupart tombaient sur le plat : 4 fois moins de triangles, même arrondi.
     Un axe très arrondi (rayon > 35 % de la demi-largeur) garde ses segments réguliers. */
  const auto = !seg; seg = seg || SEG;
  if (mobile && !auto) seg = Array.isArray(seg) ? seg.map(n => n > 3 ? Math.max(3, Math.round(n * .6)) : n) : (seg > 3 ? Math.max(3, Math.round(seg * .6)) : seg); /* (08/12) téléphone : moins de lignes sur les boîtes arrondies */ r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001);
  const H3 = [w / 2, h / 2, d / 2], tight = H3.map(H => auto && r > 0 && r < H * .35);
  const sg3 = Array.isArray(seg) ? seg : [seg, seg, seg].map((n, i) => tight[i] ? 3 : n), g = new THREE.BoxGeometry(w, h, d, sg3[0], sg3[1], sg3[2]); if (r <= 0) return g;
  const p = g.attributes.position, v = new THREE.Vector3(), inn = new THREE.Vector3();
  if (tight.some(Boolean)) for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)]; tight.forEach((t, k) => { if (t && Math.abs(c[k]) < H3[k] * .9) c[k] = Math.sign(c[k]) * (H3[k] - r); }); p.setXYZ(i, c[0], c[1], c[2]); }
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); inn.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z))); const dir = v.clone().sub(inn); if (dir.lengthSq() > 0) { dir.normalize().multiplyScalar(r); v.copy(inn).add(dir); } p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
/* colle plusieurs géométries en une seule (positions, normales, index) */
function mergeGeos(list) { const P = [], N = [], I = []; let vo = 0; list.forEach(g => { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); } const ix = g.index ? g.index.array : [...Array(p.count).keys()]; for (let i = 0; i < ix.length; i++) I.push(ix[i] + vo); vo += p.count; }); const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setIndex(I); return o; }
/* courbe une forme plate autour de l'axe vertical (rayon R) : tablier, poche qui épousent le ventre */
function bend(g, R, fl) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), Ry = R + Math.max(0, -y) * (fl || 0), a = x / Ry, r = Ry + z; p.setXYZ(i, Math.sin(a) * r, p.getY(i), Math.cos(a) * r); } g.computeVertexNormals(); return g; }
function lump(g, a, f) { f = f || 1.3; const p = g.attributes.position; const s = rnd(0, 10); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = Math.sin(x * 2.1 * f + s) * Math.cos(z * 1.7 * f + y * 1.3 * f + s) + Math.sin(y * 2.7 * f + s) * .5; p.setXYZ(i, x + n * a, y + n * a * .5, z + n * a); } g.computeVertexNormals(); return g; }
const geoCache = {};
function G_(key, fn) { return geoCache[key] || (geoCache[key] = fn()); }
const DET = mobile ? .5 /* (08/12) .7 : 183 000 triangles par image sur téléphone, surtout des arrondis invisibles à cette taille */ : 1, seg_ = s => Math.max(6, Math.round((s || 18) * DET));
const sph = (r, s) => new THREE.SphereGeometry(r, seg_(s), Math.max(6, Math.round(seg_(s) * .7)));
const cyl = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, seg_(s));
function mk(geo, mat, x, y, z, p) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); (p || scene).add(m); return m; }
const hits = [];
function item(id, parent) { const g = new THREE.Group(); g.userData.id = id; hits.push(g); (parent || scene).add(g); return g; }
const blobT = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(30,20,30,.55)'); gr.addColorStop(.6, 'rgba(30,20,30,.25)'); gr.addColorStop(1, 'rgba(30,20,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const BLOB = new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false });
function blob(x, z, r, parent, y) { const b = mk(G_('blobG', () => new THREE.CircleGeometry(1, 24)), BLOB, x, y || .025, z, parent); b.rotation.x = -Math.PI / 2; b.scale.setScalar(r); b.renderOrder = 1; return b; }
const glowT = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,150,1)'); gr.addColorStop(.35, 'rgba(255,190,110,.45)'); gr.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const halos = [], winMats = [], lampMats = [], clockMats = [];
/* ombres douces au sol sous les objets fixes : toutes regroupées en une seule instance
   (posées à 6,8 cm, au-dessus du plus haut pavé : sinon les pavés les percent un sur deux et cela fait un damier) */
const sblobs = [];
/* repères pour la carte de l'herbe : tracé du chemin, et taches d'ombre de contact [x, z, rayon, force] */
const PATHLINE = [], groundAO = [];
function sblob(x, z, sx, sz, yaw) { sblobs.push([x, z, sx, sz == null ? sx : sz, yaw || 0]); }
function sblobAt(obj, lx, lz, sx, sz, yaw) { obj.updateMatrixWorld(true); const v = obj.localToWorld(new THREE.Vector3(lx, 0, lz)); sblob(v.x, v.z, sx, sz, (yaw || 0) + obj.rotation.y); }
/* vitres : lisses et brillantes, elles reflètent le ciel (envMapIntensity sert de force du reflet dans le shader de pâte) */
const litGlass = C(GLASS, { unique: true, emissive: '#ffa548', emissiveIntensity: 0, roughness: .12, envMapIntensity: 1.7, bumpScale: .008 }); winMats.push(litGlass);
const darkGlass = C(GLASS, { roughness: .12, envMapIntensity: 1.7, bumpScale: .008 });
const shopGlass = C('#2e2832', { unique: true, emissive: '#ffbf6e', emissiveIntensity: 0, roughness: .16, envMapIntensity: 1.1, bumpScale: .008 }); winMats.push(shopGlass);

tmark('outils');
/* ---------- ciel : dôme dégradé + soleil/lune + étoiles ---------- */
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 bot; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vW;\n' +
    'void main(){ vec3 d = normalize(vW - cameraPosition); float h = d.y; vec3 c = h > 0.0 ? mix(hor, top, pow(h, 0.55)) : mix(hor, bot, pow(-h, 0.7) * 0.75);\n' +
    ' float s = max(dot(d, normalize(sunDir)), 0.0); c += sunCol * (smoothstep(0.9985, 0.9993, s) * 1.6 + pow(s, 14.0) * 0.28);\n' +
    ' gl_FragColor = linearToOutputTexel(vec4(c, 1.0)); }'
}));
sky.renderOrder = -10; scene.add(sky);
const starGeo = new THREE.BufferGeometry(); const sp = [];
for (let i = 0; i < 700; i++) { const u = Math.random(), v = Math.random() * .9 + .08, th = u * TAU, ph = Math.acos(1 - v); sp.push(Math.sin(ph) * Math.cos(th) * 280, Math.cos(ph) * 280, Math.sin(ph) * Math.sin(th) * 280); }
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
const starMat = new THREE.PointsMaterial({ color: '#fff6e0', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
const stars = new THREE.Points(starGeo, starMat); scene.add(stars);
scene.fog = new THREE.Fog('#d6ecfa', 45, 160);

const GRADE = { uniforms: { tDiffuse: { value: null }, sat: { value: 1.24 }, con: { value: 1.11 }, tint: { value: new THREE.Vector3(1, 1, 1) }, vig: { value: 1.0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat; uniform float con; uniform vec3 tint; uniform float vig; varying vec2 vUv;\n' +
    'void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = c.rgb; float l = dot(col, vec3(.2126,.7152,.0722)); col = mix(vec3(l), col, sat);\n' +
    ' col = max((col - 0.18) * con + 0.18, 0.0) * tint; vec2 d = vUv - .5; col *= mix(.8, 1.0, smoothstep(.95, .25, length(d) * vig * 1.25));\n' +
    ' gl_FragColor = LinearTosRGB(vec4(col, c.a)); }' };


/* ---------- lumières ---------- */
const hemi = new THREE.HemisphereLight('#cfe6ff', '#6b4a35', .6); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 1.2); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 90 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .012; sun.shadow.radius = 3;
const lampLights = [];
const poolM = new THREE.MeshBasicMaterial({ map: null, color: '#ffc77a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });

tmark('ciel, lumières');
/* ---------- l'île en argile ---------- */
const G = 0.7; /* direction de l'entrée */
/* herbe : marbrure fine, petites touffes « debout », fleurs clairsemées et bord sombre le long du chemin, tout dans le shader (clay.js, PVClay.grass) */
/* l'utilisateur préfère l'herbe d'avant (28/11) : la version détaillée reste disponible avec ?herbe2 */
const HERBE2 = /[?&]herbe2\b/.test(location.search);
/* (04/12) Wrocław : pas de pelouse, le Rynek est pavé de granit d'un bout à l'autre (joints tracés par le shader de pierre) */
const RYNEK = COUNTRY === 'pl';
/* dalles de granit dessinées une fois (256 px = 2,4 m), répétées sur tout le sol ; teintes et joints un peu irréguliers */
const slabT = RYNEK ? tex(256, 256, (g, w, h) => {
  g.fillStyle = '#8f8270'; g.fillRect(0, 0, w, h);
  const rows = [[0, 70, [0, 96, 180]], [70, 140, [40, 150, 226]], [140, 196, [0, 70, 132, 200]], [196, 256, [24, 110, 190]]];
  rows.forEach(([y0, y1, xs]) => xs.forEach((x0, i) => { const x1 = i + 1 < xs.length ? xs[i + 1] : xs[0] + w; const l = 66 + Math.random() * 10, c = 'hsl(' + (34 + Math.random() * 8) + ',' + (12 + Math.random() * 8) + '%,' + l + '%)';
    [-w, 0, w].forEach(dx => { g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x0 + dx + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6, 6) : g.rect(x0 + dx + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6); g.fill(); }); }));
  for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(' + (Math.random() < .5 ? '255,250,240' : '60,50,40') + ',' + (.04 + Math.random() * .06) + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
}, [36, 36]) : null;
const grassTop = RYNEK ? (() => { const m = C('#ffffff', { unique: true, roughness: .88, bumpScale: .006, vertexColors: true }); m.map = slabT; return m; })() : DA_AC ? (HERBE2 ? PVClay.grass(new THREE.MeshStandardMaterial({ color: COUNTRY === 'mx' ? '#e3a04e' : COUNTRY === 'it' ? '#a3a35e' : '#45a028', roughness: 1, vertexColors: true })) : C(COUNTRY === 'mx' ? '#e3a04e' : COUNTRY === 'it' ? '#a3a35e' : '#45a028', { roughness: 1, bumpScale: 0, vertexColors: true })) : C(shade(PAL.leaf, .12)); grassTop.metalness = 0; grassTop.envMapIntensity = .25;
/* le dessus de l'herbe est maillé en anneaux serrés (et non un seul éventail centre-bord) : l'horizon arrondi plie les sommets,
   un grand triangle restait plat et passait sous les maisons (on voyait le ciel entre le sol et les boutiques) */
mk(new THREE.CylinderGeometry(44, 44, .7, 96, 1, true), C(EARTH), 0, -.35, 0);
const grass = mk(new THREE.RingGeometry(0, 44, 96, 30).rotateX(-Math.PI / 2), grassTop, 0, 0, 0); grass.receiveShadow = true;
/* jamais fusionnée (elle garde son shader d'herbe), et le sol plat n'a pas à projeter d'ombre */
if (DA_AC) { grass.userData.keep = true; grass.userData.noCast = true; }
/* larges taches d'herbe un peu plus jaunes ou plus sombres, peintes dans les sommets : le sol n'est plus un aplat uniforme */
{ const p = grass.geometry.attributes.position, cl = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), n = Math.sin(x * .31 + 1.3) * Math.cos(z * .27 - .4) + .6 * Math.sin(x * .73 - z * .58 + 2.1);
    cl.push(1 + n * .05 + Math.max(0, n) * .03, 1 + n * .045, 1 - n * .03); }
  grass.geometry.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); }
mk(lump(cyl(15.1, 11.5, 2.6, 48, 6), .3), C(EARTH), 0, -1.95, 0);
mk(lump(cyl(11.5, 6, 3.2, 40, 6), .4), C(shade(EARTH, -.08)), 0, -4.8, 0);
const tipM = mk(lump(new THREE.ConeGeometry(6, 5, 32, 6), .45), C(shade(EARTH, -.15)), 0, -8.9, 0); tipM.rotation.x = Math.PI;
[[9, -3, 4], [-7, -4, 9], [3, -5.5, -10]].forEach(([x, y, z]) => mk(lump(sph(1.4, 16), .2), C(shade(EARTH, -.05)), x, y, z));
const square = item('square');
const base = mk(cyl(10.1, 10.1, .1, 72), DA_AC ? C('#6cc248') : C(shade('#' + new THREE.Color(PAL.ground).lerp(new THREE.Color(EARTH), .35).getHexString(), -.27)), 0, -.03, 0, square); base.receiveShadow = true; base.userData.keep = true; base.userData.noCast = true;
if (DA_AC) base.visible = false; /* place de village : l'herbe continue jusqu'aux pavés, pas de disque d'une autre teinte */
/* pavés posés un à un, en arcs autour de la fontaine : chaque pavé est un coussin de pâte bombé,
   aux coins arrondis, enfoncé dans un joint sombre (l'ombre de contact du shader creuse les joints) */
{
  const NP = mobile ? 12 : 16, cg = new THREE.BufferGeometry(), P = [0, 1, 0], I = [];
  /* contour en « superellipse » (rectangle très arrondi), deux couronnes : haut du dôme puis bord au ras du sol */
  for (let ring = 0; ring < 2; ring++) for (let k = 0; k < NP; k++) {
    const a = k / NP * TAU, c = Math.cos(a), s2 = Math.sin(a), e = .45;
    const rx = Math.sign(c) * Math.pow(Math.abs(c), e), rz = Math.sign(s2) * Math.pow(Math.abs(s2), e), f = ring ? 1 : .62;
    P.push(rx * f, ring ? -.15 : .82, rz * f);
  }
  for (let k = 0; k < NP; k++) { const k2 = (k + 1) % NP; I.push(0, 1 + k2, 1 + k, 1 + k, 1 + k2, 1 + NP + k2, 1 + k, 1 + NP + k2, 1 + NP + k); }
  cg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cg.setIndex(I); cg.computeVertexNormals();
  const cm = C('#ffffff', { roughness: .62 });
  const pts = [];
  for (let r = 2.12; r < 9.55; r += .29) { const n = Math.round(TAU * r / .33), off = rnd(0, TAU); for (let k = 0; k < n; k++) { const a = off + (k + rnd(-.08, .08)) / n * TAU, rr = r + rnd(-.02, .02); pts.push([Math.sin(a) * rr, Math.cos(a) * rr, a]); } }
  /* (04/12) Rynek : les pavés seulement en couronne autour de la fontaine (au-delà, les dalles de granit du sol) : ~65 000 triangles de moins */
  if (RYNEK) { const keep = pts.filter(([x, z]) => Math.hypot(x, z) < 6.0); pts.length = 0; keep.forEach(p => pts.push(p)); }
  if (DA_AC && !RYNEK) { const keep = pts.filter(([x, z]) => { const r = Math.hypot(x, z), d = Math.atan2(x, z) - G; return r < 3.7 || (Math.cos(d) > 0 && Math.abs(Math.sin(d) * r) < 1.05); }); pts.length = 0; keep.forEach(p => pts.push(p)); }
  const im = new THREE.InstancedMesh(cg, cm, pts.length), o = new THREE.Object3D(), col = new THREE.Color();
  pts.forEach(([x, z, a], i) => { o.position.set(x, .012, z); o.rotation.set(rnd(-.04, .04), a + rnd(-.1, .1), rnd(-.04, .04)); o.scale.set(rnd(.145, .162), rnd(.034, .05), rnd(.118, .132)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); col.set(shade(PAL.ground, RYNEK ? rnd(-.2, -.04) : rnd(-.13, .05))); col.offsetHSL(rnd(-.02, .02), rnd(-.05, .05), 0); im.setColorAt(i, col); });
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.receiveShadow = true; im.userData.noCast = true; square.add(im);
  /* bordure arrondie entre la place et l'herbe, et margelle autour de la fontaine */
  const curb = mk(new THREE.TorusGeometry(9.86, .16, 6, mobile ? 90 : 140), C(shade(PAL.ground, -.06), { roughness: .55 }), 0, .02, 0, square); curb.rotation.x = Math.PI / 2; curb.scale.z = .55; if (DA_AC) curb.visible = false;
}
const path = mk(rbox(2.6, .1, 5.2, .05, 2), C(shade(PAL.ground, -.08)), Math.sin(G) * 12.5, -.02, Math.cos(G) * 12.5, square); path.rotation.y = G; path.receiveShadow = true;
/* touffes d'herbe et fleurs */
{
  /* version village : semées plus bas en petites touffes groupées (pied des arbres, haie, poteaux), plus ici en vrac */
  const tg = new THREE.ConeGeometry(.07, .26, 5), tm = C(shade(PAL.leaf, .02)), N = DA_AC ? 0 : mobile ? 260 : 480;
  const im = new THREE.InstancedMesh(tg, tm, N), o = new THREE.Object3D();
  for (let i = 0; i < N; i++) { let a = rnd(0, TAU), r = rnd(10.4, 14.7); while (Math.cos(a - G) > 0 && Math.abs(Math.sin(a - G) * r) < 1.5) a = rnd(0, TAU); o.position.set(Math.sin(a) * r, .1, Math.cos(a) * r); o.rotation.set(rnd(-.2, .2), 0, rnd(-.2, .2)); o.scale.setScalar(rnd(.7, 1.3)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  scene.add(im);
  const fg = sph(.07, 8), fm = C('#ffffff'), F = DA_AC ? 0 : 90, fim = new THREE.InstancedMesh(fg, fm, F), col = new THREE.Color(), fc = ['#fff4e2', '#ffd35a', PAL.walls[4], PAL.accent];
  for (let i = 0; i < F; i++) { let a = rnd(0, TAU), r = rnd(10.6, 14.6); while (Math.cos(a - G) > 0 && Math.abs(Math.sin(a - G) * r) < 1.5) a = rnd(0, TAU); o.position.set(Math.sin(a) * r, .16, Math.cos(a) * r); o.rotation.set(0, 0, 0); o.scale.setScalar(rnd(.8, 1.3)); o.updateMatrix(); fim.setMatrixAt(i, o.matrix); col.set(fc[i % 4]); fim.setColorAt(i, col); }
  if (fim.instanceColor) fim.instanceColor.needsUpdate = true; scene.add(fim);
}

/* objets déjà posés en coordonnées de rue : le déroulage (plus bas) ne doit pas les déplacer une seconde fois */
const STREET = new Set();
/* ---------- au sol : marelle à la craie, plaque d'égout, herbes entre les pavés ---------- */
{
  /* craie : traits doublés et un peu tremblés, comme dessinés par un enfant */
  const T = tex(512, 768, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
    const chalk = (col, lw, path) => { for (let k = 0; k < 3; k++) { g.strokeStyle = col; g.globalAlpha = .55 - k * .12; g.lineWidth = lw - k; g.beginPath(); path((Math.random() - .5) * 3, (Math.random() - .5) * 3); g.stroke(); } g.globalAlpha = 1; };
    const sq = (x, y, s2) => chalk('#fffaf0', 7, (jx, jy) => { g.rect(x + jx, y + jy, s2, s2); });
    const cx = 200, s2 = 104;
    sq(cx - s2 / 2, 640, s2); sq(cx - s2 / 2, 536, s2); sq(cx - s2, 432, s2); sq(cx, 432, s2); sq(cx - s2 / 2, 328, s2); sq(cx - s2, 224, s2); sq(cx, 224, s2);
    chalk('#fffaf0', 7, (jx, jy) => { g.moveTo(cx - s2 + jx, 224 + jy); g.arc(cx + jx, 224 + jy, s2, Math.PI, 0); });
    g.fillStyle = '#fffaf0'; g.globalAlpha = .7; g.font = '700 54px "Baloo 2",Nunito,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [[cx, 692, '1'], [cx, 588, '2'], [cx - s2 / 2, 484, '3'], [cx + s2 / 2, 484, '4'], [cx, 380, '5'], [cx - s2 / 2, 276, '6'], [cx + s2 / 2, 276, '7'], [cx, 180, '8']].forEach(([x, y, t]) => g.fillText(t, x, y));
    g.globalAlpha = 1;
    /* un soleil et une fleur à la craie de couleur */
    chalk('#ffd35a', 6, (jx, jy) => { g.arc(410 + jx, 140 + jy, 38, 0, TAU); for (let i = 0; i < 8; i++) { const a2 = i / 8 * TAU; g.moveTo(410 + Math.cos(a2) * 52, 140 + Math.sin(a2) * 52); g.lineTo(410 + Math.cos(a2) * 76, 140 + Math.sin(a2) * 76); } });
    chalk('#ff8fb0', 6, (jx, jy) => { for (let i = 0; i < 5; i++) { const a2 = i / 5 * TAU; g.moveTo(420 + Math.cos(a2) * 26 + 18, 520 + Math.sin(a2) * 26); g.arc(420 + Math.cos(a2) * 26 + jx, 520 + Math.sin(a2) * 26 + jy, 18, 0, TAU); } });
    chalk('#9fd88a', 6, (jx, jy) => { g.moveTo(420 + jx, 546); g.lineTo(424 + jy, 650); g.moveTo(422, 600); g.quadraticCurveTo(450, 580, 462 + jx, 600); });
  });
  T.anisotropy = 8;
  const hm = new THREE.MeshStandardMaterial({ map: T, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 });
  const ha = G + Math.PI + .12, hop = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.0), hm);
  hop.position.set(Math.sin(ha) * 6.3, .066, Math.cos(ha) * 6.3); hop.rotation.set(-Math.PI / 2, 0, ha + Math.PI);
  /* version village : marelle et plaque d'égout sur le chemin de sable devant les boutiques (u vers la gauche de l'écran, v vers les boutiques),
     plus sur l'herbe ni sur le cercle où passent les promeneurs */
  const SW = (u, v) => [Math.cos(G + Math.PI) * u + Math.sin(G + Math.PI) * v, -Math.sin(G + Math.PI) * u + Math.cos(G + Math.PI) * v];
  if (DA_AC) { const [hx, hz] = SW(-1.2, 11.6 - 2.2 + .006 * 1.44 - .95); hop.position.set(hx, .045, hz); hop.rotation.set(-Math.PI / 2, 0, G + Math.PI / 2); hop.scale.setScalar(.85); } hop.receiveShadow = true; hop.renderOrder = 1; scene.add(hop);
  /* plaque d'égout en fonte */
  const ma = G - 1.85, [mx, mz] = DA_AC ? SW(-8.5, 11.6 - 2.2 + .006 * 72 - .7) : [Math.sin(ma) * 6.3, Math.cos(ma) * 6.3], fonte = C('#55555f', { metalness: .45, roughness: .5 });
  const nCh0 = scene.children.length;
  mk(cyl(.44, .44, .03, 28), fonte, mx, .06, mz); mk(new THREE.TorusGeometry(.4, .025, 6, 28), C('#6a6a74', { metalness: .45, roughness: .45 }), mx, .075, mz).rotation.x = Math.PI / 2;
  for (let k = -3; k <= 3; k++) { const L2 = Math.sqrt(Math.max(0, .36 * .36 - (k * .09) * (k * .09))) * 2; if (L2 > .05) mk(rbox(L2, .015, .03, .007, 1), C('#6a6a74', { metalness: .45, roughness: .45 }), mx, .078, mz + k * .09); }
  if (DA_AC) { STREET.add(hop); scene.children.slice(nCh0).forEach(o => STREET.add(o)); }
  /* herbes folles entre les pavés, le long des façades et au pied des réverbères */
  const wg = new THREE.ConeGeometry(.028, .1, 4), wm = C(shade(PAL.leaf, .05), { bumpScale: 0 }), WN = DA_AC ? 54 : mobile ? 160 : 260, wi = new THREE.InstancedMesh(wg, wm, WN), o = new THREE.Object3D();
  for (let i = 0; i < WN; i++) {
    let x, z; if (i % 3 && !DA_AC) { const a2 = rnd(0, TAU), r = rnd(9.15, 9.6); x = Math.sin(a2) * r; z = Math.cos(a2) * r; } else { const a2 = G + .5 + ((i / 3 | 0) % 6) * (TAU - 1) / 5, r2 = rnd(.15, .35), b2 = rnd(0, TAU); x = Math.sin(a2) * 8.7 + Math.sin(b2) * r2; z = Math.cos(a2) * 8.7 + Math.cos(b2) * r2; }
    o.position.set(x, .06, z); o.rotation.set(rnd(-.35, .35), rnd(0, TAU), rnd(-.35, .35)); o.scale.setScalar(rnd(.6, 1.3)); o.updateMatrix(); wi.setMatrixAt(i, o.matrix);
  }
  wi.userData.noCast = true; scene.add(wi);
}

/* ---------- pictogrammes en pâte (enseignes universelles) ---------- */
function picto(type) {
  const g = new THREE.Group();
  if (type === 'bread') { const b = mk(sph(.22, 20), C('#c98a4a'), 0, 0, .06, g); b.scale.set(1.15, .55, .5); for (let i = -1; i <= 1; i++) { const s = mk(rbox(.05, .1, .04, .02, 2), C('#f2c98a'), i * .1, .05, .16, g); s.rotation.z = .5; } }
  if (type === 'cup') { mk(cyl(.13, .1, .2, 18), C('#fffaf0'), 0, .02, .06, g); const h = mk(new THREE.TorusGeometry(.065, .022, 8, 16), C('#fffaf0'), .15, .03, .06, g); mk(cyl(.19, .19, .03, 20), C(PAL.accent), 0, -.09, .06, g); mk(sph(.05, 8), C('#ffffff', { transparent: true, opacity: .6 }), -.02, .2, .06, g); }
  if (type === 'cross') { const m = C('#3fae5f', { unique: true, emissive: '#3fae5f', emissiveIntensity: 0 }); winMats.push(m); mk(rbox(.14, .42, .1, .04, 3), m, 0, 0, .06, g); mk(rbox(.42, .14, .1, .04, 3), m, 0, 0, .06, g); }
  if (type === 'mail') { mk(rbox(.44, .3, .06, .03, 3), C('#fffaf0'), 0, 0, .06, g); const s = new THREE.Shape(); s.moveTo(-.2, 0); s.lineTo(.2, 0); s.lineTo(0, -.15); s.lineTo(-.2, 0); const f = mk(new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 2 }), C(PAL.accent), 0, .14, .09, g); }
  if (type === 'book') { [-1, 1].forEach(sg => { const p = mk(rbox(.2, .28, .04, .02, 2), C(sg < 0 ? PAL.accent : '#fffaf0'), sg * .1, 0, .06, g); p.rotation.y = -sg * .35; }); }
  if (type === 'flower') { mk(sph(.06, 10), C('#ffd35a'), 0, .06, .1, g); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mk(sph(.07, 10), C(PAL.walls[4]), Math.cos(a) * .1, .06 + Math.sin(a) * .1, .07, g); } mk(cyl(.015, .015, .2, 6), C(PAL.leaf), 0, -.1, .06, g); }
  if (type === 'pint') { mk(cyl(.12, .1, .3, 14), C('#c8801e', { roughness: .25, emissive: '#c8801e', emissiveIntensity: .1 }), 0, -.02, .06, g); mk(cyl(.125, .125, .06, 14), C('#f6efe2'), 0, .16, .06, g); }
  if (type === 'pierogi') { [-1, 1].forEach(sg => { const pg = mk(new THREE.SphereGeometry(.13, 14, 8, 0, Math.PI), C('#f2e2c0'), sg * .1, 0, .06, g); pg.rotation.z = sg * .3; pg.scale.set(1, 1, .5); }); }
  return g;
}
function signPost(type, parent, x, y, z) {
  const s = new THREE.Group(); s.position.set(x, y, z); parent.add(s);
  mk(rbox(.08, .08, .95, .03, 2), C('#3a3a48', { metalness: .3 }), 0, .55, .42, s);
  const plate = new THREE.Group(); plate.position.set(0, 0, .72); s.add(plate);
  const disc = mk(cyl(.42, .42, .12, 28), C(TRIM), 0, 0, 0, plate); disc.rotation.z = Math.PI / 2;
  const rim = mk(new THREE.TorusGeometry(.42, .045, 8, 28), C(PAL.accent), 0, 0, 0, plate); rim.rotation.y = Math.PI / 2;
  [1, -1].forEach(sg => { const p = picto(type); p.position.x = sg * .02; p.rotation.y = sg * Math.PI / 2; plate.add(p); });
  [-.25, .25].forEach(oz => mk(cyl(.012, .012, .2, 4), C('#3a3a48'), 0, .42, oz, plate));
  return s;
}

tmark('sol, pavés');
/* ---------- maisons en pâte ---------- */
function gableShape(type, w, rh) {
  const s = new THREE.Shape(), hw = w / 2;
  s.moveTo(-hw, 0); s.lineTo(hw, 0);
  if (type === 'step') { [[hw, .55], [hw * .62, .55], [hw * .62, 1.1], [hw * .3, 1.1], [hw * .3, 1.65], [-hw * .3, 1.65], [-hw * .3, 1.1], [-hw * .62, 1.1], [-hw * .62, .55], [-hw, .55]].forEach(p => s.lineTo(p[0], p[1])); }
  else if (type === 'curve') { s.lineTo(hw, .25); s.quadraticCurveTo(hw * .25, .35, hw * .32, 1.15); s.lineTo(hw * .22, 1.75); s.quadraticCurveTo(0, 2.25, -hw * .22, 1.75); s.lineTo(-hw * .32, 1.15); s.quadraticCurveTo(-hw * .25, .35, -hw, .25); }
  else s.lineTo(0, rh + .2);
  s.lineTo(-hw, 0); return s;
}
const frameG = G_('frame', () => rbox(.8, 1.02, .2, .09, 3)), glassG = G_('glass', () => rbox(.56, .78, .12, .07, 3)), sillG = G_('sill', () => rbox(.98, .12, .3, .05, 2)), shutG = G_('shut', () => rbox(.3, .92, .1, .05, 2)), boxG = G_('fbox', () => rbox(.84, .2, .24, .06, 2));
/* vitrine en saillie : cadre, montants devant, étagère et marchandises selon le commerce
   (le fond lumineux derrière est l'ancienne vitre, qui s'éclaire le soir) */
function vitrine(g, sp, d, sx, sw) {
  const ac = C(sp.front || PAL.accent), z0 = d / 2 + .24, L0 = sx - sw / 2 + .16, W0 = sw - .32;
  [-1, 1].forEach(sg => mk(rbox(.08, 1.5, .26, .03, 2), ac, sx + sg * (sw / 2 + .02), 1.06, d / 2 + .22, g));
  mk(rbox(sw + .3, .14, .34, .05, 2), ac, sx, 1.84, d / 2 + .2, g);
  for (let j = 1; j < 3; j++) mk(G_('vmul', () => rbox(.05, 1.45, .05, .02, 1)), ac, sx - sw / 2 + sw * j / 3, 1.06, d / 2 + .34, g);
  mk(rbox(sw - .1, .04, .2, .015, 1), C('#e8d9bf'), sx, .98, z0, g);
  const at = (n, i) => L0 + W0 * (i + .5) / n, M = (c, o) => C(c, o);
  const row = (n, y, f) => { for (let i = 0; i < n; i++) f(at(n, i), y, i); };
  if (sp.shop === 'bread' && COUNTRY === 'gb') {
    /* shortbread en doigts, scones, tablet */
    row(4, .31, (x, y, i) => { mk(G_('tray', () => rbox(.24, .03, .16, .01, 1)), M('#e8dcc8'), x, y + .015, z0, g); if (i % 2) for (let k = 0; k < 4; k++) mk(G_('shortb', () => rbox(.05, .03, .14, .01, 1)), M('#efce8a'), x - .08 + k * .055, y + .05, z0, g); else [-.06, .06].forEach(o => { mk(G_('scone', () => lump(cyl(.05, .055, .06, 10), .006)), M('#d8a060'), x + o, y + .06, z0, g); }); });
    row(3, 1.0, (x, y) => { for (let k = 0; k < 6; k++) mk(G_('tablet', () => rbox(.05, .035, .05, .01, 1)), M(k % 2 ? '#f2e2b8' : '#e8d098'), x - .08 + (k % 3) * .08, y + .02 + (k > 2 ? .035 : 0), z0, g); });
  } else if (sp.shop === 'bread' && COUNTRY === 'pl') {
    /* chleb rond entaillé, pączki glacés, drożdżówki */
    row(3, .31, (x, y) => { mk(G_('bask', () => cyl(.11, .085, .08, 12)), M('#b07a3e'), x, y + .04, z0, g); const l = mk(G_('chleb', () => lump(sph(.1, 14), .006)), M('#a8662e'), x, y + .13, z0, g); l.scale.set(1.15, .7, 1.15); mk(G_('cut', () => rbox(.12, .012, .02, .005, 1)), M('#e8c088'), x, y + .2, z0, g); });
    row(5, 1.0, (x, y) => { mk(G_('paczek', () => sph(.055, 12)), M('#c98a4a'), x, y + .045, z0, g).scale.set(1, .75, 1); mk(G_('icing2', () => sph(.045, 10)), M('#fff8ee'), x, y + .07, z0, g).scale.set(1, .35, 1); });
  } else if (sp.shop === 'cup' && COUNTRY === 'gb') {
    row(3, 1.0, (x, y, i) => { mk(G_('tpot', () => lump(sph(.08, 12), .004)), M(['#2f5f9a', '#fffaf0', '#a8322e'][i]), x, y + .08, z0, g).scale.set(1, .85, 1); mk(G_('spout', () => cyl(.012, .02, .1, 6)), M(['#2f5f9a', '#fffaf0', '#a8322e'][i]), x + .09, y + .1, z0, g).rotation.z = -.8; mk(G_('tlid', () => sph(.03, 8)), M('#fffaf0'), x, y + .16, z0, g); });
    row(4, .31, (x, y) => { mk(G_('sauc', () => cyl(.06, .06, .012, 12)), M('#fffaf0'), x, y + .01, z0, g); mk(G_('scone', () => lump(cyl(.05, .055, .06, 10), .006)), M('#d8a060'), x, y + .05, z0, g); mk(G_('jam', () => cyl(.035, .035, .015, 10)), M('#c8323c'), x, y + .085, z0, g); });
  } else if (sp.shop === 'cup' && COUNTRY === 'pl') {
    row(3, 1.0, (x, y, i) => { mk(G_('stand', () => cyl(.11, .04, .03, 14)), M('#fffaf0'), x, y + .06, z0, g); if (i === 1) { mk(G_('mak', () => cyl(.06, .06, .2, 14)), M('#3a2a2a'), x, y + .13, z0, g).rotation.z = Math.PI / 2; } else { mk(G_('sernik', () => rbox(.18, .09, .12, .015, 1)), M('#f2e2b0'), x, y + .12, z0, g); mk(G_('serTop', () => rbox(.18, .02, .12, .008, 1)), M('#b8783a'), x, y + .175, z0, g); } });
    row(5, .31, (x, y, i) => { mk(G_('sauc', () => cyl(.06, .06, .012, 12)), M('#fffaf0'), x, y + .01, z0, g); mk(G_('vcup', () => cyl(.035, .028, .06, 10)), M(i % 2 ? '#a8323c' : '#fffaf0'), x, y + .045, z0, g); });
  } else if (sp.shop === 'pint') {
    /* pub : chopes de bière et bouteilles */
    row(5, .31, (x, y, i) => { mk(G_('pintg', () => cyl(.045, .038, .16, 10)), M(i % 2 ? '#b8701e' : '#2a1a14', { roughness: .25 }), x, y + .08, z0, g); mk(G_('foam', () => cyl(.047, .047, .03, 10)), M('#f6efe2'), x, y + .175, z0, g); });
    row(6, 1.0, (x, y, i) => { mk(G_('bott', () => cyl(.03, .035, .18, 8)), M(['#2f5a3a', '#6a3a1e', '#2f4a6a'][i % 3], { roughness: .2 }), x, y + .09, z0, g); mk(G_('bneck', () => cyl(.012, .02, .06, 6)), M(['#2f5a3a', '#6a3a1e', '#2f4a6a'][i % 3], { roughness: .2 }), x, y + .21, z0, g); });
  } else if (sp.shop === 'pierogi') {
    /* bar mleczny : assiettes de pierogi, bol de barszcz */
    row(3, .31, (x, y, i) => { mk(G_('plate', () => cyl(.11, .1, .02, 16)), M('#fffaf0'), x, y + .01, z0, g); if (i === 1) { mk(G_('bowl', () => cyl(.07, .05, .06, 12)), M('#fffaf0'), x, y + .05, z0, g); mk(G_('barszcz', () => cyl(.065, .065, .01, 12)), M('#a8202e'), x, y + .075, z0, g); } else [-.045, .045].forEach((o, k) => { const pg = mk(G_('pierog', () => new THREE.SphereGeometry(.05, 10, 6, 0, Math.PI)), M('#f2e2c0'), x + o, y + .03, z0 + (k ? .02 : -.02), g); pg.rotation.set(-Math.PI / 2, 0, (k - .5) * .5); pg.scale.set(1.2, 1, .7); }); });
    row(4, 1.0, (x, y, i) => { mk(G_('jar', () => cyl(.04, .04, .12, 10)), M(['#c8323c', '#e8a83a', '#6a9a4a', '#fffaf0'][i], { roughness: .3 }), x, y + .06, z0, g); mk(G_('jarlid', () => cyl(.042, .042, .02, 10)), M('#fffaf0'), x, y + .13, z0, g); });
  } else if (sp.shop === 'bread') {
    row(4, .31, (x, y, i) => { mk(G_('bask', () => cyl(.11, .085, .08, 12)), M('#b07a3e'), x, y + .04, z0, g); const l = mk(G_('loaf', () => lump(sph(.09, 12), .006)), M(i % 2 ? '#d8964f' : '#c47d3a'), x, y + .12, z0, g); l.scale.set(1.3, .7, .9); });
    row(3, 1.0, (x, y, i) => { if (i === 1) { mk(G_('bask2', () => cyl(.08, .07, .16, 12)), M('#b07a3e'), x, y + .08, z0, g); [-.25, 0, .25].forEach(r => { const b = mk(G_('bag', () => cyl(.022, .022, .46, 8)), M('#d9a05a'), x + r * .1, y + .26, z0, g); b.rotation.z = r; }); } else [-.08, .08].forEach(o => { const c = mk(G_('crois', () => new THREE.TorusGeometry(.05, .026, 6, 10, Math.PI * 1.2)), M('#e0a050'), x + o, y + .04, z0, g); c.rotation.x = -Math.PI / 2; }); });
  } else if (sp.shop === 'cup') {
    row(3, 1.0, (x, y, i) => { mk(G_('stand', () => cyl(.11, .04, .03, 14)), M('#fffaf0'), x, y + .06, z0, g); mk(G_('cake', () => cyl(.09, .09, .09, 16)), M(['#f2a0b0', '#8a5a3a', '#f6e3a8'][i]), x, y + .13, z0, g); mk(G_('icing', () => cyl(.092, .092, .025, 16)), M('#fff8ee'), x, y + .18, z0, g); mk(G_('cherry', () => sph(.022, 8)), M('#d8323c'), x, y + .21, z0, g); });
    row(5, .31, (x, y, i) => { mk(G_('sauc', () => cyl(.06, .06, .012, 12)), M('#fffaf0'), x, y + .01, z0, g); mk(G_('vcup', () => cyl(.035, .028, .06, 10)), M(i % 2 ? PAL.accent : '#fffaf0'), x, y + .045, z0, g); });
  } else if (sp.shop === 'book') {
    const BK = ['#c4473a', '#2f5fb3', '#e3a84a', '#3f6b5a', '#8f3b3b', '#efe3cf', '#6a4a6a'];
    [.31, 1.0].forEach(y => { let x = L0; while (x < L0 + W0 - .06) { const w = .045 + Math.random() * .035, h = .15 + Math.random() * .08; mk(rbox(w, h, .13, .01, 1), M(BK[(Math.random() * BK.length) | 0]), x + w / 2, y + h / 2, z0, g).rotation.z = Math.random() < .15 ? .2 : 0; x += w + .012; } });
  } else if (sp.shop === 'cross') {
    const BT = ['#c98a3a', '#5a8fc8', '#fffaf0', '#3fae5f'];
    [.31, 1.0].forEach((y, r) => row(6, y, (x, yy, i) => { const c = BT[(i + r) % 4], h = .1 + ((i * 7 + r) % 3) * .03; mk(cyl(.035, .04, h, 10), M(c, { roughness: .3 }), x, yy + h / 2, z0, g); mk(G_('cap', () => cyl(.022, .022, .03, 8)), M('#fffaf0'), x, yy + h + .015, z0, g); }));
  } else if (sp.shop === 'mail') {
    row(3, .31, (x, y, i) => { const h = .1 + i * .03; mk(rbox(.18, h, .14, .015, 1), M('#c9a06a'), x, y + h / 2, z0, g); mk(rbox(.02, h + .005, .145, .005, 1), M('#7a4a2a'), x, y + h / 2, z0, g); });
    row(4, 1.0, (x, y, i) => { for (let k = 0; k < 4; k++) mk(G_('env', () => rbox(.14, .012, .1, .004, 1)), M(k % 2 ? '#fffaf0' : (i % 2 ? '#f2d6a0' : '#cfe0f0')), x, y + .01 + k * .014, z0, g).rotation.y = (k - 1.5) * .12; });
  } else if (sp.shop === 'flower') {
    const FL = ['#ff6f91', '#ffd35a', '#fff4e2', PAL.walls[4], '#e84a3a', '#b7a3d6'];
    [.31, 1.0].forEach((y, r) => row(4, y, (x, yy, i) => { mk(G_('vbk', () => cyl(.07, .055, .13, 12)), M('#7a8fa8', { metalness: .3 }), x, yy + .065, z0, g); mk(G_('vleaf', () => lump(sph(.08, 10), .01)), M(PAL.leaf), x, yy + .2, z0, g); for (let k = 0; k < 5; k++) { const a2 = k / 5 * TAU; mk(G_('fl', () => sph(.07, 8)), M(FL[(i + r * 2 + k % 2) % FL.length]), x + Math.cos(a2) * .05, yy + .25 + (k % 2) * .03, z0 + Math.sin(a2) * .04, g).scale.setScalar(.6); } }));
  }
}
const CURT = ['#fff4e2', '#f2c6c2', '#cfe0d8', '#f6e3a8', '#d8cfe8', '#e8b9a0'];
function windowAt(g, x, y, z, sp, lit) {
  if (Math.random() < .6) { const cc = C(CURT[(Math.random() * CURT.length) | 0]); [-1, 1].forEach(sg => mk(G_('curt', () => lump(rbox(.15, .7, .03, .015, 2), .004)), cc, x + sg * .2, y + .02, z + .15, g)); mk(G_('valance', () => rbox(.58, .09, .035, .02, 1)), cc, x, y + .34, z + .15, g); }
  /* embrasure : un liseré plus sombre autour du cadre, comme la pierre creusée qui l'entoure */
  mk(G_('reveal', () => rbox(.96, 1.18, .05, .05, 2)), C(shade(sp.color, -.1), { bumpScale: .026, stone: STONE }), x, y - .01, z + .004, g);
  mk(frameG, C(TRIM), x, y, z, g);
  mk(glassG, lit ? litGlass : darkGlass, x, y, z + .085, g);
  if (sp.sash) { mk(G_('sashH', () => rbox(.58, .045, .04, .015, 1)), C(TRIM), x, y + .02, z + .155, g); [-1, 1].forEach(sg => mk(G_('sashV', () => rbox(.025, .76, .03, .01, 1)), C(TRIM), x + sg * .1, y, z + .155, g)); }
  else mk(rbox(.05, .76, .05, .02, 1), C(TRIM), x, y, z + .155, g);
  if (sp.pedi) { mk(G_('pedi', () => { const t = new THREE.Shape(); t.moveTo(-.5, 0); t.lineTo(.5, 0); t.lineTo(0, .26); t.lineTo(-.5, 0); return new THREE.ExtrudeGeometry(t, { depth: .14, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }); }), C(TRIM), x, y + .57, z - .03, g); mk(G_('keyst', () => rbox(.1, .14, .05, .02, 1)), C(TRIM), x, y + .5, z + .12, g); }
  mk(sillG, C(shade(TRIM, -.08)), x, y - .58, z + .05, g);
  if (sp.shutters) [-1, 1].forEach(sg => mk(shutG, C(sp.shutters), x + sg * .58, y, z, g));
  if (sp.flowers && Math.random() < .55) { mk(boxG, C('#8a5a3a'), x, y - .66, z + .12, g); for (let j = 0; j < 5; j++) mk(G_('fl', () => sph(.07, 8)), C(['#ff6f91', '#ffd35a', '#fff4e2', PAL.walls[4], PAL.accent][j]), x - .3 + j * .15, y - .5, z + .14, g); }
}
/* boutiques où l'on peut entrer : enseigne et pastille au-dessus de la porte */
const ENTER = new Set(['bakeryShop']);
/* (28/11) l'essai de boulangerie Meshy (?meshy) est retiré : on améliore les bâtiments faits en code. Il reste dans l'historique git (assets/bakery.glb). */
function building(sp, ang, rad) {
  const g = item(sp.id); const d = 3.4, wall = C(sp.color, { bumpScale: .026, stone: STONE });
  g.position.set(Math.sin(ang) * rad, 0, Math.cos(ang) * rad); g.rotation.y = ang + Math.PI;
  mk(lump(rbox(sp.w, sp.h, d, .38, mobile ? 5 : 7), .04, .75), wall, 0, sp.h / 2, 0, g);
  if (COUNTRY === 'mx') { const band = /^#(e0|ee|b8)/.test(sp.color) ? '#2f4fa8' : sp.color === '#fbf3e4' ? '#e0218a' : '#a8402e'; mk(rbox(sp.w + .08, 1.05, d + .08, .2, 2), C(band, { roughness: .8 }), 0, .52, 0, g); } /* (07/12) Coyoacán : soubassement peint */
  mk(rbox(sp.w + .25, .26, d + .25, .12, 3), C(COUNTRY === 'mx' ? shade(sp.color, -.18) : TRIM), 0, sp.h + .05, 0, g);
  const rh = sp.flat ? 1.1 : 1.7, roofM = C(sp.roof), hw = sp.w / 2 + .25, a = Math.atan2(rh, hw), L = Math.hypot(hw, rh) + .1;
  if (sp.hall) signBoards.push({ id: sp.id, g, x: 0, y: sp.h + .45, z: d / 2 + .015, w: 3.2, h: .4, bg: CITY.sign.bg || '#5f9483' });
  if (sp.hall && COUNTRY === 'pl') {
    mk(new THREE.ExtrudeGeometry(gableShape('step', sp.w - .5, 2.2), { depth: .26, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }), C(shade(sp.color, .03)), 0, sp.h + .72, d / 2 - .42, g);
    const hw2 = (sp.w - .5) / 2; [[-hw2, .55], [hw2, .55], [-hw2 * .62, 1.1], [hw2 * .62, 1.1], [-hw2 * .3, 1.65], [hw2 * .3, 1.65]].forEach(([px, py]) => { mk(G_('pinn', () => new THREE.ConeGeometry(.09, .55, 6)), C(TRIM), px, sp.h + .72 + py + .27, d / 2 - .29, g); });
    /* (04/12) comme le vrai ratusz de Wrocław : deux baies en ogive de brique rouge et, au milieu du pignon, l'horloge astronomique
       (cadran bleu nuit, couronne dorée, soleil et lune) */
    const brick = C('#a8463a', { roughness: .7 }), gold2 = C('#e2b64a', { metalness: .5, roughness: .3 }), night = C('#24366e', { roughness: .45 });
    [-1, 1].forEach(sg => { mk(G_('hgw2', () => rbox(.34, .62, .1, .15, 2)), darkGlass, sg * 1.0, sp.h + 1.2, d / 2 - .13, g); mk(G_('hgArc', () => new THREE.ConeGeometry(.26, .34, 4, 1).scale(1, 1, .25).rotateY(Math.PI / 4)), brick, sg * 1.0, sp.h + 1.66, d / 2 - .14, g); mk(G_('hgFr', () => rbox(.46, .74, .06, .1, 2)), brick, sg * 1.0, sp.h + 1.2, d / 2 - .17, g); });
    const ac = new THREE.Group(); ac.position.set(0, sp.h + 1.5, d / 2 - .1); g.add(ac);
    mk(cyl(.62, .62, .08, 32), night, 0, 0, 0, ac).rotation.x = Math.PI / 2;
    mk(new THREE.TorusGeometry(.62, .05, 8, 40), gold2, 0, 0, .04, ac);
    mk(new THREE.TorusGeometry(.4, .025, 6, 32), gold2, 0, 0, .05, ac);
    for (let k = 0; k < 12; k++) { const a2 = k / 12 * TAU; mk(G_('acTick', () => sph(.035, 6)), gold2, Math.sin(a2) * .51, Math.cos(a2) * .51, .06, ac); }
    mk(G_('acSun', () => sph(.09, 12)), gold2, .22, .16, .07, ac); mk(G_('acMoon', () => sph(.07, 10)), C('#e8e4d8'), -.2, -.18, .07, ac);
    const hd = mk(rbox(.05, .5, .03, .02, 1), gold2, 0, .2, .08, ac); hd.rotation.z = -.7;
  }
  if (sp.flat) { mk(rbox(sp.w + .1, .6, .36, .15, 3), C(TRIM), 0, sp.h + .45, d / 2 - .18, g); const r = mk(lump(rbox(sp.w - .1, .3, d - .5, .14, 3), .02), roofM, 0, sp.h + .55, -.25, g); r.rotation.x = -.16; }
  else {
    [-1, 1].forEach(sg => { const r = mk(lump(rbox(L, .34, d + .55, .15, 4), .02), roofM, sg * hw / 2, sp.h + .22 + rh / 2, 0, g); r.rotation.z = -sg * a; });
    mk(rbox(.42, .42, d + .65, .2, 3), C(shade(sp.roof, -.06)), 0, sp.h + .26 + rh, 0, g);
    mk(new THREE.ExtrudeGeometry(gableShape(sp.gable, sp.w - .15, rh), { depth: .22, bevelEnabled: true, bevelSize: .09, bevelThickness: .09, bevelSegments: 4, curveSegments: 10 }), C(shade(sp.color, .03)), 0, sp.h + .22, d / 2 - .32, g);
    mk(new THREE.ExtrudeGeometry(gableShape('tri', sp.w - .3, rh - .35), { depth: .2, bevelEnabled: false }), wall, 0, sp.h + .22, -d / 2 + .05, g);
    const oc = mk(cyl(.28, .28, .12, 20), litGlass, 0, sp.h + .22 + .78, d / 2 + .02, g); oc.rotation.x = Math.PI / 2;
    const ring = mk(new THREE.TorusGeometry(.3, .07, 8, 20), C(TRIM), 0, sp.h + .22 + .78, d / 2 + .05, g);
    if (sp.gable !== 'tri') mk(sph(.14, 12), C('#e8c35a', { metalness: .5, roughness: .35 }), 0, sp.h + .22 + (sp.gable === 'step' ? 1.8 : 2.35), d / 2 - .2, g);
  }
  /* étages */
  const gfm = sp.shop ? 3.0 : 2.0, usable = sp.h - gfm - .35, floors = Math.max(1, Math.floor(usable / 1.4)), fh = usable / floors, n = sp.w >= 5.2 ? 3 : 2;
  for (let f = 0; f < floors; f++) {
    const y = gfm + fh * (f + .5) + .05;
    if (f > 0) mk(rbox(sp.w + .08, .1, .16, .05, 2), C(shade(sp.color, .07)), 0, gfm + fh * f, d / 2, g);
    for (let i = 0; i < n; i++) windowAt(g, sp.w * ((i + .5) / n - .5), y, d / 2, sp, Math.random() < .62);
    for (let i = 0; i < n; i++) { const x = sp.w * ((i + .5) / n - .5); mk(frameG, C(TRIM), x, y, -d / 2, g); mk(glassG, Math.random() < .5 ? litGlass : darkGlass, x, y, -d / 2 - .085, g); }
  }
  mk(rbox(sp.w + .06, .14, .22, .06, 2), C(TRIM), 0, gfm, d / 2, g);
  /* rez-de-chaussée */
  if (sp.shop) {
    const sw = sp.w * .48, sx = -sp.w * .17, FR_ = sp.front || PAL.accent, dx = sp.w * .3;
    mk(rbox(sw + .2, 1.75, .22, .1, 3), C(FR_), sx, 1.02, d / 2, g);
    /* enseigne : au-dessus de la vitrine, sauf pour une boutique où l'on entre (la boulangerie) : au-dessus de la porte, elle montre où entrer */
    const sgn = ENTER.has(sp.id) ? { x: dx, y: 2.44, w: 1.85, h: .4, fw: 2.0, fh: .54 } : { x: sx + .2, y: 2.72, w: 3.36, h: .42, fw: 3.5, fh: .56 };
    signBoards.push({ id: sp.id, g, x: sgn.x, y: sgn.y, z: d / 2 + .17, w: sgn.w, h: sgn.h, bg: (CITY.sign.bg) || FR_ });
    mk(rbox(sgn.fw, sgn.fh, .14, .06, 2), C(shade((CITY.sign.bg) || FR_, -.12)), sgn.x, sgn.y, d / 2 + .08, g);
    if (ENTER.has(sp.id)) g.userData.tagAt = new THREE.Vector3(dx, 2.0, d / 2 + .3);
    mk(rbox(sw - .12, 1.45, .14, .08, 3), shopGlass, sx, 1.05, d / 2 + .06, g);
    vitrine(g, sp, d, sx, sw);
    mk(rbox(sw + .3, .22, .4, .08, 2), C(FR_), sx, .2, d / 2 + .12, g);
    mk(rbox(1.02, 1.75, .2, .12, 3), C(FR_), dx, .88, d / 2, g); mk(rbox(.78, 1.5, .14, .1, 3), C(shade(sp.color, -.25)), dx, .8, d / 2 + .06, g); mk(rbox(.5, .5, .1, .06, 2), shopGlass, dx, 1.15, d / 2 + .12, g); mk(G_('dpan', () => rbox(.5, .38, .04, .02, 1)), C(shade(sp.color, -.32)), dx, .45, d / 2 + .14, g);
    mk(sph(.06, 8), C('#e8c35a', { metalness: .6, roughness: .3 }), dx + .25, .8, d / 2 + .16, g);
    /* auvent bombé */
    const aw = new THREE.Group(); aw.position.set(sx + .2, 2.12, d / 2 + .1); g.add(aw);
    /* bandes de toile bombées : chaque bande suit un arc (presque à plat contre le mur, puis qui plonge) */
    const awW = sw + 1.0, nS = 6, Rb = 2.2, th0 = .1, Lb = 1.1, th1 = th0 + Lb / Rb;
    const segG = G_('awn' + awW.toFixed(2), () => { const gg = rbox(awW / nS + .02, .11, Lb, .05, [2, 2, 8]), q = gg.attributes.position;
      for (let i = 0; i < q.count; i++) { const th = th0 + (q.getZ(i) + Lb / 2) / Rb, rr = Rb + q.getY(i); q.setXYZ(i, q.getX(i), rr * Math.cos(th) - Rb * Math.cos(th0), rr * Math.sin(th) - Rb * Math.sin(th0)); }
      gg.computeVertexNormals(); return gg; });
    const fy = Rb * (Math.cos(th1) - Math.cos(th0)), fz = Rb * (Math.sin(th1) - Math.sin(th0));
    for (let k = 0; k < nS; k++) mk(segG, C(k % 2 ? TRIM : sp.awning), -awW / 2 + awW * (k + .5) / nS, .02, 0, aw);
    for (let k = 0; k < nS; k++) { const sc = mk(G_('scal', () => sph(.19, 12)), C(k % 2 ? TRIM : sp.awning), -awW / 2 + awW * (k + .5) / nS, fy - .07, fz - .02, aw); sc.scale.set(1.1, .6, .5); sc.rotation.x = th1 * .6; }
    signPost(sp.shop, g, sp.w / 2 - .25, ENTER.has(sp.id) ? 3.35 : 3.0, d / 2);
  } else if (!sp.hall) {
    /* (30/11) la porte en code est rangée dans un groupe : la porte Meshy commune (door.glb) la remplace dès qu'elle est chargée */
    const dg = new THREE.Group(); g.add(dg);
    mk(rbox(1.08, 1.82, .2, .14, 3), C(TRIM), 0, .91, d / 2, dg); mk(rbox(.84, 1.62, .14, .12, 3), C(sp.door || shade(sp.color, -.3)), 0, .82, d / 2 + .06, dg);
    mk(sph(.06, 8), C('#e8c35a', { metalness: .6, roughness: .3 }), .28, .8, d / 2 + .15, dg);
    const dpc = C(shade(sp.door || shade(sp.color, -.3), -.07));
    [-1, 1].forEach(sx2 => [.48, 1.18].forEach(py => mk(G_('hpan', () => rbox(.27, py > 1 ? .5 : .56, .035, .02, 1)), dpc, sx2 * .17, py, d / 2 + .14, dg)));
    glbDoor(g, dg, { x: 0, y0: .14, z0: d / 2, h: 2.05 });
    mk(G_('plq', () => rbox(.2, .15, .03, .03, 1)), C('#2f4a7a'), .78, 1.62, d / 2 + .11, g); mk(G_('plqn', () => rbox(.07, .09, .01, .005, 1)), C('#fff8ee'), .78, 1.62, d / 2 + .13, g);
    mk(G_('mat', () => rbox(.72, .025, .34, .01, 1)), C('#9a6a46', { roughness: .9 }), 0, .155, d / 2 + .34, g);
    [-1, 1].forEach(sg => windowAt(g, sg * sp.w * .32, 1.15, d / 2, sp, Math.random() < .5));
    mk(rbox(1.3, .14, .5, .06, 2), C(shade(PAL.ground, -.12)), 0, .07, d / 2 + .25, g);
  }
  if (sp.hall) {
    /* (30/11) porte de mairie, version simple et propre (l'arc en demi-cercle se voyait en marron derrière les battants) :
       encadrement de pierre, corniche, imposte vitrée rectangulaire, deux battants bleus à panneaux, poignées dorées, marche.
       (À remplacer par une porte Meshy commune à tous les bâtiments, adaptée à chaque taille.) */
    const stoneF = C(shade(sp.color, -.1)), leaf = C('#2c4a5e'), panel = C('#3b6178'), brass = C('#e2b64a', { roughness: .3, metalness: .4 }), z0 = d / 2, hg = new THREE.Group(); g.add(hg);
    mk(rbox(2.7, 3.05, .24, .05, 2), stoneF, 0, 1.52, z0, hg);
    mk(rbox(3.0, .2, .4, .05, 2), C(shade(sp.color, -.04)), 0, 3.08, z0 + .05, hg);
    mk(rbox(2.1, .62, .05, .03, 1), shopGlass, 0, 2.62, z0 + .13, hg);
    [-.35, .35].forEach(dx => mk(rbox(.05, .62, .04, .01, 1), C('#f3ead8'), dx, 2.62, z0 + .16, hg));
    mk(rbox(2.16, .07, .06, .02, 1), C('#f3ead8'), 0, 2.29, z0 + .15, hg);
    [-1, 1].forEach(sg => {
      mk(rbox(1.0, 2.2, .12, .04, 2), leaf, sg * .52, 1.16, z0 + .1, hg);
      [.62, 1.62].forEach(y => mk(rbox(.66, .74, .04, .03, 2), panel, sg * .52, y, z0 + .18, hg));
      mk(sph(.055, 10), brass, sg * .13, 1.12, z0 + .2, hg);
    });
    mk(rbox(.04, 2.2, .14, .01, 1), C('#1d3342'), 0, 1.16, z0 + .11, hg);
    /* (30/11) la porte Meshy commune, en plus grand et un peu élargie pour la mairie */
    glbDoor(g, hg, { x: 0, y0: .28, z0, h: 3.0, sx: 1.25, wall: sp.color });
    mk(rbox(3.2, .12, .5, .04, 2), C(shade(PAL.ground, -.06)), 0, .22, z0 + .32, g);
    [-1, 1].forEach(sg => windowAt(g, sg * sp.w * .36, 1.25, d / 2, sp, true));
    mk(rbox(3.4, .2, .7, .08, 2), C(shade(PAL.ground, -.12)), 0, .1, d / 2 + .3, g);
  }
  mk(rbox(sp.w - .3, .42, .08, .03, 2), C(shade(sp.color, -.16)), 0, .21, d / 2 + .02, g);
  if (!sp.flat) [-1, 1].forEach(sg => {
    const th = -sg * a, cxr = sg * hw / 2, cyr = sp.h + .22 + rh / 2, N = Math.max(4, Math.round(L / .3)), tm = C(shade(sp.roof, -.07)), hh = .19;
    for (let k = 0; k < N; k++) { const u = -L / 2 + .2 + k * (L - .4) / (N - 1); mk(G_('tilerow', () => lump(rbox(.19, .07, d + .6, .035, 2), .006)), tm, cxr + u * Math.cos(th) - hh * Math.sin(th), cyr + u * Math.sin(th) + hh * Math.cos(th), 0, g).rotation.z = th; }
  });
  houseDetails(g, sp, d, rh, hw);
  if (sp.shop || sp.hall) shopBadge(g, sp, d);
  return g;
}
/* ---------- pastilles flottantes au-dessus des commerces : on sait où toucher ----------
   Pictogramme dessiné (même langage que les enseignes), « ? » tant que le mot n'est pas découvert,
   puis le mot appris écrit dessous. La boulangerie (où l'on peut entrer) a un anneau miel. */
const badges = [], INK = '#2a2233', signBoards = [];
const ICONS = {
  bread(g) { g.fillStyle = '#d8964f'; g.strokeStyle = '#8a5326'; g.lineWidth = 6; g.beginPath(); g.ellipse(128, 122, 64, 36, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#f6d29a'; g.lineWidth = 9; g.lineCap = 'round'; [-1, 0, 1].forEach(k => { g.beginPath(); g.moveTo(118 + k * 30, 102); g.lineTo(138 + k * 30, 142); g.stroke(); }); },
  cup(g) { g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; g.fillStyle = PAL.accent; g.beginPath(); g.ellipse(128, 170, 60, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(84, 100); g.lineTo(172, 100); g.lineTo(162, 154); g.quadraticCurveTo(158, 166, 146, 166); g.lineTo(110, 166); g.quadraticCurveTo(98, 166, 94, 154); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 8; g.beginPath(); g.arc(172, 124, 17, -Math.PI / 2, Math.PI / 2); g.stroke(); g.strokeStyle = '#b8b0c8'; g.lineWidth = 6; g.lineCap = 'round'; [110, 142].forEach(x => { g.beginPath(); g.moveTo(x, 90); g.bezierCurveTo(x - 12, 78, x + 12, 70, x, 56); g.stroke(); }); },
  book(g) { g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; [-1, 1].forEach(sg => { g.fillStyle = sg < 0 ? PAL.accent : '#ffffff'; g.beginPath(); g.moveTo(128, 98); g.quadraticCurveTo(128 + sg * 30, 84, 128 + sg * 62, 92); g.lineTo(128 + sg * 62, 160); g.quadraticCurveTo(128 + sg * 30, 152, 128, 166); g.closePath(); g.fill(); g.stroke(); }); },
  cross(g) { g.fillStyle = '#3fae5f'; const r = (x, y, w, h) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, 10) : g.rect(x, y, w, h); g.fill(); }; r(106, 66, 44, 108); r(74, 98, 108, 44); },
  mail(g) { g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; g.fillStyle = '#ffffff'; g.beginPath(); g.rect(70, 86, 116, 76); g.fill(); g.stroke(); g.fillStyle = PAL.accent; g.beginPath(); g.moveTo(70, 88); g.lineTo(128, 130); g.lineTo(186, 88); g.closePath(); g.fill(); g.stroke(); },
  flower(g) { g.strokeStyle = PAL.leaf; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 176); g.stroke(); g.fillStyle = PAL.leaf; g.beginPath(); g.ellipse(146, 162, 16, 8, -.5, 0, TAU); g.fill(); g.fillStyle = '#ff6f91'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; g.beginPath(); g.arc(128 + Math.cos(a) * 26, 108 + Math.sin(a) * 26, 19, 0, TAU); g.fill(); } g.fillStyle = '#ffd35a'; g.beginPath(); g.arc(128, 108, 15, 0, TAU); g.fill(); },
  pint(g) { g.fillStyle = '#d8902a'; g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(92, 84); g.lineTo(156, 84); g.lineTo(150, 172); g.lineTo(98, 172); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff8ee'; g.beginPath(); g.arc(104, 82, 16, 0, TAU); g.arc(126, 76, 18, 0, TAU); g.arc(148, 82, 15, 0, TAU); g.fill(); g.lineWidth = 8; g.beginPath(); g.arc(158, 124, 18, -Math.PI / 2, Math.PI / 2); g.stroke(); },
  pierogi(g) { g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(128, 150, 74, 20, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#f2e2c0'; [[100, 128], [156, 128]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 30, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 11, y - Math.sqrt(900 - k * k * 121)); g.lineTo(x + k * 12.5, y - Math.sqrt(900 - k * k * 121) - 7); g.stroke(); } }); },
  hall(g) { g.fillStyle = '#5f9483'; g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(74, 100); g.lineTo(128, 68); g.lineTo(182, 100); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; [86, 112, 138, 164].forEach(x => { g.fillRect(x - 2, 104, 12, 50); g.strokeRect(x - 2, 104, 12, 50); }); g.fillStyle = '#e3d6c2'; g.fillRect(70, 156, 116, 14); g.strokeRect(70, 156, 116, 14); }
};
function drawBadge(b) {
  const g = b.cv.getContext('2d'), lab = H.label(b.id); b.lab = lab; b.qd = b.quest;
  g.clearRect(0, 0, 256, 320);
  g.fillStyle = b.ring; g.beginPath(); g.moveTo(104, 212); g.lineTo(128, 246); g.lineTo(152, 212); g.closePath(); g.fill();
  g.beginPath(); g.arc(128, 118, 106, 0, TAU); g.fill();
  g.fillStyle = '#fff8ee'; g.beginPath(); g.arc(128, 118, 90, 0, TAU); g.fill();
  ICONS[b.icon](g);
  /* deux signes qui ne se confondent pas : mission = grosse pastille dorée « ! » (comme au-dessus des habitants à voir) ;
     mot encore inconnu = petite bulle blanche « ? », discrète */
  if (b.quest) {
    g.fillStyle = '#ffb547'; g.strokeStyle = '#fff8ee'; g.lineWidth = 9; g.beginPath(); g.arc(206, 44, 40, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#1d2142'; g.font = '800 58px "Baloo 2",Nunito,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 206, 48);
  } else if (lab === '?') {
    g.fillStyle = '#ffffff'; g.strokeStyle = '#cfc6d8'; g.lineWidth = 5; g.beginPath(); g.arc(214, 34, 25, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#6a5f7a'; g.font = '800 34px "Baloo 2",Nunito,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 214, 37);
  } else if (false) { /* le mot s'affiche dans l'étiquette de proximité, pas deux fois */
    let fs = 40; g.font = '800 ' + fs + 'px "Baloo 2",Nunito,sans-serif'; while (g.measureText(lab).width > 210 && fs > 22) { fs -= 2; g.font = '800 ' + fs + 'px "Baloo 2",Nunito,sans-serif'; }
    const w = Math.min(244, g.measureText(lab).width + 34); g.fillStyle = 'rgba(29,33,66,.92)'; g.beginPath(); g.roundRect ? g.roundRect(128 - w / 2, 258, w, 54, 27) : g.rect(128 - w / 2, 258, w, 54); g.fill();
    g.fillStyle = '#fff8ee'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lab, 128, 287);
  }
  b.tex.needsUpdate = true;
}
function shopBadge(g, sp, d) {
  const icon = sp.hall ? 'hall' : { bread: 'bread', cup: 'cup', book: 'book', cross: 'cross', mail: 'mail', flower: 'flower', pint: 'pint', pierogi: 'pierogi' }[sp.shop];
  if (!icon) return;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320;
  const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true, fog: false }));
  spr.scale.set(.95, 1.19, 1); spr.renderOrder = 3;
  const x = sp.hall ? 0 : ENTER.has(sp.id) ? sp.w * .3 : -sp.w * .17 + .2, y = sp.hall ? 3.3 : 3.55;
  spr.position.set(x, y, d / 2 + (sp.hall ? 1.0 : 1.15)); g.add(spr);
  const b = { id: sp.id, g, icon, ring: sp.id === 'bakeryShop' ? '#ffb547' : sp.hall ? '#5f9483' : (sp.awning || PAL.accent), cv, tex, spr, y, lab: null, quest: false, qd: null };
  drawBadge(b); badges.push(b);
}
const wallLampM = C('#fff3d0', { unique: true, emissive: '#ffcf7a', emissiveIntensity: 0, bumpScale: 0 }); lampMats.push(wallLampM);
const ironD = C('#3a3a48', { metalness: .3 }), zinc = C('#8a8f99', { metalness: .35, roughness: .45 }), terra = C('#c4633f');
function wallLantern(g, x, y, z) {
  mk(G_('lbr', () => rbox(.05, .05, .32, .02, 1)), ironD, x, y + .32, z + .12, g);
  mk(G_('lcap', () => cyl(.13, .02, .1, 8)), ironD, x, y + .2, z + .28, g);
  mk(G_('lbody', () => rbox(.17, .24, .17, .05, 2)), wallLampM, x, y + .03, z + .28, g);
  mk(G_('lbot', () => cyl(.06, .1, .06, 8)), ironD, x, y - .11, z + .28, g);
}
function planter(g, x, z, big) {
  const s = big ? 1.3 : 1, p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(s); g.add(p);
  mk(G_('pot', () => lump(cyl(.26, .19, .42, 14), .006)), terra, 0, .21, 0, p);
  mk(G_('potrim', () => new THREE.TorusGeometry(.26, .045, 6, 16)), C(shade('#c4633f', .06)), 0, .42, 0, p).rotation.x = Math.PI / 2;
  mk(G_('bush', () => lump(sph(.3, 14), .025, 3)), C(shade(PAL.leaf, rnd(-.06, .04))), 0, .62, 0, p).scale.set(1, .78, 1);
  const fc = ['#ff6f91', '#ffd35a', '#fff4e2', PAL.walls[4], PAL.accent];
  for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + rnd(-.3, .3); mk(G_('fl', () => sph(.07, 8)), C(fc[(j + (x > 0 ? 2 : 0)) % 5]), Math.cos(a) * .2, .78 + rnd(-.04, .05), Math.sin(a) * .2, p); }
}
function houseDetails(g, sp, d, rh, hw) {
  /* gouttières : chéneau le long du toit et descente au coin de la façade */
  [-1, 1].forEach(sg => {
    const px = sg * (sp.w / 2 + .05), pz = d / 2 - .28, top = sp.h + .06;
    mk(cyl(.045, .045, top - .12, 8), zinc, px, (top + .12) / 2, pz, g);
    mk(G_('shoe', () => cyl(.05, .07, .16, 8)), zinc, px, .1, pz + .03, g).rotation.x = .5;
    mk(G_('elb', () => sph(.065, 8)), zinc, px, top, pz, g);
    if (!sp.flat) { const gu = mk(cyl(.065, .065, d + .45, 8), zinc, sg * (hw - .06), sp.h + .12, 0, g); gu.rotation.x = Math.PI / 2; mk(cyl(.04, .04, hw - .06 - Math.abs(px) + .04, 6), zinc, (px + sg * (hw - .06)) / 2, top + .02, pz, g).rotation.z = Math.PI / 2; }
    [.25, .5, .75].forEach(k => mk(G_('clip', () => cyl(.06, .06, .03, 8)), zinc, px, .12 + (top - .12) * k, pz, g));
  });
  /* cheminée (la boulangerie a déjà la sienne, qui fume) */
  if (sp.id !== 'bakeryShop' && !sp.hall) {
    const sg = (sp.w * 7 | 0) % 2 ? 1 : -1, cx = sg * sp.w * .2, cz = -d * .18;
    const ry = sp.flat ? sp.h + .55 : sp.h + .22 + rh * (1 - Math.abs(cx) / hw);
    const cc = C(shade(sp.color, -.14));
    mk(lump(rbox(.5, 1.25, .5, .1, 3), .012), cc, cx, ry + .25, cz, g);
    mk(G_('chcap', () => rbox(.66, .14, .66, .06, 2)), C(TRIM), cx, ry + .88, cz, g);
    [-.1, .1].forEach(o => mk(G_('chpot', () => cyl(.07, .085, .26, 10)), terra, cx + o, ry + 1.06, cz, g));
  }
  /* lanterne au-dessus de la porte, jardinières au pied de la façade */
  if (sp.hall) { [-1, 1].forEach(sg => { wallLantern(g, sg * 1.55, 2.2, d / 2); planter(g, sg * 2.25, d / 2 + .5, true); }); }
  else if (sp.shop) { if (ENTER.has(sp.id)) wallLantern(g, sp.w * .3 + .74, 1.55, d / 2); else wallLantern(g, sp.w * .3, 2.0, d / 2); planter(g, -sp.w / 2 + .38, d / 2 + .52); }
  else { wallLantern(g, 0, 2.02, d / 2); [-1, 1].forEach(sg => planter(g, sg * sp.w * .32, d / 2 + .36)); }
  /* ombre douce au pied de la façade */
  sblobAt(g, 0, d / 2 + .1, sp.w * .62, .55);
}
const W_ = PAL.walls, R_ = PAL.roofs;
const B = [
  { id: 'house', w: 5.0, h: 5.6, color: W_[2], roof: R_[0], gable: 'tri', shutters: shade(W_[2], -.25), flowers: true },
  { id: 'bookshop', w: 5.2, h: 6.3, color: W_[0], roof: R_[1], gable: 'step', shop: 'book', awning: R_[1] },
  { id: 'cafe', w: 5.0, h: 5.8, color: W_[4], roof: R_[0], gable: 'curve', shop: 'cup', awning: PAL.accent, flowers: true },
  { id: 'bakeryShop', w: 5.4, h: 6.0, color: W_[1], roof: R_[0], gable: 'step', shop: 'bread', awning: R_[0], shutters: shade(W_[1], -.28) },
  { id: 'townhall', w: 6.4, h: 6.6, color: W_[3], roof: R_[1], flat: true, hall: true },
  { id: 'pharmacy', w: 5.0, h: 5.9, color: W_[2], roof: R_[1], gable: 'tri', shop: 'cross', awning: '#3f8f5f' },
  { id: 'post', w: 5.4, h: 6.2, color: W_[1], roof: R_[1], flat: true, shop: 'mail', awning: R_[1] },
  { id: 'florist', w: 4.8, h: 5.5, color: W_[4], roof: R_[0], gable: 'curve', shop: 'flower', awning: PAL.accent, flowers: true },
  { id: 'house', w: 5.0, h: 6.1, color: W_[0], roof: R_[0], gable: 'step', shutters: shade(W_[0], -.25), flowers: true }
];
if (COUNTRY === 'gb') {
  /* Grassmarket : immeubles de pierre plus hauts, pignons à redents écossais, fenêtres à guillotine,
     devantures peintes chacune de sa couleur (comme Victoria Street) */
  const SF = ['#a8322e', '#2f5f9a', '#2f6b4a', '#d89a24', '#6a3a7a', '#a8322e', '#2f5f9a', '#2f6b4a', '#1f3a2e'];
  B.forEach((sp, i) => { sp.h += .5; if (!sp.flat) sp.gable = i % 3 === 2 ? 'tri' : 'step'; sp.shutters = null; sp.sash = true; sp.front = SF[i]; if (sp.awning) sp.awning = SF[i]; });
  Object.assign(B[8], { id: 'pub', shop: 'pint', awning: '#1f3a2e', front: '#1f3a2e', flowers: false });
  B[4].color = '#c9b896';
} else if (COUNTRY === 'pl') {
  /* Rynek : kamienice colorées, hauts pignons (à redents ou baroques), encadrements blancs à frontons */
  const PF = ['#6a4a3e', '#3f5a4a', '#5a4a6a', '#8a6a3a', '#3a4a5a', '#6a4a3e', '#3f5a4a', '#5a4a6a', '#7a2a2e'];
  B.forEach((sp, i) => { sp.h += 1.0; if (!sp.hall) { sp.flat = false; sp.gable = i % 2 ? 'curve' : 'step'; } sp.shutters = null; sp.pedi = true; sp.front = PF[i]; });
  /* (04/12) le bar mleczny prend la place de la poste : B[8], au bout de la rue, n'est jamais construit (côté caméra laissé ouvert),
     et le soir du jour 2 y donne rendez-vous ; la boîte aux lettres reste dans la rue */
  Object.assign(B[6], { id: 'milkbar', shop: 'pierogi', awning: '#f4e6c8', front: '#7a2a2e', flowers: false });
  B[4].color = '#e8d3a4';
} else if (COUNTRY === 'it') {
  /* (08/12) Oltrarno : persiennes vert sauge sur toutes les maisons, auvents bordeaux, un étage de plus */
  B.forEach(sp => { sp.h += .4; sp.shutters = '#5f7650'; if (sp.awning) sp.awning = '#7a2e2a'; });
} else if (COUNTRY === 'mx') {
  /* Coyoacán : maisons basses à toit plat, auvents rose mexicain */
  B.forEach(sp => { sp.h -= .7; sp.flat = true; sp.shutters = null; if (sp.awning) sp.awning = '#e0218a'; });
}
/* bâtiments plus bas, comme dans un jeu de village : les deux du bout (côté caméra) n'ont qu'un étage, pour ne pas boucher la vue */
B[0].h = Math.min(B[0].h, B[0].shop ? 5.0 : 4.6); B[B.length - 1].h = Math.min(B[B.length - 1].h, B[B.length - 1].shop ? 5.0 : 4.6);
const RAD = 11.6, span = (RONDE ? 316 : 250) * Math.PI / 180, a0 = G + Math.PI - span / 2;
/* place façon village (Animal Crossing) : les maisons, posées en cercle par le code d'origine, sont « déroulées » en une rue
   face à la caméra (u = de gauche à droite, v = vers le fond), légèrement courbe. Le côté caméra reste ouvert. */
const BKV = [Math.sin(G + Math.PI), Math.cos(G + Math.PI)], RTV = [Math.cos(G + Math.PI), -Math.sin(G + Math.PI)], KU = RAD, CURV = .006, UMAX = 21;
const S2W = (u, v) => [RTV[0] * u + BKV[0] * v, RTV[1] * u + BKV[1] * v];
const W2S = (x, z) => [x * RTV[0] + z * RTV[1], x * BKV[0] + z * BKV[1]];
function toStreet(x, z) { const r = Math.hypot(x, z), a = Math.atan2(x, z), d = Math.atan2(Math.sin(a - G - Math.PI), Math.cos(a - G - Math.PI)), u = d * KU; const [nx, nz] = S2W(u, r + CURV * u * u); return { x: nx, z: nz, dr: -d }; }
const frontV = u => RAD - 2.2 + CURV * u * u;
const walkable = (x, z) => { if (RONDE) return Math.hypot(x, z) < RAD - 2.5; const [u, v] = W2S(x, z); return Math.abs(u) < UMAX && v > -7 && v < frontV(u); };
const bld = {};
/* comme dans un jeu de village, le côté caméra (vers l'entrée) reste ouvert : pas de maison aux deux bouts, la caméra ne se coince plus contre une façade */
const OPEN = i => !RONDE && (i === 0 || i === B.length - 1), BLDC = [];
B.forEach((sp, i) => { if (OPEN(i)) return; const ang = a0 + span * i / (B.length - 1); const g = building(sp, ang, RAD + (sp.id === 'townhall' ? .3 : 0)); BLDC.push({ x: g.position.x, z: g.position.z, r: sp.w / 2 + 2.4 }); if (sp.id === 'bakeryShop') bld.bakery = { g, ang }; if (sp.id === 'townhall') bld.hall = { g, sp }; });

/* enseignes peintes dans la langue du pays (toutes dans une texture, une seule géométrie) */
let signMat = null;
/* appelée après le déroulage de la rue (plus bas) : la géométrie est posée en coordonnées du monde,
   construite avant elle restait sur l'ancien cercle et flottait au milieu de la place */
function buildSigns(only, local) {
  const list = only || signBoards.filter(b => CITY.signs && CITY.signs[b.id]); if (!list.length) return;
  const RW = 1024, RH = 128, N = list.length, cv = document.createElement('canvas'); cv.width = RW; cv.height = RH * N;
  const g2 = cv.getContext('2d'), S = CITY.sign, P = [], Nn = [], U = [], I = []; let vo = 0;
  list.forEach((b, i) => {
    const y0 = i * RH, txt = CITY.signs[b.id];
    g2.fillStyle = b.bg; g2.beginPath(); g2.roundRect ? g2.roundRect(4, y0 + 4, RW - 8, RH - 8, 18) : g2.rect(4, y0 + 4, RW - 8, RH - 8); g2.fill();
    if (S.border) { g2.strokeStyle = S.border; g2.lineWidth = 5; g2.beginPath(); g2.roundRect ? g2.roundRect(16, y0 + 16, RW - 32, RH - 32, 10) : g2.rect(16, y0 + 16, RW - 32, RH - 32); g2.stroke(); }
    /* panneau moins allongé que la bande de texture (enseigne de porte) : lettres élargies d'autant, pour ne pas les voir écrasées */
    const kx = Math.max(1, (RW / RH) / (b.w / b.h));
    let fs = 78; const F = () => '700 ' + fs + 'px ' + S.font; g2.font = F(); while (g2.measureText(txt).width * kx > RW - 110 && fs > 30) { fs -= 3; g2.font = F(); }
    g2.save(); g2.translate(RW / 2, 0); g2.scale(kx, 1);
    g2.fillStyle = 'rgba(0,0,0,.25)'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(txt, 2 / kx, y0 + RH / 2 + 5);
    g2.fillStyle = S.fg; g2.fillText(txt, 0, y0 + RH / 2 + 3); g2.restore();
    const geo = new THREE.PlaneGeometry(b.w, b.h); b.g.updateMatrixWorld(true);
    /* local : l'enseigne reste dans le repère de sa maison (enseigne seule, qu'on peut déplacer ensuite) */
    geo.applyMatrix4(local ? new THREE.Matrix4().makeTranslation(b.x, b.y, b.z) : new THREE.Matrix4().multiplyMatrices(b.g.matrixWorld, new THREE.Matrix4().makeTranslation(b.x, b.y, b.z)));
    const pa = geo.attributes.position, na = geo.attributes.normal, ua = geo.attributes.uv;
    for (let k = 0; k < pa.count; k++) { P.push(pa.getX(k), pa.getY(k), pa.getZ(k)); Nn.push(na.getX(k), na.getY(k), na.getZ(k)); U.push(ua.getX(k), 1 - (i + 1 - ua.getY(k)) / N); }
    for (let k = 0; k < geo.index.count; k++) I.push(vo + geo.index.getX(k)); vo += pa.count;
  });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); out.setIndex(I);
  const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
  const sm = new THREE.MeshStandardMaterial({ map: tx, roughness: .65, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: .05 }); if (!only) signMat = sm;
  const m = new THREE.Mesh(out, sm); m.userData.keep = true; m.userData.noCast = true; m.receiveShadow = true; (local ? list[0].g : scene).add(m);
  return m;
}

/* beffroi avec horloge qui donne l'heure */
const hall = bld.hall.g, hs = bld.hall.sp, tw = 2.6, th = 4.6, ty = hs.h + .2;
mk(lump(rbox(tw, th, tw, .3, SEG), .02), C(CITY.tower || hs.color, { stone: STONE }), 0, ty + th / 2, -.4, hall);
mk(rbox(tw + .35, .3, tw + .35, .14, 3), C(TRIM), 0, ty + th, -.4, hall);
[[0, tw / 2 + .02], [Math.PI / 2, tw / 2 + .02], [-Math.PI / 2, tw / 2 + .02]].forEach(([ry]) => { const f = new THREE.Group(); f.rotation.y = ry; f.position.set(0, ty + th * .22, -.4); hall.add(f); mk(rbox(.8, 1.1, .16, .3, 3), darkGlass, 0, 0, tw / 2, f); });
const gold = C('#e8c35a', { metalness: .6, roughness: .3 }), corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
if (COUNTRY === 'gb') {
  /* clocher de kirk : flèche octogonale fine en ardoise, quatre pinacles */
  mk(lump(new THREE.ConeGeometry(tw * .42, 5.4, 8, 6), .02), C('#5a5f66', { roughness: .5 }), 0, ty + th + 2.85, -.4, hall);
  corners.forEach(([cx, cz]) => mk(G_('gpin', () => new THREE.ConeGeometry(.16, 1.1, 6)), C(CITY.tower), cx * (tw / 2 - .1), ty + th + .7, -.4 + cz * (tw / 2 - .1), hall));
  mk(sph(.16, 12), gold, 0, ty + th + 5.65, -.4, hall);
} else if (COUNTRY === 'pl') {
  /* tour de ratusz : tambour, bulbe et lanterne en cuivre vert, pinacles d'angle */
  const cu = C('#6a9a86', { roughness: .45 });
  mk(cyl(tw * .38, tw * .45, 1.0, 8), C(TRIM), 0, ty + th + .65, -.4, hall);
  mk(lump(sph(tw * .42, 16), .01), cu, 0, ty + th + 1.4, -.4, hall).scale.set(1, .75, 1);
  mk(cyl(.32, .36, .7, 8), C(TRIM), 0, ty + th + 2.2, -.4, hall);
  mk(new THREE.ConeGeometry(.42, 2.2, 8), cu, 0, ty + th + 3.6, -.4, hall);
  corners.forEach(([cx, cz]) => mk(G_('ppin', () => new THREE.ConeGeometry(.18, 1.2, 6)), cu, cx * (tw / 2 - .1), ty + th + .75, -.4 + cz * (tw / 2 - .1), hall));
  mk(sph(.18, 12), gold, 0, ty + th + 4.8, -.4, hall);
} else {
  mk(lump(new THREE.ConeGeometry(tw * .8, 3.8, 24, 6), .05), C('#5f9483', { roughness: .45 }), 0, ty + th + 1.9, -.4, hall);
  mk(sph(.24, 14), gold, 0, ty + th + 3.9, -.4, hall);
}
const hands = [];
const clock = item('clock', hall);
[0, Math.PI / 2, -Math.PI / 2].forEach(ry => {
  const f = new THREE.Group(); f.rotation.y = ry; f.position.set(0, ty + th * .62, -.4); clock.add(f);
  const face = C('#fffaf0', { unique: true, emissive: '#fff4d6', emissiveIntensity: 0 }); clockMats.push(face);
  const fc = mk(cyl(.86, .86, .12, 32), face, 0, 0, tw / 2 + .04, f); fc.rotation.x = Math.PI / 2;
  mk(new THREE.TorusGeometry(.88, .09, 10, 32), C(PAL.accent), 0, 0, tw / 2 + .1, f);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mk(G_('tick', () => sph(.05, 6)), C('#2a2233'), Math.sin(a) * .66, Math.cos(a) * .66, tw / 2 + .12, f); }
  const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = mh.position.z = tw / 2 + .14; f.add(hh, mh);
  mk(rbox(.1, .46, .05, .04, 2), C('#2a2233'), 0, .2, 0, hh); mk(rbox(.07, .66, .05, .03, 2), C('#2a2233'), 0, .3, .03, mh);
  mk(sph(.07, 8), C('#e8c35a'), 0, 0, tw / 2 + .2, f);
  hands.push([hh, mh]);
});

tmark('maisons');
/* ---------- fontaine, bancs, réverbères ---------- */
const stone = C(shade(PAL.ground, -.05));
const fountain = item('fountain');
/* (30/11) une fontaine qu'on ne voit nulle part ailleurs : une théière géante qui verse de l'eau dans une tasse (le thé, très
   britannique), posée sur une soucoupe et des morceaux de sucre. Les gouttes éclaboussent là où le filet tombe. */
const china = C('#f7f1e6', { roughness: .45 }), blueP = C('#5b86c4', { roughness: .5 }), goldR = C('#e2b64a', { roughness: .3, metalness: .35 });
if (!RYNEK) { const sc = mk(cyl(2.4, 2.25, .16, 48), china, 0, .08, 0, fountain); sc.receiveShadow = true;
  mk(new THREE.TorusGeometry(2.33, .05, 6, 64), blueP, 0, .16, 0, fountain).rotation.x = Math.PI / 2;
  /* la tasse : paroi évasée (profil tourné), bandeau bleu, liseré doré, anse */
  const prof = [[1.45, 0], [1.6, .05], [1.78, .3], [1.92, .62], [1.98, .74], [1.86, .74], [1.75, .5], [1.6, .2]].map(([x, y]) => new THREE.Vector2(x, y));
  mk(new THREE.LatheGeometry(prof, 56), china, 0, .16, 0, fountain);
  mk(cyl(1.62, 1.5, .2, 48), china, 0, .26, 0, fountain);
  mk(new THREE.TorusGeometry(1.86, .045, 6, 64), blueP, 0, .62, 0, fountain).rotation.x = Math.PI / 2;
  mk(new THREE.TorusGeometry(1.92, .035, 6, 64), goldR, 0, .9, 0, fountain).rotation.x = Math.PI / 2;
  /* pois bleus : fusionnés en un seul objet (un seul appel de dessin au lieu de 14) */
  { const L = []; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; L.push(sph(.07, 8).scale(1, 1, .4).rotateY(a).translate(Math.sin(a) * 1.83, .5, Math.cos(a) * 1.83)); } const dm = mk(mergeGeos(L), blueP, 0, 0, 0, fountain); dm.userData.noCast = true; dm.castShadow = false; }
  const hd = mk(new THREE.TorusGeometry(.42, .12, 10, 24, Math.PI * 1.25), china, 0, .52, 0, fountain); hd.position.set(Math.sin(G + 2.2) * 2.15, .5, Math.cos(G + 2.2) * 2.15); hd.rotation.set(0, G + 2.2 + Math.PI / 2, -.6);
}
const water = mk(cyl(1.74, 1.74, .06, 48), C('#5fb0cf', { unique: true, roughness: .12, emissive: '#1f5f7a', emissiveIntensity: .25, bumpScale: .04 }), 0, .8, 0, fountain);
/* (30/11) la théière, version soignée : posée sur une colonne de porcelaine cannelée et sa petite soucoupe (les morceaux de sucre
   empilés de travers faisaient bancal), corps en poire tourné, ceinture dorée, couvercle bombé et bouton doré, bec qui s'affine,
   anse bien ronde, pois blancs et petites fleurs roses */
if (!RYNEK) { const pil = [[.46, 0], [.4, .07], [.33, .25], [.3, .62], [.31, .9], [.37, 1.0], [.52, 1.08], [.52, 1.13], [0, 1.13]].map(([x, y]) => new THREE.Vector2(x, y));
  mk(new THREE.LatheGeometry(pil, 32), china, 0, .83, 0, fountain);
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; mk(G_('flute', () => rbox(.05, .62, .05, .02, 1)), blueP, Math.sin(a) * .3, 1.46, Math.cos(a) * .3, fountain); }
  mk(cyl(.66, .52, .08, 32), china, 0, 2.0, 0, fountain); mk(new THREE.TorusGeometry(.64, .025, 6, 40), blueP, 0, 2.04, 0, fountain).rotation.x = Math.PI / 2; }
const pot = new THREE.Group(); fountain.add(pot); pot.position.set(0, RYNEK ? 2.1 : 2.52, 0); pot.rotation.set(0, G + Math.PI, 0); /* le bec de profil vu de la caméra */
const potT = new THREE.Group(); pot.add(potT); potT.rotation.z = RYNEK ? 0 : -.36; /* penchée vers le bec */
let spoutRef = [potT, [1.17, .46, 0]];
if (!RYNEK) { const potM = C('#a6d8c6', { roughness: .38 }), dotM = C('#fffaf1', { roughness: .45 }), pinkM = C('#f2a7b8', { roughness: .45 });
  const PR = [[0, -.5], [.3, -.5], [.37, -.46], [.53, -.3], [.65, -.06], [.63, .14], [.53, .31], [.39, .42], [.35, .46], [0, .46]];
  mk(new THREE.LatheGeometry(PR.map(([x, y]) => new THREE.Vector2(x, y)), 36), potM, 0, 0, 0, potT);
  const rAt = y => { for (let k = 1; k < PR.length; k++) if (y <= PR[k][1]) { const [x0, y0] = PR[k - 1], [x1, y1] = PR[k]; return x0 + (x1 - x0) * (y - y0) / ((y1 - y0) || 1); } return .3; };
  mk(new THREE.TorusGeometry(.33, .035, 6, 32), goldR, 0, -.48, 0, potT).rotation.x = Math.PI / 2;
  mk(new THREE.TorusGeometry(rAt(-.06) + .005, .028, 6, 48), goldR, 0, -.06, 0, potT).rotation.x = Math.PI / 2;
  { const D = [], F = []; for (let k = 0; k < 22; k++) { const a = k / 22 * TAU + (k % 2) * .12, y = k % 2 ? .18 : -.26, c = Math.cos(a), sn = Math.sin(a); if (Math.abs(sn) < .35) continue; const r = rAt(y) + .01;
      (k % 3 ? D : F).push(sph(k % 3 ? .055 : .045, 8).scale(.45, 1, 1).rotateY(-a).translate(c * r, y, sn * r)); }
    const dm = mk(mergeGeos(D), dotM, 0, 0, 0, potT), fm = mk(mergeGeos(F), pinkM, 0, 0, 0, potT); dm.castShadow = fm.castShadow = false; dm.userData.noCast = fm.userData.noCast = true; }
  mk(cyl(.37, .4, .07, 28), potM, 0, .49, 0, potT); mk(sph(.33, 20), potM, 0, .5, 0, potT).scale.set(1, .42, 1); mk(new THREE.TorusGeometry(.38, .02, 6, 32), goldR, 0, .53, 0, potT).rotation.x = Math.PI / 2;
  mk(sph(.08, 12), goldR, 0, .67, 0, potT); mk(cyl(.035, .05, .06, 10), goldR, 0, .6, 0, potT);
  [[[.5, -.16], [.66, -.08], [.78, .01], .13], [[.76, 0], [.88, .1], [.97, .22], .1], [[.95, .2], [1.04, .31], [1.13, .43], .078]].forEach(([a, b, c, r]) => {
    const cv = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a[0], a[1], 0), new THREE.Vector3(b[0], b[1], 0), new THREE.Vector3(c[0], c[1], 0)); mk(new THREE.TubeGeometry(cv, 8, r, 12, false), potM, 0, 0, 0, potT); mk(sph(r, 12), potM, c[0], c[1], 0, potT); });
  mk(new THREE.TorusGeometry(.08, .022, 6, 14), goldR, 1.14, .44, 0, potT).rotation.y = Math.PI / 2;
  const hdl = mk(new THREE.TorusGeometry(.3, .065, 10, 24, Math.PI * 1.25), potM, -.66, .04, 0, potT); hdl.rotation.z = Math.PI * .6;
}
/* (04/12) Wrocław : bassin octogonal de grès (comme les puits gothiques du Rynek), colonne, et un grand krasnal de bronze
   assis en haut, qui verse l'eau de sa cruche dans le bassin. Même eau, même filet et mêmes éclaboussures que la théière. */
if (RYNEK) {
  const sand = C('#d2c3a2', { roughness: .7 }), sandD = C('#b9a982', { roughness: .7 }), br = C('#8a6a3a', { metalness: .55, roughness: .38 }), brD = C('#6e5230', { metalness: .55, roughness: .38 }) /* même finition que br : fusionnés en un seul objet */;
  const prof = [[2.4, 0], [2.4, .78], [2.5, .84], [2.5, .96], [2.3, 1.0], [1.86, 1.0], [1.8, .94], [1.8, .6]].map(([x, y]) => new THREE.Vector2(x, y));
  const bs = mk(new THREE.LatheGeometry(prof, 8), sand, 0, 0, 0, fountain); bs.receiveShadow = true;
  mk(cyl(1.9, 1.9, .1, 8), sandD, 0, .55, 0, fountain);
  /* panneaux gothiques sur chaque face (arc brisé en relief), fusionnés en un seul objet */
  { const L = []; for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * TAU, ap = 2.4 * Math.cos(Math.PI / 8) + .015;
      L.push(rbox(1.1, .5, .06, .03, 1).rotateY(a).translate(Math.sin(a) * ap, .4, Math.cos(a) * ap));
      L.push(new THREE.ConeGeometry(.55, .22, 4, 1).scale(1, 1, .12).rotateY(Math.PI / 4).rotateY(a).translate(Math.sin(a) * ap, .76, Math.cos(a) * ap)); }
    const pm = mk(mergeGeos(L), sandD, 0, 0, 0, fountain); pm.castShadow = false; pm.userData.noCast = true; }
  /* colonne octogonale, chapiteau, et quatre petits mascarons qui crachent aussi */
  mk(cyl(.36, .42, 1.25, 8), sand, 0, 1.18, 0, fountain); mk(cyl(.6, .4, .22, 8), sandD, 0, 1.9, 0, fountain); mk(cyl(.62, .62, .1, 8), sand, 0, 2.05, 0, fountain);
  for (let k = 0; k < 4; k++) { const a = G + k * Math.PI / 2 + Math.PI / 4; mk(G_('lionH', () => sph(.12, 10)), brD, Math.sin(a) * .42, 1.4, Math.cos(a) * .42, fountain).scale.set(1, 1, .7); }
  /* le krasnal (de face vers la caméra : -z du repère de la théière) */
  const k0 = new THREE.Group(); potT.add(k0); k0.position.y = .02;
  [-1, 1].forEach(sg => mk(G_('kbBoot', () => sph(.14, 12)), br, sg * .15, .1, -.26, k0).scale.set(1, .7, 1.4));
  [-1, 1].forEach(sg => { const lg = mk(G_('kbLeg', () => cyl(.1, .11, .34, 10)), br, sg * .15, .22, -.1, k0); lg.rotation.x = Math.PI / 2; });
  mk(lump(cyl(.26, .33, .6, 14), .01), br, 0, .48, .06, k0); mk(G_('kbBelly', () => sph(.3, 14)), br, 0, .52, -.02, k0).scale.set(1, .95, .95);
  mk(G_('kbHead', () => sph(.25, 16)), br, 0, 1.0, 0, k0); mk(G_('kbNose', () => sph(.075, 10)), brD, 0, .98, -.25, k0);
  mk(G_('kbBeard', () => sph(.21, 14)), brD, 0, .84, -.14, k0).scale.set(1.05, 1.25, .7);
  [-1, 1].forEach(sg => mk(G_('kbEye', () => sph(.03, 6)), C('#2a2233'), sg * .09, 1.06, -.225, k0));
  const hat = mk(new THREE.ConeGeometry(.26, .62, 14), br, 0, 1.38, .05, k0); hat.rotation.x = .32;
  mk(G_('kbPom', () => sph(.06, 8)), brD, 0, 1.66, .17, k0);
  /* bras gauche sur le genou, bras droit qui tient la cruche penchée */
  mk(G_('kbArmL', () => cyl(.07, .065, .38, 8)), br, -.3, .62, -.1, k0).rotation.set(.9, 0, .25);
  const arm = mk(G_('kbArmR', () => cyl(.07, .065, .4, 8)), br, .36, .7, -.05, k0); arm.rotation.z = -.95;
  const J = new THREE.Group(); J.position.set(.56, .82, -.05); J.rotation.z = -1.05; k0.add(J);
  mk(new THREE.LatheGeometry([[0, -.16], [.13, -.15], [.16, -.02], [.12, .12], [.08, .16], [0, .16]].map(([x, y]) => new THREE.Vector2(x, y)), 14), brD, 0, 0, 0, J);
  mk(new THREE.ConeGeometry(.05, .14, 8), brD, 0, .2, 0, J).rotation.x = Math.PI;
  mk(new THREE.TorusGeometry(.07, .02, 6, 12, Math.PI), brD, -.15, .02, 0, J).rotation.z = Math.PI / 2;
  spoutRef = [J, [0, .26, 0]];
}
const streams = [];
/* le filet d'eau, du bec à la tasse (parabole calculée depuis le bout du bec, dans le repère de la place) */
const spoutTip = new THREE.Vector3(), splashAt = new THREE.Vector3();
{ fountain.updateMatrixWorld(true); spoutRef[0].localToWorld(spoutTip.set(...spoutRef[1])); fountain.worldToLocal(spoutTip);
  const dir = new THREE.Vector3(spoutTip.x, 0, spoutTip.z).normalize(), y0 = spoutTip.y, yEnd = .82, T = 1;
  const cv = new THREE.Curve(); cv.getPoint = (t, o) => { const hx = .35 * t; return (o || new THREE.Vector3()).set(spoutTip.x + dir.x * hx, y0 + .12 * t - (y0 - yEnd + .12) * t * t, spoutTip.z + dir.z * hx); };
  splashAt.copy(cv.getPoint(1));
  const st = mk(new THREE.TubeGeometry(cv, 16, .06, 8, false), C('#bfe8f7', { transparent: true, opacity: .6, roughness: .08, emissive: '#bfe8f7', emissiveIntensity: .18, bumpScale: .01 }), 0, 0, 0, fountain); st.userData.keep = true; st.userData.noCast = true; streams.push(st); }
if (COUNTRY === 'mx') { /* (07/12) Coyoacán : la fontaine aux coyotes (comme au Jardín Centenario) remplace la théière ; plus de filet d'eau */
  fountain.remove(pot); fountain.children.forEach(c => { if (c.geometry && c.geometry.type === 'TubeGeometry') c.visible = false; });
  const bz = C('#7a5a34', { metalness: .55, roughness: .38 });
  [[-.62, .5], [.62, -2.3]].forEach(([dx, ry], k) => { const cg = new THREE.Group(); fountain.add(cg); cg.position.set(dx, 1.78, k ? .12 : -.12); cg.rotation.y = G + ry; cg.scale.setScalar(1.25);
    mk(sph(.3, 12).scale(1.5, .8, .75), bz, 0, .42, 0, cg); /* corps */
    [[-.3, .12], [-.3, -.12], [.3, .12], [.3, -.12]].forEach(([lx, lz]) => mk(cyl(.055, .05, .42, 8), bz, lx, .2, lz, cg));
    const nk = mk(cyl(.13, .16, .36, 8), bz, .42, .66, 0, cg); nk.rotation.z = -.5;
    const hd = new THREE.Group(); cg.add(hd); hd.position.set(.55, .9, 0); hd.rotation.z = k ? .25 : .95; /* l'un regarde, l'autre hurle */
    mk(sph(.17, 10), bz, 0, 0, 0, hd); const sn = mk(new THREE.ConeGeometry(.09, .3, 8), bz, .2, -.02, 0, hd); sn.rotation.z = -Math.PI / 2;
    [-.09, .09].forEach(ez => mk(new THREE.ConeGeometry(.06, .17, 6), bz, -.04, .19, ez, hd));
    const tl = mk(new THREE.ConeGeometry(.08, .5, 8), bz, -.58, .34, 0, cg); tl.rotation.z = 2.2; });
}
const colliders = [{ x: 0, z: 0, r: 2.4 }]; sblob(0, 0, 2.75);
const woodM = C('#b5794a'), iron = C('#3a3a48', { metalness: .25 });
[0, 1, 2, 3].forEach(i => {
  const a = G + [1.2, -1.2, 2.4, -2.4][i], b = item('bench'); b.position.set(Math.sin(a) * 4.8, 0, Math.cos(a) * 4.8); /* (30/11) 4,1 → 4,8 : on passe enfin entre la fontaine et les bancs */ b.rotation.y = a + Math.PI; blob(0, 0, 1.1, b, .068);
  mk(rbox(1.8, .16, .62, .07, 2), woodM, 0, .5, 0, b);
  const bk = mk(rbox(1.8, .5, .14, .07, 2), woodM, 0, .9, .3, b); bk.rotation.x = -.18;
  [-.75, .75].forEach(x => { mk(rbox(.12, .5, .55, .05, 2), iron, x, .25, 0, b); const p = mk(rbox(.1, .62, .1, .04, 2), iron, x, .78, .25, b); p.rotation.x = -.18; }); /* (30/11) montants : le dossier flottait */
  colliders.push({ x: b.position.x, z: b.position.z, r: .95 });
});
function lamp(x, z, light) {
  const l = item('streetlamp'); l.position.set(x, 0, z);
  mk(cyl(.08, .11, 3.1, 10), iron, 0, 1.55, 0, l);
  mk(sph(.22, 12), iron, 0, .12, 0, l).scale.y = .6;
  const gm = C('#fff3d0', { unique: true, emissive: '#ffcf7a', emissiveIntensity: 0 }); lampMats.push(gm);
  if (RYNEK) { /* (04/12) lanterne à gaz de Wrocław : cage vert sombre évasée, toit à six pans, petite couronne */
    const vg = C('#2f4a3e', { metalness: .3, roughness: .45 });
    mk(cyl(.26, .17, .55, 6), gm, 0, 3.3, 0, l); mk(cyl(.3, .3, .05, 6), vg, 0, 3.6, 0, l); mk(cyl(.19, .19, .05, 6), vg, 0, 3.02, 0, l);
    mk(new THREE.ConeGeometry(.33, .3, 6), vg, 0, 3.77, 0, l); mk(sph(.06, 8), vg, 0, 3.95, 0, l);
    for (let k = 0; k < 6; k++) { const a2 = k / 6 * TAU + Math.PI / 6; const r2 = mk(G_('lampRib', () => cyl(.012, .012, .58, 4)), vg, Math.sin(a2) * .22, 3.3, Math.cos(a2) * .22, l); r2.rotation.set(Math.cos(a2) * -.16, 0, Math.sin(a2) * .16); }
    [-1, 1].forEach(sg => { const ar = mk(G_('lampArm', () => cyl(.02, .02, .4, 5)), vg, sg * .16, 2.95, 0, l); ar.rotation.z = sg * .9; });
  } else {
  mk(rbox(.38, .48, .38, .12, 3), gm, 0, 3.32, 0, l);
  mk(sph(.28, 12), iron, 0, 3.62, 0, l).scale.y = .5; }
  const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); h.scale.set(1.9, 1.9, 1); h.position.set(0, 3.3, 0); l.add(h); halos.push(h);
  if (light && !mobile) { const p = new THREE.PointLight('#ffc77a', 0, 9, 2); p.position.set(x, 3.2, z); scene.add(p); lampLights.push(p); }
  if (mobile) { poolM.map = glowT; const pool = mk(G_('pool', () => new THREE.CircleGeometry(2.6, 24)), poolM, x, .06, z); pool.rotation.x = -Math.PI / 2; pool.renderOrder = 2; }
  colliders.push({ x, z, r: .38 }); sblob(x, z, .55);
}
const KEEP0 = { ch: scene.children.length, bl: sblobs.length, co: colliders.length };
for (let i = 0; i < 6; i++) { const a = G + .5 + i * (TAU - 1) / 5; lamp(Math.sin(a) * 8.7, Math.cos(a) * 8.7, i % 2 === 0); }

/* ---------- guirlandes : fanions le jour, ampoules la nuit ---------- */
const bulbM = C('#fff3d0', { unique: true, emissive: '#ffcf7a', emissiveIntensity: 0, bumpScale: 0 }); lampMats.push(bulbM);
const lampTops = hits.filter(h => h.userData.id === 'streetlamp').map(l => new THREE.Vector3(l.position.x, 3.55, l.position.z));
const strands = [];
/* version village : plus de guirlande côté caméra ni sur les côtés (elles barraient l'écran en diagonale, juste devant l'objectif) */
const camSide = p => (p.x * Math.sin(G) + p.z * Math.cos(G)) > -1.5; /* seule reste celle qui longe les boutiques */
lampTops.forEach((p, i) => { const q = lampTops[(i + 1) % lampTops.length]; if (p.distanceTo(q) < 14 && !(DA_AC && (camSide(p) || camSide(q)))) strands.push([p, q]); });
const bulbPts = [], flagPts = [];
const wireM = C('#3a3a48', { bumpScale: 0 });
strands.forEach(([a, b]) => {
  const mid = a.clone().lerp(b, .5); mid.y -= a.distanceTo(b) * .07;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  mk(new THREE.TubeGeometry(curve, 24, .012, 4, false), wireM, 0, 0, 0);
  const n = Math.max(6, Math.round(a.distanceTo(b) / .55));
  for (let k = 1; k < n; k++) { const t = k / n, pt = curve.getPoint(t), tg = curve.getTangent(t); (k % 2 ? bulbPts : flagPts).push([pt, tg]); }
});
const bulbIM = new THREE.InstancedMesh(G_('bulb', () => sph(.06, 8)), bulbM, bulbPts.length), bo = new THREE.Object3D();
bulbPts.forEach(([p], i) => { bo.position.copy(p); bo.position.y -= .07; bo.updateMatrix(); bulbIM.setMatrixAt(i, bo.matrix); }); scene.add(bulbIM);
/* fanions en feutre épais, pointe arrondie (et non plus en papier) */
const flagS = new THREE.Shape(); if (COUNTRY === 'mx') { /* (07/12) papel picado : rectangles de papier au bord dentelé */ [[-.15, 0], [.15, 0], [.15, -.24], [.1, -.19], [.05, -.24], [0, -.19], [-.05, -.24], [-.1, -.19], [-.15, -.24]].forEach(([x, y], i) => i ? flagS.lineTo(x, y) : flagS.moveTo(x, y)); flagS.lineTo(-.15, 0); } else { flagS.moveTo(-.115, 0); flagS.lineTo(.115, 0); flagS.lineTo(.018, -.215); flagS.quadraticCurveTo(0, -.245, -.018, -.215); flagS.lineTo(-.115, 0); }
const flagIM = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(flagS, { depth: .02, bevelEnabled: true, bevelSize: .014, bevelThickness: .012, bevelSegments: 2, curveSegments: 3 }).translate(0, 0, -.01), C('#ffffff', { roughness: .8 }), flagPts.length), fc2 = new THREE.Color();
flagPts.forEach(([p, tg], i) => { bo.position.copy(p); bo.rotation.set(0, Math.atan2(tg.x, tg.z) + Math.PI / 2, 0); bo.updateMatrix(); flagIM.setMatrixAt(i, bo.matrix); const BU = CITY.bunting || [PAL.accent, PAL.walls[0], PAL.walls[1], TRIM, PAL.roofs[0]]; fc2.set(BU[i % BU.length]); flagIM.setColorAt(i, fc2); });
if (flagIM.instanceColor) flagIM.instanceColor.needsUpdate = true; flagIM.castShadow = true; scene.add(flagIM);
const KEEP1 = { ch: scene.children.length, bl: sblobs.length, co: colliders.length };

/* vélo près de la boulangerie */
{
  const ba = bld.bakery.ang + .06, bike = item('bicycle'); /* (30/11) déplacé : il était dans le pot de fleurs */ bike.position.set(Math.sin(ba) * 9.45, 0, Math.cos(ba) * 9.45); /* contre le mur : on ne se coince plus entre le vélo et le réverbère */ bike.rotation.y = ba; /* (30/11) de profil, le long du mur : on le voit en entier */
  const red = C(PAL.accent), tyre = C('#2a2a30');
  [-.55, .55].forEach(x => { mk(new THREE.TorusGeometry(.33, .05, 8, 24), tyre, x, .38, 0, bike); mk(sph(.06, 8), red, x, .38, 0, bike); });
  const bar = (x1, y1, x2, y2) => { const m = mk(cyl(.035, .035, Math.hypot(x2 - x1, y2 - y1), 8), red, (x1 + x2) / 2, (y1 + y2) / 2, 0, bike); m.rotation.z = Math.atan2(x1 - x2, y2 - y1); };
  bar(-.55, .38, -.05, .38); bar(-.05, .38, .35, .84); bar(-.55, .38, -.15, .82); bar(-.15, .82, .38, .84); bar(.55, .38, .38, .84); bar(-.05, .38, -.15, .82);
  mk(rbox(.26, .08, .14, .04, 2), C('#3a2a22'), -.17, .88, 0, bike); mk(rbox(.08, .08, .5, .04, 2), C('#3a2a22'), .38, .92, 0, bike);
  mk(rbox(.34, .2, .26, .06, 2), C('#a8763e'), .62, .8, 0, bike);
  [-.45, .45].forEach(d => colliders.push({ x: bike.position.x + Math.cos(ba) * d, z: bike.position.z - Math.sin(ba) * d, r: .4 })); sblob(bike.position.x, bike.position.z, .95, .35, bike.rotation.y);
  glbProp(bike, 'assets/bicycle.glb?v=1'); /* (30/11) modèle Meshy : appelé APRÈS le vélo en code (glbProp mesure et cache tout de suite ce qui existe ; avant, le vrai vélo restait en code) */
}
/* parasol de café : toile à côtes alternées, festons, mât */
function parasol(t, col) {
  mk(G_('pole', () => cyl(.03, .03, 2.05, 8)), C('#e8dcc8'), 0, 1.8, 0, t);
  const top = 2.62, n = 8;
  for (let k = 0; k < n; k++) {
    mk(new THREE.ConeGeometry(1.15, .42, 3, 1, true, k * TAU / n, TAU / n), C(k % 2 ? TRIM : col, { side: THREE.DoubleSide }), 0, top, 0, t);
    const a = (k + .5) * TAU / n; mk(G_('scal2', () => sph(.11, 8)), C(k % 2 ? TRIM : col), Math.sin(a) * 1.1, top - .25, Math.cos(a) * 1.1, t).scale.set(1.2, .6, 1.2);
  }
  mk(G_('fin', () => sph(.07, 8)), C('#e8c35a', { metalness: .5, roughness: .35 }), 0, top + .24, 0, t);
}
/* boîte aux lettres, tables du café, seaux du fleuriste */
let milkTbl = null;
B.forEach((sp, i) => {
  const ang = a0 + span * i / (B.length - 1);
  if (sp.id === 'post' || sp.id === 'milkbar') { /* (04/12) Wrocław : la boîte aux lettres reste devant l'ancienne poste */
    const a = ang - .2, pb = item('postbox'), pc = C(CITY.postbox); pb.position.set(Math.sin(a) * 9.3, 0, Math.cos(a) * 9.3); pb.rotation.y = a + Math.PI;
    if (COUNTRY === 'gb') { mk(cyl(.27, .29, 1.15, 18), pc, 0, .62, 0, pb); mk(cyl(.31, .31, .08, 18), pc, 0, 1.22, 0, pb); mk(sph(.29, 16), pc, 0, 1.26, 0, pb).scale.set(1, .45, 1); mk(cyl(.31, .33, .1, 18), C('#1a1a22'), 0, .05, 0, pb); mk(rbox(.26, .05, .06, .02, 1), C('#1a1a22'), 0, .98, .27, pb); mk(rbox(.18, .14, .03, .02, 1), C('#fff4e2'), 0, .72, .28, pb); }
    else { mk(rbox(.55, 1.1, .45, .2, 4), pc, 0, .55, 0, pb); mk(sph(.29, 14), pc, 0, 1.1, 0, pb).scale.set(1, .5, .8); mk(rbox(.32, .06, .06, .02, 1), C('#2a2233'), 0, .85, .24, pb); }
    colliders.push({ x: pb.position.x, z: pb.position.z, r: .5 }); sblob(pb.position.x, pb.position.z, .5);
  }
  if (sp.id === 'cafe') [-.18, .18].forEach(o => { const a = ang + o, x = Math.sin(a) * 8.7, z = Math.cos(a) * 8.7, t = new THREE.Group(); t.position.set(x, 0, z); scene.add(t); mk(cyl(.42, .42, .08, 22), C(TRIM), 0, .76, 0, t); mk(cyl(.05, .05, .75, 8), iron, 0, .37, 0, t); mk(cyl(.07, .05, .1, 10), C('#fffaf0'), .1, .85, .05, t); [-.62, .62].forEach(cx => { mk(cyl(.22, .22, .08, 14), C(PAL.accent), cx, .46, 0, t); mk(cyl(.04, .04, .45, 6), iron, cx, .22, 0, t); }); parasol(t, o < 0 ? PAL.accent : PAL.walls[1]); colliders.push({ x, z, r: 1.05 }); sblob(x, z, 1.1); });
  if (sp.id === 'milkbar') { /* (07/12) Wrocław : une table ronde avec trois tabourets devant le bar mleczny, pour manger les pierogi assis */
    const a = ang + .05, tg = new THREE.Group(); tg.position.set(Math.sin(a) * 8.3, 0, Math.cos(a) * 8.3); tg.rotation.y = a + Math.PI; scene.add(tg); milkTbl = tg; tg.userData.seats = [];
    mk(cyl(.62, .62, .07, 26), C('#f4e6c8'), 0, .76, 0, tg); mk(cyl(.07, .1, .74, 10), iron, 0, .37, 0, tg); mk(cyl(.3, .3, .04, 16), iron, 0, .02, 0, tg);
    [[.28, .1], [-.28, -.12], [.05, -.32]].forEach(([px, pz]) => { mk(cyl(.13, .12, .02, 16), C('#fffaf0'), px, .81, pz, tg); for (let k = 0; k < 3; k++) mk(G_('pgi', () => sph(.04, 8)), C('#f0d9a8'), px - .05 + k * .05, .85, pz, tg).scale.set(1.2, .8, 1); });
    for (let k = 0; k < 3; k++) { const q = k * 2.094 + .6, sx = Math.sin(q) * 1.0, sz = Math.cos(q) * 1.0; mk(cyl(.24, .22, .07, 16), C('#a8323c'), sx, .47, sz, tg); mk(cyl(.04, .05, .44, 8), iron, sx, .22, sz, tg); const m = new THREE.Object3D(); m.position.set(sx, 0, sz); tg.add(m); tg.userData.seats.push(m); }
  }
  if (sp.id === 'florist') for (let j = 0; j < 4; j++) { const a = ang - .12 + j * .08, x = Math.sin(a) * 9.4, z = Math.cos(a) * 9.4; sblob(x, z, .32); mk(cyl(.22, .17, .38, 14), C('#7a8fa8', { metalness: .3 }), x, .19, z); for (let f = 0; f < 6; f++) mk(G_('fl', () => sph(.07, 8)), C(['#ff6f91', '#ffd35a', PAL.walls[4], '#fff4e2'][j]), x + rnd(-.13, .13), .45 + rnd(0, .15), z + rnd(-.13, .13)); }
});

/* ---------- étals du marché ---------- */
/* ---------- étals du marché : fruits (Sam derrière) et légumes ----------
   comptoir en planches, cagettes inclinées vers le client, une étiquette en anglais par cagette (c'est le mot à apprendre),
   enseigne en anglais sur l'auvent ; chaque cagette se touche pour son propre mot */
const labelT = {};
function labelTex(txt, W, Hh, big) {
  const k = txt + W; if (labelT[k]) return labelT[k];
  return (labelT[k] = tex(W, Hh, g => {
    const r = Hh * .32, x = 5, y = 5, w = W - 10, h = Hh - 10;
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    g.fillStyle = big ? '#fff8e6' : '#fffaf0'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#4a3a2a'; g.stroke();
    g.fillStyle = '#4a3a2a'; g.font = '800 ' + Math.round(Hh * .5) + 'px "Baloo 2",Nunito,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, Hh * .55);
  }));
}
function heap(crate, n, place) { for (let k = 0; k < n; k++) place(k, crate); }
const GOODS = {
  apple: c => heap(c, 14, k => { const m = mk(G_('fruit', () => sph(.085, 12)), C(['#d82e2e', '#c8242a', '#e04a30'][k % 3], { roughness: .38 }), (k % 5 - 2) * .11, k < 10 ? .24 : .32, (Math.floor(k / 5) % 2 - .5) * .17 + (k >= 10 ? .04 : 0), c); m.scale.setScalar(.92); }),
  orange: c => heap(c, 14, k => mk(G_('fruit', () => sph(.085, 12)), C(['#ff9a2e', '#f58a1e'][k % 2], { roughness: .55 }), (k % 5 - 2) * .11, k < 10 ? .24 : .32, (Math.floor(k / 5) % 2 - .5) * .17 + (k >= 10 ? .04 : 0), c)),
  pear: c => heap(c, 10, k => { const p = mk(G_('fruit', () => sph(.085, 12)), C(['#b8d04a', '#a8c43e'][k % 2], { roughness: .45 }), (k % 5 - 2) * .11, .25, (Math.floor(k / 5) - .5) * .17, c); p.scale.set(.85, 1.25, .85); mk(G_('stem', () => cyl(.008, .01, .06, 5)), C('#6a4a2a'), p.position.x, .37, p.position.z, c); }),
  tomato: c => heap(c, 14, k => { const m = mk(G_('fruit', () => sph(.085, 12)), C(['#e8402e', '#d8302a'][k % 2], { roughness: .3 }), (k % 5 - 2) * .11, k < 10 ? .23 : .3, (Math.floor(k / 5) % 2 - .5) * .17 + (k >= 10 ? .04 : 0), c); m.scale.set(1, .8, 1); }),
  carrot: c => heap(c, 9, k => { const z = (k % 3 - 1) * .13, y = .22 + Math.floor(k / 3) * .05; const cr = mk(G_('carrot', () => new THREE.ConeGeometry(.04, .3, 8)), C('#f07a1e', { roughness: .6 }), (Math.floor(k / 3) % 2) * .03, y, z, c); cr.rotation.z = Math.PI / 2; mk(G_('carrotTop', () => sph(.045, 8)), C(PAL.leaf), -.19 + (Math.floor(k / 3) % 2) * .03, y, z, c).scale.set(1.4, .8, .8); }),
  lettuce: c => heap(c, 3, k => { const l = mk(G_('lettuce', () => lump(sph(.14, 12), .03, 2)), C(['#7cc44a', '#8fd05a', '#6cb63e'][k], { roughness: .7 }), (k - 1) * .19, .27, 0, c); l.scale.set(1, .85, 1); })
};
function stall(a, r, cA, goods, sign) {
  const s = item('stall'); s.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); s.rotation.y = a;
  const plankM = C('#a06e40');
  mk(rbox(2.3, .09, 1.0, .03, 2), woodM, 0, .9, 0, s);
  for (let k = 0; k < 3; k++) mk(rbox(2.24, .24, .05, .02, 1), k % 2 ? plankM : woodM, 0, .17 + k * .26, .46, s);
  [-1.08, 1.08].forEach(x => mk(rbox(.08, .86, .9, .02, 1), plankM, x, .43, 0, s));
  [[-1.08, -.42], [1.08, -.42], [-1.08, .42], [1.08, .42]].forEach(([x, z]) => mk(cyl(.05, .05, 2.3, 8), woodM, x, 1.15, z, s));
  [-1, 1].forEach(sg => { for (let k = 0; k < 5; k++) { const c = mk(rbox(.5, .1, .82, .05, 2), C(k % 2 ? TRIM : cA), -1.0 + k * .5, 2.4, sg * .32, s); c.rotation.x = sg * .35; } });
  const board = mk(new THREE.PlaneGeometry(1.25, .34), new THREE.MeshBasicMaterial({ map: labelTex(sign, 512, 140, true), transparent: true }), 0, 2.07, .46, s); board.userData.keep = true;
  goods.forEach((g, i) => {
    const crate = item(g[0], s); crate.position.set(-.72 + i * .72, .95, .1); crate.rotation.x = .32;
    mk(rbox(.62, .2, .5, .05, 2), C('#c99a62'), 0, .1, 0, crate);
    GOODS[g[0]](crate);
    const lab = mk(new THREE.PlaneGeometry(.44, .16), new THREE.MeshBasicMaterial({ map: labelTex(g[1], 256, 92), transparent: true }), 0, .1, .256, crate); lab.userData.keep = true;
  });
  colliders.push({ x: s.position.x, z: s.position.z, r: 1.25 }); sblob(s.position.x, s.position.z, 1.7, .85, a);
}
stall(G - .66, 6.0, PAL.accent, /* (30/11) un peu plus loin de la fontaine et des bancs */ COUNTRY === 'pl' ? [['apple', 'jabłka'], ['orange', 'pomarańcze'], ['pear', 'gruszki']] : [['apple', 'apples'], ['orange', 'oranges'], ['pear', 'pears']], { pl: 'OWOCE', fr: 'FRUITS' }[COUNTRY] || 'FRESH FRUIT'); /* (04/12) étals dans la langue de la ville */
stall(G + .66, 6.0, R_[0], COUNTRY === 'pl' ? [['tomato', 'pomidory'], ['carrot', 'marchewki'], ['lettuce', 'sałata']] : [['tomato', 'tomatoes'], ['carrot', 'carrots'], ['lettuce', 'lettuce']], { pl: 'WARZYWA', fr: 'LÉGUMES' }[COUNTRY] || 'VEGETABLES');

/* ---------- arbres ---------- */
function tree(x, z, s) {
  const t = item('tree'); t.position.set(x, 0, z); t.scale.setScalar(s);
  mk(lump(cyl(.14, .22, 1.7, 10), .03), C('#8a5a3a'), 0, .85, 0, t);
  if (COUNTRY === 'it') { /* (08/12) cyprès toscan : un long fuseau vert sombre */
    const cc = shade('#3f5a34', rnd(-.04, .04)); mk(lump(sph(1, 16), .04, 2), C(cc), 0, 2.4, 0, t).scale.set(.62, 2.1, .62); mk(G_('leafball', () => lump(sph(1, 12), .05, 2)), C(shade(cc, .06)), .1, 1.6, .1, t).scale.set(.5, .9, .5);
    colliders.push({ x, z, r: .45 * s }); sblob(x, z, .9 * s, .5); return; }
  const c = shade(COUNTRY === 'mx' ? '#a074e0' /* (07/12) jacarandas en fleur */ : PAL.leaf, rnd(-.05, .08));
  [[0, 2.15, 0, .95], [.48, 1.75, .2, .66], [-.42, 1.82, -.2, .7], [.08, 2.7, -.08, .58]].forEach(([a, b, cc, r]) => {
    mk(lump(sph(r, 20), .05, 2), C(shade(c, rnd(-.04, .04))), a, b, cc, t);
    /* petites boules de feuillage pressées sur la masse, un peu plus claires ou plus sombres */
    for (let k = 0; k < 3; k++) { const th = rnd(0, TAU), ph = rnd(.35, 1.25), lr = r * rnd(.32, .42), d = r * .82;
      mk(G_('leafball', () => lump(sph(1, 12), .05, 2)), C(shade(c, rnd(-.07, .07))), a + Math.sin(ph) * Math.cos(th) * d, b + Math.cos(ph) * d, cc + Math.sin(ph) * Math.sin(th) * d, t).scale.setScalar(lr); }
  });
  /* pied du tronc évasé, comme écrasé sur le sol */
  mk(G_('troot', () => lump(sph(.3, 12), .02)), C('#7a4e32'), 0, .04, 0, t).scale.set(1, .38, 1);
  colliders.push({ x, z, r: .6 * s }); sblob(x, z, 1.25 * s);
}
/* (version village : plus d'arbres côté caméra ; le déroulage les envoyait loin aux deux bouts, au hasard. Arbres des bouts : voir la rue) */
(DA_AC ? [] : [[11.2, 2.4], [11.6, -2.5], [13.2, 3.4], [13.0, -3.6], [12.2, 4.7], [12.4, -4.8], [14.0, 2.2], [14.1, -2.3]]).forEach(([r, s]) => tree(Math.sin(G) * r + Math.cos(G) * s, Math.cos(G) * r - Math.sin(G) * s, rnd(.9, 1.2)));
/* plus d'arbres au milieu de la place, côté caméra : ils cachaient Rosa et les habitants en conversation ; des jardinières basses à la place */
/* (8,0 : hors du cercle des promeneurs, qui va jusqu'à 7,2, et en deçà de la bande déroulée, qui commence à 8,15) */
[G + 1.3, G - 1.3].forEach(a => { const r = DA_AC ? 8.0 : 7.4; planter(scene, Math.sin(a) * r, Math.cos(a) * r, true); colliders.push({ x: Math.sin(a) * r, z: Math.cos(a) * r, r: .5 }); sblob(Math.sin(a) * r, Math.cos(a) * r, .55); });
/* (l'ancienne haie en anneau est remplacée par une haie basse au bord de la rue, côté caméra) */

/* ---------- ce qui fait chaque ville ---------- */
const collectibles = [];
const at = (id, x, z, ry, y) => { const g = item(id); g.position.set(x, y || 0, z); g.rotation.y = ry || 0; return g; };
const polar = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
const postAng = a0 + span * 6 / (B.length - 1);
if (COUNTRY === 'gb') {
  /* le château sur son rocher, en île flottante au-dessus des toits (comme il domine le Grassmarket) */
  {
    const ca = 4.6, [cx, cz] = polar(ca, 46), c = at('castle', cx, cz, ca + Math.PI, 18);
    const rock = C('#6e665c'), stone = C('#a89c88'), slate = C('#4a505c'), win = C('#2f3550');
    mk(lump(new THREE.CylinderGeometry(6.5, 9, 9, 14, 4), .7, .5), rock, 0, 0, 0, c);
    mk(lump(new THREE.ConeGeometry(8.6, 9, 14, 4), .6), C('#5e574e'), 0, -9, 0, c).rotation.x = Math.PI;
    mk(cyl(6.6, 6.6, .5, 14), C(shade(PAL.leaf, -.05)), 0, 4.6, 0, c);
    const wall = (w, h, x, z, ry) => { const wg = new THREE.Group(); wg.position.set(x, 4.8, z); wg.rotation.y = ry; c.add(wg); mk(rbox(w, h, .7, .15, 2), stone, 0, h / 2, 0, wg); for (let k = 0; k < Math.floor(w / .7); k++) mk(G_('merlon', () => rbox(.38, .45, .7, .08, 1), ), stone, -w / 2 + .35 + k * .7, h + .2, 0, wg); };
    wall(10, 2.4, 0, 4.2, 0); wall(8, 2.4, -4.6, 0, Math.PI / 2); wall(8, 2.4, 4.6, 0, Math.PI / 2); wall(10, 2.4, 0, -4.2, 0);
    mk(rbox(5, 3.6, 3, .2, 2), stone, -1.2, 4.8 + 1.8, -1, c); mk(new THREE.ExtrudeGeometry((() => { const t = new THREE.Shape(); t.moveTo(-1.6, 0); t.lineTo(1.6, 0); t.lineTo(0, 1.5); t.lineTo(-1.6, 0); return t; })(), { depth: 5, bevelEnabled: false }), slate, -3.7, 4.8 + 3.6, -1, c).rotation.y = Math.PI / 2;
    for (let k = 0; k < 5; k++) mk(G_('cwin', () => rbox(.4, .8, .1, .1, 1)), win, -3.2 + k * 1, 6.6, .52, c);
    [[-4.6, 4.2], [4.6, 4.2], [4.6, -4.2], [-4.6, -4.2]].forEach(([x, z]) => { mk(cyl(.9, 1.0, 3.6, 12), stone, x, 4.8 + 1.8, z, c); for (let k = 0; k < 8; k++) { const a2 = k / 8 * TAU; mk(G_('tmerl', () => rbox(.3, .4, .3, .06, 1)), stone, x + Math.sin(a2) * .82, 4.8 + 3.8, z + Math.cos(a2) * .82, c); } });
    mk(cyl(2.2, 2.4, 2.6, 18), stone, 2.6, 4.8 + 1.3, 3.2, c);
    mk(cyl(.04, .04, 2.2, 6), C('#3a3a48'), -1.2, 4.8 + 4.7, -1, c); const fl = mk(rbox(.9, .55, .03, .01, 1), C('#2f5fa8', { bumpScale: 0 }), -.75, 4.8 + 5.5, -1, c);
    [-1, 1].forEach(sg => mk(G_('salt', () => rbox(1.05, .08, .035, .01, 1)), C('#fff8ee', { bumpScale: 0 }), -.75, 4.8 + 5.5, -1 + .01, c).rotation.z = sg * .55);
    c.userData.dyn = true; /* loin : pas d'ombre */
  }
  /* cabine téléphonique rouge */
  {
    const [x, z] = polar(postAng + .31, 8.6), b = at('phonebox', x, z, postAng + .31 + Math.PI) /* (30/11) à côté de la poste, hors de l'auvent ; à 8,05 elle sortait de l'anneau déroulé et se retrouvait au milieu de la pelouse */, red = C('#c8202a'), gl = C('#d8e6ea', { roughness: .2 });
    mk(rbox(.92, .14, .92, .05, 2), red, 0, .07, 0, b); mk(rbox(.82, 2.25, .82, .06, 2), red, 0, 1.25, 0, b);
    [0, Math.PI / 2, -Math.PI / 2].forEach(ry => { const f = new THREE.Group(); f.rotation.y = ry; b.add(f); mk(G_('pbgl', () => rbox(.56, 1.5, .02, .01, 1)), gl, 0, 1.22, .42, f); for (let k = 1; k < 8; k++) mk(G_('pbh', () => rbox(.56, .03, .03, .005, 1)), red, 0, .47 + k * .19, .43, f); [-1, 1].forEach(sg => mk(G_('pbv', () => rbox(.03, 1.5, .03, .005, 1)), red, sg * .1, 1.22, .43, f)); mk(G_('pbsign', () => rbox(.6, .14, .02, .01, 1)), C('#f6efe2', { emissive: '#f6efe2', emissiveIntensity: .1 }), 0, 2.2, .42, f); });
    mk(rbox(.92, .12, .92, .05, 2), red, 0, 2.42, 0, b); const dome = mk(new THREE.CylinderGeometry(.44, .44, .9, 16, 1, false, 0, Math.PI), red, 0, 2.48, 0, b); dome.rotation.set(0, 0, Math.PI / 2); dome.scale.set(.35, 1, 1);
    mk(sph(.07, 8), C('#e8c35a', { metalness: .5, roughness: .35 }), 0, 2.68, 0, b);
    colliders.push({ x, z, r: .7 }); sblob(x, z, .78); glbProp(b, 'assets/phonebox.glb?v=1', { face: [Math.sin(G), Math.cos(G)], h: 3.05, door: { z: .3, x: .4, y0: .09, y1: .8, side: 1 } }); /* (01/12) porte découpée : on entre dans la cabine pour téléphoner (boothGo) */ /* (30/11) porte (face +z du modèle, côté poignée) tournée vers la caméra, et 10 % plus grande */ /* (30/11) modèle Meshy (le mot TELEPHONE reste à écrire sur la bande) */
    collectibles.push(['unicorn', x, z, 3.08, postAng]);
  }
  /* statue d'un petit terrier fidèle, sur son piédestal de granit, près de la fontaine */
  {
    const [x, z] = polar(G + 1.8, 4.7), st = at('statue', x, z, G + 1.8 + Math.PI), /* (30/11) entre deux bancs : collée à la fontaine, elle fermait le passage avec l'étal */ granite = C('#8a8a90'), br = C('#6a5638', { metalness: .55, roughness: .4 });
    mk(rbox(.62, .18, .62, .05, 2), granite, 0, .09, 0, st); mk(rbox(.46, .85, .46, .06, 2), granite, 0, .6, 0, st); mk(rbox(.56, .1, .56, .04, 2), granite, 0, 1.07, 0, st);
    const dg = new THREE.Group(); dg.position.y = 1.12; st.add(dg);
    mk(lump(sph(.12, 12), .008), br, 0, .14, 0, dg).scale.set(.8, .75, 1.25); mk(lump(sph(.085, 12), .006), br, 0, .27, .13, dg); mk(sph(.04, 8), br, 0, .25, .21, dg).scale.set(1, .8, 1.2);
    [-1, 1].forEach(sg => { mk(G_('tear', () => new THREE.ConeGeometry(.03, .07, 5)), br, sg * .045, .35, .12, dg); [-1, 1].forEach(fz => mk(G_('tleg', () => cyl(.025, .022, .1, 6)), br, sg * .05, .05, fz * .09, dg)); });
    mk(G_('ttail', () => cyl(.015, .01, .09, 6)), br, 0, .22, -.15, dg).rotation.x = -.6;
    colliders.push({ x, z, r: .45 }); sblob(x, z, .5);
  }
  collectibles.push(['unicorn', ...polar(G + .9, 2.28), .17, G + .9] /* (30/11) sur le bord de la soucoupe (avant : en haut de l'ancienne fontaine) */, ['unicorn', ...polar(4.37 + .05, 9.15), 0, 4.37], ['unicorn', ...polar(G - 2.4, 4.1), .6, G - 2.4 + Math.PI], ['unicorn', ...polar(G + 1.3 + .1, 8.1), 0, G]);
} else if (COUNTRY === 'pl') {
  /* pręgierz : la colonne gothique de la place */
  {
    const [x, z] = polar(G + Math.PI - .55, 5.6), pr = at('pillory', x, z, 0), sand = C('#cbbd9e');
    mk(rbox(1.1, .2, 1.1, .05, 2), sand, 0, .1, 0, pr); mk(rbox(.8, .2, .8, .05, 2), sand, 0, .3, 0, pr);
    mk(lump(cyl(.2, .24, 2.6, 8), .01), sand, 0, 1.7, 0, pr); mk(cyl(.32, .26, .25, 8), sand, 0, 3.1, 0, pr);
    mk(new THREE.ConeGeometry(.24, 1.1, 8), sand, 0, 3.8, 0, pr); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a2, b2]) => mk(G_('ppin2', () => new THREE.ConeGeometry(.06, .4, 6)), sand, a2 * .22, 3.4, b2 * .22, pr));
    mk(sph(.08, 8), C('#e8c35a', { metalness: .5, roughness: .35 }), 0, 4.38, 0, pr);
    colliders.push({ x, z, r: .6 }); sblob(x, z, .75);
  }
  /* kiosque à journaux */
  {
    const [x, z] = polar(postAng + .21, 9.2), k = at('kiosk', x, z, postAng + .21 + Math.PI), cream = C('#efe6d6'), red = C('#c8323c');
    mk(rbox(1.3, 2.0, 1.1, .1, 2), cream, 0, 1.0, 0, k); mk(rbox(1.5, .14, 1.3, .06, 2), red, 0, 2.06, 0, k); mk(rbox(1.36, .28, 1.16, .05, 2), red, 0, 1.82, 0, k);
    mk(rbox(1.0, .8, .06, .04, 1), darkGlass, 0, 1.25, .54, k); mk(rbox(1.1, .06, .3, .02, 1), cream, 0, .82, .64, k);
    ['#fff8ee', '#f2d27c', '#9cc4e0', '#fff8ee', '#e8a8c8'].forEach((c2, i) => { const n = mk(G_('news', () => rbox(.16, .22, .02, .005, 1)), C(c2), -.4 + i * .2, .98, .62, k); n.rotation.x = -.3; });
    colliders.push({ x, z, r: .85 }); sblob(x, z, .9);
    collectibles.push(['dwarf', ...polar(postAng + .34, 9.0), 0, postAng + Math.PI]);
  }
  /* Fiat 126p « Maluch » garé au bord de la place */
  {
    /* (04/12) elle était posée à l'angle de l'entrée : une fois la rue déroulée, elle partait à 33 m, hors de la zone où l'on marche (quête de Sam introuvable).
       Maintenant garée le nez dans la ruelle entre le café de Rosie et les souvenirs (u ≈ −15,5 m) */
    const ca = G + Math.PI - 1.37, [x, z] = polar(ca, 10.1) /* (07/12) 9,25 : elle mordait sur le chemin clair devant le café */, car = at('car', x, z, ca), body = C('#8fc4dc', { roughness: .4 }), chrome = C('#d8dce0', { metalness: .6, roughness: .3 });
    mk(lump(rbox(1.25, .5, 2.15, .22, 3), .006), body, 0, .48, 0, car); mk(rbox(1.08, .44, 1.1, .18, 3), body, 0, .92, -.08, car);
    mk(rbox(1.12, .34, 1.0, .12, 2), darkGlass, 0, .93, -.08, car);
    [[-1, .7], [1, .7], [-1, -.7], [1, -.7]].forEach(([sx, sz]) => { const w = mk(G_('wheel', () => cyl(.2, .2, .14, 14)), C('#1a1a22'), sx * .58, .2, sz, car); w.rotation.z = Math.PI / 2; mk(G_('hub', () => cyl(.08, .08, .16, 10)), chrome, sx * .6, .2, sz, car).rotation.z = Math.PI / 2; });
    [-1, 1].forEach(sz => mk(G_('bump', () => rbox(1.2, .07, .06, .03, 1)), chrome, 0, .32, sz * 1.08, car)); [-1, 1].forEach(sx => mk(G_('head', () => sph(.07, 8)), C('#fff8e0', { emissive: '#fff4c8', emissiveIntensity: .2 }), sx * .4, .58, 1.08, car));
    colliders.push({ x, z, r: 1.0 }); sblob(x, z, 1.3, .8, ca + Math.PI / 2);
    glbProp(car, 'assets/maluch.glb?v=1'); /* (07/12) modèle Meshy (image Gemini dans outils/meshy/images) */
  }
  /* (04/12) le krasnal du bord de fontaine monte sur la margelle du bassin octogonal (plus haute que la théière) ; celui du bout de la rue (a0 + span + .09) partait à 26 m, hors de la zone de jeu : ramené à u ≈ 18,5 m */
  collectibles.push(['dwarf', ...polar(G + .3, RYNEK ? 2.05 : 1.86), RYNEK ? 1.0 : .72, G + .3], ['dwarf', ...polar(3.31 + .04, 9.1), 0, 3.31 + Math.PI], ['dwarf', ...polar(G + Math.PI + .2, 9.2), 0, G], ['dwarf', ...polar(a0 + span - .58, 8.8), 0, a0 + span - .67 + Math.PI]);
}
/* figurines à collectionner : licornes (l'animal national écossais) ou krasnale en bronze (Wrocław) */
collectibles.forEach(([id, x, z, y, ry], n) => {
  const f = at(id, x, z, ry, y); f.userData.collect = id + n; f.userData.dyn = true;
  if (id === 'unicorn') {
    const w = C('#fffaf0', { roughness: .4 }), mane = C(['#f2b6d0', '#c8b6f0', '#a8d8f0'][n % 3], { roughness: .4 }), s2 = n === 1 ? 1.1 : .9; f.scale.setScalar(s2);
    mk(G_('ubody', () => lump(sph(.09, 12), .004)), w, 0, .19, 0, f).scale.set(.8, .75, 1.3);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a2, b2]) => mk(G_('uleg', () => cyl(.018, .015, .13, 6)), w, a2 * .04, .065, b2 * .07, f));
    mk(G_('uneck', () => cyl(.03, .04, .12, 8)), w, 0, .27, .09, f).rotation.x = .5; mk(G_('uhead', () => sph(.045, 10)), w, 0, .33, .13, f).scale.set(.9, .9, 1.3);
    mk(G_('uhorn', () => new THREE.ConeGeometry(.012, .08, 6)), C('#e8c35a', { roughness: .4 }), 0, .39, .16, f).rotation.x = .5;
    for (let k = 0; k < 3; k++) mk(G_('umane', () => sph(.025, 8)), mane, 0, .34 - k * .04, .08 - k * .02, f);
    mk(G_('utail', () => sph(.03, 8)), mane, 0, .2, -.13, f).scale.set(.8, 1.2, 1.2);
  } else {
    const br = C('#8a6a3a', { metalness: .55, roughness: .4 }), sit = y > .5; f.scale.setScalar(1.05);
    [-1, 1].forEach(sg => mk(G_('kboot', () => sph(.035, 8)), br, sg * .035, sit ? .02 : .02, sit ? .06 : .01, f).scale.set(1, .7, 1.4));
    mk(G_('kbody', () => cyl(.05, .07, .13, 10)), br, 0, sit ? .05 : .11, 0, f); mk(G_('kbelly', () => sph(.06, 10)), br, 0, sit ? .08 : .14, .02, f);
    mk(G_('khead', () => sph(.05, 10)), br, 0, sit ? .17 : .23, .01, f); mk(G_('kbeard', () => sph(.04, 8)), br, 0, sit ? .14 : .2, .04, f).scale.set(1, 1.1, .7);
    mk(G_('khat', () => new THREE.ConeGeometry(.05, .12, 8)), br, 0, sit ? .26 : .32, -.01, f).rotation.x = -.25;
    const prop = n % 4;
    if (prop === 0) mk(G_('kbook', () => rbox(.07, .05, .02, .005, 1)), br, 0, sit ? .1 : .16, .08, f);
    if (prop === 1) mk(G_('kring', () => new THREE.TorusGeometry(.04, .012, 6, 12)), br, .07, sit ? .1 : .16, .04, f);
    if (prop === 2) { const bm = mk(G_('kbroom', () => cyl(.006, .006, .3, 5)), br, .07, .15, .02, f); bm.rotation.z = .2; }
    if (prop === 3) mk(G_('klant', () => rbox(.04, .06, .04, .01, 1)), br, .07, sit ? .1 : .15, .04, f);
  }
});

/* ---------- marché de Noël : du 1er décembre au 6 janvier (ou ?noel dans l'adresse) ---------- */
const NOEL = /[?&]noel\b/.test(location.search) || COUNTRY !== 'mx' && COUNTRY !== 'it' /* (07/12) pas de neige ni de chalet à Mexico ni à Florence */ && (() => { const d = new Date(); return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6); })();
let snow = null;
if (NOEL) {
  const gold = C('#e8c35a', { emissive: '#e8a83a', emissiveIntensity: .35, roughness: .35 });
  /* le sapin */
  {
    const [x, z] = polar(G + Math.PI, 3.6), tr = at('christmastree', x, z, 0), fir = C('#2f6a3a'), firD = C('#285a32');
    mk(cyl(.16, .22, .9, 10), C('#6a4428'), 0, .45, 0, tr); mk(cyl(.55, .6, .45, 14), C('#a8323c'), 0, .22, 0, tr);
    [[1.25, 1.5, 1.2], [1.0, 1.3, 2.0], [.75, 1.1, 2.7], [.48, .9, 3.3]].forEach(([r, h, y], k) => mk(lump(new THREE.ConeGeometry(r, h, 14, 3), .04), k % 2 ? firD : fir, 0, y, 0, tr));
    const ORN = ['#c8323c', '#e8c35a', '#fff8ee', '#2f5fa8'];
    for (let k = 0; k < 26; k++) { const yy = 1.0 + Math.random() * 2.6, rr = Math.max(.15, 1.15 * (1 - (yy - .9) / 3.2)) * .92, a2 = rnd(0, TAU); mk(G_('orn', () => sph(.07, 10)), C(ORN[k % 4], { roughness: .25, metalness: .2 }), Math.sin(a2) * rr, yy, Math.cos(a2) * rr, tr); }
    const bulbs = [], NB = 44; for (let k = 0; k < NB; k++) { const u = k / NB, yy = .95 + u * 2.7, rr = Math.max(.12, 1.2 * (1 - (yy - .9) / 3.2)) * .98, a2 = u * TAU * 5; bulbs.push([Math.sin(a2) * rr, yy, Math.cos(a2) * rr]); }
    const bim = new THREE.InstancedMesh(G_('bulb', () => sph(.06, 8)), bulbM, NB), bo2 = new THREE.Object3D(); bulbs.forEach(([bx, by, bz], k) => { bo2.position.set(bx, by, bz); bo2.updateMatrix(); bim.setMatrixAt(k, bo2.matrix); }); tr.add(bim);
    const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? .12 : .28, a2 = k / 10 * TAU; k ? st.lineTo(Math.sin(a2) * r, Math.cos(a2) * r) : st.moveTo(Math.sin(a2) * r, Math.cos(a2) * r); }
    mk(new THREE.ExtrudeGeometry(st, { depth: .07, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }), gold, 0, 3.95, -.035, tr);
    /* (04/12) pas de collider : le sapin est en plein milieu de la place et bloquait le passage (Maya qui vient te chercher, marche normale) */
    sblob(x, z, 1.5);
  }
  /* deux chalets en bois, toits enneigés, guirlandes, spécialités du pays */
  [G + 1.85, G - 1.85].forEach((a2, n) => {
    const [x, z] = polar(a2, 5.7), ch = at('stall', x, z, a2 + Math.PI), wood = C('#8a5a3a'), woodD = C('#6a4428'), snowM = C('#fbfbf6', { roughness: .8 });
    mk(rbox(2.0, .14, 1.4, .05, 2), woodD, 0, .07, 0, ch);
    mk(rbox(2.0, 1.9, .12, .04, 2), wood, 0, 1.0, -.64, ch); [-1, 1].forEach(sg => mk(rbox(.12, 1.9, 1.4, .04, 2), wood, sg * .94, 1.0, 0, ch));
    mk(rbox(2.0, .9, .22, .05, 2), wood, 0, .5, .6, ch); mk(rbox(2.1, .08, .4, .03, 1), woodD, 0, .97, .6, ch);
    [-1, 1].forEach(sg => { const r = mk(rbox(2.5, .12, 1.05, .05, 2), woodD, 0, 2.17, sg * .42, ch); r.rotation.x = sg * .55; const sn = mk(lump(rbox(2.5, .1, 1.0, .05, 3), .02), snowM, 0, 2.25, sg * .44, ch); sn.rotation.x = sg * .55; });
    for (let k = 0; k < 9; k++) mk(G_('bulb', () => sph(.06, 8)), bulbM, -1.1 + k * .275, 1.82 - Math.abs(Math.sin(k * .7)) * .05, .98, ch);
    if (COUNTRY === 'pl') { for (let k = 0; k < 5; k++) { const hx = -.7 + k * .35; [-1, 1].forEach(sg => mk(G_('pier', () => sph(.07, 10)), C('#9a5a2a'), hx + sg * .035, 1.1, .62, ch).scale.set(1, 1, .35)); mk(G_('pierT', () => new THREE.ConeGeometry(.085, .1, 10)), C('#9a5a2a'), hx, 1.05, .62, ch).rotation.x = Math.PI; } [-.6, .6].forEach(mx => mk(G_('mug', () => cyl(.06, .055, .12, 10)), C('#c8323c'), mx * .5, 1.07, .45, ch)); }
    else if (COUNTRY === 'gb') { for (let k = 0; k < 6; k++) { mk(G_('mince', () => cyl(.07, .06, .05, 12)), C('#d8a060'), -.75 + k * .3, 1.04, .6, ch); mk(G_('mstar', () => sph(.025, 6)), C('#fff8ee'), -.75 + k * .3, 1.07, .6, ch); } }
    else { for (let k = 0; k < 6; k++) mk(G_('mug', () => cyl(.06, .055, .12, 10)), C(k % 2 ? '#c8323c' : '#fff8ee'), -.75 + k * .3, 1.07, .6, ch); }
    colliders.push({ x, z, r: 1.3 }); sblob(x, z, 1.4, 1.0, a2 + Math.PI);
  });
  /* neige qui tombe autour du joueur */
  const SN = mobile ? 100 : 450, sp2 = new Float32Array(SN * 3), sv = [];
  for (let k = 0; k < SN; k++) { sp2.set([rnd(-14, 14), rnd(0, 12), rnd(-14, 14)], k * 3); sv.push(rnd(.5, 1.1)); }
  const sg2 = new THREE.BufferGeometry(); sg2.setAttribute('position', new THREE.BufferAttribute(sp2, 3));
  snow = new THREE.Points(sg2, new THREE.PointsMaterial({ color: '#ffffff', size: .12, transparent: true, opacity: .9, depthWrite: false })); snow.userData.v = sv; snow.frustumCulled = false; scene.add(snow);
}

/* ---------- pigeons ---------- */
const pigeons = [];
for (let i = 0; i < (COUNTRY === 'pl' ? 11 : 6); i++) {
  const a = rnd(0, TAU), r = rnd(2.6, 3.0), p = item('pigeon'); p.position.set(Math.sin(a) * r, .14, Math.cos(a) * r); p.rotation.y = rnd(0, TAU);
  const body = mk(sph(.13, 14), C('#8a93a8'), 0, .14, 0, p); body.scale.set(1, .85, 1.4);
  /* ailes repliées, queue, jabot irisé et pattes (fusionnés avec le corps : aucun appel de dessin en plus) */
  [-1, 1].forEach(sg => { const w = mk(G_('pwing', () => lump(sph(.09, 10), .004)), C('#737c92'), sg * .1, .16, -.03, p); w.scale.set(.38, .72, 1.45); w.rotation.y = sg * .12; mk(G_('pbar', () => rbox(.02, .022, .1, .01, 1)), C('#4a5060'), sg * .135, .17, -.06, p).rotation.y = sg * .12;
    mk(G_('pleg', () => cyl(.009, .009, .07, 5)), C('#d8705a'), sg * .04, .03, .02, p); mk(G_('ptoe', () => sph(.016, 6)), C('#d8705a'), sg * .04, .0, .045, p).scale.set(1, .5, 1.6); });
  mk(G_('ptail', () => rbox(.11, .028, .18, .013, 2)), C('#5f6678'), 0, .17, -.21, p).rotation.x = -.35;
  mk(G_('pneck', () => sph(.08, 10)), C('#5f8a7a'), 0, .21, .1, p).scale.set(1, .8, .9);
  const head = new THREE.Group(); head.position.set(0, .25, .13); p.add(head);
  mk(sph(.075, 12), C('#6f7890'), 0, 0, 0, head); mk(new THREE.ConeGeometry(.025, .07, 6), C('#e8a03a'), 0, -.01, .08, head).rotation.x = Math.PI / 2;
  [-1, 1].forEach(sg => mk(sph(.015, 6), C('#1a1a22'), sg * .04, .02, .055, head));
  p.userData.dyn = true; p.userData.noCastTree = true; pigeons.push({ p, head, ph: rnd(0, 10) });
}

tmark('décor de la place');
/* ---------- habitants en pâte (modelés dans clay.js, partagés avec la boulangerie) ---------- */
const makeChar = lk => PVClay.char(Object.assign({ leaf: PAL.leaf }, lk), { blob });
/* (08/12) l'onde de voix : trois images de barres qui dansent au-dessus de celui qui parle */
const waveT = [[.35, .8, .5, 1, .45], [.7, .4, 1, .55, .8], [.5, 1, .65, .35, .6]].map(hs => tex(128, 128, g => { g.fillStyle = '#fff8ee'; g.beginPath(); g.arc(64, 56, 46, 0, TAU); g.fill(); g.beginPath(); g.moveTo(48, 92); g.lineTo(60, 122); g.lineTo(74, 94); g.fill(); g.fillStyle = '#1fb5a3'; hs.forEach((h, i) => { const bh = 52 * h, x = 30 + i * 15; g.beginPath(); g.moveTo(x + 4, 56 - bh / 2); g.arcTo(x + 8, 56 - bh / 2, x + 8, 56 + bh / 2, 4); g.arcTo(x + 8, 56 + bh / 2, x, 56 + bh / 2, 4); g.arcTo(x, 56 + bh / 2, x, 56 - bh / 2, 4); g.arcTo(x, 56 - bh / 2, x + 8, 56 - bh / 2, 4); g.fill(); }); }));
const bubbleT = tex(128, 128, (g) => { g.fillStyle = '#fff8ee'; g.beginPath(); g.arc(64, 56, 46, 0, TAU); g.fill(); g.beginPath(); g.moveTo(48, 92); g.lineTo(60, 122); g.lineTo(74, 94); g.fill(); g.fillStyle = '#2a2233'; [40, 64, 88].forEach(x => { g.beginPath(); g.arc(x, 56, 8, 0, TAU); g.fill(); }); });
const questT = tex(128, 128, (g) => { g.fillStyle = '#ffb547'; g.beginPath(); g.arc(64, 56, 48, 0, TAU); g.fill(); g.beginPath(); g.moveTo(48, 94); g.lineTo(60, 124); g.lineTo(76, 96); g.fill(); g.strokeStyle = '#fff8ee'; g.lineWidth = 6; g.beginPath(); g.arc(64, 56, 44, 0, TAU); g.stroke(); g.fillStyle = '#1d2142'; g.font = '800 64px "Baloo 2",Nunito,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 64, 60); });
const heartT = tex(128, 128, (g) => { g.fillStyle = '#ff6f91'; g.strokeStyle = '#fff8ee'; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 108); g.bezierCurveTo(10, 70, 18, 18, 64, 40); g.bezierCurveTo(110, 18, 118, 70, 64, 108); g.closePath(); g.fill(); g.stroke(); });
const people = [];
function person(id, lk, mode, x, z, rot, extra) {
  const c = makeChar(lk), grp = item(id === 'passerby' ? 'npc:passerby' : 'npc:' + id); if (id === 'passerby') grp.userData.noCastTree = true;
  grp.add(c.g); grp.position.set(x, 0, z); grp.rotation.y = rot;
  let bub = null;
  /* (29/11) la bulle se pose au-dessus du chapeau ou du chignon (à 1,78 m fixe, elle rentrait dans la casquette de Leo) et passe devant la tête */
  if (id !== 'passerby') { bub = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleT, depthWrite: false, depthTest: false })); bub.renderOrder = 20; bub.scale.set(.42, .42, 1); const bb = new THREE.Box3().setFromObject(grp); bub.position.set(0, Math.max(1.78, (bb.max.y - grp.position.y) + .32), 0); grp.add(bub); }
  grp.userData.dyn = true;
  const o = Object.assign({ id, lk, grp, c, mode, base: rot, bub, t: rnd(0, 10), blink: rnd(1, 4), wave: 0, talk: false, waved: false }, extra || {});
  if (mode === 'sit') { c.P.legs.forEach(l => { l.rotation.x = -1.45; }); c.g.position.y = .12; c.P.shadow.visible = false; } else c.g.position.y = .03;
  people.push(o); return o;
}
const SK = ['#eec2a2', '#e0a982', '#c38866', '#86573a'];
B.forEach((sp, i) => { if (sp.id !== 'florist') return; const a = a0 + span * i / (B.length - 1) + .1; person('rosa', { skin: SK[0], hair: '#c2452e', style: 'bun', fringe: true, lashes: true, eyes: '#3f7a4a', outfit: 'dress', shirt: PAL.walls[4], collar: '#fff8ee', apron: PAL.leaf, pants: '#f6d3b5', shoes: '#7a3a2a', hold: 'flower' }, 'idle', Math.sin(a) * 8.6, Math.cos(a) * 8.6, a + Math.PI); });
{ const a = G + 1.2, bx = Math.sin(a) * 4.85, bz = Math.cos(a) * 4.85; /* (11/12) 4,15 → 4,85 : les bancs ont reculé à 4,8 le 30/11, Leo était resté debout derrière le dossier */ person('leo', { skin: SK[1], hair: '#ece8e0', style: COUNTRY === 'fr' ? 'beret' : 'flatcap', hat: COUNTRY === 'gb' ? '#6a5e48' : COUNTRY === 'pl' ? '#4a4a55' : '#3a4a6a', mustache: true, eyes: '#3a5a8a', outfit: 'cardigan', shirt: '#9a6a44', buttons: '#e8c35a', scarf: PAL.walls[0], pants: '#4a4a5a', shoes: '#3a2a22' }, 'sit', bx, bz, a); }
/* (29/11) les lunettes rouges de Leo, sous son banc : visibles seulement au chapitre 2 quand on les cherche */
const glasses = new THREE.Group();
{ const a = G + 1.2, r = 4.6, t = .62; /* (11/12) suit le banc (4,8) */ glasses.position.set(Math.sin(a) * r + Math.cos(a) * t, .04, Math.cos(a) * r - Math.sin(a) * t); glasses.rotation.y = a + .5;
  const gm = C('#e0332a'); [-.13, .13].forEach(x => { mk(new THREE.TorusGeometry(.1, .026, 8, 20), gm, x, 0, 0, glasses).rotation.x = -Math.PI / 2; });
  mk(rbox(.09, .03, .03, .01, 1), gm, 0, 0, -.06, glasses); [-1, 1].forEach(sd => mk(rbox(.03, .03, .26, .01, 1), gm, sd * .23, 0, -.15, glasses));
  glasses.visible = false; scene.add(glasses); }
const MAYA_A = G - 1.8; /* (30/11) Maya attend près de la fontaine, entre deux bancs (à G + .62 elle bouchait l'étal des légumes) */
person('maya', { skin: SK[3], hair: '#1a1a22', style: 'curly', lashes: true, eyes: '#3a2418', outfit: 'hoodie', shirt: '#9fd8bf', /* (29/11) vert menthe : en jaune on la confondait avec le voleur */ backpack: PAL.accent, pants: '#2f3a5a', shoes: '#f4efe6' }, 'idle', Math.sin(MAYA_A) * 4.7, Math.cos(MAYA_A) * 4.7, MAYA_A + Math.PI); /* (30/11) Maya ne marche plus : elle suivait le promeneur au chien sur le même cercle (« trop creepy ») ; elle attend au bord de la place */
{ const a = G - .55, r = 5.6 - .95; person('sam', { skin: SK[2], hair: '#3a2418', style: 'cap', hat: PAL.roofs[0], mustache: true, eyes: '#3a2418', shirt: '#f3efe6', stripes: PAL.roofs[0], rolled: true, apron: '#c99a62' }, 'idle', Math.sin(a) * r, Math.cos(a) * r, a); }
[[SK[0], '#e8c070', 'bob', PAL.walls[4], '#3a3a4a', 'dress'], [SK[2], '#2a1a12', 'short', PAL.roofs[1], '#5a4a3a', 'cardigan'], [SK[1], '#8a3a1e', 'bun', PAL.walls[2], '#3a3a5a', 'hoodie']].forEach(([s, h, st, sh, pa, of], i) => true /* (08/12) plus de passants : « toujours trop de PNJ », et ils ressemblaient à des jumeaux de Maya */ ? null : person('passerby', { skin: s, hair: h, style: st, fringe: i !== 1, shirt: sh, pants: pa, outfit: of, lashes: i !== 1, tote: i === 0 ? '#efe3cf' : null, balloon: i === 2 ? '#e8423a' : null }, 'walk', 0, 0, 0, { r: i === 1 ? 6.6 : rnd(6.5, DA_AC ? 7.2 : 8.2), /* version village : le cercle ne traverse plus la haie côté caméra */ a: rnd(0, TAU), sp: (i === 1 ? .05 : rnd(.05, .085)) * (i % 2 ? 1 : -1), pause: 0, dog: i === 1 }));
/* ---------- personnages de l'histoire (chapitre 1) : cachés tant que l'histoire n'en a pas besoin ---------- */
const angOf = id => { const i = B.findIndex(b => b.id === id); return i < 0 ? G + Math.PI : a0 + span * i / (B.length - 1); };
const spotAt = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
const STORY_ACTORS = {
  tom: [{ skin: SK[0], hair: '#6a4a2a', style: 'cap', hat: '#fff8ee', mustache: true, shirt: '#fff8ee', apron: '#efe3cf', pants: '#4a4a52', shoes: '#5a3a2a' }, angOf('bakeryShop') + .12, 8.3],
  thief: [{ skin: SK[1], hair: '#2a1a12', style: 'cap', hat: '#f2c200', outfit: 'hoodie', shirt: '#f2c200', pants: '#2f3a5a', shoes: '#2a2a30' }, G, 13.5],
  jones: [{ skin: SK[1], hair: '#3a2418', style: 'cap', hat: '#1d2a4a', shirt: '#1d2a4a', pants: '#1d2a4a', shoes: '#111118' }, angOf('townhall') + .22, 8.4],
  okafor: [{ skin: SK[3], hair: '#1a1a22', style: 'short', shirt: '#ffffff', apron: '#e8f2ee', pants: '#3a4a5a', shoes: '#2a2a30' }, angOf('pharmacy') - .05, 8.4],
  pemberton: [{ skin: SK[0], hair: '#9a9a9a', style: 'flatcap', hat: '#3a3a44', mustache: true, shirt: '#5a5a6a', outfit: 'cardigan', pants: '#3a3a44', shoes: '#1a1a20' }, angOf('cafe') + .1, 8.4],
  /* (29/11) les commerçants devant leur porte, en attendant les intérieurs : Mrs Brodie (la poste) et Fiona (les souvenirs) */
  brodie: [{ skin: SK[0], hair: '#cfcac4', style: 'bun', lashes: true, shirt: '#c8322f', outfit: 'cardigan', pants: '#2f3a5a', shoes: '#2a2a30' }, angOf(COUNTRY === 'pl' ? 'milkbar' : COUNTRY === 'mx' ? 'cafe' : COUNTRY === 'it' ? 'bookshop' : 'post') + (COUNTRY === 'pl' ? -.09 : COUNTRY === 'it' ? -.1 /* (08/12) à côté de la table du bar, plus dedans */ : .06), 8.5] /* (04/12) à Wrocław, la poste est devenue le bar mleczny */,
  fiona: [{ skin: SK[0], hair: '#e0b25a', style: 'short', lashes: true, shirt: '#b8322f', outfit: 'dress', pants: '#2a3a2a', shoes: '#3a2a22' }, angOf('bookshop') + .06, 8.5],
  /* (07/12) Wrocław, jour 3 : Babcia, devant sa maison au bout de la rue (en code en attendant le modèle Meshy de la grand-mère au manteau vert) */
  /* (08/12) Édimbourg, chapitre 3 : Mr Crane, le promoteur (en code en attendant un modèle Meshy) ; caché hors de ses scènes */
  ...(COUNTRY === 'gb' ? { crane: [{ skin: SK[0], hair: '#2a2a30', style: 'short', mustache: true, shirt: '#1f2a44', outfit: 'cardigan', scarf: '#b8322f', pants: '#1f2a44', shoes: '#111118' }, angOf('townhall') - .2, 8.4] } : {}),
  ...(COUNTRY === 'pl' ? { babcia: [{ skin: SK[0], hair: '#e8e4dc', style: 'bun', lashes: true, eyes: '#4a6a8a', shirt: '#3f7a5a', outfit: 'cardigan', scarf: '#c8322f', pants: '#5a4a3a', shoes: '#3a2a22' }, angOf('house') + .05, 8.4] } : {})
};
/* (30/11) un étal devant la boutique de souvenirs : les vrais objets en vente, posés sur une table sous un petit auvent ;
   toucher un objet le demande à Fiona (story.js, obj → shopItem) */
{ const a = angOf('bookshop') - .085, [x, z] = spotAt(a, 9.25), st = new THREE.Group(); scene.add(st); st.position.set(x, 0, z); st.rotation.y = a + Math.PI;
  const wood = C('#b98a5a', { roughness: .8 }), dark = C('#7a5a3e'), HIT = new THREE.MeshBasicMaterial({ visible: false });
  mk(rbox(2.3, .1, .78, .04, 2), wood, 0, .82, 0, st); mk(rbox(2.3, .5, .05, .02, 1), C('#2f5f9a'), 0, .6, .38, st);
  [[-1.05, -.32], [1.05, -.32], [-1.05, .32], [1.05, .32]].forEach(([lx, lz]) => mk(rbox(.08, .8, .08, .03, 1), dark, lx, .4, lz, st));
  [-1.05, 1.05].forEach(lx => mk(rbox(.06, 1.25, .06, .02, 1), dark, lx, 1.45, -.36, st));
  for (let k = 0; k < 8; k++) mk(rbox(2.4 / 8 + .01, .05, .9, .02, 1), C(k % 2 ? '#fff8ee' : '#2f6fb3'), -1.2 + 2.4 * (k + .5) / 8, 2.08, -.02, st).rotation.x = .28;
  const put = (key, dx, build) => { const g = item('gift:' + key, st); g.position.set(dx, .87, .05); g.scale.setScalar(1.2); build(g); const h = mk(G_('ghit', () => new THREE.SphereGeometry(.2, 8, 6)), HIT, 0, .1, 0, g); h.userData.noCast = true; };
  put('scarf', -.92, g => { mk(rbox(.34, .07, .24, .03, 1), C('#b8322f'), 0, .035, 0, g); [-.08, .06].forEach(o => mk(rbox(.35, .075, .025, .01, 1), C('#2a3a5a'), 0, .036, o, g)); mk(rbox(.35, .076, .015, .005, 1), C('#f2d27c'), 0, .037, -.01, g); });
  put('flatcap', -.6, g => { mk(sph(.13, 14), C('#7a6248'), 0, .04, -.01, g).scale.set(1, .32, 1.05); mk(rbox(.18, .02, .1, .01, 1), C('#6a5238'), 0, .02, .12, g); });
  put('cap', -.3, g => { mk(sph(.12, 14), C('#2f5f9a'), 0, 0, 0, g).scale.set(1, .75, 1); mk(cyl(.11, .11, .015, 16), C('#2a5288'), 0, .01, .12, g).scale.set(1, 1, .6); mk(sph(.018, 8), C('#2a5288'), 0, .09, 0, g); });
  put('beret', 0, g => { mk(sph(.14, 14), C('#c8322f'), 0, .04, 0, g).scale.set(1, .3, 1); mk(cyl(.012, .012, .04, 6), C('#a8282a'), 0, .09, 0, g); });
  put('tote', .3, g => { mk(rbox(.22, .26, .06, .02, 1), C('#e98aa0'), 0, .13, 0, g); const hd = mk(new THREE.TorusGeometry(.06, .012, 6, 14, Math.PI), C('#d0708a'), 0, .26, 0, g); });
  put('backpack', .62, g => { mk(rbox(.24, .3, .15, .06, 2), C('#2f8f5f'), 0, .15, 0, g); mk(rbox(.17, .12, .05, .03, 1), C('#2a7a52'), 0, .1, .09, g); mk(rbox(.04, .22, .02, .01, 1), C('#24704a'), -.07, .17, -.085, g); });
  put('catfood', .92, g => { [[-.05, 0], [.05, 0], [0, .09]].forEach(([tx, ty]) => { mk(cyl(.045, .045, .08, 14), C('#c9ccd6', { metalness: .4, roughness: .35 }), tx, .04 + ty, 0, g); mk(cyl(.046, .046, .04, 14), C('#e8423a'), tx, .04 + ty, 0, g); }); });
  colliders.push({ x: x + Math.cos(a) * .7, z: z - Math.sin(a) * .7, r: .6 }, { x: x - Math.cos(a) * .7, z: z + Math.sin(a) * .7, r: .6 }); sblob(x, z, 1.4, .5, a);
}
Object.keys(STORY_ACTORS).forEach(id => { const [lk, a, r] = STORY_ACTORS[id], [x, z] = spotAt(a, r); const o = person(id, lk, 'idle', x, z, a + Math.PI); o.story = true; o.home = [x, z, a + Math.PI]; o.grp.visible = id === 'brodie' || id === 'fiona'; });
/* déplacement scénarisé (le voleur qui court, Tom qui arrive) : une liste de points, puis un rappel */
function goStep(o, P, dt) {
  const G2 = o.go, g = o.grp.position, [tx, tz] = G2.pts[G2.i], dx = tx - g.x, dz = tz - g.z, L = Math.hypot(dx, dz);
  if (L < .12) { G2.i++; if (G2.i >= G2.pts.length) { o.go = null; P.legs.forEach(l => { l.rotation.x = 0; }); P.arms.forEach(a => { a.rotation.x = 0; }); if (G2.cb) G2.cb(); } return; }
  const st = Math.min(L, G2.spd * dt); g.x += dx / L * st; g.z += dz / L * st;
  let dr = Math.atan2(dx, dz) - o.grp.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); o.grp.rotation.y += dr * Math.min(1, dt * 10);
  const f = G2.spd > 2.5 ? 13 : 8, s2 = Math.sin(o.t * f); P.legs[0].rotation.x = s2 * .7; P.legs[1].rotation.x = -s2 * .7; P.arms[0].rotation.x = -s2 * .6; P.arms[1].rotation.x = s2 * .6; P.body.position.y = .42 + Math.abs(Math.cos(o.t * f)) * .045;
}
/* la valise rouge du prologue */
const suitcase = new THREE.Group();
mk(rbox(.34, .26, .13, .04, 2), C('#c8352e'), 0, 0, 0, suitcase); mk(rbox(.12, .04, .04, .015, 1), C('#3a2a22'), 0, .15, 0, suitcase);
suitcase.visible = false; suitcase.userData.carried = true; scene.add(suitcase); /* (04/12) « porté » : le personnage 3D ne la cache plus */
function holdSuitcase(who) {
  suitcase.visible = !!who; if (!who) return;
  const g = who === 'me' ? (me && me.g) : (people.find(p => p.id === who) || {}).grp; if (!g) { suitcase.visible = false; return; }
  g.add(suitcase); suitcase.position.set(.3, .3, .02); suitcase.rotation.set(0, Math.PI / 2, 0); suitcase.scale.setScalar(1.45); /* (10/12) plus grande : on la voit enfin à côté du personnage */
}
let locked = false;
/* ---------- ton personnage ---------- */
let me = ACCAM ? makeChar(PVClay.playerLook) : null;
if (me) { me.g.userData.id = 'me'; scene.add(me.g); me.g.traverse(c => { if (c.isMesh && c !== me.P.shadow) c.castShadow = true; }); me.yaw = G + Math.PI; me.ph = 0; me.blinkT = 2; { const [x, z] = S2W(-UMAX + 2.5, 1); me.g.position.set(x, .03, z); } }
/* (29/11) rhabiller le joueur quand il achète un accessoire : on refait le personnage avec le nouveau look, à la même place */
function rewear() {
  if (!me) return; const o = me, n = makeChar(PVClay.playerLook);
  n.g.position.copy(o.g.position); n.g.rotation.copy(o.g.rotation); n.yaw = o.yaw; n.ph = o.ph; n.blinkT = 2; n.g.userData.id = 'me';
  n.g.traverse(c => { if (c.isMesh && c !== n.P.shadow) c.castShadow = true; });
  o.g.children.slice().forEach(c => { if (c.userData && c.userData.carried) n.g.add(c); });
  scene.add(n.g); scene.remove(o.g); me = n; if (meGlb) meGlb.attach(n);
}
const walkers = [];

/* ---------- habitants modelés : bouche en relief et « squelette » automatique ----------
   Les modèles Meshy arrivent sans bouche et sans articulations utilisables. On repère le visage par des rayons
   tirés de face (bout du nez, dessous du menton), on y pose une bouche en pâte qui épouse la joue, et on fabrique
   un petit squelette : tête (pivot au cou) et, si demandé, bras (pivot à l'épaule). La tête suit les mouvements des
   habitants faits en code (regarder le joueur, hocher, pencher), la bouche s'ouvre quand le personnage parle. */
function faceProbe(g) {
  const tmp = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster(), bb = g.boundingBox, H = bb.max.y - bb.min.y;
  tmp.updateMatrixWorld(true);
  /* normale lissée (interpolée entre les sommets) : sur un modèle peu détaillé, la normale de la facette saute
     d'un triangle à l'autre et la bouche posée dessus ondulerait */
  const pa = g.attributes.position, na = g.attributes.normal, T = new THREE.Triangle(), bc = new THREE.Vector3(), nv = [0, 1, 2].map(() => new THREE.Vector3());
  const hit = (x, y) => { rc.set(new THREE.Vector3(x, y, bb.max.z + 1), new THREE.Vector3(0, 0, -1)); const h = rc.intersectObject(tmp)[0]; if (!h) return null;
    let n = h.face.normal.clone();
    if (na) { const f = h.face; T.set(new THREE.Vector3().fromBufferAttribute(pa, f.a), new THREE.Vector3().fromBufferAttribute(pa, f.b), new THREE.Vector3().fromBufferAttribute(pa, f.c)); T.getBarycoord(h.point, bc);
      [f.a, f.b, f.c].forEach((v, k) => nv[k].fromBufferAttribute(na, v)); n = nv[0].multiplyScalar(bc.x).addScaledVector(nv[1], bc.y).addScaledVector(nv[2], bc.z).normalize(); }
    if (n.z < 0) n.negate(); return { p: h.point, n }; };
  return { hit, bb, H };
}
/* géométrie quantifiée (KHR_mesh_quantization, fichiers passés par outils/meshy) : three r128 lit les sommets bruts
   (entiers) côté processeur mais normalisés côté carte graphique ; on les remet en nombres à virgule pour que les rayons
   du visage, les poids et les os parlent tous la même langue */
function glbFloat(g) {
  const DIV = { Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 };
  Object.keys(g.attributes).forEach(k => {
    const a = g.attributes[k], src = a.isInterleavedBufferAttribute ? a.data.array : a.array;
    if (!a.isInterleavedBufferAttribute && !a.normalized && src instanceof Float32Array) return;
    const d = a.normalized ? DIV[src.constructor.name] || 1 : 1, n = a.itemSize, out = new Float32Array(a.count * n), gt = ['getX', 'getY', 'getZ', 'getW'];
    const lo = a.normalized && (d === 127 || d === 32767) ? -1 : -Infinity; /* entiers signés : -32768 vaut -1 */
    for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) out[i * n + c] = Math.max(lo, a[gt[c]](i) / d);
    g.setAttribute(k, new THREE.BufferAttribute(out, n));
  });
}
function rigGlb(mesh, cfg) {
  const g = mesh.geometry; glbFloat(g); g.computeBoundingBox(); g.computeBoundingSphere();
  const F = faceProbe(g), bb = F.bb, H = F.H, y0 = bb.min.y, cx = (bb.min.x + bb.max.x) / 2;
  /* bout du nez = point le plus en avant du visage ; menton = première surface tournée vers le bas sous le nez */
  let noseY = cfg.noseY != null ? y0 + cfg.noseY * H : null, chinY = cfg.chinY != null ? y0 + cfg.chinY * H : null;
  if (noseY == null) { let best = -1e9; for (let f = .5; f < .95; f += .005) { const h = F.hit(cx, y0 + f * H); if (h && h.p.z > best) { best = h.p.z; noseY = h.p.y; } } }
  if (chinY == null) { for (let y = noseY - .06 * H; y > noseY - .4 * H; y -= .004 * H) { const h = F.hit(cx, y); if (h && h.n.y < -.75) { chinY = y; break; } } if (chinY == null) chinY = noseY - .12 * H; }
  const neckY = chinY - .02 * H, mouthY = cfg.mouthY != null ? y0 + cfg.mouthY * H : noseY - (noseY - chinY) * (cfg.mouthK || .45);
  const p = g.attributes.position, n = p.count;
  /* (05/12) mains en moufle : le modèle Meshy de Maya a les doigts écartés (pose en A) ; bras baissés, ils faisaient des griffes.
     Les doigts (au-delà du poignet, |x| > cfg.mitt.x × hauteur) sont rentrés dans le poignet, et une main ronde en pâte,
     de la couleur de la peau lue dans la texture, est accrochée au bras (plus bas, une fois les os créés) */
  let mitt = null;
  if (cfg.mitt) { let m = 0; for (let i = 0; i < n; i++) if (p.getY(i) < y0 + .5 * H) m = Math.max(m, Math.abs(p.getX(i) - cx)); (window.PVMRAW = window.PVMRAW || {})[cfg.url] = +(m / H).toFixed(3); }
  if (cfg.mitt && cfg.mitt.auto) { let m = 0; for (let i = 0; i < n; i++) if (p.getY(i) < y0 + .5 * H) m = Math.max(m, Math.abs(p.getX(i) - cx)); cfg.mitt.x = m / H - (cfg.mitt.len || .081) /* Maya : bout des doigts .316, poignet réglé à la main .235 */; cfg.mitt.auto = 0; window.PVMITT = window.PVMITT || {}; window.PVMITT[cfg.url] = +cfg.mitt.x.toFixed(3); } /* (07/12) poignet trouvé tout seul : bout des doigts (le plus loin en x sous la mi-hauteur) moins une longueur de main */
  if (cfg.mitt) { const MX = cfg.mitt.x * H, MR = (cfg.mitt.r || .032) * H, palm = [new THREE.Vector3(), new THREE.Vector3()], cnt = [0, 0], uvA = g.attributes.uv, near = [-1, -1], nd = [1e9, 1e9];
    for (let i = 0; i < n; i++) { const x = p.getX(i) - cx, ax = Math.abs(x); if (ax > MX && ax < MX + .035 * H && p.getY(i) < y0 + .5 * H) { const k = x > 0 ? 0 : 1; palm[k].x += p.getX(i); palm[k].y += p.getY(i); palm[k].z += p.getZ(i); cnt[k]++; } }
    palm.forEach((c, k) => c.multiplyScalar(1 / Math.max(1, cnt[k])));
    for (let i = 0; i < n; i++) { const x = p.getX(i) - cx, ax = Math.abs(x); if (ax < MX || p.getY(i) > y0 + .5 * H) continue;
      const k = x > 0 ? 0 : 1, c = palm[k], dd = Math.hypot(p.getX(i) - c.x, p.getY(i) - c.y, p.getZ(i) - c.z); if (dd < nd[k]) { nd[k] = dd; near[k] = i; }
      /* tout ce qui dépasse le poignet est rentré au centre de la main ronde (caché dedans) */
      const t = Math.min(1, (ax - MX) / (.008 * H)), w = t * t * (3 - 2 * t), wx = cx + (x > 0 ? 1 : -1) * (MX + MR * .5);
      p.setXYZ(i, p.getX(i) + (wx - p.getX(i)) * w, p.getY(i) + (c.y - p.getY(i)) * w, p.getZ(i) + (c.z - p.getZ(i)) * w); }
    p.needsUpdate = true;
    /* couleur de peau : le pixel de la texture sous le sommet le plus proche du centre de la paume */
    let skin = '#8a5a3c'; try { const im = mesh.material.map && mesh.material.map.image, i = near[0] >= 0 ? near[0] : near[1];
      if (im && uvA && i >= 0) { const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const gx = cv.getContext('2d'); gx.drawImage(im, 0, 0);
        const u = uvA.getX(i), v = uvA.getY(i), d = gx.getImageData(Math.min(im.width - 1, Math.max(0, Math.round(u * im.width))), Math.min(im.height - 1, Math.max(0, Math.round((mesh.material.map.flipY ? 1 - v : v) * im.height))), 1, 1).data;
        skin = '#' + new THREE.Color(d[0] / 255, d[1] / 255, d[2] / 255).convertSRGBToLinear().getHexString(); } } catch (e) { /* */ }
    mitt = { palm, skin, r: (cfg.mitt.r || .032) * H, MX }; }
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* bras : au-delà de la largeur du buste ; « s » écarte la limite sous l'aisselle (bras en A qui s'éloignent du corps :
     le bas du tablier ne doit pas suivre la main) */
  const A = cfg.arms, shX = A ? A.x * H : 0, shY = A ? y0 + A.y * H : 0, axY = A && A.ay != null ? y0 + A.ay * H : shY, axS = A && A.s || 0, axF = (A && A.f || .06) * H;
  /* jambes : l'entrejambe est le premier endroit, en montant depuis le sol, où un rayon tiré de face au milieu touche
     le modèle ; chaque jambe tourne autour d'une hanche placée juste sous l'entrejambe (le haut de la cuisse bouge
     à peine, donc pas de déchirure sous la jupe), avec un fondu des poids sur la hauteur de la cuisse */
  let Lg = null;
  if (cfg.legs) {
    const o = typeof cfg.legs === 'object' ? cfg.legs : {};
    let crY = o.y != null ? y0 + o.y * H : null;
    if (crY == null) for (let f = .03; f < .5; f += .004) { const y = y0 + f * H; if (F.hit(cx, y) || F.hit(cx - .006 * H, y) || F.hit(cx + .006 * H, y)) { if (f > .06) crY = y; break; } }
    if (crY != null) {
      let sx = 0, c = 0; for (let i = 0; i < n; i++) if (p.getY(i) < crY - .05 * H) { sx += Math.abs(p.getX(i) - cx); c++; }
      Lg = { crY, hipY: crY + (o.hip != null ? o.hip : -.01) * H, x: o.x != null ? o.x * H : sx / Math.max(1, c), fade: (o.fade || .05) * H, w: (o.w || .14) * H };
    }
  }
  /* buste : tout ce qui est au-dessus de la taille respire et porte la tête et les bras */
  const waistY = cfg.waist != null ? y0 + cfg.waist * H : Lg ? (Lg.crY + neckY) / 2 : y0 + .45 * H;
  /* poids par os : 0 racine (bassin, jupe), 1 buste, 2 tête, 3-4 bras gauche-droit, 5-6 jambe gauche-droite */
  const hdW = new Float32Array(n), arW = new Float32Array(n), lgW = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = p.getX(i) - cx, y = p.getY(i), ax = Math.abs(x);
    let hd = ss(neckY - .015 * H, neckY + .03 * H, y); if (y < neckY + .06 * H) hd *= 1 - ss(.12 * H, .16 * H, ax);
    let ar = 0; if (A) { const xt = shX + Math.max(0, axY - y) * axS; ar = ss(xt, xt + axF, ax) * (1 - ss(shY, shY + .04 * H, y)) * (1 - hd); }
    let lg = 0; if (Lg) lg = (1 - ss(Lg.crY - Lg.fade, Lg.crY, y)) * (1 - ss(Lg.w, Lg.w + .02 * H, ax)) * (1 - ar);
    hdW[i] = hd; arW[i] = ar; lgW[i] = lg;
  }
  /* lissage des poids d'un sommet à ses voisins : pas de triangle étiré en fil entre le bras (ou la jambe) et le corps */
  /* les sommets doublés le long des coutures de texture (même position, UV différentes) sont lissés ensemble :
     sinon leurs poids divergent et la couture s'ouvre en fente claire quand la jambe ou le bras bouge */
  const cid = new Uint32Array(n), keyOf = {}, q = 1e4 / H;
  for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * q) + ',' + Math.round(p.getY(i) * q) + ',' + Math.round(p.getZ(i) * q); cid[i] = keyOf[k] != null ? keyOf[k] : (keyOf[k] = i); }
  const smooth = (W, its) => { if (!g.index) return; const ix = g.index.array;
    for (let it = 0; it < its; it++) { const acc = new Float32Array(n), cnt = new Uint32Array(n);
      for (let k = 0; k < ix.length; k += 3) for (let e = 0; e < 3; e++) { const v = cid[ix[k + e]]; for (let f = 0; f < 3; f++) acc[v] += W[ix[k + f]]; cnt[v] += 3; }
      for (let v = 0; v < n; v++) { const c = cid[v]; if (cnt[c]) W[v] = Math.min(acc[c] / cnt[c], 1 - hdW[v]); } } };
  if (A) smooth(arW, 4); if (Lg) smooth(lgW, 2);
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = p.getX(i) - cx, y = p.getY(i), hd = hdW[i], ar = Math.min(arW[i], 1 - hd), lg = Math.min(lgW[i], Math.max(0, 1 - hd - ar));
    const rest = Math.max(0, 1 - hd - ar - lg), ch = ss(waistY - .05 * H, waistY + .05 * H, y);
    /* au plus quatre os par sommet : on garde les plus lourds */
    const L = [[0, rest * (1 - ch)], [1, rest * ch], [2, hd], [x > 0 ? 3 : 4, ar], [x > 0 ? 5 : 6, lg]].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const tot = L.reduce((s, q) => s + q[1], 0) || 1;
    L.forEach((q, k) => { si[i * 4 + k] = q[0]; sw[i * 4 + k] = q[1] / tot; });
  }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  /* os : positions dans l'espace du modèle ; tête et bras sont accrochés au buste (ils suivent sa respiration) */
  const root = new THREE.Bone(), chest = new THREE.Bone(), head = new THREE.Bone(), armL = new THREE.Bone(), armR = new THREE.Bone(), legL = new THREE.Bone(), legR = new THREE.Bone();
  const neckP = new THREE.Vector3(cx, neckY, 0), chestP = new THREE.Vector3(cx, waistY, 0);
  chest.position.copy(chestP); head.position.copy(neckP).sub(chestP);
  armL.position.set(shX, shY - waistY, 0); armR.position.set(-shX, shY - waistY, 0);
  const hipY = Lg ? Lg.hipY : y0, hx = Lg ? Lg.x : 0;
  legL.position.set(cx + hx, hipY, 0); legR.position.set(cx - hx, hipY, 0);
  root.add(chest, legL, legR); chest.add(head, armL, armR);
  mesh.material.skinning = true;
  const sk = new THREE.SkinnedMesh(g, mesh.material); sk.position.copy(mesh.position); sk.quaternion.copy(mesh.quaternion); sk.scale.copy(mesh.scale);
  sk.castShadow = mesh.castShadow; sk.receiveShadow = mesh.receiveShadow; sk.add(root); mesh.parent.add(sk); mesh.parent.remove(mesh);
  sk.updateMatrixWorld(true); sk.bind(new THREE.Skeleton([root, chest, head, armL, armR, legL, legR]));
  if (mitt) { const mm = C(mitt.skin, { sss: [.25, .12, .07] }); mm.userData.noCut = true;
    [[armL, mitt.palm[0], 1], [armR, mitt.palm[1], -1]].forEach(([bn, pc, sg]) => { const h = new THREE.Mesh(G_('mittG', () => sph(1, 14)), mm);
      h.scale.set(mitt.r * .85, mitt.r * 1.15, mitt.r * .8); h.position.set(cx + sg * (mitt.MX + mitt.r * .45), pc.y + mitt.r * .45, pc.z).sub(new THREE.Vector3(cx + sg * shX, shY, 0)); bn.add(h); });
  }
  /* bouche : un boudin en sourire qui suit la courbe de la joue, et une bouche ouverte (avec la langue) pour parler */
  const mouth = new THREE.Group(); head.add(mouth); mouth.visible = cfg.mouth !== false; /* mouth: false = pas de bouche ajoutée (28/11 : retirée sur Rosa) */
  const hw = (cfg.mouthW || .034) * H, dep = (cfg.mouthD || .012) * H, lift = .004 * H, lr = (cfg.lipR || .008) * H, pts = [];
  for (let k = 0; k <= 8; k++) { const u = k / 4 - 1, x = cx + u * hw, y = mouthY + dep * u * u, h = F.hit(x, y); if (h) pts.push(h.p.clone().addScaledVector(h.n, lift).sub(neckP)); }
  const lipM = C(cfg.lip || '#7a2e2e', { bumpScale: 0, roughness: .35 }); lipM.userData.noCut = true;
  const smile = pts.length > 3 ? new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, lr, 8, false), lipM) : new THREE.Group();
  mouth.add(smile);
  [pts[0], pts[pts.length - 1]].forEach(q => { if (q) { const cap = new THREE.Mesh(G_('lipCap', () => sph(1, 8)), lipM); cap.scale.setScalar(lr); cap.position.copy(q); mouth.add(cap); } });
  const c0 = F.hit(cx, mouthY + .004 * H), open = new THREE.Group();
  if (c0) { open.position.copy(c0.p).addScaledVector(c0.n, lift * 1.4).sub(neckP); open.lookAt(open.position.clone().add(c0.n)); }
  const hole = new THREE.Mesh(G_('mHole', () => sph(1, 16)), (() => { const m = C('#4a1620', { bumpScale: 0, roughness: .4 }); m.userData.noCut = true; return m; })()); hole.scale.set(.026 * H, .022 * H, .006 * H); open.add(hole);
  const tongue = new THREE.Mesh(G_('mTongue', () => sph(1, 12)), (() => { const m = C('#e0707a', { bumpScale: 0, roughness: .4 }); m.userData.noCut = true; return m; })()); tongue.scale.set(.016 * H, .009 * H, .005 * H); tongue.position.set(0, -.01 * H, .003 * H); open.add(tongue);
  open.scale.set(1, .01, 1); mouth.add(open);
  return { sk, chest, head, armL, armR, legL, legR, smile, open, arms: !!A, legs: !!Lg, info: { H, noseY: (noseY - y0) / H, chinY: (chinY - y0) / H, mouthY: (mouthY - y0) / H, crY: Lg && (Lg.crY - y0) / H, legX: Lg && Lg.x / H, waist: (waistY - y0) / H } };
}

/* ---------- habitants modelés (images Gemini puis Meshy) : remplacent la version en code quand le fichier est là ----------
   Toutes les mesures sont en fraction de la hauteur du modèle (0 = semelles, 1 = haut du chignon).
   noseY / chinY / mouthY seulement si la détection automatique se trompe (mouthY = milieu de la bouche) ; mouthW : demi-largeur,
   mouthD : remontée des coins, lipR : épaisseur, lip : couleur (pour recouvrir la bouche peinte sur la texture, s'il y en a une).
   arms : épaule { x, y } ; sous l'aisselle (ay) la limite bras/corps s'écarte de s par unité de hauteur (bras en A), f = fondu.
   legs : true (entrejambe trouvé tout seul) ou { y: entrejambe, x: écart des hanches, hip: hanche par rapport à l'entrejambe,
   fade: hauteur du fondu de la cuisse, w: largeur max d'une jambe } ; à omettre pour un personnage en robe longue.
   waist : hauteur de la taille (bas du buste qui respire). (l'ancienne Rosa v1 a été supprimée le 30/11) */
const GLB_CHARS = { rosa: { mitt: { auto: 1, r: .028 }, url: 'assets/rosa.glb?v=2', h: 1.42, arms: { x: .12, y: .555, ay: .47, s: .6, f: .04 }, legs: true, waist: .43, mouth: false,
  mouthY: .7115, mouthW: .031, mouthD: .009, lipR: .0055, lip: '#8a4040' },
  /* (29/11) Tom, le boulanger (Meshy, « Clay Chef Mascot ») : toque haute, moustache, bouche peinte sous la moustache ;
     mesures relevées sur un rendu de face et de profil (outils : /tmp/glbv) */
  brodie: { mitt: { auto: 1, r: .028 }, url: 'assets/brodie.glb?v=1', h: 1.55, arms: { x: .14, y: .54, ay: .47, s: .6, f: .04 }, legs: true, waist: .26, mouth: false, noseY: .75, chinY: .64, mouthY: .70 }, /* (07/12) Meshy */
  pemberton: { mitt: { auto: 1, r: .03 }, url: 'assets/pemberton.glb?v=1', h: 1.6, arms: { x: .15, y: .54, ay: .47, s: .6, f: .04 }, legs: true, waist: .28, mouth: false, noseY: .76, chinY: .65, mouthY: .715 }, /* (07/12) Meshy */
  jones: { mitt: { auto: 1, r: .03 }, url: 'assets/jones.glb?v=1', h: 1.68, arms: { x: .15, y: .54, ay: .47, s: .6, f: .04 }, legs: true, waist: .28, mouth: false, noseY: .76, chinY: .65, mouthY: .715 }, /* (07/12) Meshy */
  thief: { mitt: { auto: 1, r: .03 }, url: 'assets/thief.glb?v=1', h: 1.5, arms: { x: .15, y: .54, ay: .47, s: .6, f: .04 }, legs: true, waist: .28, mouth: false, noseY: .76, chinY: .65, mouthY: .715 }, /* (07/12) Meshy */
  fiona: { mitt: { auto: 1, r: .028 }, url: 'assets/fiona.glb?v=1', h: 1.52, arms: { x: .14, y: .54, ay: .47, s: .6, f: .04 }, legs: true, waist: .26, mouth: false, noseY: .76, chinY: .65, mouthY: .715 }, /* (07/12) Meshy */
  sam: { mitt: { auto: 1, r: .03 }, url: 'assets/sam.glb?v=1', h: 1.6, arms: { x: .16, y: .54, ay: .47, s: .6, f: .04 }, legs: true, waist: .32, mouth: false, noseY: .76, chinY: .65, mouthY: .715 }, /* (07/12) Meshy, image Gemini dans outils/meshy/images */
  tom: { mitt: { auto: 1, r: .03 }, url: 'assets/tom.glb?v=1', h: 1.62, arms: { x: .16, y: .53, ay: .47, s: .6, f: .04 }, legs: true, waist: .41, mouth: false, noseY: .755, chinY: .645, mouthY: .705 },
  /* (30/11) le joueur (Meshy, « Clay Hoodie Boy ») : sweat moutarde, jean, baskets blanches ; bouche peinte */
  player: { mitt: { auto: 1, r: .03 }, url: 'assets/player.glb?v=1', h: 1.55, arms: { x: .15, y: .56, ay: .46, s: .6, f: .04 }, legs: true, waist: .40, mouth: false, noseY: .785, chinY: .66, mouthY: .733 },
  /* (30/11) Maya (Meshy, « Mint Hoodie Friend ») : sweat menthe, chignon de boucles (d'où un visage plus bas) ; mesures relevées sur le profil du modèle */
  /* (30/11) Mr Okafor (« Smiling Clay Doctor », blouse blanche) et Leo (« Grandpa Claymore », casquette et moustache) */
  okafor: { mitt: { auto: 1, r: .03 }, url: 'assets/okafor.glb?v=1', h: 1.64, arms: { x: .15, y: .56, ay: .47, s: .6, f: .04 }, legs: true, waist: .40, mouth: false, noseY: .80, chinY: .70, mouthY: .745 },
  leo: { mitt: { auto: 1, r: .03 }, url: 'assets/leo.glb?v=1', h: 1.52, arms: { x: .15, y: .56, ay: .47, s: .6, f: .04 }, legs: true, waist: .38, mouth: false, noseY: .77, chinY: .69, mouthY: .725 },
  maya: { url: 'assets/maya.glb?v=1', h: 1.6, mitt: { x: .235, r: .03 }, arms: { x: .145, y: .49, ay: .43, s: .6, f: .04 }, legs: true, waist: .34, mouth: false, noseY: .685, chinY: .62, mouthY: .648 } };
/* partagé avec la boulangerie (scene.js) : le même squelette automatique et la même matière */
const glbMat = mt => { mt.metalness = 0; mt.roughness = .58; mt.envMapIntensity = .6; if (mt.map) mt.map.anisotropy = 4; mt.userData.noCut = true; mt.userData.charFill = true; PVClay.apply(mt, .012, [.2, .1, .05]); };
/* distance à la fontaine (centre de la place), pour le son de l'eau (app.js) */
window.PVTownDist = () => { try { return Math.hypot(pos.x, pos.z); } catch (e) { return 8; } };
window.PVGlb = { rig: (mesh, cfg) => rigGlb(mesh, cfg), mat: glbMat, cfg: id => GLB_CHARS[id] };
/* (30/11) le joueur modelé : le personnage fait en code reste dessous, invisible, et continue d'être animé (PVClay.walk) ;
   le modèle recopie ses jambes, ses bras et sa tête. Les accessoires achetés (marqués « wear » dans clay.js) sont repris du
   personnage en code et posés sur la tête et le buste du modèle. ?glb=0 : l'ancien personnage. */
/* un modèle du joueur par scène (la place, la boulangerie) : PVGlb.player(prêt) charge le GLB et rend { attach(c), anim(c, dt, t, spd) } */
const underOf = (m, root) => { for (let q = m; q; q = q.parent) if (q === root) return true; return false; };
const carriedOf = m => { for (let q = m; q; q = q.parent) if (q.userData && q.userData.carried) return true; return false; };
/* (30/11) les personnages en code qui ont un modèle Meshy ne se montrent plus jamais pendant le chargement (on voyait l'ancien, puis le nouveau) :
   cachés tout de suite, rendus seulement si le modèle ne vient pas (fichier absent, ou plus de 8 s) */
const GLB_ON = !!THREE.GLTFLoader && !/[?&]glb=0/.test(location.search);
function hideCode(c, keep) { c.g.traverse(m => { if (m.isMesh && m !== c.P.shadow && m !== keep && m.userData.preHide === undefined) { m.userData.preHide = m.visible; m.visible = false; } }); }
function showCode(c) { c.g.traverse(m => { if (m.isMesh && m.userData.preHide !== undefined) { m.visible = m.userData.preHide; delete m.userData.preHide; } }); }
window.PVGlb.hideCode = hideCode; window.PVGlb.showCode = showCode; window.PVGlb.on = GLB_ON;
function makeGlbPlayer(onReady, onFail, opt) {
  /* (11/12) opt = { id, vari } : un autre modèle (recoloré) animé de la même façon, pour les clients de la boulangerie */
  const gid = (opt && opt.id) || 'player', vari = opt && opt.vari;
  const inst = { rg: null };
  inst.attach = c => {
    if (!inst.rg || !c) return;
    const { w, hc, bc } = inst;
    [hc, bc].forEach(k => k.children.slice().forEach(x => k.remove(x)));
    c.g.add(w); c.g.updateMatrixWorld(true);
    const ih = c.P.head.matrixWorld.clone().invert(), ib = c.P.body.matrixWorld.clone().invert(), wear = [];
    c.g.traverse(m => { if (!m.isMesh || underOf(m, w)) return; if (m.userData.preHide !== undefined) { if (m.userData.wear || carriedOf(m)) m.visible = m.userData.preHide; delete m.userData.preHide; } if (m.userData.wear) wear.push(m); else if (m !== c.P.shadow && !carriedOf(m)) { m.visible = false; m.castShadow = false; } });
    wear.forEach(m => { const inH = underOf(m, c.P.head), rel = new THREE.Matrix4().multiplyMatrices(inH ? ih : ib, m.matrixWorld); rel.decompose(m.position, m.quaternion, m.scale); (inH ? hc : bc).add(m); m.castShadow = true; });
  };
  inst.anim = (c, dt, t, spd) => {
    const rg = inst.rg, P = c.P, w = Math.min(1, spd / 2.2), br = Math.sin(t * 2.1) * .014, cl = (v, m) => Math.max(-m, Math.min(m, v)), ph = c.ph || 0;
    rg.chest.scale.set(1 + br * .35, 1 + br * .8, 1 + br * .5); rg.head.scale.set(1 / rg.chest.scale.x, 1 / rg.chest.scale.y, 1 / rg.chest.scale.z);
    rg.chest.rotation.set(w * .05, Math.sin(ph) * w * .07, 0);
    rg.head.rotation.set(cl(P.head.rotation.x * .9, .3), cl(P.head.rotation.y * .8, .45), cl(P.head.rotation.z, .2));
    /* jambes : le pas (atténué), ou assis (le personnage en code plie les jambes à −1,45) */
    if (rg.legs) [[rg.legL, P.legs[1]], [rg.legR, P.legs[0]]].forEach(([b, l]) => { const x = l.rotation.x; b.rotation.x = Math.abs(x) > 1 ? cl(x * .95, 1.6) : cl(x * .75, .6); });
    /* bras baissés (le modèle est livré en A), qui balancent franchement à l'opposé des jambes ; à l'arrêt, les mains bougent un peu
       (petit balancement, et de temps en temps on se frotte les mains ou on les met derrière le dos) */
    const idle = 1 - w, fid = Math.max(0, Math.sin(t * .37 + 1.1)) ** 6, beh = Math.max(0, Math.sin(t * .23 + 4)) ** 8;
    if (rg.arms) {
      /* (30/11) à l'arrêt, bras plus près du corps et un peu en avant, qui respirent (ils restaient écartés, raides) ; en marche, un peu plus écartés pour balancer */
      const dn = (inst.dn || .46) + idle * (inst.dnIdle || .26) + Math.sin(t * 2.1) * .025 * idle + Math.sin(t * 1.3) * .015, sx = Math.sin(t * 1.1) * .06 * idle, fw = -.07 * idle;
      rg.armL.rotation.set(cl(P.arms[1].rotation.x * 1.05, .7) + sx + fw - idle * (fid * .55 - beh * .45), Math.sin(t * .9) * .05 * idle, -dn + idle * (fid * .22 + beh * .1));
      rg.armR.rotation.set(cl(P.arms[0].rotation.x * 1.05, .7) - sx + fw - idle * (fid * .55 - beh * .45), -Math.sin(t * .9 + 1) * .05 * idle, dn - idle * (fid * .22 + beh * .1));
    }
    inst.w.position.y = w * Math.abs(Math.sin(ph)) * .025; inst.w.rotation.x = 0;
    /* (30/11) gestes : « coucou » (main levée qui s'agite) en début de discussion, et accroupi pour caresser le chat */
    const G = inst.gest; if (G && G.t > 0) {
      G.t -= dt; const e = Math.min(1, G.t / .35, (G.d - G.t) / .35);
      if (G.k === 'wave' && rg.arms) { rg.armR.rotation.x += (-.35 - rg.armR.rotation.x) * e; rg.armR.rotation.z += (-2.35 + Math.sin(t * 13) * .28 - rg.armR.rotation.z) * e; rg.head.rotation.z += .08 * e; }
      if (G.k === 'sit') { inst.w.position.y = -.22 * e; if (rg.legs) { rg.legL.rotation.x = rg.legR.rotation.x = -1.45 * e; } if (rg.arms) { rg.armR.rotation.x += -.5 * e; rg.armL.rotation.x += -.5 * e; } }
      if (G.k === 'pet') {
        inst.w.position.y = -.42 * e; inst.w.rotation.x = .12 * e; rg.chest.rotation.x += .45 * e; rg.head.rotation.x += .25 * e;
        if (rg.legs) { rg.legL.rotation.x = -1.2 * e; rg.legR.rotation.x = -.35 * e; }
        if (rg.arms) { rg.armR.rotation.x += (-1.05 + Math.sin(t * 7) * .18 - rg.armR.rotation.x) * e; rg.armR.rotation.z += (.15 - rg.armR.rotation.z) * e; }
      }
      /* (01/12) au téléphone dans la cabine : main droite à l'oreille, combiné noir, tête penchée vers lui */
      if (G.k === 'phone') {
        if (rg.arms) { rg.armR.rotation.x += (-.3 - rg.armR.rotation.x) * e; rg.armR.rotation.z += (-2.2 - rg.armR.rotation.z) * e; }
        rg.head.rotation.z += .12 * e;
        if (!inst.hs) { const cf = GLB_CHARS.player, hr = (1 - cf.chinY) / 2 * cf.h * 1.12, hy = (cf.chinY + 1) / 2 * cf.h; inst.hs = new THREE.Mesh(rbox(.07, .24, .08, .03, 2), C('#26232b', { roughness: .5 })); inst.hs.position.set(-hr * 1.02, hy - hr * .15, hr * .12); inst.hs.rotation.z = .25; inst.hs.castShadow = true; inst.w.add(inst.hs); }
        inst.hs.visible = e > .45;
      } else if (inst.hs) inst.hs.visible = false;
      if (G.t <= 0) { inst.gest = null; if (inst.hs) inst.hs.visible = false; }
    }
  };
  inst.gesture = (k, d) => { inst.gest = { k, t: d, d }; };
  if (!THREE.GLTFLoader || /[?&]glb=0/.test(location.search)) return inst;
  qLoad(GLB_CHARS[gid].url, gl => {
    try {
      const cfg = GLB_CHARS[gid], m = gl.scene, box = new THREE.Box3().setFromObject(m), sz = box.getSize(new THREE.Vector3()), s = cfg.h / sz.y;
      m.scale.setScalar(s); m.position.set(-(box.min.x + box.max.x) / 2 * s, -box.min.y * s, -(box.min.z + box.max.z) / 2 * s);
      let mesh = null; m.traverse(x => { if (!x.isMesh) return; if (!mesh) mesh = x; x.castShadow = true; x.receiveShadow = true; if (vari) [].concat(vari).forEach(v => recolorMap(x.material, v)); glbMat(x.material); });
      const w = new THREE.Group(); w.add(m); w.userData.glbPlayer = gid === 'player';
      const rg = rigGlb(mesh, cfg); w.updateMatrixWorld(true);
      /* repères des accessoires : la tête du personnage en code (rayon .3) posée sur celle du modèle, son buste (écharpe à .56) au cou du modèle */
      const hc = new THREE.Group(), bc = new THREE.Group(); rg.head.add(hc); rg.chest.add(bc);
      const put = (k, bone, wy, ks) => { const q = new THREE.Vector3(0, wy, 0); w.localToWorld(q); bone.worldToLocal(q); k.position.copy(q); k.scale.setScalar(ks / s); };
      const kh = (1 - cfg.chinY) / 2 * cfg.h * 1.12 / .3, kb = .85;
      put(hc, rg.head, (cfg.chinY + 1) / 2 * cfg.h - .01, kh); put(bc, rg.chest, cfg.chinY * cfg.h - .02 - .56 * kb, kb);
      Object.assign(inst, { w, rg, hc, bc }); if (onReady) onReady(inst);
    } catch (e) { console.warn('joueur', e); inst.rg = null; if (onFail) onFail(); }
  }, undefined, () => { if (onFail) onFail(); }, gid !== 'player');
  return inst;
}
window.PVGlb.player = makeGlbPlayer;

/* ---------- (30/11) place en ligne (essai, ?enligne) : les autres joueurs ----------
   Chaque joueur est un personnage en code (pour l'animation) habillé du modèle Meshy du joueur, comme toi ; son nom et
   ses bulles flottent au-dessus de lui (éléments de la page, placés à chaque image). app.js reçoit les messages et appelle town.net. */
const NET = new Map(), _nv = new THREE.Vector3(); let netBox = null, meLab = null;
function netLab(name) {
  if (!netBox) { netBox = document.createElement('div'); netBox.id = 'netLabs'; document.body.appendChild(netBox); }
  const lab = document.createElement('div'); lab.className = 'netLab' + (name ? '' : ' me'); lab.innerHTML = '<span class="netSay hidden"></span><b></b>'; lab.querySelector('b').textContent = name || ''; netBox.appendChild(lab); return lab;
}
function netAdd(id, info) {
  info = info || {}; const old = NET.get(id); if (old) { if (info.name) old.lab.querySelector('b').textContent = info.name; return old; }
  const c = makeChar(PVClay.playerLook); c.yaw = 0; scene.add(c.g);
  const x = info.x || 0, z = info.z || 0, o = { id, c, lab: netLab(info.name || '?'), x, z, tx: x, tz: z, ry: 0, sayT: 0, glb: null };
  c.g.position.set(x, .03, z);
  if (GLB_ON) { hideCode(c); o.glb = makeGlbPlayer(i => i.attach(c), () => showCode(c)); }
  NET.set(id, o); return o;
}
function netMove(id, x, z, ry) { const o = NET.get(id) || netAdd(id, { x, z }); o.tx = x; o.tz = z; o.ry = ry; if (Math.hypot(o.x - x, o.z - z) > 12) { o.x = x; o.z = z; } }
function sayOn(lab, txt, tr) { const s = lab.querySelector('.netSay'); s.textContent = ''; s.appendChild(document.createTextNode(txt)); if (tr) { const sm = document.createElement('small'); sm.textContent = tr; s.appendChild(sm); } s.classList.remove('hidden'); }
function netSay(id, txt, tr) { const o = NET.get(id); if (!o) return; sayOn(o.lab, txt, tr); o.sayT = 5.5; }
function netGest(id, k) { const o = NET.get(id); if (o && o.glb && o.glb.rg) o.glb.gesture(k, 1.6); }
function netDel(id) { const o = NET.get(id); if (!o) return; scene.remove(o.c.g); o.lab.remove(); NET.delete(id); }
function netSayMe(txt, tr) { if (!meLab) { meLab = netLab(''); meLab.t = 0; } sayOn(meLab, txt, tr); meLab.t = 5.5; }
function placeLab(lab, x, z, y, r) {
  _nv.set(x, y, z); _nv.y -= bendDrop(x, z); _nv.project(cam);
  const vis = _nv.z < 1 && _nv.z > -1 && Math.abs(_nv.x) < 1.15 && Math.abs(_nv.y) < 1.15;
  lab.style.display = vis ? '' : 'none'; if (vis) lab.style.transform = 'translate(' + ((_nv.x + 1) / 2 * r.width + r.left).toFixed(1) + 'px,' + ((1 - _nv.y) / 2 * r.height + r.top).toFixed(1) + 'px) translate(-50%,-100%)';
}
function updNet(dt, t) {
  if (!netBox) return;
  const r = cvRect();
  NET.forEach(o => {
    const k = 1 - Math.exp(-dt * 6), ox = o.x, oz = o.z; o.x += (o.tx - o.x) * k; o.z += (o.tz - o.z) * k;
    const spd = Math.hypot(o.x - ox, o.z - oz) / Math.max(dt, 1e-3); o.c.g.position.set(o.x, .03, o.z);
    PVClay.walk(o.c, dt, t, spd > .3 ? spd : 0, spd > .3 ? Math.atan2(o.x - ox, o.z - oz) : o.ry);
    if (o.glb && o.glb.rg && o.glb.w.parent === o.c.g) o.glb.anim(o.c, dt, t, spd > .3 ? spd : 0);
    if (o.sayT > 0) { o.sayT -= dt; if (o.sayT <= 0) o.lab.querySelector('.netSay').classList.add('hidden'); }
    placeLab(o.lab, o.x, o.z, 1.9, r);
  });
  if (meLab) { if (meLab.t > 0) { meLab.t -= dt; if (meLab.t <= 0) meLab.querySelector('.netSay').classList.add('hidden'); } placeLab(meLab, pos.x, pos.z, 1.9, r); }
}
const netApi = { add: netAdd, move: netMove, say: netSay, gest: netGest, del: netDel, sayMe: netSayMe, ids: () => [...NET.keys()],
  me: () => ({ x: pos.x, z: pos.z, r: me ? me.yaw : yaw }), wave: () => { if (meGlb && meGlb.rg) meGlb.gesture('wave', 1.6); } };
/* (30/11) objets modelés (Meshy) : le groupe fait en code reste (étiquette, collisions, toucher) mais il est caché ;
   le modèle prend sa place et sa taille (même hauteur, même axe long, posé au même endroit) */
const propMat = mt => { mt.metalness = 0; mt.roughness = .6; mt.envMapIntensity = .6; if (mt.map) mt.map.anisotropy = 4; PVClay.apply(mt, .01, [.2, .1, .05]); if (ACCAM) PVClay.bendify(mt); };
/* (01/12) porte découpée dans le modèle Meshy (la cabine) : les triangles de la face avant, entre les montants et sous le bandeau,
   deviennent un morceau à part qui pivote sur sa charnière ; l'intérieur se voit (matière double face). o : z (part de la profondeur
   devant le centre), x (demi-largeur de la porte, en part de la largeur), y0-y1 (hauteur, en part), side (1 : charnière en +x) */
function splitDoor(m, o, group) {
  m.updateMatrixWorld(true); const meshes = [], inv = m.matrixWorld.clone().invert(); m.traverse(x => { if (x.isMesh) meshes.push(x); });
  meshes.forEach(mesh => {
    const g = mesh.geometry.clone(); glbFloat(g); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld));
    const P = g.attributes.position; if (!g.index) { const a = []; for (let i = 0; i < P.count; i++) a.push(i); g.setIndex(a); }
    g.computeBoundingBox(); const bb = g.boundingBox, sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    const ix = g.index.array, keep = [], door = [];
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i], b = ix[i + 1], d = ix[i + 2], x = (P.getX(a) + P.getX(b) + P.getX(d)) / 3, y = (P.getY(a) + P.getY(b) + P.getY(d)) / 3, z = (P.getZ(a) + P.getZ(b) + P.getZ(d)) / 3, ny = (y - bb.min.y) / sz.y;
      (z - c.z > o.z * sz.z && Math.abs(x - c.x) < o.x * sz.x && ny > o.y0 && ny < o.y1 ? door : keep).push(a, b, d);
    }
    if (!door.length) return;
    const mat = mesh.material.clone(); mat.side = THREE.DoubleSide;
    const g1 = g.clone(); g1.setIndex(keep); const g2 = g.clone(); g2.setIndex(door);
    const hx = c.x + o.side * o.x * sz.x, piv = new THREE.Group(), dm = new THREE.Mesh(g2, mat);
    piv.position.set(hx, 0, bb.max.z); dm.position.set(-hx, 0, -bb.max.z); piv.add(dm);
    mesh.parent.remove(mesh); m.add(new THREE.Mesh(g1, mat), piv);
    group.userData.door = { piv, a: 0, to: 0, sign: o.side };
  });
}
function glbProp(group, url, opt) {
  opt = opt || {}; if (!group || !THREE.GLTFLoader || /[?&]glb=0/.test(location.search)) return;
  /* (30/11) la boîte de l'objet en code est mesurée tout de suite, et ses morceaux sont cachés tout de suite : sinon le grand
     regroupement du décor (bigBake) les emportait avant l'arrivée du modèle (cabine aux proportions bizarres, étiquette disparue) */
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), tb = new THREE.Box3(), old = [], hid = [];
  group.traverse(o => { if (o.isMesh && o.visible && o.material && o.material.visible !== false) { o.geometry.computeBoundingBox(); tb.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld))); } });
  group.children.forEach(ch => old.push(ch));
  group.traverse(o => { if (o.isMesh && o.visible) { o.visible = false; hid.push(o); } });
  qLoad(url, gl => {
    try {
      const m = gl.scene, w = new THREE.Group(), r0 = new THREE.Group(); r0.add(m); w.add(r0);
      if (opt.door) splitDoor(m, opt.door, group);
      let mb = new THREE.Box3().setFromObject(m); const ms = mb.getSize(new THREE.Vector3()), ts = tb.getSize(new THREE.Vector3());
      r0.rotation.y = opt.rot != null ? opt.rot : ((ts.x > ts.z) !== (ms.x > ms.z) ? Math.PI / 2 : 0);
      /* (30/11) face : direction du monde vers laquelle doit regarder l'avant du modèle (+z), une fois la rue déroulée */
      if (opt.face) { const q = new THREE.Quaternion(); group.getWorldQuaternion(q); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q); r0.rotation.y = Math.atan2(opt.face[0], opt.face[1]) - Math.atan2(f.x, f.z); }
      r0.updateMatrixWorld(true); mb = new THREE.Box3().setFromObject(r0);
      const sz = mb.getSize(new THREE.Vector3()), k = (opt.h || ts.y) / sz.y, c = mb.getCenter(new THREE.Vector3());
      r0.scale.setScalar(k); r0.position.set(-c.x * k, -mb.min.y * k, -c.z * k);
      w.position.set((tb.min.x + tb.max.x) / 2, tb.min.y, (tb.min.z + tb.max.z) / 2);
      m.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; if (opt.noCut) x.userData.noCut = true; propMat(x.material); } });
      old.forEach(ch => { ch.visible = false; }); group.add(w); group.userData.box = null; group.userData.glb = true;
    } catch (e) { console.warn('objet', url, e); hid.forEach(o => { o.visible = true; }); }
  }, undefined, () => { hid.forEach(o => { o.visible = true; }); /* modèle absent : l'objet en code revient */ });
}
/* le chat modelé : un petit squelette fait ici (le rigging de Meshy est pour les personnages à deux jambes) :
   la tête (avant et haut du corps) et la queue (arrière et haut) ; le reste suit la racine */
function rigCat(mesh) {
  const g = mesh.geometry; glbFloat(g); g.computeBoundingBox();
  const bb = g.boundingBox, H = bb.max.y - bb.min.y, Lz = bb.max.z - bb.min.z, cx = (bb.min.x + bb.max.x) / 2, p = g.attributes.position, n = p.count;
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* (30/11) quatre pattes : on trouve le centre de chaque patte au ras du sol (avant = côté tête, +z), puis chaque patte tourne autour
     de son épaule ou de sa hanche ; le poids s'éteint en montant vers le ventre et loin du centre de la patte (pas de déchirure au milieu) */
  const LC = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], q = (x, nz) => (nz > .5 ? 0 : 2) + (x > cx ? 1 : 0);
  for (let i = 0; i < n; i++) { const ny = (p.getY(i) - bb.min.y) / H; if (ny > .1) continue; const k = q(p.getX(i), (p.getZ(i) - bb.min.z) / Lz); LC[k][0] += p.getX(i); LC[k][1] += p.getZ(i); LC[k][2]++; }
  LC.forEach(c => { if (c[2]) { c[0] /= c[2]; c[1] /= c[2]; } });
  const legR = .1 * H, hipY = bb.min.y + .27 * H;
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), z = p.getZ(i), ny = (p.getY(i) - bb.min.y) / H, nz = (z - bb.min.z) / Lz;
    const wh = sm(.56, .66, nz) * sm(.36, .46, ny), wt = (1 - sm(.2, .3, nz)) * sm(.46, .56, ny);
    const a = Math.min(1, wh), b = Math.min(1 - a, wt);
    const k = q(x, nz), lc = LC[k], dl = Math.hypot(x - lc[0], z - lc[1]), wl = lc[2] ? Math.min(1 - a - b, (1 - sm(.15, .27, ny)) * (1 - sm(legR, legR * 1.7, dl))) : 0;
    si[i * 4] = 0; si[i * 4 + 1] = 1; si[i * 4 + 2] = 2; si[i * 4 + 3] = 3 + k; sw[i * 4] = 1 - a - b - wl; sw[i * 4 + 1] = a; sw[i * 4 + 2] = b; sw[i * 4 + 3] = wl;
  }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const root = new THREE.Bone(), head = new THREE.Bone(), tail = new THREE.Bone(), legs = LC.map(c => { const l = new THREE.Bone(); l.position.set(c[0], hipY, c[1]); return l; });
  head.position.set(cx, bb.min.y + .5 * H, bb.min.z + .6 * Lz); tail.position.set(cx, bb.min.y + .5 * H, bb.min.z + .24 * Lz); root.add(head, tail, ...legs);
  mesh.material.skinning = true;
  const sk = new THREE.SkinnedMesh(g, mesh.material); sk.position.copy(mesh.position); sk.quaternion.copy(mesh.quaternion); sk.scale.copy(mesh.scale);
  sk.add(root); mesh.parent.add(sk); mesh.parent.remove(mesh); sk.updateMatrixWorld(true); sk.bind(new THREE.Skeleton([root, head, tail, ...legs]));
  return { sk, root, head, tail, legs };
}
/* teinte par chat : le gris tigré de Meshy pour le premier, plus sombre pour le deuxième, roux pour le troisième */
const CAT_TINT = { cat1: '#ffffff', cat2: '#6d6a76', cat3: '#ffc28a' };
function glbCat(c) {
  if (!THREE.GLTFLoader || /[?&]glb=0/.test(location.search)) return;
  qLoad('assets/cat.glb?v=1', gl => {
    try {
      const m = gl.scene, box = new THREE.Box3().setFromObject(m), sz = box.getSize(new THREE.Vector3()), k = .62 / sz.y;
      let mesh = null; m.traverse(x => { if (!x.isMesh) return; if (!mesh) mesh = x; x.material = x.material.clone(); x.material.color.set(CAT_TINT[c.id] || '#ffffff'); x.castShadow = true; x.receiveShadow = true; propMat(x.material); });
      m.scale.setScalar(k); m.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k);
      const w = new THREE.Group(); w.rotation.y = Math.PI; /* le modèle regarde vers +z, le chat en code vers −z */ w.add(m);
      const rg = rigCat(mesh);
      c.g.children.forEach(ch => { if (ch !== c.hit) ch.visible = false; }); c.g.add(w); c.glb = { w, rg };
    } catch (e) { console.warn('chat', e); }
  }, undefined, () => {});
}
const meGlb = me ? makeGlbPlayer(i => i.attach(me), () => showCode(me)) : null;
if (meGlb && GLB_ON) { hideCode(me); setTimeout(() => { if (!meGlb.rg) showCode(me); }, 8000); }
/* chargés juste après la première image (la version en code s'affiche d'abord) : le décodage et le « squelette »
   automatique (~0,1 à 0,3 s) ne retardent plus l'apparition de la ville */
/* (30/11) variations sans nouveau modèle Meshy : les passants reprennent le modèle de Maya, avec une autre couleur de sweat
   (les pixels verts menthe changent de teinte) et une autre couleur de peau (les pixels de peau s'éclaircissent) */
const GLB_VARS = COUNTRY === 'pl' /* (07/12) Wrocław : passants à la peau claire et aux cheveux châtains */ ? [{ base: 'maya', from: [120, 190], hue: 205, skin: 3, hair: true }, { base: 'maya', from: [120, 190], hue: 330, skin: 3.4, hair: true }, { base: 'maya', from: [120, 190], hue: 265, skin: 2.7, hair: true }] : [{ base: 'maya', from: [120, 190], hue: 205, skin: 1.45 }, { base: 'maya', from: [120, 190], hue: 330, skin: 1.9, hair: true /* (30/11) cheveux châtain foncé : en noir, c'était trop dur avec la peau claire */ }, { base: 'maya', from: [120, 190], hue: 265, skin: 1 }];
function recolorMap(mt, v) {
  const img = mt.map && mt.map.image; if (!img || !img.width) return;
  try {
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
    const id = cx.getImageData(0, 0, cv.width, cv.height), a = id.data;
    if (v.skinTo) { let sum = 0, n = 0; for (let i = 0; i < a.length; i += 16) { const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn + 1e-6; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; const sa = mx > 0 ? d / mx : 0; if (h >= 10 && h <= 40 && sa > .2 && sa < .75 && mx > .12 && mx < .95) { sum += mx; n++; } }
      v = Object.assign({}, v, { skin: n ? Math.max(1, Math.min(4, v.skinTo / (sum / n))) : 1 }); }
    /* (14/12) sans « skin » donné, la peau ne change pas (avant : val × undefined = visage tout noir, ex. Jack à la boulangerie) */
    if (v.skin == null) v = Object.assign({}, v, { skin: 1 });
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn + 1e-6;
      let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360;
      let s = mx > 0 ? d / mx : 0, val = mx; const cloth = h >= v.from[0] && h <= v.from[1] && s > .18 && val > .25;
      if (v.red) { if (!((h < 18 || h > 340) && s > (v.redS || .35) && val > .3)) continue; h = v.hue; if (v.keepV) { s = Math.min(1, s * v.sat); val = Math.min(1, val * v.light); } else { s = Math.min(1, v.sat * 1.1); val = Math.min(1, v.light * 1.08 + .04); } }
      else if (cloth) { h = v.hue; if (v.clothS) s = Math.max(s, v.clothS); } else if (v.skin !== 1 && h >= 10 && h <= 40 && s > .2 && s < .75 && val > .12 && val < .95) { val = Math.min(1, val * v.skin); if (v.skin > 1) s /= Math.pow(v.skin, .6); }
      else if (v.hairC && val < .2) { h = v.hairC[0]; s = v.hairC[1]; val = v.hairC[2] + val * v.hairC[3]; }
      else if (v.hair && val < .2) { h = 22; s = .62; val = .2 + val * .6; } else continue;
      const c = val * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = val - c, k = Math.floor(h / 60) % 6;
      const rgb = k === 0 ? [c, x, 0] : k === 1 ? [x, c, 0] : k === 2 ? [0, c, x] : k === 3 ? [0, x, c] : k === 4 ? [x, 0, c] : [c, 0, x];
      a[i] = (rgb[0] + m) * 255; a[i + 1] = (rgb[1] + m) * 255; a[i + 2] = (rgb[2] + m) * 255;
    }
    cx.putImageData(id, 0, 0);
    const t = new THREE.CanvasTexture(cv); t.flipY = mt.map.flipY; t.encoding = mt.map.encoding; t.wrapS = mt.map.wrapS; t.wrapT = mt.map.wrapT; t.anisotropy = mt.map.anisotropy;
    mt.map = t; mt.needsUpdate = true;
  } catch (e) { console.warn('variante', e); }
}
let glbAsked = false;
/* (07/12) en attendant son modèle Meshy, Fiona reprend celui de Maya : sweat rouge, cheveux blonds, peau claire (même style que les autres, sans crédit) */
const GLB_CLONES = {}; /* (07/12) Fiona a maintenant son modèle Meshy */
if (GLB_ON) people.filter(o => GLB_CHARS[o.id] || GLB_CLONES[o.id] || o.id === 'passerby').forEach(o => { hideCode(o.c); setTimeout(() => { if (!o.glb) showCode(o.c); }, 8000); });
function loadGlbChars() {
if (glbAsked) return; glbAsked = true;
if (THREE.GLTFLoader && !/[?&]glb=0/.test(location.search)) {
  const ld = new THREE.GLTFLoader();
  /* (07/12) Wrocław : Maya, Rosa et Mr Okafor ont la peau claire (texture éclaircie jusqu'à une valeur cible, cheveux noirs passés en châtain) */
  const PL_LIGHT = COUNTRY === 'pl' ? { maya: { from: [-1, -1], hue: 0, skinTo: .86, hair: true }, rosa: { from: [-1, -1], hue: 0, skinTo: .88 }, okafor: { from: [-1, -1], hue: 0, skinTo: .84, hair: true } } : {};
  const jobs = Object.entries(GLB_CHARS).map(([id, cfg]) => [people.find(p => p.id === id), cfg, PL_LIGHT[id] || null]).filter(j => j[0]);
  Object.entries(GLB_CLONES).forEach(([id, c]) => { const o = people.find(p => p.id === id); if (o && !GLB_CHARS[id] && GLB_CHARS[c.base]) jobs.push([o, GLB_CHARS[c.base], c.v]); });
  people.filter(p => p.id === 'passerby').forEach((o, i) => { const v = GLB_VARS[i % GLB_VARS.length]; if (v && GLB_CHARS[v.base]) jobs.push([o, GLB_CHARS[v.base], v]); });
  /* (07/12) les modèles arrivent un par un : d'abord les habitants visibles et proches du joueur, ensuite les autres (personnages de l'histoire pas encore en scène) */
  const jd = j => (j[0].grp.visible ? 0 : 1000) + Math.hypot(j[0].grp.position.x - pos.x, j[0].grp.position.z - pos.z) + (j[0].id === 'passerby' ? 60 : 0);
  jobs.sort((a, b) => jd(a) - jd(b));
  jobs.forEach(([o, cfg, vari]) => {
    qLoad(cfg.url, gl => {
      const m = gl.scene, box = new THREE.Box3().setFromObject(m), sz = box.getSize(new THREE.Vector3()), s = cfg.h / sz.y;
      m.scale.setScalar(s); m.position.set(-(box.min.x + box.max.x) / 2 * s, -box.min.y * s, -(box.min.z + box.max.z) / 2 * s);
      m.traverse(c => { if (!c.isMesh) return; c.castShadow = !mobile && !dynOff && o.id !== 'passerby'; c.receiveShadow = true;
        const mt = c.material;
        /* la texture Meshy est déjà sculptée : peu de relief en plus (sinon des taches sombres de près), liseré moins rouge,
           et la lumière d'appoint des personnages (visible le soir, dos aux vitrines) */
        if (vari) recolorMap(mt, vari);
        glbMat(mt); });
      let rig = null; try { let mesh = null; m.traverse(c => { if (c.isMesh && !mesh) mesh = c; }); if (mesh) rig = rigGlb(mesh, cfg); } catch (e) { console.warn('rig', e); }
      /* le pivot sert aux mouvements : on bascule autour des pieds, comme une figurine qu'on déplace */
      const pivot = new THREE.Group(); pivot.add(m); o.grp.add(pivot);
      o.c.g.traverse(c => { if (c.isMesh && c !== o.c.P.shadow) { c.visible = false; delete c.userData.preHide; } });
      if (suitcase.parent === o.c.g) suitcase.traverse(c => { if (c.isMesh) c.visible = true; }); /* (04/12) la valise restait cachée avec le corps en code */
      /* (11/12) « ils sont DANS la chaise » : assis, la figurine descendait toujours de 20 cm ; on la pose maintenant pour que l'entrejambe arrive juste sur l'assise (~0,5 m) */
      const sitY = rig && rig.legs && rig.info && rig.info.crY ? Math.max(-.4, Math.min(0, .58 - rig.info.crY * cfg.h)) : -.2;
      o.glb = { pivot, rig, acc: 0, px: o.grp.position.x, pz: o.grp.position.z, walk: 0, ph: 0, sitY };
      if (R.shadowMap.autoUpdate === false) R.shadowMap.needsUpdate = true;
    }, undefined, () => { showCode(o.c); /* fichier absent ou illisible : on garde la version en code */ });
  });
}
}
/* animation « image par image » : 12 poses par seconde comme en stop-motion ; respiration, balancement,
   petits sauts quand on parle ou qu'on est content, dandinement quand on marche */
function animGlb(o, dt, talk) {
  const G = o.glb, gp = o.grp.position;
  const sp = Math.hypot(gp.x - G.px, gp.z - G.pz) / Math.max(dt, 1e-3); G.px = gp.x; G.pz = gp.z;
  G.walk += ((sp > .15 ? 1 : 0) - G.walk) * Math.min(1, dt * 6); G.ph += dt * (4 + sp * 5);
  G.acc += dt; if (G.acc < 1 / 30) return; const sk = Math.min(1, G.acc * 9); G.acc = 0; /* (07/12) 30 fois/s au lieu de 12 (bras saccadés, « mécaniques ») */
  const t = o.t, w = G.walk, hap = Math.max(0, o.happy || 0), p = G.pivot, rg = G.rig, legs = rg && rg.legs;
  const breath = Math.sin(t * 2.1) * .014, talkB = talk ? Math.abs(Math.sin(t * 8.5)) * .03 : 0, sw = Math.sin(G.ph);
  /* avec de vraies jambes, la figurine ne se dandine presque plus : ce sont les jambes qui marchent */
  const sitting = o.mode === 'sit'; /* (07/12) assis : la figurine descend sur le banc et les jambes partent en avant */
  p.position.y = sitting ? (G.sitY != null ? G.sitY : -.2) : w * Math.abs(sw) * (legs ? .025 : .05) + hap * Math.abs(Math.sin(t * 9)) * .07 + talkB * .6;
  p.rotation.z = Math.sin(t * 1.1) * .02 + w * sw * (legs ? .035 : .09);
  p.rotation.x = (talk ? Math.sin(t * 6.3) * .035 : 0) + w * .05;
  p.rotation.y = talk ? Math.sin(t * 2.3) * .06 : 0;
  /* respiration : le buste seul (os « chest ») si le squelette existe, sinon toute la figurine comme avant */
  const br = rg ? 0 : breath;
  p.scale.set(1 - br * .5 - talkB * .3, 1 + br + talkB, 1 - br * .5 - talkB * .3);
  /* tête, bras et bouche recopiés (en plus doux) sur l'habitant fait en code, qui reste invisible */
  const P = o.c.P; if (!rg) return;
  const cl = (v, m) => Math.max(-m, Math.min(m, v));
  rg.chest.scale.set(1 + breath * .35, 1 + breath * .8, 1 + breath * .5);
  rg.chest.rotation.set(0, legs ? w * sw * .07 : 0, 0);
  rg.head.scale.set(1 / rg.chest.scale.x, 1 / rg.chest.scale.y, 1 / rg.chest.scale.z);
  rg.head.rotation.set(cl(P.head.rotation.x * .9, .25), cl(P.head.rotation.y * .8, .42), cl(P.head.rotation.z, .18));
  /* en parlant (et à l'arrêt) : elle hoche et penche la tête, tourne un peu le buste, et fait des gestes d'une main puis de l'autre */
  const tk = talk ? 1 - w : 0, hand = Math.sin(t * .9), gR = tk * Math.max(0, hand) * (.6 + .4 * Math.abs(Math.sin(t * 3.1))), gL = tk * Math.max(0, -hand) * (.6 + .4 * Math.abs(Math.sin(t * 2.7)));
  if (tk) {
    rg.head.rotation.x += Math.sin(t * 4.3) * .07 * tk; rg.head.rotation.z += Math.sin(t * 1.9) * .07 * tk; rg.head.rotation.y += Math.sin(t * 1.3) * .1 * tk;
    rg.chest.rotation.y += Math.sin(t * 1.6) * .07 * tk;
  }
  if (rg.arms) {
    /* en marchant, les bras balancent à l'opposé des jambes (rotation x positive = vers l'arrière) ; en parlant, une main se lève devant */
    const aw = legs ? w * sw * .32 : 0;
    /* (30/11) bras baissés le long du corps (les modèles Meshy sont livrés en A, bras écartés) ; ils s'écartent un peu pour un geste */
    const dn = (G.cfg && G.cfg.down != null ? G.cfg.down : .42) + Math.sin(t * 1.3) * .015;
    /* (07/12) bras amortis (ils rejoignent leur pose en douceur) et légèrement décalés l'un de l'autre, avec un petit balancement propre à chacun */
    const sL = Math.sin(t * .83 + 1.7) * .035, sR = Math.sin(t * .71) * .035;
    const lx = cl(P.arms[1].rotation.x * .4 * (1 - w), .25) - aw - gL * .75 + sL, lz = cl((P.arms[1].rotation.z - .12) * .25, .28) - dn + gL * .22 - sR * .5;
    const rx = cl(P.arms[0].rotation.x * .4 * (1 - w), .25) + aw - gR * .75 + sR, rz = cl((P.arms[0].rotation.z + .12) * .25, .28) + dn - gR * .22 + sL * .5;
    rg.armL.rotation.set(rg.armL.rotation.x + (lx - rg.armL.rotation.x) * sk, rg.armL.rotation.y * (1 - sk), rg.armL.rotation.z + (lz - rg.armL.rotation.z) * sk);
    rg.armR.rotation.set(rg.armR.rotation.x + (rx - rg.armR.rotation.x) * sk, rg.armR.rotation.y * (1 - sk), rg.armR.rotation.z + (rz - rg.armR.rotation.z) * sk);
  }
  /* jambes : balancement en marchant, immobiles à l'arrêt (w retombe à 0) */
  if (legs) { if (sitting) { rg.legL.rotation.x = rg.legR.rotation.x = -1.45; } else { const lw = w * sw * .42; rg.legL.rotation.x = lw; rg.legR.rotation.x = -lw; } }
  const op = P.open.scale.y; rg.open.scale.y = Math.max(.01, op); rg.open.visible = op > .08; rg.smile.visible = op < .3;
  rg.smile.parent.children.forEach(c => { if (c !== rg.open && c !== rg.smile) c.visible = rg.smile.visible; });
}

/* ---------- un chien en laisse (avec un passant) et un chat qui dort sur un banc ---------- */
function makeDog() {
  const d = item('dog'); d.userData.moves = true; const tan = C('#c98a4a'), dark = C('#8a5a32'), white = C('#f6efe2'), P = {};
  d.userData.dyn = true;
  const body = mk(G_('dbody', () => lump(sph(.16, 16), .006)), tan, 0, .3, 0, d); body.scale.set(.8, .72, 1.35);
  mk(G_('dchest', () => sph(.1, 12)), white, 0, .3, .14, d).scale.set(.9, .9, .8);
  const head = new THREE.Group(); head.position.set(0, .42, .25); d.add(head); P.head = head;
  mk(G_('dhead', () => lump(sph(.12, 16), .004)), tan, 0, 0, 0, head);
  mk(G_('dsnout', () => sph(.065, 12)), white, 0, -.035, .1, head).scale.set(1, .8, 1.15);
  mk(G_('dnose', () => sph(.026, 8)), C('#1a1418', { roughness: .2, bumpScale: 0 }), 0, -.015, .17, head);
  [-1, 1].forEach(sg => { mk(G_('deye', () => sph(.018, 8)), C('#1a1418', { roughness: .15, bumpScale: 0 }), sg * .05, .03, .1, head); const e = mk(G_('dear', () => lump(rbox(.06, .13, .03, .015, 2), .004)), dark, sg * .1, -.0, -.01, head); e.rotation.set(0, 0, sg * .35); });
  mk(G_('dcol', () => new THREE.TorusGeometry(.085, .02, 6, 16)), C('#d8323c'), 0, .38, .17, d).rotation.x = Math.PI / 2 - .5;
  P.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const l = new THREE.Group(); l.position.set(sx * .075, .2, sz * .15); d.add(l); mk(G_('dleg', () => cyl(.035, .03, .2, 8)), tan, 0, -.1, 0, l); mk(G_('dpaw', () => sph(.04, 8)), white, 0, -.2, .015, l).scale.set(1, .6, 1.2); return l; });
  const tail = new THREE.Group(); tail.position.set(0, .36, -.2); d.add(tail); P.tail = tail;
  mk(G_('dtail', () => cyl(.022, .012, .17, 8)), tan, 0, .08, 0, tail); tail.rotation.x = -.7;
  blob(0, 0, .3, d, .068);
  return { d, P, t: 0, moving: false };
}
const dog = makeDog();
{ const o = people.find(p => p.dog); if (!o) dog.d.visible = false; /* (08/12) plus de promeneur : son chien disparaît avec lui */ else dog.d.position.set(Math.sin(o.a) * (o.r - .25), 0, Math.cos(o.a) * (o.r - .25)); }
const leash = mk(new THREE.CylinderGeometry(.008, .008, 1, 4, 1).translate(0, .5, 0), C('#d8323c', { bumpScale: 0 }), 0, 0, 0); leash.userData.keep = true; leash.userData.noCast = true;
{
  const a = G - 1.2, cat = item('cat'); cat.position.set(Math.sin(a) * 4.85, .58, Math.cos(a) * 4.85); /* (11/12) sur le banc (reculé à 4,8 le 30/11) */ cat.rotation.y = a + Math.PI + .25;
  const fur = C('#df7a2c'), stripe = C('#a8501f'), cream = C('#fbe6c8');
  /* roulé en boule, tête posée sur les pattes vers l'avant du banc, yeux fermés ; il respire */
  const breath = new THREE.Group(); cat.add(breath);
  mk(G_('cbody', () => lump(sph(.17, 16), .006)), fur, 0, .085, .02, breath).scale.set(1.3, .6, 1);
  [-.12, -.02, .08].forEach(x => { const st = mk(G_('cstr2', () => new THREE.TorusGeometry(.158, .012, 4, 14, Math.PI)), stripe, x, .085, .02, breath); st.rotation.y = Math.PI / 2; st.scale.set(1, .64, 1.05); });
  const tl = mk(G_('ctail', () => new THREE.TorusGeometry(.2, .036, 6, 18, Math.PI * 1.15)), fur, .02, .035, .02, cat); tl.rotation.set(Math.PI / 2, 0, -.2);
  [-1, 1].forEach(sg => mk(G_('cpaw', () => sph(.038, 8)), cream, -.1 + sg * .05, .025, -.15, cat).scale.set(1, .6, 1.3));
  const hd = new THREE.Group(); hd.position.set(-.1, .1, -.13); cat.add(hd);
  mk(G_('chead2', () => lump(sph(.088, 14), .004)), fur, 0, 0, 0, hd).scale.set(1.05, .88, .95);
  mk(G_('cmuz2', () => sph(.038, 8)), cream, 0, -.028, -.07, hd).scale.set(1.1, .75, .8);
  mk(G_('cnose', () => sph(.012, 6)), C('#d86a7a', { bumpScale: 0 }), 0, -.012, -.1, hd);
  [-1, 1].forEach(sg => {
    const e = mk(G_('cear2', () => new THREE.ConeGeometry(.034, .065, 4)), fur, sg * .048, .072, .005, hd); e.rotation.z = -sg * .28;
    const ey = mk(G_('ceye2', () => new THREE.TorusGeometry(.016, .005, 4, 8, Math.PI)), C('#3a2418', { bumpScale: 0 }), sg * .035, .012, -.078, hd); ey.rotation.z = Math.PI;
  });
  hd.rotation.set(.15, -.2, .25);
  cat.userData.breath = breath; cat.userData.head = hd;
  var catObj = cat;
}
/* ---------- chats (29/11) : assis devant les boutiques et près de la fontaine ; ils regardent, remuent la queue,
   clignent des yeux. On les touche : « Caresser » (ronron, cœurs) ou « Nourrir » (une gamelle, une fois par jour et par chat) ---------- */
const cats = [], CAT_HIT = new THREE.MeshBasicMaterial({ visible: false });
function makeCat(id, ang, r, ry, look) {
  const g = item('cat'); g.userData.moves = true; g.position.set(Math.sin(ang) * r, 0, Math.cos(ang) * r); g.rotation.y = ry;
  const fur = C(look.fur), belly = C(look.belly || '#fbe6c8'), dark = C('#2a1e1a', { bumpScale: 0 }), pink = C('#e88a98', { bumpScale: 0 });
  const body = new THREE.Group(); g.add(body);
  mk(G_('csB', () => lump(sph(.13, 14), .005)), fur, 0, .12, .03, body).scale.set(1, 1.1, 1.2);
  mk(G_('csC', () => lump(sph(.1, 12), .004)), fur, 0, .23, -.05, body).scale.set(.95, 1.25, .9);
  mk(G_('csW', () => sph(.07, 10)), belly, 0, .2, -.115, body).scale.set(.85, 1.3, .55);
  if (look.stripe) { const sm = C(look.stripe); [-.02, .06].forEach(z => { const st = mk(G_('csS', () => new THREE.TorusGeometry(.125, .013, 4, 14, Math.PI)), sm, 0, .13, z, body); st.rotation.set(0, Math.PI / 2, 0); st.scale.set(1, 1.05, 1.15); }); }
  if (look.spot) mk(G_('csP', () => sph(.06, 8)), C(look.spot), .07, .17, .07, body).scale.set(.6, 1, 1.2);
  [-1, 1].forEach(sg => mk(G_('csF', () => sph(.032, 8)), belly, sg * .045, .03, -.13, g).scale.set(1, .7, 1.4));
  [-1, 1].forEach(sg => mk(G_('csH', () => sph(.05, 8)), fur, sg * .085, .05, .06, g).scale.set(.8, .6, 1.3));
  const head = new THREE.Group(); head.position.set(0, .37, -.08); body.add(head);
  mk(G_('csHd', () => lump(sph(.088, 14), .004)), fur, 0, 0, 0, head).scale.set(1.08, .92, .96);
  mk(G_('csMz', () => sph(.036, 8)), belly, 0, -.03, -.072, head).scale.set(1.15, .75, .75);
  mk(G_('csNo', () => sph(.011, 6)), pink, 0, -.01, -.1, head);
  const eyes = [], ears = [];
  [-1, 1].forEach(sg => {
    const e = mk(G_('csEa', () => new THREE.ConeGeometry(.034, .07, 4)), fur, sg * .05, .075, .005, head); e.rotation.z = -sg * .3; ears.push(e);
    mk(G_('csEi', () => new THREE.ConeGeometry(.018, .04, 4)), pink, sg * .05, .072, -.012, head).rotation.z = -sg * .3;
    const ey = mk(G_('csEy', () => sph(.017, 8)), C(look.eye || '#7fae3a', { bumpScale: 0, roughness: .3 }), sg * .034, .012, -.077, head); ey.scale.set(1, 1.15, .6);
    mk(G_('csPu', () => sph(.008, 6)), dark, sg * .034, .012, -.087, head).scale.set(.6, 1.6, .6);
    eyes.push(ey);
    [-.01, .008].forEach(dy => { const w = mk(G_('csWh', () => new THREE.CylinderGeometry(.0018, .0018, .09, 3)), C('#fff8ee', { bumpScale: 0 }), sg * .055, -.03 + dy, -.085, head); w.rotation.z = Math.PI / 2 + sg * dy * 6; });
  });
  /* queue : 6 boules en chaîne, qui ondule */
  const tail = []; let par = g; const t0 = new THREE.Group(); t0.position.set(0, .06, .17); g.add(t0); par = t0;
  for (let k = 0; k < 6; k++) { const sgm = new THREE.Group(); sgm.position.set(0, k ? .05 : 0, k ? .0 : 0); par.add(sgm); mk(G_('csT', () => sph(.028, 8)), k === 5 && look.tip ? C(look.tip) : fur, 0, .025, 0, sgm); tail.push(sgm); par = sgm; }
  /* zone de toucher invisible, plus grande que le chat (sur téléphone, il est tout petit) */
  const hitM = mk(G_('csHit', () => sph(.42, 8)), CAT_HIT, 0, .26, 0, g); hitM.userData.noCast = true;
  const cat = { id, g, body, head, eyes, ears, tail, hit: hitM, t: rnd(0, 10), blink: rnd(1, 4), pet: 0, eat: 0, bowl: null, ry };
  g.userData.cat = cat; cats.push(cat); setTimeout(() => glbCat(cat), 0); return cat;
}
makeCat('cat1', angOf('cafe') + .07, 8.7, angOf('cafe') + Math.PI - .4, { fur: '#8d929c', stripe: '#5e626b', belly: '#eef0f2', eye: '#e2b53a' });
makeCat('cat2', angOf('florist') - .06, 8.6, angOf('florist') + Math.PI + .5, { fur: '#2c2b33', belly: '#f4efe6', eye: '#9ccf4a', tip: '#f4efe6' });
makeCat('cat3', G + .9, 2.7, G + .9 + Math.PI, { fur: '#f4ead8', spot: '#d98a3a', belly: '#fffaf0', eye: '#5fa8d8' });
const catBowlM = C('#3f8fd0', { roughness: .4 }), catFoodM = C('#b5733e');
function catHearts(at) {
  for (let k = 0; k < 3; k++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartT, transparent: true, depthWrite: false })); sp.scale.setScalar(.16);
    sp.position.set(at.x + rnd(-.12, .12), .55, at.z + rnd(-.12, .12)); scene.add(sp);
    const t0 = performance.now() + k * 220;
    const up = () => { const u = (performance.now() - t0) / 1300; if (u < 0) { requestAnimationFrame(up); return; } if (u > 1) { scene.remove(sp); sp.material.dispose(); return; } sp.position.y = .55 + u * .55; sp.material.opacity = 1 - u; requestAnimationFrame(up); };
    requestAnimationFrame(up);
  }
}
function catAct(c, kind) {
  if (kind === 'pet') { c.pet = 2.6; catHearts(c.g.position); if (me) { me.yaw = Math.atan2(c.g.position.x - pos.x, c.g.position.z - pos.z); if (meGlb && meGlb.rg) meGlb.gesture('pet', 2.6); } }
  if (kind === 'feed') {
    c.eat = 3.2;
    if (!c.bowl) { const b = new THREE.Group(); mk(G_('cbowl', () => cyl(.075, .06, .04, 14)), catBowlM, 0, .02, 0, b); mk(G_('cfood', () => sph(.06, 10)), catFoodM, 0, .035, 0, b).scale.set(1, .35, 1); c.g.add(b); b.position.set(0, 0, -.27); c.bowl = b; }
    c.bowl.visible = true; c.bowlT = 9; catHearts(c.g.position);
  }
}
/* (29/11) le chat adopté suit le joueur : il marche derrière lui, un peu de côté, et s'assoit quand on s'arrête */
let myCat = null;
function adoptCat(id) {
  const c = cats.find(k => k.id === id); if (!c) return; myCat = c; c.g.position.y = 0; c.home = null;
  catHearts(c.g.position);
}
function followCat(c, dt) {
  const fy = me ? me.g.rotation.y : yaw, side = c.side || (c.side = Math.random() < .5 ? -1 : 1);
  const tx = pos.x - Math.sin(fy) * 1.0 + Math.cos(fy) * .55 * side, tz = pos.z - Math.cos(fy) * 1.0 - Math.sin(fy) * .55 * side;
  const dx = tx - c.g.position.x, dz = tz - c.g.position.z, d = Math.hypot(dx, dz);
  if (d > 14) { c.g.position.set(tx, 0, tz); return false; }
  if (d < .25) { c.walk = Math.max(0, (c.walk || 0) - dt * 4); c.body.position.y = 0; return false; }
  const sp = Math.min(d * 2.6, 4.2), ny = Math.atan2(-dx, -dz);
  c.g.position.x += dx / d * sp * dt; c.g.position.z += dz / d * sp * dt; c.g.position.y = 0;
  const dy = Math.atan2(Math.sin(ny - c.g.rotation.y), Math.cos(ny - c.g.rotation.y)); c.g.rotation.y += dy * Math.min(1, dt * 8);
  c.walk = Math.min(1, (c.walk || 0) + dt * 4); c.body.position.y = Math.abs(Math.sin(c.t * 14)) * .025 * c.walk;
  return true;
}
function updateCats(dt, t) {
  cats.forEach(c => {
    c.t += dt;
    if (c === myCat && !talking) followCat(c, dt);
    const dx = pos.x - c.g.position.x, dz = pos.z - c.g.position.z, dist = Math.hypot(dx, dz);
    /* queue qui ondule (plus vite quand on le caresse), oreilles qui frémissent */
    const sw = c.pet > 0 ? 3.2 : 1.3, amp = c.pet > 0 ? .35 : .22;
    c.tail.forEach((s, k) => { s.rotation.x = k === 0 ? .9 : .32 + Math.sin(c.t * .7 + k) * .05; s.rotation.z = Math.sin(c.t * sw - k * .55) * amp; });
    if (Math.random() < .004) c.ears[(Math.random() * 2) | 0].userData.tw = .25;
    c.ears.forEach((e, i) => { const tw = e.userData.tw || 0; if (tw > 0) e.userData.tw = tw - dt; e.rotation.x = tw > 0 ? -.35 : 0; });
    /* tête : regarde le joueur s'il est près, sinon regarde autour ; mange : tête baissée ; caressé : penchée, yeux fermés */
    let hy = Math.sin(c.t * .35) * .5, hx = Math.sin(c.t * .5) * .06, hz = 0;
    if (dist < 4.5) { const want = Math.atan2(dx, dz) - c.g.rotation.y - Math.PI; hy = Math.max(-1, Math.min(1, Math.atan2(Math.sin(want), Math.cos(want)))); hx = -.12; }
    if (c.eat > 0) { c.eat -= dt; hx = .75 + Math.abs(Math.sin(c.t * 9)) * .12; hy = 0; }
    if (c.pet > 0) { c.pet -= dt; hz = Math.sin(c.t * 2.4) * .28; hx = -.25; c.body.rotation.z = Math.sin(c.t * 2.4) * .06; c.body.scale.set(1, 1 + Math.sin(c.t * 40) * .008, 1); } else { c.body.rotation.z *= .9; c.body.scale.set(1, 1 + Math.sin(c.t * 1.8) * .012, 1); }
    c.head.rotation.y += (hy - c.head.rotation.y) * Math.min(1, dt * 4); c.head.rotation.x += (hx - c.head.rotation.x) * Math.min(1, dt * 5); c.head.rotation.z += (hz - c.head.rotation.z) * Math.min(1, dt * 5);
    /* clignement, et yeux fermés de plaisir quand on le caresse */
    c.blink -= dt; const shut = c.pet > 0 || c.blink < 0; if (c.blink < -.14) c.blink = rnd(2, 5);
    c.eyes.forEach(e => { e.scale.y += ((shut ? .12 : 1.15) - e.scale.y) * .5; });
    if (c.bowl && c.bowlT != null) { c.bowlT -= dt; if (c.bowlT < 0) { c.bowl.visible = false; c.bowlT = null; } }
    /* le chat modelé : la tête suit celle du chat en code (le modèle est tourné d'un demi-tour : tangage et roulis inversés), la queue ondule, il respire */
    if (c.glb) { const r = c.glb.rg, br = Math.sin(c.t * 2.2) * .012;
      r.head.rotation.set(c.eat > 0 ? .45 + Math.abs(Math.sin(c.t * 9)) * .08 : -c.head.rotation.x * .8, c.head.rotation.y, -c.head.rotation.z);
      r.tail.rotation.set(Math.sin(c.t * .7) * .06, 0, Math.sin(c.t * sw) * amp * .9);
      r.root.scale.set(1 + br * .5, 1 + br, 1 + br * .5); c.glb.w.rotation.z = c.body.rotation.z;
      /* (30/11) les pattes marchent : diagonales ensemble (avant gauche avec arrière droite), au rythme du petit rebond du corps */
      const wk = c.walk || 0, st = Math.sin(c.t * 14) * .5 * wk; if (r.legs) r.legs.forEach((l, k) => { l.rotation.x = (k === 0 || k === 3 ? st : -st); }); }
  });
}
/* (01/12) les chats ne s'assoient plus aux pieds des personnages de l'histoire : le chat du café, à 0,5 m de Mr Pemberton, prenait
   le toucher à sa place ; il va à 1,9 m sur sa droite, au bord de l'allée (mesuré : rien ne le gêne là) */
function spreadCats() {
  const pem = people.find(q => q.id === 'pemberton'), c1 = cats.find(c => c.id === 'cat1');
  if (pem && pem.home && c1 && Math.hypot(c1.g.position.x - pem.home[0], c1.g.position.z - pem.home[1]) < 1.6) c1.g.position.set(pem.home[0] + 1.9, c1.g.position.y, pem.home[1] + .15);
}
/* petit menu au-dessus d'un chat : Caresser / Nourrir */
const catMenu = document.createElement('div'); catMenu.id = 'catMenu'; catMenu.className = 'hidden'; document.body.appendChild(catMenu);
let catFor = null;
catMenu.addEventListener('pointerdown', e => e.stopPropagation());
function catMenuOpen(c) {
  catFor = c; catMenu.innerHTML = '';
  const labs = (H.catLabels && H.catLabels()) || { pet: 'Caresser', feed: 'Nourrir' }, info = (H.catInfo && H.catInfo(c.id)) || {};
  if (info.name) { const h = document.createElement('b'); h.textContent = '🐾 ' + info.name; catMenu.appendChild(h); }
  const acts = [['pet', '🤚 ' + labs.pet], ['feed', (info.mine ? '🥫 ' : '🐟 ') + labs.feed + (info.mine && info.food != null ? ' (' + info.food + ')' : '')]];
  if (info.canAdopt) acts.push(['adopt', '🏠 ' + (labs.adopt || 'Adopter')]);
  acts.forEach(([k, l]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = l;
    b.onclick = e => { e.stopPropagation(); const ok = H.catAct ? H.catAct(c.id, k) : true; if (ok !== false && k !== 'adopt') catAct(c, k); catMenuClose(); };
    catMenu.appendChild(b);
  });
  catMenu.classList.remove('hidden');
}
function catMenuClose() { catFor = null; catMenu.classList.add('hidden'); }
const _cm = new THREE.Vector3();
function placeCatMenu() {
  if (!catFor) return;
  if (Math.hypot(pos.x - catFor.g.position.x, pos.z - catFor.g.position.z) > 3.5 || talking) { catMenuClose(); return; }
  _cm.set(catFor.g.position.x, .75, catFor.g.position.z); _cm.y -= bendDrop(_cm.x, _cm.z); _cm.project(cam);
  const r = cvRect(); catMenu.style.left = ((_cm.x + 1) / 2 * r.width + r.left) + 'px'; catMenu.style.top = ((1 - _cm.y) / 2 * r.height + r.top) + 'px';
}


tmark('habitants');
/* ---------- nuages et petites îles ---------- */
const clouds = [];
for (let i = 0; i < 6; i++) {
  const c = item('cloud'); const r = rnd(52, 72), a = rnd(0, TAU), y = rnd(8, 22); c.position.set(Math.sin(a) * r, y, Math.cos(a) * r); c.scale.setScalar(rnd(1.3, 1.9));
  const cm = C('#ffffff', { roughness: 1 });
  for (let j = 0; j < 5; j++) mk(lump(sph(rnd(1.2, 2.2), 16), .08, 1), cm, rnd(-2.5, 2.5), rnd(-.4, .6), rnd(-1, 1), c);
  c.userData.dyn = true; c.userData.noCastTree = true; clouds.push({ c, r, a, y, sp: rnd(.004, .009) });
}
(DA_AC ? [] : [[38, 2, -20], [-34, -3, -26], [-30, 5, 24]]).forEach(([x, y, z], i) => { /* version village : le sol va jusqu'au bord, elles flottaient juste au-dessus de l'herbe */
  const isl = new THREE.Group(); isl.position.set(x, y, z); scene.add(isl);
  mk(cyl(2.4, 2.4, .5, 22), [C(EARTH), C(shade(PAL.leaf, .1)), C(EARTH)], 0, 0, 0, isl);
  mk(lump(new THREE.ConeGeometry(2.3, 3, 16, 3), .15), C(shade(EARTH, -.08)), 0, -1.75, 0, isl).rotation.x = Math.PI;
  const t = new THREE.Group(); t.position.y = .25; isl.add(t); mk(cyl(.12, .16, 1.2, 8), C('#8a5a3a'), 0, .6, 0, t); mk(lump(sph(.8, 16), .05), C(shade(PAL.leaf, i * .05)), 0, 1.6, 0, t);
});

/* ---------- ambiance : pollen le jour, lucioles la nuit, feuilles, fumée, oiseaux, gouttes ---------- */
const dotT = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
if (snow) { snow.material.map = dotT; snow.material.needsUpdate = true; }
const MOTES = mobile ? 90 : 170, moteP = new Float32Array(MOTES * 3), moteS = [];
for (let i = 0; i < MOTES; i++) { const a = rnd(0, TAU), r = Math.sqrt(Math.random()) * 11; moteP.set([Math.sin(a) * r, rnd(.3, 4.5), Math.cos(a) * r], i * 3); moteS.push(rnd(0, 10)); }
const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(moteP, 3));
const moteMat = new THREE.PointsMaterial({ map: dotT, size: .09, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending, color: '#fff2c8' });
const motes = new THREE.Points(moteGeo, moteMat); scene.add(motes);
const leafG = rbox(.13, .012, .09, .005, 1), leafM = C('#ffffff', { roughness: .7, bumpScale: 0 }), LEAVES = mobile ? 18 : 34;
const leafIM = new THREE.InstancedMesh(leafG, leafM, LEAVES); leafIM.userData.dyn = true; scene.add(leafIM);
/* les arbres sont plantés plus bas (aux deux bouts de la rue) : la liste est relue à chaque fois, et les feuilles sont replacées après la rue */
const treesNow = () => hits.filter(h => h.userData.id === 'tree'), leaves = [], lo = new THREE.Object3D(), lc = new THREE.Color();
function respawnLeaf(L) { const trees = treesNow(); if (!trees.length) { L.x = 0; L.z = 0; L.y = -9; L.vy = 0; L.ph = 0; L.ground = 0; return; } const t = trees[(Math.random() * trees.length) | 0]; L.x = t.position.x + rnd(-.7, .7); L.z = t.position.z + rnd(-.7, .7); L.y = rnd(2, 3) * t.scale.x; L.vy = rnd(.25, .45); L.ph = rnd(0, TAU); L.ground = 0; }
for (let i = 0; i < LEAVES; i++) { const L = {}; respawnLeaf(L); L.y = rnd(0, 3); leaves.push(L); lc.set((COUNTRY === 'mx' ? ['#a074e0', '#b88cf0', '#8a5ad0', '#c8a4f4'] : [shade(PAL.leaf, .05), '#e8893a', '#f2b33a', '#c9562e'])[i % 4]); leafIM.setColorAt(i, lc); }
if (leafIM.instanceColor) leafIM.instanceColor.needsUpdate = true;
/* cheminée de la boulangerie et sa fumée */
const chimney = new THREE.Group(); bld.bakery.g.add(chimney); chimney.position.set(1.4, B.find(b => b.id === 'bakeryShop').h - .1, -.6);
mk(rbox(.55, 1.4, .55, .12, 3), C(PAL.roofs[0]), 0, 0, 0, chimney); mk(rbox(.7, .18, .7, .08, 2), C(TRIM), 0, .72, 0, chimney);
const smokeM = [], puffs = [];
for (let i = 0; i < 7; i++) { const m = C('#f4f1ec', { unique: true, transparent: true, opacity: .0, roughness: 1, bumpScale: .02, depthWrite: false }); smokeM.push(m); const p = mk(G_('puff', () => lump(sph(.22, 12), .03)), m, 0, 0, 0, chimney); puffs.push({ p, t: i / 7 }); }
/* oiseaux */
const birds = [];
for (let i = 0; i < 5; i++) { const b = new THREE.Group(); scene.add(b); const body = mk(G_('bird', () => sph(.12, 10)), C('#3a3a48'), 0, 0, 0, b); body.scale.set(.8, .7, 1.6); const wings = [-1, 1].map(sg => { const w = new THREE.Group(); w.position.x = sg * .06; b.add(w); mk(G_('wing', () => rbox(.42, .03, .16, .015, 1)), C('#4a4a5a'), sg * .21, 0, 0, w); return w; }); b.userData.dyn = true; birds.push({ b, wings, a: rnd(0, TAU), r: rnd(15, 22), y: rnd(11, 16), sp: rnd(.12, .2), ph: rnd(0, 10) }); }
/* gouttes de la fontaine */
const DROPS = 50, dropP = new Float32Array(DROPS * 3), drops = [];
for (let i = 0; i < DROPS; i++) drops.push({ a: rnd(0, TAU), t: rnd(0, 1), v: rnd(.8, 1.2) });
const dropGeo = new THREE.BufferGeometry(); dropGeo.setAttribute('position', new THREE.BufferAttribute(dropP, 3));
const dropsPts = new THREE.Points(dropGeo, new THREE.PointsMaterial({ map: dotT, size: .07, transparent: true, opacity: .8, depthWrite: false, color: '#dff4ff' })); scene.add(dropsPts);
colliders.push(...people.filter(p => p.mode !== 'walk').map(p => ({ x: p.grp.position.x, z: p.grp.position.z, r: .45, npc: 1, o: p }))); /* (30/11) o : un habitant caché (personnage de l'histoire pas encore là) ne bloque plus le passage */

tmark('ambiance'); if (perfMode === 'low') applyLag(3);
/* (30/11) le petit train (à la place de la route du bus) : posé dans la rue déroulée, animé dans la boucle (updTrain) */
let trainG = null, trainU = 0, trainForce = null, trainOff = 0;
/* (03/12) distance du joueur à la halte, ou au train s'il est plus près : l'ambiance sonore baisse progressivement près de la voie (applyLay, app.js) */
window.PVTrainDist = () => { try { if (!trainG) return 99; const [x, z] = S2W(trainU, 3.2); let d = Math.hypot(pos.x - x, pos.z - z); if (trainG.visible) d = Math.min(d, Math.hypot(pos.x - trainG.position.x, pos.z - trainG.position.z)); return d; } catch (e) { return 99; } };
/* un passage toutes les 50 s : arrive en ralentissant, s'arrête 5 s à la halte, repart en accélérant, puis disparaît au loin */
function updTrain(t) {
  if (!trainG) return;
  const c = (((t - trainOff) % 50) + 50) % 50; let v = null;
  if (trainForce != null) { const [x, z] = S2W(trainU, trainForce); trainG.position.set(x, 0, z); trainG.visible = true; return; }
  if (c < 8) { const k = c / 8; v = -48 + 51.2 * (1 - (1 - k) * (1 - k)); } else if (c < 13) v = 3.2; else if (c < 22) { const k = (c - 13) / 9; v = 3.2 + 50 * k * k; }
  if (v === null) { trainG.visible = false; return; }
  const [x, z] = S2W(trainU, v); trainG.position.set(x, 0, z); trainG.visible = true;
}

/* ---------- la rue : on déroule tout ce qui est posé sur l'anneau des façades ---------- */
if (RONDE) {
  /* essai de place ronde : un anneau de pavés devant les façades et quelques arbres dans les ruelles entre les maisons */
  const ring = new THREE.RingGeometry(4.1, RAD - 1.2, 128, 4).rotateX(-Math.PI / 2);
  const rm = mk(ring, C('#cdb48a', { roughness: .9, bumpScale: .012 }), 0, .014, 0); rm.receiveShadow = true; rm.userData.noCast = true;
  B.forEach((sp, i) => { if (i === B.length - 1) return; const a = a0 + span * (i + .5) / (B.length - 1), r = RAD + .6; const t = tree(Math.sin(a) * r, Math.cos(a) * r, .8); if (t) t.userData.ronde = true; });
} else {
  const inBand = (x, z) => { const r = Math.hypot(x, z); return r > 8.15 && r < 13.4; };
  const kept = (i, k) => i >= KEEP0[k] && i < KEEP1[k];
  scene.children.slice().forEach((o, i) => {
    if (kept(i, 'ch') || STREET.has(o) || o.isInstancedMesh || o === sky || o.isLight && !o.isPointLight) return;
    const p = o.position; if (!inBand(p.x, p.z)) return;
    const t = toStreet(p.x, p.z); p.x = t.x; p.z = t.z; o.rotation.y += t.dr;
    const pp = people.find(q => q.grp === o); if (pp) { pp.base += t.dr; if (pp.home) pp.home = [t.x, t.z, pp.home[2] + t.dr]; }
  });
  sblobs.forEach((b, i) => { if (kept(i, 'bl') || !inBand(b[0], b[1])) return; const t = toStreet(b[0], b[1]); b[0] = t.x; b[1] = t.z; b[4] += t.dr; });
  colliders.forEach((c, i) => { if (kept(i, 'co') || !inBand(c.x, c.z)) return; const t = toStreet(c.x, c.z); c.x = t.x; c.z = t.z; });
  BLDC.length = 0; B.forEach((sp, i) => { if (OPEN(i)) return; const g = hits.find(h => h.userData.id === sp.id && h.parent === scene); if (g) BLDC.push({ x: g.position.x, z: g.position.z, r: sp.w / 2 + 2.4 }); });
  /* chemin de sable devant les boutiques : un seul ruban continu qui suit la courbe de la rue et descend à chaque bout
     vers l'arrêt de bus (u < 0, à droite de l'écran) et vers la barrière du parc (u > 0, à gauche), bords légèrement ondulés,
     posé sur une bande un peu plus sombre qui dessine son bord (maillé serré pour suivre l'horizon arrondi) */
  const U_BUS = -UMAX - .4, V_BUS = 4.2, U_PARK = UMAX + 1.2, V_PARK = 1.5;
  const pathV = u => { const t = Math.min(1, Math.max(0, (Math.abs(u) - 12.5) / (Math.abs(u < 0 ? U_BUS : U_PARK) - 12.5))), e = t * t * (3 - 2 * t); return (frontV(u) - .9) * (1 - e) + (u < 0 ? V_BUS - 1.3 : V_PARK) * e; };
  const ribbon = (hw, y, mat, u0, u1) => {
    const N = mobile ? 110 : 160, P = [], I = [];
    for (let i = 0; i <= N; i++) {
      const u = u0 + (u1 - u0) * i / N, v = pathV(u), du = .05, dv = (pathV(u + du) - pathV(u - du)) / (2 * du), L = Math.hypot(1, dv), nu = -dv / L, nv = 1 / L;
      const end = Math.min(1, (u - u0) / 1.2, (u1 - u) / 1.2), w = hw * Math.sqrt(Math.max(.04, 1 - (1 - end) * (1 - end)));
      [-1, 1].forEach(sg => { const ww = w * (1 + .07 * Math.sin(u * 1.7 + sg * 2.1) + .04 * Math.sin(u * 4.3 + sg)), [x, z] = S2W(u + nu * ww * sg, v + nv * ww * sg); P.push(x, y, z); });
      if (i) { const a = (i - 1) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); /* faces tournées vers le ciel */ }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
    const m = mk(g, mat, 0, 0, 0); m.receiveShadow = true; m.userData.noCast = true; return m;
  };
  ribbon(1.42, .012, C('#b8935a', { roughness: .95, bumpScale: .01 }), U_BUS, U_PARK);
  /* tracé du chemin pour la carte de l'herbe (bord plus sombre) */
  for (let i = 0; i <= 120; i++) { const u = U_BUS + (U_PARK - U_BUS) * i / 120; PATHLINE.push(S2W(u, pathV(u))); }
  ribbon(1.27, .026, C('#e0c48c', { roughness: .9, bumpScale: .012 }), U_BUS, U_PARK);
  /* haie basse au bord, côté caméra */
  for (let k = -14; k <= 14; k++) { const u = k * 1.55, [x, z] = S2W(u, -7.8); groundAO.push([x, z, .5, .5]); mk(lump(sph(rnd(.28, .38), 12), .04, 2), C(shade(PAL.leaf, rnd(-.1, .04))), x, .26, z); }
  /* (30/11) la voie ferrée, au-delà du bout droit de la rue (à la place de la route du bus) : ballast, traverses, deux rails ;
     et une petite halte au bord de la voie (quai, auvent, banc tourné vers les rails, panneau STATION lisible de la caméra) */
  { const RU = U_BUS - 3.6, [x, z] = S2W(RU, 2); trainU = RU;
    /* (30/11) voie bien plus longue (le train ne surgit plus et ne disparaît plus en bout de voie) ; traverses fusionnées en un seul objet */
    const VL = 104, bed = mk(new THREE.PlaneGeometry(2.7, VL, 1, VL).rotateX(-Math.PI / 2), C('#a49a8b', { roughness: .95, bumpScale: .02 }), x, .022, z); bed.rotation.y = G; bed.receiveShadow = true; bed.userData.noCast = true;
    const sleeper = C('#7a5a3e', { roughness: .9 }), rail = C('#6c6f7c', { roughness: .35, metalness: .3 });
    { const one = new THREE.BoxGeometry(2.0, .07, .26).toNonIndexed(), n1 = one.attributes.position.count, K = Math.floor(VL / .6), pos = new Float32Array(n1 * 3 * K), nor = new Float32Array(n1 * 3 * K);
      for (let k = 0; k < K; k++) { const dz = -VL / 2 + .3 + k * .6; for (let i = 0; i < n1; i++) { pos[(k * n1 + i) * 3] = one.attributes.position.getX(i); pos[(k * n1 + i) * 3 + 1] = one.attributes.position.getY(i); pos[(k * n1 + i) * 3 + 2] = one.attributes.position.getZ(i) + dz; nor.set([one.attributes.normal.getX(i), one.attributes.normal.getY(i), one.attributes.normal.getZ(i)], (k * n1 + i) * 3); } }
      const gS = new THREE.BufferGeometry(); gS.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gS.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      const sl = mk(gS, sleeper, x, .06, z); sl.rotation.y = G; sl.userData.noCast = true; sl.receiveShadow = true; }
    [-1, 1].forEach(sg => { const [rx, rz] = S2W(RU + sg * .62, 2); const r = mk(new THREE.BoxGeometry(.09, .1, VL, 1, 1, VL), rail, rx, .14, rz); r.rotation.y = G; r.userData.noCast = true; });
    /* la halte : quai le long de la voie */
    const PU = RU + 2.35, stone = C('#cfc3ad', { roughness: .9, bumpScale: .012 }), green = C('#2f6b4f'), cream = C('#f3e7cf'), dark = C('#3a3a48');
    const at = (u, v, y, geo, m) => { const [px, pz] = S2W(u, v); const o = mk(geo, m, px, y, pz); o.rotation.y = G; return o; };
    at(PU, 3.2, .14, rbox(1.9, .28, 7.4, .05, 2), stone); at(PU - .9, 3.2, .29, rbox(.14, .04, 7.4, .02, 1), C('#f2c200', { bumpScale: 0 }));
    [1.4, 5.0].forEach(v => at(PU + .55, v, 1.45, cyl(.055, .055, 2.3, 8), green));
    at(PU + .25, 3.2, 2.62, rbox(1.7, .12, 4.6, .05, 2), green); at(PU + .25, 3.2, 2.53, rbox(1.75, .06, 4.7, .03, 1), cream);
    at(PU + .45, 3.2, .62, rbox(.44, .09, 2.1, .03, 2), C('#b07a4a')); at(PU + .7, 3.2, .9, rbox(.08, .45, 2.1, .03, 1), C('#b07a4a'));
    [2.3, 4.1].forEach(v => at(PU + .45, v, .43, rbox(.36, .3, .08, .02, 1), dark));
    /* panneau STATION sur deux poteaux, au bout du quai côté caméra */
    const [sx, sz] = S2W(PU, -.2), sg = new THREE.Group(); scene.add(sg); sg.position.set(sx, 0, sz); sg.rotation.y = G; sg.userData.popStation = { u: PU }; /* (09/12) repère pour le pop-up */
    [-.75, .75].forEach(dx => mk(cyl(.045, .045, 2.0, 8), green, dx, 1.0, 0, sg));
    mk(rbox(1.75, .5, .08, .04, 2), green, 0, 2.05, 0, sg);
    const lab = mk(new THREE.PlaneGeometry(1.55, .38), new THREE.MeshBasicMaterial({ map: labelTex({ gb: 'STATION', pl: 'DWORZEC', fr: 'GARE' }[COUNTRY] || 'STATION', 512, 130, true), transparent: true }), 0, 2.05, .05, sg); lab.userData.keep = true;
    { const [cx, cz] = S2W(PU, 3.2); colliders.push({ x: cx, z: cz, r: 1.2 }); colliders.push({ x: sx, z: sz, r: .5 }); sblob(cx, cz, 1.3, 3.6, G); }
    /* le train : une locomotive verte et deux voitures crème, qui arrive, s'arrête à la halte, puis repart */
    trainG = new THREE.Group(); scene.add(trainG); trainG.rotation.y = G; trainG.userData.popTrain = true;
    const red = C('#c8463a'), gold = C('#e2b64a', { roughness: .35 }), maroon = C('#7a2f3a'), glass = C('#cfe4ee', { roughness: .15 }), black = C('#2b2b33');
    const wheels = (z0, n, gp) => { for (let k = 0; k < n; k++) [-1, 1].forEach(sd => { const w = mk(G_('trW', () => cyl(.2, .2, .1, 14)), black, sd * .52, .26, z0 + k * .7, gp); w.rotation.z = Math.PI / 2; }); };
    /* locomotive (devant = côté z négatif, le sens de la marche) */
    const loco = new THREE.Group(); trainG.add(loco);
    mk(rbox(1.1, .22, 2.6, .05, 2), black, 0, .42, 0, loco);
    const boiler = mk(cyl(.42, .42, 1.6, 18), green, 0, .95, -.35, loco); boiler.rotation.x = Math.PI / 2;
    mk(cyl(.44, .44, .08, 18), gold, 0, .95, -1.12, loco).rotation.x = Math.PI / 2; mk(cyl(.44, .44, .08, 18), gold, 0, .95, -.2, loco).rotation.x = Math.PI / 2;
    mk(cyl(.12, .16, .5, 12), black, 0, 1.55, -.85, loco); mk(cyl(.17, .12, .12, 12), black, 0, 1.84, -.85, loco);
    mk(rbox(1.15, 1.1, .95, .06, 2), green, 0, 1.08, .75, loco); mk(rbox(1.3, .1, 1.1, .05, 2), red, 0, 1.68, .75, loco);
    [-1, 1].forEach(sd => mk(rbox(.04, .38, .5, .02, 1), glass, sd * .58, 1.25, .75, loco));
    mk(rbox(1.15, .14, .14, .04, 2), red, 0, .5, -1.32, loco); mk(sph(.09, 10), C('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: .6 }), 0, 1.0, -1.2, loco);
    wheels(-.8, 3, loco);
    /* deux voitures */
    [3.0, 5.6].forEach(z0 => { const car = new THREE.Group(); car.position.z = z0; trainG.add(car);
      mk(rbox(1.15, .18, 2.3, .05, 2), black, 0, .42, 0, car); mk(rbox(1.15, .85, 2.3, .07, 2), cream, 0, 1.0, 0, car); mk(rbox(1.17, .22, 2.32, .05, 2), maroon, 0, .66, 0, car);
      mk(rbox(1.25, .12, 2.4, .06, 2), C('#55606e'), 0, 1.48, 0, car);
      [-1, 1].forEach(sd => [-.6, 0, .6].forEach(dz => mk(G_('trWin', () => rbox(.04, .3, .4, .02, 1)), glass, sd * .58, 1.12, dz, car)));
      wheels(-.6, 2, car); wheels(.6, 1, car); });
    trainG.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.noCut = true; } });
    trainG.visible = false;
    /* (30/11) le train modelé (Meshy, « Clay Train Journey ») : la locomotive est du côté −x du modèle, on la tourne vers l'avant (−z) */
    glbProp(trainG, 'assets/train.glb?v=1', { rot: -Math.PI / 2, noCut: true }); }
  { const [x, z] = S2W(U_BUS, V_BUS); colliders.push({ x, z, r: .1 }); }
  /* barrière du parc (à gauche de l'écran), fermée jusqu'au chapitre 2 : un portail et une clôture basse qui longe le parc */
  { const wood = C('#b07a4a'), woodD = C('#9a6a40');
    { const [x, z] = S2W(U_PARK, V_PARK), g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z); g.rotation.y = G + Math.PI / 2;
      [-1.6, 1.6].forEach(dx => { mk(rbox(.26, 1.5, .26, .07, 2), woodD, dx, .75, 0, g); mk(sph(.17, 10), wood, dx, 1.55, 0, g); });
      [.45, .9].forEach(y => mk(rbox(3.2, .12, .1, .04, 2), wood, 0, y, 0, g)); mk(rbox(.1, .6, .08, .03, 1), wood, -.8, .68, 0, g).rotation.z = .9; mk(rbox(.1, .6, .08, .03, 1), wood, .8, .68, 0, g).rotation.z = -.9;
      colliders.push({ x, z, r: 1.0 }); }
    for (let v = -6.6; v <= 11; v += 1.6) { if (Math.abs(v - V_PARK) < 2.2) continue; [-.8, 0, .8].forEach(dv => { const [ax, az] = S2W(U_PARK, v + dv); groundAO.push([ax, az, .32, .4]); }); const g = new THREE.Group(), [x, z] = S2W(U_PARK, v); scene.add(g); g.position.set(x, 0, z); g.rotation.y = G + Math.PI / 2;
      mk(G_('fpost', () => rbox(.16, .9, .16, .05, 2)), woodD, -.8, .45, 0, g); mk(G_('frail', () => rbox(1.6, .1, .08, .03, 1)), wood, 0, .62, 0, g); mk(G_('frail2', () => rbox(1.6, .1, .08, .03, 1)), wood, 0, .32, 0, g); } }
  /* les deux bouts de la rue : arbres (le parc derrière la barrière), buissons et massifs de fleurs, un banc et un réverbère près de l'arrêt */
  const ENDS_T = [[-23.2, 9.6, 1.1], /* (30/11) déplacé : il bouchait le passage avec l'étal de la boutique de souvenirs */ [-17, -5.6, .95], [-23.5, -5, 1.0], [-30, 7, 1.2], [-30.5, -2, 1.05], [-27, 12, 1.0],
    [24.2, 10.6, 1.05], [17.5, -5.4, .95], /* (29/11) l'arbre de 18.5 / 8.6 cachait Rosa et sa boutique */ [25.5, 4.8, 1.15], [27.5, -1.5, 1.05], [25, -6, 1.0], [30, 7.5, 1.2], [29.5, 1.5, .95]];
  ENDS_T.forEach(([u, v, sc]) => { const [x, z] = S2W(u, v); tree(x, z, sc); });
  if (COUNTRY === 'mx') { /* (07/12) Coyoacán : cactus cierges et agaves dans de gros pots de terre cuite, entre les maisons */
    const cg = C('#3f8a4a', { roughness: .7 }), cg2 = C('#57a85a', { roughness: .7 }), terra = C('#c9683f', { roughness: .85 }), fl = C('#ff5fa2');
    B.forEach((sp, i) => { if (i >= B.length - 2) return; const a = a0 + span * (i + .5) / (B.length - 1), p = toStreet(...spotAt(a, 9.9)), g = at('cactus', p.x, p.z, a);
      mk(cyl(.34, .26, .5, 14), terra, 0, .25, 0, g); mk(new THREE.TorusGeometry(.34, .05, 8, 18), terra, 0, .5, 0, g).rotation.x = Math.PI / 2;
      if (i % 2) { /* agave : une rosette de feuilles pointues */
        for (let k = 0; k < 9; k++) { const th = k / 9 * TAU, l = mk(G_('agave', () => new THREE.ConeGeometry(.09, .75, 6).translate(0, .37, 0)), k % 2 ? cg : cg2, 0, .5, 0, g); l.rotation.set(0, th, 0); l.rotateZ(.75 + (k % 3) * .12); }
      } else { /* cierge à deux bras, une fleur rose au sommet */
        mk(lump(cyl(.17, .19, 1.5, 10), .02), cg, 0, 1.25, 0, g); mk(sph(.17, 10), cg, 0, 2.0, 0, g); mk(sph(.07, 8), fl, 0, 2.2, 0, g);
        [[-1, .95, .55], [1, 1.25, .45]].forEach(([sd, y, h]) => { mk(cyl(.1, .1, .3, 8), cg2, sd * .28, y, 0, g).rotation.z = Math.PI / 2; mk(cyl(.1, .11, h, 8), cg2, sd * .42, y + h / 2, 0, g); mk(sph(.1, 8), cg2, sd * .42, y + h, 0, g); });
      }
      colliders.push({ x: p.x, z: p.z, r: .45 }); sblob(p.x, p.z, .6); });
    /* le volcan au loin (le Popocatépetl), sommet enneigé, noyé dans la brume */
    { const [vx, vz] = S2W(9, 118), vm = C('#7f78a6', { roughness: 1, bumpScale: 0 }), v1 = mk(new THREE.ConeGeometry(52, 36, 28, 1, true), vm, vx, 16, vz), v2 = mk(new THREE.ConeGeometry(13.2, 9.2, 28), C('#f4f2fa', { roughness: 1, bumpScale: 0 }), vx, 29.6, vz);
      v1.userData.noCast = v2.userData.noCast = true; v1.castShadow = v2.castShadow = false;
      const [wx, wz] = S2W(-34, 112), v3 = mk(new THREE.ConeGeometry(40, 20, 24, 1, true), C('#8d86b0', { roughness: 1, bumpScale: 0 }), wx, 8, wz); v3.userData.noCast = true; v3.castShadow = false; }
  }
  const FL = ['#ff6f91', '#ffd35a', '#fff4e2', PAL.walls[4], PAL.accent];
  const BEDS = [[-14, -4.6], [-9, -5.6], [9, -5.6], [14, -4.6], [-20.5, 7.5], [20.5, 7.5], [-19.5, -2.5], [19.5, -2.8], [24, 9.5], [-24, 9]];
  /* (30/11) buissons fleuris plus jolis (en attendant un modèle Meshy) : trois boules de feuillage de verts différents, plus hautes et rondes,
     et de petites fleurs à cinq pétales posées dessus (au lieu d'une galette verte à pois) */
  const petG = G_('pet2', () => sph(.05, 6).scale(1, .45, 1)), ctrG = G_('ctr2', () => sph(.04, 6)), ctrM = C('#ffd35a');
  BEDS.forEach(([u, v], k) => { const [x, z] = S2W(u, v), lumps = [[0, 0, .5, .62], [.42, .12, .36, .46], [-.4, -.1, .38, .5]];
    lumps.forEach(([dx, dz, r, h], j) => { const m = mk(lump(sph(r, 14), .05, 3), C(shade(PAL.leaf, [-.04, .05, -.1][j] + rnd(-.03, .03))), x + dx, h * .55, z + dz); m.scale.set(1, h / r * .85, 1); });
    for (let j = 0; j < 8; j++) { const L0 = lumps[j % 3], a = j * 2.4 + k, rr = L0[2] * (.25 + .5 * ((j * 37) % 10) / 10), fx = x + L0[0] + Math.cos(a) * rr, fz = z + L0[1] + Math.sin(a) * rr, fy = L0[3] * .55 + L0[3] * .85 * Math.sqrt(Math.max(0, 1 - (rr / L0[2]) ** 2)) + .01, col = C(FL[(j + k) % 5]);
      mk(ctrG, ctrM, fx, fy + .015, fz); for (let q = 0; q < 5; q++) { const b = q / 5 * TAU; mk(petG, col, fx + Math.cos(b) * .055, fy, fz + Math.sin(b) * .055); } }
    colliders.push({ x, z, r: .8 }); });
  { const b = new THREE.Group(), [x, z] = S2W(U_BUS + 2.2, V_BUS - 3.6); scene.add(b); b.position.set(x, 0, z); b.rotation.y = G; /* (30/11) hors du chemin (il était posé dessus) */
    mk(rbox(1.6, .14, .55, .06, 2), woodM, 0, .48, 0, b); const bk = mk(rbox(1.6, .42, .12, .06, 2), woodM, 0, .84, -.24, b); bk.rotation.x = .16; [-.65, .65].forEach(dx => { mk(rbox(.1, .48, .5, .04, 2), iron, dx, .24, 0, b); const p = mk(rbox(.09, .5, .09, .04, 2), iron, dx, .7, -.21, b); p.rotation.x = .16; });
    colliders.push({ x, z, r: .85 }); sblob(x, z, 1.0, .5, G); }
  /* petites touffes d'herbe groupées (pied des arbres, des massifs, de la haie, de la clôture, au bord du chemin) : plus en vrac dans l'herbe */
  { const spots = [];
    ENDS_T.forEach(([u, v]) => spots.push([u, v, 3]));
    BEDS.forEach(([u, v]) => spots.push([u, v, 2]));
    for (let k = -13; k <= 13; k += 2) spots.push([k * 1.55 + rnd(-.3, .3), -7.45, 2]);
    for (let v = -6; v <= 10; v += 3.2) spots.push([U_PARK - .35, v, 2]);
    for (let k = 0; k < 14; k++) { const u = rnd(-UMAX, UMAX), sg = k % 2 ? 1 : -1, v = pathV(u) + sg * rnd(1.45, 1.7) * (sg > 0 ? .55 : 1); spots.push([u, v, 1]); }
    const TN = spots.reduce((a, s2) => a + s2[2] * (mobile ? 3 : 4), 0), tg = new THREE.ConeGeometry(.045, .17, 5).translate(0, .085, 0);
    const im = new THREE.InstancedMesh(tg, C(shade(PAL.leaf, -.04), { bumpScale: 0 }), TN), o = new THREE.Object3D(); let n = 0;
    const fT = [], fg = new THREE.InstancedMesh(G_('fl3', () => sph(.055, 8)), C('#ffffff', { bumpScale: 0 }), 60), col = new THREE.Color();
    spots.forEach(([u, v, w], si) => { const cnt = w * (mobile ? 3 : 4); for (let j = 0; j < cnt && n < TN; j++) { const a = rnd(0, TAU), r = rnd(.25, .4 + w * .28), [x, z] = S2W(u + Math.cos(a) * r, v + Math.sin(a) * r * .7);
      o.position.set(x, 0, z); o.rotation.set(rnd(-.25, .25), rnd(0, TAU), rnd(-.25, .25)); o.scale.setScalar(rnd(.6, 1.05)); o.updateMatrix(); im.setMatrixAt(n++, o.matrix);
      if (j < 2 && si % 3 === 0 && fT.length < 60) fT.push([x + rnd(-.12, .12), z + rnd(-.12, .12), FL[si % 5]]); } });
    im.count = n; im.userData.noCast = true; scene.add(im);
    fT.forEach(([x, z, c], i) => { o.position.set(x, .2, z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); fg.setMatrixAt(i, o.matrix); fg.setColorAt(i, col.set(c)); });
    fg.count = fT.length; if (fg.instanceColor) fg.instanceColor.needsUpdate = true; fg.userData.noCast = true; scene.add(fg); }
  /* la maison d'Arthur : sur la colline, au-delà de la barrière du parc ; on la voit en marchant vers la droite */
  { const [x, z] = S2W(UMAX + 11, 9), hill = mk(lump(sph(9, 24), .05, 2), C('#45a028', { roughness: 1, bumpScale: 0 }), x, -3.4, z); hill.scale.set(1, .62, 1);
    const g = new THREE.Group(); scene.add(g); g.position.set(x, 2.3, z); g.rotation.y = G;
    mk(lump(rbox(4.2, 2.6, 3.4, .3, 5), .03, .7), C('#f7e7c4'), 0, 1.3, 0, g);
    const roof = mk(new THREE.ConeGeometry(3.3, 1.9, 4), C('#e2604e'), 0, 3.5, 0, g); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, .82);
    mk(rbox(.5, 1.1, .5, .1, 2), C('#b07a4a'), 1.1, 4.1, .2, g); mk(rbox(.8, 1.4, .1, .05, 2), C('#22b2a0'), 0, .7, 1.72, g);
    [-1.3, 1.3].forEach(dx => mk(rbox(.7, .7, .1, .05, 2), C('#9fcbef', { roughness: .2 }), dx, 1.6, 1.72, g)); }
}
buildSigns();
let bakerySign = null; /* enseigne à part (servait à l'essai Meshy) : plus utilisée */
leaves.forEach(L => { respawnLeaf(L); L.y = rnd(0, 3); });
{ const im = new THREE.InstancedMesh(G_('blobG', () => new THREE.CircleGeometry(1, 24)), BLOB, sblobs.length), o = new THREE.Object3D();
  sblobs.forEach(([x, z, sx, sz, yw], i) => { o.position.set(x, .068, z); o.rotation.set(-Math.PI / 2, yw, 0, 'YXZ'); o.scale.set(sx, sz, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.renderOrder = 1; im.frustumCulled = false; scene.add(im); }
/* carte au sol de l'herbe (72 m × 72 m, 512 px) : bord du chemin et pied des objets un peu plus sombres.
   Dessinée une fois dans un canevas ; seule l'ombre portée du tracé (décalé hors du canevas) est gardée : un flou qui marche partout, Safari compris. */
if (grassTop.setGrassMap) {
  const S = 72, W = 512, k = W / S, cv = document.createElement('canvas'); cv.width = cv.height = W;
  const g = cv.getContext('2d'), X = x => (x + S / 2) * k, Z = z => (z + S / 2) * k, OFF = W * 2;
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, W);
  g.shadowOffsetX = OFF;
  /* le long du chemin : bande sombre qui dépasse d'environ 40 cm du bord brun */
  g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = .55 * k; g.lineWidth = 2 * 1.5 * k; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#000';
  g.beginPath(); PATHLINE.forEach(([x, z], i) => i ? g.lineTo(X(x) - OFF, Z(z)) : g.moveTo(X(x) - OFF, Z(z))); g.stroke();
  /* pied des objets : arbres, massifs, bancs, haie, clôture… (pas les habitants, qui bougent) */
  const spot = (x, z, r, a) => { g.shadowColor = 'rgba(0,0,0,' + a + ')'; g.shadowBlur = Math.max(2, r * .9 * k); g.fillStyle = '#000'; g.beginPath(); g.arc(X(x) - OFF, Z(z), Math.max(1, r * .75 * k), 0, TAU); g.fill(); };
  colliders.forEach(c => { if (!c.npc && c.r < 2) spot(c.x, c.z, c.r * 1.15, .45); });
  groundAO.forEach(([x, z, r, a]) => spot(x, z, r, a));
  const t = new THREE.CanvasTexture(cv); t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  grassTop.setGrassMap(t, -S / 2, -S / 2, S);
}

tmark('rue, herbe');
/* regroupement des objets immobiles : beaucoup moins d'appels de dessin */
if (/[?&]trimesure\b/.test(location.search)) { /* (08/12) mesure : triangles par objet, avant la fusion du décor */ const by = {}; scene.traverse(o => { if (!o.isMesh || !o.geometry) return; const g = o.geometry; let n = (g.index ? g.index.count : g.attributes.position.count) / 3; if (o.isInstancedMesh) n *= o.count; let p = o, k = '?'; while (p) { if (p.userData && p.userData.id) { k = p.userData.id; break; } p = p.parent; } by[k] = (by[k] || 0) + n; }); window.PVTRI = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, n]) => k + ' ' + Math.round(n / 100) / 10 + 'k'); }
PVClay.bake(scene);
/* mode léger : les décors fixes (façades, étals, lampadaires, cabine, château) de toutes les maisons sont fusionnés
   en quelques grands objets, une fois par matière : beaucoup moins d'appels de dessin, surtout sur téléphone.
   Les objets ne se touchent plus : on garde seulement leur boîte, pour l'étiquette du mot. ?nobigbake pour comparer. */
let bakeRoot = null;
(function bigBake() {
  if (/[?&]nobigbake\b/.test(location.search)) return;
  const ids = new Set(B.filter((b, i) => !OPEN(i)).map(b => b.id).concat(['stall', 'streetlamp', 'phonebox', 'castle', 'bench', 'pillory']) /* (04/12) bancs et pilori : immobiles, ~8 appels de dessin de moins */);
  const root = new THREE.Group(); scene.add(root); scene.updateMatrixWorld(true);
  hits.forEach(o => {
    if (!ids.has(o.userData.id)) return;
    o.userData.box = new THREE.Box3().setFromObject(o);
    const list = [];
    o.traverse(c => { if (c.isMesh && !c.isInstancedMesh && !c.isSkinnedMesh && c.visible && !c.children.length && c.material && !Array.isArray(c.material) && !c.material.transparent && !c.material.map && (c.userData.baked || !Object.keys(c.userData).length)) list.push(c); });
    list.forEach(c => { const m = c.matrixWorld.clone(); c.parent.remove(c); m.decompose(c.position, c.quaternion, c.scale); delete c.userData.baked; root.add(c); });
  });
  PVClay.bake(root); bakeRoot = root;
})();

tmark('regroupement');
/* ombres : sur téléphone, la carte d'ombre n'est recalculée que quand le soleil bouge (toutes les 5 s),
   et les personnages, oiseaux et feuilles n'en projettent pas (ils ont une ombre douce peinte au sol) */
const castOK = o => { if (o.userData.noCast) return false; for (let q = o; q; q = q.parent) { if (q.userData.noCastTree) return false; if (mobile && q.userData.dyn) return false; } return true; }; /* (07/12) noCastTree : passants, pigeons, nuages ne projettent plus d'ombre dans la carte (ils gardent leur ombre peinte) */
scene.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && o !== sky && o.material && !Array.isArray(o.material) && !o.material.transparent) { o.castShadow = castOK(o); o.receiveShadow = true; } });
/* les tout petits détails (yeux, boutons, dents…) ne projettent pas d'ombre */
scene.updateMatrixWorld(true);
{ const sc = new THREE.Vector3(); scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.castShadow && o.geometry) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); o.getWorldScale(sc); if (o.geometry.boundingSphere.radius * Math.max(sc.x, sc.y, sc.z) < .09) o.castShadow = false; } }); }
grass.receiveShadow = true;
if (mobile) { R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; }
/* (03/12) ordinateur : la carte d'ombres n'est refaite qu'une image sur deux (les ombres suivent les personnages sans qu'on voie la différence, gain GPU) */
else { R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; }
let dynOff = false, shF = 0, shSunDir = null, shMoveF = 0, shSig = 0, shWhy = '', shParts = {};
/* (07/12) signature de position de ce qui projette une ombre ; elle change dès que le joueur, un habitant (hors passants), un chat ou le train bouge */
function dynShadowMoved(t) {
  let sg = 0, busy = '', parts = {};
  if (talking) busy = 'dialogue'; else if (locked) busy = 'scène';
  if (me) { const q = me.g.position; parts.me = q.x * 1.3 + q.z * 1.7 + me.g.rotation.y; }
  for (let i = 0; i < people.length; i++) { const o = people[i]; if (o.id === 'passerby' || !o.grp.visible) continue; const q = o.grp.position; parts['p:' + o.id] = q.x * 1.1 + q.z * 1.9 + o.grp.rotation.y; if (!busy && (o.go || o.appr || o.wave > 0 || o.happy > 0)) busy = 'geste:' + o.id; }
  for (let i = 0; i < cats.length; i++) { const q = cats[i].g.position; parts['c' + i] = q.x * 1.2 + q.z * 1.6 + cats[i].g.rotation.y; }
  if (typeof trainG !== 'undefined' && trainG && trainG.visible) { const q = trainG.position; parts.train = q.x * 1.4 + q.z * 1.5; }
  let why = busy; for (const k in parts) { sg += parts[k]; const d = Math.abs(parts[k] - (shParts[k] || 0)); if (d > .002 && !why) why = k; shParts[k] = parts[k]; }
  shWhy = why; shSig = sg; return !!why;
}

tmark('ombres');
/* ---------- lumière qui suit l'heure ---------- */
const KF = [
  [0, '#0b1033', '#1f2a5a', '#0e1228', '#9fb2ff', .28, '#3a4680', '#1a1630', .38, '#1a2350', 1, 1],
  [5, '#141a48', '#3d3f78', '#16163a', '#a0a8ff', .3, '#3d4680', '#1a1630', .4, '#2a2d5e', 1, .7],
  [6.5, '#4a5ea8', '#f2a37a', '#a08a9a', '#ffb48a', .8, '#a6a8d0', '#5a4038', .5, '#e8a58a', .55, .1],
  [8, '#6fa8e8', '#cfe6f5', '#9ab7c9', '#ffe4c0', 1.25, '#cfe6ff', '#7a5438', .62, '#cfe2ee', 0, 0],
  [13, '#4f92e2', '#d2eafa', '#a8c4d6', '#fff0dc', 1.4, '#cfe4ff', '#7a5438', .68, '#d6ecfa', 0, 0],
  [16.5, '#6d8fd0', '#ffd7a8', '#e2c2aa', '#ffd08a', 1.2, '#c8d0f0', '#7a5438', .6, '#f3d0aa', .15, 0],
  [18.3, '#4a5a9a', '#ff9f6a', '#c08a86', '#ff8f5a', .8, '#b0a0c8', '#5a3a3a', .5, '#eba07a', .65, .05],
  [19.6, '#252a68', '#7a5a9a', '#2a2448', '#a6aaff', .38, '#5a5a90', '#2a2030', .42, '#4a4278', 1, .5],
  [21, '#0e1438', '#26305e', '#10142e', '#9fb2ff', .3, '#3a4680', '#1a1630', .38, '#1d2654', 1, .9],
  [24, '#0b1033', '#1f2a5a', '#0e1228', '#9fb2ff', .28, '#3a4680', '#1a1630', .38, '#1a2350', 1, 1]
];
/* (04/12) lumière différente pour la Pologne : plus saturée/contrastée (lumière d'Europe centrale) que la douceur écossaise par défaut */
if (COUNTRY === 'pl') KF.forEach(row => row.forEach((v, i) => { if (typeof v !== 'string') return; const c = new THREE.Color(v), h = {}; c.getHSL(h); c.setHSL(h.h, Math.min(1, h.s * 1.18), h.l); row[i] = '#' + c.getHexString(); }));
/* (07/12) Mexico : lumière d'altitude, ciel bleu dur, couleurs très saturées, soleil plus chaud */
/* (08/12) Florence « carnet d'aquarelle » : couleurs lavées et réchauffées, comme une aquarelle sur papier crème */
if (COUNTRY === 'it') KF.forEach(row => row.forEach((v, i) => { if (typeof v !== 'string') return; const c = new THREE.Color(v), h = {}; c.getHSL(h); c.setHSL(h.h + (h.h > .5 ? -.02 : .01), h.s * .72, Math.min(.92, h.l * 1.04 + .02)); row[i] = '#' + c.getHexString(); }));
if (COUNTRY === 'mx') KF.forEach(row => row.forEach((v, i) => { if (typeof v !== 'string') return; const c = new THREE.Color(v), h = {}; c.getHSL(h); c.setHSL(i === 4 ? h.h * .92 : h.h, Math.min(1, h.s * 1.45), i === 2 || i === 9 ? h.l * .96 : h.l); row[i] = '#' + c.getHexString(); }));
const cA = new THREE.Color(), cB = new THREE.Color();
const lerpC = (target, a, b, t) => { cA.set(a); cB.set(b); target.copy(cA.lerp(cB, t)); return target; };
let lightsOn = 0, hourNow = 12;
/* couleurs des reflets de la place (la boulangerie met les siennes quand on y entre : on les remet à chaque image) */
const envT = new THREE.Color(), envH = new THREE.Color(), envG = new THREE.Color();
function clayEnv() { const E = PVClay.U; E.envT.value.copy(envT); E.envH.value.copy(envH); E.envG.value.copy(envG); }
function applyHour(h) {
  evt('heure');
  hourNow = h; let i = 0; while (i < KF.length - 2 && KF[i + 1][0] <= h) i++;
  const a = KF[i], b = KF[i + 1], t = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0])));
  lerpC(skyU.top.value, a[1], b[1], t).convertSRGBToLinear(); lerpC(skyU.hor.value, a[2], b[2], t).convertSRGBToLinear(); lerpC(skyU.bot.value, a[3], b[3], t).convertSRGBToLinear();
  lerpC(sun.color, a[4], b[4], t); sun.intensity = (a[5] + (b[5] - a[5]) * t) * (1.5 - (a[10] + (b[10] - a[10]) * t) * .3);
  lerpC(hemi.color, a[6], b[6], t); lerpC(hemi.groundColor, a[7], b[7], t); hemi.intensity = (a[8] + (b[8] - a[8]) * t) * .58;
  lerpC(scene.fog.color, a[9], b[9], t).convertSRGBToLinear();
  lightsOn = a[10] + (b[10] - a[10]) * t; PVClay.U.day.value = 1 - lightsOn * .75; starMat.opacity = a[11] + (b[11] - a[11]) * t;
  const golden = Math.max(0, 1 - Math.abs(h - 18) / 2.2), dawn = Math.max(0, 1 - Math.abs(h - 7) / 1.5);
  GRADE.uniforms.tint.value.set(1 + golden * .06 + dawn * .03 - lightsOn * .06, 1 - lightsOn * .02, 1 - golden * .07 + lightsOn * .07);
  GRADE.uniforms.sat.value = 1.24 - lightsOn * .14;
  moteMat.color.set(lightsOn > .5 ? '#fff27a' : '#fff2c8'); moteMat.size = lightsOn > .5 ? .13 : .085;
  const day = h >= 6 && h <= 20, el = day ? Math.sin((h - 6) / 14 * Math.PI) : .55, az = (h / 24) * TAU + 1.2;
  /* soleil jamais très haut (au plus ~40°) : les façades restent éclairées de biais et les ombres s'allongent sur la place */
  const e = .1 + el * .62;
  const dir = day ? new THREE.Vector3(Math.cos(az) * Math.cos(e), Math.sin(e), Math.sin(az) * Math.cos(e)) : new THREE.Vector3(-Math.cos(az) * .6, .7, -Math.sin(az) * .6);
  dir.normalize(); skyU.sunDir.value.copy(dir); sun.position.copy(dir).multiplyScalar(45); sun.target.position.set(0, 0, 0);
  skyU.sunCol.value.copy(day ? sun.color : new THREE.Color('#dfe6ff')).convertSRGBToLinear().multiplyScalar(day ? 1 : .55);
  winMats.forEach(m => { m.emissiveIntensity = lightsOn * .95; }); shopGlass.emissiveIntensity = .1 + lightsOn * 1.15; clockMats.forEach(m => { m.emissiveIntensity = lightsOn * .28; });
  lampMats.forEach(m => { m.emissiveIntensity = .15 + lightsOn * 2.2; });
  halos.forEach(s => { s.material.opacity = lightsOn * .85; });
  lampLights.forEach(p => { p.intensity = lightsOn * 1.4; });
  PVClay.U.fill.value.set('#ffe4c8').convertSRGBToLinear().multiplyScalar(.05 + lightsOn * .32); poolM.opacity = lightsOn * .5; if (signMat) signMat.emissiveIntensity = .05 + lightsOn * .3; if (bakerySign) bakerySign.material.emissiveIntensity = .05 + lightsOn * .3;
  if (!shSunDir || shSunDir.angleTo(dir) > .009) { R.shadowMap.needsUpdate = true; evt('ombres (soleil)'); shSunDir = (shSunDir || new THREE.Vector3()).copy(dir); } /* (06/12) avant : toutes les 5 s */
  R.toneMappingExposure = .86 + lightsOn * .14;
  /* reflets de la pâte : ciel, horizon et sol chaud du moment */
  { const k = 1 - lightsOn * .6; envT.copy(skyU.top.value).multiplyScalar(k); envH.copy(skyU.hor.value).multiplyScalar(k); envG.set(shade(PAL.ground, -.15)).convertSRGBToLinear().multiplyScalar(k * .8); }
  if (DA_AC) {
    const dk = 1 - lightsOn; /* soleil nettement plus doux le jour : l'herbe au soleil ne blanchit plus (ACES écrasait les clairs) et l'écart lumière/ombre reste ~1,6 */
    hemi.intensity *= 1.3 + dk * .1; sun.intensity *= .95 - dk * .56; GRADE.uniforms.sat.value = 1.12 - lightsOn * .04; GRADE.uniforms.con.value = 1.03; R.toneMappingExposure += .02;
    skyU.top.value.lerp(new THREE.Color('#5fb4ee').convertSRGBToLinear(), .65 * dk); skyU.hor.value.lerp(new THREE.Color('#e6f6ff').convertSRGBToLinear(), .6 * dk);
  }
  const hm = h % 12, mm = (h * 60) % 60;
  hands.forEach(([hh, mh]) => { hh.rotation.z = -(hm / 12) * TAU; mh.rotation.z = -(mm / 60) * TAU; });
}
const realHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
let hourOverride = null;
applyHour(realHour());

/* ---------- déplacement à la première personne ---------- */
const pos = new THREE.Vector3(...(() => { const [x, z] = RONDE ? S2W(0, -4.5) : S2W(-UMAX + 2.5, 1); return [x, 1.45, z]; })());
let yaw = G, pitch = -.06, tYaw = G, tPitch = -.06, target = null, bob = 0;
let camYaw = G, camPitch = .54 /* (03/12) .66 → .54 : caméra un peu plus basse, on voit plus loin devant */, camInit = false; const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), _cw = new THREE.Vector3(), _cl = new THREE.Vector3();
const vel = new THREE.Vector3(), wish = new THREE.Vector3();
let stuckT = 0;
const keys = {}, fwd = new THREE.Vector3(), right = new THREE.Vector3();
addEventListener('keydown', e => { if (!H.active() || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return; keys[e.key.toLowerCase()] = true; });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
function collide(p) {
  { let [u, v] = W2S(p.x, p.z); u = Math.max(-UMAX, Math.min(UMAX, u)); v = Math.max(-7, Math.min(frontV(u), v)); const [x, z] = S2W(u, v); p.x = x; p.z = z; }
  { const ex = p.x - dog.d.position.x, ez = p.z - dog.d.position.z, dd = Math.hypot(ex, ez); if (dd < .6 && dd > 1e-4) { p.x = dog.d.position.x + ex / dd * .6; p.z = dog.d.position.z + ez / dd * .6; } }
  people.forEach(o => { if (o.mode !== 'walk') return; const ex = p.x - o.grp.position.x, ez = p.z - o.grp.position.z, dd = Math.hypot(ex, ez), rr = .75; if (dd < rr && dd > 1e-4) { p.x = o.grp.position.x + ex / dd * rr; p.z = o.grp.position.z + ez / dd * rr; } });
  for (let it = 0; it < 4; it++) colliders.forEach(c => { if (c.off || (c.o && !c.o.grp.visible)) return; const ex = p.x - c.x, ez = p.z - c.z, dd = Math.hypot(ex, ez), rr = c.r + .25; if (dd < rr && dd > 1e-4) { p.x = c.x + ex / dd * rr; p.z = c.z + ez / dd * rr; } });
}
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), tip = $('hover');
canvas.style.cursor = PVClay.cursor.hand;
let down = null, hov = null;
function pick(e) {
  const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam);
  const hs = ray.intersectObjects(hits, true); if (!hs.length) return null;
  /* les objets ne se touchent plus (ça gênait la marche) : on passe à travers jusqu'au sol ou à un habitant */
  for (const h of hs) { let o = h.object; while (o && !o.userData.id) o = o.parent; if (!o || !o.visible) continue; const id = o.userData.id; if (id === 'square' || id === 'cat' || id.startsWith('npc:') || id.startsWith('gift:') || o.userData.collect) return { id, point: h.point, dist: h.distance, obj: o }; }
  /* (30/11) sauf les chats : on doit pouvoir les toucher pour les caresser, les nourrir, les adopter (sinon l'adoption était introuvable) */
  return null;
}
/* doigts et souris : un doigt = regarder (glisser) ou marcher / toucher (tap) ; deux doigts = zoom (pincer) ;
   molette = zoom. Pendant un geste à deux doigts, ni rotation ni clic parasite. */
const touches = new Map(); let pinch = null, multi = false, zoomT = 1, zoomV = 1;
const ZMIN = .75, ZMAX = /[?&]large\b/.test(location.search) ? 1.7 : 1.15, /* (08/12) ?large : vue plus large, pour les captures et les vidéos de présentation */ /* (29/11) .5 : la caméra finissait collée aux têtes */ setZoom = z => { zoomT = Math.max(ZMIN, Math.min(ZMAX, z)); };
const spread = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
canvas.addEventListener('pointerdown', e => {
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ }
  if (touches.size === 1) { multi = false; down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0, id: e.pointerId }; }
  else { multi = true; down = null; joyEnd(); if (touches.size === 2) pinch = { d: spread(), z: zoomT }; }
});
canvas.addEventListener('pointermove', e => {
  if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (photo) return;
  if (pinch && touches.size >= 2) { setZoom(pinch.z * pinch.d / spread()); return; }
  if (down && down.id === e.pointerId) {
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY; down.moved += Math.abs(dx) + Math.abs(dy);
    if (down.moved > 6) { if (ACCAM) joyMove(e.clientX - down.x, e.clientY - down.y); else { const k = .0042 * zoomV; tYaw -= dx * k; tPitch = Math.max(-1.1, Math.min(1.0, tPitch - dy * k)); } }
    return;
  }
  if (e.pointerType !== 'mouse') return;
  const p = pick(e), id = p && p.id !== 'square' ? p.id : null;
  if (id !== hov) hov = id;
  canvas.style.cursor = id ? PVClay.cursor.hover : PVClay.cursor.hand;
});
function lift(e) { joyEnd(); touches.delete(e.pointerId); if (touches.size < 2) pinch = null; if (multi) { if (!touches.size) multi = false; down = null; return true; } return false; }
canvas.addEventListener('pointercancel', e => { lift(e); down = null; });
/* glisser le doigt ou la souris = un joystick : on marche dans cette direction tant qu'on reste appuyé */
const joyEl = $('joy'); let joy = null;
function joyMove(dx, dy) {
  if (locked || talking) return;
  /* (29/11) plus on glisse loin, plus on va vite : marche jusqu'à 80 px, puis on court (jusqu'à 1,45 fois) vers 150 px */
  const L = Math.hypot(dx, dy), k = L < 80 ? L / 80 : Math.min(1.45, 1 + (L - 80) / 155), ux = L ? dx / L : 0, uy = L ? dy / L : 0; joy = { x: ux * k, y: uy * k }; target = null;
  if (joyEl && down) { joyEl.style.left = down.x + 'px'; joyEl.style.top = down.y + 'px'; joyEl.classList.remove('hidden'); joyEl.firstElementChild.style.transform = 'translate(' + (ux * Math.min(1, k) * 34) + 'px,' + (uy * Math.min(1, k) * 34) + 'px)'; }
}
function joyEnd() { joy = null; if (joyEl) joyEl.classList.add('hidden'); }
canvas.addEventListener('pointerup', e => {
  if (lift(e)) return;
  if (locked || talking) { down = null; return; }
  if (photo || !down || down.id !== e.pointerId) { down = null; return; }
  const moved = down.moved; down = null; if (moved > 8) return;
  { const bb = badgePick(e); if (bb) { H.pick(bb.id, bb.g); return; } }
  let p = pick(e);
  /* aide au toucher : si le doigt tombe à côté d'un habitant, on le prend quand même */
  if (ACCAM && (!p || p.id === 'square')) { const q = nearPick(e, (mobile ? 52 : 28)); if (q) p = q; }
  if (ACCAM && (!p || p.id === 'square')) { const g = groundPick(e); if (g) { target = new THREE.Vector3(g.x, 1.45, g.z); return; } }
  if (!p) return;
  if (p.id === 'square') { target = new THREE.Vector3(p.point.x, 1.45, p.point.z); return; }
  /* (01/12) un habitant tout près du doigt passe avant le chat (Mr Pemberton ouvrait le menu du chat assis à ses pieds) */
  if (ACCAM && p.id === 'cat') { const q = nearPick(e, mobile ? 64 : 36); if (q) p = q; }
  /* (29/11) un chat : on s'approche s'il est loin, puis le petit menu Caresser / Nourrir */
  if (p.id === 'cat') {
    let o = p.obj; while (o && !o.userData.cat && o.parent) o = o.parent;
    const c = o && o.userData.cat;
    if (!c) { H.catAct && H.catAct('cat0', 'pet'); catHearts(p.obj.position || pos); return; }
    const d = Math.hypot(c.g.position.x - pos.x, c.g.position.z - pos.z);
    if (d > 1.8) { const L = d || 1; target = new THREE.Vector3(c.g.position.x + (pos.x - c.g.position.x) / L * 1.1, 1.45, c.g.position.z + (pos.z - c.g.position.z) / L * 1.1); pendingCat = c; return; }
    catMenuOpen(c); return;
  }
  /* façon Animal Crossing : on touche un habitant éloigné, ton personnage va jusqu'à lui, puis la discussion s'ouvre */
  if (ACCAM && !TALKWALK && String(p.id).startsWith('npc:')) {
    const o = people.find(q => 'npc:' + q.id === p.id);
    if (o && Math.hypot(o.grp.position.x - pos.x, o.grp.position.z - pos.z) > 2.6) {
      let sp = null; try { sp = talkPlan(o); } catch (er) { sp = null; }
      const n = o.grp.position, L = Math.hypot(n.x - pos.x, n.z - pos.z) || 1;
      target = sp ? new THREE.Vector3(sp.sx, 1.45, sp.sz) : new THREE.Vector3(n.x + (pos.x - n.x) / L * 1.6, 1.45, n.z + (pos.z - n.z) / L * 1.6);
      pendingTalk = { id: p.id, obj: p.obj }; return;
    }
  }
  H.pick(p.id, p.obj);
});
let pendingTalk = null, pendingCat = null;
/* mots des objets : quand ton personnage passe tout près d'un objet, une étiquette apparaît au-dessus ; on la touche pour voir le mot */
const wordTag = document.createElement('button'); wordTag.type = 'button'; wordTag.id = 'wordTag'; wordTag.className = 'hidden'; document.body.appendChild(wordTag);
let tagW = null, tagWL = null; let tagFor = null, tagT = 0, tagLab = ''; const _tq = new THREE.Vector3(), _tp = new THREE.Vector3();
wordTag.addEventListener('pointerdown', e => e.stopPropagation());
wordTag.addEventListener('click', e => { e.stopPropagation(); if (tagFor) H.pick(tagFor.userData.id, tagFor); });
function hideTag() { if (tagFor) { tagFor = null; wordTag.classList.add('hidden'); } }
const ALLTAGS = /[?&]tags\b/.test(location.search), OBJTAGS = /[?&]objets\b/.test(location.search), TAG_KEEP = new Set(['bakery', 'bakeryShop', 'pharmacy', 'townhall', 'phonebox']);
let stillT = 0;
function updWordTag(t, spd, dt) {
  /* moins d'encombrement : l'étiquette d'un objet n'apparaît que si tu t'arrêtes tout près (?tags : toujours, comme avant) */
  stillT = spd < .3 ? stillT + (dt || .016) : 0;
  if (t - tagT > .2) {
    tagT = t; let best = null, bd = 99, bestM = null, bdM = 99;
    /* (29/11) les lieux de la mission (cabine, pharmacie, mairie…) montrent leur étiquette dès 3,5 m, sans devoir s'arrêter */
    if (!talking) hits.forEach(o => {
      const id = o.userData.id; if (!id || id === 'square' || id === 'dog' || id.startsWith('npc:') || !o.visible) return; /* (30/11) l'étiquette « dog » ne menait à rien : retirée */
      if (qSignFor && o === qSignFor.obj) return; /* (01/12) la grande affiche orange la remplace */
      if (!OBJTAGS && !TAG_KEEP.has(id) && !questIds.has(id)) return; /* objets non touchables pour l'instant : seules les étiquettes des lieux restent… et celles de la mission (la boîte aux lettres, 30/11) */
      const mis = questIds.has(id), lim = mis ? 3.5 : ALLTAGS ? 1.7 : 1.2; if (!mis && !ALLTAGS && stillT <= .5) return;
      /* (30/11) objets qui bougent (le chien, les chats) : la boîte est recalculée, sinon l'étiquette restait là où ils étaient au début */
      if (!o.userData.box || o.userData.moves) { o.updateWorldMatrix(true, true); o.userData.box = (o.userData.box || new THREE.Box3()).setFromObject(o); }
      const b = o.userData.box; if (b.isEmpty()) return;
      _tq.set(pos.x, (b.min.y + b.max.y) / 2, pos.z); const d = b.distanceToPoint(_tq) - (mis ? 1 : 0);
      if (mis) { if (d < lim && d < bdM) { bdM = d; bestM = o; } } else if (d < lim && d < bd) { bd = d; best = o; }
    });
    /* (30/11) l'objet de la mission passe avant tout : près de la boîte aux lettres, c'était l'étiquette de la pharmacie voisine qui s'affichait */
    if (bestM) best = bestM;
    const lab = best ? H.label(best.userData.id) : '';
    if (best !== tagFor || lab !== tagLab) { tagFor = best; tagLab = lab; wordTag.textContent = lab; wordTag.classList.toggle('unknown', lab === '?'); wordTag.classList.toggle('hidden', !best); }
    wordTag.classList.toggle('mission', !!(best && questIds.has(best.userData.id)));
  }
  if (!tagFor) return;
  if (tagFor.userData.moves) { tagFor.updateWorldMatrix(true, true); tagFor.userData.box.setFromObject(tagFor); }
  const b = tagFor.userData.box;
  if (tagFor.userData.tagAt) { tagFor.updateMatrixWorld(); _tp.copy(tagFor.userData.tagAt).applyMatrix4(tagFor.matrixWorld); }
  else _tp.set((b.min.x + b.max.x) / 2, Math.min(b.max.y, 2.4) + .3, (b.min.z + b.max.z) / 2);
  _tp.y -= bendDrop(_tp.x, _tp.z); _tp.project(cam);
  if (_tp.z > 1) { wordTag.style.visibility = 'hidden'; return; }
  const r = cvRect(); wordTag.style.visibility = '';
  if (tagW == null || tagWL !== tagLab) { tagWL = tagLab; tagW = wordTag.offsetWidth; } /* largeur relue seulement quand le mot change */
  const tw = (tagW || 120) / 2 + 10;
  wordTag.style.left = Math.max(r.left + tw, Math.min(r.right - tw, (_tp.x + 1) / 2 * r.width + r.left)) + 'px'; wordTag.style.top = Math.max(r.top + 60, (1 - _tp.y) / 2 * r.height + r.top) + 'px';
}
/* l'horizon arrondi abaisse ce qui est loin : pour viser juste, on applique la même descente aux calculs du toucher */
function bendDrop(x, z) { if (!ACCAM || photo) return 0; const bd = (x - pos.x) * -Math.sin(camYaw) + (z - pos.z) * -Math.cos(camYaw); return BENDK * bd * bd; }
const _np = new THREE.Vector3(), _nb = new THREE.Box3();
function nearPick(e, radius) {
  const r = canvas.getBoundingClientRect(); let best = null, bd = radius;
  hits.forEach(o => {
    const id = o.userData.id; if (!id || !o.visible || !(id.startsWith('npc:') || o.userData.collect)) return;
    o.getWorldPosition(_np).add(new THREE.Vector3(0, .9, 0));
    _np.y -= bendDrop(_np.x, _np.z); _np.project(cam); if (_np.z > 1 || _np.z < -1) return;
    const sx = (_np.x + 1) / 2 * r.width + r.left, sy = (1 - _np.y) / 2 * r.height + r.top;
    /* les habitants se « captent » de loin, les objets seulement tout près (sinon un tap pour marcher ouvrirait un mot) */
    const d = Math.hypot(sx - e.clientX, sy - e.clientY);
    if (d < bd) { bd = d; best = { id, obj: o, point: _np.clone() }; }
  });
  return best;
}
/* pastilles au-dessus des boutiques : on peut les toucher (même effet que l'étiquette du mot : apprendre, entrer, objectif).
   Les images flottantes ne sont pas abaissées par l'horizon arrondi (sinon écran beige sous Windows) : on vise leur vraie place */
const questIds = new Set(), _bp = new THREE.Vector3(), _bq = new THREE.Vector3();
function badgePick(e) {
  const r = canvas.getBoundingClientRect(); let best = null, bd = 1e9;
  badges.forEach(b => {
    if (!b.spr.visible || !b.g.visible) return;
    const sc = b.spr.scale.y / 1.19; b.spr.getWorldPosition(_bp); _bp.y += .156 * sc; _bq.copy(_bp); _bq.y += .42 * sc;
    _bp.project(cam); _bq.project(cam); if (_bp.z > 1 || _bp.z < -1) return;
    const sx = (_bp.x + 1) / 2 * r.width + r.left, sy = (1 - _bp.y) / 2 * r.height + r.top, rad = Math.max(mobile ? 26 : 18, Math.abs(_bq.y - _bp.y) / 2 * r.height);
    const d = Math.hypot(sx - e.clientX, sy - e.clientY); if (d < rad && d < bd) { bd = d; best = b; }
  });
  return best;
}
/* sol visé : on avance le long du rayon jusqu'à toucher le sol tel qu'il est dessiné (abaissé au loin) */
function groundPick(e) {
  const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, cam);
  const o = ray.ray.origin, d = ray.ray.direction;
  for (let s = .5; s < 80; s += .2) { const x = o.x + d.x * s, y = o.y + d.y * s, z = o.z + d.z * s; if (y <= .02 - bendDrop(x, z)) return { x, z }; }
  return null;
}
canvas.addEventListener('wheel', e => { if (photo) return; e.preventDefault(); const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1); setZoom(zoomT * (1 + Math.max(-.2, Math.min(.2, dy * .0012)))); }, { passive: false });
canvas.addEventListener('pointerleave', () => { tip.classList.add('hidden'); });

/* ---------- mode photo : vue aérienne en maquette ---------- */
let photo = false, ctl = null, composer = null, saved = null;
function makeComposer() {
  if (!THREE.EffectComposer || !THREE.HorizontalTiltShiftShader) return null;
  const c = new THREE.EffectComposer(R); c.addPass(new THREE.RenderPass(scene, cam));
  if (THREE.UnrealBloomPass) c.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), .5, .5, .8));
  const th = new THREE.ShaderPass(THREE.HorizontalTiltShiftShader); th.uniforms.h.value = 5 / innerWidth; th.uniforms.r.value = .5; c.addPass(th);
  const tv = new THREE.ShaderPass(THREE.VerticalTiltShiftShader); tv.uniforms.v.value = 5 / innerHeight; tv.uniforms.r.value = .5; c.addPass(tv);
  if (THREE.VignetteShader) { const vg = new THREE.ShaderPass(THREE.VignetteShader); vg.uniforms.offset.value = .95; vg.uniforms.darkness.value = 1.1; c.addPass(vg); }
  c.addPass(new THREE.ShaderPass(THREE.GammaCorrectionShader));
  return c;
}
function setPhoto(on) {
  if (on === photo) return; photo = on; tip.classList.add('hidden'); badges.forEach(b => { b.spr.visible = !on; });
  if (on) {
    saved = { pos: pos.clone(), yaw, pitch, fov: cam.fov };
    cam.fov = 34; cam.near = 6; cam.far = 600; cam.updateProjectionMatrix();
    cam.position.set(Math.sin(G + .35) * 38, 24, Math.cos(G + .35) * 38);
    if (!ctl) { ctl = new THREE.OrbitControls(cam, canvas); ctl.enablePan = false; ctl.enableDamping = true; ctl.minDistance = 22; ctl.maxDistance = 70; ctl.maxPolarAngle = 1.35; ctl.minPolarAngle = .35; }
    ctl.target.set(0, 2, 0); ctl.enabled = true; ctl.autoRotate = true; ctl.autoRotateSpeed = .5; ctl.update();
    canvas.addEventListener('pointerdown', stopAuto, { once: true });
    if (!composer) composer = makeComposer();
  } else {
    if (ctl) ctl.enabled = false;
    pos.copy(saved.pos); yaw = tYaw = saved.yaw; pitch = tPitch = saved.pitch; camInit = false; vel.set(0, 0, 0); target = null; cam.fov = saved.fov; cam.near = .2; cam.far = 420; cam.updateProjectionMatrix();
    hourOverride = null; applyHour(realHour());
  }
}
function stopAuto() { if (ctl) ctl.autoRotate = false; }
/* carte postale : cadre papier, titre rétro, timbre dessiné, cachet de la poste à la date du jour */
const POSTCARD = { gb: ['Greetings from', 'Edinburgh'], pl: ['Pozdrowienia z', 'Wrocławia'], fr: ['Bons baisers de', 'Petite Ville'] }[COUNTRY];
function stampArt(g, x, y, w, h) {
  g.save(); g.translate(x + w / 2, y + h / 2); const k = w / 100;
  if (COUNTRY === 'gb') { /* chardon */ g.strokeStyle = '#3f7a4a'; g.lineWidth = 6 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 40 * k); g.lineTo(0, -2 * k); g.moveTo(0, 22 * k); g.quadraticCurveTo(-26 * k, 14 * k, -30 * k, 26 * k); g.moveTo(0, 16 * k); g.quadraticCurveTo(24 * k, 6 * k, 30 * k, 18 * k); g.stroke(); g.fillStyle = '#6aa05a'; g.beginPath(); g.ellipse(0, -8 * k, 16 * k, 13 * k, 0, 0, TAU); g.fill(); g.fillStyle = '#8a4aa8'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(i * 5 * k, -28 * k, 5 * k, 15 * k, i * .18, 0, TAU); g.fill(); } }
  else if (COUNTRY === 'pl') { /* bonnet et barbe de krasnal */ g.fillStyle = '#d8323c'; g.beginPath(); g.moveTo(-24 * k, -4 * k); g.lineTo(4 * k, -44 * k); g.lineTo(24 * k, -4 * k); g.closePath(); g.fill(); g.fillStyle = '#f2c8a8'; g.beginPath(); g.arc(0, 6 * k, 18 * k, 0, TAU); g.fill(); g.fillStyle = '#fff8ee'; g.beginPath(); g.moveTo(-18 * k, 10 * k); g.quadraticCurveTo(0, 52 * k, 18 * k, 10 * k); g.closePath(); g.fill(); g.fillStyle = '#2a2233'; [-7, 7].forEach(e => { g.beginPath(); g.arc(e * k, 2 * k, 2.6 * k, 0, TAU); g.fill(); }); }
  else { /* croissant */ g.fillStyle = '#e0a050'; g.strokeStyle = '#a86a2a'; g.lineWidth = 3 * k; for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(i * 13 * k, Math.abs(i) * 7 * k, 11 * k, (18 - Math.abs(i) * 3) * k, i * .5, 0, TAU); g.fill(); g.stroke(); } }
  g.restore();
}
function snapshot() {
  clayEnv(); if (composer) composer.render(); else R.render(scene, cam);
  const src = R.domElement, W = src.width, Hh = src.height, m = Math.round(Math.min(W, Hh) * .045);
  const out = document.createElement('canvas'); out.width = W + m * 2; out.height = Hh + m * 2; const g = out.getContext('2d');
  g.fillStyle = '#fbf3e4'; g.fillRect(0, 0, out.width, out.height); g.drawImage(src, m, m);
  g.strokeStyle = 'rgba(42,34,51,.18)'; g.lineWidth = 2; g.strokeRect(m, m, W, Hh);
  const u = Math.min(W, Hh) / 1000, disp = '"Baloo 2",Nunito,sans-serif';
  /* titre rétro en deux lignes, ombre portée */
  const f1 = Math.round(46 * u), f2 = Math.round(118 * u), tx = m + 40 * u, ty = m + 40 * u;
  g.textAlign = 'left'; g.textBaseline = 'top';
  g.font = 'italic 700 ' + f1 + 'px Georgia,serif'; g.fillStyle = 'rgba(29,33,66,.55)'; g.fillText(POSTCARD[0], tx + 3 * u, ty + 3 * u); g.fillStyle = '#fff8ee'; g.fillText(POSTCARD[0], tx, ty);
  g.font = '800 ' + f2 + 'px ' + disp; const y2 = ty + f1 * 1.05;
  g.lineJoin = 'round'; g.lineWidth = 14 * u; g.strokeStyle = '#1d2142'; g.strokeText(POSTCARD[1], tx, y2);
  g.fillStyle = '#ffb547'; g.fillText(POSTCARD[1], tx, y2);
  /* timbre dentelé */
  const sw = 150 * u, sh = 180 * u, sx = out.width - m - sw - 34 * u, sy = m + 30 * u;
  g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 12 * u; g.fillStyle = '#fffaf0'; g.fillRect(sx, sy, sw, sh); g.restore();
  g.fillStyle = '#fbf3e4'; const r = 7 * u; for (let x = sx; x <= sx + sw; x += r * 2.4) { g.beginPath(); g.arc(x, sy, r, 0, TAU); g.arc(x, sy + sh, r, 0, TAU); g.fill(); } for (let y = sy; y <= sy + sh; y += r * 2.4) { g.beginPath(); g.arc(sx, y, r, 0, TAU); g.arc(sx + sw, y, r, 0, TAU); g.fill(); }
  g.fillStyle = COUNTRY === 'gb' ? '#dfe8f0' : COUNTRY === 'pl' ? '#f6e0dc' : '#f6ead2'; g.fillRect(sx + 14 * u, sy + 14 * u, sw - 28 * u, sh - 28 * u);
  stampArt(g, sx + 14 * u, sy + 10 * u, sw - 28 * u, sh - 40 * u);
  g.fillStyle = '#2a2233'; g.font = '700 ' + Math.round(20 * u) + 'px ' + disp; g.textAlign = 'center'; g.fillText({ gb: '£1.70', pl: '6,20 zł', fr: '1,39 €' }[COUNTRY], sx + sw / 2, sy + sh - 40 * u);
  /* cachet de la poste */
  const pcx = sx - 26 * u, pcy = sy + sh * .62, pr = 74 * u, d = new Date();
  g.save(); g.globalAlpha = .55; g.strokeStyle = '#2f3550'; g.lineWidth = 4 * u; g.beginPath(); g.arc(pcx, pcy, pr, 0, TAU); g.stroke(); g.beginPath(); g.arc(pcx, pcy, pr * .72, 0, TAU); g.stroke();
  g.fillStyle = '#2f3550'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + Math.round(17 * u) + 'px ' + disp; g.fillText(String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear(), pcx, pcy);
  g.font = '800 ' + Math.round(15 * u) + 'px ' + disp; g.fillText(POSTCARD[1].toUpperCase(), pcx, pcy - pr * .86);
  for (let k = 0; k < 4; k++) { g.beginPath(); for (let x = 0; x <= 150 * u; x += 4 * u) { const yy = pcy - 30 * u + k * 20 * u + Math.sin(x / (9 * u)) * 5 * u; x ? g.lineTo(pcx - pr * 3.2 + x, yy) : g.moveTo(pcx - pr * 3.2 + x, yy); } g.stroke(); }
  g.restore();
  /* signature discrète du jeu */
  const s2 = Math.round(28 * u); g.font = '800 ' + s2 + 'px ' + disp; g.textAlign = 'right'; g.textBaseline = 'bottom';
  g.fillStyle = 'rgba(29,33,66,.55)'; g.fillText('Chatterville', out.width - m - 18 * u, out.height - m - 14 * u);
  g.fillStyle = '#ffb547'; g.fillText('Chatterville', out.width - m - 20 * u, out.height - m - 16 * u);
  return out.toDataURL('image/jpeg', .92);
}

/* ---------- rendu à la première personne : anticrénelage, halo doux, étalonnage selon l'heure, vignette ---------- */
/* (05/12) rendu direct par défaut (sans les 6 passes EffectComposer/Bloom/FXAA qui faisaient ramer PC & iPhone) ; ?fx pour réactiver */
let fp = null, fpFailed = LITE || !/[?&]fx\b/.test(location.search), fxaa = null, perfT = 0, perfN = 0, pr = R.getPixelRatio(), slowN = 0;
/* (04/12) plafond d'images/s : sans lui la boucle tourne à la fréquence de l'écran (144 Hz, 240 Hz...) pour rien, ce qui fait chauffer et tourner au ralenti le GPU une fois qu'il throttle */
const FRAME_MIN = 1000 / 60;
let lastFrT = 0, idleSlow = false, idleT = 0; const NOIDLE = /[?&]fps60\b/.test(location.search);
/* (04/12) saccades : sur un écran à 144 ou 165 Hz, sauter des images « au chronomètre » donne des écarts inégaux (14 ms, 21 ms…) qui
   se voient comme des à-coups. On mesure la fréquence de l'écran puis on dessine une image sur vsK, toujours la même cadence
   (144 Hz → 72 im/s, 165 Hz → 55, 240 Hz → 60, 60 Hz → 60). */
let vsK = 0, vsN = 0, vsT0 = 0; const vsGaps = [];
/* journal des saccades (images à plus de 45 ms) : durée, travail du script, et ce qui venait d'arriver (shader, modèle, texture) ;
   joint au rapport de bug (window.PVSPIKES) et affiché avec ?debug */
const spikes = window.PVSPIKES = []; let spkPrev = 0, spkWork = 0, spkInfo = null;
function spikeCheck(now) {
  const gap = spkPrev ? now - spkPrev : 0; spkPrev = now;
  const i = R.info, cur = { p: i.programs ? i.programs.length : 0, g: i.memory.geometries, x: i.memory.textures };
  if (spkInfo && gap > 45 && frameN >= 5) {
    const tags = []; if (cur.p > spkInfo.p) tags.push('+' + (cur.p - spkInfo.p) + ' shader'); if (cur.g > spkInfo.g + 2) tags.push('+' + (cur.g - spkInfo.g) + ' géom.'); if (cur.x > spkInfo.x) tags.push('+' + (cur.x - spkInfo.x) + ' tex.');
    if (document.hidden) tags.push('onglet caché');
    PVEV.forEach(e => { if (e[0] >= now - gap - 20) tags.push(e[1]); }); /* (06/12) ce qui s'est passé pendant l'image lente */
    spikes.push(Math.round(clockT.elapsedTime) + ' s : ' + Math.round(gap) + ' ms (script ' + Math.round(spkWork) + ' ms' + (tags.length ? ', ' + tags.join(', ') : '') + ')');
    if (spikes.length > 30) spikes.shift();
  }
  spkInfo = cur;
}
/* (03/12) foule : niveau 0 = tous les passants, 1 = seulement le promeneur au chien, 2 = aucun (les passants sont décoratifs : ni histoire ni dialogue) */
function setCrowd(l) { people.forEach(o => { if (o.id !== 'passerby') return; const off = l >= 2 || (l === 1 && !o.dog); o.crowdOff = off; o.grp.visible = !off; }); }
function applyLag(l) {
  lagLvl = l; setCrowd(l >= 2 ? 2 : l >= 1 ? 1 : 0);
  /* (06/12) on ne passe plus la carte d'ombres à 512 : ombres floues et baveuses (« les ombres buggent »), et la refaire en route faisait une saccade ; on la recalcule seulement moins souvent */
  if (l >= 3) lowShadow = true;
  qSave();
}
/* appelée toutes les 2 s avec le temps moyen d'une image : sous 28 images/s deux fois de suite, on passe au palier suivant (on ne revient pas en arrière : pas d'allers-retours) */
function autoPerf(avg) {
  if (perfMode !== 'auto' || document.hidden || ++lagWin < 3) return; /* on ignore les 6 premières secondes (chargement) */
  if (avg > 1 / 28) { if (++lagSlow >= 2 && lagLvl < 3) { lagSlow = 0; applyLag(lagLvl + 1); try { window.dispatchEvent(new CustomEvent('pv:perf', { detail: { level: lagLvl } })); } catch (e) { /* */ } } } else lagSlow = 0;
}
/* (06/12) qualité retenue d'une partie à l'autre : chaque baisse en cours de partie (résolution, passants, ombres) donne un à-coup ;
   on repart directement au bon palier la fois suivante. Si la partie tourne ensuite très bien (55 im/s pendant 30 s), on oublie. */
const QKEY = 'pv_q_' + (mobile ? 'm' : 'd');
function qSave() { try { localStorage.setItem(QKEY, JSON.stringify({ pr, lag: lagLvl, low: lowShadow ? 1 : 0 })); } catch (e) { /* */ } }
let qFast = 0;
function qCheck(avg) { if (avg < 1 / 55) { if (++qFast >= 15) { try { localStorage.removeItem(QKEY); } catch (e) { /* */ } qFast = -1e9; } } else qFast = 0; }
if (perfMode === 'auto' && !/[?&]bench\b/.test(location.search)) { try { const q = JSON.parse(localStorage.getItem(QKEY) || 'null'); if (q) { if (q.pr && q.pr < pr) { pr = q.pr; R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight); } if (q.low) lowShadow = true; if (q.lag) applyLag(q.lag); evt('qualité retenue ' + JSON.stringify(q)); } } catch (e) { /* */ } }
function setPerf(m) { perfMode = m; if (m === 'low') applyLag(3); }
try { const gl = R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); window.PVGPU = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { /* */ }
function perfInfo() { return { mode: perfMode, level: lagLvl, passers: people.filter(o => o.id === 'passerby' && o.grp.visible).length, fps: window.PVFPS || 0 }; }

function makeFP() {
  if (!THREE.EffectComposer || !THREE.ShaderPass || !THREE.GammaCorrectionShader) return null;
  const size = R.getDrawingBufferSize(new THREE.Vector2());
  const ms = R.capabilities.isWebGL2 && THREE.WebGLMultisampleRenderTarget;
  const rt = ms ? new THREE.WebGLMultisampleRenderTarget(size.x, size.y, { format: THREE.RGBAFormat }) : undefined;
  const c = new THREE.EffectComposer(R, rt);
  c.addPass(new THREE.RenderPass(scene, cam));
  if (!mobile && THREE.UnrealBloomPass && !/[?&]nobloom\b/.test(location.search)) c.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), .3, .55, .84)); /* (07/12) ?nobloom pour comparer la chauffe */
  /* étalonnage et conversion sRGB dans une seule passe plein écran */
  const gp = new THREE.ShaderPass(GRADE); GRADE.uniforms = gp.uniforms; c.addPass(gp);
  if (!ms && THREE.FXAAShader) { fxaa = new THREE.ShaderPass(THREE.FXAAShader); fxaa.uniforms.resolution.value.set(1 / size.x, 1 / size.y); c.addPass(fxaa); }
  return c;
}
/* ---------- (08/12) Florence : rendu « carnet d'aquarelle » (?italia ; ?noaqua pour comparer) ----------
   La scène est dessinée dans une image hors écran (couleurs + profondeur), puis une seule passe plein écran la repeint :
   bords tremblés comme à main levée, lavis adoucis, pigment qui s'accumule au bord des taches de couleur, grain du papier
   (plus marqué dans les sombres), papier qui transparaît dans les clairs, trait d'encre sépia tiré de la profondeur
   (interrompu par endroits, effacé au loin), et la peinture qui s'arrête de façon irrégulière vers les bords de l'écran.
   Une passe et neuf lectures de texture : pas de flou en plusieurs passes, pour rester supportable sur téléphone. */
/* (09/12) pistes graphiques à comparer, dans n'importe quelle ville : ?rendu=aqua | bd (ligne claire) | affiche (gouache, aplats) | non.
   Florence garde l'aquarelle par défaut. */
const RENDU = (location.search.match(/[?&]rendu=(aqua|bd|affiche|pixel|non)\b/) || [])[1] || (COUNTRY === 'it' && !/[?&]noaqua\b/.test(location.search) ? 'aqua' : 'non');
const AQUA = RENDU !== 'non' && !POPUP;
let aq = null;
const AQ_FS = `uniform sampler2D tC; uniform sampler2D tD; uniform vec2 px; uniform float near; uniform float far; uniform vec3 paper; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ return .5 * n(p) + .25 * n(p * 2.03) + .125 * n(p * 4.01) + .125; }
float ld(vec2 uv){ float d = texture2D(tD, uv).x; return near * far / (far - d * (far - near)); }
float lu(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
void main(){
  vec2 sp = vUv / px; float u = px.y * 760.;
  /* trait tremblé : on déforme un peu l'image, à basse fréquence */
  vec2 uv = vUv + (vec2(n(sp * .02 * u), n(sp * .02 * u + 17.)) - .5) * px * 5.;
  vec3 c = texture2D(tC, uv).rgb;
  /* lavis : moyenne sur deux couronnes (2,5 px et 6 px) */
  vec2 o = px * 2.5, o2 = px * 6.;
  vec3 a1 = texture2D(tC, uv + vec2(o.x, 0.)).rgb + texture2D(tC, uv - vec2(o.x, 0.)).rgb + texture2D(tC, uv + vec2(0., o.y)).rgb + texture2D(tC, uv - vec2(0., o.y)).rgb;
  vec3 a2 = texture2D(tC, uv + o2).rgb + texture2D(tC, uv - o2).rgb + texture2D(tC, uv + vec2(o2.x, -o2.y)).rgb + texture2D(tC, uv + vec2(-o2.x, o2.y)).rgb;
  vec3 a = (a1 + a2) * .125;
  vec3 col = mix(c, a, .6);
  /* valeurs ramenées à quelques aplats (la lumière « plastique » disparaît) */
  float l = lu(col), q = floor(l * 4. + .5) / 4.; col *= mix(1., (q + .06) / (l + .06), .5);
  /* bord mouillé : le pigment s'accumule là où la couleur change */
  float ce = length(c - a1 * .25) + length(c - a2 * .25) * .5;
  col = mix(col, col * col * 1.2, smoothstep(.04, .22, ce) * .75);
  /* transparence de l'aquarelle : tout est éclairci vers le papier, puis teinté par lui */
  col = mix(vec3(lu(col)), col, 1.25); col = mix(paper, col, .88) * mix(vec3(1.), paper * 1.05, .3);
  l = lu(col);
  /* grain du papier (fin) et auréoles de séchage (larges) */
  float g = fbm(sp * .5 * u), g2 = fbm(sp * .035 * u + 3.), g3 = fbm(sp * .012 * u + 7.);
  col *= 1. - (g - .5) * .26 * (1.1 - l) - (g2 - .5) * .2 - (g3 - .5) * .12;
  col = mix(col, paper, smoothstep(.8, .97, l) * .55);
  /* trait d'encre : ruptures de profondeur (silhouettes) et forts contrastes (détails), plus épais près de nous */
  vec2 k = px * 1.5;
  float d0 = ld(uv), d1 = ld(uv + vec2(k.x, 0.)), d2 = ld(uv - vec2(k.x, 0.)), d3 = ld(uv + vec2(0., k.y)), d4 = ld(uv - vec2(0., k.y));
  float de = (abs(d1 - d0) + abs(d2 - d0) + abs(d3 - d0) + abs(d4 - d0)) / d0;
  float le = abs(lu(texture2D(tC, uv + vec2(k.x, 0.)).rgb) - lu(texture2D(tC, uv - vec2(k.x, 0.)).rgb)) + abs(lu(texture2D(tC, uv + vec2(0., k.y)).rgb) - lu(texture2D(tC, uv - vec2(0., k.y)).rgb));
  float ink = max(smoothstep(.02, .07, de), smoothstep(.22, .45, le) * .55);
  ink *= smoothstep(.15, .45, n(sp * .05 * u + 9.)) * (1. - smoothstep(22., 65., d0) * .8);
  col = mix(col, vec3(.2, .13, .09), ink * .9);
  /* la peinture s'arrête avant les bords, irrégulièrement */
  vec2 e = abs(vUv - .5) * 2.;
  float fade = smoothstep(.78, 1.02, max(e.x, e.y) + (fbm(sp * .01 * u) - .5) * .45);
  gl_FragColor = vec4(mix(col, paper, fade), 1.);
}`;
const ST_LIB = `uniform sampler2D tC; uniform sampler2D tD; uniform vec2 px; uniform float near; uniform float far; varying vec2 vUv;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
float ld(vec2 uv){ float d = texture2D(tD, uv).x; return near * far / (far - d * (far - near)); }
float lu(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
vec3 rgb2hsv(vec3 c){ vec4 K = vec4(0., -1. / 3., 2. / 3., -1.); vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g)); vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r)); float d = q.x - min(q.w, q.y); return vec3(abs(q.z + (q.w - q.y) / (6. * d + 1e-10)), d / (q.x + 1e-10), q.x); }
vec3 hsv2rgb(vec3 c){ vec4 K = vec4(1., 2. / 3., 1. / 3., 3.); vec3 p = abs(fract(c.xxx + K.xyz) * 6. - K.www); return c.z * mix(K.xxx, clamp(p - K.xxx, 0., 1.), c.y); }
/* rupture de profondeur : laplacien relatif (les sols en pente, qui varient régulièrement, ne déclenchent pas de trait) */
float dEdge(vec2 uv, vec2 k){ float d0 = ld(uv); return (abs(ld(uv + vec2(k.x, 0.)) + ld(uv - vec2(k.x, 0.)) - 2. * d0) + abs(ld(uv + vec2(0., k.y)) + ld(uv - vec2(0., k.y)) - 2. * d0)) / d0; }
`;
/* ligne claire : trois valeurs nettes par couleur (ombre, demi-teinte, lumière), couleurs franches, trait noir régulier, blancs papier d'album */
const BD_FS = ST_LIB + `void main(){
  float u = px.y * 760.; vec2 k = px * max(1., 1.15 / u);
  vec3 c = texture2D(tC, vUv).rgb, h = rgb2hsv(c);
  float v = h.z, b = mix(.45, .76, smoothstep(.34, .38, v)); b = mix(b, .97, smoothstep(.7, .74, v)); b = mix(.24, b, smoothstep(.12, .16, v));
  h.z = b; h.y = min(.74, h.y * 1.1);
  vec3 col = hsv2rgb(h);
  vec3 x1 = texture2D(tC, vUv + vec2(k.x, 0.)).rgb, x2 = texture2D(tC, vUv - vec2(k.x, 0.)).rgb, y1 = texture2D(tC, vUv + vec2(0., k.y)).rgb, y2 = texture2D(tC, vUv - vec2(0., k.y)).rgb;
  float ce = length(x1 - x2) + length(y1 - y2), d0 = ld(vUv);
  float ink = max(smoothstep(.02, .06, dEdge(vUv, k)), smoothstep(.38, .62, ce) * .65) * (1. - smoothstep(45., 140., d0) * .55);
  col = mix(col, vec3(.08, .07, .07), ink);
  col = mix(col, vec3(.99, .97, .91), smoothstep(.86, 1., lu(col)) * .45);
  gl_FragColor = vec4(col, 1.);
}`;
/* affiche de voyage : palette réduite (teintes regroupées, quatre valeurs), aplats légèrement fondus, contour dans la couleur même, grain mat de gouache */
const AF_FS = ST_LIB + `void main(){
  float u = px.y * 760.; vec2 sp = vUv / px, o = px * 1.6, k = px * max(1., 1.15 / u);
  vec3 c = (texture2D(tC, vUv).rgb * 2. + texture2D(tC, vUv + vec2(o.x, 0.)).rgb + texture2D(tC, vUv - vec2(o.x, 0.)).rgb + texture2D(tC, vUv + vec2(0., o.y)).rgb + texture2D(tC, vUv - vec2(0., o.y)).rgb) / 6.;
  vec3 h = rgb2hsv(c);
  h.x = mix(h.x, floor(h.x * 12. + .5) / 12., .5); h.y = clamp(h.y * 1.25, 0., .85);
  /* trois valeurs, comme une affiche imprimée en peu d'encres : ombres bleu nuit, tons moyens, lumières crème */
  float t1 = smoothstep(.36, .4, h.z), t2 = smoothstep(.68, .72, h.z);
  vec3 base = hsv2rgb(vec3(h.x, h.y, .84));
  vec3 col = mix(mix(base * .5, vec3(.16, .2, .36), .45), base * .88, t1);
  col = mix(col, mix(base, vec3(1., .95, .84), .32), t2);
  col = mix(col, col * .5, smoothstep(.02, .06, dEdge(vUv, k)) * .75);
  col *= 1. - (n1(sp * .7 * u) - .5) * .07 - (n1(sp * .05 * u + 5.) - .5) * .05;
  gl_FragColor = vec4(col, 1.);
}`;
/* (09/12) pixel art : toute la scène est rendue en basse définition (un pixel du jeu = 2 à 4 pixels de l'écran, agrandi sans
   lissage par le navigateur), puis chaque pixel est ramené à une palette fixe de 32 couleurs avec un tramage ordonné (le
   quadrillage de points des jeux 16 bits) et un contour sombre sur les silhouettes. Comme on calcule ~10 fois moins de pixels,
   c'est aussi le rendu le plus léger pour le téléphone. */
const PX_PAL = ['#1b1b2a', '#3a3346', '#5d5566', '#8b8193', '#c2b8b0', '#f2e8d5', '#fffaf0', '#6b3a2e', '#9a5a3c', '#c97b4a', '#e3a76a', '#f3cf8f',
  '#a3324a', '#d65a5a', '#f0989a', '#c8407a', '#2f5a3d', '#4f8a4a', '#8cbf5a', '#cfe08a', '#233b6e', '#3f6fb0', '#6fa7d9', '#b8dcef', '#5b4a8a', '#3d8f8a', '#7a8a96', '#ffd166', '#d9d4cc', '#b8452f', '#e08a3a', '#7f2f2a'];
const PX_FS = ST_LIB + `uniform vec3 pal[32];
float b2(vec2 a){ a = floor(a); return fract(dot(a, vec2(.5, a.y * .75))); }
float b4(vec2 a){ return b2(.5 * a) * .25 + b2(a); }
void main(){
  vec3 c = texture2D(tC, vUv).rgb;
  c = mix(vec3(lu(c)), c, 1.2);
  c += (b4(gl_FragCoord.xy) - .5) * .07;
  vec3 col = pal[0]; float best = 99.;
  for (int i = 0; i < 32; i++) { vec3 d = c - pal[i]; float e = dot(d * d, vec3(2., 4., 3.)); if (e < best) { best = e; col = pal[i]; } }
  float d0 = ld(vUv), ink = smoothstep(.03, .08, dEdge(vUv, px)) * (1. - smoothstep(35., 100., d0) * .7);
  gl_FragColor = vec4(mix(col, pal[0], ink * .85), 1.);
}`;
function makeAqua() {
  if (RENDU === 'pixel') { /* résolution fixe : le réglage automatique de qualité ne la touche plus */
    const spr = R.setPixelRatio.bind(R), pxr = () => 1 / Math.max(2, Math.round(innerHeight / 280));
    R.setPixelRatio = () => spr(pxr()); R.setPixelRatio(); R.setSize(innerWidth, innerHeight);
  }
  const sz = R.getDrawingBufferSize(new THREE.Vector2());
  const rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });
  rt.texture.encoding = THREE.sRGBEncoding; rt.texture.generateMipmaps = false;
  rt.depthTexture = new THREE.DepthTexture(sz.x, sz.y, THREE.UnsignedIntType);
  if (RENDU === 'pixel') { rt.texture.minFilter = rt.texture.magFilter = THREE.NearestFilter; rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.NearestFilter; }
  const mat = new THREE.ShaderMaterial({ uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, px: { value: new THREE.Vector2(1 / sz.x, 1 / sz.y) }, near: { value: cam.near }, far: { value: cam.far }, paper: { value: new THREE.Color('#f4ead3') }, pal: { value: PX_PAL.map(h => new THREE.Color(h)) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: RENDU === 'bd' ? BD_FS : RENDU === 'affiche' ? AF_FS : RENDU === 'pixel' ? PX_FS : AQ_FS, depthTest: false, depthWrite: false, toneMapped: false });
  const qs = new THREE.Scene(), qc = new THREE.Camera(); qs.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  const cur = new THREE.Vector2();
  document.body.classList.add(RENDU === 'aqua' ? 'aqua' : 'rendu-' + RENDU);
  return { render() {
    R.getDrawingBufferSize(cur); if (cur.x !== rt.width || cur.y !== rt.height) { rt.setSize(cur.x, cur.y); mat.uniforms.px.value.set(1 / cur.x, 1 / cur.y); }
    R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null);
    mat.uniforms.near.value = cam.near; mat.uniforms.far.value = cam.far; R.render(qs, qc);
  } };
}
addEventListener('resize', () => { if (fp) { fp.setSize(innerWidth, innerHeight); if (fxaa) { const s = R.getDrawingBufferSize(new THREE.Vector2()); fxaa.uniforms.resolution.value.set(1 / s.x, 1 / s.y); } } });

/* ---------- vie des habitants ---------- */
let talking = null;
const camV = new THREE.Vector3();
function faceTo(o, x, z, k) { const want = Math.atan2(x - o.grp.position.x, z - o.grp.position.z); let d = want - o.grp.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.grp.rotation.y += d * k; }
const _hv = new THREE.Vector3(), _hv2 = new THREE.Vector3(), _hv3 = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
/* le chien marche à côté de son maître (côté intérieur, un peu en retrait) ; laisse tendue de la main au collier */
function updateDog(o, dt, t) {
  const D = dog.d, Pd = dog.P, dir = o.sp > 0 ? 1 : -1;
  const ta = o.a - dir * .1, tr = o.r - .25, tx = Math.sin(ta) * tr, tz = Math.cos(ta) * tr;
  const dx = tx - D.position.x, dz = tz - D.position.z, L = Math.hypot(dx, dz), moving = o.pause <= 0 || L > .15;
  if (L > .01) { const k = Math.min(1, dt * 4); D.position.x += dx * k; D.position.z += dz * k; }
  dog.t += dt;
  if (moving) { D.rotation.y = o.a + (dir > 0 ? Math.PI / 2 : -Math.PI / 2); const s = Math.sin(dog.t * 11); Pd.legs.forEach((l, i) => { l.rotation.x = (i === 0 || i === 3 ? s : -s) * .6; }); Pd.head.rotation.x = Math.sin(dog.t * 11) * .04; }
  else { Pd.legs.forEach(l => { l.rotation.x *= .85; }); Pd.head.rotation.x = .25 + Math.sin(dog.t * 3) * .1; }
  Pd.tail.rotation.z = Math.sin(dog.t * (moving ? 14 : 9)) * .6;
  /* laisse */
  o.c.P.hands[0].getWorldPosition(_hv); D.localToWorld(_hv2.set(0, .4, .2));
  const v = _hv3.copy(_hv2).sub(_hv); leash.position.copy(_hv); leash.scale.set(1, v.length(), 1); leash.quaternion.setFromUnitVectors(_up, v.normalize());
}
function approachStep(o, P, dt) {
  const A = o.appr, g = o.grp.position; A.t += dt;
  const walkTo = (tx, tz, spd) => {
    const dx = tx - g.x, dz = tz - g.z, L = Math.hypot(dx, dz); if (L < .15) return true;
    const st = Math.min(L, spd * dt); g.x += dx / L * st; g.z += dz / L * st;
    colliders.forEach(c => { if (Math.hypot(c.x - A.hx, c.z - A.hz) < .3) return; const ex = g.x - c.x, ez = g.z - c.z, dd = Math.hypot(ex, ez), rr = c.r + .3; if (dd < rr && dd > 1e-4) { g.x = c.x + ex / dd * rr; g.z = c.z + ez / dd * rr; } });
    let dr = Math.atan2(dx, dz) - o.grp.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); o.grp.rotation.y += dr * Math.min(1, dt * 8);
    const s2 = Math.sin(o.t * 8); P.legs[0].rotation.x = s2 * .55; P.legs[1].rotation.x = -s2 * .55; P.arms[0].rotation.x = -s2 * .5; P.arms[1].rotation.x = s2 * .5; P.body.position.y = .42 + Math.abs(Math.cos(o.t * 8)) * .035;
    return false;
  };
  if (A.state === 'go') {
    const dx = g.x - pos.x, dz = g.z - pos.z, d = Math.hypot(dx, dz) || 1;
    if (o.mode === 'sit' || walkTo(pos.x + dx / d * 1.8, pos.z + dz / d * 1.8, d > 10 ? 4.2 : 1.5) || A.t > 10) /* (04/12) de loin (Maya qui vient à la gare), elle presse le pas */ { A.state = 'wait'; A.t = 0; o.wave = 1.6; }
  } else if (A.state === 'wait') {
    if (o.mode !== 'sit') { faceTo(o, pos.x, pos.z, .15); P.legs.forEach(l => { l.rotation.x *= .8; }); P.body.position.y = .42; }
    if (A.t > .8 && A.cb) { const cb = A.cb; A.cb = null; cb(); }
    if (!A.cb && talking !== o && A.t > 1.6 && !A.stay) { A.state = 'back'; A.t = 0; } /* (30/11) stay : l'histoire garde l'habitant près de toi (Tom repartait à reculons entre le test et la suite) */
  } else if (o.mode === 'sit' || walkTo(A.hx, A.hz, 1.2) || A.t > 15) {
    if (o.mode !== 'sit') { g.x = A.hx; g.z = A.hz; if (o.mode === 'idle') o.grp.rotation.y = o.base; }
    o.appr = null;
  }
}
/* attente debout : le poids passe d'une jambe à l'autre (hanche qui glisse, buste qui compense, genou relâché) */
function weightShift(o, P, dt) {
  if (o.ws == null) { o.ws = rnd(0, 10); o.wsp = rnd(.32, .5); }
  const s = Math.sin(o.t * o.wsp + o.ws), sh = Math.sign(s) * Math.pow(Math.abs(s), .45), k = 1 - Math.exp(-dt * 6);
  P.body.position.x += (sh * .028 - P.body.position.x) * k;
  P.body.rotation.z += (-sh * .045 - P.body.rotation.z) * k;
  P.head.rotation.z += (sh * .06 - P.head.rotation.z) * k;
  const free = sh > 0 ? 0 : 1, a = Math.abs(sh);
  P.legs.forEach((l, i) => { const bent = i === free ? -.16 * a : 0; l.rotation.x += (bent - l.rotation.x) * k; l.rotation.z += ((i === free ? (i ? .06 : -.06) * a : 0) - l.rotation.z) * k; });
}
/* fin de conversation joyeuse : petit saut, bras levés, yeux rieurs, grand sourire (assis : grand coucou et hochement) */
function happyPose(o, P, dt) {
  o.happy -= dt; const u = 1 - Math.max(0, o.happy) / 1.5, env = Math.sin(Math.min(1, u) * Math.PI), sit = o.mode === 'sit';
  if (!sit) { const hop = Math.abs(Math.sin(u * Math.PI * 3)) * .09 * env; o.c.g.position.y = .03 + hop; P.shadow.position.y = .038 - hop; P.shadow.scale.setScalar(.42 * (1 - hop * 2.5)); }
  const up = 2.5 * env, wig = Math.sin(o.t * 16) * .18 * env;
  P.arms[1].rotation.z = .12 + up + wig; P.arms[1].rotation.x = -.15 * env;
  if (!sit) { P.arms[0].rotation.z = -.12 - up + wig; P.arms[0].rotation.x = -.15 * env; }
  P.head.rotation.z = Math.sin(u * Math.PI * 2) * .14 * env; if (sit) P.head.rotation.x = -.1 + Math.sin(u * Math.PI * 4) * .12 * env;
  P.lids.forEach(l => { l.rotation.x = -1.25 + 1.05 * env; });
  P.open.scale.y = Math.max(P.open.scale.y, .75 * env); P.smile.visible = !o.glb && P.open.scale.y < .3;
  if (o.happy <= 0) { o.happy = 0; if (!sit) { o.c.g.position.y = .03; P.shadow.position.y = .038; P.shadow.scale.setScalar(.42); } }
}
function updatePeople(dt, t) {
  let speaking = false; try { speaking = window.PVSpeaking ? window.PVSpeaking() : speechSynthesis.speaking; } catch (e) { /* none */ }
  people.forEach(o => {
    if (o.crowdOff) return; const P = o.c.P; o.t += dt;
    const dx = pos.x - o.grp.position.x, dz = pos.z - o.grp.position.z, dist = Math.hypot(dx, dz);
    const isTalk = talking === o;
    /* marche */
    if (o.go) { goStep(o, P, dt); if (o.glb) animGlb(o, dt, false); return; }
    if (o.appr) approachStep(o, P, dt);
    else if (o.mode === 'walk' && !isTalk) {
      /* on ne traverse pas le joueur : si on est sur son chemin, il s'arrête et attend */
      if (dist < 1.7) { const ahead = Math.sin(o.grp.rotation.y) * dx + Math.cos(o.grp.rotation.y) * dz; if (ahead > -.2 || dist < 1) o.pause = Math.max(o.pause, .6); }
      if (o.pause > 0) o.pause -= dt; else { o.a += o.sp * dt * 2; if (Math.random() < .0015) o.pause = rnd(1.5, 4); }
      const moving = o.pause <= 0;
      /* (30/11) les passants contournent les habitants debout (une passante traversait Rosa) : on s'écarte du cercle le temps de passer */
      let want = 0; people.forEach(q => { if (q === o || !q.grp.visible || q.mode === 'walk') return; const qx = q.grp.position.x, qz = q.grp.position.z, d = Math.hypot(qx - Math.sin(o.a) * o.r, qz - Math.cos(o.a) * o.r); if (d < 1.15) { const qr = Math.hypot(qx, qz); want += (qr > o.r ? -1 : 1) * (1.15 - d) * 1.6; } });
      o.dr = (o.dr || 0) + (Math.max(-1.3, Math.min(1.3, want)) - (o.dr || 0)) * Math.min(1, dt * 3);
      o.grp.position.set(Math.sin(o.a) * (o.r + o.dr), 0, Math.cos(o.a) * (o.r + o.dr));
      if (moving) { o.grp.rotation.y = o.a + (o.sp > 0 ? Math.PI / 2 : -Math.PI / 2); const s = Math.sin(o.t * 8); P.legs[0].rotation.x = s * .55; P.legs[1].rotation.x = -s * .55; P.arms[0].rotation.x = -s * .5; P.arms[1].rotation.x = s * .5; P.body.position.y = .42 + Math.abs(Math.cos(o.t * 8)) * .035; P.body.rotation.z = Math.sin(o.t * 8) * .03; }
      else { P.arms.forEach(a => { a.rotation.x *= .85; }); P.body.position.y = .42; weightShift(o, P, dt); }
      if (moving) { P.body.position.x *= .85; P.head.rotation.z *= .85; P.legs.forEach(l => { l.rotation.z *= .85; }); }
    } else if (o.mode !== 'sit' && !(o.appr && o.appr.state !== 'wait')) { P.body.position.y = .42 + Math.sin(o.t * 2) * .006; weightShift(o, P, dt); }
    /* respiration, regard */
    P.body.scale.set(1, 1 + Math.sin(o.t * 2.2) * .015, 1);
    if (isTalk && o.mode !== 'sit') { faceTo(o, pos.x, pos.z, .12); P.head.rotation.y *= .8; P.head.rotation.x = -.12 + Math.sin(o.t * 3) * .04; }
    else if (isTalk) { const want = Math.atan2(dx, dz) - o.grp.rotation.y; const d = Math.atan2(Math.sin(want), Math.cos(want)); P.head.rotation.y += (Math.max(-.9, Math.min(.9, d)) - P.head.rotation.y) * .1; P.head.rotation.x = -.08 + Math.sin(o.t * 3) * .04; }
    else if (dist < 4.5) { const want = Math.atan2(dx, dz) - o.grp.rotation.y; const d = Math.atan2(Math.sin(want), Math.cos(want)); P.head.rotation.y += (Math.max(-1, Math.min(1, d)) - P.head.rotation.y) * .1; P.head.rotation.x += (-.1 - P.head.rotation.x) * .1; }
    else { P.head.rotation.y += (Math.sin(o.t * .4) * .35 - P.head.rotation.y) * .03; P.head.rotation.x += (Math.sin(o.t * .7) * .05 - P.head.rotation.x) * .05; }
    if (o.mode === 'idle' && !isTalk && !o.appr) faceTo(o, o.grp.position.x + Math.sin(o.base) * 10, o.grp.position.z + Math.cos(o.base) * 10, .04);
    /* coucou quand on s'approche */
    if (dist < 3.2 && !o.waved && !isTalk) { o.waved = true; o.wave = 1.6; }
    if (dist > 6) o.waved = false;
    const wave = o.wave > 0; if (wave) o.wave -= dt;
    const armR = P.arms[1];
    if (isTalk && speaking) P.arms[0].rotation.x = Math.sin(o.t * 3.1) * .3 - .2; else if (o.mode !== 'walk' || o.pause > 0) P.arms[0].rotation.x *= .9;
    if (wave || (isTalk && speaking)) { armR.rotation.z += ((isTalk ? 1.2 : 2.6) - armR.rotation.z) * .2; armR.rotation.x = Math.sin(o.t * (isTalk ? 4 : 12)) * (isTalk ? .25 : .35); }
    else if (o.mode !== 'walk' || o.pause > 0 || isTalk) { armR.rotation.z += (.12 - armR.rotation.z) * .15; if (o.id === 'leo') armR.rotation.x = -.6 + Math.max(0, Math.sin(o.t * 1.3)) * -.6; }
    /* clignement des yeux, bouche */
    o.blink -= dt; const closed = o.blink < 0; if (o.blink < -.12) o.blink = rnd(2, 5);
    P.lids.forEach(l => { l.rotation.x += ((closed ? 1.45 : -1.25) - l.rotation.x) * .6; });
    const mouthOpen = isTalk && speaking ? (.4 + Math.abs(Math.sin(o.t * 14)) * .9) : .01;
    P.open.scale.y += (mouthOpen - P.open.scale.y) * .4; P.smile.visible = !o.glb && P.open.scale.y < .3;
    if (o.bub) {
      const wav = isTalk && speaking, heart = o.heartUntil > t, mp = wav ? waveT[Math.floor(t * 7) % 3] : heart ? heartT : o.quest ? questT : bubbleT;
      if (o.bub.material.map !== mp) { o.bub.material.map = mp; o.bub.material.needsUpdate = true; }
      o.bub.visible = wav || (!isTalk && (heart || o.quest || dist < 9)); const sc = wav ? .5 : o.quest && !heart ? .58 : .42; o.bub.scale.set(sc, sc, 1);
      o.bub.position.y = 1.78 + Math.sin(o.t * (o.quest ? 4 : 2.5)) * (o.quest ? .08 : .04);
    }
    if (o.happy > 0) happyPose(o, P, dt);
    if (o.glb) animGlb(o, dt, isTalk && speaking);
    /* sourcils : se lèvent quand on parle ou qu'on est content */
    const brow = (o.happy > 0 ? 1 : 0) + (isTalk && speaking ? .5 + .5 * Math.sin(o.t * 5) : isTalk ? .3 : 0);
    P.brows.forEach(b => { b.position.y += (P.browY + Math.min(1, brow) * .03 - b.position.y) * .2; });
    /* ballon : suit la main, se balance */
    if (P.balloon) { P.hands[1].getWorldPosition(_hv); o.c.g.worldToLocal(_hv); P.balloon.position.copy(_hv); P.balloon.rotation.set(Math.sin(o.t * 1.3) * .12 - (o.mode === 'walk' && o.pause <= 0 ? .15 : 0), 0, Math.sin(o.t * 1.7) * .1); }
    if (o.dog) updateDog(o, dt, t);
  });
  /* (29/11) on s'éloigne pendant une discussion : elle se ferme (avant, l'habitant continuait à parler et à se tourner vers toi) */
  if (talking && !talking.appr && Math.hypot(pos.x - talking.grp.position.x, pos.z - talking.grp.position.z) > 5.5 && window.PVWalkAway) window.PVWalkAway(talking.id);
  catObj.userData.breath.scale.y = 1 + Math.sin(t * 1.6) * .05; catObj.userData.head.rotation.x = Math.sin(t * .3) > .97 ? .15 : 0;
  if (talking && !ACCAM) { const want = Math.atan2(-(talking.grp.position.x - pos.x), -(talking.grp.position.z - pos.z)); let d = want - tYaw; d = Math.atan2(Math.sin(d), Math.cos(d)); tYaw += d * .08; tPitch += (-.3 - tPitch) * .08; }
}
const TALKWALK = /[?&]talkwalk\b/.test(location.search);
function talkTo(id) {
  const o = people.find(p => p.id === id); if (!o) return; talking = o; o.pause = 999; if (meGlb && meGlb.rg && !(meGlb.gest && meGlb.gest.k === 'sit' && meGlb.gest.t > 0)) meGlb.gesture('wave', 1.5); /* (11/12) assis au bar mleczny : le « coucou » du dialogue te relevait */
  /* façon Animal Crossing : en discussion, personne ne bouge. Ton personnage reste où il est et se tourne vers l'habitant,
     la caméra cadre une fois l'habitant (angle choisi au début) puis reste immobile. (?talkwalk : ancien comportement, on allait se placer) */
  target = null; vel.set(0, 0, 0);
  /* l'angle de caméra vient du plan (sans obstacle devant l'habitant), mais personne ne marche */
  if (ACCAM && !TALKWALK) {
    try { o.plan = talkPlan(o); } catch (e) { o.plan = null; }
    /* discussion ouverte de loin (histoire, demande du jour) : on place ton personnage devant l'habitant, sans le faire marcher */
    if (o.plan && Math.hypot(o.grp.position.x - pos.x, o.grp.position.z - pos.z) > 3) pos.set(o.plan.sx, pos.y, o.plan.sz);
    return;
  }
  if (ACCAM) { try { o.plan = talkPlan(o); } catch (e) { o.plan = null; } if (o.plan) { target = new THREE.Vector3(o.plan.sx, 1.45, o.plan.sz); return; } }
  if (o.mode === 'sit') { const f = o.grp.rotation.y; target = new THREE.Vector3(o.grp.position.x + Math.sin(f) * 2.3, 1.45, o.grp.position.z + Math.cos(f) * 2.3); return; }
  const dx = pos.x - o.grp.position.x, dz = pos.z - o.grp.position.z, d = Math.hypot(dx, dz);
  if (ACCAM) { /* face à l'habitant, côté place (vers le centre), comme dans un jeu de village */
    const n = o.grp.position, L = Math.hypot(n.x, n.z) || 1; target = new THREE.Vector3(n.x - n.x / L * 1.4, 1.45, n.z - n.z / L * 1.4); return; }
  if (Math.abs(d - 2.5) > .6) target = new THREE.Vector3(o.grp.position.x + dx / d * 2.5, 1.45, o.grp.position.z + dz / d * 2.5);
}
function endTalk() { if (talking) { talking.talkA = null; talking.plan = null; talking.pause = rnd(2, 3); talking.waved = true; talking.happy = 1.5; } talking = null; }
function greet(hitObj) { const o = people.find(p => p.grp === hitObj) || people.find(p => p.id === 'passerby'); if (o) { o.wave = 1.6; o.pause = 2.5; } if (meGlb && meGlb.rg) meGlb.gesture('wave', 1.4); }

/* ---------- effets ---------- */
function updateFx(dt, t) {
  const mp = moteGeo.attributes.position;
  for (let i = 0; i < MOTES; i++) { let x = mp.getX(i), y = mp.getY(i), z = mp.getZ(i); const s = moteS[i]; x += Math.sin(t * .3 + s) * dt * .25; z += Math.cos(t * .25 + s * 1.3) * dt * .25; y += (lightsOn > .5 ? Math.sin(t * 1.5 + s) * .3 : .12) * dt; if (y > 4.8) y = .3; const dx = x - pos.x, dz = z - pos.z; if (dx * dx + dz * dz > 140) { const a = rnd(0, TAU), r = rnd(2, 11); x = pos.x + Math.sin(a) * r; z = pos.z + Math.cos(a) * r; } mp.setXYZ(i, x, y, z); }
  mp.needsUpdate = true; moteMat.opacity = lightsOn > .5 ? .55 + Math.sin(t * 3) * .25 : .38;
  leaves.forEach((L, i) => { if (L.ground > 0) { L.ground -= dt; if (L.ground <= 0) respawnLeaf(L); } else { L.y -= L.vy * dt; L.x += Math.sin(t * 1.3 + L.ph) * dt * .5; L.z += Math.cos(t * 1.1 + L.ph) * dt * .35; if (L.y <= .17) { L.y = .17; L.ground = rnd(4, 9); } } lo.position.set(L.x, L.y, L.z); lo.rotation.set(L.ground > 0 ? 0 : Math.sin(t * 3 + L.ph) * .8, L.ph + t * (L.ground > 0 ? 0 : 1.2), L.ground > 0 ? 0 : Math.cos(t * 2.5 + L.ph) * .6); lo.updateMatrix(); leafIM.setMatrixAt(i, lo.matrix); });
  leafIM.instanceMatrix.needsUpdate = true;
  puffs.forEach((q, i) => { q.t = (q.t + dt * .12) % 1; const k = q.t; q.p.position.set(Math.sin(k * 6 + i) * .25, .9 + k * 3.2, Math.cos(k * 5 + i) * .2); q.p.scale.setScalar(.6 + k * 2.2); smokeM[i].opacity = Math.sin(k * Math.PI) * .55; });
  birds.forEach(b => { b.a += b.sp * dt; b.b.position.set(Math.sin(b.a) * b.r, b.y + Math.sin(t * .8 + b.ph) * .6, Math.cos(b.a) * b.r); b.b.rotation.y = b.a + Math.PI / 2; const f = Math.sin(t * 9 + b.ph) * .7; b.wings[0].rotation.z = f; b.wings[1].rotation.z = -f; });
  if (snow) { const p3 = snow.geometry.attributes.position, v = snow.userData.v; for (let k = 0; k < v.length; k++) { let y = p3.getY(k) - v[k] * dt, x = p3.getX(k) + Math.sin(t * .7 + k) * dt * .25, z = p3.getZ(k); if (y < 0) { y = 12; x = pos.x + rnd(-14, 14); z = pos.z + rnd(-14, 14); } p3.setXYZ(k, x, y, z); } p3.needsUpdate = true; }
  const dp = dropGeo.attributes.position;
  drops.forEach((d, i) => { d.t += dt * 1.6 * d.v; if (d.t > 1) { d.t = 0; d.a = rnd(0, TAU); } const r = d.t * .32 * d.v, y = .84 + Math.sin(d.t * Math.PI) * .3 * d.v; dp.setXYZ(i, splashAt.x + Math.sin(d.a) * r, y, splashAt.z + Math.cos(d.a) * r); });
  dp.needsUpdate = true;
}

/* ---------- boucle ---------- */
let frameN = 0;
addEventListener('resize', () => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); R.setSize(innerWidth, innerHeight); if (composer) composer.setSize(innerWidth, innerHeight); });
const clockT = new THREE.Clock(); let lastHourCheck = 0, lastBadgeCheck = 0;
/* ?debug : panneau de mesures à l'écran (images par seconde, résolution, appels de dessin, triangles, qualité) */
const DBG = /[?&]debug\b/.test(location.search) ? document.createElement('div') : null, dbgS = { t: 0, n: 0 };
if (DBG) { DBG.style.cssText = 'position:fixed;z-index:30;right:8px;bottom:calc(var(--nav) + 8px);background:rgba(20,22,44,.85);color:#9dffb0;font:11px/1.35 monospace;padding:6px 8px;border-radius:8px;pointer-events:none;white-space:pre'; document.body.appendChild(DBG); R.info.autoReset = false; }
function dbgFrame() {
  const now = performance.now(); if (dbgS.last) dbgS.t += (now - dbgS.last) / 1000; dbgS.last = now; dbgS.n++; if (dbgS.t < .5) return;
  const sz = R.getDrawingBufferSize(new THREE.Vector2()), fps = dbgS.n / dbgS.t;
  DBG.textContent = Math.round(fps) + ' img/s (' + (1000 / fps).toFixed(0) + ' ms)\n' + sz.x + '×' + sz.y + ' · ratio ' + R.getPixelRatio().toFixed(2) + '\n' +
    Math.round(R.info.render.calls / dbgS.n) + ' appels · ' + Math.round(R.info.render.triangles / dbgS.n / 1000) + 'k tri\n' +
    'qualité ' + (fp ? 'complète' : 'allégée') + (mobile ? ' · mobile' : '') + ' · zoom ' + zoomV.toFixed(2) +
    '\nécran ' + (window.PVHZ || '?') + ' Hz · 1 image sur ' + (vsK || '?') + ' · saccades ' + spikes.length + (spikes.length ? '\n' + spikes[spikes.length - 1] : '');
  dbgS.t = 0; dbgS.n = 0; R.info.reset();
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* si un shader n'a pas compilé sur cette carte graphique : on note l'erreur et on recharge en mode compatible (une seule fois) */
let glCheck = 0;
function checkGL() {
  glCheck = -1;
  /* (11/12) image toute noire (vue sous Firefox) : on lit quelques points de l'image juste dessinée */
  try { const g = R.getContext(), px = new Uint8Array(4), W = g.drawingBufferWidth, H = g.drawingBufferHeight; let lit = 0;
    [[.5, .5], [.25, .3], [.75, .3], [.3, .75], [.7, .75]].forEach(([x, y]) => { g.readPixels(Math.floor(W * x), Math.floor(H * y), 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); if (px[0] + px[1] + px[2] > 12) lit++; });
    if (!lit && !g.isContextLost()) { if (checkGL.black) glHelp('image noire'); else { checkGL.black = 1; setTimeout(() => { glCheck = 0; }, 6000); } } } catch (e) { /* */ }
  const bad = (R.info.programs || []).filter(p => p.diagnostics && p.diagnostics.runnable === false);
  if (!bad.length) return;
  const msg = bad.map(p => (p.name || '?') + ' | ' + (p.diagnostics.programLog || '') + ' | ' + (p.diagnostics.vertexShader.log || '') + ' | ' + (p.diagnostics.fragmentShader.log || '')).join('\n').slice(0, 3000);
  console.error('Chatterville shader', msg);
  try { localStorage.setItem('pv_glerr', msg); if (!PVClay.SAFE) { localStorage.setItem('pv_safe', '1'); location.reload(); } } catch (e) { /* */ }
}
if (/[?&]glerr\b/.test(location.search)) { const d = document.createElement('pre'); d.style.cssText = 'position:fixed;z-index:99;left:8px;right:8px;top:60px;max-height:60vh;overflow:auto;background:#fff8e6;color:#4a3a2a;padding:12px;border-radius:12px;font:12px monospace;white-space:pre-wrap;user-select:text'; let m = ''; try { m = localStorage.getItem('pv_glerr') || 'Aucune erreur enregistrée.'; } catch (e) { m = '?'; } d.textContent = 'Mode compatible : ' + (PVClay.SAFE ? 'oui' : 'non') + '\n' + navigator.userAgent + '\n\n' + m; document.body.appendChild(d); }
/* ---------- caméra de trois quarts, façon jeu de village ----------
   Elle regarde ton personnage d'en haut (environ 42°), sans tourner toute seule ; un glissé du doigt la fait pivoter,
   pincer ou la molette rapproche. En conversation, elle vient cadrer l'habitant de face, par-dessus ton épaule.
   Ce qui se trouve entre la caméra et ton personnage (façade, arbre) s'ajoure en pointillé pour qu'on ne le perde jamais. */
const BENDK = /[?&]plat\b/.test(location.search) ? 0 : .0105;
/* repère au sol : l'endroit où ton personnage va quand tu touches le sol */
const mark = new THREE.Mesh(new THREE.RingGeometry(.22, .34, 32), new THREE.MeshBasicMaterial({ color: '#f6cf6e', transparent: true, opacity: .9, depthWrite: false }));
mark.rotation.x = -Math.PI / 2; mark.renderOrder = 3; mark.visible = false; scene.add(mark); PVClay.bendify(mark.material);
let talkWho = null;
/* premier angle (autour de la direction de ton personnage) d'où l'on voit l'habitant sans obstacle */
function talkBack() { const port = innerWidth / innerHeight < 1, fov = port ? 44 : 30; return (port ? 3.7 : 3.1) / (2 * Math.tan(fov * Math.PI / 360)); }
function talkPlan(o) {
  const n = o.grp.position, sit = o.mode === 'sit';
  const base = sit ? o.grp.rotation.y : Math.atan2(-n.x, -n.z);
  const obst = hits.filter(h => { const id = String(h.userData.id); return !id.startsWith('npc:') && id !== 'square'; });
  const head = new THREE.Vector3(n.x, sit ? .9 : 1.15, n.z), rc = new THREE.Raycaster(), back = talkBack(); rc.camera = cam;
  let best = null;
  for (const da of [0, .35, -.35, .7, -.7, 1.0, -1.0]) {
    const a = base + da, sx = n.x + Math.sin(a) * (sit ? 2.3 : 1.5), sz = n.z + Math.cos(a) * (sit ? 2.3 : 1.5);
    if (!walkable(sx, sz) || colliders.some(c => Math.hypot(c.x - n.x, c.z - n.z) > .1 && Math.hypot(c.x - sx, c.z - sz) < c.r + .5)) continue;
    for (const ca of [.35, -.35, .55, -.55, .75, -.75]) {
      const v = a + ca, cp = new THREE.Vector3(n.x + Math.sin(v) * back, 1 + back * .34, n.z + Math.cos(v) * back);
      rc.set(cp, head.clone().sub(cp).normalize()); rc.far = cp.distanceTo(head) - .3;
      const occ = rc.intersectObjects(obst, true).length;
      const sc = occ * 3 + Math.abs(da) * .6 + Math.abs(ca) * .4 + (BLDC.some(b => Math.hypot(cp.x - b.x, cp.z - b.z) < b.r) ? 5 : 0);
      if (!best || sc < best.s) best = { s: sc, sx, sz, v };
    }
  }
  return best;
}
function clearAngle(n, ux, uz, back) {
  let best = .35, bestN = 1e9;
  for (const a of [.35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4, 1.8, -1.8, 0]) {
    const ca = Math.cos(a), sa = Math.sin(a), vx = ux * ca + uz * sa, vz = -ux * sa + uz * ca; let hitsN = 0;
    colliders.concat([{ x: pos.x, z: pos.z, r: .45 }]).forEach(c => { const qx = c.x - n.x, qz = c.z - n.z, along = qx * vx + qz * vz; if (along < .6 || along > back) return; const perp = Math.abs(qx * vz - qz * vx); if (perp < c.r + .9) hitsN++; });
    /* la caméra reste sur la place, loin des façades (elles sont à 10 m du centre) */
    const rc = Math.hypot(n.x + vx * back, n.z + vz * back); if (rc > 8.6) hitsN += 3 + (rc - 8.6);
    if (hitsN < bestN) { bestN = hitsN; best = a; if (!hitsN) break; }
  }
  return best;
}
let camDS = 1;
/* ?camold : ancienne caméra qui évitait les façades, pour comparer */
const FIXCAM = !/[?&]camold\b/.test(location.search);
/* (01/12) grande affiche orange au-dessus du lieu de la mission (la cabine, pendant l'appel à maman) : toujours visible, de loin
   comme de près, indépendante de l'étiquette de proximité. La toucher : on y va (de loin) ou on agit tout de suite (de près) */
const qSign = document.createElement('button'); qSign.type = 'button'; qSign.id = 'questSign'; qSign.className = 'hidden';
qSign.innerHTML = '<span class="qsT"></span><i class="qsA" aria-hidden="true">▼</i>'; document.body.appendChild(qSign);
let qSignFor = null, pendingSign = null; const _qp = new THREE.Vector3();
qSign.addEventListener('pointerdown', e => e.stopPropagation());
qSign.addEventListener('click', e => {
  e.stopPropagation(); if (!qSignFor || locked || talking || booth) return; const o = qSignFor.obj;
  if (!o.userData.box) { o.updateWorldMatrix(true, true); o.userData.box = new THREE.Box3().setFromObject(o); }
  _qp.set(pos.x, 1, pos.z);
  if (o.userData.box.distanceToPoint(_qp) < 3.5) { H.pick(qSignFor.id, o); return; }
  const fx = Math.sin(G), fz = Math.cos(G); target = { x: o.position.x + fx * 1.4, z: o.position.z + fz * 1.4 }; pendingSign = qSignFor;
});
let signRetry = null;
function setSign(id, text) {
  if (!id) { qSignFor = null; pendingSign = null; signRetry = null; qSign.classList.add('hidden'); return; }
  const o = id.startsWith('c:') ? hits.find(h => h.userData.collect === id.slice(2)) /* (04/12) une figurine précise (les krasnale du jour 1 polonais) */ : hits.find(h => h.userData.id === id && h.parent === scene);
  if (!o) { qSignFor = null; qSign.classList.add('hidden'); signRetry = [id, text]; return; } /* pas encore construit (les affiches) : on réessaie */
  signRetry = null; updSign.w = 0; qSignFor = { id, obj: o }; qSign.querySelector('.qsT').textContent = text || ''; qSign.classList.remove('hidden');
}
updSign.n = 0;
function updSign() {
  if (!qSignFor) { if (signRetry && !(updSign.n++ % 30)) setSign(signRetry[0], signRetry[1]); return; } const o = qSignFor.obj;
  if (pendingSign && !target) { const ps = pendingSign; pendingSign = null; if (!talking && !booth) H.pick(ps.id, ps.obj); }
  if (booth || talking) { qSign.style.visibility = 'hidden'; return; }
  if (!o.userData.box || !o.userData.glbBox && o.userData.glb) { o.updateWorldMatrix(true, true); o.userData.box = new THREE.Box3().setFromObject(o); if (o.userData.glb) o.userData.glbBox = true; }
  const b = o.userData.box; if (b.isEmpty()) return;
  _qp.set((b.min.x + b.max.x) / 2, b.max.y + .55, (b.min.z + b.max.z) / 2); _qp.y -= bendDrop(_qp.x, _qp.z); _qp.project(cam);
  const r = cvRect(); if (!(updSign.n % 20) || !updSign.w) { updSign.w = qSign.offsetWidth; updSign.h = qSign.offsetHeight; } /* taille relue 1 image sur 20 (évite un recalcul de mise en page à chaque image) */
  const tw = (updSign.w || 160) / 2 + 8, th = updSign.h || 60;
  let x = (_qp.x + 1) / 2 * r.width + r.left, y = (1 - _qp.y) / 2 * r.height + r.top; if (_qp.z > 1) { x = r.left + r.width - x; y = r.bottom; } /* derrière la caméra : on la garde au bord */
  qSign.style.visibility = '';
  /* jamais par-dessus le haut de l'écran (boutons, carnet de l'objectif) : on mesure leur bas de temps en temps */
  if (!(updSign.n++ % 20)) { let b = r.top + 64; ['carnet', 'hud'].forEach(id => { const e = document.getElementById(id); if (e && e.offsetParent !== null) { const q = e.getBoundingClientRect(); if (q.height && q.bottom < r.top + r.height * .4) b = Math.max(b, q.bottom); } }); updSign.top = b + 12; }
  qSign.style.left = Math.max(r.left + tw, Math.min(r.right - tw, x)) + 'px'; qSign.style.top = Math.max((updSign.top || r.top + 70) + th, Math.min(r.bottom - 90, y)) + 'px';
}
/* (01/12) les affiches « Lost dog » de Mrs MacLeod (chapitre 2) : trois poteaux, près de la poste (Mrs Brodie), du café
   (Mr Pemberton) et devant la fontaine ; chaque place est choisie parmi quelques essais, là où rien ne gêne (obstacles, chats, habitants) */
let posterG = null;
function posterTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 340; const g = c.getContext('2d');
  g.fillStyle = '#fbf3e2'; g.fillRect(0, 0, 256, 340); g.strokeStyle = '#d9c6a0'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 334);
  g.fillStyle = '#d23a2a'; g.fillRect(14, 14, 228, 58); g.fillStyle = '#fff8ee'; g.font = '900 44px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('LOST DOG', 128, 59);
  /* Biscuit : petit chien blanc au collier rouge */
  g.fillStyle = '#ffffff'; g.strokeStyle = '#3a3030'; g.lineWidth = 3;
  g.beginPath(); g.ellipse(128, 168, 62, 40, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.arc(128, 122, 34, 0, Math.PI * 2); g.fill(); g.stroke();
  [[-26, 1], [26, -1]].forEach(([dx, k]) => { g.beginPath(); g.ellipse(128 + dx, 104, 11, 22, k * .5, 0, Math.PI * 2); g.fillStyle = '#efe6d8'; g.fill(); g.stroke(); });
  g.fillStyle = '#3a3030'; [[-12, 118], [12, 118]].forEach(([dx, y]) => { g.beginPath(); g.arc(128 + dx, y, 4.5, 0, Math.PI * 2); g.fill(); });
  g.beginPath(); g.arc(128, 132, 6, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#d23a2a'; g.fillRect(104, 150, 48, 9); g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(128, 163, 6, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#3a3030'; g.font = '900 34px Arial, sans-serif'; g.fillText('BISCUIT', 128, 248);
  g.font = '700 19px Arial, sans-serif'; g.fillText('small · white · red collar', 128, 278); g.fillText('Mrs MacLeod · 12 Thistle St', 128, 310);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}
function makePosters() {
  posterG = [];
  const P = id => people.find(q => q.id === id), tx = posterTex(), pm = new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: new THREE.Color('#ffffff'), emissiveIntensity: .32, roughness: .92, side: THREE.DoubleSide }); /* un peu lumineuse : lisible aussi le soir */
  if (ACCAM) PVClay.bendify(pm);
  const postM = C('#7a5a3a'), postGeo = new THREE.CylinderGeometry(.045, .05, 2, 8), papGeo = new THREE.PlaneGeometry(.62, .82);
  const spots = [[P('brodie'), [[1.4, -.6], [-1.4, -.6], [1.8, -.9], [-1.8, -.9]]], [P('pemberton'), [[-2.4, -.4], [-2.2, -.9], [-2.8, -.7], [2.6, -1.4]]], [null, [[0, -3.1], [1.5, -2.9], [-1.5, -2.9]]]];
  spots.forEach(([p, offs], i) => {
    const bx = p && p.home ? p.home[0] : 0, bz = p && p.home ? p.home[1] : 0, [u0, v0] = W2S(bx, bz); let best = null, bs = -1e9;
    offs.forEach(([du, dv]) => {
      const [x, z] = S2W(u0 + du, v0 + dv);
      const clr = Math.min(9, ...colliders.filter(c => !c.npc && !(c.o && !c.o.grp.visible)).map(c => Math.hypot(c.x - x, c.z - z) - c.r), ...cats.map(c => Math.hypot(c.g.position.x - x, c.g.position.z - z) - .9), ...people.filter(q => q.home).map(q => Math.hypot(q.home[0] - x, q.home[1] - z) - .9));
      if (clr > bs) { bs = clr; best = [x, z]; }
    });
    const g = item('poster' + i); g.position.set(best[0], 0, best[1]); g.rotation.y = G;
    const post = new THREE.Mesh(postGeo, postM); post.position.y = 1; post.castShadow = true; g.add(post);
    const pap = new THREE.Mesh(papGeo, pm); pap.position.set(0, 1.5, .06); pap.visible = false; g.add(pap); g.userData.pap = pap;
    g.visible = false; colliders.push({ x: best[0], z: best[1], r: .16, o: { grp: g } });
    posterG.push(g);
  });
}
function posters(o) { o = o || {}; if (!posterG) makePosters(); posterG.forEach((g, i) => { const st = !!(o.stuck && o.stuck[i]); g.visible = !!o.show || st; g.userData.pap.visible = st; g.userData.box = null; }); }
/* (01/12) on entre dans la cabine pour téléphoner : le personnage marche jusqu'à la porte, la porte s'ouvre, il entre, se retourne,
   combiné à l'oreille ; onIn lance l'appel, puis boothOut le fait ressortir et la porte se referme */
let booth = null, boothDoor = null;
function boothGo(onIn) {
  const g = hits.find(h => h.userData.id === 'phonebox' && h.parent === scene); if (!g || booth) return false;
  const fx = Math.sin(G), fz = Math.cos(G), cx = g.position.x, cz = g.position.z;
  boothDoor = g.userData.door || null;
  booth = { st: 'walk', t: 0, D: [cx + fx * 1.1, cz + fz * 1.1], I: [cx + fx * .05, cz + fz * .05], face: null, onIn, out: Math.atan2(fx, fz), inA: Math.atan2(-fx, -fz),
    col: colliders.find(c => Math.hypot(c.x - cx, c.z - cz) < .05) || null };
  locked = true; joyEnd(); hideTag(); pendingTalk = null; target = { x: booth.D[0], z: booth.D[1] };
  return true;
}
function boothOut(cb) {
  if (!booth) { if (cb) cb(); return; }
  booth.cb = cb; if (meGlb && meGlb.gest && meGlb.gest.k === 'phone') meGlb.gest.t = Math.min(meGlb.gest.t, .35);
  setTimeout(() => { if (!booth) return; booth.st = 'leave'; booth.t = 0; booth.face = null; booth.cam = false; target = { x: booth.D[0], z: booth.D[1] }; }, 400);
}
function updBooth(dt) {
  if (boothDoor) { const d = boothDoor; d.a += (d.to - d.a) * (1 - Math.exp(-dt * 6)); d.piv.rotation.y = d.sign * d.a; }
  if (!booth) return; const b = booth, at = q => Math.hypot(pos.x - q[0], pos.z - q[1]); b.t += dt;
  if (b.st === 'walk') { if (at(b.D) < .15 || b.t > 7 || (!target && b.t > .3)) { if (at(b.D) > .15) { pos.x = b.D[0]; pos.z = b.D[1]; } target = null; vel.set(0, 0, 0); b.st = 'open'; b.t = 0; b.face = b.inA; if (boothDoor) boothDoor.to = 1.75; if (window.PVSFX) try { window.PVSFX('door'); } catch (e) {} } }
  else if (b.st === 'open') { if (b.t > .55) { b.st = 'enter'; b.t = 0; b.free = true; if (b.col) b.col.off = true; target = { x: b.I[0], z: b.I[1] }; b.face = null; } }
  else if (b.st === 'enter') { if (at(b.I) < .1 || b.t > 2.5 || (!target && b.t > .3)) { target = null; vel.set(0, 0, 0); pos.x = b.I[0]; pos.z = b.I[1]; b.st = 'turn'; b.t = 0; b.face = b.out; b.cam = true; } }
  else if (b.st === 'turn') { if (b.t > .45) { b.st = 'call'; b.t = 0; if (meGlb && meGlb.gesture) meGlb.gesture('phone', 600); const f = b.onIn; b.onIn = null; if (f) setTimeout(f, 450); } }
  else if (b.st === 'leave') { if (at(b.D) < .12 || b.t > 2.5 || (!target && b.t > .3)) { target = null; vel.set(0, 0, 0); b.st = 'close'; b.t = 0; b.free = false; if (b.col) b.col.off = false; b.face = b.out; if (boothDoor) boothDoor.to = 0; } }
  else if (b.st === 'close') { if (b.t > .5) { const f = b.cb; booth = null; locked = false; if (f) f(); } }
}
function updateTPS(dt, t, spd) {
  zoomV += (zoomT - zoomV) * (1 - Math.exp(-dt * 12));
  const asp = innerWidth / innerHeight, port = asp < 1;
  let fov;
  if (talking) {
    const n = talking.grp.position, dx = pos.x - n.x, dz = pos.z - n.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d, sx = uz, sz = -ux;
    /* l'habitant cadré de face dans le haut de l'écran, par-dessus ton épaule, la bulle prend le bas ;
       l'angle est choisi une fois au début, du côté où aucun arbre, lampadaire ou banc ne bouche la vue */
    const hy = talking.mode === 'sit' ? .8 : 1.0;
    fov = port ? 44 : 30;
    const Hv = port ? 3.7 : 3.1, back = Hv / (2 * Math.tan(fov * Math.PI / 360));
    let vx, vz;
    if (talking.plan) { vx = Math.sin(talking.plan.v); vz = Math.cos(talking.plan.v); }
    else {
      if (talking.talkA == null || talkWho !== talking) { talkWho = talking; talking.talkA = clearAngle(n, ux, uz, back); }
      const ca = Math.cos(talking.talkA), sa = Math.sin(talking.talkA); vx = ux * ca + uz * sa; vz = -ux * sa + uz * ca;
    }
    _cw.set(n.x + vx * back, 1.0 + back * .34, n.z + vz * back);
    _cl.set(n.x, hy - (port ? .95 : .8), n.z);
  } else if (booth && booth.cam) {
    /* (01/12) dans la cabine : ton personnage cadré de face par la porte ouverte, dans le haut de l'écran (la bulle prend le bas) */
    fov = port ? 44 : 30;
    const Hv = port ? 3.7 : 3.1, back = Hv / (2 * Math.tan(fov * Math.PI / 360)), vx = Math.sin(G), vz = Math.cos(G);
    _cw.set(pos.x + vx * back, 1.0 + back * .34, pos.z + vz * back); _cl.set(pos.x, 1.0 - (port ? .95 : .8), pos.z);
  } else {
    fov = port ? 44 : 30;
    const Wv = Math.min(13, Math.max(6.5, asp * 8)) * .86 /* (30/11) un peu plus près */, Hv = Wv / asp, dist = Hv / (2 * Math.tan(fov * Math.PI / 360)) * zoomV;
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
    /* façon Animal Crossing : angle et distance fixes, la caméra ne tourne ni ne plonge jamais ; ton personnage reste un peu sous le centre */
    _cl.set(pos.x + fx * (port ? .9 : .7), .9, pos.z + fz * (port ? .9 : .7)); /* (03/12) point visé un peu plus en avant */
    /* la caméra ne passe jamais derrière les façades : si elle sortirait de la place, elle se rapproche et monte */
    /* distance permise calculée en continu (plus de marches d'escalier), puis lissée : la caméra ne fait plus d'à-coups près des bords
       et ne se colle jamais contre une maison */
    const okAt = dd => {
      const pp = camPitch + (1 - dd / dist) * .65, cx = _cl.x - fx * dd * Math.cos(pp), cz = _cl.z - fz * dd * Math.cos(pp);
      return !BLDC.some(b => Math.hypot(cx - b.x, cz - b.z) < b.r);
    };
    /* plus d'évitement des façades (il faisait monter et plonger la caméra) : ce qui passe devant s'ajoure */
    if (FIXCAM) camDS = 1; else { let lo = .38 * dist, hi = dist;
      if (okAt(hi)) lo = hi; else for (let it = 0; it < 8; it++) { const mid = (lo + hi) / 2; if (okAt(mid)) lo = mid; else hi = mid; }
      camDS = camInit ? camDS + (lo / dist - camDS) * (1 - Math.exp(-dt * 3)) : lo / dist; }
    const d = dist * camDS, p = camPitch + (1 - camDS) * .65;
    _cw.set(_cl.x - fx * d * Math.cos(p), .95 + d * Math.sin(p), _cl.z - fz * d * Math.cos(p));
  }
  const k = camInit ? 1 - Math.exp(-dt * (talking ? 4 : 5)) : 1; camInit = true;
  camPos.lerp(_cw, k); camLook.lerp(_cl, k);
  cam.position.copy(camPos); cam.lookAt(camLook);
  if (Math.abs(cam.fov - fov) > .05) { cam.fov += (fov - cam.fov) * k; cam.updateProjectionMatrix(); }
  PVClay.U.cutA.value.copy(cam.position);
  /* ajourage : jusqu'à ton personnage ; en conversation, jusqu'à 1,9 m avant l'habitant (ni lui ni toi ne sont ajourés) */
  if (booth && booth.cam) { const dx = cam.position.x - pos.x, dz = cam.position.z - pos.z, d = Math.hypot(dx, dz) || 1; PVClay.U.cutB.value.set(pos.x + dx / d * 1.2, 1.0, pos.z + dz / d * 1.2); }
  else if (talking) { const n = talking.grp.position, dx = cam.position.x - n.x, dz = cam.position.z - n.z, d = Math.hypot(dx, dz) || 1, e = .7; PVClay.U.cutB.value.set(n.x + dx / d * e, 1.0, n.z + dz / d * e); }
  else PVClay.U.cutB.value.set(pos.x, 1.0, pos.z);
  PVClay.U.cutOn.value = 1; PVClay.U.clipOn.value = 0;
  PVClay.U.bend.value.set(pos.x, pos.z, -Math.sin(camYaw), -Math.cos(camYaw)); PVClay.U.bendK.value = BENDK;
  mark.visible = !!target && !talking && !booth; if (mark.visible) { mark.position.set(target.x, .05, target.z); const sc = 1 + Math.sin(t * 6) * .12; mark.scale.set(sc, sc, sc); }
  if (!me) return;
  /* ton personnage : se tourne vers où il va (ou vers l'habitant qui lui parle), marche, respire, cligne des yeux */
  me.g.position.set(pos.x, .03, pos.z);
  let want = me.yaw;
  if (talking) want = Math.atan2(talking.grp.position.x - pos.x, talking.grp.position.z - pos.z);
  else if (booth && booth.face != null) want = booth.face;
  else if (spd > .2) want = Math.atan2(vel.x, vel.z);
  PVClay.walk(me, dt, t, spd, want);
  if (meGlb && meGlb.rg && meGlb.w.parent === me.g) meGlb.anim(me, dt, t, spd);
}
/* (06/12) ?bench : mesure sur le vrai téléphone. On coupe un élément à la fois (ombres, personnages, décor fixe, résolution),
   5 s chacun en tournant la caméra sur la place, et on affiche les images/s et le temps du script. Sert à savoir CE QUI coûte
   sur l'iPhone avant d'alléger quoi que ce soit (la « version légère » du 5/12 coupait à l'aveugle). */
let bench = null;
function benchStart() {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99999;background:rgba(20,20,20,.88);color:#fff;font:14px/1.45 system-ui;padding:10px 12px;border-radius:10px;white-space:pre-wrap;pointer-events:auto';
  document.body.appendChild(box);
  const lit = []; scene.traverse(o => { if (o.isLight && o.castShadow) lit.push(o); });
  const chars = () => { const a = people.map(o => o.grp); if (me) a.push(me.g); cats.forEach(c => a.push(c.g)); return a.filter(Boolean); };
  const pr0 = Math.min(devicePixelRatio, mobile ? 1.15 : 1.25); /* la résolution prévue, pas celle déjà baissée par la qualité adaptative */
  const setPR = v => { R.setPixelRatio(v); R.setSize(innerWidth, innerHeight); };
  const reset = () => { lit.forEach(l => { l.castShadow = true; }); chars().forEach(g => { g.visible = true; }); if (bakeRoot) bakeRoot.visible = true; setPR(pr0); R.shadowMap.needsUpdate = true; };
  const steps = [
    ['Normal', () => {}],
    ['Sans ombres', () => { lit.forEach(l => { l.castShadow = false; }); }],
    ['Sans personnages', () => { chars().forEach(g => { g.visible = false; }); }],
    ['Sans décor fixe', () => { if (bakeRoot) bakeRoot.visible = false; }],
    ['Résolution 0,75', () => setPR(.75)],
    ['Résolution 0,5', () => setPR(.5)],
    ['Tout coupé', () => { lit.forEach(l => { l.castShadow = false; }); chars().forEach(g => { g.visible = false; }); if (bakeRoot) bakeRoot.visible = false; setPR(.5); }],
    ['Normal (2e fois)', () => {}],
  ];
  bench = { i: -1, t0: 0, n: 0, js: 0, slow: 0, res: [], yaw0: yaw, box, steps, reset, next() {
    this.i++; reset(); if (this.i >= steps.length) return this.done(); steps[this.i][1](); this.t0 = performance.now(); this.n = 0; this.js = 0; this.slow = 0; this.prev = 0; this.show(); },
    show() { const l = this.res.map(r => r[0].padEnd(18) + ' ' + String(r[1]).padStart(3) + ' im/s · script ' + r[2] + ' ms · saccades ' + r[3]); this.box.textContent = 'Test de fluidité (ne touche à rien, 45 s)\n' + 'écran ' + innerWidth + '×' + innerHeight + ' @' + devicePixelRatio + ' · rendu ' + pr0 + ' · ' + (window.PVHZ || '?') + ' Hz\n\n' + l.join('\n') + (this.i < steps.length ? '\n… ' + steps[this.i][0] : ''); },
    frame(now, jsMs) {
      const e = now - this.t0; if (e < 1500) { this.prev = now; return; } /* le temps de compiler et de se poser */
      if (this.prev && now - this.prev > 45) this.slow++; this.prev = now; this.n++; this.js += jsMs;
      if (e > 5500) { this.res.push([steps[this.i][0], Math.round(this.n / ((e - 1500) / 1000)), (this.js / Math.max(1, this.n)).toFixed(1), this.slow]); this.next(); } },
    done() { this.show(); this.box.textContent += '\n\nFini. Fais une capture d\'écran de ce cadre et envoie-la.'; window.PVBENCH = this.res; bench = null; },
  };
  bench.next();
}
if (/[?&]bench\b/.test(location.search)) { perfMode = 'off'; const w = setInterval(() => { if (window.PVTownReady) { clearInterval(w); setTimeout(benchStart, 9000); } }, 500); }

function loop() {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  { const n0 = performance.now();
    /* chaque appel compte (même sauté) : l'écart entre deux appels = une image de l'écran ; on recalcule toutes les 90 mesures
       (le chargement du début, plus lent, ne fausse pas la mesure longtemps) */
    if (vsT0 && n0 - vsT0 < 250) vsGaps.push(n0 - vsT0); vsT0 = n0;
    if (vsGaps.length >= 90) { const g = vsGaps.sort((a, b) => a - b)[18]; vsGaps.length = 0; vsK = Math.max(1, Math.round((1000 / g) / 62)); window.PVHZ = Math.round(1000 / g); }
    const ik = idleSlow ? 2 : 1; /* (07/12) immobile depuis 1,2 s : une image sur deux en plus (30 im/s sur un écran 60 Hz) */
    if (!vsK) { if (n0 - lastFrT < FRAME_MIN * ik - 1) return; }
    else if (++vsN % (vsK * ik)) return;
    lastFrT = n0; spikeCheck(n0); }
  const w0 = performance.now();
  const f0 = frameN < 5 ? performance.now() : 0;
  const dt = Math.min(clockT.getDelta(), .05), t = clockT.elapsedTime;
  if (!H.active()) { hideTag(); return; }
  if (t - lastHourCheck > 5) { lastHourCheck = t; if (hourOverride == null) applyHour(realHour()); }
  /* vie de la place */
  if (!reduce) {
    updatePeople(dt, t);
    pigeons.forEach(q => { const s = Math.sin(t * 3 + q.ph); q.head.rotation.x = s > .6 ? .9 : 0; if (Math.random() < .004) { q.p.rotation.y += rnd(-1.5, 1.5); } });
    clouds.forEach(c => { c.a += c.sp * dt; c.c.position.set(Math.sin(c.a) * c.r, c.y + Math.sin(t * .2 + c.r) * .3, Math.cos(c.a) * c.r); });
    streams.forEach((s, i) => { const k = 1 + Math.sin(t * 8 + i) * .02; s.scale.set(k, 1, k); });
    water.material.emissiveIntensity = .22 + Math.sin(t * 2) * .05;
  }
  /* ombres mises à jour seulement si le joueur bouge (ou toutes les 15 images) : évite la chauffe GPU à l'arrêt */
  /* (06/12) ombres : sur téléphone, personnages et objets mobiles n'en projettent pas, la carte n'est refaite que quand le soleil bouge
     (applyHour) ; avant, au palier « allégé », elle était refaite une image sur trois pour rien. Sur ordinateur, une image sur deux
     (une sur quinze faisait sauter l'ombre des personnages qui marchent), une sur six au palier allégé. */
  /* (07/12) PC au palier « allégé » : comme sur téléphone, les personnages gardent leur ombre peinte et ne projettent plus dans la carte,
     qui n'est alors refaite que quand le soleil bouge : la passe d'ombres (plus lourde que l'image) disparaît presque entièrement */
  if (!mobile && lowShadow && !dynOff) { dynOff = true; people.forEach(o => o.grp.traverse(c => { if (c.isMesh) c.castShadow = false; })); if (me) me.g.traverse(c => { if (c.isMesh) c.castShadow = false; }); cats.forEach(c => c.g.traverse(m => { if (m.isMesh) m.castShadow = false; })); R.shadowMap.needsUpdate = true; evt('ombres fixes'); }
  if (!mobile && !dynOff) { /* (07/12) avant : toujours 1 image sur 2, même immobile. Maintenant : vite seulement si un objet qui projette bouge (joueur, habitants, chats, train, gestes), sinon environ 5 fois par seconde */
    ++shF; const mv = dynShadowMoved(t); if (mv) shMoveF = shF;
    const every = (shF - shMoveF < 30) ? (lowShadow ? 6 : 2) : 12;
    if (shF % every === 0) R.shadowMap.needsUpdate = true; }
  updateFx(dt, t);
  badges.forEach((b, i) => { b.spr.position.y = b.y + (b.quest ? Math.abs(Math.sin(t * 3.2)) * .16 : Math.sin(t * 1.8 + i * 1.3) * .06); const k = b.quest ? 1.15 : 1; b.spr.scale.set(.95 * k, 1.19 * k, 1); });
  if (t - lastBadgeCheck > .7) { lastBadgeCheck = t; badges.forEach(b => { if (H.label(b.id) !== b.lab || b.quest !== b.qd) drawBadge(b); }); }
  if (photo) { hideTag(); PVClay.U.cutOn.value = 0; PVClay.U.bendK.value = 0; PVClay.U.clipOn.value = 0; ctl.update(); clayEnv(); if (composer) composer.render(); else R.render(scene, cam); sky.position.copy(cam.position); stars.position.copy(cam.position); return; }
  /* marche */
  if (ACCAM) yaw = camYaw; else { PVClay.U.cutOn.value = 0; PVClay.U.bendK.value = 0; PVClay.U.clipOn.value = 0; }
  fwd.set(-Math.sin(yaw), 0, -Math.cos(yaw)); right.set(Math.cos(yaw), 0, -Math.sin(yaw));
  wish.set(0, 0, 0);
  if (keys.w || keys.z || keys.arrowup) wish.add(fwd);
  if (keys.s || keys.arrowdown) wish.sub(fwd);
  if (keys.a || keys.q || (ACCAM && keys.arrowleft)) wish.sub(right);
  if (keys.d || (ACCAM && keys.arrowright)) wish.add(right);
  if (!ACCAM && keys.arrowleft) tYaw += 1.6 * dt;
  if (!ACCAM && keys.arrowright) tYaw -= 1.6 * dt;
  if (joy) { wish.set(0, 0, 0).addScaledVector(right, joy.x).addScaledVector(fwd, -joy.y); }
  if (locked || talking) wish.set(0, 0, 0);
  const SPEED = 3.3; /* (29/11) 2,6 : trop lent */
  if (wish.lengthSq() > 0) { target = null; pendingTalk = null; const wl = Math.min(joy ? 1.45 : 1, wish.length()); wish.normalize().multiplyScalar(SPEED * (joy ? Math.max(.35, wl) : 1)); }
  else if (target) { const ddx = target.x - pos.x, ddz = target.z - pos.z, L = Math.hypot(ddx, ddz); if (L < .08) target = null; else { const sp = Math.min(SPEED, L * 2.2); wish.set(ddx / L * sp, 0, ddz / L * sp); } }
  vel.lerp(wish, 1 - Math.exp(-dt * (wish.lengthSq() > 0 ? 7 : 9)));
  const px = pos.x, pz = pos.z;
  pos.addScaledVector(vel, dt); if (!(booth && booth.free)) collide(pos); updBooth(dt);
  if (dt > 0) { vel.x = (pos.x - px) / dt; vel.z = (pos.z - pz) / dt; }
  const spd = Math.hypot(vel.x, vel.z);
  if (target && wish.lengthSq() > .25 && spd < .2) { if ((stuckT += dt) > .7) { target = null; stuckT = 0; } } else stuckT = 0;
  if (pendingTalk && !target && !talking) { const pt = pendingTalk; pendingTalk = null; H.pick(pt.id, pt.obj); }
  if (pendingCat && !target && !talking) { const pc = pendingCat; pendingCat = null; catMenuOpen(pc); }
  updateCats(dt, t); placeCatMenu(); updNet(dt, t);
  if (glasses.visible) glasses.scale.setScalar(1 + Math.sin(t * 4) * .1);
  updateCoins(dt, t); updTrain(t);
  if (ACCAM) updateTPS(dt, t, spd); else {
  yaw += (tYaw - yaw) * (1 - Math.exp(-dt * 16)); pitch += (tPitch - pitch) * (1 - Math.exp(-dt * 16));
  bob += dt * spd * 3.4;
  cam.position.set(pos.x, pos.y + Math.sin(bob) * .018 * Math.min(1, spd / SPEED), pos.z);
  cam.rotation.set(pitch, yaw, 0, 'YXZ');
  zoomV += (zoomT - zoomV) * (1 - Math.exp(-dt * 12)); { const f = (mobile ? 70 : 62) * zoomV; if (Math.abs(cam.fov - f) > .01) { cam.fov = f; cam.updateProjectionMatrix(); } }
  }
  if (bench && bench.i >= 0) { const e = (performance.now() - bench.t0) / 5500; yaw = tYaw = bench.yaw0 + e * Math.PI * 2; if (ACCAM) camYaw = yaw; }
  if (ACCAM) { if (booth) hideTag(); else updWordTag(t, spd, dt); updSign(); }
  if (!window.PVTownReady) requestAnimationFrame(() => { prewarm('ville'); window.PVTownReady = true; spreadCats(); if (!POPUP) setTimeout(loadGlbChars, 30); });
  sky.position.copy(cam.position); stars.position.copy(cam.position);
  /* effets dès la première image : rendre d'abord sans eux recompilerait tous les shaders (sortie sRGB puis linéaire) */
  if (!fp && !fpFailed && !POPUP && !HIVER) { try { fp = makeFP(); } catch (e) { fpFailed = true; console.warn(e); } }
  /* (07/12) repos : rien ne bouge (ni touche, ni joystick, ni trajet, ni scène) depuis 1,2 s, sur PC seulement ; les mesures de fluidité ignorent ces images lentes */
  { const still = !mobile && !NOIDLE && !bench && !photo && !locked && !target && !pendingTalk && !joy && wish.lengthSq() === 0 && Math.hypot(vel.x, vel.z) < .05 && !people.some(o => o.go || o.appr) && !(typeof booth !== 'undefined' && booth) && !(typeof trainG !== 'undefined' && trainG && trainG.visible);
    idleT = still ? idleT + dt : 0; idleSlow = idleT > 1.2; }
  if (!bench && !idleSlow) { perfT += dt; perfN++; }
  /* qualité adaptative : on baisse la résolution si l'image rame ; en dernier recours (téléphone faible),
     on rend directement, sans étalonnage ni anticrénelage */
  if (perfT > 2 && fp && pr <= 1) { if (perfT / perfN > 1 / 34) { if (++slowN > 1 && !/[?&]debug\b/.test(location.search)) { fp = null; fpFailed = true; } } else slowN = 0; }
  if (perfT > 2) window.PVFPS = Math.round(perfN / perfT);
  if (perfT > 2) autoPerf(perfT / perfN);
  /* téléphone qui rame encore sans effets : ombres plus petites et recalculées une image sur trois, puis résolution sous 1 */
  if (perfT > 2 && !fp && perfT / perfN > 1 / 34 && mobile) {
    if (!lowShadow) lowShadow = true; /* (06/12) plus de carte 512, voir applyLag */
    else if (pr > .75) { pr = Math.max(.75, pr - .125); R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight); evt('résolution ' + pr); }
    qSave();
  }
  if (perfT > 2) qCheck(perfT / perfN);
  if (perfT > 2) { if (perfT / perfN > 1 / 40 && pr > 1) { pr = Math.max(1, pr - .25); R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight); evt('résolution ' + pr); qSave(); if (fp) { fp.setPixelRatio(pr); if (fxaa) { const s = R.getDrawingBufferSize(new THREE.Vector2()); fxaa.uniforms.resolution.value.set(1 / s.x, 1 / s.y); } } } perfT = 0; perfN = 0; }
  clayEnv();
  /* (08/12) aquarelle : coupée si le téléphone en est au dernier palier de qualité (rendu direct, le papier CSS reste) */
  if (aq && RENDU !== 'pixel' && lagLvl >= 3 && !/[?&]debug\b/.test(location.search)) { aq = null; window.PVAQOFF = 1; document.body.classList.remove('aqua'); evt('aquarelle coupée'); }
  if (AQUA && !aq && !window.PVAQOFF) { try { aq = makeAqua(); } catch (e) { window.PVAQOFF = 1; console.warn(e); } }
  if (popup) popup.frame(dt, t);
  if (hiver) hiver.frame(dt, t);
  if (aq) aq.render(); else if (fp) fp.render(); else R.render(scene, cam);
  if (glCheck >= 0 && ++glCheck > 8) checkGL();
  if (DBG) dbgFrame();
  if (frameN < 5) { frameN++; tmark('image ' + frameN + ' : ' + Math.round(performance.now() - f0) + ' ms, ' + R.info.programs.length + ' shaders'); }
  spkWork = performance.now() - w0;
  if (bench && bench.i >= 0) bench.frame(performance.now(), spkWork);
}
/* (29/11) la carte de la ville : les bâtiments, les repères, le joueur, son chat et les pièces du jour, en coordonnées de rue
   (u le long des façades, v vers elles ; la courbure est retirée pour dessiner une rue droite) */
/* (30/11) la carte peinte : elle est repeinte d'après une vue de dessus fixe (outils/carte/plan_vue_dessus.png, 2400 × 1000) :
   centre (u −1,5 ; v 3), 54 m de large, 22,5 m de haut, les façades en haut, la gare à droite. mapXY donne la place d'un point
   du monde sur cette image (de 0 à 1) ; planImg rend ce qui bouge (toi, les habitants, ton chat) pour le poser par-dessus */
const MAPV = (() => { const c = S2W(-1.5, 3), a = S2W(0, 0), v1 = S2W(0, 1), u1 = S2W(1, 0); return { c, ux: u1[0] - a[0], uz: u1[1] - a[1], vx: v1[0] - a[0], vz: v1[1] - a[1] }; })();
function mapXY(x, z) { const dx = x - MAPV.c[0], dz = z - MAPV.c[1], along = dx * MAPV.ux + dz * MAPV.uz, up = dx * MAPV.vx + dz * MAPV.vz; return [.5 - along / 54, .5 - up / 22.5]; }
function planImg() {
  const fy = me ? me.g.rotation.y : yaw, m0 = mapXY(pos.x, pos.z), m1 = mapXY(pos.x + Math.sin(fy), pos.z + Math.cos(fy));
  const bld = []; B.forEach((sp, i) => { if (OPEN(i)) return; const g = hits.find(h => h.userData.id === sp.id && h.parent === scene); if (!g) return; const [x, y] = mapXY(g.position.x, g.position.z); bld.push({ id: sp.id, x, y }); });
  return { bld, coins: coins.map(c => mapXY(c.g.position.x, c.g.position.z)), me: m0, ang: Math.atan2(m1[0] - m0[0], -(m1[1] - m0[1])), cat: myCat ? mapXY(myCat.g.position.x, myCat.g.position.z) : null,
    people: people.filter(p => p.grp.visible && p.id !== 'passerby').map(p => { const [x, y] = mapXY(p.grp.position.x, p.grp.position.z); return { id: p.id, x, y }; }) };
}
function plan() {
  const flat = (x, z) => { const [u, v] = W2S(x, z); return [+u.toFixed(2), +(v - CURV * u * u).toFixed(2)]; }, out = { umax: UMAX, front: RAD - 2.2, bld: [], marks: [], me: flat(pos.x, pos.z) };
  B.forEach((sp, i) => { if (OPEN(i)) return; const g = hits.find(h => h.userData.id === sp.id && h.parent === scene); if (!g) return; const [u, v] = flat(g.position.x, g.position.z); out.bld.push({ id: sp.id, u, v, w: sp.w, col: sp.color, roof: sp.roof, awning: sp.awning }); });
  ['phonebox', 'postbox', 'fountain', 'bench'].forEach(id => hits.filter(h => h.userData.id === id).forEach(h => { const p = h.getWorldPosition(new THREE.Vector3()); const [u, v] = flat(p.x, p.z); out.marks.push({ id, u, v }); }));
  out.coins = coins.map(c => flat(c.g.position.x, c.g.position.z)); if (myCat) out.cat = flat(myCat.g.position.x, myCat.g.position.z);
  /* (29/11) carte plus riche : arbres, étal, habitants visibles, direction du joueur */
  out.trees = hits.filter(h => h.userData.id === 'tree').map(h => { const p = h.getWorldPosition(new THREE.Vector3()); return flat(p.x, p.z); });
  out.stall = hits.filter(h => h.userData.id === 'stall').map(h => { const p = h.getWorldPosition(new THREE.Vector3()); return flat(p.x, p.z); });
  out.people = people.filter(p => p.grp.visible && p.id !== 'passerby').map(p => { const [u, v] = flat(p.grp.position.x, p.grp.position.z); return { id: p.id, u, v }; });
  { const fy = me ? me.g.rotation.y : yaw, [u1, v1] = flat(pos.x + Math.sin(fy), pos.z + Math.cos(fy)); out.dir = [u1 - out.me[0], v1 - out.me[1]]; }
  return out;
}
/* aller devant un bâtiment (depuis la carte) */
function walkToBld(id) {
  const g = hits.find(h => h.userData.id === id && h.parent === scene); if (!g || !ACCAM) return false;
  const [u] = W2S(g.position.x, g.position.z), [x, z] = S2W(u, frontV(u) - 1.3); target = new THREE.Vector3(x, 1.45, z); pendingTalk = null; return true;
}
/* (29/11) des pièces qui brillent par terre : trois par jour, aux mêmes places toute la journée ; on les ramasse en passant dessus */
const coins = [], coinM = C('#f2c94c', { metalness: .55, roughness: .32, emissive: new THREE.Color('#5a3a00') }), coinM2 = C('#d9a520', { metalness: .55, roughness: .4 });
function placeCoins() {
  coins.forEach(c => scene.remove(c.g)); coins.length = 0;
  const st = H.coins ? H.coins() : null; if (!st) return;
  let sd = 7; for (const ch of st.day) sd = (sd * 31 + ch.charCodeAt(0)) % 2147483647;
  const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0, tries = 0; i < 3 && tries < 600; tries++) {
    const u = -UMAX + 3 + rr() * (2 * UMAX - 6), v = -4.5 + rr() * (frontV(u) - 5.5), [x, z] = S2W(u, v);
    if (!walkable(x, z) || colliders.some(c => Math.hypot(c.x - x, c.z - z) < (c.r || .5) + .8)) continue;
    const k = i++; if (st.got.includes(k)) continue;
    const g = new THREE.Group(); g.position.set(x, .32, z); scene.add(g);
    mk(G_('coin', () => new THREE.CylinderGeometry(.17, .17, .04, 24)), coinM, 0, 0, 0, g).rotation.x = Math.PI / 2;
    mk(G_('coinR', () => new THREE.TorusGeometry(.13, .012, 6, 24)), coinM2, 0, 0, .022, g);
    mk(G_('coinR', () => new THREE.TorusGeometry(.13, .012, 6, 24)), coinM2, 0, 0, -.022, g);
    g.traverse(m => { if (m.isMesh) m.castShadow = true; });
    coins.push({ g, i: k });
  }
}
placeCoins();
if (H.myCat && H.myCat()) adoptCat(H.myCat());
function updateCoins(dt, t) {
  for (let k = coins.length - 1; k >= 0; k--) {
    const c = coins[k]; c.g.rotation.y += dt * 2.4; c.g.position.y = .34 + Math.sin(t * 3 + k * 2) * .05;
    if (Math.hypot(c.g.position.x - pos.x, c.g.position.z - pos.z) < .85) { scene.remove(c.g); coins.splice(k, 1); if (H.coin) H.coin(c.i); }
  }
}
/* (29/11) la photo de Maya : une vraie prise de vue de la ville. On pose Pemberton et le ciré jaune devant le café,
   on photographie avec une caméra à part, puis on remet tout comme avant. Rend l'image et la place du ciré jaune (0..1). */
function stagePhoto() {
  const pem = people.find(q => q.id === 'pemberton'), th = people.find(q => q.id === 'thief'); if (!pem || !th || !pem.home) return null;
  const keep = [pem, th].map(p => [p, p.grp.visible, p.grp.position.clone(), p.grp.rotation.y]), meVis = me ? me.g.visible : false;
  /* repère de la rue : u le long des façades, v vers les façades ; on photographie depuis la rue (v plus petit) */
  const [hx, hz] = pem.home, [u0, v0] = W2S(hx, hz), [tx, tz] = S2W(u0 + 1.15, v0), [mx, mz] = S2W(u0 + .58, v0), [cx, cz] = S2W(u0 + 1.1, v0 - 4.6);
  pem.grp.position.set(hx, 0, hz); th.grp.position.set(tx, 0, tz);
  pem.grp.rotation.y = Math.atan2(tx - hx, tz - hz) - .5; th.grp.rotation.y = Math.atan2(hx - tx, hz - tz) + .45;
  pem.grp.visible = th.grp.visible = true; if (me) me.g.visible = false;
  /* on ne garde qu'une bande 4:3 de l'écran : l'angle de la caméra est calculé pour que cette bande voie environ 40° en hauteur */
  const W = R.domElement.width, Hh = R.domElement.height, fr = Math.min(1, W * .75 / Hh), fov = 2 * Math.atan(Math.tan(20 * Math.PI / 180) / fr) * 180 / Math.PI;
  const pc = new THREE.PerspectiveCamera(Math.min(100, fov), W / Hh, .1, 150);
  pc.position.set(cx, 1.7, cz); pc.lookAt(mx, 1.1, mz);
  let res = null;
  try {
    /* (01/12) sans l'horizon arrondi ni l'ajourage (réglés pour la caméra du jeu) : la photo montrait un mur et un cadre vide */
    const U = PVClay.U, sv = [U.bendK.value, U.cutOn.value, U.clipOn.value]; U.bendK.value = 0; U.cutOn.value = 0; U.clipOn.value = 0;
    scene.updateMatrixWorld(true); clayEnv(); R.render(scene, pc); [U.bendK.value, U.cutOn.value, U.clipOn.value] = sv;
    const ch = Math.min(Hh, W * .75), cw = ch / .75, ox = (W - cw) / 2, oy = (Hh - ch) / 2;
    const out = document.createElement('canvas'); out.width = 640; out.height = 480; const g = out.getContext('2d');
    g.drawImage(R.domElement, ox, oy, cw, ch, 0, 0, 640, 480);
    /* grain et date incrustée, comme un vieil appareil */
    g.fillStyle = 'rgba(255,190,120,.10)'; g.fillRect(0, 0, 640, 480);
    g.font = '700 22px "Courier New",monospace'; g.fillStyle = '#ff8a2a'; g.textAlign = 'right'; g.shadowColor = 'rgba(255,120,0,.6)'; g.shadowBlur = 6; g.fillText("28 11 '26  16:10", 620, 462); g.shadowBlur = 0;
    const v = new THREE.Vector3(th.grp.position.x, 1.0, th.grp.position.z).project(pc);
    res = { url: out.toDataURL('image/jpeg', .86), x: ((v.x + 1) / 2 * W - ox) / cw, y: ((1 - v.y) / 2 * Hh - oy) / ch };
  } catch (e) { res = null; }
  keep.forEach(([p, vis, ps, ry]) => { p.grp.visible = vis; p.grp.position.copy(ps); p.grp.rotation.y = ry; }); if (me) me.g.visible = meVis;
  return res;
}
/* horizon arrondi aussi pour les matières qui ne sont pas en pâte : AVANT la première image
   (fait après, chaque matière concernée était compilée deux fois : 8 shaders de trop au démarrage) */
/* (30/11) performance : les tout petits objets (pois, fruits, pots, cailloux…) ne projettent plus d'ombre ; leur ombre ne se voyait
   presque pas, mais chacun coûtait un dessin de plus dans la carte d'ombres */
{ let off = 0; const _s = new THREE.Vector3(); scene.updateMatrixWorld(true); scene.traverse(o => { if (!o.isMesh || !o.castShadow || o.isSkinnedMesh) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); o.getWorldScale(_s); if (g.boundingSphere.radius * Math.max(_s.x, _s.y, _s.z) < .2) { o.castShadow = false; off++; } }); if (/[?&]debug\b/.test(location.search)) console.log('ombres coupées', off); }
if (ACCAM) scene.traverse(o => { if (o === stars || o === sky) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => PVClay.bendify(m)); });
tmark('fin de construction');
loop();

/* sortir de la boulangerie : devant sa porte, face à la place */
/* outil de test : ?debug dans l'adresse donne window.PVDBG pour placer la caméra (captures de vérification) */
if (/[?&]debug\b/.test(location.search)) window.PVDBG = { zoom: z => setZoom(z), R, scene, cam, snapshot, shadowWhy: () => shWhy, idle: () => ({ idleSlow, idleT }), train: v => { trainForce = v; }, s2w: (u, v) => S2W(u, v), UMAX, rewear: () => rewear(), me: () => me, meGlb: () => !!(meGlb && meGlb.rg), meInst: () => meGlb, trainG: () => trainG, cat: i => cats[i], cols: () => colliders.filter(c => !(c.o && !c.o.grp.visible)).map(c => [+c.x.toFixed(2), +c.z.toFixed(2), +c.r.toFixed(2), c.npc ? 1 : 0]), net: () => netApi, doorGlb: () => { const a = []; scene.traverse(n => { if (n.userData && n.userData.isDoor) { const b = new THREE.Box3().setFromObject(n); a.push([b.min.toArray().map(v => +v.toFixed(2)), b.max.toArray().map(v => +v.toFixed(2)), n.visible, n.scale.toArray()]); } }); return [!!doorTpl, a]; }, gest: (k, d) => meGlb && meGlb.gesture(k, d), G, coins: () => coins.map(c => [c.i, +c.g.position.x.toFixed(2), +c.g.position.z.toFixed(2)]), ppl: () => people.map(p => [p.id, p.home && p.home.map(v => +v.toFixed(2)), p.grp.position.toArray().map(v => +v.toFixed(2)), +p.grp.rotation.y.toFixed(2), p.grp.visible]), bpos: id => bld[id] && bld[id].g.position.toArray().map(v => +v.toFixed(2)), grabCoin: k => { const c = coins[k]; if (c) { pos.x = c.g.position.x; pos.z = c.g.position.z; } }, cats: () => cats.map(c => [c.id, +c.g.position.x.toFixed(2), +c.g.position.z.toFixed(2)]), catAct: (i, k) => catAct(cats[i], k), catMenu: i => catMenuOpen(cats[i]), times: () => TIMES, photo: on => setPhoto(on), setHour: h => { hourOverride = h; applyHour(h); }, camYaw: a => { camYaw = a; }, colliders, W2S, door: () => doorW, go(x, z, yw, pt, y) { pos.set(x, y || 1.45, z); yaw = tYaw = yw; pitch = tPitch = pt || 0; target = null; vel.set(0, 0, 0); }, people, bld, badges, tag: () => ({ on: tagFor && tagFor.userData.id, x: +pos.x.toFixed(2), z: +pos.z.toFixed(2), n: hits.length, t: tagT, near: hits.filter(o => o.userData.box).map(o => [o.userData.id, +o.userData.box.distanceToPoint(new THREE.Vector3(pos.x, (o.userData.box.min.y + o.userData.box.max.y) / 2, pos.z)).toFixed(2)]).sort((a, b) => a[1] - b[1]).slice(0, 4), talking: !!talking }) };
/* (04/12) le début de l'histoire : on descend du train à la halte (le train est à quai, il repart 5 s plus tard), tourné vers la place,
   au lieu d'apparaître au bout de la rue devant une boutique */
function placeAtStation() {
  if (RONDE || !trainG) return false;
  const [x, z] = S2W(trainU + 3.95, 1.2), a = Math.atan2(-x, -z); /* à côté du panneau STATION, la voie à droite */ pos.set(x, 1.45, z); yaw = tYaw = a; pitch = tPitch = -.05; target = null; vel.set(0, 0, 0); camInit = false; if (me) me.yaw = a;
  trainOff = clockT.elapsedTime - 8; return true; /* à quai encore 5 s, puis il repart pendant que tu lis */
}
function placeAtBakery() { const g = bld.bakery.g, [bu] = W2S(g.position.x, g.position.z), gr = Math.hypot(g.position.x, g.position.z), [bx, bz] = RONDE ? [g.position.x * (1 - 3.4 / gr), g.position.z * (1 - 3.4 / gr)] : S2W(bu - 1.2, frontV(bu) - .4), a = G + Math.PI; pos.set(bx, 1.45, bz); yaw = tYaw = a; pitch = tPitch = -.05; target = null; vel.set(0, 0, 0); camYaw = Math.atan2(-pos.x, -pos.z); camInit = false; if (me) me.yaw = a; }

if (POPUP) { try { popup = PVPopup.install({ R, scene, cam, B, OPEN, hits, people, S2W, W2S, UMAX, frontV, country: COUNTRY, pal: PAL, camYaw0: G, playerLook: PVClay.playerLook,
  get: () => ({ me, camYaw, pos, photo, hour: hourNow, bend: photo ? 0 : BENDK }) }); window.PVPOP = popup; } catch (e) { console.warn('pop-up', e); cam.layers.set(0); } }
if (HIVER) { try { hiver = PVHiver.install({ R, scene, cam, people, hits, S2W, extra: () => coins.map(c => c.g), get: () => ({ me, camYaw, pos, photo, hour: hourNow }) }); window.PVHIV = hiver; } catch (e) { console.warn('hiver', e); } }
return {
  setPerf, perfInfo, net: netApi, planImg, setPhoto, snapshot, placeAtBakery, placeAtStation, talkTo, endTalk, greet, wave: id => { const o = people.find(p => p.id === id); if (o) { o.wave = 1.6; o.happy = 1.2; } }, wearRose: () => { if (me) PVClay.addRose(me); }, prop: (id, on) => { R.shadowMap.needsUpdate = true; /* (06/12) un objet montré ou caché : ombres à refaire (sur téléphone elles ne se refont plus seules) */ if (id === 'glasses') glasses.visible = !!on; }, rewear, coins: placeCoins, stagePhoto, adoptCat, plan, walkToBld,
  /* histoire : montrer ou cacher un personnage, le faire marcher, la valise, bloquer les commandes pendant une scène */
  actor: (id, o) => { const p = people.find(q => q.id === id); if (!p) return; o = o || {}; if (o.free) { p.appr = null; p.go = null; } /* (04/12) libérer un habitant gardé près de toi (approche « stay ») */ if (o.show != null) p.grp.visible = !!o.show; if (o.home && p.home) { p.go = null; p.appr = null; p.grp.position.set(p.home[0], 0, p.home[1]); p.grp.rotation.y = p.base = p.home[2]; } if (o.at) { p.grp.position.set(o.at[0], 0, o.at[1]); } },
  /* (11/12) « Maya passe dans les maisons » : la ligne droite entre deux points proches des façades coupait la courbe des façades.
     On découpe le trajet tous les ~1,2 m et on garde chaque point intermédiaire à 0,9 m au moins devant les façades. */
  goTo: (id, pts, spd, cb) => { const p = people.find(q => q.id === id); if (!p) return; p.appr = null;
    const out = []; let cx = p.grp.position.x, cz = p.grp.position.z;
    if (!RONDE) pts.forEach(([tx, tz]) => { const n = Math.floor(Math.hypot(tx - cx, tz - cz) / 1.2);
      for (let k = 1; k < n; k++) { const x = cx + (tx - cx) * k / n, z = cz + (tz - cz) * k / n, [u, v] = W2S(x, z), vm = frontV(u) - .9; if (v > vm) { const [nx, nz] = S2W(u, vm); out.push([nx, nz]); } else out.push([x, z]); }
      out.push([tx, tz]); cx = tx; cz = tz; }); else out.push(...pts);
    p.go = { pts: out, i: 0, spd: spd || 1.5, cb }; },
  /* (07/12) table du bar mleczny : s'asseoir (ids : 'me' ou un habitant, dans l'ordre des tabourets) puis se relever */
  crowd: off => { setCrowd(off ? 2 : Math.min(lagLvl, 2)); },
  milkSit: ids => { if (!milkTbl) return false; milkTbl.updateMatrixWorld(true); const c = milkTbl.getWorldPosition(new THREE.Vector3());
    ids.forEach((id, k) => { const s = milkTbl.userData.seats[k]; if (!s) return; const w = s.getWorldPosition(new THREE.Vector3()), yw = Math.atan2(c.x - w.x, c.z - w.z);
      if (id === 'me') { pos.set(w.x, 1.45, w.z); vel.set(0, 0, 0); target = null; if (me) { me.yaw = yw; me.g.rotation.y = yw; if (meGlb && meGlb.rg) meGlb.gesture('sit', 9999); else me.P.legs.forEach(l => { l.rotation.x = -1.45; }); } yaw = tYaw = yw + Math.PI; return; }
      const o = people.find(q => q.id === id); if (!o) return; o.go = null; o.appr = null; o.mode0 = o.mode0 || o.mode; o.mode = 'sit'; o.grp.visible = true; o.grp.position.set(w.x, 0, w.z); o.grp.rotation.y = o.base = yw; o.pause = 999;
      o.c.P.legs.forEach(l => { l.rotation.x = -1.45; }); o.c.g.position.y = .12; o.c.P.shadow.visible = false; }); return true; },
  milkStand: ids => { ids.forEach(id => { if (id === 'me') { if (meGlb) meGlb.gest = null; if (meGlb && meGlb.w) meGlb.w.position.y = 0; if (me) me.P.legs.forEach(l => { l.rotation.x = 0; }); return; }
      const o = people.find(q => q.id === id); if (!o || o.mode !== 'sit') return; o.mode = o.mode0 || 'idle'; o.mode0 = null; o.pause = 0; o.c.P.legs.forEach(l => { l.rotation.x = 0; }); o.c.g.position.y = .03; o.c.P.shadow.visible = true; }); },
  suitcase: holdSuitcase, lock: on => { if (booth) return; locked = !!on; if (on) { target = null; joyEnd(); } },
  booth: onIn => boothGo(onIn), boothOut: cb => boothOut(cb), inBooth: () => !!booth, sign: (id, text) => setSign(id, text), posters: o => posters(o), /* (01/12) la cabine, l'affiche orange */
  mePos: () => ({ x: pos.x, z: pos.z }), finds: id => hits.filter(h => h.userData.collect && h.userData.id === id).map(h => ({ cid: h.userData.collect, x: h.position.x, z: h.position.z })), /* (04/12) les figurines à trouver */ spot: (id, r) => { const p = spotAt(angOf(id), r || 8.6); if (RONDE) return p; const t = toStreet(p[0], p[1]); return [t.x, t.z]; }, /* (04/12) rue déroulée : le point devant la vraie façade (avant : sur le cercle d'origine, loin des boutiques du bout de la rue) */ exitPt: r => S2W(-UMAX - 2 - Math.max(0, (r || 13.5) - 13.5), 0),
  cheer: id => { const o = people.find(p => p.id === id); if (o) o.happy = 1.5; },
  /* devant la porte de la boulangerie (moins de 2,6 m) : l'interface montre un gros bouton « Entrer » */
  nearDoor: () => { if (!doorW) { const o = hits.find(h => h.userData && h.userData.id === 'bakeryShop' && h.userData.tagAt); if (!o) return false; o.updateMatrixWorld(); doorW = o.userData.tagAt.clone().applyMatrix4(o.matrixWorld); }
    return Math.hypot(pos.x - doorW.x, pos.z - doorW.z) < 2.6; },
  /* boutiques à visiter pour la mission : pastille dorée « ! » et étiquette dorée */
  shopMarks: ids => { questIds.clear(); (ids || []).forEach(i => questIds.add(i)); badges.forEach(b => { b.quest = questIds.has(b.id); }); },
  marker: (id, kind, secs) => { const o = people.find(p => p.id === id); if (!o) return; if (kind === 'heart') o.heartUntil = clockT.elapsedTime + (secs || 3); else o.quest = kind === 'quest'; },
  approach: (id, cb, stay) => { const o = people.find(p => p.id === id); if (!o || o.appr || talking || photo) return false; o.appr = { state: 'go', t: 0, cb, stay: !!stay, hx: o.grp.position.x, hz: o.grp.position.z }; o.pause = 0; return true; },
  approaching: () => people.some(p => p.appr && p.appr.state !== 'back'),
  setHour: h => { hourOverride = h; applyHour(h == null ? realHour() : h); },
  hour: () => hourNow,
  manual: () => hourOverride != null,
  resize: () => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); R.setSize(innerWidth, innerHeight); }
};
};
