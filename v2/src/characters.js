import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStaticBuilder, ensureClayAttributes } from './geo.js?v=11';
import { createClayMaterial } from './shaders.js?v=11';

/**
 * Personnages stylisés façon pâte à modeler (Animal Crossing / miniature) :
 * - Tous partagent UN SEUL matériau clay (0 switch de programme shader)
 * - Tête + torse + chapeau + visage fusionnés en 1 seul BufferGeometry par perso
 * - Bras & jambes articulés pour marche fluide, respiration, coucou à l'approche
 * - Zéro allocation dans update()
 */
let sharedCharMat = null;

function getCharMat() {
  if (!sharedCharMat) {
    sharedCharMat = createClayMaterial({ useVertexColor: true });
  }
  return sharedCharMat;
}

function makePart(buildFn) {
  const b = createStaticBuilder();
  buildFn(b);
  const geo = b.build();
  const m = new THREE.Mesh(geo, getCharMat());
  m.frustumCulled = false;
  return m;
}

export function createPerson(cfg) {
  const {
    skin = '#f5cfb0',
    shirt = '#e46b52',
    pants = '#4c5b70',
    hair = '#5b3c29',
    hat = null,     // { type: 'beret'|'toque'|'bun', color }
    apron = false,
    scarf = null,
    x = 0, z = 0, yaw = 0,
  } = cfg;

  const root = new THREE.Group();
  root.position.set(x, 0, z);
  root.rotation.y = yaw;

  // Groupe corps qui rebondit pendant la marche
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.42;
  root.add(bodyGroup);

  // 1. Torse + tête + visage + coiffure/chapeau fusionnés (1 seul draw call)
  const torsoHead = makePart((b) => {
    // Torse arrondi
    b.cyl(0.24, 0.28, 0.52, 10, { y: 0.26, color: shirt, groundAo: false });
    b.sphere(0.25, 1, { y: 0.50, color: shirt, groundAo: false });
    if (apron) {
      b.box(0.36, 0.44, 0.14, { y: 0.24, z: 0.21, color: '#fff8ef', groundAo: false });
    }
    if (scarf) {
      b.cyl(0.22, 0.23, 0.11, 10, { y: 0.55, color: scarf, groundAo: false });
    }
    // Tête bien ronde
    b.sphere(0.31, 2, { y: 0.86, color: skin, groundAo: false });
    // Yeux + joues roses
    b.sphere(0.042, 1, { x: -0.10, y: 0.88, z: 0.27, color: '#2b221e', groundAo: false });
    b.sphere(0.042, 1, { x:  0.10, y: 0.88, z: 0.27, color: '#2b221e', groundAo: false });
    b.sphere(0.048, 1, { x: -0.17, y: 0.81, z: 0.24, color: '#f09589', groundAo: false });
    b.sphere(0.048, 1, { x:  0.17, y: 0.81, z: 0.24, color: '#f09589', groundAo: false });
    // Cheveux (calotte arrière + frange douce)
    b.sphere(0.32, 1, { y: 0.91, z: -0.04, color: hair, groundAo: false });

    if (hat?.type === 'beret') {
      b.cyl(0.30, 0.22, 0.13, 10, { x: 0.04, y: 1.15, z: -0.02, rz: -0.18, color: hat.color, groundAo: false });
      b.cyl(0.03, 0.03, 0.08, 6, { x: 0.06, y: 1.24, z: -0.02, color: hat.color, groundAo: false });
    } else if (hat?.type === 'toque') {
      b.cyl(0.24, 0.22, 0.26, 10, { y: 1.20, color: hat.color, groundAo: false });
      b.sphere(0.27, 1, { y: 1.34, color: hat.color, groundAo: false });
    } else if (hat?.type === 'bun') {
      b.sphere(0.16, 1, { y: 1.14, z: -0.22, color: hair, groundAo: false });
      b.sphere(0.07, 1, { x: 0.12, y: 1.12, z: -0.14, color: hat.color, groundAo: false });
    }
  });
  bodyGroup.add(torsoHead);

  // 2. Bras gauche & droit
  const armL = makePart((b) => {
    b.cyl(0.075, 0.065, 0.34, 8, { y: -0.15, color: shirt, groundAo: false });
    b.sphere(0.072, 1, { y: -0.33, color: skin, groundAo: false });
  });
  armL.position.set(-0.30, 0.48, 0);
  bodyGroup.add(armL);

  const armR = makePart((b) => {
    b.cyl(0.075, 0.065, 0.34, 8, { y: -0.15, color: shirt, groundAo: false });
    b.sphere(0.072, 1, { y: -0.33, color: skin, groundAo: false });
  });
  armR.position.set(0.30, 0.48, 0);
  bodyGroup.add(armR);

  // 3. Jambes gauche & droite
  const legL = makePart((b) => {
    b.cyl(0.085, 0.075, 0.36, 8, { y: -0.18, color: pants, groundAo: false });
    b.sphere(0.085, 1, { y: -0.36, z: 0.04, color: '#4c382c', groundAo: false });
  });
  legL.position.set(-0.12, 0.40, 0);
  root.add(legL);

  const legR = makePart((b) => {
    b.cyl(0.085, 0.075, 0.36, 8, { y: -0.18, color: pants, groundAo: false });
    b.sphere(0.085, 1, { y: -0.36, z: 0.04, color: '#4c382c', groundAo: false });
  });
  legR.position.set(0.12, 0.40, 0);
  root.add(legR);

  return {
    root,
    bodyGroup,
    armL,
    armR,
    legL,
    legR,
    x,
    z,
    yaw,
    phase: Math.random() * 6.28,
    wave: 0,
  };
}

