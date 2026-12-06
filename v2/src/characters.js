import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStaticBuilder, ensureClayAttributes } from './geo.js';
import { createClayMaterial } from './shaders.js';

/**
 * Personnages stylisés façon pâte à modeler (Animal Crossing / miniature) :
 * - Modèles Meshy (.glb) convertis sur le shader clay unifié (0 PBR, 1 draw call chacun)
 * - Commerçants & seconds rôles (Fiona, Mrs Brodie, PC Jones, Mr Pemberton, Sam, Finn, clients)
 *   sculptés chacun en 1 SEUL BufferGeometry fusionné = 1 draw call chacun, animés avec
 *   le même rebond/salut organique que les modèles Meshy !
 * - Tom le boulanger vit À L'INTÉRIEUR de sa boulangerie (ne sort que lors de scènes précises).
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

/**
 * Construit une figurine pâte à modeler complète en 1 SEUL draw call (0 couture, ultra-rapide).
 */
export function buildFigurineMesh(cfg) {
  const {
    skin = '#f5cfb0',
    shirt = '#e46b52',
    vest = null,
    dress = false,
    pants = '#4c5b70',
    shoes = '#3d2e24',
    hair = '#5b3c29',
    hat = null,       // { type: 'beret'|'toque'|'bun'|'bobby'|'flatcap'|'cap'|'hood', color }
    apron = false,
    scarf = null,
    mustache = false,
    glasses = false,
    scale = 1.0,
  } = cfg;

  return makePart((b) => {
    // Jambes & chaussures
    b.cyl(0.088, 0.076, 0.36, 8, { x: -0.115, y: 0.22, color: pants, groundAo: false });
    b.cyl(0.088, 0.076, 0.36, 8, { x:  0.115, y: 0.22, color: pants, groundAo: false });
    b.sphere(0.09, 1, { x: -0.115, y: 0.07, z: 0.04, sx: 0.95, sy: 0.75, sz: 1.25, color: shoes, groundAo: false });
    b.sphere(0.09, 1, { x:  0.115, y: 0.07, z: 0.04, sx: 0.95, sy: 0.75, sz: 1.25, color: shoes, groundAo: false });

    // Buste / robe / manteau
    if (dress) {
      b.cyl(0.22, 0.36, 0.62, 12, { y: 0.58, color: shirt, groundAo: false });
    } else {
      b.cyl(0.24, 0.28, 0.54, 12, { y: 0.64, color: shirt, groundAo: false });
    }
    b.sphere(0.25, 1, { y: 0.88, color: shirt, groundAo: false });

    // Gilet / uniforme par-dessus
    if (vest) {
      b.cyl(0.255, 0.285, 0.44, 12, { y: 0.67, color: vest, groundAo: false });
    }
    if (apron) {
      b.box(0.36, 0.46, 0.14, { y: 0.60, z: 0.20, color: typeof apron === 'string' ? apron : '#fff8ef', groundAo: false });
    }
    if (scarf) {
      b.cyl(0.22, 0.23, 0.11, 10, { y: 0.95, color: scarf, groundAo: false });
      b.box(0.09, 0.22, 0.06, { x: 0.11, y: 0.84, z: 0.18, rz: 0.12, color: scarf, groundAo: false });
    }

    // Bras légèrement posés le long du corps + petites mains rondes
    b.cyl(0.075, 0.065, 0.36, 8, { x: -0.31, y: 0.72, rz: 0.16, color: shirt, groundAo: false });
    b.sphere(0.072, 1, { x: -0.34, y: 0.53, color: skin, groundAo: false });
    b.cyl(0.075, 0.065, 0.36, 8, { x:  0.31, y: 0.72, rz: -0.16, color: shirt, groundAo: false });
    b.sphere(0.072, 1, { x:  0.34, y: 0.53, color: skin, groundAo: false });

    // Tête ronde + yeux + joues roses
    b.sphere(0.31, 2, { y: 1.26, color: skin, groundAo: false });
    b.sphere(0.042, 1, { x: -0.10, y: 1.28, z: 0.27, color: '#2b221e', groundAo: false });
    b.sphere(0.042, 1, { x:  0.10, y: 1.28, z: 0.27, color: '#2b221e', groundAo: false });
    b.sphere(0.048, 1, { x: -0.17, y: 1.21, z: 0.24, color: '#f09589', groundAo: false });
    b.sphere(0.048, 1, { x:  0.17, y: 1.21, z: 0.24, color: '#f09589', groundAo: false });

    if (mustache) {
      b.box(0.18, 0.055, 0.08, { y: 1.19, z: 0.29, color: hair, groundAo: false });
    }
    if (glasses) {
      b.cyl(0.068, 0.068, 0.03, 10, { x: -0.10, y: 1.28, z: 0.29, rx: Math.PI / 2, color: '#d9a441', groundAo: false });
      b.cyl(0.068, 0.068, 0.03, 10, { x:  0.10, y: 1.28, z: 0.29, rx: Math.PI / 2, color: '#d9a441', groundAo: false });
    }

    // Cheveux
    b.sphere(0.32, 1, { y: 1.31, z: -0.04, color: hair, groundAo: false });

    // Coiffures & chapeaux distinctifs
    if (hat?.type === 'beret') {
      b.cyl(0.30, 0.22, 0.13, 10, { x: 0.04, y: 1.55, z: -0.02, rz: -0.18, color: hat.color, groundAo: false });
      b.cyl(0.03, 0.03, 0.08, 6, { x: 0.06, y: 1.64, z: -0.02, color: hat.color, groundAo: false });
    } else if (hat?.type === 'toque') {
      b.cyl(0.24, 0.22, 0.26, 10, { y: 1.60, color: hat.color, groundAo: false });
      b.sphere(0.27, 1, { y: 1.74, color: hat.color, groundAo: false });
    } else if (hat?.type === 'bun') {
      b.sphere(0.16, 1, { y: 1.54, z: -0.20, color: hair, groundAo: false });
      if (hat.color) b.sphere(0.07, 1, { x: 0.12, y: 1.52, z: -0.13, color: hat.color, groundAo: false });
    } else if (hat?.type === 'bobby') {
      // Casque traditionnel de policier britannique (PC Jones !)
      b.cyl(0.27, 0.30, 0.10, 12, { y: 1.50, color: hat.color || '#18263d', groundAo: false });
      b.sphere(0.26, 1, { y: 1.62, sy: 1.35, color: hat.color || '#18263d', groundAo: false });
      b.sphere(0.06, 1, { y: 1.94, color: '#d8dee6', groundAo: false });
      b.sphere(0.055, 1, { y: 1.63, z: 0.25, color: '#d8dee6', groundAo: false });
    } else if (hat?.type === 'flatcap') {
      b.cyl(0.28, 0.25, 0.11, 12, { y: 1.53, z: 0.01, color: hat.color || '#787b80', groundAo: false });
      b.box(0.34, 0.04, 0.22, { y: 1.49, z: 0.22, rx: 0.14, color: hat.color || '#62656a', groundAo: false });
    } else if (hat?.type === 'hood') {
      b.sphere(0.35, 1, { y: 1.30, z: -0.02, color: hat.color || shirt, groundAo: false });
    }
  });
}

