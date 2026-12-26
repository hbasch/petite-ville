"""python decoller.py <dossier d'un décor rangé> [...] : écarte les surfaces posées exactement l'une sur l'autre, qui clignotent quand la caméra bouge.
Lit decor.bin et decor3d.json, sans rien recuire : la plus petite des deux pièces (étiquette, dalle, montant) est poussée de quelques millimètres, tout le reste est gardé tel quel.
Appelé par ranger.py. À relancer à la main si un decor.bin vient d'ailleurs ; une deuxième passe ne change rien."""
import sys, json, gzip, numpy as np, numba as nb
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
SEUIL, ECART, MAXI, K = .0020, .0032, .016, .0105   # en mètres : trop près, écart voulu, poussée la plus grande ; K : la rondeur du monde (jeu.js), qui creuse les grandes faces plus que les petites
def lire(d):
    I = json.load(open(f'{d}/decor3d.json')); o = np.frombuffer(gzip.decompress(open(f'{d}/decor.bin', 'rb').read()), np.uint8); n, m = I['sommets'], I['triangles'] * 3
    P = np.stack([(np.cumsum(o[2 * c * n:(2 * c + 1) * n].astype(np.int64) + (o[(2 * c + 1) * n:(2 * c + 2) * n].astype(np.int64) << 8)) & 65535).astype(np.uint16).view(np.int16) for c in range(3)], 1); q = 6 * n
    oct = lambda k: np.stack([np.cumsum(o[q + c * n:q + (c + 1) * n].astype(np.int64)).astype(np.uint8) for c in range(k)], 1); N = oct(3).view(np.int8); q += 3 * n; C = oct(4); q += 4 * n; J = oct(3); q += 3 * n; S = oct(3); q += 3 * n
    return I, o, P, N, C, J, S, indices(sum(o[q + k * m:q + (k + 1) * m].astype(np.int64) << (8 * k) for k in range(4))).reshape(-1, 3)
@nb.njit(cache=True)
def indices(e):
    F = np.empty_like(e); h = 0
    for i in range(len(e)):
        F[i] = h - e[i]
        if F[i] == h: h += 1
    return F
def ecrire(d, o, P):
    pl = []
    for c in range(3): a = P[:, c].astype(np.int64); e = np.diff(a, prepend=0) & 65535; pl += [(e & 255).astype(np.uint8).tobytes(), (e >> 8).astype(np.uint8).tobytes()]
    open(f'{d}/decor.bin', 'wb').write(gzip.compress(b''.join(pl) + o[6 * len(P):].tobytes(), 9, mtime=0))
@nb.njit(cache=True)
def plan(A, i, j, k):   # hauteur k = a.u + b.v + c du plan d'un triangle
    u1, v1, w1 = A[1, i] - A[0, i], A[1, j] - A[0, j], A[1, k] - A[0, k]; u2, v2, w2 = A[2, i] - A[0, i], A[2, j] - A[0, j], A[2, k] - A[0, k]; D = u1 * v2 - u2 * v1
    if abs(D) < 1e-12: return 0., 0., 0.
    a, b = (w1 * v2 - w2 * v1) / D, (u1 * w2 - u2 * w1) / D; return a, b, A[0, k] - a * A[0, i] - b * A[0, j]
@nb.njit(cache=True)
def commun(A, B, i, j, X):   # partie commune de deux triangles vus de face ; rend le nombre de points et la surface
    n = 3
    for q in range(3): X[q, 0] = A[q, i]; X[q, 1] = A[q, j]
    s = 1. if (B[1, i] - B[0, i]) * (B[2, j] - B[0, j]) - (B[2, i] - B[0, i]) * (B[1, j] - B[0, j]) > 0 else -1.; Y = np.empty((12, 2))
    for e in range(3):
        x0, y0, dx, dy = B[e, i], B[e, j], B[(e + 1) % 3, i] - B[e, i], B[(e + 1) % 3, j] - B[e, j]; m = 0
        for q in range(n):
            r = (q + 1) % n; a = s * (dx * (X[q, 1] - y0) - dy * (X[q, 0] - x0)); b = s * (dx * (X[r, 1] - y0) - dy * (X[r, 0] - x0))
            if a >= 0: Y[m] = X[q]; m += 1
            if (a > 0 and b < 0) or (a < 0 and b > 0): t = a / (a - b); Y[m, 0] = X[q, 0] + t * (X[r, 0] - X[q, 0]); Y[m, 1] = X[q, 1] + t * (X[r, 1] - X[q, 1]); m += 1
        n = m; X[:n] = Y[:n]
        if n < 3: return 0, 0.
    a = 0.
    for q in range(1, n - 1): a += (X[q, 0] - X[0, 0]) * (X[q + 1, 1] - X[0, 1]) - (X[q + 1, 0] - X[0, 0]) * (X[q, 1] - X[0, 1])
    return n, abs(a) / 2
