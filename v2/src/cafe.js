import * as THREE from 'three';
import { createStaticBuilder } from './geo.js?v=12';
import { createClayMaterial } from './shaders.js?v=12';

/**
 * Intérieur 3D du Café (« Le Petit Matin » / « Kawiarnia ») :
 * - TOUT le décor (parquet bois chaud, murs sauge & crème, machine expresso cuivre,
 *   comptoir, cloche à gâteaux, tables bistro, tableaux, lampes chaudes) fusionné
 *   en UN SEUL mesh = 1 draw call GPU !
 */
export function buildCafeInterior(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const b = createStaticBuilder();

  // 1. Parquet chaleureux (lattes alternées)
  for (let ix = -4; ix <= 3; ix++) {
    for (let iz = -3; iz <= 3; iz++) {
      const alt = (ix * 3 + iz) & 1;
      b.box(1.05, 0.08, 1.05, {
        x: (ix + 0.5) * 1.05,
        y: -0.04,
        z: (iz + 0.5) * 1.05,
        color: alt ? '#c79765' : '#ba8856',
        groundAo: false,
        jitter: 0.012,
      });
    }
  }

  // 2. Murs crème & soubassement bleu pétrole / sauge cosy
  b.box(8.8, 4.4, 0.28, { x: 0, y: 2.2, z: -3.4, color: '#f7ebd4' });
  b.box(8.8, 1.25, 0.34, { x: 0, y: 0.62, z: -3.36, color: '#3b576e' });
  b.box(8.8, 0.12, 0.38, { x: 0, y: 1.26, z: -3.34, color: '#e6d3b3', groundAo: false });

  // Mur gauche + grande baie vitrée donnant sur la place
  b.box(0.28, 4.4, 7.2, { x: -4.2, y: 2.2, z: 0, color: '#f3e4c9' });
  b.box(0.34, 1.25, 7.2, { x: -4.16, y: 0.62, z: 0, color: '#3b576e' });
  b.box(0.16, 1.85, 2.6, { x: -4.04, y: 2.38, z: 0.3, color: '#fff8ec', groundAo: false });
  b.box(0.18, 1.62, 2.34, { x: -4.02, y: 2.38, z: 0.3, color: '#ffe8b5', emissive: 0.85, groundAo: false });
  b.box(0.22, 0.07, 2.34, { x: -4.00, y: 2.38, z: 0.3, color: '#fff8ec', groundAo: false });
  b.box(0.22, 1.62, 0.07, { x: -4.00, y: 2.38, z: 0.3, color: '#fff8ec', groundAo: false });

  // Mur droit + 2 petits cadres illustrés
  b.box(0.28, 4.4, 7.2, { x: 4.2, y: 2.2, z: 0, color: '#f3e4c9' });
  b.box(0.34, 1.25, 7.2, { x: 4.16, y: 0.62, z: 0, color: '#3b576e' });
  for (const [fz, fc] of [[-1.0, '#e46b52'], [0.8, '#5ea88c']]) {
    b.box(0.10, 0.92, 0.72, { x: 4.02, y: 2.35, z: fz, color: '#7a4f30', groundAo: false });
    b.box(0.12, 0.72, 0.54, { x: 4.00, y: 2.35, z: fz, color: fc, groundAo: false });
  }

  // 3. Étagère à tasses & théières au mur du fond
  b.box(4.8, 0.12, 0.52, { x: 0, y: 2.05, z: -3.02, color: '#8f5d38', groundAo: false });
  b.box(4.8, 0.12, 0.52, { x: 0, y: 2.80, z: -3.02, color: '#8f5d38', groundAo: false });
  const mugCols = ['#e46b52', '#f2c15a', '#2a9d8f', '#f5e6cc', '#d67e8a'];
  for (let i = 0; i < 5; i++) {
    b.cyl(0.12, 0.10, 0.22, 8, { x: -1.7 + i * 0.85, y: 2.22, z: -3.0, color: mugCols[i], groundAo: false });
    b.sphere(0.18, 1, { x: -1.5 + i * 0.78, y: 3.02, z: -3.0, color: mugCols[(i + 2) % 5], groundAo: false });
  }

  // 4. Comptoir du café + machine expresso en cuivre + cloche à gâteaux
  b.box(5.4, 0.96, 1.02, { x: 0, y: 0.48, z: -0.45, color: '#355066' });
  b.box(5.68, 0.12, 1.18, { x: 0, y: 1.00, z: -0.45, color: '#f2dfb8', groundAo: false });

  // Machine expresso cuivre rétro (gauche du comptoir)
  b.box(0.95, 0.68, 0.56, { x: -1.65, y: 1.40, z: -0.48, color: '#c9744a', groundAo: false });
  b.cyl(0.16, 0.16, 0.28, 10, { x: -1.65, y: 1.84, z: -0.48, color: '#e6b05c', groundAo: false });
  b.cyl(0.08, 0.07, 0.14, 8, { x: -1.85, y: 1.15, z: -0.22, color: '#fff8ec', groundAo: false });
  b.cyl(0.08, 0.07, 0.14, 8, { x: -1.45, y: 1.15, z: -0.22, color: '#fff8ec', groundAo: false });

  // Théière + tasses servies (centre-droit)
  b.sphere(0.20, 1, { x: 0.85, y: 1.24, z: -0.40, color: '#2a9d8f', groundAo: false });
  b.cyl(0.09, 0.07, 0.14, 8, { x: 1.28, y: 1.14, z: -0.35, color: '#fff8ec', groundAo: false });

  // Cloche à gâteau (droite)
  b.cyl(0.36, 0.38, 0.08, 12, { x: 1.95, y: 1.10, z: -0.45, color: '#fff8ec', groundAo: false });
  b.cyl(0.26, 0.28, 0.22, 12, { x: 1.95, y: 1.24, z: -0.45, color: '#f2c15a', groundAo: false });
  b.cyl(0.26, 0.26, 0.07, 12, { x: 1.95, y: 1.37, z: -0.45, color: '#7a4830', groundAo: false });

  // 5. Petites plantes en pot & suspensions lumineuses chaudes
  b.cyl(0.24, 0.18, 0.36, 8, { x: -3.2, y: 0.18, z: -2.5, color: '#c46a49' });
  b.sphere(0.36, 1, { x: -3.2, y: 0.58, z: -2.5, color: '#5fa35b', groundAo: false });
  b.cyl(0.24, 0.18, 0.36, 8, { x: 3.2, y: 0.18, z: -2.5, color: '#c46a49' });
  b.sphere(0.36, 1, { x: 3.2, y: 0.58, z: -2.5, color: '#6cb064', groundAo: false });

  for (const lx of [-1.6, 0.0, 1.6]) {
    b.cyl(0.022, 0.022, 1.25, 6, { x: lx, y: 3.60, z: -0.45, color: '#2e353d', groundAo: false });
    b.sphere(0.17, 1, { x: lx, y: 2.90, z: -0.45, color: '#ffdf91', emissive: 1.0, groundAo: false });
  }

  const mesh = new THREE.Mesh(b.build(), createClayMaterial({ useVertexColor: true }));
  mesh.frustumCulled = false;
  group.add(mesh);

  return { group };
}
