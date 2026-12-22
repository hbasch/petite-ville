/* Le décor : une image calculée d'avance, et sa carte de profondeur pour que les habitants passent derrière les objets.
   Un seul appel de dessin, quelle que soit la richesse de la ville. Repère de l'atelier : x droite, y fond, z haut. */
import * as T from './lib/three.module.min.js';
export const PROCHE = 40, LOIN = 220;
/* passer par un blob garde l'image lisible par WebGL même dans un cadre isolé */
export const lireImage = async url => { const r = await fetch(url); if (!r.ok) throw new Error('image ' + url); const u = URL.createObjectURL(await r.blob()), im = new Image(); im.src = u; await im.decode(); URL.revokeObjectURL(u); return im; };
const tex = async (url, lisse = true) => { const t = new T.Texture(await lireImage(url)); t.colorSpace = T.NoColorSpace; t.generateMipmaps = lisse; t.minFilter = lisse ? T.LinearMipmapLinearFilter : T.NearestFilter; t.magFilter = lisse ? T.LinearFilter : T.NearestFilter; t.needsUpdate = true; return t; };
export const chargerImage = tex;

export class Decor {
  constructor(cadre) {
    this.c = cadre; this.vue = { x: 0, y: 6, h: 14, l: 20 };
    this.mat = new T.ShaderMaterial({ depthTest: false, depthWrite: true, depthFunc: T.AlwaysDepth, uniforms: { a: { value: null }, b: { value: null }, p: { value: null }, k: { value: 0 }, f: { value: new T.Vector4() } },
      vertexShader: 'varying vec2 q; uniform vec4 f; void main(){ q = f.xy + (position.xy*.5+.5)*f.zw; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `varying vec2 q; uniform sampler2D a, b, p; uniform float k;
        void main(){ gl_FragColor = vec4(mix(texture2D(a, q).rgb, texture2D(b, q).rgb, k), 1.);
          float o = texture2D(p, q).r * 255.; if (o > 252.) gl_FragDepth = 1.;
          else { float d = ${cadre.D.toFixed(1)} + o / 250. * 18.6 - 12.; gl_FragDepth = .5 + .5 * (${((LOIN + PROCHE) / (LOIN - PROCHE)).toFixed(6)} - ${(2 * LOIN * PROCHE / (LOIN - PROCHE)).toFixed(6)} / d); } }` });
    this.mat.depthTest = true;
    this.objet = new T.Mesh(new T.PlaneGeometry(2, 2), this.mat); this.objet.frustumCulled = false; this.objet.renderOrder = -10;
    this.cam = new T.PerspectiveCamera(); this.cam.position.set(0, cadre.cam, cadre.D); this.cam.updateMatrixWorld(); this.cam.matrixAutoUpdate = false; this.fondu = 0;
  }
  montrer(t, doux = true) { const u = this.mat.uniforms; if (!u.a.value || !doux) { u.a.value = u.b.value = t; u.k.value = 0; this.fondu = 0; } else { if (this.fondu) u.a.value = u.b.value; u.b.value = t; u.k.value = 0; this.fondu = 1; } this.courante = t; }
  avancer(dt) { if (this.fondu) { const k = this.mat.uniforms.k; k.value = Math.min(1, k.value + dt / .7); if (k.value >= 1) { this.mat.uniforms.a.value = this.mat.uniforms.b.value; k.value = 0; this.fondu = 0; } } }
  /* cadrage : (x, y) = centre de la vue sur le plan de l'image, h = hauteur vue en mètres */
  cadrer(x, y, h, ratio) {
    const { L, H, D, cam, bas } = this.c; h = Math.min(h, H, L / ratio); const l = h * ratio; x = Math.max(-L / 2 + l / 2, Math.min(L / 2 - l / 2, x)); y = Math.max(bas + h / 2, Math.min(bas + H - h / 2, y)); this.vue = { x, y, h, l };
    this.mat.uniforms.f.value.set((x - l / 2 + L / 2) / L, (y - h / 2 - bas) / H, l / L, h / H); const k = PROCHE / D;
    this.cam.projectionMatrix.makePerspective((x - l / 2) * k, (x + l / 2) * k, (y + h / 2 - cam) * k, (y - h / 2 - cam) * k, PROCHE, LOIN); this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert();
  }
  /* point du monde (x, y, z) vers le plan de l'image, et écran (-1..1) vers le sol */
  versPlan(x, y, z = 0) { const k = this.c.D / (this.c.D + y); return [x * k, this.c.cam - (this.c.cam - z) * k]; }
  versEcran(x, y, z, W, H) { const [u, v] = this.versPlan(x, y, z), q = this.vue; return [(u - q.x + q.l / 2) / q.l * W, (1 - (v - q.y + q.h / 2) / q.h) * H]; }
  versSol(sx, sy) { const q = this.vue, u = q.x + sx * q.l / 2, v = q.y + sy * q.h / 2, t = this.c.cam / (this.c.cam - v); return [u * t, this.c.D * (t - 1)]; }
}
