import * as THREE from 'three';
import { createStaticBuilder } from './geo.js?v=10';
import { createClayMaterial } from './shaders.js?v=10';

/**
 * Intérieur 3D de la boulangerie « Chez Tom » :
 * - TOUT le décor (carrelage damier, murs boisés, four à pain rougeoyant, comptoir,
 *   étagères, baguettes, croissants, beignets, gâteau, lampes suspendues) est fusionné
 *   en UN SEUL mesh = 1 draw call GPU !
 * - 0 shadowMap, 0 lumière dynamique, courbure désactivée à l'intérieur.
 */
export function buildBakeryInterior(scene) {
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
        color: alt ? '#f5e6cc' : '#e6caa3',
        groundAo: false,
        jitter: 0.01,
      });
    }
  }

  // 2. Murs + boiseries basses + poutres
  // Mur du fond (z = -3.4)
  b.box(8.8, 4.4, 0.28, { x: 0, y: 2.2, z: -3.4, color: '#fae9cd' });
  b.box(8.8, 1.15, 0.34, { x: 0, y: 0.58, z: -3.36, color: '#b57c4e' });
  b.box(8.8, 0.14, 0.38, { x: 0, y: 1.18, z: -3.34, color: '#cfa06e', groundAo: false });

  // Mur gauche (x = -4.2) + grande fenêtre ensoleillée
  b.box(0.28, 4.4, 7.2, { x: -4.2, y: 2.2, z: 0, color: '#f7e3c2' });
  b.box(0.34, 1.15, 7.2, { x: -4.16, y: 0.58, z: 0, color: '#b57c4e' });
  // Fenêtre lumineuse sur le mur gauche
  b.box(0.16, 1.65, 2.2, { x: -4.04, y: 2.35, z: 0.4, color: '#fff8ec', groundAo: false });
  b.box(0.18, 1.42, 1.96, { x: -4.02, y: 2.35, z: 0.4, color: '#ffe5a8', emissive: 0.82, groundAo: false });
  b.box(0.22, 0.07, 1.96, { x: -4.00, y: 2.35, z: 0.4, color: '#fff8ec', groundAo: false });
  b.box(0.22, 1.42, 0.07, { x: -4.00, y: 2.35, z: 0.4, color: '#fff8ec', groundAo: false });

  // Mur droit (x = +4.2)
  b.box(0.28, 4.4, 7.2, { x: 4.2, y: 2.2, z: 0, color: '#f7e3c2' });
  b.box(0.34, 1.15, 7.2, { x: 4.16, y: 0.58, z: 0, color: '#b57c4e' });

  // Poutres bois au plafond
  for (const bz of [-2.2, 0.0, 2.2]) {
    b.box(8.6, 0.24, 0.26, { x: 0, y: 4.15, z: bz, color: '#8f5d38', groundAo: false });
  }

  // 3. Four à pain traditionnel en briques (fond gauche)
  b.box(2.1, 1.15, 1.35, { x: -2.6, y: 0.58, z: -2.55, color: '#c47455' });
  b.cyl(0.95, 1.02, 1.25, 12, { x: -2.6, y: 1.72, z: -2.55, color: '#cc7b5b', groundAo: false });
  b.cyl(0.26, 0.30, 1.9, 8, { x: -2.6, y: 3.1, z: -2.65, color: '#b56a4e', groundAo: false });
  // Bouche du four rougeoyante (braises chaudes bien visibles devant le dôme de briques)
  b.box(0.88, 0.64, 0.16, { x: -2.6, y: 1.50, z: -1.56, color: '#5c3c2e', groundAo: false });
  b.box(0.68, 0.46, 0.18, { x: -2.6, y: 1.48, z: -1.53, color: '#ff8a3d', emissive: 1.0, groundAo: false });

  // 4. Étagères murales remplies de pains et gâteaux (fond centre & droite)
  for (const sy of [1.85, 2.65]) {
    b.box(4.2, 0.12, 0.55, { x: 1.35, y: sy, z: -3.02, color: '#a86e40', groundAo: false });
    // Miches rondes dorées
    for (let i = 0; i < 4; i++) {
      b.sphere(0.24, 1, {
        x: -0.25 + i * 1.05, y: sy + 0.20, z: -3.0,
        sx: 1.25, sy: 0.72, sz: 0.95,
        color: i % 2 === 0 ? '#e3a148' : '#d68c3a',
        groundAo: false,
      });
    }
  }

  // Tableau noir "FRESH BREAD" au mur du fond
  b.box(1.75, 0.95, 0.08, { x: 0.0, y: 3.35, z: -3.22, color: '#8f5d38', groundAo: false });
  b.box(1.55, 0.76, 0.10, { x: 0.0, y: 3.35, z: -3.20, color: '#2e3836', groundAo: false });

  // 5. Grand comptoir en bois + vitrine à pâtisseries (z = -0.35)
  b.box(5.6, 0.96, 1.05, { x: 0.2, y: 0.48, z: -0.35, color: '#b87f50' });
  b.box(5.85, 0.12, 1.22, { x: 0.2, y: 1.00, z: -0.35, color: '#fff4e3', groundAo: false });

  // Plateaux sur le comptoir :
  // a) Croissants dorés (gauche)
  b.box(1.05, 0.06, 0.72, { x: -1.65, y: 1.09, z: -0.32, color: '#d9c4a3', groundAo: false });
  for (const [cx, cz] of [[-1.9, -0.45], [-1.45, -0.45], [-1.68, -0.18]]) {
    b.sphere(0.16, 1, { x: cx, y: 1.19, z: cz, sx: 1.45, sy: 0.65, sz: 0.85, ry: 0.3, color: '#eab04d', groundAo: false });
  }

  // b) Panier de baguettes (centre-gauche)
  b.cyl(0.28, 0.24, 0.52, 10, { x: -0.55, y: 1.32, z: -0.38, color: '#a86e40', groundAo: false });
  for (const [bx, bz, rx] of [[-0.62, -0.35, 0.18], [-0.52, -0.42, -0.15], [-0.46, -0.32, 0.12]]) {
    b.cyl(0.065, 0.065, 0.68, 8, { x: bx, y: 1.62, z: bz, rx, rz: 0.14, color: '#e3a246', groundAo: false });
  }

  // c) Beignets colorés / Doughnuts (centre-droite)
  b.box(1.05, 0.06, 0.72, { x: 0.65, y: 1.09, z: -0.32, color: '#d9c4a3', groundAo: false });
  const donutCols = ['#f28aa0', '#7a4830', '#f7cf68', '#f28aa0'];
  const donutPos = [[0.42, -0.46], [0.88, -0.46], [0.42, -0.18], [0.88, -0.18]];
  donutPos.forEach(([dx, dz], i) => {
    b.cyl(0.16, 0.16, 0.10, 10, { x: dx, y: 1.17, z: dz, color: '#e8b366', groundAo: false });
    b.cyl(0.15, 0.15, 0.05, 10, { x: dx, y: 1.23, z: dz, color: donutCols[i], groundAo: false });
  });

  // d) Gâteau d'anniversaire + caisse enregistreuse (droite)
  b.cyl(0.32, 0.34, 0.24, 12, { x: 1.85, y: 1.20, z: -0.35, color: '#fff5e6', groundAo: false });
  b.cyl(0.24, 0.25, 0.18, 12, { x: 1.85, y: 1.40, z: -0.35, color: '#f28aa0', groundAo: false });
  b.sphere(0.06, 1, { x: 1.85, y: 1.54, z: -0.35, color: '#d9453a', groundAo: false });
  // Caisse rétro dorée
  b.box(0.56, 0.42, 0.44, { x: 2.65, y: 1.27, z: -0.35, color: '#d9a441', groundAo: false });

  // 6. Lampes suspendues chaleureuses
  for (const lx of [-1.5, 1.5]) {
    b.cyl(0.025, 0.025, 1.15, 6, { x: lx, y: 3.55, z: -0.35, color: '#3b424d', groundAo: false });
    b.cone(0.36, 0.26, 10, { x: lx, y: 2.95, z: -0.35, color: '#df5c48', groundAo: false });
    b.sphere(0.16, 1, { x: lx, y: 2.82, z: -0.35, color: '#fff0c2', emissive: 1.0, groundAo: false });
  }

  const mesh = new THREE.Mesh(b.build(), createClayMaterial({ useVertexColor: true }));
  mesh.frustumCulled = false;
  group.add(mesh);

  return { group };
}

