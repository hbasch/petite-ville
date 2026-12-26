/* Où l'on peut marcher : une grille de 35 cm tirée des obstacles du décor, et le plus court chemin entre deux points. */
export class Sol {
  constructor(d, facades, trottoir = 0) { this.tr = trottoir; const [[x0, x1], [y0, y1]] = d.marche, p = this.p = .35; Object.assign(this, { x0, y0, x1, y1, w: Math.ceil((x1 - x0) / p), h: Math.ceil((y1 - y0) / p) }); this.ob = d.obstacles; this.fa = facades; this.g = new Uint8Array(this.w * this.h); for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) this.g[j * this.w + i] = this.libre(x0 + (i + .5) * p, y0 + (j + .5) * p) ? 1 : 0; }
  /* un pas (dx, dy) depuis (x, y) ; contre un obstacle, on le longe, toujours du même côté tant qu'il gêne */
  longer(x, y, dx, dy) {
    if (this.libre(x + dx, y + dy)) { this.cote = 0; return [x + dx, y + dy]; }
    if (!this.libre(x, y)) { const m = this.proche(x, y), a = m[0] - x, b = m[1] - y, d = Math.hypot(a, b), k = Math.min(1, Math.hypot(dx, dy) / (d || 1)); return [x + a * k, y + b * k]; } /* quelqu'un s'est posé sur nous : on se dégage */
    const T = [.2, .4, .6, .8, 1, 1.2, 1.4], essai = (t, s) => { const c = Math.cos(t), z = Math.sin(t) * s, X = x + (dx * c - dy * z) * c, Y = y + (dx * z + dy * c) * c; return this.libre(X, Y) ? [X, Y] : null; };
    if (this.cote) for (const t of T) { const r = essai(t, this.cote); if (r) return r; }
    for (const t of T) for (const c of [1, -1]) { const r = essai(t, c); if (r) { this.cote = c; return r; } }
    return [x, y];
  }
  mur(x) { for (const l of this.fa) for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], [c, e] = l[i + 1]; if (x >= a && x <= c) return b + (e - b) * (x - a) / (c - a); } return 7.4; }
  libre(x, y) { if (x < this.x0 || x > this.x1 || y < this.y0 || y > this.y1 || y > this.mur(x) - .75) return false; for (const [a, b, r] of this.ob) if ((x - a) ** 2 + (y - b) ** 2 < (r + .24) ** 2) return false; return true; }
  droit(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .15); for (let i = 1; i <= n; i++) if (!this.libre(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; }
  /* hauteur du sol : les trottoirs longent les façades (« trottoir » dans ville.json = leur largeur) */
  hauteur(x, y) { for (const l of this.fa) for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], [c, e] = l[i + 1], L = Math.hypot(c - a, e - b), u = ((x - a) * (c - a) + (y - b) * (e - b)) / L, q = ((y - b) * (c - a) - (x - a) * (e - b)) / L; if (u > -.05 && u < L + .05 && q < .5) return .1 * Math.max(0, Math.min(1, (q + this.tr + .2) / .15)); } return 0; }
  proche(x, y) { let m = null, k = 1e9; for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) if (this.g[j * this.w + i]) { const a = this.x0 + (i + .5) * this.p, b = this.y0 + (j + .5) * this.p, d = (a - x) ** 2 + (b - y) ** 2; if (d < k) { k = d; m = [a, b, i, j]; } } return m; }
  aller(a, b) {
    if (this.libre(...b) && this.droit(a, b)) return [b]; const s = this.proche(...a), e = this.proche(...b), W = this.w, S = s[3] * W + s[2], E = e[3] * W + e[2], c = new Float32Array(W * this.h).fill(1e9), v = new Int32Array(W * this.h).fill(-1), h = k => Math.hypot(k % W - e[2], (k / W | 0) - e[3]);
    /* les cases à voir, en tas : la plus prometteuse est toujours en tête. Chercher un chemin ne doit jamais retenir une image. */
    const F = [], O = [], mettre = (k, o) => { let i = F.length; while (i) { const p = (i - 1) >> 1; if (O[p] <= o) break; F[i] = F[p]; O[i] = O[p]; i = p; } F[i] = k; O[i] = o; }, tirer = () => { const k = F[0], u = F.pop(), o = O.pop(), n = F.length; if (n) { let i = 0; for (;;) { let q = 2 * i + 1; if (q >= n) break; if (q + 1 < n && O[q + 1] < O[q]) q++; if (O[q] >= o) break; F[i] = F[q]; O[i] = O[q]; i = q; } F[i] = u; O[i] = o; } return k; }, vu = new Uint8Array(W * this.h); c[S] = 0; mettre(S, h(S));
    while (F.length) { const k = tirer(); if (k === E) break; if (vu[k]) continue; vu[k] = 1; const x = k % W, y = k / W | 0; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if ((!dx && !dy) || X < 0 || Y < 0 || X >= W || Y >= this.h) continue; const q = Y * W + X, z = c[k] + Math.hypot(dx, dy); if (this.g[q] && this.g[y * W + X] && this.g[Y * W + x] && z < c[q] - 1e-4) { c[q] = z; v[q] = k; mettre(q, z + h(q)); } } }
    let fin = E; if (v[E] < 0 && E !== S) { let m = 1e9; fin = S; for (let i = 0; i < c.length; i++) if (c[i] < 1e9) { const d = (i % W - e[2]) ** 2 + ((i / W | 0) - e[3]) ** 2; if (d < m) { m = d; fin = i; } } } /* hors d'atteinte (derrière une table, par exemple) : au plus près */
    const P = []; for (let k = fin; k !== -1 && k !== S; k = v[k]) P.unshift([this.x0 + (k % W + .5) * this.p, this.y0 + ((k / W | 0) + .5) * this.p]); if (fin === E && this.libre(...b)) P[P.length - 1] = b;
    const o = []; let i = -1, cur = a; while (i < P.length - 1) { let j = P.length - 1; while (j > i + 1 && !this.droit(cur, P[j])) j--; o.push(P[j]); cur = P[j]; i = j; } return o;
  }
}
