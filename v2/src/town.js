import * as THREE from 'three';
import { createStaticBuilder, ensureClayAttributes } from './geo.js?v=12';
import {
  createClayMaterial,
  createSkyMaterial,
  createWaterMaterial,
  createBlobShadowMaterial,
  createGlowPoolMaterial,
} from './shaders.js?v=12';

/**
 * Construit toute la petite ville de Chatterville (version enrichie, toujours ultra-rapide) :
 * - 1 dôme de ciel dégradé (soleil/lune + étoiles)
 * - 1 InstancedMesh de nuages doux qui dérivent
 * - 1 SEUL mesh statique fusionné (sol, collines, place pavée, 6 bâtiments détaillés
 *   avec volets/croisillons/jardinières/enseignes, guirlandes lumineuses, bancs, lampadaires, fontaine)
 * - 1 InstancedMesh de troncs + 1 InstancedMesh de feuillages multi-boules (balancement GPU)
 * - 1 InstancedMesh de buissons/fleurs
 * - 1 InstancedMesh de fumée douce de la boulangerie
 * - 1 InstancedMesh d'ombres de contact
 * - 1 InstancedMesh de halos dorés au sol (crépuscule / soir, remplace 10 PointLights !)
 * - 1 mesh d'eau animée pour la fontaine
 *
 * Total décor complet : ~10 draw calls !
 */
/**
 * Hauteur exacte du sol en (x, z) pour que pieds, chat, ombres, halos et décors
 * soient toujours parfaitement posés (ni enfoncés dans la place, ni flottants sur l'herbe).
 */
export function getGroundY(x, z) {
  const df = Math.hypot(x, z + 1.2);
  if (df < 4.05) return 0.09;
  const dp = Math.hypot(x, z + 1.5);
  if (dp < 12.35) return 0.072;
  if (dp < 12.95) return 0.05;
  if (Math.abs(x) < 2.25 && z > 7.4 && z < 21.6) return 0.06;
  return 0.0;
}