/**
 * Mini-jeu de service au comptoir (compréhension anglaise -> +£2 par commande réussie !).
 */
export const BAKERY_ITEMS = [
  { id: 'croissant', icon: '🥐', en: 'Croissant', fr: 'Croissant' },
  { id: 'baguette',  icon: '🥖', en: 'Baguette',  fr: 'Baguette' },
  { id: 'doughnut',  icon: '🍩', en: 'Doughnut',  fr: 'Beignet' },
  { id: 'cake',      icon: '🍰', en: 'Cake',      fr: 'Gâteau' },
];

export const BAKERY_ORDERS = [
  {
    customer: 'Mrs MacLeod',
    en: 'Good morning! Two warm croissants, please.',
    fr: 'Indice : écoute ou repère la viennoiserie demandée.',
    want: 'croissant',
    thanks: 'Lovely! Thank you so much!',
  },
  {
    customer: 'Mr Fraser',
    en: 'Hello! Can I have a fresh baguette, please?',
    fr: 'Indice : un grand pain croustillant.',
    want: 'baguette',
    thanks: 'Brilliant, it smells amazing!',
  },
  {
    customer: 'Ewan',
    en: 'Hi! One pink doughnut, please!',
    fr: 'Indice : une gourmandise sucrée glacée.',
    want: 'doughnut',
    thanks: 'Yum! Thanks a lot!',
  },
  {
    customer: 'Fiona',
    en: 'Hello! I’m here to pick up the birthday cake.',
    fr: 'Indice : c’est pour un anniversaire !',
    want: 'cake',
    thanks: 'Oh, it looks wonderful! Thank you!',
  },
];