export function createPerson(cfg) {
  const { x = 0, z = 0, yaw = 0, scale = 1.0 } = cfg;
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  root.rotation.y = yaw;

  const wrap = new THREE.Group();
  const figMesh = buildFigurineMesh(cfg);
  if (scale !== 1.0) figMesh.scale.setScalar(scale);
  wrap.add(figMesh);
  root.add(wrap);

  return {
    root,
    meshyRoot: wrap,
    figMesh,
    baseScale: scale,
    x,
    z,
    yaw,
    phase: Math.random() * 6.28,
    wave: 0,
    talk: 0,
    waypoints: null,
    walkSpeed: 2.6,
    onArrive: null,
  };
}

export function updateFigurineLook(person, cfg) {
  if (!person || !person.meshyRoot) return;
  if (person.figMesh) {
    person.meshyRoot.remove(person.figMesh);
    person.figMesh.geometry.dispose();
  }
  const m = buildFigurineMesh(cfg);
  const sc = cfg.scale || 1.0;
  if (sc !== 1.0) m.scale.setScalar(sc);
  person.figMesh = m;
  person.meshyRoot.add(m);
}

/**
 * Ordonne à un PNJ de marcher vers une liste de points [[x,z], ...] puis appelle cb().
 */
export function walkPersonTo(person, points, speed = 2.6, onArrive = null) {
  person.waypoints = points.map(([px, pz]) => ({ x: px, z: pz }));
  person.walkSpeed = speed;
  person.onArrive = onArrive;
}