@nb.njit(cache=True)
def paires(V, W, F, N, axe, piece, teinte, deb, tri, bas, c0, nu, pas, seuil, ecart):
    """toutes les paires de faces presque confondues ; « V » : le monde plat, « W » : le monde arrondi"""
    out = []; X = np.empty((12, 2)); A, B, Aw, Bw = np.empty((3, 3)), np.empty((3, 3)), np.empty((3, 3)), np.empty((3, 3)); L = ((1, 2), (0, 2), (0, 1))
    for c in range(len(deb) - 1):
        for p in range(deb[c], deb[c + 1]):
            a = tri[p]
            for r in range(p + 1, deb[c + 1]):
                b = tri[r]
                if bas[b, 0] > bas[a, 1] + .012: break   # triées de l'arrière vers l'avant
                if piece[a] == piece[b] or N[a, 0] * N[b, 0] + N[a, 1] * N[b, 1] + N[a, 2] * N[b, 2] < .99: continue
                k = axe[a]; i, j = L[k]; gi = max(bas[a, 2], bas[b, 2]); gj = max(bas[a, 4], bas[b, 4])
                if gi > min(bas[a, 3], bas[b, 3]) or gj > min(bas[a, 5], bas[b, 5]) or (np.floor((gi - c0[0]) / pas)) * nu + np.floor((gj - c0[1]) / pas) != c: continue   # chaque paire une seule fois
                t = 0
                for q in range(9): t = max(t, abs(teinte[a, q] - teinte[b, q]))
                if t < 8: continue   # même couleur, même lumière : rien à voir
                for q in range(3): A[q] = V[F[a, q]]; B[q] = V[F[b, q]]; Aw[q] = W[F[a, q]]; Bw[q] = W[F[b, q]]
                n, s = commun(A, B, i, j, X)
                if s < 3e-5: continue
                pa, pb, qa, qb = plan(A, i, j, k), plan(B, i, j, k), plan(Aw, i, j, k), plan(Bw, i, j, k); mi, ma = 1e9, -1e9
                for q in range(n):
                    u, v = X[q]; h = ((pb[0] - pa[0]) * u + (pb[1] - pa[1]) * v + pb[2] - pa[2]) * N[a, k]; mi = min(mi, h); ma = max(ma, h)
                    if k == 1: h = ((qb[0] - qa[0]) * u + (qb[1] - qa[1]) * v + qb[2] - qa[2]) * N[a, k]; mi = min(mi, h); ma = max(ma, h)
                if mi > seuil or ma < -seuil or (mi < -2 * ecart and ma > 2 * ecart): continue   # assez loin, ou elles se croisent vraiment
                out.append((a, b, mi, ma, s))
    return out
@nb.njit(cache=True)
def pousser(F, soude, N, s, D):
    for f in np.flatnonzero(s):
        for q in range(3):
            w = soude[F[f, q]]; c = D[w, 0] * N[f, 0] + D[w, 1] * N[f, 1] + D[w, 2] * N[f, 2]
            if (s[f] > 0 and c < s[f]) or (s[f] < 0 and c > s[f]): D[w] += N[f] * (s[f] - c)
def deplier(P, N, E):
    """le format s'arrête à 40 m : le lointain (rochers, coupoles) y est écrasé sur un seul plan. Ce qui regarde la caméra est ramené devant, le bas plus près que le haut, comme sur une colline"""
    q = np.flatnonzero((P[:, 2] * E < -39.98) & (N[:, 2] > 12))
    if not len(q): return P
    y = P[q, 1] * E; P = P.copy(); P[q, 2] = np.round((-39.95 + (y.max() - y) * .025) / E).astype(np.int16); return P