/**
 * Met à jour l'animation d'un personnage (procédural OU modèle Meshy avec animation GPU des bras/jambes).
 */
export function animatePerson(p, dt, time, speed, targetYaw, waving = false, talking = false, groundY = 0) {
  let dy = targetYaw - p.yaw;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  p.yaw += dy * (1 - Math.exp(-dt * 11));
  p.root.position.set(p.x, groundY, p.z);
  p.root.rotation.y = p.yaw;

  // Animation figurine pâte à modeler (corps entier : 0 déchirure de main ou manteau, 0 coût CPU)
  if (p.meshyRoot) {
    const w = Math.min(1, speed / 3.0);
    p.phase += dt * (speed * 3.6 + 0.01);
    const targetWave = waving ? 1 : 0;
    const targetTalk = talking ? 1 : 0;
    p.wave += (targetWave - p.wave) * Math.min(1, dt * 10);
    p.talk = (p.talk || 0) + (targetTalk - (p.talk || 0)) * Math.min(1, dt * 8);

    const walkHop = Math.abs(Math.sin(p.phase)) * 0.11 * w;
    const walkSway = Math.sin(p.phase) * 0.085 * w;
    const walkLean = 0.075 * w;

    // Salutation propre : petit saut joyeux + léger salut de la tête/buste (sans déformer les mains)
    const greetHop = p.wave > 0.02 ? Math.abs(Math.sin(time * 7.5)) * 0.14 * p.wave : 0;
    const greetBow = p.wave > 0.02 ? Math.sin(time * 7.5) * 0.12 * p.wave : 0;
    const talkBob  = p.talk > 0.02 ? Math.abs(Math.sin(time * 6.0)) * 0.045 * p.talk : 0;
    const breath   = Math.sin(time * 2.4 + p.x) * 0.016 * (1 - w);

    const squash = (walkHop + greetHop) * 0.42;
    p.meshyRoot.position.y = walkHop + greetHop + talkBob;
    p.meshyRoot.scale.set(1 - (breath + squash) * 0.45, 1 + breath + squash, 1 - (breath + squash) * 0.45);
    p.meshyRoot.rotation.x = walkLean + greetBow;
    p.meshyRoot.rotation.z = walkSway + (p.talk > 0.02 ? Math.sin(time * 4.5) * 0.04 * p.talk : 0);
    return;
  }

  const w = Math.min(1, speed / 3.2);
  p.phase += dt * (speed * 2.8 + 0.01);
  const s = Math.sin(p.phase);

  p.legL.rotation.x = s * 0.65 * w;
  p.legR.rotation.x = -s * 0.65 * w;

  p.armL.rotation.x = -s * 0.52 * w;
  p.armL.rotation.z = 0.14;

  // Coucou joyeux quand le joueur s'approche
  const targetWave = waving ? 1 : 0;
  p.wave += (targetWave - p.wave) * Math.min(1, dt * 8);
  if (p.wave > 0.02) {
    p.armR.rotation.x = -2.45 * p.wave + s * 0.52 * w * (1 - p.wave);
    p.armR.rotation.z = -0.35 * p.wave + Math.sin(time * 9.5) * 0.32 * p.wave;
  } else {
    p.armR.rotation.x = s * 0.52 * w;
    p.armR.rotation.z = -0.14;
  }

  p.bodyGroup.position.y = 0.42 + Math.abs(Math.cos(p.phase)) * 0.05 * w + (1 - w) * Math.sin(time * 2.4 + p.x) * 0.012;
  p.bodyGroup.rotation.z = s * 0.045 * w;
}