/**
 * Met à jour l'animation figurine pâte à modeler d'un personnage (procédural ou Meshy).
 */
export function animatePerson(p, dt, time, speed, targetYaw, waving = false, talking = false, groundY = 0) {
  // Si le PNJ suit un trajet scénarisé, il avance automatiquement !
  if (p.waypoints && p.waypoints.length > 0) {
    const wp = p.waypoints[0];
    const dx = wp.x - p.x;
    const dz = wp.z - p.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.22) {
      p.x = wp.x;
      p.z = wp.z;
      p.waypoints.shift();
      if (p.waypoints.length === 0) {
        p.waypoints = null;
        const cb = p.onArrive;
        p.onArrive = null;
        if (cb) cb();
      }
    } else {
      const step = Math.min(dist, (p.walkSpeed || 2.6) * dt);
      p.x += (dx / dist) * step;
      p.z += (dz / dist) * step;
      targetYaw = Math.atan2(dx, dz);
      speed = p.walkSpeed || 2.6;
    }
  }

  let dy = targetYaw - p.yaw;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  p.yaw += dy * (1 - Math.exp(-dt * 11));
  p.root.position.set(p.x, groundY, p.z);
  p.root.rotation.y = p.yaw;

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

    const greetHop = p.wave > 0.02 ? Math.abs(Math.sin(time * 7.5)) * 0.14 * p.wave : 0;
    const greetBow = p.wave > 0.02 ? Math.sin(time * 7.5) * 0.11 * p.wave : 0;
    const talkBob  = p.talk > 0.02 ? Math.abs(Math.sin(time * 6.0)) * 0.045 * p.talk : 0;
    const breath   = Math.sin(time * 2.4 + p.x) * 0.015 * (1 - w);

    const squash = (walkHop + greetHop) * 0.40;
    p.meshyRoot.position.y = walkHop + greetHop + talkBob;
    p.meshyRoot.scale.set(1 - (breath + squash) * 0.45, 1 + breath + squash, 1 - (breath + squash) * 0.45);
    p.meshyRoot.rotation.x = walkLean + greetBow;
    p.meshyRoot.rotation.z = walkSway + (p.talk > 0.02 ? Math.sin(time * 4.5) * 0.04 * p.talk : 0);
  }
}

// File séquentielle de chargement Meshy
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

function convertMeshyToClay(model, targetHeight) {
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

  model.traverse((node) => {
    if (!node.isMesh) return;
    node.frustumCulled = false;
    ensureClayAttributes(node.geometry, 1.0, 0.0, true);

    const oldMat = node.material;
    const map = oldMat?.map || null;
    if (map) map.anisotropy = 2;

    node.material = createClayMaterial({
      useVertexColor: false,
      map,
      animated: false,
      color: map ? '#ffffff' : (oldMat?.color ? `#${oldMat.color.getHexString()}` : '#ffffff'),
    });

    if (oldMat) {
      if (oldMat.normalMap) oldMat.normalMap.dispose();
      if (oldMat.roughnessMap) oldMat.roughnessMap.dispose();
      if (oldMat.metalnessMap) oldMat.metalnessMap.dispose();
      if (oldMat.aoMap) oldMat.aoMap.dispose();
      oldMat.dispose();
    }
  });
}

export function upgradeToMeshy(target, url, targetHeight = 1.62, onLoaded = null) {
  meshyQueue.push({
    url,
    onLoad: (gltf) => {
      const model = gltf.scene;
      convertMeshyToClay(model, targetHeight);

      if (target.isCat) {
        if (target.mesh) target.mesh.visible = false;
        const wrap = new THREE.Group();
        wrap.add(model);
        target.root.add(wrap);
        target.meshyRoot = wrap;
      } else {
        if (target.figMesh) target.figMesh.visible = false;
        target.meshyRoot.add(model);
      }
      if (onLoaded) onLoaded(target.meshyRoot);
    },
  });
  pumpMeshyQueue();
}

