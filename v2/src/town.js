import * as THREE from 'three';
import { createStaticBuilder, ensureClayAttributes } from './geo.js';
import {
  SHARED_UNIFORMS,
  createClayMaterial,
  createSkyMaterial,
  createWaterMaterial,
  createBlobShadowMaterial,
  createGlowPoolMaterial,
} from './shaders.js';

/**
 * Construit toute la ville 3D de Chatterville (Édimbourg 🇬🇧 OU Wrocław 🇵🇱) :
 * - Identité architecturale fortement différenciée entre l'Écosse et la Silésie
 * - TOUT le décor statique (terrain, collines, château / cathédrale, gare, 7-8 bâtiments
 *   détaillés, étals, guirlandes, bancs, lampadaires, fontaine) fusionné en 1 SEUL draw call !
 * - Arbres, buissons, nuages, fumée, oiseaux, gouttes d'eau, pigeons, pièces, ombres et halos
 *   rendus par InstancedMesh (~16 draw calls monde au total).
 */
export function buildTown(scene, city = 'en') {
  const isPL = city === 'pl';
  SHARED_UNIFORMS.uCityStyle.value = isPL ? 1.0 : 0.0;

  const group = new THREE.Group();
  scene.add(group);
  const b = createStaticBuilder();
  const colliders = [];
  const shadowSpots = [];
  const glowPools = [];
  const doorSpots = [];
  const benchSpots = [];
  const wordSpots = [];

  // Hauteur exacte du sol selon la ville (incluant le quai de gare au sud et la colline d'Arthur à Édimbourg)
  function getGroundY(x, z) {
    // Colline de la maison d'Arthur (nord-ouest d'Édimbourg)
    if (!isPL) {
      const da = Math.hypot(x + 16.2, z + 13.2);
      if (da < 3.8) return 0.66;
      if (da < 6.0) return 0.66 * (1 - (da - 3.8) / 2.2);
    }
    // Quai de la gare au sud (z = 16.2 .. 19.3)
    if (Math.abs(x) < 10.6 && z >= 15.6 && z <= 19.5) {
      if (z >= 16.5) return 0.18;
      return 0.06 + ((z - 15.6) / 0.9) * 0.12;
    }
    // Anneau central de la fontaine
    const df = Math.hypot(x, z + 1.2);
    if (df < 3.95) return 0.09;
    // Grande place pavée
    const dp = Math.hypot(x, z + 1.5);
    if (dp < 14.2) return 0.072;
    if (dp < 14.85) return 0.05;
    // Avenue sud vers la gare
    if (Math.abs(x) < 2.8 && z > 8.0 && z < 16.0) return 0.06;
    return 0.0;
  }

  // 14 slots dynamiques d'ombres de contact (joueur + chat + habitants)
  const DYN_SHADOW_COUNT = 14;
  for (let i = 0; i < DYN_SHADOW_COUNT; i++) {
    shadowSpots.push({ x: 0, z: -999, sx: 0.001, sz: 0.001, dynamic: true });
  }

  // ---------------------------------------------------------------------------
  // 0. CIEL DÉGRADÉ + NUAGES DOUX (2 draw calls)
  // ---------------------------------------------------------------------------
  const skyGeo = new THREE.IcosahedronGeometry(135, 2);
  const skyMesh = new THREE.Mesh(skyGeo, createSkyMaterial());
  skyMesh.frustumCulled = false;
  group.add(skyMesh);

  const cloudB = createStaticBuilder();
  cloudB.sphere(1.2, 1, { x: 0, y: 0, z: 0, sx: 1.4, sy: 0.72, sz: 0.95, color: '#ffffff', groundAo: false });
  cloudB.sphere(0.9, 1, { x: -1.15, y: -0.1, z: 0.1, sx: 1.1, sy: 0.65, sz: 0.9, color: '#ffffff', groundAo: false });
  cloudB.sphere(0.95, 1, { x: 1.15, y: -0.05, z: -0.1, sx: 1.15, sy: 0.68, sz: 0.9, color: '#ffffff', groundAo: false });
  const cloudGeo = cloudB.build();
  const cloudMat = createClayMaterial({ instanced: true, useVertexColor: true, color: '#fff9f2' });
  const cloudData = [
    { x: -26, y: 16.0, z: -28, s: 1.6, spd: 0.28 },
    { x: -6,  y: 18.0, z: -32, s: 2.1, spd: 0.22 },
    { x: 15,  y: 15.5, z: -27, s: 1.5, spd: 0.31 },
    { x: 30,  y: 17.0, z: -24, s: 1.8, spd: 0.25 },
    { x: -18, y: 15.0, z: -20, s: 1.2, spd: 0.34 },
    { x: 7,   y: 16.5, z: -22, s: 1.35, spd: 0.27 },
    { x: 24,  y: 18.5, z: -34, s: 2.2, spd: 0.20 },
  ];
  const clouds = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudData.length);
  clouds.frustumCulled = false;
  group.add(clouds);

  // ---------------------------------------------------------------------------
  // 1. SOL, COLLINES, CHÂTEAU D'ÉDIMBOURG vs OSTRÓW TUMSKI, GARE & PLACE PAVÉE
  // ---------------------------------------------------------------------------
  const grassGeo = new THREE.PlaneGeometry(126, 126, 36, 36);
  grassGeo.rotateX(-Math.PI / 2);
  b.addGeo(grassGeo, { y: 0, color: isPL ? '#88bf60' : '#73a35d', groundAo: false, jitter: 0.0 });
  grassGeo.dispose();

  const hills = [
    [-28, -26, 16, 4.2, isPL ? '#75b050' : '#639150'],
    [-8, -31, 18, 5.0, isPL ? '#7db657' : '#6a9856'],
    [14, -30, 17, 4.5, isPL ? '#72ab4e' : '#5f8c4d'],
    [31, -24, 15, 3.6, isPL ? '#7db657' : '#689654'],
    [-33, -4, 14, 3.1, isPL ? '#75b050' : '#639150'],
    [33, -2, 14, 3.2, isPL ? '#72ab4e' : '#5f8c4d'],
  ];
  for (const [hx, hz, hr, hh, hc] of hills) {
    const hg = new THREE.IcosahedronGeometry(1, 2);
    b.addGeo(hg, { x: hx, y: -hh * 0.35, z: hz, sx: hr, sy: hh, sz: hr * 0.85, color: hc, groundAo: false, jitter: 0.015 });
    hg.dispose();
  }

  if (isPL) {
    // 🇵🇱 Silhouette emblématique d'Ostrów Tumski (cathédrale gothique en briques + 2 flèches cuivre vert)
    const cx = 15.5, cz = -30.0;
    b.box(5.8, 4.8, 3.4, { x: cx, y: 5.0, z: cz, ry: -0.18, color: '#ad523e', groundAo: false });
    for (const tx of [-2.0, 2.0]) {
      b.box(1.65, 8.2, 1.65, { x: cx + tx, y: 6.8, z: cz + 0.4, ry: -0.18, color: '#b85943', groundAo: false });
      b.cone(1.20, 5.2, 4, { x: cx + tx, y: 13.4, z: cz + 0.4, ry: Math.PI / 4 - 0.18, color: '#3f8c75', groundAo: false });
    }
    b.gableRoof(6.0, 2.8, 3.6, { x: cx, y: 7.4, z: cz, ry: -0.18, color: '#44917a', groundAo: false });
  } else {
    // 🇬🇧 Silhouette majestueuse du Château d'Édimbourg sur Castle Rock (falaise basaltique + remparts + Saltire)
    const cx = -14.5, cz = -29.5;
    b.sphere(7.6, 1, { x: cx, y: 2.6, z: cz, sx: 1.4, sy: 0.78, sz: 0.92, color: '#636970', groundAo: false });
    b.cyl(3.2, 3.6, 3.8, 12, { x: cx + 2.6, y: 5.4, z: cz + 1.2, color: '#8e9399', groundAo: false }); // Half Moon Battery
    b.box(7.2, 3.2, 3.6, { x: cx - 0.6, y: 6.8, z: cz, ry: 0.16, color: '#9a9ea4', groundAo: false });
    b.box(2.6, 4.8, 2.6, { x: cx - 2.2, y: 8.0, z: cz, ry: 0.16, color: '#a5a9af', groundAo: false });
    for (let i = -2; i <= 2; i++) {
      b.box(0.58, 0.58, 0.58, { x: cx + i * 1.35, y: 8.65, z: cz + 1.6, color: '#b0b4ba', groundAo: false });
    }
    b.cyl(0.06, 0.06, 2.5, 6, { x: cx - 2.2, y: 11.4, z: cz, color: '#4a4e54', groundAo: false });
    b.box(1.4, 0.84, 0.08, { x: cx - 1.5, y: 12.1, z: cz, color: '#1e5aa8', groundAo: false });
    b.box(1.4, 0.16, 0.10, { x: cx - 1.5, y: 12.1, z: cz, color: '#ffffff', groundAo: false });
  }

  // Grande place pavée centrale (granit gris-beige écossais vs dallage ocre-sable silésien du Rynek)
  const plazaRim = new THREE.CylinderGeometry(14.7, 14.95, 0.07, 42, 1);
  b.addGeo(plazaRim, { x: 0, y: 0.015, z: -1.5, color: isPL ? '#c48d68' : '#9c978e', groundAo: false, jitter: 0.008 });
  plazaRim.dispose();

  const plazaGeo = new THREE.CylinderGeometry(14.15, 14.35, 0.09, 42, 1);
  b.addGeo(plazaGeo, { x: 0, y: 0.025, z: -1.5, color: isPL ? '#ecd3b0' : '#d6cfc2', groundAo: false, jitter: 0.008 });
  plazaGeo.dispose();

  // Motif géométrique sur le Rynek (cadre octogonal brique douce) vs rosace granit à Édimbourg
  if (isPL) {
    const ringPl = new THREE.RingGeometry(7.8, 8.35, 8);
    ringPl.rotateX(-Math.PI / 2);
    b.addGeo(ringPl, { x: 0, y: 0.076, z: -1.5, color: '#cfa17c', groundAo: false, jitter: 0 });
    ringPl.dispose();
  } else {
    const ringEn = new THREE.RingGeometry(7.6, 8.05, 32);
    ringEn.rotateX(-Math.PI / 2);
    b.addGeo(ringEn, { x: 0, y: 0.076, z: -1.5, color: '#b3ada2', groundAo: false, jitter: 0 });
    ringEn.dispose();
  }

  // Anneau central autour de la fontaine
  b.cyl(3.85, 4.05, 0.11, 22, { x: 0, y: 0.035, z: -1.2, color: isPL ? '#d9b189' : '#bfb7a8', groundAo: false });

  // Avenue sud reliant la place à la gare
  const pathGeo = new THREE.BoxGeometry(5.2, 0.08, 7.6, 2, 1, 6);
  b.addGeo(pathGeo, { x: 0, y: 0.02, z: 12.6, color: isPL ? '#e5cba4' : '#cfc7b8', groundAo: false, jitter: 0.008 });
  pathGeo.dispose();

  // ---------------------------------------------------------------------------
  // 1B. LA GARE AU SUD (Waverley Halt 🇬🇧 / Dworzec Główny 🇵🇱) + VOIE FERRÉE
  // ---------------------------------------------------------------------------
  // Marche d'accès + grand quai en pierre (y = 0.18)
  b.box(6.4, 0.12, 1.0, { x: 0, y: 0.06, z: 16.05, color: isPL ? '#c9b092' : '#aba59b', groundAo: false });
  b.box(21.0, 0.22, 3.0, { x: 0, y: 0.07, z: 17.9, color: isPL ? '#dfd0ba' : '#c7c1b6', groundAo: false });
  // Bordure jaune de sécurité du quai
  b.box(20.8, 0.03, 0.22, { x: 0, y: 0.185, z: 19.25, color: '#f2c14e', groundAo: false });

  // Ballast + traverses bois + 2 rails métalliques (z = 20.6, là où passe le train !)
  b.box(96.0, 0.08, 2.4, { x: 0, y: 0.02, z: 20.6, color: '#7d756d', groundAo: false });
  for (let sx = -42; sx <= 42; sx += 1.5) {
    b.box(0.32, 0.06, 1.85, { x: sx, y: 0.07, z: 20.6, color: '#6b4c35', groundAo: false });
  }
  b.box(96.0, 0.08, 0.10, { x: 0, y: 0.12, z: 20.05, color: '#8f99a3', groundAo: false });
  b.box(96.0, 0.08, 0.10, { x: 0, y: 0.12, z: 21.15, color: '#8f99a3', groundAo: false });

  // Abri de quai distinctif (arche néo-gothique jaune ocre de Wrocław Główny vs marquise victorienne verte d'Édimbourg)
  if (isPL) {
    for (const px of [-5.8, -2.4]) {
      b.box(0.55, 2.75, 0.55, { x: px, y: 1.55, z: 18.4, color: '#ebb652' });
    }
    b.box(4.4, 0.65, 1.8, { x: -4.1, y: 3.05, z: 18.2, color: '#ebb652', groundAo: false });
    for (let cr = -3; cr <= 3; cr++) {
      b.box(0.34, 0.34, 0.34, { x: -4.1 + cr * 0.62, y: 3.52, z: 17.45, color: '#f5cb73', groundAo: false });
    }
  } else {
    for (const px of [-5.8, -2.4]) {
      b.cyl(0.10, 0.12, 2.65, 8, { x: px, y: 1.50, z: 18.4, color: '#284b3e' });
    }
    b.gableRoof(4.4, 0.75, 1.9, { x: -4.1, y: 2.82, z: 18.2, color: '#284b3e', groundAo: false });
    b.box(4.2, 0.14, 1.7, { x: -4.1, y: 2.76, z: 18.2, color: '#f5efe2', groundAo: false });
  }
  // Panneau de gare
  b.cyl(0.06, 0.06, 2.1, 8, { x: 4.4, y: 1.22, z: 18.2, color: '#2d3748' });
  b.box(1.95, 0.44, 0.10, { x: 4.4, y: 2.15, z: 18.2, color: isPL ? '#1f4e8c' : '#1e3a5f', groundAo: false });
  b.box(1.78, 0.08, 0.12, { x: 4.4, y: 2.15, z: 18.2, color: '#ffffff', groundAo: false });
  wordSpots.push({ x: 0.0, z: 17.5, en: 'the train station', pl: 'dworzec kolejowy', fr: 'la gare', r: 3.8 });

  // Barrière invisible le long du bord du quai pour ne pas marcher sur les rails
  for (let bx = -12; bx <= 12; bx += 2.0) {
    colliders.push({ x: bx, z: 20.1, r: 0.85 });
  }

  // ---------------------------------------------------------------------------
  // 2. FONTAINE CENTRALE + STATUE GREYFRIARS BOBBY (EN) vs PRĘGIERZ & KRASNAL (PL)
  // ---------------------------------------------------------------------------
  const fx = 0, fz = -1.2;
  b.cyl(2.15, 2.30, 0.55, 16, { x: fx, y: 0.30, z: fz, color: isPL ? '#c9b79f' : '#a8a39b' });
  b.cyl(2.28, 2.28, 0.14, 16, { x: fx, y: 0.60, z: fz, color: isPL ? '#dfd0bc' : '#c2bdb4' });
  b.cyl(0.46, 0.62, 1.35, 12, { x: fx, y: 0.85, z: fz, color: isPL ? '#cdbba4' : '#b2ada4' });
  b.cyl(0.95, 0.52, 0.32, 12, { x: fx, y: 1.52, z: fz, color: isPL ? '#dfd0bc' : '#c2bdb4' });
  b.cyl(0.24, 0.32, 0.62, 8, { x: fx, y: 1.92, z: fz, color: isPL ? '#cdbba4' : '#b2ada4' });
  if (isPL) {
    // Grand Krasnal doré au sommet de la fontaine de Wrocław !
    b.sphere(0.18, 1, { x: fx, y: 2.28, z: fz, color: '#b5894c', groundAo: false });
    b.cone(0.18, 0.34, 6, { x: fx, y: 2.55, z: fz, color: '#9c723b', groundAo: false });
  } else {
    b.sphere(0.24, 1, { x: fx, y: 2.30, z: fz, color: '#d4cfc6' });
  }
  colliders.push({ x: fx, z: fz, r: 2.45 });
  wordSpots.push({ x: fx, z: fz, en: 'a fountain', pl: 'fontanna', fr: 'une fontaine', r: 3.6 });

  if (isPL) {
    // Pręgierz (pilori gothique historique du Rynek de Wrocław)
    const px = 3.55, pz = 0.55;
    b.cyl(0.55, 0.68, 0.38, 8, { x: px, y: 0.25, z: pz, color: '#b89f84' });
    b.cyl(0.22, 0.26, 2.25, 8, { x: px, y: 1.50, z: pz, color: '#c4ab8e' });
    b.cone(0.34, 0.72, 8, { x: px, y: 2.95, z: pz, color: '#a88f74', groundAo: false });
    colliders.push({ x: px, z: pz, r: 0.72 });
    wordSpots.push({ x: px, z: pz, en: 'the pillory', pl: 'pręgierz', fr: 'le pilori du Rynek', r: 2.2 });
  } else {
    // Statue de Greyfriars Bobby (le célèbre petit chien fidèle d'Édimbourg !)
    const sx = 3.15, sz = 0.65;
    b.box(0.68, 0.88, 0.68, { x: sx, y: 0.50, z: sz, color: '#9e9589' });
    b.box(0.78, 0.12, 0.78, { x: sx, y: 0.96, z: sz, color: '#b5aca0', groundAo: false });
    // Petit terrier écossais en bronze assis sur le socle
    b.sphere(0.16, 1, { x: sx, y: 1.15, z: sz - 0.04, sx: 0.85, sy: 0.95, sz: 1.2, color: '#5c4938', groundAo: false });
    b.sphere(0.12, 1, { x: sx, y: 1.32, z: sz + 0.10, color: '#6b5542', groundAo: false });
    b.cone(0.05, 0.09, 4, { x: sx - 0.06, y: 1.43, z: sz + 0.10, color: '#5c4938', groundAo: false });
    b.cone(0.05, 0.09, 4, { x: sx + 0.06, y: 1.43, z: sz + 0.10, color: '#5c4938', groundAo: false });
    colliders.push({ x: sx, z: sz, r: 0.65 });
    wordSpots.push({ x: sx, z: sz, en: 'a dog statue', pl: 'pomnik psa', fr: 'la statue du petit chien', r: 2.2 });
  }

  const waterGeo = new THREE.CircleGeometry(1.94, 24);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMesh = new THREE.Mesh(waterGeo, createWaterMaterial());
  waterMesh.position.set(fx, 0.68, fz);
  group.add(waterMesh);

  // ---------------------------------------------------------------------------
  // 3. BÂTIMENTS ENRICHIS & TRÈS DISTINCTIFS (Édimbourg vs Wrocław)
  // ---------------------------------------------------------------------------
  const doorTriggers = {}; // { bakery: {x,z}, cafe: {x,z}, arthur: {x,z} }
  let postboxSpot = null;

  function addHouse(cfg) {
    const {
      x, z, baseY = 0, ry = 0,
      w = 4.6, h = 3.4, d = 3.6,
      wall = '#f5e4c8',
      trim = '#fff6e8',
      roof = '#cf654e',
      roofH = 2.0,
      shutter = null,
      awning = null,
      chimney = false,
      clock = false,
      flowerStall = false,
      bistro = false,
      postbox = false,
      souvenirRack = false,
      pharmacyCross = false,
      policeLamp = false,
      milkBarTables = false,
      yellowRoses = false,
      signColor = null,
      triggerId = null,
    } = cfg;

    const cos = Math.cos(ry);
    const sin = Math.sin(ry);
    const toW = (lx, ly, lz) => ({
      x: x + lx * cos + lz * sin,
      y: baseY + ly,
      z: z - lx * sin + lz * cos,
      ry,
    });

    // Socle pierre + corps principal + pierres d'angle + corniche + toit
    b.box(w + 0.30, 0.42, d + 0.30, { ...toW(0, 0.21, 0), color: isPL ? '#c2b29d' : '#969188' });
    b.box(w, h, d, { ...toW(0, 0.42 + h * 0.5, 0), color: wall });

    const quoinCol = isPL ? trim : '#b8b1a4';
    for (let qy = 0.74; qy < h + 0.15; qy += 0.62) {
      for (const sx of [-1, 1]) {
        b.box(0.26, 0.28, 0.26, { ...toW(sx * (w * 0.5 + 0.02), qy, d * 0.5 + 0.02), color: quoinCol, groundAo: false });
      }
    }

    b.box(w + 0.34, 0.22, d + 0.34, { ...toW(0, 0.42 + h + 0.06, 0), color: trim, aoBase: 0.86 });
    b.gableRoof(w + 0.68, roofH, d + 0.60, { ...toW(0, 0.42 + h + 0.14, 0), color: roof, groundAo: false });
    b.box(0.18, 0.16, d + 0.54, { ...toW(0, 0.42 + h + 0.14 + roofH, 0), color: trim, groundAo: false });
    shadowSpots.push({ x, z, sx: w * 1.45, sz: d * 1.45 });

    // Pignon crénelé baroque/gothique typique des kamienice du Rynek de Wrocław
    if (cfg.steppedGable) {
      const baseGY = 0.38 + h + 0.14;
      const gZ = d * 0.5 + 0.12;
      b.box(w * 0.88, 0.58, 0.24, { ...toW(0, baseGY + 0.29, gZ), color: wall, groundAo: false });
      b.box(w * 0.62, 0.58, 0.24, { ...toW(0, baseGY + 0.85, gZ), color: wall, groundAo: false });
      b.box(w * 0.34, 0.58, 0.24, { ...toW(0, baseGY + 1.41, gZ), color: wall, groundAo: false });
      b.box(w * 0.92, 0.10, 0.28, { ...toW(0, baseGY + 0.58, gZ), color: trim, groundAo: false });
      b.box(w * 0.66, 0.10, 0.28, { ...toW(0, baseGY + 1.14, gZ), color: trim, groundAo: false });
      b.box(w * 0.38, 0.10, 0.28, { ...toW(0, baseGY + 1.70, gZ), color: trim, groundAo: false });
      b.cyl(0.24, 0.24, 0.14, 10, { ...toW(0, baseGY + 0.88, gZ + 0.10), rx: Math.PI / 2, color: '#fff3cf', emissive: 0.85, groundAo: false });
    }

    // Arcades gothiques blanches en creux sur le Ratusz de Wrocław !
    if (cfg.gothicArches) {
      const fzA = d * 0.5 + 0.03;
      for (const ax of [-2.05, -1.15, 1.15, 2.05]) {
        b.box(0.56, 2.55, 0.08, { ...toW(ax, 2.55, fzA), color: '#f5e8d3', groundAo: false });
      }
    }

    // Cheminée (3 pots en terre cuite groupés à Édimbourg, 1 pot à Wrocław)
    if (chimney) {
      const chY = 0.38 + h + roofH * 0.55;
      b.box(isPL ? 0.68 : 1.02, 1.55, 0.68, { ...toW(w * 0.28, chY, -d * 0.15), color: isPL ? '#b56e57' : '#7c7872', groundAo: false });
      b.box(isPL ? 0.84 : 1.18, 0.18, 0.84, { ...toW(w * 0.28, chY + 0.78, -d * 0.15), color: '#cbc3b6', groundAo: false });
      if (isPL) {
        b.cyl(0.16, 0.19, 0.32, 8, { ...toW(w * 0.28, chY + 1.02, -d * 0.15), color: '#c86a4a', groundAo: false });
      } else {
        for (const ox of [-0.28, 0.0, 0.28]) {
          b.cyl(0.10, 0.13, 0.45, 8, { ...toW(w * 0.28 + ox, chY + 1.08, -d * 0.15), color: '#c46a49', groundAo: false });
        }
      }
    }

    // Lucarne d'ardoise écossaise (Édimbourg)
    if (!isPL && cfg.dormer) {
      const dy = 0.38 + h + roofH * 0.38;
      b.box(1.15, 0.95, 0.95, { ...toW(0, dy, d * 0.34), color: wall, groundAo: false });
      b.gableRoof(1.36, 0.68, 1.12, { ...toW(0, dy + 0.48, d * 0.34), color: roof, groundAo: false });
      b.box(0.68, 0.62, 0.14, { ...toW(0, dy + 0.04, d * 0.34 + 0.46), color: '#89b7c9', emissive: 0.9, groundAo: false });
    }

    // Devanture boisée Victoria Street (Édimbourg)
    if (!isPL && cfg.shopFront) {
      b.box(w + 0.08, 1.92, 0.12, { ...toW(0, 1.32, d * 0.5 + 0.02), color: cfg.shopFront });
      b.box(w + 0.16, 0.18, 0.22, { ...toW(0, 2.28, d * 0.5 + 0.06), color: trim, groundAo: false });
    }

    // Porte avant Meshy + marche + applique lumineuse
    const fzLoc = d * 0.5 + 0.04;
    const doorW = toW(0, 0.20, d * 0.5 + 0.08);
    doorSpots.push({ x: doorW.x, y: baseY + 0.20, z: doorW.z, ry, h: 1.96 });
    b.box(1.36, 0.18, 0.24, { ...toW(0, 2.18, fzLoc + 0.04), color: trim, groundAo: false });
    b.box(1.48, 0.18, 0.56, { ...toW(0, 0.09, fzLoc + 0.24), color: isPL ? '#cfc3b0' : '#aba498' });
    b.box(0.10, 0.10, 0.22, { ...toW(0.76, 1.88, fzLoc + 0.10), color: '#3b424d', groundAo: false });
    b.sphere(0.11, 1, { ...toW(0.76, 1.78, fzLoc + 0.18), color: '#fff0c2', emissive: 1.0, groundAo: false });

    const frontW = toW(0, 0, fzLoc + 1.35);
    glowPools.push({ x: frontW.x, z: frontW.z, s: 4.2 });
    if (triggerId) {
      const trigW = toW(0, 0, fzLoc + 1.25);
      doorTriggers[triggerId] = { id: triggerId, x: trigW.x, z: trigW.z, ry };
    }

    // Croix verte lumineuse de la Pharmacie (Mr Okafor)
    if (pharmacyCross) {
      b.box(0.68, 0.22, 0.14, { ...toW(-w * 0.34, 2.65, fzLoc + 0.14), color: '#2ecc71', emissive: 0.95, groundAo: false });
      b.box(0.22, 0.68, 0.14, { ...toW(-w * 0.34, 2.65, fzLoc + 0.14), color: '#2ecc71', emissive: 0.95, groundAo: false });
    }

    // Lanterne bleue « POLICE » écossaise devant le poste de PC Jones
    if (policeLamp) {
      b.box(0.42, 0.52, 0.36, { ...toW(1.55, 2.38, fzLoc + 0.18), color: '#1d4e89', emissive: 0.85, groundAo: false });
      b.cone(0.32, 0.22, 4, { ...toW(1.55, 2.74, fzLoc + 0.18), ry: ry + Math.PI / 4, color: '#132f54', groundAo: false });
    }

    // Enseigne suspendue
    if (signColor) {
      b.box(0.08, 0.08, 0.75, { ...toW(-w * 0.48, 2.72, fzLoc + 0.28), color: '#3b424d', groundAo: false });
      b.box(0.10, 0.48, 0.58, { ...toW(-w * 0.48, 2.42, fzLoc + 0.42), color: signColor, groundAo: false });
    }

    // Fenêtres détaillées
    const winOffsets = w > 5.2
      ? [[-1.85, 1.65], [1.85, 1.65], [-1.85, 3.20], [0, 3.20], [1.85, 3.20]]
      : [[-1.35, 1.60], [1.35, 1.60], [0, 3.05]];

    const flowerPalette = yellowRoses
      ? ['#f7cf3d', '#f5bc24', '#ffe066', '#f7cf3d']
      : ['#f07178', '#f7c552', '#ff9466', '#c88ce6'];

    winOffsets.forEach(([wx, wy], wi) => {
      if (wy > h + 0.15) return;
      b.box(0.98, 0.98, 0.14, { ...toW(wx, wy, fzLoc), color: trim, groundAo: false });
      b.box(0.78, 0.78, 0.17, { ...toW(wx, wy, fzLoc + 0.03), color: '#89b7c9', emissive: 1.0, groundAo: false });
      b.box(0.78, 0.06, 0.21, { ...toW(wx, wy, fzLoc + 0.04), color: trim, groundAo: false });
      b.box(0.06, 0.78, 0.21, { ...toW(wx, wy, fzLoc + 0.04), color: trim, groundAo: false });
      b.box(1.08, 0.10, 0.26, { ...toW(wx, wy - 0.48, fzLoc + 0.08), color: trim, groundAo: false });
      if (wy < 2.2) {
        b.box(0.76, 0.16, 0.22, { ...toW(wx, wy - 0.38, fzLoc + 0.16), color: '#b0784d', groundAo: false });
        for (let fi = -1; fi <= 1; fi++) {
          b.sphere(0.09, 1, {
            ...toW(wx + fi * 0.22, wy - 0.26, fzLoc + 0.17),
            color: flowerPalette[(wi + fi + 3) % flowerPalette.length],
            groundAo: false,
          });
        }
      }
      if (shutter) {
        b.box(0.26, 0.94, 0.09, { ...toW(wx - 0.63, wy, fzLoc + 0.05), color: shutter, groundAo: false });
        b.box(0.26, 0.94, 0.09, { ...toW(wx + 0.63, wy, fzLoc + 0.05), color: shutter, groundAo: false });
      }
    });

    // Auvent rayé
    if (awning) {
      const stripes = 5;
      const sw = (w - 0.5) / stripes;
      for (let i = 0; i < stripes; i++) {
        const sxLoc = -((stripes - 1) * 0.5) * sw + i * sw;
        b.box(sw + 0.01, 0.14, 1.15, {
          ...toW(sxLoc, 2.38, fzLoc + 0.52),
          rx: 0.24,
          color: awning[i % 2],
          aoBase: 0.94,
          groundAo: false,
        });
      }
    }

    // Horloge du Tolbooth (Édimbourg) vs Horloge astronomique bleue & or du Ratusz (Wrocław)
    if (clock) {
      const cy = 0.38 + h + roofH;
      const spireCol = cfg.gothicSpire ? '#3d8f76' : roof;
      b.box(1.55, cfg.gothicSpire ? 2.0 : 1.55, 1.55, { ...toW(0, cy + 0.56, 0), color: wall, groundAo: false });
      b.cone(1.18, cfg.gothicSpire ? 2.55 : 1.45, 4, { ...toW(0, cy + (cfg.gothicSpire ? 2.75 : 1.85), 0), ry: ry + Math.PI / 4, color: spireCol, groundAo: false });
      b.cyl(0.54, 0.54, 0.12, 16, { ...toW(0, cy + 0.65, 0.80), rx: Math.PI / 2, color: cfg.gothicSpire ? '#1d4e89' : '#fff4d4', emissive: 0.9, groundAo: false });
      if (cfg.gothicSpire) {
        b.cyl(0.32, 0.32, 0.14, 12, { ...toW(0, cy + 0.65, 0.82), rx: Math.PI / 2, color: '#f2c14e', emissive: 1.0, groundAo: false });
      }
      b.box(0.06, 0.28, 0.06, { ...toW(0, cy + 0.75, 0.88), color: '#3a2d24', groundAo: false });
      b.box(0.22, 0.05, 0.06, { ...toW(0.09, cy + 0.65, 0.88), color: '#3a2d24', groundAo: false });
    }

    // Étal de fleurs devant chez Rosa (avec roses jaunes bien visibles !)
    if (flowerStall) {
      const fsW = toW(1.25, 0.34, fzLoc + 0.88);
      b.box(2.1, 0.62, 0.65, { ...fsW, color: '#b88256' });
      const flCols = ['#f7cf3d', '#f07178', '#f7cf3d', '#c88ce6'];
      for (let i = 0; i < 4; i++) {
        const lx = 0.45 + i * 0.48;
        b.cyl(0.18, 0.14, 0.24, 8, { ...toW(lx, 0.74, fzLoc + 0.88), color: '#c96f4d' });
        b.sphere(0.23, 1, { ...toW(lx, 0.96, fzLoc + 0.88), color: flCols[i], groundAo: false });
      }
      colliders.push({ x: fsW.x, z: fsW.z, r: 0.95 });
    }

    // Rosier jaune devant la maison d'Arthur !
    if (yellowRoses) {
      for (const rxOff of [-1.45, 1.45]) {
        b.sphere(0.52, 1, { ...toW(rxOff, 0.46, fzLoc + 0.55), color: '#4d8a4a' });
        for (const [ox, oy, oz] of [[-0.18, 0.72, 0.72], [0.16, 0.78, 0.68], [0.0, 0.58, 0.86]]) {
          b.sphere(0.12, 1, { ...toW(rxOff + ox, oy, fzLoc + oz), color: '#ffd43b', groundAo: false });
        }
      }
    }

    // Terrasse du café
    if (bistro) {
      for (const tx of [-1.3, 1.3]) {
        const tbW = toW(tx, 0.36, fzLoc + 1.40);
        b.cyl(0.08, 0.12, 0.72, 8, { ...tbW, color: '#455166' });
        b.cyl(0.55, 0.55, 0.08, 12, { ...toW(tx, 0.74, fzLoc + 1.40), color: '#fff4e3' });
        b.cyl(0.08, 0.06, 0.11, 8, { ...toW(tx + 0.16, 0.83, fzLoc + 1.35), color: '#e46b52', groundAo: false });
        b.cyl(0.08, 0.06, 0.11, 8, { ...toW(tx - 0.18, 0.83, fzLoc + 1.47), color: '#2a9d8f', groundAo: false });
        colliders.push({ x: tbW.x, z: tbW.z, r: 0.88 });
      }
    }

    // Tables du Bar Mleczny avec assiettes de pierogi fumants (Wrocław)
    if (milkBarTables) {
      for (const tx of [-1.2, 1.2]) {
        const tbW = toW(tx, 0.36, fzLoc + 1.35);
        b.box(1.15, 0.08, 0.72, { ...toW(tx, 0.74, fzLoc + 1.35), color: '#e8cfa6' });
        b.box(0.10, 0.72, 0.62, { ...toW(tx - 0.45, 0.36, fzLoc + 1.35), color: '#8f5d38' });
        b.box(0.10, 0.72, 0.62, { ...toW(tx + 0.45, 0.36, fzLoc + 1.35), color: '#8f5d38' });
        // Assiettes blanches + pierogi dorés !
        b.cyl(0.22, 0.18, 0.04, 10, { ...toW(tx, 0.80, fzLoc + 1.35), color: '#ffffff', groundAo: false });
        b.sphere(0.08, 1, { ...toW(tx - 0.06, 0.85, fzLoc + 1.35), sx: 1.4, sy: 0.6, sz: 0.9, color: '#f5deb3', groundAo: false });
        b.sphere(0.08, 1, { ...toW(tx + 0.07, 0.85, fzLoc + 1.35), sx: 1.4, sy: 0.6, sz: 0.9, color: '#f5deb3', groundAo: false });
        colliders.push({ x: tbW.x, z: tbW.z, r: 0.85 });
      }
    }

    // Présentoir 3D de souvenirs devant chez Fiona (écharpes tartan, bérets, casquettes, boîtes chat)
    if (souvenirRack) {
      const srW = toW(1.45, 0.45, fzLoc + 0.92);
      b.box(1.55, 0.86, 0.58, { ...srW, color: '#9c663c' });
      // Écharpe rouge tartan, béret, casquette bleue & boîte de pâtée posés sur l'étal !
      b.box(0.32, 0.08, 0.38, { ...toW(0.95, 0.93, fzLoc + 0.92), color: '#c43b35', groundAo: false });
      b.cyl(0.16, 0.14, 0.09, 10, { ...toW(1.38, 0.94, fzLoc + 0.92), color: '#2b5998', groundAo: false });
      b.cyl(0.16, 0.12, 0.08, 10, { ...toW(1.75, 0.94, fzLoc + 0.92), color: '#c8322f', groundAo: false });
      b.cyl(0.10, 0.10, 0.14, 8, { ...toW(2.02, 0.95, fzLoc + 0.92), color: '#e6b44c', groundAo: false });
      colliders.push({ x: srW.x, z: srW.z, r: 0.88 });
    }

    // Panier de pains devant la boulangerie
    if (cfg.bakeryStand) {
      const bsW = toW(-1.45, 0.32, fzLoc + 0.74);
      b.box(1.15, 0.58, 0.54, { ...bsW, color: '#b57b4c' });
      b.cyl(0.11, 0.11, 0.55, 8, { ...toW(-1.68, 0.72, fzLoc + 0.74), rx: 0.35, rz: 0.25, color: '#e3a64b', groundAo: false });
      b.cyl(0.11, 0.11, 0.55, 8, { ...toW(-1.45, 0.74, fzLoc + 0.72), rx: 0.28, rz: -0.15, color: '#d9983d', groundAo: false });
      b.sphere(0.18, 1, { ...toW(-1.14, 0.68, fzLoc + 0.74), sx: 1.2, sy: 0.75, sz: 1.0, color: '#e8ad52', groundAo: false });
      colliders.push({ x: bsW.x, z: bsW.z, r: 0.72 });
    }

    // Boîte aux lettres (Royal Mail rouge à Édimbourg, Poczta Polska jaune à Wrocław)
    if (postbox) {
      const pbCol = isPL ? '#edb82b' : '#d6362c';
      const pbW = toW(-1.95, 0.59, fzLoc + 1.05);
      b.cyl(0.29, 0.31, 1.22, 12, { ...pbW, color: pbCol });
      b.sphere(0.30, 1, { ...toW(-1.95, 1.20, fzLoc + 1.05), color: pbCol, groundAo: false });
      b.box(0.24, 0.06, 0.08, { ...toW(-1.95, 0.96, fzLoc + 1.33), color: '#1f1f1f', groundAo: false });
      colliders.push({ x: pbW.x, z: pbW.z, r: 0.44 });
      postboxSpot = { x: pbW.x, z: pbW.z };
      wordSpots.push({ x: pbW.x, z: pbW.z, en: 'the red postbox', pl: 'skrzynka pocztowa', fr: 'la boîte aux lettres', r: 2.3 });
    }

    colliders.push({ x, z, r: Math.max(w, d) * 0.56 });
  }

  if (isPL) {
    // 🇵🇱 WROCŁAW — Kamienice pastel & vives à pignons crénelés + Ratusz gothique + Bar Mleczny + Dworzec
    addHouse({
      x: -13.6, z: -2.8, ry: 0.58,
      w: 4.8, h: 3.6, d: 3.6,
      wall: '#86b9de', roof: '#b54b37', shutter: '#34638a',
      awning: ['#34638a', '#fff7ec'], signColor: '#ffffff',
      steppedGable: true, chimney: true, milkBarTables: true,
    }); // Bar Mleczny « Miś » (cantine populaire aux pierogi !)
    wordSpots.push({ x: -11.2, z: -1.8, en: 'the milk bar', pl: 'bar mleczny', fr: 'le bar mleczny (pierogi)', r: 3.1 });

    addHouse({
      x: -7.8, z: -10.8, ry: 0.24,
      w: 5.0, h: 3.8, d: 3.8,
      wall: '#f28773', roof: '#a84230',
      awning: ['#c94438', '#fff5e6'], signColor: '#f2be4b',
      steppedGable: true, chimney: true, bakeryStand: true, triggerId: 'bakery',
    }); // Piekarnia Tomka (Tom est DEDANS !)

    addHouse({
      x: 0.0, z: -13.4, ry: 0.0,
      w: 6.6, h: 4.7, d: 4.3,
      wall: '#b34b37', trim: '#f5e4cb', roof: '#3d826c', roofH: 2.7, shutter: '#356957',
      steppedGable: true, gothicArches: true, gothicSpire: true, clock: true,
    }); // Ratusz gothique en briques rouges + horloge astronomique !

    addHouse({
      x: 7.8, z: -10.6, ry: -0.24,
      w: 4.8, h: 3.7, d: 3.7,
      wall: '#9fd9b2', roof: '#c4553f',
      awning: ['#e87872', '#fff7ee'], signColor: '#e87872',
      steppedGable: true, flowerStall: true,
    }); // Kwiaciarnia Róży

    addHouse({
      x: 13.6, z: -2.6, ry: -0.58,
      w: 4.9, h: 3.7, d: 3.7,
      wall: '#f7d266', roof: '#a84b38',
      awning: ['#2b5078', '#fff6e8'], signColor: '#2b5078',
      steppedGable: true, bistro: true, triggerId: 'cafe',
    }); // Kawiarnia

    addHouse({
      x: -12.6, z: 7.0, ry: 1.12,
      w: 4.6, h: 3.5, d: 3.5,
      wall: '#eb9da2', roof: '#b34c3a', shutter: '#8c3b42',
      awning: ['#c44536', '#fff6eb'], signColor: '#c44536',
      steppedGable: true, souvenirRack: true,
    }); // Sklep z pamiątkami (boutique de souvenirs)
    wordSpots.push({ x: -10.0, z: 5.8, en: 'the souvenir shop', pl: 'sklep z pamiątkami', fr: 'la boutique de souvenirs', r: 2.8 });

    addHouse({
      x: 12.6, z: 7.0, ry: -1.12,
      w: 4.5, h: 3.5, d: 3.4,
      wall: '#f5b57a', roof: '#b84c39', shutter: '#8f4d28',
      steppedGable: true, postbox: true,
    }); // Poczta Polska
    wordSpots.push({ x: 10.2, z: 5.8, en: 'the post office', pl: 'poczta', fr: 'la poste', r: 2.8 });
  } else {
    // 🇬🇧 ÉDIMBOURG — Pierre de taille écossaise, devantures Victoria Street, toits d'ardoise, colline d'Arthur
    // Colline verdoyante + escalier en pierre menant à la maison d'Arthur (nord-ouest)
    const hillG = new THREE.CylinderGeometry(4.4, 6.2, 0.70, 22);
    b.addGeo(hillG, { x: -16.2, y: 0.31, z: -13.2, color: '#699954', groundAo: false, jitter: 0.015 });
    hillG.dispose();
    for (let st = 0; st < 4; st++) {
      b.box(1.6, 0.18, 0.65, {
        x: -13.1 - st * 0.45,
        y: 0.09 + st * 0.16,
        z: -9.8 - st * 0.45,
        ry: 0.72,
        color: '#a8a296',
      });
    }
    addHouse({
      x: -16.2, z: -13.2, baseY: 0.66, ry: 0.68,
      w: 4.4, h: 3.0, d: 3.4,
      wall: '#dcd2be', trim: '#f2ead9', roof: '#465461', shutter: '#3569a4',
      chimney: true, dormer: true, yellowRoses: true, triggerId: 'arthur',
    }); // Maison d'Arthur sur la colline (volets bleus + rosiers jaunes !)
    wordSpots.push({ x: -13.8, z: -10.8, en: "Arthur's house", pl: 'dom Arthura', fr: 'la maison d’Arthur', r: 3.2 });

    addHouse({
      x: -13.6, z: -2.8, ry: 0.58,
      w: 4.6, h: 3.4, d: 3.5,
      wall: '#dfd6c5', shopFront: '#287271', roof: '#475460',
      awning: ['#287271', '#f7f3eb'], signColor: '#2ecc71',
      chimney: true, dormer: true, pharmacyCross: true,
    }); // Pharmacie de Mr Okafor (croix verte lumineuse !)
    wordSpots.push({ x: -11.0, z: -1.8, en: 'the pharmacy', pl: 'apteka', fr: 'la pharmacie', r: 2.9 });

    addHouse({
      x: -7.8, z: -10.8, ry: 0.24,
      w: 5.0, h: 3.5, d: 3.8,
      wall: '#e6ddcb', shopFront: '#a8382f', roof: '#46525e',
      awning: ['#b83e32', '#fff5e6'], signColor: '#e8a84c',
      chimney: true, dormer: true, bakeryStand: true, triggerId: 'bakery',
    }); // Boulangerie Chez Tom (Tom est DEDANS !)

    addHouse({
      x: 0.0, z: -13.4, ry: 0.0,
      w: 6.2, h: 4.3, d: 4.2,
      wall: '#dcd3c0', roof: '#424e59', roofH: 2.5, shutter: '#506070',
      clock: true, policeLamp: true,
    }); // Mairie / Tolbooth & Poste de Police (PC Jones)

    addHouse({
      x: 7.8, z: -10.6, ry: -0.24,
      w: 4.8, h: 3.4, d: 3.7,
      wall: '#e3dac8', shopFront: '#2f684e', roof: '#4b5966',
      awning: ['#39785b', '#fff7ee'], signColor: '#f2cb46',
      dormer: true, flowerStall: true,
    }); // Fleuriste Rosa

    addHouse({
      x: 13.6, z: -2.6, ry: -0.58,
      w: 4.9, h: 3.4, d: 3.7,
      wall: '#e6ddcc', shopFront: '#2b4c6e', roof: '#465461',
      awning: ['#2b4c6e', '#fff6e8'], signColor: '#e3b24c',
      dormer: true, bistro: true, triggerId: 'cafe',
    }); // Café Le Petit Matin

    addHouse({
      x: -12.6, z: 7.0, ry: 1.12,
      w: 4.6, h: 3.2, d: 3.5,
      wall: '#ded4c1', shopFront: '#b8352c', roof: '#4a5763',
      awning: ['#b8352c', '#f7e4b4'], signColor: '#d99b38',
      dormer: true, souvenirRack: true,
    }); // Boutique de Souvenirs (Fiona dehors devant son étal !)
    wordSpots.push({ x: -10.0, z: 5.8, en: 'the souvenir shop', pl: 'sklep z pamiątkami', fr: 'la boutique de souvenirs', r: 2.8 });

    addHouse({
      x: 12.6, z: 7.0, ry: -1.12,
      w: 4.5, h: 3.2, d: 3.4,
      wall: '#dfd6c3', shopFront: '#c4862d', roof: '#4a5763', shutter: '#4f6478',
      postbox: true,
    }); // Post Office (Mrs Brodie dehors + boîte rouge Royal Mail)
    wordSpots.push({ x: 10.2, z: 5.8, en: 'the post office', pl: 'poczta', fr: 'la poste', r: 2.8 });
  }

  // Charrette de pommes de Sam / Szymon au sud-ouest de la place
  const cartX = -8.4, cartZ = 10.6;
  b.box(1.55, 0.58, 0.85, { x: cartX, y: 0.48, z: cartZ, ry: 0.45, color: '#a86e40' });
  b.cyl(0.28, 0.28, 0.10, 10, { x: cartX - 0.4, y: 0.28, z: cartZ + 0.42, rx: Math.PI / 2, ry: 0.45, color: '#5c3d28' });
  b.cyl(0.28, 0.28, 0.10, 10, { x: cartX + 0.4, y: 0.28, z: cartZ - 0.42, rx: Math.PI / 2, ry: 0.45, color: '#5c3d28' });
  for (let ai = 0; ai < 6; ai++) {
    b.sphere(0.11, 1, {
      x: cartX - 0.35 + (ai % 3) * 0.35,
      y: 0.84,
      z: cartZ - 0.12 + Math.floor(ai / 3) * 0.24,
      color: ai % 2 === 0 ? '#d94136' : '#85bd4b',
      groundAo: false,
    });
  }
  colliders.push({ x: cartX, z: cartZ, r: 0.92 });
  wordSpots.push({ x: cartX, z: cartZ, en: 'a market stall', pl: 'stragan z jabłkami', fr: 'un étal de pommes', r: 2.4 });

  // 6 petits Krasnale en bronze à collectionner librement dans Wrocław !
  const krasnaleSpots = isPL
    ? [
        { x: -2.4, z: -1.2, name: 'Życzliwek (le Bienveillant)' },
        { x:  2.4, z: -1.2, name: 'Chrapek (le Dormeur)' },
        { x:  0.0, z:  1.4, name: 'turysta (le Voyageur)' },
        { x: -6.4, z: -6.2, name: 'Piekarz (le Boulanger)' },
        { x:  6.5, z: -6.0, name: 'Kwiaciarz (le Fleuriste)' },
        { x:  9.2, z: -0.4, name: 'Kawosz (l’Amateur de café)' },
      ]
    : [];
  for (const kr of krasnaleSpots) {
    const gy = getGroundY(kr.x, kr.z);
    b.cyl(0.14, 0.16, 0.24, 8, { x: kr.x, y: gy + 0.12, z: kr.z, color: '#8f6b47', groundAo: false });
    b.sphere(0.13, 1, { x: kr.x, y: gy + 0.31, z: kr.z, color: '#9e7850', groundAo: false });
    b.cone(0.15, 0.28, 6, { x: kr.x, y: gy + 0.53, z: kr.z, color: '#7a593a', groundAo: false });
  }
  if (isPL) {
    wordSpots.push({ x: 0.0, z: 1.4, en: 'a bronze dwarf', pl: 'krasnal', fr: 'un lutin de bronze (touche-les !)', r: 2.0 });
  }

  // ---------------------------------------------------------------------------
  // 4. BANCS, PANNEAUX D'AFFICHES, LAMPADAIRES DISTINCTIFS & GUIRLANDES
  // ---------------------------------------------------------------------------
  const benches = [
    [-4.8, 2.2, 0.55],
    [4.8, 2.2, -0.55],
    [0.0, -5.8, 0.0],
  ];
  for (const [bx, bz, bry] of benches) {
    const cos = Math.cos(bry), sin = Math.sin(bry);
    const toW = (lx, ly, lz) => ({ x: bx + lx * cos + lz * sin, y: 0.072 + ly, z: bz - lx * sin + lz * cos, ry: bry });
    b.box(1.75, 0.12, 0.55, { ...toW(0, 0.42, 0), color: '#b57b4c' });
    b.box(1.75, 0.42, 0.10, { ...toW(0, 0.70, -0.24), rx: -0.15, color: '#a86e40' });
    b.box(0.12, 0.42, 0.48, { ...toW(-0.72, 0.21, 0), color: '#474f59' });
    b.box(0.12, 0.42, 0.48, { ...toW(0.72, 0.21, 0), color: '#474f59' });
    colliders.push({ x: bx, z: bz, r: 0.95 });
    shadowSpots.push({ x: bx, z: bz, sx: 2.1, sz: 1.0 });
    benchSpots.push({ x: bx, z: bz, ry: bry });
    wordSpots.push({ x: bx, z: bz, en: 'a bench', pl: 'ławka', fr: 'un banc', r: 2.1 });
  }

  // 3 poteaux d'affichage à Édimbourg pour les affiches « Lost dog · Biscuit » du Chapitre 2
  const posterSpots = [
    { x: 8.8,  z: 4.8,  ry: -0.8, label: 'la poste' },
    { x: 10.2, z: -0.2, ry: -0.5, label: 'le café' },
    { x: -2.6, z: -3.5, ry: 0.3,  label: 'la fontaine' },
  ];
  if (!isPL) {
    for (const ps of posterSpots) {
      const gy = getGroundY(ps.x, ps.z);
      b.cyl(0.05, 0.06, 1.65, 8, { x: ps.x, y: gy + 0.82, z: ps.z, color: '#4b382a' });
      b.box(0.62, 0.72, 0.08, { x: ps.x, y: gy + 1.38, z: ps.z, ry: ps.ry, color: '#7d5638', groundAo: false });
    }
  }

  wordSpots.push({ x: -7.1, z: -8.3, en: 'the bakery', pl: 'piekarnia', fr: 'la boulangerie', r: 2.8 });
  wordSpots.push({ x:  7.2, z: -8.0, en: 'the flower shop', pl: 'kwiaciarnia', fr: 'la fleuriste', r: 2.8 });
  wordSpots.push({ x: 11.2, z: -1.4, en: 'the café', pl: 'kawiarnia', fr: 'le café', r: 2.8 });
  wordSpots.push({ x:  0.0, z: -10.2, en: 'the town hall', pl: 'ratusz', fr: isPL ? 'le ratusz (mairie)' : 'la mairie & police', r: 3.2 });

  // Lampadaires : fonte noire victorienne carrée à Édimbourg vs lanternes à gaz vert wagon à Wrocław !
  const lamps = [
    [-6.6, -4.8], [6.6, -4.8],
    [-8.6, 2.8], [8.6, 2.8],
    [-3.4, 9.6], [3.4, 9.6],
  ];
  const lampCol = isPL ? '#2c4a3e' : '#2b3038';
  for (const [lx, lz] of lamps) {
    const gy = getGroundY(lx, lz);
    b.cyl(0.12, 0.18, 0.36, 8, { x: lx, y: gy + 0.18, z: lz, color: lampCol });
    b.cyl(0.06, 0.08, 2.75, 8, { x: lx, y: gy + 1.55, z: lz, color: lampCol });
    if (isPL) {
      b.cyl(0.26, 0.16, 0.42, 6, { x: lx, y: gy + 3.12, z: lz, color: '#ffeaa3', emissive: 1.0, groundAo: false });
      b.cone(0.32, 0.28, 6, { x: lx, y: gy + 3.46, z: lz, color: lampCol, groundAo: false });
    } else {
      b.box(0.36, 0.44, 0.36, { x: lx, y: gy + 3.14, z: lz, color: '#fff1c9', emissive: 1.0, groundAo: false });
      b.cone(0.34, 0.24, 4, { x: lx, y: gy + 3.48, z: lz, ry: Math.PI / 4, color: lampCol, groundAo: false });
    }
    colliders.push({ x: lx, z: lz, r: 0.32 });
    shadowSpots.push({ x: lx, z: lz, sx: 0.85, sz: 0.85 });
    glowPools.push({ x: lx, z: lz, s: 4.8 });
  }

  // Guirlandes lumineuses
  const stringPairs = [
    [lamps[0], lamps[2]],
    [lamps[1], lamps[3]],
    [lamps[0], lamps[1]],
  ];
  const flagCols = isPL
    ? ['#e45c48', '#f5cb5c', '#4ea88f', '#ffffff', '#e88da0']
    : ['#2b5f9e', '#ffffff', '#c84337', '#e8b44c', '#3d7a5a'];
  let flagIdx = 0;
  for (const [a, c] of stringPairs) {
    const pts = [];
    const segs = 10;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      pts.push(new THREE.Vector3(
        a[0] + (c[0] - a[0]) * t,
        3.22 - Math.sin(t * Math.PI) * 0.52,
        a[1] + (c[1] - a[1]) * t
      ));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const ropeGeo = new THREE.TubeGeometry(curve, 14, 0.022, 5, false);
    b.addGeo(ropeGeo, { color: lampCol, groundAo: false, jitter: 0 });
    ropeGeo.dispose();

    const bulbs = 7;
    const ang = Math.atan2(c[0] - a[0], c[1] - a[1]);
    for (let i = 1; i < bulbs; i++) {
      const t = i / bulbs;
      const p = curve.getPoint(t);
      b.sphere(0.08, 1, { x: p.x, y: p.y - 0.05, z: p.z, color: '#ffe8a8', emissive: 1.0, groundAo: false });
      b.cone(0.15, 0.26, 4, {
        x: p.x, y: p.y - 0.22, z: p.z,
        rx: Math.PI, ry: ang,
        color: flagCols[flagIdx++ % flagCols.length],
        groundAo: false,
      });
    }
  }

  // Compile TOUT le décor statique en 1 SEUL draw call !
  const staticGeo = b.build();
  const staticMat = createClayMaterial({ useVertexColor: true });
  const staticMesh = new THREE.Mesh(staticGeo, staticMat);
  staticMesh.frustumCulled = false;
  group.add(staticMesh);

  // ---------------------------------------------------------------------------
  // 4B. OBJETS NARRATIFS DYNAMIQUES (1 seul petit mesh fusionné par état, 0 coût superflu)
  // ---------------------------------------------------------------------------
  const propMat = createClayMaterial({ useVertexColor: true });

  // A) Lunettes rouges de Leo sous son banc (-4.8, 2.2) pour le Chapitre 2 d'Édimbourg !
  const glassesB = createStaticBuilder();
  glassesB.box(0.28, 0.04, 0.12, { x: 0, y: 0.03, z: 0, color: '#d92b2b', groundAo: false });
  glassesB.cyl(0.065, 0.065, 0.03, 8, { x: -0.08, y: 0.03, z: 0.04, color: '#e63939', groundAo: false });
  glassesB.cyl(0.065, 0.065, 0.03, 8, { x:  0.08, y: 0.03, z: 0.04, color: '#e63939', groundAo: false });
  const leoGlassesMesh = new THREE.Mesh(glassesB.build(), propMat);
  leoGlassesMesh.position.set(-4.65, getGroundY(-4.65, 2.35), 2.35);
  leoGlassesMesh.visible = false;
  group.add(leoGlassesMesh);

  // B) Les 3 affiches blanches « LOST DOG · Biscuit » collées au Chapitre 2
  const posterMeshes = posterSpots.map((ps) => {
    const pb = createStaticBuilder();
    pb.box(0.46, 0.56, 0.03, { x: 0, y: 0, z: 0.05, color: '#fffdf7', groundAo: false });
    pb.box(0.34, 0.10, 0.04, { x: 0, y: 0.18, z: 0.055, color: '#d9453a', groundAo: false });
    pb.sphere(0.09, 1, { x: 0, y: -0.02, z: 0.06, color: '#f2eee6', groundAo: false });
    const pm = new THREE.Mesh(pb.build(), propMat);
    pm.position.set(ps.x, getGroundY(ps.x, ps.z) + 1.38, ps.z);
    pm.rotation.y = ps.ry;
    pm.visible = false;
    group.add(pm);
    return pm;
  });
  function setPosterStuck(idx, stuck) {
    if (posterMeshes[idx]) posterMeshes[idx].visible = !!stuck;
  }

  // C) Guichet des Objets Trouvés + LES 4 VALISES EN 3D devant le Ratusz de Wrocław (Jour 2 !)
  const lostSuitcasesB = createStaticBuilder();
  // Table du guichet
  lostSuitcasesB.box(2.8, 0.72, 0.85, { x: 0, y: 0.36, z: 0, color: '#8f5d38' });
  lostSuitcasesB.box(2.92, 0.08, 0.96, { x: 0, y: 0.74, z: 0, color: '#f5e6cc', groundAo: false });
  // 1. Petite valise bleue (gauche)
  lostSuitcasesB.box(0.38, 0.28, 0.20, { x: -1.02, y: 0.92, z: 0.05, ry: 0.15, color: '#2f6bb0', groundAo: false });
  // 2. Grande valise bleue (centre-gauche)
  lostSuitcasesB.box(0.58, 0.46, 0.26, { x: -0.38, y: 1.01, z: -0.02, ry: -0.08, color: '#2b5998', groundAo: false });
  // 3. Grande valise rouge #1 avec étiquette blanche (2·1·3)
  lostSuitcasesB.box(0.60, 0.48, 0.26, { x: 0.34, y: 1.02, z: 0.04, ry: 0.08, color: '#d6362c', groundAo: false });
  lostSuitcasesB.box(0.16, 0.10, 0.04, { x: 0.48, y: 1.24, z: 0.16, color: '#fffdf5', groundAo: false });
  // 4. Grande valise rouge #2 avec étiquette blanche (3·1·2 — la tienne !)
  lostSuitcasesB.box(0.60, 0.48, 0.26, { x: 1.02, y: 1.02, z: -0.02, ry: -0.12, color: '#cc2f26', groundAo: false });
  lostSuitcasesB.box(0.16, 0.10, 0.04, { x: 1.15, y: 1.24, z: 0.10, color: '#ffe599', groundAo: false });
  const lostSuitcasesMesh = new THREE.Mesh(lostSuitcasesB.build(), propMat);
  lostSuitcasesMesh.position.set(0.0, getGroundY(0, -9.5), -9.5);
  lostSuitcasesMesh.visible = false;
  group.add(lostSuitcasesMesh);

  // ---------------------------------------------------------------------------
  // 5. ARBRES MULTI-BOULES & FLEURS INSTANCIÉS
  // ---------------------------------------------------------------------------
  const treePositions = [
    [-19.5, -7.5, 1.15], [-10.5, -17.5, 1.10], [-4.8, -18.5, 1.25], [5.4, -18.4, 1.18],
    [13.8, -16.2, 1.10], [19.2, -9.8, 1.22], [-19.6, 2.8, 1.08], [-17.4, 10.8, 1.15],
    [-11.8, 14.8, 1.05], [11.8, 14.5, 1.12], [17.5, 10.6, 1.18], [19.8, 3.0, 1.06],
    [-21.5, -3.5, 1.25], [21.5, -3.5, 1.20], [-22.0, -15.0, 1.32], [22.0, -14.0, 1.28],
    [-15.5, 16.5, 1.15], [15.5, 16.5, 1.10],
  ];

  const trunkGeo = ensureClayAttributes(new THREE.CylinderGeometry(0.17, 0.29, 1.70, 8, 1), 0.92, 0.0);
  trunkGeo.translate(0, 0.85, 0);
  const trunkMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#8f5e3c' });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
  trunks.frustumCulled = false;

  const canB = createStaticBuilder();
  canB.sphere(1.08, 1, { x: 0.0,   y: 2.38, z: 0.0,   color: '#ffffff', groundAo: false });
  canB.sphere(0.86, 1, { x: -0.68, y: 2.02, z: 0.25,  color: '#f0f5ea', groundAo: false, aoBase: 0.90 });
  canB.sphere(0.84, 1, { x: 0.66,  y: 2.06, z: -0.20, color: '#f2f7ec', groundAo: false, aoBase: 0.92 });
  canB.sphere(0.78, 1, { x: 0.05,  y: 2.86, z: 0.12,  color: '#ffffff', groundAo: false, aoBase: 1.05 });
  const canopyGeo = canB.build();
  const canopyMat = createClayMaterial({ instanced: true, wind: true, useVertexColor: true, color: '#ffffff' });
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treePositions.length);
  canopies.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  const leafPalette = isPL
    ? ['#68b058', '#82c464', '#5ba152', '#e0a248', '#78ba62', '#d48244']
    : ['#4f8c52', '#5f9e5c', '#457d4b', '#70a862', '#8f7045', '#589456'];

  treePositions.forEach(([tx, tz, sc], i) => {
    dummy.position.set(tx, getGroundY(tx, tz), tz);
    dummy.rotation.set(0, (i * 1.7) % (Math.PI * 2), 0);
    dummy.scale.set(sc, sc * (0.94 + (i % 3) * 0.06), sc);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    canopies.setMatrixAt(i, dummy.matrix);
    cTmp.set(leafPalette[i % leafPalette.length]);
    canopies.setColorAt(i, cTmp);
    colliders.push({ x: tx, z: tz, r: 0.55 * sc });
    shadowSpots.push({ x: tx, z: tz, sx: 2.8 * sc, sz: 2.8 * sc });
  });
  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
  group.add(trunks, canopies);

  // Touffes de bruyère écossaise violette (Édimbourg) vs massifs fleuris colorés (Wrocław)
  const flowerCount = 48;
  const bushGeo = ensureClayAttributes(new THREE.IcosahedronGeometry(0.32, 1), 0.96, 0.0, true);
  bushGeo.translate(0, 0.24, 0);
  const bushMat = createClayMaterial({ instanced: true, wind: true, useVertexColor: false, color: '#ffffff' });
  const bushes = new THREE.InstancedMesh(bushGeo, bushMat, flowerCount);
  bushes.frustumCulled = false;
  const flowerCols = isPL
    ? ['#f28482', '#f6bd60', '#84a59d', '#f5cac3', '#90be6d', '#e9c46a', '#c996e3']
    : ['#9b6bb5', '#7e52a0', '#b584e6', '#6c9c74', '#d49bc4', '#7ca16e', '#ffd43b'];

  for (let i = 0; i < flowerCount; i++) {
    const a = (i / flowerCount) * Math.PI * 2 + 0.17;
    const rad = 15.2 + ((i * 37) % 10) * 0.65;
    let fx2 = Math.cos(a) * rad;
    let fz2 = -1.5 + Math.sin(a) * rad;
    if (Math.abs(fx2) < 11.2 && fz2 > 14.5) fz2 = 14.2;
    const s = 0.72 + ((i * 13) % 7) * 0.12;
    dummy.position.set(fx2, getGroundY(fx2, fz2), fz2);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(s * 1.15, s * 0.85, s * 1.15);
    dummy.updateMatrix();
    bushes.setMatrixAt(i, dummy.matrix);
    cTmp.set(flowerCols[i % flowerCols.length]);
    bushes.setColorAt(i, cTmp);
  }
  bushes.instanceMatrix.needsUpdate = true;
  if (bushes.instanceColor) bushes.instanceColor.needsUpdate = true;
  group.add(bushes);

  // ---------------------------------------------------------------------------
  // 6. ATMOSPHÈRE VIVANTE (Fumée, Lucioles, Oiseaux, Jet d'eau, Pigeons)
  // ---------------------------------------------------------------------------
  const puffCount = 10;
  const puffGeo = ensureClayAttributes(new THREE.IcosahedronGeometry(0.24, 1), 1.0, 0.0);
  const puffMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#fff8ef' });
  const puffs = new THREE.InstancedMesh(puffGeo, puffMat, puffCount);
  puffs.frustumCulled = false;
  group.add(puffs);

  const chimX = -7.8 + 1.4 * Math.cos(0.24) - 0.57 * Math.sin(0.24);
  const chimZ = -10.8 - 1.4 * Math.sin(0.24) - 0.57 * Math.cos(0.24);
  const chimY = 6.55;

  const moteCount = 16;
  const moteGeo = ensureClayAttributes(new THREE.IcosahedronGeometry(0.065, 0), 1.0, 1.0);
  const moteMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#fff1b5' });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  motes.frustumCulled = false;
  group.add(motes);

  const birdB = createStaticBuilder();
  birdB.box(0.32, 0.04, 0.12, { x: -0.14, y: 0.02, z: 0, rz: 0.28, color: '#fff8ec', groundAo: false });
  birdB.box(0.32, 0.04, 0.12, { x:  0.14, y: 0.02, z: 0, rz: -0.28, color: '#fff8ec', groundAo: false });
  const birdGeo = birdB.build();
  const birdMat = createClayMaterial({ instanced: true, useVertexColor: true, color: '#ffffff' });
  const birdCount = 5;
  const birds = new THREE.InstancedMesh(birdGeo, birdMat, birdCount);
  birds.frustumCulled = false;
  group.add(birds);

  const dropCount = 8;
  const dropGeo = ensureClayAttributes(new THREE.IcosahedronGeometry(0.075, 0), 1.0, 0.35);
  const dropMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#c4f1fc' });
  const drops = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
  drops.frustumCulled = false;
  group.add(drops);

  const pigB = createStaticBuilder();
  pigB.sphere(0.12, 1, { y: 0.14, sx: 0.85, sy: 0.85, sz: 1.25, color: '#8f9aa6', groundAo: false });
  pigB.sphere(0.075, 1, { y: 0.24, z: 0.11, color: '#7a8796', groundAo: false });
  pigB.cone(0.03, 0.08, 4, { y: 0.23, z: 0.19, rx: Math.PI / 2, color: '#e8a848', groundAo: false });
  const pigGeo = pigB.build();
  const pigMat = createClayMaterial({ instanced: true, useVertexColor: true, color: '#ffffff' });
  const pigeonData = [
    { x: -1.8, z: 3.1, a: 0.4 }, { x: -1.2, z: 3.5, a: 2.2 },
    { x:  2.2, z: 2.6, a: 1.1 }, { x:  2.7, z: 2.1, a: 4.1 },
    { x: -3.6, z: -4.4, a: 0.8 }, { x: 3.4, z: -4.4, a: 3.5 },
  ];
  const pigeons = new THREE.InstancedMesh(pigGeo, pigMat, pigeonData.length);
  pigeons.frustumCulled = false;
  group.add(pigeons);

  function updateAtmosphere(time) {
    for (let i = 0; i < pigeonData.length; i++) {
      const pg = pigeonData[i];
      const peck = Math.max(0, Math.sin(time * 3.8 + i * 2.1) - 0.55) * 1.4;
      const hop = Math.max(0, Math.sin(time * 1.3 + i * 3.0) - 0.88) * 0.6;
      const gy = getGroundY(pg.x, pg.z);
      dummy.position.set(pg.x + Math.sin(time * 0.35 + i) * 0.22, gy + hop, pg.z + Math.cos(time * 0.3 + i) * 0.22);
      dummy.rotation.set(peck * 0.55, pg.a + Math.sin(time * 0.4 + i) * 0.8, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      pigeons.setMatrixAt(i, dummy.matrix);
    }
    pigeons.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < birdCount; i++) {
      const a = time * (0.22 + i * 0.025) + i * 1.25;
      const rad = 9.5 + (i % 3) * 2.8;
      dummy.position.set(Math.cos(a) * rad, 7.6 + Math.sin(time * 1.4 + i * 2.0) * 0.65 + (i % 2) * 1.1, -7.5 + Math.sin(a) * rad * 0.55);
      dummy.rotation.set(0, -a, Math.sin(time * 6.5 + i * 1.7) * 0.18);
      dummy.scale.setScalar(0.9 + (i % 2) * 0.25);
      dummy.updateMatrix();
      birds.setMatrixAt(i, dummy.matrix);
    }
    birds.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < dropCount; i++) {
      const p = (time * 1.15 + i / dropCount) % 1;
      const a = i * (Math.PI * 2 / dropCount) + time * 0.3;
      const r = p * 1.15;
      const y = 2.38 + p * 0.95 - p * p * 2.65;
      dummy.position.set(Math.cos(a) * r, Math.max(0.66, y), -1.2 + Math.sin(a) * r);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(Math.sin(p * Math.PI) * 0.95 + 0.15);
      dummy.updateMatrix();
      drops.setMatrixAt(i, dummy.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < puffCount; i++) {
      const p = (time * 0.22 + i / puffCount) % 1;
      const sc = Math.sin(p * Math.PI) * (0.65 + p * 0.9);
      dummy.position.set(
        chimX + Math.sin(time * 0.9 + i) * 0.18 + p * 0.75,
        chimY + p * 3.1,
        chimZ + Math.cos(time * 0.7 + i) * 0.14 - p * 0.3
      );
      dummy.rotation.set(p * 1.2, p * 1.5, 0);
      dummy.scale.setScalar(Math.max(0.001, sc));
      dummy.updateMatrix();
      puffs.setMatrixAt(i, dummy.matrix);
    }
    puffs.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < moteCount; i++) {
      const a = i * 1.37 + time * (0.16 + (i % 4) * 0.04);
      const rad = 2.8 + (i % 5) * 2.3;
      dummy.position.set(
        Math.cos(a) * rad,
        0.95 + Math.sin(time * 1.3 + i * 2.1) * 0.55 + (i % 3) * 0.45,
        -1.5 + Math.sin(a * 0.8) * rad
      );
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(0.75 + Math.sin(time * 3.2 + i) * 0.35);
      dummy.updateMatrix();
      motes.setMatrixAt(i, dummy.matrix);
    }
    motes.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < cloudData.length; i++) {
      const cl = cloudData[i];
      const cx = ((cl.x + time * cl.spd + 42) % 84) - 42;
      dummy.position.set(cx, cl.y, cl.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(cl.s);
      dummy.updateMatrix();
      clouds.setMatrixAt(i, dummy.matrix);
    }
    clouds.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------------------
  // 7. OMBRES DE CONTACT + HALOS DORÉS NOCTURNES (2 draw calls)
  // ---------------------------------------------------------------------------
  const blobGeo = new THREE.PlaneGeometry(1, 1);
  blobGeo.rotateX(-Math.PI / 2);
  const blobMat = createBlobShadowMaterial();
  const shadows = new THREE.InstancedMesh(blobGeo, blobMat, shadowSpots.length);
  shadows.frustumCulled = false;

  shadowSpots.forEach((s, i) => {
    const y = s.z < -900 ? -50 : getGroundY(s.x, s.z) + 0.012;
    dummy.position.set(s.x, y, s.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(s.sx, 1, s.sz);
    dummy.updateMatrix();
    shadows.setMatrixAt(i, dummy.matrix);
  });
  shadows.instanceMatrix.needsUpdate = true;
  group.add(shadows);

  const glowMat = createGlowPoolMaterial();
  const glows = new THREE.InstancedMesh(blobGeo, glowMat, glowPools.length);
  glows.frustumCulled = false;
  glowPools.forEach((g, i) => {
    dummy.position.set(g.x, getGroundY(g.x, g.z) + 0.018, g.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(g.s, 1, g.s);
    dummy.updateMatrix();
    glows.setMatrixAt(i, dummy.matrix);
  });
  glows.instanceMatrix.needsUpdate = true;
  group.add(glows);

  function setDynamicShadow(slot, x, z, scale = 1.0) {
    if (slot < 0 || slot >= DYN_SHADOW_COUNT) return;
    if (scale <= 0.01) {
      dummy.position.set(0, -50, 0);
      dummy.scale.setScalar(0.001);
    } else {
      dummy.position.set(x, getGroundY(x, z) + 0.012, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(scale, 1, scale);
    }
    dummy.updateMatrix();
    shadows.setMatrixAt(slot, dummy.matrix);
  }

  function flushShadows() {
    shadows.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------------------
  // 8. PIÈCES D'OR COLLECTIBLES + REPÈRES DE QUÊTE DYNAMIQUES (2 draw calls)
  // ---------------------------------------------------------------------------
  const coinSpots = [
    { x: -2.2, z: 4.4, got: false },
    { x: 2.5,  z: 3.8, got: false },
    { x: -5.6, z: -2.4, got: false },
    { x: 5.8,  z: -2.6, got: false },
    { x: 0.0,  z: -8.0, got: false },
    { x: -8.2, z: 5.6, got: false },
    { x: 8.2,  z: 5.4, got: false },
    { x: 0.0,  z: 11.4, got: false },
  ];
  const coinGeo = ensureClayAttributes(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 12, 1), 1.0, 0.35);
  coinGeo.rotateX(Math.PI / 2);
  const coinMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#f7c548' });
  const coinMesh = new THREE.InstancedMesh(coinGeo, coinMat, coinSpots.length);
  coinMesh.frustumCulled = false;
  group.add(coinMesh);

  let coinsVisible = true;
  function setCoinsVisible(vis) {
    coinsVisible = vis;
    coinMesh.visible = vis;
  }

  function setCollectedCoins(indices) {
    for (const idx of indices) {
      if (coinSpots[idx]) coinSpots[idx].got = true;
    }
  }

  function updateCoins(time, px, pz, onCollect) {
    if (!coinsVisible) return;
    for (let i = 0; i < coinSpots.length; i++) {
      const c = coinSpots[i];
      if (!c.got) {
        const dx = px - c.x;
        const dz = pz - c.z;
        if (dx * dx + dz * dz < 0.88 * 0.88) {
          c.got = true;
          if (onCollect) onCollect(i);
        }
      }
      if (c.got) {
        dummy.position.set(0, -20, 0);
        dummy.scale.setScalar(0.001);
      } else {
        const gy = getGroundY(c.x, c.z);
        dummy.position.set(c.x, gy + 0.42 + Math.sin(time * 3.4 + i) * 0.10, c.z);
        dummy.rotation.set(0, time * 2.2 + i, 0);
        dummy.scale.setScalar(1);
      }
      dummy.updateMatrix();
      coinMesh.setMatrixAt(i, dummy.matrix);
    }
    coinMesh.instanceMatrix.needsUpdate = true;
  }

  // Repères flottants orange vif au-dessus des objectifs actifs de l'histoire (jusqu'à 8 cibles, 1 draw call)
  const MAX_MARKERS = 8;
  const markerGeo = ensureClayAttributes(new THREE.OctahedronGeometry(0.20, 0), 1.0, 0.72);
  const markerMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#ff7442' });
  const markerMesh = new THREE.InstancedMesh(markerGeo, markerMat, MAX_MARKERS);
  markerMesh.frustumCulled = false;
  group.add(markerMesh);

  function updateTargetMarkers(time, targets) {
    for (let i = 0; i < MAX_MARKERS; i++) {
      const t = targets && targets[i];
      if (!t) {
        dummy.position.set(0, -30, 0);
        dummy.scale.setScalar(0.001);
      } else {
        const gy = t.y != null ? t.y : getGroundY(t.x, t.z);
        dummy.position.set(t.x, gy + (t.h || 2.25) + Math.sin(time * 4.2 + i) * 0.14, t.z);
        dummy.rotation.set(0, time * 2.1 + i, 0);
        dummy.scale.setScalar(t.scale || 1.15);
      }
      dummy.updateMatrix();
      markerMesh.setMatrixAt(i, dummy.matrix);
    }
    markerMesh.instanceMatrix.needsUpdate = true;
  }

  return {
    group,
    colliders,
    doorSpots,
    doorTriggers,
    postboxSpot,
    posterSpots,
    setPosterStuck,
    leoGlassesMesh,
    lostSuitcasesMesh,
    krasnaleSpots,
    benchSpots,
    wordSpots,
    skyMesh,
    getGroundY,
    setCoinsVisible,
    setCollectedCoins,
    updateAtmosphere,
    updateCoins,
    updateTargetMarkers,
    setDynamicShadow,
    flushShadows,
  };
}
