/* Où l'on peut marcher : une grille de 35 cm tirée des obstacles du décor, et le plus court chemin entre deux points. */
export class Sol {
  constructor(d, facades) { const [[x0, x1], [y0, y1]] = d.marche, p = this.p = .35; Object.assign(this, { x0, y0, x1, y1, w: Math.ceil((x1 - x0) / p), h: Math.ceil((y1 - y0) / p) }); this.ob = d.obstacles; this.fa = facades; this.g = new Uint8Array(this.w * this.h); for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) this.g[j * this.w + i] = this.libre(x0 + (i + .5) * p, y0 + (j + .5) * p) ? 1 : 0; }
  mur(x) { for (const l of this.fa) for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], [c, e] = l[i + 1]; if (x >= a && x <= c) return b + (e - b) * (x - a) / (c - a); } return 7.4; }
  libre(x, y) { if (x < this.x0 || x > this.x1 || y < this.y0 || y > this.y1 || y > this.mur(x) - .75) return false; for (const [a, b, r] of this.ob) if ((x - a) ** 2 + (y - b) ** 2 < (r + .24) ** 2) return false; return true; }
  droit(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .15); for (let i = 1; i <= n; i++) if (!this.libre(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; }
  proche(x, y) { let m = null, k = 1e9; for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) if (this.g[j * this.w + i]) { const a = this.x0 + (i + .5) * this.p, b = this.y0 + (j + .5) * this.p, d = (a - x) ** 2 + (b - y) ** 2; if (d < k) { k = d; m = [a, b, i, j]; } } return m; }
  aller(a, b) {
    if (this.libre(...b) && this.droit(a, b)) return [b]; const s = this.proche(...a), e = this.proche(...b), W = this.w, S = s[3] * W + s[2], E = e[3] * W + e[2], c = new Float32Array(W * this.h).fill(1e9), v = new Int32Array(W * this.h).fill(-1), F = [S]; c[S] = 0; const h = k => Math.hypot(k % W - e[2], (k / W | 0) - e[3]);
    while (F.length) { let m = 0; for (let i = 1; i < F.length; i++) if (c[F[i]] + h(F[i]) < c[F[m]] + h(F[m])) m = i; const k = F.splice(m, 1)[0]; if (k === E) break; const x = k % W, y = k / W | 0; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if ((!dx && !dy) || X < 0 || Y < 0 || X >= W || Y >= this.h) continue; const q = Y * W + X, z = c[k] + Math.hypot(dx, dy); if (this.g[q] && this.g[y * W + X] && this.g[Y * W + x] && z < c[q] - 1e-4) { c[q] = z; v[q] = k; F.push(q); } } }
    if (v[E] < 0 && E !== S) return []; const P = []; for (let k = E; k !== -1 && k !== S; k = v[k]) P.unshift([this.x0 + (k % W + .5) * this.p, this.y0 + ((k / W | 0) + .5) * this.p]); if (this.libre(...b)) P[P.length - 1] = b;
    const o = []; let i = -1, cur = a; while (i < P.length - 1) { let j = P.length - 1; while (j > i + 1 && !this.droit(cur, P[j])) j--; o.push(P[j]); cur = P[j]; i = j; } return o;
  }
}