/**
 * Équipe un des 6 accessoires 3D de la boutique de souvenirs sur le joueur !
 * Slots : 'neck' (scarf), 'head' (flatcap, cap, beret), 'hand' (tote), 'back' (backpack)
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
      b.cyl(0.32, 0.22, 0.13, 12, { x: 0.04, y: 1.50, z: -0.02, rz: -0.18, color: '#c8322f', groundAo: false });
      b.cyl(0.03, 0.03, 0.08, 6, { x: 0.06, y: 1.59, z: -0.02, color: '#c8322f', groundAo: false });
    });
  } else if (itemId === 'flatcap') {
    mesh = makePart((b) => {
      b.cyl(0.28, 0.25, 0.11, 12, { y: 1.49, z: 0.01, color: '#6b5642', groundAo: false });
      b.box(0.34, 0.04, 0.22, { y: 1.44, z: 0.22, rx: 0.14, color: '#524030', groundAo: false });
    });
  } else if (itemId === 'cap') {
    mesh = makePart((b) => {
      b.sphere(0.27, 1, { y: 1.46, sy: 0.65, color: '#2b5f9e', groundAo: false });
      b.box(0.32, 0.035, 0.24, { y: 1.42, z: 0.24, rx: 0.12, color: '#1f497d', groundAo: false });
    });
  } else if (itemId === 'tote') {
    mesh = makePart((b) => {
      b.box(0.10, 0.34, 0.30, { x: -0.36, y: 0.42, z: 0.02, color: '#eb8ca2', groundAo: false });
      b.box(0.04, 0.18, 0.18, { x: -0.35, y: 0.64, z: 0.02, color: '#d47289', groundAo: false });
    });
  } else if (itemId === 'backpack') {
    mesh = makePart((b) => {
      b.box(0.34, 0.40, 0.20, { x: 0, y: 0.76, z: -0.22, color: '#2f8a5b', groundAo: false });
      b.box(0.28, 0.14, 0.22, { x: 0, y: 0.90, z: -0.22, color: '#256e48', groundAo: false });
      b.box(0.06, 0.08, 0.24, { x: -0.09, y: 0.84, z: -0.22, color: '#e6b44c', groundAo: false });
      b.box(0.06, 0.08, 0.24, { x:  0.09, y: 0.84, z: -0.22, color: '#e6b44c', groundAo: false });
    });
  }
  if (mesh) {
    player.accGroup.add(mesh);
    player.accMeshes[slot] = mesh;
  }
}

/**
 * Grande valise rouge 3D (« big red suitcase ») pouvant être tenue par le joueur ou le voleur.
 */
export function createSuitcaseMesh() {
  return makePart((b) => {
    b.box(0.18, 0.42, 0.54, { x: 0, y: 0.26, z: 0, color: '#cc2f26', groundAo: false });
    b.box(0.20, 0.06, 0.56, { x: 0, y: 0.38, z: 0, color: '#e6b84c', groundAo: false });
    b.box(0.20, 0.06, 0.56, { x: 0, y: 0.14, z: 0, color: '#e6b84c', groundAo: false });
    b.box(0.05, 0.10, 0.18, { x: 0, y: 0.51, z: 0, color: '#4a3222', groundAo: false });
  });
}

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

export function createCat(x, z) {
  const root = new THREE.Group();
  root.position.set(x, 0, z);

  const mesh = makePart((b) => {
    b.sphere(0.22, 1, { y: 0.24, z: 0, sx: 0.9, sy: 0.85, sz: 1.35, color: '#e68a45', groundAo: false });
    b.sphere(0.18, 1, { y: 0.38, z: 0.26, color: '#ee9752', groundAo: false });
    b.cone(0.06, 0.12, 4, { x: -0.09, y: 0.54, z: 0.26, color: '#e68a45', groundAo: false });
    b.cone(0.06, 0.12, 4, { x:  0.09, y: 0.54, z: 0.26, color: '#e68a45', groundAo: false });
    b.sphere(0.025, 1, { x: -0.06, y: 0.40, z: 0.42, color: '#2b221e', groundAo: false });
    b.sphere(0.025, 1, { x:  0.06, y: 0.40, z: 0.42, color: '#2b221e', groundAo: false });
    b.cyl(0.035, 0.045, 0.32, 6, { y: 0.36, z: -0.32, rx: -0.45, color: '#d97834', groundAo: false });
  });
  root.add(mesh);

  return {
    id: 'marmalade',
    name: 'Marmalade',
    role: 'Le chat tigré d’Arthur',
    root,
    mesh,
    x,
    z,
    yaw: 0,
    angle: 0.65,
    isCat: true,
  };
}

/**
 * Crée le joueur, le chat, et TOUS les habitants de la ville (Édimbourg ou Wrocław) :
 * - Tom est À L'INTÉRIEUR de la boulangerie par défaut (`indoorOnly: true`) !
 * - Fiona tient la boutique de souvenirs dehors (« la boutique est quelqu'un ») !
 * - Mrs Brodie tient la Poste dehors !
 * - PC Jones, Mr Okafor, Mr Pemberton, Maya, Rosa, Leo, Sam animent la place !
 */
