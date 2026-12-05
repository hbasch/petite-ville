import * as THREE from 'three';

/**
 * Constructeur de géométrie statique fusionnée :
 * Permet d'empiler des centaines de pièces architecturales (murs, toits,
 * auvents, bancs, pavés, fenêtres) et de tout compiler en UN SEUL BufferGeometry
 * (donc 1 seul draw call GPU pour toute la place !).
 *
 * Calcule automatiquement une légère variation organique de couleur et une
 * occlusion ambiante (AO) précalculée par sommet (sol, sous-toits, creux).
 */
const _col = new THREE.Color();
const _mat = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _v = new THREE.Vector3();
const _n = new THREE.Vector3();
const _nMat = new THREE.Matrix3();

// Cache de primitives déjà non-indexées (évite des centaines d'allocations au démarrage)
const toNI = (g) => { const n = g.index ? g.toNonIndexed() : g; if (g.index) g.dispose(); return n; };
const PRIMS = {
  box: toNI(new THREE.BoxGeometry(1, 1, 1)),
  cyl8: toNI(new THREE.CylinderGeometry(1, 1, 1, 8, 1)),
  cyl12: toNI(new THREE.CylinderGeometry(1, 1, 1, 12, 1)),
  cyl16: toNI(new THREE.CylinderGeometry(1, 1, 1, 16, 1)),
  cone4: toNI(new THREE.ConeGeometry(1, 1, 4, 1)),
  cone8: toNI(new THREE.ConeGeometry(1, 1, 8, 1)),
  sphereLow: toNI(new THREE.IcosahedronGeometry(1, 1)),
  sphereMed: toNI(new THREE.IcosahedronGeometry(1, 2)),
  plane: toNI(new THREE.PlaneGeometry(1, 1)),
};

export function createStaticBuilder() {
  const positions = [];
  const normals = [];
  const colors = [];
  const aos = [];
  const emissives = [];

  /**
   * Ajoute une primitive transformée dans le tampon fusionné.
   * @param {THREE.BufferGeometry} srcGeo
   * @param {object} opts
   */
  function addGeo(srcGeo, opts = {}) {
    const {
      x = 0, y = 0, z = 0,
      rx = 0, ry = 0, rz = 0,
      sx = 1, sy = 1, sz = 1,
      color = '#ffffff',
      emissive = 0,
      aoBase = 1.0,
      groundAo = true,
      jitter = 0.025,
    } = opts;

    const geo = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo;
    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;

    _pos.set(x, y, z);
    _euler.set(rx, ry, rz);
    _quat.setFromEuler(_euler);
    _scale.set(sx, sy, sz);
    _mat.compose(_pos, _quat, _scale);
    _nMat.getNormalMatrix(_mat);

    _col.set(color);
    // Légère variation de teinte façon pâte à modeler faite main
    const j = (Math.sin(x * 12.7 + z * 7.3 + y * 5.1) * 0.5) * jitter;
    const r = Math.min(1, Math.max(0, _col.r + j));
    const g = Math.min(1, Math.max(0, _col.g + j * 0.8));
    const b = Math.min(1, Math.max(0, _col.b + j * 0.6));

    for (let i = 0; i < posAttr.count; i++) {
      _v.fromBufferAttribute(posAttr, i).applyMatrix4(_mat);
      _n.fromBufferAttribute(normAttr, i).applyMatrix3(_nMat).normalize();

      positions.push(_v.x, _v.y, _v.z);
      normals.push(_n.x, _n.y, _n.z);
      colors.push(r, g, b);

      // AO précalculée : assombrit doucement le contact au sol et les faces tournées vers le bas
      let ao = aoBase;
      if (groundAo && _v.y < 0.75) {
        const t = Math.max(0, _v.y) / 0.75;
        ao *= 0.72 + 0.28 * t;
      }
      if (_n.y < -0.2) ao *= 0.80;

      aos.push(ao);
      emissives.push(emissive);
    }

    if (srcGeo.index) geo.dispose();
  }

  function box(w, h, d, opts = {}) {
    addGeo(PRIMS.box, { ...opts, sx: w, sy: h, sz: d });
  }

  function cyl(rt, rb, h, segs, opts = {}) {
    if (rt === rb && (segs === 8 || segs === 12 || segs === 16)) {
      const prim = segs === 8 ? PRIMS.cyl8 : segs === 12 ? PRIMS.cyl12 : PRIMS.cyl16;
      addGeo(prim, { ...opts, sx: rt, sy: h, sz: rt });
    } else {
      const g = new THREE.CylinderGeometry(rt, rb, h, segs || 10, 1);
      addGeo(g, opts);
      g.dispose();
    }
  }

  function cone(r, h, segs, opts = {}) {
    if (segs === 4 || segs === 8) {
      addGeo(segs === 4 ? PRIMS.cone4 : PRIMS.cone8, { ...opts, sx: r, sy: h, sz: r });
    } else {
      const g = new THREE.ConeGeometry(r, h, segs || 8, 1);
      addGeo(g, opts);
      g.dispose();
    }
  }

  function sphere(r, detail, opts = {}) {
    addGeo(detail > 1 ? PRIMS.sphereMed : PRIMS.sphereLow, {
      ...opts,
      sx: r * (opts.sx || 1),
      sy: r * (opts.sy || 1),
      sz: r * (opts.sz || 1),
    });
  }

  /**
   * Toit à double pente (prisme triangulaire propre, 0 face inutile).
   */
  function gableRoof(w, h, d, opts = {}) {
    const hw = w * 0.5;
    const hd = d * 0.5;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(0, h);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -hd);
    addGeo(g, opts);
    g.dispose();
  }

  function build() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute('aAo', new THREE.Float32BufferAttribute(aos, 1));
    geo.setAttribute('aEmissive', new THREE.Float32BufferAttribute(emissives, 1));
    geo.computeBoundingSphere();
    return geo;
  }

  return { addGeo, box, cyl, cone, sphere, gableRoof, build };
}

/**
 * Attache des attributs aAo et aEmissive par défaut à une BufferGeometry (ex: instanced).
 */
export function ensureClayAttributes(geo, aoVal = 1.0, emissiveVal = 0.0, topBoost = false) {
  const count = geo.attributes.position.count;
  const ao = new Float32Array(count);
  const em = new Float32Array(count);
  const pos = geo.attributes.position;
  for (let i = 0; i < count; i++) {
    let a = aoVal;
    if (topBoost) {
      const y = pos.getY(i);
      a *= Math.min(1.08, Math.max(0.70, 0.84 + y * 0.14));
    }
    ao[i] = a;
    em[i] = emissiveVal;
  }
  geo.setAttribute('aAo', new THREE.BufferAttribute(ao, 1));
  geo.setAttribute('aEmissive', new THREE.BufferAttribute(em, 1));
  return geo;
}