// File séquentielle de chargement Meshy (1 seul GLTFLoader, 0 pic de décodage mobile)
const sharedGltfLoader = new GLTFLoader();
const meshyQueue = [];
let meshyLoading = false;

function pumpMeshyQueue() {
  if (meshyLoading) return;
  const job = meshyQueue.shift();
  if (!job) return;
  meshyLoading = true;

  sharedGltfLoader.load(
    job.url,
    (gltf) => {
      try {
        job.onLoad(gltf);
      } catch (err) {
        console.warn('Meshy process error:', job.url, err);
      }
      meshyLoading = false;
      setTimeout(pumpMeshyQueue, 35);
    },
    undefined,
    (err) => {
      console.warn('Meshy load fallback:', job.url, err);
      meshyLoading = false;
      setTimeout(pumpMeshyQueue, 35);
    }
  );
}

function computeLimbWeights(geo, armCfg = null) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const minY = bb.min.y, maxY = bb.max.y, h = Math.max(0.01, maxY - minY);
  const cx = (bb.min.x + bb.max.x) * 0.5;

  // Mesures exactes de la v1 (en fraction de la hauteur H) : coupe diagonale sous l'aisselle
  // pour que les manteaux, jupes et tabliers ne soient JAMAIS étirés par les bras !
  const A = armCfg || { x: 0.15, y: 0.55, ay: 0.47, s: 0.65, f: 0.04 };
  const shX = A.x * h;
  const shY = minY + A.y * h;
  const axY = minY + A.ay * h;
  const axS = A.s;
  const axF = A.f * h;
  const topY = minY + (A.y + 0.08) * h;

  const pos = geo.attributes.position;
  const count = pos.count;
  const limb = new Float32Array(count * 4);

  const smooth = (a, b, v) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  for (let i = 0; i < count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const dx = vx - cx;
    const adx = Math.abs(dx);
    const ny = (vy - minY) / h;

    // Coupe diagonale : sous l'aisselle (vy < axY), la limite s'écarte du buste
    // selon la pente axS -> le bas du manteau/tablier reste strictement à 0 !
    let armW = 0;
    if (vy < topY && vy > minY + 0.16 * h) {
      const xCut = shX + axS * Math.max(0, axY - vy);
      if (adx > xCut) {
        const sideMask = smooth(xCut, xCut + axF, adx);
        const topMask = 1 - smooth(shY + 0.03 * h, topY, vy);
        armW = Math.sign(dx) * sideMask * topMask;
      }
    }

    // Jambes : uniquement sous la taille (ny < 0.34) et hors zone bras
    let legW = 0;
    if (ny < 0.34 && adx > 0.015 * h && armW === 0) {
      const vMask = 1 - smooth(0.20, 0.34, ny);
      const sepMask = smooth(0.015 * h, 0.05 * h, adx);
      legW = Math.sign(dx) * vMask * sepMask;
    }

    // Tête / haut du buste (pour le hochement en parlant)
    const headW = smooth(0.60, 0.74, ny);

    limb[i * 4 + 0] = armW;
    limb[i * 4 + 1] = legW;
    limb[i * 4 + 2] = 0;
    limb[i * 4 + 3] = headW;
  }

  geo.setAttribute('aLimb', new THREE.BufferAttribute(limb, 4));
  return {
    shoulderX: shX,
    shoulderY: shY,
    hipY: minY + h * 0.32,
  };
}