export function buildCast(scene, city = 'en') {
  const isPL = city === 'pl';

  const player = createPerson({
    x: 0, z: 6.5, yaw: Math.PI,
    skin: '#f6d2b5',
    shirt: '#b87a44',
    pants: '#2f4057',
    hair: '#3d2a1d',
  });
  scene.add(player.root);

  // Grande valise rouge attachable au joueur ou au voleur
  const suitcaseMesh = createSuitcaseMesh();
  suitcaseMesh.position.set(0.42, 0.04, 0.02);
  suitcaseMesh.visible = false;
  player.meshyRoot.add(suitcaseMesh);

  function setSuitcaseHolder(who) {
    if (suitcaseMesh.parent) suitcaseMesh.parent.remove(suitcaseMesh);
    if (who === 'player') {
      player.meshyRoot.add(suitcaseMesh);
      suitcaseMesh.visible = true;
    } else if (who && who.meshyRoot) {
      who.meshyRoot.add(suitcaseMesh);
      suitcaseMesh.visible = true;
    } else {
      suitcaseMesh.visible = false;
    }
  }

  const npcs = [
    {
      id: 'tom',
      name: 'Tom',
      role: isPL ? 'Piekarz · Piekarnia' : 'Le boulanger · Chez Tom',
      indoorOnly: true, // Tom est DANS la boulangerie !
      outdoorOverride: false,
      homeX: -6.9, homeZ: -8.0, homeYaw: 0.25,
      person: createPerson({
        x: -6.9, z: -8.0, yaw: 0.25,
        skin: '#f1c6a4', shirt: '#f5efe6', pants: '#3b424d', hair: '#5a3a24',
        apron: true, mustache: true, hat: { type: 'toque', color: '#ffffff' },
      }),
    },
    {
      id: 'rosa',
      name: 'Rosa',
      role: isPL ? 'Kwiaciarnia · Objets trouvés' : 'La fleuriste au chignon roux',
      homeX: 6.8, homeZ: -7.9, homeYaw: -0.30,
      person: createPerson({
        x: 6.8, z: -7.9, yaw: -0.30,
        skin: '#f7d5bc', shirt: '#5fa078', pants: '#456150', hair: '#c95c34',
        apron: '#e8d8c0', hat: { type: 'bun', color: '#f28482' },
      }),
    },
    {
      id: 'leo',
      name: 'Leo',
      role: isPL ? 'Sąsiad · Przy fontannie' : 'Le grand-père à la casquette',
      homeX: -3.6, homeZ: 2.0, homeYaw: 0.72,
      person: createPerson({
        x: -3.6, z: 2.0, yaw: 0.72,
        skin: '#8c5a3c', shirt: '#7a4d2b', pants: '#2f3640', hair: '#e8e8e8',
        scarf: '#c93b32', mustache: true, hat: { type: 'flatcap', color: '#5c4330' },
      }),
    },
    {
      id: 'maya',
      name: 'Maya',
      role: isPL ? 'Studentka · Wrocław' : 'L’étudiante au sweat vert',
      homeX: 8.5, homeZ: 1.2, homeYaw: -0.95,
      person: createPerson({
        x: 8.5, z: 1.2, yaw: -0.95,
        skin: '#7c4c32', shirt: '#49a870', pants: '#262b33', hair: '#1d1816',
        hat: { type: 'bun', color: '#49a870' },
      }),
    },
    {
      id: 'okafor',
      name: isPL ? 'Pan Okafor' : 'Mr Okafor',
      role: isPL ? 'Konduktor · Aptekarz' : 'Le pharmacien en blouse blanche',
      homeX: isPL ? 2.4 : -10.9, homeZ: isPL ? 17.2 : -1.8, homeYaw: isPL ? -0.4 : 0.65,
      hiddenByDefault: isPL, // À Wrocław, apparaît à la gare au Jour 2 puis reste en ville
      person: createPerson({
        x: isPL ? 2.4 : -10.9, z: isPL ? 17.2 : -1.8, yaw: isPL ? -0.4 : 0.65,
        skin: '#75472e', shirt: '#f5f7fa', pants: '#344050', hair: '#1f1a18',
        glasses: true,
      }),
    },
    {
      id: 'fiona',
      name: isPL ? 'Kasia' : 'Fiona',
      role: isPL ? 'Sklep z pamiątkami (Souvenirs)' : 'La vendeuse de souvenirs',
      homeX: -9.8, homeZ: 5.5, homeYaw: 1.05,
      person: createPerson({
        x: -9.8, z: 5.5, yaw: 1.05,
        skin: '#f6d4ba', shirt: '#c83730', dress: true, pants: '#4a3531', hair: '#8c4327',
        scarf: '#2f6b55', hat: { type: 'bun', color: '#f2c14e' },
      }),
    },
    {
      id: 'brodie',
      name: isPL ? 'Pani Zofia' : 'Mrs Brodie',
      role: isPL ? 'Poczta Polska (La postière)' : 'La postière au gilet rouge',
      homeX: 9.8, homeZ: 5.5, homeYaw: -1.05,
      person: createPerson({
        x: 9.8, z: 5.5, yaw: -1.05,
        skin: '#f4ceb2', shirt: '#ffffff', vest: '#c9382e', dress: true, pants: '#2f3d52', hair: '#d8d5d0',
        glasses: true, hat: { type: 'bun', color: '#c9382e' },
      }),
    },
    {
      id: 'sam',
      name: isPL ? 'Szymon' : 'Sam',
      role: isPL ? 'Sprzedawca jabłek · Rynek' : 'Le marchand de pommes',
      homeX: -7.1, homeZ: 9.6, homeYaw: 0.45,
      person: createPerson({
        x: -7.1, z: 9.6, yaw: 0.45,
        skin: '#9e6846', shirt: '#5b8a52', apron: '#f0e4ce', pants: '#3e4a59', hair: '#2b211b',
        hat: { type: 'flatcap', color: '#6b533b' },
      }),
    },
  ];

  if (!isPL) {
    npcs.push(
      {
        id: 'jones',
        name: 'PC Jones',
        role: 'Le policier en bleu marine',
        homeX: 2.1, homeZ: -10.2, homeYaw: 0.10,
        person: createPerson({
          x: 2.1, z: -10.2, yaw: 0.10,
          skin: '#f0c6a8', shirt: '#1d2f4d', pants: '#16243b', hair: '#4a3525',
          hat: { type: 'bobby', color: '#16243b' },
        }),
      },
      {
        id: 'pemberton',
        name: 'Mr Pemberton',
        role: 'Le notaire à la casquette grise',
        homeX: 10.6, homeZ: -3.0, homeYaw: -0.78,
        person: createPerson({
          x: 10.6, z: -3.0, yaw: -0.78,
          skin: '#f2ccb0', shirt: '#756049', vest: '#594836', pants: '#45484f', hair: '#d6d4d0',
          scarf: '#9e2f2b', mustache: true, hat: { type: 'flatcap', color: '#82878f' },
        }),
      }
    );
  }

  for (const n of npcs) {
    n.baseYaw = n.person.yaw;
    if (n.indoorOnly || n.hiddenByDefault) {
      n.person.root.visible = false;
    }
    scene.add(n.person.root);
  }

  // Finn (le jeune homme en ciré jaune — caché sauf pendant le vol et la fin du Chapitre 1)
  const thief = createPerson({
    x: 0, z: 12, yaw: Math.PI,
    skin: '#f2cab0', shirt: '#f2c12e', pants: '#2d3748', hair: '#4a3322',
    hat: { type: 'hood', color: '#f2c12e' },
  });
  thief.root.visible = false;
  scene.add(thief.root);

  // Client dynamique à l'intérieur de la boulangerie (Jack, Mrs Patel, Mr Fraser, Mrs MacLeod, Ewan)
  const indoorCustomer = createPerson({
    x: 0.65, z: 0.85, yaw: Math.PI,
    skin: '#eec2a2', shirt: '#4b8fd8', pants: '#2f3a5a', hair: '#c2752e',
  });
  indoorCustomer.root.visible = false;
  scene.add(indoorCustomer.root);

  const cat = createCat(3.1 * Math.cos(0.65), -1.2 + 3.1 * Math.sin(0.65));
  if (isPL) {
    cat.name = 'Kotek';
    cat.role = 'Le chat du Rynek';
  }
  scene.add(cat.root);

  return {
    player,
    npcs,
    thief,
    indoorCustomer,
    cat,
    setSuitcaseHolder,
  };
}