def traiter(d, courbe=None, tours=8, dire=True):
    I, o, P, N0, C, J, S, F = lire(d); P1, E = P.copy(), I['echelle'] / 32767; P = deplier(P, N0, E); P0 = P.copy(); courbe = 'villes' in d if courbe is None else courbe; m = C[F[:, 0], 3]
    # une pièce : des faces qui se touchent et ont la même couleur
    _, soude = np.unique(np.concatenate([P.astype(np.int32), C.astype(np.int32)], 1), axis=0, return_inverse=True); soude = soude.ravel(); n = soude.max() + 1; G = soude[F]; piece = connected_components(coo_matrix((np.ones(2 * len(F), np.int8), (np.r_[G[:, 0], G[:, 0]], np.r_[G[:, 1], G[:, 2]])), (n, n)), directed=False)[1][G[:, 0]]
    teinte = np.concatenate([np.round(x[F, :3].astype(float).mean(1)) for x in (C, J, S)], 1); D0 = np.zeros((n, 3)); trop = 0; maxi = np.full(n, MAXI); maxi[soude[P[:, 2] * E < -30]] = .08   # au lointain, on peut pousser davantage
    for tour in range(tours):
        V = P * E; a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; X = np.cross(b - a, c - a); aire = np.linalg.norm(X, axis=1) / 2; N = X / np.maximum(aire * 2, 1e-12)[:, None]; N *= np.where((N * N0[F].astype(float).sum(1)).sum(1) < 0, -1., 1.)[:, None]; axe = np.abs(N).argmax(1); W = V.copy()
        if courbe: W[:, 1] -= K * V[:, 2] ** 2
        taille = np.bincount(piece, aire); L = ((1, 2), (0, 2), (0, 1)); R = []; pas = .25
        for k in range(3):
            for sg in (-1, 1):
                q = np.flatnonzero((aire > 4e-6) & (N[:, k] * sg > .55) & (m != 18))   # 18 : les dalles du sol, déjà réglées par dalles.py
                i, j = L[k]
                if not len(q): continue
                T = V[F[q]]; b_ = np.zeros((len(F), 6)); b_[q] = np.stack([T[..., k].min(1), T[..., k].max(1), T[..., i].min(1), T[..., i].max(1), T[..., j].min(1), T[..., j].max(1)], 1); c0 = np.array([T[..., i].min(), T[..., j].min()]) - .01; r = np.floor((b_[q][:, 2:] - np.repeat(c0, 2)) / pas).astype(np.int64); nu = int(r[:, 3].max()) + 1; nc = (int(r[:, 1].max()) + 1) * nu
                x, y = r[:, 1] - r[:, 0] + 1, r[:, 3] - r[:, 2] + 1; e = np.repeat(np.arange(len(q)), x * y); z = np.arange(len(e)) - np.repeat(np.cumsum(x * y) - x * y, x * y); cel = (r[e, 0] + z // y[e]) * nu + r[e, 2] + z % y[e]; f = q[e]; s = np.lexsort((b_[f, 0], cel)); deb = np.searchsorted(cel[s], np.arange(nc + 1))
                R += [p for p in paires(V, W, F, N, np.full(len(F), k), piece, teinte, deb, f[s], b_, c0, nu, pas, SEUIL, ECART) if axe[p[0]] == k]
        if dire: print(f'  tour {tour + 1} : {len(R)} paires de faces confondues, {sum(p[4] for p in R):.2f} m²', flush=True)
        if not R or tour == tours - 1: break
        R = np.array(R); a, b = R[:, 0].astype(int), R[:, 1].astype(int); pt = taille[piece[b]] <= taille[piece[a]]; f = np.where(pt, b, a); mi, ma = np.where(pt, R[:, 2], -R[:, 3]), np.where(pt, R[:, 3], -R[:, 2])
        s = np.where(mi + ma > -.0008, ECART - mi, -ECART - ma)   # à égalité, la petite passe devant
        # toutes les faces d'un même côté de la pièce avancent ensemble
        cle = np.concatenate([piece[:, None], np.round(N * 12).astype(np.int64), np.round((N * V[F[:, 0]]).sum(1) / .004).astype(np.int64)[:, None]], 1); _, g = np.unique(cle, axis=0, return_inverse=True); g = g.ravel(); haut, bas = np.zeros(g.max() + 1), np.zeros(g.max() + 1); np.maximum.at(haut, g[f], s); np.minimum.at(bas, g[f], s); s = np.where(haut > 0, haut, bas)[g]
        D = np.zeros((n, 3)); pousser(F, soude, N, s, D); l = np.linalg.norm(D0 + D, axis=1); ok = l < maxi; trop = int((~ok & (np.abs(D).sum(1) > 0)).sum()); D[~ok] = 0; D0 += D; Q = P0 + D0[soude] / E; P = np.clip(np.round(Q), -32767, 32767).astype(np.int16)
    if (P != P1).any(): ecrire(d, o, P)
    if dire: print(f'{d} : {int((P != P0).any(1).sum())} sommets déplacés sur {len(P)}, au plus {np.abs((P.astype(int) - P0) * E).max() * 1000:.0f} mm, {trop} au maximum')
if __name__ == '__main__':
    for d in sys.argv[1:]: traiter(d.rstrip('/'))