function convertMeshyToClay(model, targetHeight, animated = false, armCfg = null) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const scale = targetHeight / Math.max(0.01, size.y);
  model.scale.setScalar(scale);
  model.position.set(
    -((box.min.x + box.max.x) * 0.5) * scale,
    -box.min.y * scale,
    -((box.min.z + box.max.z) * 0.5) * scale
  );

  const animMats = [];
  model.traverse((node) => {
    if (!node.isMesh) return;
    node.frustumCulled = false;
    ensureClayAttributes(node.geometry, 1.0, 0.0, true);

    let pivots = null;
    if (animated) {
      pivots = computeLimbWeights(node.geometry, armCfg);
    }

    const oldMat = node.material;
    const map = oldMat?.map || null;
    if (map) map.anisotropy = 2;

    const clayMat = createClayMaterial({
      useVertexColor: false,
      map,
      animated,
      color: map ? '#ffffff' : (oldMat?.color ? `#${oldMat.color.getHexString()}` : '#ffffff'),
    });
    if (animated && pivots) {
      clayMat.uniforms.uAnimPivots.value.set(pivots.shoulderX, pivots.shoulderY, pivots.hipY);
      animMats.push(clayMat);
    }
    node.material = clayMat;

    if (oldMat) {
      if (oldMat.normalMap) oldMat.normalMap.dispose();
      if (oldMat.roughnessMap) oldMat.roughnessMap.dispose();
      if (oldMat.metalnessMap) oldMat.metalnessMap.dispose();
      if (oldMat.aoMap) oldMat.aoMap.dispose();
      oldMat.dispose();
    }
  });
  return animMats;
}

/**
 * Remplace un personnage (ou le chat) par un modèle Meshy .glb converti sur notre shader clay.
 */
export function upgradeToMeshy(target, url, targetHeight = 1.62, onLoaded = null) {
  meshyQueue.push({
    url,
    onLoad: (gltf) => {
      const model = gltf.scene;
      // Pas de déformation vertex sur les modèles mono-bloc (évite toute déchirure de mains/manteaux)
      convertMeshyToClay(model, targetHeight, false, null);

      if (target.isCat) {
        if (target.mesh) target.mesh.visible = false;
      } else {
        target.bodyGroup.visible = false;
        target.legL.visible = false;
        target.legR.visible = false;
      }

      const wrap = new THREE.Group();
      wrap.add(model);
      target.root.add(wrap);
      target.meshyRoot = wrap;

      // Réattache les accessoires 3D éventuels du joueur sur le nouveau Meshy
      if (target.accGroup) wrap.add(target.accGroup);

      if (onLoaded) onLoaded(wrap);
    },
  });
  pumpMeshyQueue();
}

/**
 * Équipe un accessoire 3D acheté à la boutique directement sur le joueur (écharpe / béret / casquette).
 */
export function setPlayerAccessory(player, slot, itemId) {
  if (!player.accGroup) {
    player.accGroup = new THREE.Group();
    (player.meshyRoot || player.root).add(player.accGroup);
    player.accMeshes = {};
  }
  if (player.accMeshes[slot]) {
    player.accGroup.remove(player.accMeshes[slot]);
    player.accMeshes[slot].geometry.dispose();
    delete player.accMeshes[slot];
  }
  if (!itemId) return;

  let mesh = null;
  if (itemId === 'scarf') {
    mesh = makePart((b) => {
      b.cyl(0.21, 0.23, 0.12, 12, { y: 0.90, color: '#c43b35', groundAo: false });
      b.box(0.11, 0.28, 0.08, { x: 0.13, y: 0.78, z: 0.17, rz: 0.12, color: '#a82c27', groundAo: false });
      b.box(0.11, 0.05, 0.09, { x: 0.14, y: 0.72, z: 0.17, rz: 0.12, color: '#f2c15a', groundAo: false });
    });
  } else if (itemId === 'beret') {
    mesh = makePart((b) => {
      b.cyl(0.32, 0.22, 0.13, 12, { x: 0.04, y: 1.50, z: -0.02, rz: -0.18, color: '#2b3e5c', groundAo: false });
      b.cyl(0.03, 0.03, 0.08, 6, { x: 0.06, y: 1.59, z: -0.02, color: '#2b3e5c', groundAo: false });
    });
  } else if (itemId === 'flatcap') {
    mesh = makePart((b) => {
      b.cyl(0.28, 0.25, 0.11, 12, { y: 1.49, z: 0.01, color: '#6b5642', groundAo: false });
      b.box(0.34, 0.04, 0.22, { y: 1.44, z: 0.22, rx: 0.14, color: '#524030', groundAo: false });
    });
  }
  if (mesh) {
    player.accGroup.add(mesh);
    player.accMeshes[slot] = mesh;
  }
}

