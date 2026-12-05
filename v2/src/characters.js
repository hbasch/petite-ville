import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStaticBuilder, ensureClayAttributes } from './geo.js';
import { createClayMaterial } from './shaders.js';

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
 * Met à jour l'animation d'un personnage (procédural OU modèle Meshy optimisé).
 */
export function animatePerson(p, dt, time, speed, targetYaw, waving = false) {
  let dy = targetYaw - p.yaw;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  p.yaw += dy * (1 - Math.exp(-dt * 11));
  p.root.position.set(p.x, 0, p.z);
  p.root.rotation.y = p.yaw;

  // Animation ultra-légère pour un modèle Meshy (marche bondissante + respiration + coucou, 0 skinning CPU)
  if (p.meshyRoot) {
    const w = Math.min(1, speed / 3.0);
    p.phase += dt * (speed * 3.1 + 0.01);
    const targetWave = waving ? 1 : 0;
    p.wave += (targetWave - p.wave) * Math.min(1, dt * 8);

    const walkHop = Math.abs(Math.sin(p.phase)) * 0.10 * w;
    const walkSway = Math.sin(p.phase) * 0.095 * w;
    const walkLean = 0.08 * w;

    const breath = Math.sin(time * 2.4 + p.x) * 0.016 * (1 - w);
    const greetBounce = p.wave > 0.02 ? Math.abs(Math.sin(time * 6.5)) * 0.065 * p.wave : 0;
    const greetTilt = p.wave > 0.02 ? Math.sin(time * 6.5) * 0.075 * p.wave : Math.sin(time * 1.4 + p.z) * 0.012 * (1 - w);

    p.meshyRoot.position.y = walkHop + greetBounce;
    p.meshyRoot.scale.set(
      1 - (breath + walkHop * 0.35) * 0.5,
      1 + breath + (walkHop + greetBounce) * 0.35,
      1 - (breath + walkHop * 0.35) * 0.5
    );
    p.meshyRoot.rotation.x = walkLean;
    p.meshyRoot.rotation.z = walkSway + greetTilt;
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

/**
 * Remplace un personnage (ou le chat) par un modèle Meshy .glb converti sur notre shader clay.
 */
export function upgradeToMeshy(target, url, targetHeight = 1.62, onLoaded = null) {
  meshyQueue.push({
    url,
    onLoad: (gltf) => {
      const model = gltf.scene;
      convertMeshyToClay(model, targetHeight);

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

      if (onLoaded) onLoaded(wrap);
    },
  });
  pumpMeshyQueue();
}

/**
 * Ajoute un décor Meshy optimisé (cabine téléphonique, vélo) sur la place (1 draw call chacun).
 */
export function addMeshyProp(scene, url, { x = 0, z = 0, ry = 0, h = 2.0 }, onLoaded = null) {
  meshyQueue.push({
    url,
    onLoad: (gltf) => {
      const model = gltf.scene;
      convertMeshyToClay(model, h);
      const wrap = new THREE.Group();
      wrap.position.set(x, 0.05, z);
      wrap.rotation.y = ry;
      wrap.add(model);
      scene.add(wrap);
      if (onLoaded) onLoaded(wrap);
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
    role: 'Le chat du quartier',
    line: 'Mrrrrow… ♪',
    sub: '(Il ronronne doucement au soleil sur les pavés.)',
    root,
    mesh,
    x,
    z,
    yaw: 0,
    homeX: x,
    homeZ: z,
    angle: 0,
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
        x: 9.2, z: -0.4, yaw: -1.1,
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
        x: -9.0, z: -0.4, yaw: 1.15,
        skin: '#8d5b3c', shirt: '#4d7c8a', pants: '#3c4654', hair: '#231c18',
      }),
    },
  ];

  for (const n of npcs) {
    n.baseYaw = n.person.yaw;
    scene.add(n.person.root);
  }

  const cat = createCat(2.8, 0.8);
  scene.add(cat.root);

  return { player, npcs, cat };
}
