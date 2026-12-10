/* (10/12) Piste « Lumière d'hiver » : ?rendu=hiver (Wrocław : ?rendu=hiver&pays=pl).
   Le Rynek est modélisé et éclairé dans Blender (outils/blender/rynek_hiver.py) : un après-midi de décembre, soleil bas à 11°,
   ombres longues, neige sur les rebords, lanternes déjà allumées. Toute la lumière est « cuite » dans deux images
   (assets/hiver/decor.jpg, sol.jpg) : le téléphone n'éclaire plus le décor, il l'affiche (matériaux sans calcul de lumière).
   La ville en pâte reste construite (positions, collisions, zones à toucher, histoires) ; ses objets fixes deviennent invisibles
   (matériau invisible : on peut toujours les toucher), les vivants (habitants, joueur, chats, pigeons, krasnale, train) restent. */
(function () {
'use strict';
const DIR = 'assets/hiver/', V = '?v=1';
const KEEP_ID = /^(me|cat|dog|pigeon|dwarf|kiosk|car|bicycle|npc:.*|gift:.*)$/;
function install(C) {
  const T = THREE, scene = C.scene, R = C.R;
  const INVIS = new T.MeshBasicMaterial({ visible: false });
  /* ce qu'on garde de la ville en pâte : les vivants et ce qui bouge */
  const keep = o => {
    const u = o.userData || {};
    if (u.id === 'cloud') return false;
    return o.isPoints || o.isSprite || o.isLight || u.popTrain || u.dyn || u.collect || u.carried || (u.id && KEEP_ID.test(u.id)) || C.people.some(p => p.grp === o) || (C.extra && C.extra().includes(o));
  };
  const hidden = scene.children.filter(o => !keep(o));
  const hide = () => hidden.forEach(r => r.traverse(m => {
    if ((m.isMesh || m.isInstancedMesh) && m.material !== INVIS) { if (m.userData.hvOld === undefined) m.userData.hvOld = m.material; m.material = INVIS; m.castShadow = false; }
  }));
  hide();
  R.shadowMap.enabled = false;

  /* le ciel d'hiver : dégradé pêche à l'horizon, bleu froid en haut (comme le ciel de la cuisson) */
  const skyU = { top: { value: new T.Color('#6f8fbf') }, hor: { value: new T.Color('#f0c9a4') }, k: { value: 1 } };
  const sky = new T.Mesh(new T.SphereGeometry(400, 24, 12), new T.ShaderMaterial({ uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 top, hor; uniform float k; varying vec3 vP; void main(){ float t = smoothstep(-.02, .45, vP.y); gl_FragColor = vec4(mix(hor, top, t) * k, 1.); }' }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  /* sol lointain (au-delà de la place cuite), même teinte que les dalles dans l'ombre */
  const far = new T.Mesh(new T.PlaneGeometry(400, 400, 80, 80).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color('#8d8a86').convertSRGBToLinear(), toneMapped: false }));
  far.position.y = -.03; scene.add(far); if (window.PVClay) PVClay.bendify(far.material);
  const mats = [far.material];

  /* ombres de contact sous les vivants (le décor cuit ne reçoit plus d'ombre en direct) */
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(30,26,40,.55)'); gr.addColorStop(1, 'rgba(30,26,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const blobM = new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false }); mats.push(blobM);
  const blobG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), blobs = [];
  const blobFor = (src, r) => { const m = new T.Mesh(blobG, blobM); m.scale.set(r, 1, r); m.renderOrder = 1; scene.add(m); blobs.push({ m, src }); };
  C.people.forEach(p => blobFor(() => p.grp, 1.0));
  blobFor(() => C.get().me && C.get().me.g, 1.0);
  scene.children.filter(o => o.userData && /^(cat|dog)$/.test(o.userData.id)).forEach(o => blobFor(() => o, .7));

  /* le décor cuit */
  const tl = new T.TextureLoader(), tex = n => { const t = tl.load(DIR + n + V); t.encoding = T.sRGBEncoding; t.flipY = false; t.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy()); return t; };
  const decorTex = tex('decor.jpg'), solTex = tex('sol.jpg'), fondTex = tex('fond.jpg');
  const mk = map => { const m = new T.MeshBasicMaterial({ map, toneMapped: false }); if (window.PVClay) PVClay.bendify(m); mats.push(m); return m; };
  const decorM = mk(decorTex), solM = mk(solTex), lumM = mk(decorTex), fondM = mk(fondTex);
  const NIGHT_LUM = new T.MeshBasicMaterial({ color: '#ffcf7e', toneMapped: false }); if (window.PVClay) PVClay.bendify(NIGHT_LUM);
  let root = null, lum = null;
  new T.GLTFLoader().load(DIR + 'rynek.glb' + V, gl => {
    root = gl.scene;
    root.traverse(m => {
      if (!m.isMesh) return; m.frustumCulled = false; m.matrixAutoUpdate = false; m.updateMatrix();
      const n = (m.geometry.name || m.name || '') + ' ' + (m.parent && m.parent.name || '');
      if (/^sol/.test(n)) m.material = solM; else if (/^fond/.test(n)) m.material = fondM; else if (/lueur|decor\.0/.test(n)) { m.material = lumM; lum = m; } else m.material = decorM;
    });
    scene.add(root); root.updateMatrixWorld(true); window.PVHIVER_OK = true;
  }, undefined, e => console.warn('hiver', e));

  /* lumière des vivants accordée à la cuisson : soleil orangé bas, ciel bleu froid */
  const sun = scene.children.find(o => o.isDirectionalLight), hemi = scene.children.find(o => o.isHemisphereLight);
  const W = { sun: new T.Color('#ffb27a'), sky: new T.Color('#9db4dc'), gnd: new T.Color('#8a7a6a'), fog: new T.Color('#d9c3ad') };
  const N = { tint: new T.Color('#2a3354'), sky: new T.Color('#0d1428'), hor: new T.Color('#2b3558'), fog: new T.Color('#1a2038') };
  const white = new T.Color(1, 1, 1), tmp = new T.Color(), _v = new T.Vector3();
  let nightK = -1, scan = 0;
  const setNight = k => {
    nightK = k; tmp.copy(white).lerp(N.tint, k);
    [decorM, solM, fondM, far.material].forEach(m => m.color.copy(tmp)); far.material.color.multiply(new T.Color('#8d8a86').convertSRGBToLinear());
    if (lum) lum.material = k > .5 ? NIGHT_LUM : lumM;
    skyU.top.value.set('#6f8fbf').lerp(N.sky, k); skyU.hor.value.set('#f0c9a4').lerp(N.hor, k);
  };
  return {
    frame(dt, t) {
      const S = C.get(), hr = S.hour == null ? 14 : S.hour;
      /* jour : la lumière cuite telle quelle ; soir : on glisse vers le bleu ; nuit : décor bleu nuit, fenêtres et lanternes allumées */
      const k = hr < 6 || hr >= 21 ? 1 : hr < 7.5 ? 1 - (hr - 6) / 1.5 : hr >= 18 ? (hr - 18) / 3 : 0;
      if (Math.abs(k - nightK) > .02) setNight(k);
      sky.position.copy(C.cam.position);
      if (scene.fog) { scene.fog.color.copy(W.fog).lerp(N.fog, k); scene.fog.near = 40; scene.fog.far = 150; }
      if (sun) { sun.color.copy(W.sun).lerp(N.tint, k); sun.intensity = 1.6 * (1 - k * .7); sun.castShadow = false; }
      if (hemi) { hemi.color.copy(W.sky).lerp(N.sky, k * .6); hemi.groundColor.copy(W.gnd).lerp(N.sky, k * .6); hemi.intensity = .9; }
      blobs.forEach(b => { const o = b.src(); let vis = !!o && o.visible; for (let p = o && o.parent; p && vis; p = p.parent) vis = p.visible; b.m.visible = vis; if (vis) { o.getWorldPosition(_v); b.m.position.set(_v.x, .03, _v.z); } });
      if (++scan % 90 === 0) hide();   /* ce que le jeu ajoute plus tard aux objets fixes (portes chargées…) reste caché */
    }
  };
}
window.PVHiver = { install };
})();