/**
 * Ajoute un décor Meshy optimisé (cabine téléphonique, vélo, train) sur la place (1 draw call chacun).
 */
export function addMeshyProp(scene, url, { x = 0, y = 0, z = 0, ry = 0, h = 2.0 }, onLoaded = null) {
  meshyQueue.push({
    url,
    onLoad: (gltf) => {
      const model = gltf.scene;
      convertMeshyToClay(model, h);
      const wrap = new THREE.Group();
      wrap.position.set(x, y, z);
      wrap.rotation.y = ry;
      wrap.add(model);
      scene.add(wrap);
      if (onLoaded) onLoaded(wrap);
    },
  });
  pumpMeshyQueue();
}

/**
 * Place un modèle Meshy (ex: door.glb) en N exemplaires dans UN SEUL InstancedMesh (= 1 seul draw call !).
 */
export function addInstancedMeshyProp(parent, url, spots, onLoaded = null) {
  if (!spots || !spots.length) return;
  meshyQueue.push({
    url,
    onLoad: (gltf) => {
      const root = gltf.scene;
      root.updateMatrixWorld(true);
      let meshNode = null;
      root.traverse((n) => { if (!meshNode && n.isMesh) meshNode = n; });
      if (!meshNode) return;

      const geo = meshNode.geometry.clone();
      geo.computeBoundingBox();
      const bb = geo.boundingBox;
      const h0 = Math.max(0.01, bb.max.y - bb.min.y);
      const cx = (bb.min.x + bb.max.x) * 0.5;
      const cz = (bb.min.z + bb.max.z) * 0.5;
      geo.translate(-cx, -bb.min.y, -cz);
      ensureClayAttributes(geo, 1.0, 0.0, true);

      const oldMat = meshNode.material;
      const map = oldMat?.map || null;
      if (map) map.anisotropy = 2;
      const clayMat = createClayMaterial({
        instanced: true,
        useVertexColor: false,
        map,
        color: map ? '#ffffff' : '#c89b6e',
      });
      if (oldMat) {
        if (oldMat.normalMap) oldMat.normalMap.dispose();
        if (oldMat.roughnessMap) oldMat.roughnessMap.dispose();
        if (oldMat.metalnessMap) oldMat.metalnessMap.dispose();
        oldMat.dispose();
      }

      const inst = new THREE.InstancedMesh(geo, clayMat, spots.length);
      inst.frustumCulled = false;
      const dummy = new THREE.Object3D();
      spots.forEach((sp, i) => {
        const s = (sp.h || 1.95) / h0;
        dummy.position.set(sp.x, sp.y || 0, sp.z);
        dummy.rotation.set(0, sp.ry || 0, 0);
        dummy.scale.set(s, s, s * 0.55);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      parent.add(inst);
      if (onLoaded) onLoaded(inst);
    },
  });
  pumpMeshyQueue();
}

/**
 * Petit chat roux "Marmalade" (1 seul draw call !).
 */
export function createCat(x, z) {
  const root = new THREE.Group();
  root.position.set(x, 0, z);

  const mesh = makePart((b) => {
    // Corps allongé
    b.sphere(0.22, 1, { y: 0.24, z: 0, sx: 0.9, sy: 0.85, sz: 1.35, color: '#e68a45', groundAo: false });
    // Tête + oreilles
    b.sphere(0.18, 1, { y: 0.38, z: 0.26, color: '#ee9752', groundAo: false });
    b.cone(0.06, 0.12, 4, { x: -0.09, y: 0.54, z: 0.26, color: '#e68a45', groundAo: false });
    b.cone(0.06, 0.12, 4, { x:  0.09, y: 0.54, z: 0.26, color: '#e68a45', groundAo: false });
    // Yeux
    b.sphere(0.025, 1, { x: -0.06, y: 0.40, z: 0.42, color: '#2b221e', groundAo: false });
    b.sphere(0.025, 1, { x:  0.06, y: 0.40, z: 0.42, color: '#2b221e', groundAo: false });
    // Queue dressée
    b.cyl(0.035, 0.045, 0.32, 6, { y: 0.36, z: -0.32, rx: -0.45, color: '#d97834', groundAo: false });
  });
  root.add(mesh);

  return {
    id: 'marmalade',
    name: 'Marmalade',
    role: 'Le chat tigré d’Arthur',
    line: 'Mrrrrow… ♪',
    sub: '(Il ronronne doucement au soleil sur les pavés.)',
    root,
    mesh,
    x,
    z,
    yaw: 0,
    homeX: x,
    homeZ: z,
    angle: 0.65,
    isCat: true,
  };
}

/**
 * Crée le joueur et les habitants de la place.
 */
export function buildCast(scene) {
  const player = createPerson({
    x: 0, z: 5.5, yaw: Math.PI,
    skin: '#f6d2b5',
    shirt: '#e46b52',
    pants: '#40536b',
    hair: '#4a3222',
    scarf: '#2a9d8f',
    hat: { type: 'beret', color: '#2d3f59' },
  });
  scene.add(player.root);

  const npcs = [
    {
      id: 'tom',
      name: 'Tom',
      role: 'Le boulanger · Chez Tom',
      line: 'Morning! Fresh croissants just came out of the oven.',
      sub: '« Bonjour ! Des croissants chauds viennent de sortir du four. »',
      person: createPerson({
        x: -6.1, z: -6.2, yaw: 0.35,
        skin: '#f1c6a4', shirt: '#f5efe6', pants: '#58667a', hair: '#734b30',
        apron: true, hat: { type: 'toque', color: '#ffffff' },
      }),
    },
    {
      id: 'rosa',
      name: 'Rosa',
      role: 'La fleuriste au chignon roux',
      line: 'Look at these tulips — they smell like spring!',
      sub: '« Regarde ces tulipes — elles sentent bon le printemps ! »',
      person: createPerson({
        x: 6.2, z: -6.0, yaw: -0.35,
        skin: '#f7d5bc', shirt: '#6fa882', pants: '#4d6b59', hair: '#c95c34',
        hat: { type: 'bun', color: '#f28482' },
      }),
    },
    {
      id: 'leo',
      name: 'Leo',
      role: 'Le voisin près de la fontaine',
      line: 'Nice day for a stroll around the square, isn’t it?',
      sub: '« Belle journée pour se promener sur la place, pas vrai ? »',
      person: createPerson({
        x: -3.2, z: 1.6, yaw: 0.8,
        skin: '#d9a47c', shirt: '#e6b14c', pants: '#4a5568', hair: '#2e241d',
      }),
    },
    {
      id: 'maya',
      name: 'Maya',
      role: 'L’étudiante au café',
      line: 'I’m practising a few new words over a warm tea.',
      sub: '« Je révise quelques mots nouveaux autour d’un thé chaud. »',
      person: createPerson({
        x: 7.8, z: 0.2, yaw: -1.15,
        skin: '#c48d68', shirt: '#8f659c', pants: '#3e4756', hair: '#241c1a',
        scarf: '#f2c572',
      }),
    },
    {
      id: 'sam',
      name: 'Sam',
      role: 'Le voisin devant la maison d’Arthur',
      line: 'Hello! Fresh apples, two for a pound!',
      sub: '« Bonjour ! Pommes fraîches, deux pour une livre ! »',
      person: createPerson({
        x: -8.6, z: -1.1, yaw: 1.15,
        skin: '#8d5b3c', shirt: '#4d7c8a', pants: '#3c4654', hair: '#231c18',
      }),
    },
  ];

  for (const n of npcs) {
    n.baseYaw = n.person.yaw;
    scene.add(n.person.root);
  }

  const cat = createCat(3.1 * Math.cos(0.65), -1.2 + 3.1 * Math.sin(0.65));
  scene.add(cat.root);

  return { player, npcs, cat };
}
