import * as THREE from 'three';
import { createStaticBuilder } from './geo.js';
import { createClayMaterial } from './shaders.js';

/**
 * Intérieur 3D de la boulangerie « Chez Tom » / « Piekarnia Tomka » :
 * - TOUT le décor (carrelage damier, murs boisés, four à pain rougeoyant, comptoir,
 *   étagères, pains aux graines & blancs, baguettes, croissants, beignets, cupcakes, gâteau)
 *   est fusionné en UN SEUL mesh = 1 draw call GPU !
 * - + 1 ardoise lisible des prix (CanvasTexture 512x256) au mur derrière Tom pour calculer
 *   l'addition des clients comme dans la V1 (« The prices are on the board! »).
 */
function makeChalkboardMesh(city = 'en') {
  const cvs = document.createElement('canvas');
  cvs.width = 512;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');

  ctx.fillStyle = '#25312e';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = 'rgba(255, 246, 224, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 232);

  ctx.fillStyle = '#ffe59e';
  ctx.font = '800 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(city === 'pl' ? 'PIEKARNIA TOMKA' : 'TOM’S BAKERY · PRICES', 256, 44);

  ctx.fillStyle = '#fff9ee';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  const rows = city === 'pl'
    ? [
        ['Rogalik', '4 zł', 'Bagietka', '5 zł'],
        ['Chleb',   '6 zł', 'Pączek',   '3 zł'],
        ['Kawa',    '5 zł', 'Tort',    '18 zł'],
      ]
    : [
        ['Croissant', '£1.20', 'Doughnut', '£1.50'],
        ['Baguette',  '£2.10', 'Cupcake',  '£1.80'],
        ['Loaf',      '£2.80', 'Tea',      '£1.50'],
      ];

  rows.forEach((r, idx) => {
    const y = 96 + idx * 52;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff9ee';
    ctx.fillText(r[0], 34, y);
    ctx.fillText(r[2], 276, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd97d';
    ctx.fillText(r[1], 236, y);
    ctx.fillText(r[3], 478, y);
  });

  const tex = new THREE.CanvasTexture(cvs);
  tex.minFilter = THREE.LinearFilter;
  const geo = new THREE.PlaneGeometry(2.45, 1.18);
  const mat = new THREE.MeshBasicMaterial({ map: tex });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(0.35, 3.05, -3.14);
  m.frustumCulled = false;
  return m;
}

export function buildBakeryInterior(scene, city = 'en') {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const b = createStaticBuilder();

  // 1. Sol damier chaleureux (crème & terre cuite douce)
  const tileW = 1.05;
  for (let ix = -4; ix <= 3; ix++) {
    for (let iz = -3; iz <= 3; iz++) {
      const alt = (ix + iz) & 1;
      b.box(tileW, 0.08, tileW, {
        x: (ix + 0.5) * tileW,
        y: -0.04,
        z: (iz + 0.5) * tileW,
        color: alt ? '#f5e6cc' : '#e4c59c',
        groundAo: false,
        jitter: 0.008,
      });
    }
  }

  // Tapis d'accueil devant l'entrée
  b.box(1.9, 0.03, 0.95, { x: -0.2, y: 0.015, z: 2.35, color: '#b54c3b', groundAo: false });

  // 2. Murs + boiseries basses + poutres
  b.box(8.8, 4.4, 0.28, { x: 0, y: 2.2, z: -3.4, color: '#fae9cd' });
  b.box(8.8, 1.15, 0.34, { x: 0, y: 0.58, z: -3.36, color: '#b07648' });
  b.box(8.8, 0.14, 0.38, { x: 0, y: 1.18, z: -3.34, color: '#cfa06e', groundAo: false });

  // Mur gauche + grande fenêtre ensoleillée
  b.box(0.28, 4.4, 7.2, { x: -4.2, y: 2.2, z: 0, color: '#f7e3c2' });
  b.box(0.34, 1.15, 7.2, { x: -4.16, y: 0.58, z: 0, color: '#b07648' });
  b.box(0.16, 1.65, 2.2, { x: -4.04, y: 2.35, z: 0.4, color: '#fff8ec', groundAo: false });
  b.box(0.18, 1.42, 1.96, { x: -4.02, y: 2.35, z: 0.4, color: '#ffe5a8', emissive: 0.85, groundAo: false });
  b.box(0.22, 0.07, 1.96, { x: -4.00, y: 2.35, z: 0.4, color: '#fff8ec', groundAo: false });
  b.box(0.22, 1.42, 0.07, { x: -4.00, y: 2.35, z: 0.4, color: '#fff8ec', groundAo: false });

  // Mur droit + escalier du fond montant vers ta chambre sous les toits !
  b.box(0.28, 4.4, 7.2, { x: 4.2, y: 2.2, z: 0, color: '#f7e3c2' });
  b.box(0.34, 1.15, 7.2, { x: 4.16, y: 0.58, z: 0, color: '#b07648' });
  for (let st = 0; st < 5; st++) {
    b.box(0.95, 0.24 * (st + 1), 0.44, { x: 3.55, y: 0.12 * (st + 1), z: -1.1 - st * 0.42, color: '#9c663c' });
  }
  // Porte de l'escalier menant à la chambre (« room above the bakery » / « Tu jest łóżko »)
  b.box(0.14, 1.95, 0.96, { x: 4.02, y: 2.15, z: -2.65, color: '#7d4e2d', groundAo: false });

  // Poutres bois au plafond
  for (const bz of [-2.2, 0.0, 2.2]) {
    b.box(8.6, 0.24, 0.26, { x: 0, y: 4.15, z: bz, color: '#8f5d38', groundAo: false });
  }

  // 3. Four à pain traditionnel en briques + sac de farine & rouleau (fond gauche)
  b.box(2.1, 1.15, 1.35, { x: -2.75, y: 0.58, z: -2.55, color: '#c47455' });
  b.cyl(0.95, 1.02, 1.25, 12, { x: -2.75, y: 1.72, z: -2.55, color: '#cc7b5b', groundAo: false });
  b.cyl(0.26, 0.30, 1.9, 8, { x: -2.75, y: 3.1, z: -2.65, color: '#b56a4e', groundAo: false });
  b.box(0.88, 0.64, 0.16, { x: -2.75, y: 1.50, z: -1.56, color: '#5c3c2e', groundAo: false });
  b.box(0.68, 0.46, 0.18, { x: -2.75, y: 1.48, z: -1.53, color: '#ff8a3d', emissive: 1.0, groundAo: false });
  // Gros sac de farine posé près du four
  b.cyl(0.30, 0.34, 0.68, 10, { x: -3.55, y: 0.34, z: -1.45, color: '#f5ecda' });

  // 4. Étagères murales de pains (pains blancs ET pains aux graines dorés) + cadre de l'ardoise
  b.box(2.65, 1.36, 0.10, { x: 0.35, y: 3.05, z: -3.22, color: '#8a5834', groundAo: false });
  b.box(3.8, 0.12, 0.55, { x: 0.55, y: 1.88, z: -3.02, color: '#a86e40', groundAo: false });
  for (let i = 0; i < 4; i++) {
    const lx = -0.85 + i * 0.95;
    const seeded = i % 2 === 1;
    b.sphere(0.24, 1, {
      x: lx, y: 2.08, z: -3.0,
      sx: 1.28, sy: 0.72, sz: 0.95,
      color: seeded ? '#b87635' : '#eab057',
      groundAo: false,
    });
  }

  // 5. Grand comptoir en bois + vitrine à pâtisseries (z = -0.55, laisse de la place aux clients devant !)
  const cz = -0.55;
  b.box(5.8, 0.96, 1.05, { x: 0.1, y: 0.48, z: cz, color: '#b87f50' });
  b.box(6.05, 0.12, 1.22, { x: 0.1, y: 1.00, z: cz, color: '#fff4e3', groundAo: false });

  // a) Plateau de croissants dorés (extrême gauche)
  b.box(0.95, 0.06, 0.68, { x: -2.15, y: 1.09, z: cz + 0.04, color: '#d9c4a3', groundAo: false });
  for (const [cx, oz] of [[-2.35, -0.12], [-1.95, -0.12], [-2.15, 0.16]]) {
    b.sphere(0.15, 1, { x: cx, y: 1.19, z: cz + oz, sx: 1.45, sy: 0.65, sz: 0.85, ry: 0.3, color: '#eab04d', groundAo: false });
  }

  // b) Panier de baguettes + miches de pain (centre-gauche)
  b.cyl(0.26, 0.22, 0.48, 10, { x: -1.12, y: 1.30, z: cz - 0.05, color: '#a86e40', groundAo: false });
  for (const [bx, rx] of [[-1.18, 0.18], [-1.08, -0.15], [-1.02, 0.12]]) {
    b.cyl(0.06, 0.06, 0.66, 8, { x: bx, y: 1.60, z: cz - 0.05, rx, rz: 0.14, color: '#e3a246', groundAo: false });
  }
  // Miche aux graines & miche blanche sur planche
  b.box(0.86, 0.05, 0.62, { x: -0.25, y: 1.09, z: cz + 0.05, color: '#c9935b', groundAo: false });
  b.sphere(0.19, 1, { x: -0.44, y: 1.21, z: cz + 0.05, sx: 1.25, sy: 0.75, sz: 0.95, color: '#b57132', groundAo: false });
  b.sphere(0.19, 1, { x: -0.04, y: 1.21, z: cz + 0.05, sx: 1.25, sy: 0.75, sz: 0.95, color: '#f0bc68', groundAo: false });

  // c) Beignets glacés / Doughnuts / Pączki (centre-droite)
  b.box(0.92, 0.06, 0.68, { x: 0.75, y: 1.09, z: cz + 0.04, color: '#d9c4a3', groundAo: false });
  const donutCols = ['#f28aa0', '#7a4830', '#f7cf68', '#f28aa0'];
  const donutPos = [[0.55, -0.12], [0.95, -0.12], [0.55, 0.16], [0.95, 0.16]];
  donutPos.forEach(([dx, oz], i) => {
    b.cyl(0.14, 0.14, 0.09, 10, { x: dx, y: 1.17, z: cz + oz, color: '#e8b366', groundAo: false });
    b.cyl(0.13, 0.13, 0.05, 10, { x: dx, y: 1.22, z: cz + oz, color: donutCols[i], groundAo: false });
  });

  // d) Cupcakes à la cerise + gâteau d'anniversaire + caisse rétro dorée (droite)
  for (const [ux, uz] of [[1.52, -0.10], [1.82, 0.12]]) {
    b.cyl(0.10, 0.08, 0.14, 8, { x: ux, y: 1.14, z: cz + uz, color: '#e08b6b', groundAo: false });
    b.sphere(0.12, 1, { x: ux, y: 1.25, z: cz + uz, color: '#fff3e6', groundAo: false });
    b.sphere(0.045, 1, { x: ux, y: 1.36, z: cz + uz, color: '#d93b34', groundAo: false });
  }
  b.cyl(0.28, 0.30, 0.22, 12, { x: 2.28, y: 1.19, z: cz - 0.06, color: '#fff5e6', groundAo: false });
  b.cyl(0.21, 0.22, 0.16, 12, { x: 2.28, y: 1.37, z: cz - 0.06, color: '#f28aa0', groundAo: false });
  b.box(0.52, 0.40, 0.42, { x: 2.75, y: 1.26, z: cz + 0.08, color: '#d9a441', groundAo: false });

  // 6. Lampes suspendues chaleureuses
  for (const lx of [-1.6, 1.6]) {
    b.cyl(0.025, 0.025, 1.15, 6, { x: lx, y: 3.55, z: cz, color: '#3b424d', groundAo: false });
    b.cone(0.36, 0.26, 10, { x: lx, y: 2.95, z: cz, color: '#df5c48', groundAo: false });
    b.sphere(0.16, 1, { x: lx, y: 2.82, z: cz, color: '#fff0c2', emissive: 1.0, groundAo: false });
  }

  const mesh = new THREE.Mesh(b.build(), createClayMaterial({ useVertexColor: true }));
  mesh.frustumCulled = false;
  group.add(mesh);

  const boardMesh = makeChalkboardMesh(city);
  group.add(boardMesh);

  return { group };
}