export function buildTown(scene, city = 'en') {
  const isPL = city === 'pl';
  const group = new THREE.Group();
  scene.add(group);
  const b = createStaticBuilder();
  const colliders = [];
  const shadowSpots = [];
  const glowPools = []; // { x, z, s } — halos dorés au sol la nuit
  const doorSpots = []; // { x, y, z, ry, h } — portes Meshy instanciées (1 draw call)
  const benchSpots = []; // { x, z, ry } — bancs où s'asseoir
  const wordSpots = []; // { x, z, en, pl, fr } — étiquettes bilingues en passant

  // 7 slots dynamiques d'ombres de contact (joueur + 5 PNJ + 1 chat)
  for (let i = 0; i < 7; i++) {
    shadowSpots.push({ x: 0, z: 0, sx: 1.0, sz: 1.0, dynamic: true });
  }

  // ---------------------------------------------------------------------------
  // 0. CIEL DÉGRADÉ + NUAGES DOUX (2 draw calls)
  // ---------------------------------------------------------------------------
  const skyGeo = new THREE.IcosahedronGeometry(125, 2);
  const skyMesh = new THREE.Mesh(skyGeo, createSkyMaterial());
  skyMesh.frustumCulled = false;
  group.add(skyMesh);

  // Nuage stylisé multi-boules fusionné en 1 géométrie pour l'InstancedMesh
  const cloudB = createStaticBuilder();
  cloudB.sphere(1.2, 1, { x: 0, y: 0, z: 0, sx: 1.4, sy: 0.72, sz: 0.95, color: '#ffffff', groundAo: false });
  cloudB.sphere(0.9, 1, { x: -1.15, y: -0.1, z: 0.1, sx: 1.1, sy: 0.65, sz: 0.9, color: '#ffffff', groundAo: false });
  cloudB.sphere(0.95, 1, { x: 1.15, y: -0.05, z: -0.1, sx: 1.15, sy: 0.68, sz: 0.9, color: '#ffffff', groundAo: false });
  const cloudGeo = cloudB.build();
  const cloudMat = createClayMaterial({ instanced: true, useVertexColor: true, color: '#fff9f2' });
  const cloudData = [
    { x: -24, y: 15.5, z: -26, s: 1.6, spd: 0.28 },
    { x: -6,  y: 17.5, z: -30, s: 2.0, spd: 0.22 },
    { x: 14,  y: 15.0, z: -25, s: 1.5, spd: 0.31 },
    { x: 28,  y: 16.5, z: -22, s: 1.7, spd: 0.25 },
    { x: -16, y: 14.5, z: -18, s: 1.2, spd: 0.34 },
    { x: 6,   y: 16.0, z: -20, s: 1.35, spd: 0.27 },
    { x: 22,  y: 18.0, z: -32, s: 2.1, spd: 0.20 },
  ];
  const clouds = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudData.length);
  clouds.frustumCulled = false;
  group.add(clouds);

  // ---------------------------------------------------------------------------
  // 1. SOL SUBDIVISÉ & COLLINES + SILHOUETTES EMBLÉMATIQUES À L'HORIZON (0 draw call en plus !)
  // ---------------------------------------------------------------------------
  const grassGeo = new THREE.PlaneGeometry(108, 108, 34, 34);
  grassGeo.rotateX(-Math.PI / 2);
  b.addGeo(grassGeo, { y: 0, color: isPL ? '#8cc264' : '#8cb86b', groundAo: false, jitter: 0.0 });
  grassGeo.dispose();

  const hills = [
    [-26, -24, 15, 3.8, isPL ? '#79b354' : '#7aa65d'],
    [-8, -28, 17, 4.6, isPL ? '#80b85a' : '#82ad64'],
    [12, -27, 16, 4.2, isPL ? '#75ad52' : '#76a15b'],
    [28, -22, 14, 3.4, isPL ? '#80b85a' : '#82ad64'],
    [-30, -4, 13, 2.9, isPL ? '#79b354' : '#7aa65d'],
    [30, -2, 13, 3.0, isPL ? '#75ad52' : '#76a15b'],
  ];
  for (const [hx, hz, hr, hh, hc] of hills) {
    const hg = new THREE.IcosahedronGeometry(1, 2);
    b.addGeo(hg, { x: hx, y: -hh * 0.35, z: hz, sx: hr, sy: hh, sz: hr * 0.85, color: hc, groundAo: false, jitter: 0.015 });
    hg.dispose();
  }

  if (isPL) {
    // 🇵🇱 Silhouette emblématique d'Ostrów Tumski (flèches jumelles de la cathédrale de Wrocław)
    const cx = 14.5, cz = -28.0;
    b.box(5.4, 4.4, 3.2, { x: cx, y: 4.8, z: cz, ry: -0.18, color: '#b05d49', groundAo: false });
    for (const tx of [-1.85, 1.85]) {
      b.box(1.55, 7.6, 1.55, { x: cx + tx, y: 6.4, z: cz + 0.4, ry: -0.18, color: '#b8624d', groundAo: false });
      b.cone(1.12, 4.6, 4, { x: cx + tx, y: 12.4, z: cz + 0.4, ry: Math.PI / 4 - 0.18, color: '#458772', groundAo: false });
    }
    b.gableRoof(5.6, 2.6, 3.4, { x: cx, y: 7.0, z: cz, ry: -0.18, color: '#4a8c76', groundAo: false });
  } else {
    // 🇬🇧 Silhouette emblématique du Château d'Édimbourg sur Castle Rock (nord-ouest)
    const cx = -15.5, cz = -27.5;
    b.sphere(6.8, 1, { x: cx, y: 2.2, z: cz, sx: 1.35, sy: 0.72, sz: 0.9, color: '#787e85', groundAo: false });
    b.box(6.6, 2.8, 3.4, { x: cx, y: 6.4, z: cz, ry: 0.16, color: '#9fa3a8', groundAo: false });
    b.box(2.4, 4.4, 2.4, { x: cx - 1.8, y: 7.4, z: cz, ry: 0.16, color: '#a8acb0', groundAo: false });
    b.box(2.0, 3.6, 2.0, { x: cx + 2.2, y: 7.0, z: cz + 0.3, ry: 0.16, color: '#969ba1', groundAo: false });
    for (let i = -2; i <= 2; i++) {
      b.box(0.55, 0.55, 0.55, { x: cx + i * 1.3, y: 8.05, z: cz + 1.5, color: '#b2b6ba', groundAo: false });
    }
    b.cyl(0.06, 0.06, 2.2, 6, { x: cx - 1.8, y: 10.6, z: cz, color: '#4a4e54', groundAo: false });
    b.box(1.3, 0.78, 0.08, { x: cx - 1.15, y: 11.2, z: cz, color: '#2b6cb0', groundAo: false });
  }

  // Place pavée centrale + bordure en pierre
  const plazaRim = new THREE.CylinderGeometry(12.75, 13.0, 0.07, 36, 1);
  b.addGeo(plazaRim, { x: 0, y: 0.015, z: -1.5, color: isPL ? '#c9ad8e' : '#cbb99e', groundAo: false, jitter: 0.01 });
  plazaRim.dispose();

  const plazaGeo = new THREE.CylinderGeometry(12.2, 12.4, 0.09, 36, 1);
  b.addGeo(plazaGeo, { x: 0, y: 0.025, z: -1.5, color: isPL ? '#edd6b4' : '#e8d9c0', groundAo: false, jitter: 0.01 });
  plazaGeo.dispose();

  // Anneau central autour de la fontaine
  b.cyl(3.85, 4.05, 0.11, 20, { x: 0, y: 0.035, z: -1.2, color: isPL ? '#deb993' : '#d8c3a3', groundAo: false });

  // Allée vers le sud (les pavés arrondis sont maintenant rendus finement par le shader !)
  const pathGeo = new THREE.BoxGeometry(4.4, 0.08, 14, 2, 1, 8);
  b.addGeo(pathGeo, { x: 0, y: 0.02, z: 14.5, color: isPL ? '#e8cfa9' : '#e4d3b6', groundAo: false, jitter: 0.01 });
  pathGeo.dispose();

  // ---------------------------------------------------------------------------
  // 2. FONTAINE CENTRALE
  // ---------------------------------------------------------------------------
  const fx = 0, fz = -1.2;
  b.cyl(2.15, 2.30, 0.55, 16, { x: fx, y: 0.30, z: fz, color: '#cfc4b4' });
  b.cyl(2.28, 2.28, 0.14, 16, { x: fx, y: 0.60, z: fz, color: '#e2d9ca' });
  b.cyl(0.46, 0.62, 1.35, 12, { x: fx, y: 0.85, z: fz, color: '#d5cab9' });
  b.cyl(0.95, 0.52, 0.32, 12, { x: fx, y: 1.52, z: fz, color: '#e2d9ca' });
  b.cyl(0.24, 0.32, 0.62, 8, { x: fx, y: 1.92, z: fz, color: '#d5cab9' });
  b.sphere(0.24, 1, { x: fx, y: 2.30, z: fz, color: '#ebe3d6' });
  colliders.push({ x: fx, z: fz, r: 2.45 });
  wordSpots.push({ x: fx, z: fz, en: 'a fountain', pl: 'fontanna', fr: 'une fontaine', r: 3.9 });

  const waterGeo = new THREE.CircleGeometry(1.94, 24);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMesh = new THREE.Mesh(waterGeo, createWaterMaterial());
  waterMesh.position.set(fx, 0.68, fz);
  group.add(waterMesh);

  // ---------------------------------------------------------------------------
  // 3. BÂTIMENTS COZY ENRICHIS (volets, croisillons, jardinières, enseignes)
  // ---------------------------------------------------------------------------
  function addHouse(cfg) {
    const {
      x, z, ry = 0,
      w = 4.6, h = 3.4, d = 3.6,
      wall = '#f5e4c8',
      trim = '#fff6e8',
      roof = '#cf654e',
      roofH = 2.0,
      door = '#4c8e83',
      shutter = null,
      awning = null,
      chimney = false,
      clock = false,
      flowerStall = false,
      bistro = false,
      postbox = false,
      signColor = null,
    } = cfg;

    const cos = Math.cos(ry);
    const sin = Math.sin(ry);
    const toW = (lx, ly, lz) => ({
      x: x + lx * cos + lz * sin,
      y: ly,
      z: z - lx * sin + lz * cos,
      ry,
    });

    // Socle pierre + corps principal + pierres d'angle en relief + corniche + toit à faîtage
    b.box(w + 0.30, 0.40, d + 0.30, { ...toW(0, 0.20, 0), color: '#b8ac99' });
    b.box(w, h, d, { ...toW(0, 0.40 + h * 0.5, 0), color: wall });
    // Pierres d'angle sculptées aux coins avant (casse l'effet boîte plate !)
    const quoinCol = isPL ? trim : '#d4c6ae';
    for (let qy = 0.72; qy < h + 0.15; qy += 0.62) {
      for (const sx of [-1, 1]) {
        b.box(0.26, 0.28, 0.26, { ...toW(sx * (w * 0.5 + 0.02), qy, d * 0.5 + 0.02), color: quoinCol, groundAo: false });
      }
    }
    // Corniche sous toit + ombre portée douce sous l'avant-toit
    b.box(w + 0.34, 0.22, d + 0.34, { ...toW(0, 0.40 + h + 0.06, 0), color: trim, aoBase: 0.86 });
    b.gableRoof(w + 0.68, roofH, d + 0.60, { ...toW(0, 0.40 + h + 0.14, 0), color: roof, groundAo: false });
    // Faîtage propre aligné au sommet du toit (aucune rotation Euler mixte)
    b.box(0.18, 0.16, d + 0.54, { ...toW(0, 0.40 + h + 0.14 + roofH, 0), color: trim, groundAo: false });
    // Ombre douce au sol sous le bâtiment (ancre visuellement la maison sur les pavés)
    shadowSpots.push({ x, z, sx: w * 1.45, sz: d * 1.45 });

    // Pignon crénelé baroque/gothique typique des kamienice du Rynek de Wrocław !
    if (cfg.steppedGable) {
      const baseGY = 0.36 + h + 0.14;
      const gZ = d * 0.5 + 0.12;
      b.box(w * 0.88, 0.55, 0.24, { ...toW(0, baseGY + 0.28, gZ), color: wall, groundAo: false });
      b.box(w * 0.62, 0.55, 0.24, { ...toW(0, baseGY + 0.82, gZ), color: wall, groundAo: false });
      b.box(w * 0.34, 0.55, 0.24, { ...toW(0, baseGY + 1.36, gZ), color: wall, groundAo: false });
      b.box(w * 0.92, 0.09, 0.28, { ...toW(0, baseGY + 0.56, gZ), color: trim, groundAo: false });
      b.box(w * 0.66, 0.09, 0.28, { ...toW(0, baseGY + 1.10, gZ), color: trim, groundAo: false });
      b.box(w * 0.38, 0.09, 0.28, { ...toW(0, baseGY + 1.64, gZ), color: trim, groundAo: false });
      // Petite lucarne ronde dans le pignon
      b.cyl(0.24, 0.24, 0.14, 10, { ...toW(0, baseGY + 0.84, gZ + 0.10), rx: Math.PI / 2, color: '#fff3cf', emissive: 0.8, groundAo: false });
    }

    // Cheminée + pots écossais groupés (3 pots à Édimbourg, 1 pot simple à Wrocław)
    if (chimney) {
      const chY = 0.36 + h + roofH * 0.55;
      b.box(isPL ? 0.68 : 0.96, 1.45, 0.68, { ...toW(w * 0.28, chY, -d * 0.15), color: isPL ? '#b56e57' : '#8c8a85', groundAo: false });
      b.box(isPL ? 0.84 : 1.12, 0.18, 0.84, { ...toW(w * 0.28, chY + 0.74, -d * 0.15), color: '#d8c9b8', groundAo: false });
      if (isPL) {
        b.cyl(0.16, 0.19, 0.32, 8, { ...toW(w * 0.28, chY + 0.98, -d * 0.15), color: '#c86a4a', groundAo: false });
      } else {
        for (const ox of [-0.28, 0.0, 0.28]) {
          b.cyl(0.10, 0.13, 0.42, 8, { ...toW(w * 0.28 + ox, chY + 1.02, -d * 0.15), color: '#c46a49', groundAo: false });
        }
      }
    }

    // Lucarne écossaise sur le toit (Édimbourg uniquement)
    if (!isPL && cfg.dormer) {
      const dy = 0.36 + h + roofH * 0.38;
      b.box(1.15, 0.95, 0.95, { ...toW(0, dy, d * 0.34), color: wall, groundAo: false });
      b.gableRoof(1.36, 0.68, 1.12, { ...toW(0, dy + 0.48, d * 0.34), color: roof, groundAo: false });
      b.box(0.68, 0.62, 0.14, { ...toW(0, dy + 0.04, d * 0.34 + 0.46), color: '#89b7c9', emissive: 0.9, groundAo: false });
    }

    // Bandeau de devanture colorée façon Victoria Street (Édimbourg)
    if (!isPL && cfg.shopFront) {
      b.box(w + 0.08, 1.85, 0.12, { ...toW(0, 1.28, d * 0.5 + 0.02), color: cfg.shopFront });
    }

    // Porte avant + clé de voûte + petite lanterne murale lumineuse + marche + repère porte Meshy
    const fzLoc = d * 0.5 + 0.04;
    const doorW = toW(0, 0.20, d * 0.5 + 0.08);
    doorSpots.push({ x: doorW.x, y: 0.20, z: doorW.z, ry, h: 1.96 });
    b.box(1.36, 0.18, 0.24, { ...toW(0, 2.18, fzLoc + 0.04), color: trim, groundAo: false });
    b.box(1.48, 0.18, 0.56, { ...toW(0, 0.09, fzLoc + 0.24), color: '#cfc3b0' });
    // Petite applique lanterne dorée à droite de la porte
    b.box(0.10, 0.10, 0.22, { ...toW(0.76, 1.88, fzLoc + 0.10), color: '#3b424d', groundAo: false });
    b.sphere(0.11, 1, { ...toW(0.76, 1.78, fzLoc + 0.18), color: '#fff0c2', emissive: 1.0, groundAo: false });

    // Halo doré devant la porte/vitrine la nuit
    const frontW = toW(0, 0, fzLoc + 1.3);
    glowPools.push({ x: frontW.x, z: frontW.z, s: 4.2 });

    // Enseigne suspendue sur potence
    if (signColor) {
      b.box(0.08, 0.08, 0.75, { ...toW(-w * 0.48, 2.72, fzLoc + 0.28), color: '#3b424d', groundAo: false });
      b.box(0.10, 0.48, 0.58, { ...toW(-w * 0.48, 2.42, fzLoc + 0.42), color: signColor, groundAo: false });
    }

    // Fenêtres détaillées (cadre, vitre émissive, croisillons +, volets, jardinière fleurie)
    const winOffsets = w > 5.0
      ? [[-1.75, 1.65], [1.75, 1.65], [-1.75, 3.15], [0, 3.15], [1.75, 3.15]]
      : [[-1.35, 1.60], [1.35, 1.60], [0, 3.05]];

    const flowerPalette = ['#f07178', '#f7c552', '#ff9466', '#c88ce6'];
    winOffsets.forEach(([wx, wy], wi) => {
      if (wy > h + 0.15) return;
      b.box(0.98, 0.98, 0.14, { ...toW(wx, wy, fzLoc), color: trim, groundAo: false });
      b.box(0.78, 0.78, 0.17, { ...toW(wx, wy, fzLoc + 0.03), color: '#89b7c9', emissive: 1.0, groundAo: false });
      // Croisillons (+) devant la vitre
      b.box(0.78, 0.06, 0.21, { ...toW(wx, wy, fzLoc + 0.04), color: trim, groundAo: false });
      b.box(0.06, 0.78, 0.21, { ...toW(wx, wy, fzLoc + 0.04), color: trim, groundAo: false });
      // Rebord + jardinière fleurie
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
      // Volets bois
      if (shutter) {
        b.box(0.24, 0.92, 0.08, { ...toW(wx - 0.62, wy, fzLoc + 0.05), color: shutter, groundAo: false });
        b.box(0.24, 0.92, 0.08, { ...toW(wx + 0.62, wy, fzLoc + 0.05), color: shutter, groundAo: false });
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

    // Clocheton / horloge de la Mairie (ou flèche cuivre vert du Ratusz gothique à Wrocław)
    if (clock) {
      const cy = 0.36 + h + roofH;
      const spireCol = cfg.gothicSpire ? '#4a967e' : roof;
      b.box(1.48, cfg.gothicSpire ? 1.85 : 1.48, 1.48, { ...toW(0, cy + 0.52, 0), color: wall, groundAo: false });
      b.cone(1.12, cfg.gothicSpire ? 2.15 : 1.18, 4, { ...toW(0, cy + (cfg.gothicSpire ? 2.35 : 1.65), 0), ry: ry + Math.PI / 4, color: spireCol, groundAo: false });
      b.cyl(0.48, 0.48, 0.12, 14, { ...toW(0, cy + 0.62, 0.76), rx: Math.PI / 2, color: '#fff4d4', emissive: 0.9, groundAo: false });
      // Aiguilles d'horloge
      b.box(0.06, 0.28, 0.06, { ...toW(0, cy + 0.73, 0.83), color: '#3a2d24', groundAo: false });
      b.box(0.22, 0.05, 0.06, { ...toW(0.09, cy + 0.62, 0.83), color: '#3a2d24', groundAo: false });
    }

    // Étal de fleurs devant chez Rosa + collision
    if (flowerStall) {
      const fsW = toW(1.2, 0.34, fzLoc + 0.85);
      b.box(2.0, 0.62, 0.65, { ...fsW, color: '#b88256' });
      const flCols = ['#f07178', '#f7c552', '#c88ce6', '#ff9466'];
      for (let i = 0; i < 4; i++) {
        const lx = 0.45 + i * 0.48;
        b.cyl(0.18, 0.14, 0.24, 8, { ...toW(lx, 0.74, fzLoc + 0.85), color: '#c96f4d' });
        b.sphere(0.22, 1, { ...toW(lx, 0.96, fzLoc + 0.85), color: flCols[i], groundAo: false });
      }
      colliders.push({ x: fsW.x, z: fsW.z, r: 0.95 });
    }

    // Petites tables de bistrot devant le café + tasses + collisions
    if (bistro) {
      for (const tx of [-1.25, 1.25]) {
        const tbW = toW(tx, 0.36, fzLoc + 1.35);
        b.cyl(0.08, 0.12, 0.72, 8, { ...tbW, color: '#455166' });
        b.cyl(0.55, 0.55, 0.08, 12, { ...toW(tx, 0.74, fzLoc + 1.35), color: '#fff4e3' });
        b.cyl(0.08, 0.06, 0.11, 8, { ...toW(tx + 0.16, 0.83, fzLoc + 1.30), color: '#e46b52', groundAo: false });
        b.cyl(0.08, 0.06, 0.11, 8, { ...toW(tx - 0.18, 0.83, fzLoc + 1.42), color: '#2a9d8f', groundAo: false });
        b.cyl(0.22, 0.22, 0.44, 8, { ...toW(tx - 0.72, 0.22, fzLoc + 1.35), color: '#c48352' });
        b.cyl(0.22, 0.22, 0.44, 8, { ...toW(tx + 0.72, 0.22, fzLoc + 1.35), color: '#c48352' });
        colliders.push({ x: tbW.x, z: tbW.z, r: 0.92 });
      }
    }

    // Petit panier de pains & baguettes dorées devant la boulangerie + collision
    if (cfg.bakeryStand) {
      const bsW = toW(-1.45, 0.32, fzLoc + 0.72);
      b.box(1.15, 0.58, 0.54, { ...bsW, color: '#b57b4c' });
      b.cyl(0.11, 0.11, 0.55, 8, { ...toW(-1.68, 0.72, fzLoc + 0.72), rx: 0.35, rz: 0.25, color: '#e3a64b', groundAo: false });
      b.cyl(0.11, 0.11, 0.55, 8, { ...toW(-1.45, 0.74, fzLoc + 0.70), rx: 0.28, rz: -0.15, color: '#d9983d', groundAo: false });
      b.sphere(0.18, 1, { ...toW(-1.14, 0.68, fzLoc + 0.72), sx: 1.2, sy: 0.75, sz: 1.0, color: '#e8ad52', groundAo: false });
      colliders.push({ x: bsW.x, z: bsW.z, r: 0.72 });
    }

    // Petits pots de lavande / buis encadrant la porte
    b.cyl(0.19, 0.14, 0.28, 8, { ...toW(-0.85, 0.16, fzLoc + 0.34), color: '#c86f4c' });
    b.sphere(0.24, 1, { ...toW(-0.85, 0.44, fzLoc + 0.34), color: '#6ba85e', groundAo: false });
    b.cyl(0.19, 0.14, 0.28, 8, { ...toW(0.85, 0.16, fzLoc + 0.34), color: '#c86f4c' });
    b.sphere(0.24, 1, { ...toW(0.85, 0.44, fzLoc + 0.34), color: '#78b566', groundAo: false });

    // Boîte aux lettres (rouge britannique à Édimbourg, jaune Poczta Polska à Wrocław)
    if (postbox) {
      const pbCol = isPL ? '#e8b938' : '#d9453a';
      const pbW = toW(-1.85, 0.59, fzLoc + 0.95);
      b.cyl(0.28, 0.30, 1.18, 10, { ...pbW, color: pbCol });
      b.sphere(0.29, 1, { ...toW(-1.85, 1.18, fzLoc + 0.95), color: pbCol, groundAo: false });
      colliders.push({ x: pbW.x, z: pbW.z, r: 0.42 });
      wordSpots.push({ x: pbW.x, z: pbW.z, en: 'a postbox', pl: 'skrzynka pocztowa', fr: 'une boîte aux lettres', r: 2.3 });
    }

    colliders.push({ x, z, r: Math.max(w, d) * 0.56 });
  }

  if (isPL) {
    // 🇵🇱 WROCŁAW — Le Rynek : kamienice colorées à pignons crénelés + Ratusz gothique en briques
    addHouse({
      x: -12.4, z: -2.2, ry: 0.56,
      w: 4.4, h: 3.5, d: 3.5,
      wall: '#f2b866', roof: '#b84f39', door: '#6b3e26', shutter: '#4d7a6e',
      steppedGable: true, chimney: true,
    }); // Kamienica ocre (Szymon)

    addHouse({
      x: -7.4, z: -9.8, ry: 0.24,
      w: 4.9, h: 3.7, d: 3.8,
      wall: '#f28b79', roof: '#a84432', door: '#7c4428',
      awning: ['#c94438', '#fff5e6'], signColor: '#f2be4b',
      steppedGable: true, chimney: true, bakeryStand: true,
    }); // Piekarnia Tomka (terracotta-corail)

    addHouse({
      x: 0.0, z: -12.4, ry: 0.0,
      w: 6.2, h: 4.4, d: 4.2,
      wall: '#b85a46', trim: '#f2dcc0', roof: '#467d69', roofH: 2.5, door: '#5c3624', shutter: '#3e6e5c',
      steppedGable: true, gothicSpire: true, clock: true,
    }); // Ratusz gothique en briques rouges + flèche cuivre vert !

    addHouse({
      x: 7.5, z: -9.6, ry: -0.24,
      w: 4.7, h: 3.6, d: 3.7,
      wall: '#a8dbb8', roof: '#c45842', door: '#c95a4e',
      awning: ['#e87872', '#fff7ee'], signColor: '#e87872',
      steppedGable: true, flowerStall: true,
    }); // Kwiaciarnia Róży (menthe pistache)

    addHouse({
      x: 12.6, z: -2.2, ry: -0.56,
      w: 4.8, h: 3.6, d: 3.7,
      wall: '#f7d56e', roof: '#a84b38', door: '#365678',
      awning: ['#2f5278', '#fff6e8'], signColor: '#2f5278',
      steppedGable: true, bistro: true,
    }); // Kawiarnia Mai (jaune soleil)

    addHouse({
      x: 12.2, z: 7.4, ry: -1.18,
      w: 4.4, h: 3.4, d: 3.4,
      wall: '#8cb6de', roof: '#b84c39', door: '#c94a3f', shutter: '#3c628a',
      steppedGable: true, postbox: true,
    }); // Poczta Polska (bleu cobalt + boîte jaune)

    // 5 petits krasnale (lutins en bronze emblématiques de Wrocław) posés sur le Rynek (0 draw call en plus !)
    const krasnale = [[-2.3, -1.2], [2.3, -1.2], [0.0, 1.1], [-6.1, -4.3], [6.1, -4.3]];
    for (const [kx, kz] of krasnale) {
      b.cyl(0.14, 0.16, 0.24, 8, { x: kx, y: 0.21, z: kz, color: '#8f6b47', groundAo: false });
      b.sphere(0.13, 1, { x: kx, y: 0.40, z: kz, color: '#9e7850', groundAo: false });
      b.cone(0.15, 0.28, 6, { x: kx, y: 0.62, z: kz, color: '#7a593a', groundAo: false });
    }
    wordSpots.push({ x: 0.0, z: 1.1, en: 'a gnome', pl: 'krasnal', fr: 'un lutin de Wrocław', r: 2.1 });

    // Valise rouge retrouvée posée près de Maja à la Kawiarnia !
    b.box(0.56, 0.42, 0.24, { x: 8.65, y: 0.28, z: 0.55, ry: -0.4, color: '#d9453a', groundAo: false });
    b.box(0.22, 0.08, 0.06, { x: 8.65, y: 0.52, z: 0.55, ry: -0.4, color: '#4a3525', groundAo: false });
  } else {
    // 🇬🇧 ÉDIMBOURG — Grès écossais, devantures Victoria Street, toits d'ardoise à lucarnes & pots de cheminée
    addHouse({
      x: -12.4, z: -2.2, ry: 0.56,
      w: 4.5, h: 3.1, d: 3.5,
      wall: '#dfd3be', roof: '#4e5b66', door: '#2b7a78', shutter: '#3d6361',
      chimney: true, dormer: true,
    }); // Maison d'Arthur

    addHouse({
      x: -7.4, z: -9.8, ry: 0.24,
      w: 5.0, h: 3.5, d: 3.8,
      wall: '#ebe0cc', shopFront: '#b84237', roof: '#4a5661', door: '#6e3429',
      awning: ['#c44536', '#fff5e6'], signColor: '#e8a84c',
      chimney: true, dormer: true, bakeryStand: true,
    }); // Boulangerie Chez Tom (devanture bordeaux Victoria Street)

    addHouse({
      x: 0.0, z: -12.4, ry: 0.0,
      w: 6.0, h: 4.2, d: 4.2,
      wall: '#e6dcc8', roof: '#485461', roofH: 2.4, door: '#6b422d', shutter: '#556575',
      clock: true,
    }); // Mairie / Horloge d'Édimbourg

    addHouse({
      x: 7.5, z: -9.6, ry: -0.24,
      w: 4.8, h: 3.4, d: 3.7,
      wall: '#e8decb', shopFront: '#3e735c', roof: '#4f5d69', door: '#2e5745',
      awning: ['#4b856b', '#fff7ee'], signColor: '#e67e80',
      dormer: true, flowerStall: true,
    }); // Fleuriste Rosa (devanture vert sapin écossais)

    addHouse({
      x: 12.6, z: -2.2, ry: -0.56,
      w: 4.9, h: 3.4, d: 3.7,
      wall: '#ebe1cf', shopFront: '#345270', roof: '#485663', door: '#263e57',
      awning: ['#345270', '#fff6e8'], signColor: '#e3b24c',
      dormer: true, bistro: true,
    }); // Café Le Petit Matin (devanture bleu pétrole)

    addHouse({
      x: 12.2, z: 7.4, ry: -1.18,
      w: 4.4, h: 3.1, d: 3.4,
      wall: '#e2d7c3', shopFront: '#c98e38', roof: '#4d5b66', door: '#8a352c', shutter: '#4f6478',
      postbox: true,
    }); // Poste & Librairie (devanture moutarde)
  }

  // ---------------------------------------------------------------------------
  // 4. MOBILIER URBAIN, LAMPADAIRES & GUIRLANDES LUMINEUSES (0 draw call en plus !)
  // ---------------------------------------------------------------------------
  const benches = [
    [-4.8, 2.2, 0.55],
    [4.8, 2.2, -0.55],
    [0.0, -5.8, 0.0],
  ];
  for (const [bx, bz, bry] of benches) {
    const cos = Math.cos(bry), sin = Math.sin(bry);
    const toW = (lx, ly, lz) => ({ x: bx + lx * cos + lz * sin, y: ly, z: bz - lx * sin + lz * cos, ry: bry });
    b.box(1.75, 0.12, 0.55, { ...toW(0, 0.46, 0), color: '#b57b4c' });
    b.box(1.75, 0.42, 0.10, { ...toW(0, 0.74, -0.24), rx: -0.15, color: '#a86e40' });
    b.box(0.12, 0.46, 0.48, { ...toW(-0.72, 0.23, 0), color: '#474f59' });
    b.box(0.12, 0.46, 0.48, { ...toW(0.72, 0.23, 0), color: '#474f59' });
    colliders.push({ x: bx, z: bz, r: 0.95 });
    shadowSpots.push({ x: bx, z: bz, sx: 2.1, sz: 1.0 });
    benchSpots.push({ x: bx, z: bz, ry: bry });
    wordSpots.push({ x: bx, z: bz, en: 'a bench', pl: 'ławka', fr: 'un banc', r: 2.2 });
  }
  // Étiquettes de lieux devant les boutiques
  wordSpots.push({ x: -7.0, z: -7.5, en: 'the bakery', pl: 'piekarnia', fr: 'la boulangerie', r: 3.1 });
  wordSpots.push({ x:  7.0, z: -7.4, en: 'the florist', pl: 'kwiaciarnia', fr: 'la fleuriste', r: 3.1 });
  wordSpots.push({ x: 10.2, z: -1.4, en: 'the café', pl: 'kawiarnia', fr: 'le café', r: 3.0 });
  wordSpots.push({ x:  0.0, z: -9.5, en: 'the town hall', pl: 'ratusz', fr: 'la mairie', r: 3.4 });

  const lamps = [
    [-6.6, -4.6], [6.6, -4.6],
    [-8.2, 2.8], [8.2, 2.8],
    [-3.4, 8.8], [3.4, 8.8],
  ];
  for (const [lx, lz] of lamps) {
    b.cyl(0.12, 0.18, 0.36, 8, { x: lx, y: 0.18, z: lz, color: '#3b424d' });
    b.cyl(0.06, 0.08, 2.75, 8, { x: lx, y: 1.55, z: lz, color: '#3b424d' });
    b.cyl(0.26, 0.18, 0.10, 8, { x: lx, y: 2.95, z: lz, color: '#3b424d', groundAo: false });
    b.sphere(0.24, 1, { x: lx, y: 3.16, z: lz, color: '#fff1c9', emissive: 1.0, groundAo: false });
    b.cone(0.30, 0.22, 8, { x: lx, y: 3.44, z: lz, color: '#3b424d', groundAo: false });
    colliders.push({ x: lx, z: lz, r: 0.32 });
    shadowSpots.push({ x: lx, z: lz, sx: 0.85, sz: 0.85 });
    glowPools.push({ x: lx, z: lz, s: 4.8 });
  }

  // Guirlandes guinguette : vraie corde courbe (TubeGeometry) + ampoules + fanions (0 barre qui dépasse !)
  const stringPairs = [
    [lamps[0], lamps[2]],
    [lamps[1], lamps[3]],
    [lamps[0], lamps[1]],
  ];
  const flagCols = ['#e46b52', '#f4c553', '#56b39d', '#73a9e0', '#f08ea2'];
  let flagIdx = 0;
  for (const [a, c] of stringPairs) {
    const pts = [];
    const segs = 10;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      pts.push(new THREE.Vector3(
        a[0] + (c[0] - a[0]) * t,
        3.12 - Math.sin(t * Math.PI) * 0.55,
        a[1] + (c[1] - a[1]) * t
      ));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const ropeGeo = new THREE.TubeGeometry(curve, 14, 0.022, 5, false);
    b.addGeo(ropeGeo, { color: '#3b424d', groundAo: false, jitter: 0 });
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

  // Panneau directionnel en bois à l'entrée sud de la place
  b.cyl(0.07, 0.09, 2.05, 8, { x: -3.2, y: 1.02, z: 7.4, color: '#8f5d38' });
  b.box(0.95, 0.24, 0.07, { x: -2.85, y: 1.82, z: 7.4, ry: 0.22, color: '#f2dfb8', groundAo: false });
  b.box(0.88, 0.24, 0.07, { x: -3.48, y: 1.50, z: 7.4, ry: -0.30, color: '#e8d0a3', groundAo: false });
  colliders.push({ x: -3.2, z: 7.4, r: 0.30 });

  // Compile TOUT le décor statique en 1 SEUL draw call !
  const staticGeo = b.build();
  const staticMat = createClayMaterial({ useVertexColor: true });
  const staticMesh = new THREE.Mesh(staticGeo, staticMat);
  staticMesh.frustumCulled = false;
  group.add(staticMesh);

  // ---------------------------------------------------------------------------
  // 5. ARBRES MULTI-BOULES & FLEURS INSTANCIÉS
  // ---------------------------------------------------------------------------
  const treePositions = [
    [-16.5, -10.5, 1.15], [-13.2, -14.8, 1.05], [-5.2, -16.8, 1.25], [5.4, -16.6, 1.18],
    [13.4, -14.5, 1.10], [17.0, -9.8, 1.22], [-18.2, 2.4, 1.08], [-15.4, 8.8, 1.15],
    [-10.2, 12.6, 1.02], [-6.8, 15.8, 1.20], [7.2, 14.5, 1.12], [15.5, 10.2, 1.18],
    [18.2, 3.0, 1.06], [-11.8, 4.2, 0.92], [-19.5, -4.5, 1.25], [19.8, -3.5, 1.20],
    [-2.5, -18.5, 1.30], [2.8, -18.8, 1.12], [-21.0, -14.0, 1.35], [21.5, -13.0, 1.30],
    [-14.0, 15.0, 1.15], [13.5, 15.5, 1.10], [-20.0, 9.5, 1.22], [20.5, 8.5, 1.18],
  ];

  const trunkGeo = ensureClayAttributes(new THREE.CylinderGeometry(0.17, 0.29, 1.70, 8, 1), 0.92, 0.0);
  trunkGeo.translate(0, 0.85, 0);
  const trunkMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#8f5e3c' });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
  trunks.frustumCulled = false;

  // Couronne d'arbre sculptée en 4 boules pâte à modeler (fusionnée dans 1 géométrie d'instance !)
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
  const leafPalette = ['#64a85a', '#78ba62', '#589c54', '#8cc265', '#db9a4c', '#72b364'];

  treePositions.forEach(([tx, tz, sc], i) => {
    dummy.position.set(tx, 0, tz);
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

  // Touffes de fleurs et buissons colorés
  const flowerCount = 46;
  const bushGeo = ensureClayAttributes(new THREE.IcosahedronGeometry(0.32, 1), 0.96, 0.0, true);
  bushGeo.translate(0, 0.24, 0);
  const bushMat = createClayMaterial({ instanced: true, wind: true, useVertexColor: false, color: '#ffffff' });
  const bushes = new THREE.InstancedMesh(bushGeo, bushMat, flowerCount);
  bushes.frustumCulled = false;
  const flowerCols = isPL
    ? ['#f28482', '#f6bd60', '#84a59d', '#f5cac3', '#90be6d', '#e9c46a', '#c996e3']
    : ['#9b72aa', '#845ec2', '#b388eb', '#7ca982', '#d9a7c7', '#89a878', '#a06cd5']; // Bruyère écossaise violette à Édimbourg !

  for (let i = 0; i < flowerCount; i++) {
    const a = (i / flowerCount) * Math.PI * 2 + 0.17;
    const rad = 13.4 + ((i * 37) % 10) * 0.7;
    let fx2 = Math.cos(a) * rad;
    const fz2 = -1.5 + Math.sin(a) * rad;
    // Écarte les buissons de l'allée sud
    if (Math.abs(fx2) < 3.0 && fz2 > 7.2) fx2 = fx2 >= 0 ? 3.4 : -3.4;
    const s = 0.72 + ((i * 13) % 7) * 0.12;
    dummy.position.set(fx2, 0, fz2);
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
  // 6. FUMÉE DOUCE DE LA BOULANGERIE + NUAGES
  // ---------------------------------------------------------------------------
  const puffCount = 10;
  const puffGeo = ensureClayAttributes(new THREE.IcosahedronGeometry(0.24, 1), 1.0, 0.0);
  const puffMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#fff8ef' });
  const puffs = new THREE.InstancedMesh(puffGeo, puffMat, puffCount);
  puffs.frustumCulled = false;
  group.add(puffs);

  const chimX = -7.4 + 1.4 * Math.cos(0.24) - 0.57 * Math.sin(0.24);
  const chimZ = -9.8 - 1.4 * Math.sin(0.24) - 0.57 * Math.cos(0.24);
  const chimY = 6.45;

  // Lucioles / poussières dorées flottantes sur la place (1 draw call)
  const moteCount = 16;
  const moteGeo = ensureClayAttributes(new THREE.IcosahedronGeometry(0.065, 0), 1.0, 1.0);
  const moteMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#fff1b5' });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  motes.frustumCulled = false;
  group.add(motes);

  // 5 petits oiseaux stylisés qui planent doucement dans le ciel + gouttelettes de fontaine (1 draw call !)
  const birdB = createStaticBuilder();
  birdB.box(0.32, 0.04, 0.12, { x: -0.14, y: 0.02, z: 0, rz: 0.28, color: '#fff8ec', groundAo: false });
  birdB.box(0.32, 0.04, 0.12, { x:  0.14, y: 0.02, z: 0, rz: -0.28, color: '#fff8ec', groundAo: false });
  const birdGeo = birdB.build();
  const birdMat = createClayMaterial({ instanced: true, useVertexColor: true, color: '#ffffff' });
  const birdCount = 5;
  const birds = new THREE.InstancedMesh(birdGeo, birdMat, birdCount);
  birds.frustumCulled = false;
  group.add(birds);

  // Jet d'eau doux au sommet de la fontaine (6 gouttes en arc, 1 draw call)
  const dropCount = 8;
  const dropGeo = ensureClayAttributes(new THREE.IcosahedronGeometry(0.075, 0), 1.0, 0.35);
  const dropMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#c4f1fc' });
  const drops = new THREE.InstancedMesh(dropGeo, dropMat, dropCount);
  drops.frustumCulled = false;
  group.add(drops);

  // 6 petits pigeons pâte à modeler qui picorent sur la place (1 draw call !)
  const pigB = createStaticBuilder();
  pigB.sphere(0.12, 1, { y: 0.14, sx: 0.85, sy: 0.85, sz: 1.25, color: '#8f9aa6', groundAo: false });
  pigB.sphere(0.075, 1, { y: 0.24, z: 0.11, color: '#7a8796', groundAo: false });
  pigB.cone(0.03, 0.08, 4, { y: 0.23, z: 0.19, rx: Math.PI / 2, color: '#e8a848', groundAo: false });
  const pigGeo = pigB.build();
  const pigMat = createClayMaterial({ instanced: true, useVertexColor: true, color: '#ffffff' });
  const pigeonData = [
    { x: -1.8, z: 3.1, a: 0.4 }, { x: -1.2, z: 3.5, a: 2.2 },
    { x:  2.2, z: 2.6, a: 1.1 }, { x:  2.7, z: 2.1, a: 4.1 },
    { x: -3.6, z: -4.2, a: 0.8 }, { x: 3.4, z: -4.4, a: 3.5 },
  ];
  const pigeons = new THREE.InstancedMesh(pigGeo, pigMat, pigeonData.length);
  pigeons.frustumCulled = false;
  group.add(pigeons);

  function updateAtmosphere(time) {
    // Pigeons qui picorent doucement sur les pavés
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
    // Oiseaux qui planent lentement au-dessus du village
    for (let i = 0; i < birdCount; i++) {
      const a = time * (0.22 + i * 0.025) + i * 1.25;
      const rad = 8.5 + (i % 3) * 2.8;
      const bx = Math.cos(a) * rad;
      const bz = -7.5 + Math.sin(a) * rad * 0.55;
      const by = 7.4 + Math.sin(time * 1.4 + i * 2.0) * 0.65 + (i % 2) * 1.1;
      dummy.position.set(bx, by, bz);
      dummy.rotation.set(0, -a, Math.sin(time * 6.5 + i * 1.7) * 0.18);
      dummy.scale.setScalar(0.9 + (i % 2) * 0.25);
      dummy.updateMatrix();
      birds.setMatrixAt(i, dummy.matrix);
    }
    birds.instanceMatrix.needsUpdate = true;

    // Gouttelettes du jet de la fontaine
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
    // Fumée de cheminée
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

    // Lucioles / grains dorés
    for (let i = 0; i < moteCount; i++) {
      const a = i * 1.37 + time * (0.16 + (i % 4) * 0.04);
      const rad = 2.8 + (i % 5) * 2.1;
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

    // Nuages lents
    for (let i = 0; i < cloudData.length; i++) {
      const cl = cloudData[i];
      const cx = ((cl.x + time * cl.spd + 38) % 76) - 38;
      dummy.position.set(cx, cl.y, cl.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(cl.s);
      dummy.updateMatrix();
      clouds.setMatrixAt(i, dummy.matrix);
    }
    clouds.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------------------
  // 7. OMBRES DE CONTACT + HALOS DORÉS NOCTURNES (2 draw calls au total)
  // ---------------------------------------------------------------------------
  const blobGeo = new THREE.PlaneGeometry(1, 1);
  blobGeo.rotateX(-Math.PI / 2);
  const blobMat = createBlobShadowMaterial();
  const shadows = new THREE.InstancedMesh(blobGeo, blobMat, shadowSpots.length);
  shadows.frustumCulled = false;

  shadowSpots.forEach((s, i) => {
    dummy.position.set(s.x, getGroundY(s.x, s.z) + 0.012, s.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(s.sx, 1, s.sz);
    dummy.updateMatrix();
    shadows.setMatrixAt(i, dummy.matrix);
  });
  shadows.instanceMatrix.needsUpdate = true;
  group.add(shadows);

  // Halos chauds au sol (actifs au doré/soir)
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
    dummy.position.set(x, getGroundY(x, z) + 0.012, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(scale, 1, scale);
    dummy.updateMatrix();
    shadows.setMatrixAt(slot, dummy.matrix);
  }

  function flushShadows() {
    shadows.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------------------
  // 8. PIÈCES D'OR COLLECTIBLES (£1) + REPÈRES DE QUÊTE (2 draw calls au total)
  // ---------------------------------------------------------------------------
  const coinSpots = [
    { x: -2.2, z: 4.0, got: false },
    { x: 2.5,  z: 3.6, got: false },
    { x: -5.4, z: -2.2, got: false },
    { x: 5.6,  z: -2.4, got: false },
    { x: 0.0,  z: -7.6, got: false },
    { x: -7.8, z: 5.2, got: false },
    { x: 7.4,  z: 5.0, got: false },
    { x: 0.0,  z: 9.4, got: false },
  ];
  const coinGeo = ensureClayAttributes(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 12, 1), 1.0, 0.35);
  coinGeo.rotateX(Math.PI / 2);
  const coinMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#f7c548' });
  const coinMesh = new THREE.InstancedMesh(coinGeo, coinMat, coinSpots.length);
  coinMesh.frustumCulled = false;
  group.add(coinMesh);

  let coinsDone = false;
  function setCollectedCoins(indices) {
    for (const idx of indices) {
      if (coinSpots[idx]) coinSpots[idx].got = true;
    }
  }

  function updateCoins(time, px, pz, onCollect) {
    if (coinsDone) return;
    let remaining = 0;
    for (let i = 0; i < coinSpots.length; i++) {
      const c = coinSpots[i];
      if (!c.got) {
        const dx = px - c.x;
        const dz = pz - c.z;
        if (dx * dx + dz * dz < 0.85 * 0.85) {
          c.got = true;
          if (onCollect) onCollect(i);
        }
      }
      if (c.got) {
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0.001);
      } else {
        remaining++;
        const gy = getGroundY(c.x, c.z);
        dummy.position.set(c.x, gy + 0.42 + Math.sin(time * 3.4 + i) * 0.10, c.z);
        dummy.rotation.set(0, time * 2.2 + i, 0);
        dummy.scale.setScalar(1);
      }
      dummy.updateMatrix();
      coinMesh.setMatrixAt(i, dummy.matrix);
    }
    coinMesh.instanceMatrix.needsUpdate = true;
    if (remaining === 0) coinsDone = true;
  }

  // Petits repères flottants au-dessus des habitants pas encore rencontrés (1 draw call)
  const markerGeo = ensureClayAttributes(new THREE.OctahedronGeometry(0.16, 0), 1.0, 0.55);
  const markerMat = createClayMaterial({ instanced: true, useVertexColor: false, color: '#ff7a59' });
  const markerMesh = new THREE.InstancedMesh(markerGeo, markerMat, 5);
  markerMesh.frustumCulled = false;
  group.add(markerMesh);

  let markersDone = false;
  function updateMarkers(time, npcs, metSet) {
    if (markersDone) return;
    let active = 0;
    for (let i = 0; i < Math.min(npcs.length, 5); i++) {
      const n = npcs[i];
      if (metSet.has(n.id)) {
        dummy.position.set(0, -10, 0);
        dummy.scale.setScalar(0.001);
      } else {
        active++;
        const gy = getGroundY(n.person.x, n.person.z);
        dummy.position.set(n.person.x, gy + 2.05 + Math.sin(time * 3.8 + i) * 0.12, n.person.z);
        dummy.rotation.set(0, time * 1.8 + i, 0);
        dummy.scale.setScalar(1);
      }
      dummy.updateMatrix();
      markerMesh.setMatrixAt(i, dummy.matrix);
    }
    markerMesh.instanceMatrix.needsUpdate = true;
    if (active === 0) markersDone = true;
  }

  return {
    group,
    colliders,
    doorSpots,
    benchSpots,
    wordSpots,
    skyMesh,
    getGroundY,
    setCollectedCoins,
    updateAtmosphere,
    updateCoins,
    updateMarkers,
    setDynamicShadow,
    flushShadows,
  };
}
