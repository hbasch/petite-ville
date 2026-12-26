"""python dalles.py <dossier d'une ville rangée> [...] : le sol sans scintillement.
Un pavé taillé (un dessus et quatre biseaux) laisse des joints plus fins qu'un point d'écran dès qu'on s'éloigne : ils apparaissent et disparaissent à chaque pas.
Ici, chaque pavé devient une seule face qui va jusqu'au milieu du joint (matière « dalle »), et le jeu dessine le joint et le biseau par calcul, avec une largeur stable (decor.js, « vD »).
Le fichier perd au passage un cinquième de ses sommets. Appelé par ranger.py, après decoller.py. Une deuxième passe ne change rien."""
import sys, json, gzip, os, numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from decoller import lire
PAVE, DALLE, PAS = 3, 18, .02   # PAS : unité des longueurs de dalle, en mètres
def ecrire(d, I, P, N, C, J, S, F, X):
    pl = []; oct = lambda x, n: [((x >> (8 * k)) & 255).astype(np.uint8).tobytes() for k in range(n)]
    for c in range(3): pl += oct(np.diff(P[:, c].astype(np.int64), prepend=0) & 65535, 2)
    for A in (N, C, J, S):
        for c in range(A.shape[1]): pl += oct(np.diff(A[:, c].astype(np.int64), prepend=0) & 255, 1)
    f = F.ravel().astype(np.int64); pl += oct(np.maximum.accumulate(np.concatenate([[-1], f[:-1]])) + 1 - f, 4)
    for c in range(5): pl += oct(X[:, c].astype(np.int64), 1)   # à la fin : place dans la dalle (u, v), longueurs, orientation
    open(f'{d}/decor.bin', 'wb').write(gzip.compress(b''.join(pl), 9, mtime=0)); json.dump(I, open(f'{d}/decor3d.json', 'w'))
def contour(T):
    """les coins d'un dessus, dans l'ordre ; None s'il n'a pas un seul bord"""
    e = {}
    for a, b, c in T:
        for i, j in ((a, b), (b, c), (c, a)):
            if (j, i) in e: del e[j, i]
            else: e[i, j] = 1
    s = dict(e.keys())
    if len(s) != len(e) or not s: return None
    r = [next(iter(s))]
    while s.get(r[-1], r[0]) != r[0]:
        r.append(s[r[-1]])
        if len(r) > len(s): return None
    return r if len(r) == len(s) else None
def rentre(Q, m):
    """contour convexe élargi de m"""
    e = np.roll(Q, -1, 0) - Q; e /= np.maximum(np.linalg.norm(e, axis=1), 1e-9)[:, None]; n = np.stack([e[:, 1], -e[:, 0]], 1); a = np.sum(Q[:, 0] * np.roll(Q[:, 1], -1) - Q[:, 1] * np.roll(Q[:, 0], -1)); n *= 1 if a > 0 else -1; p = np.roll(n, 1, 0)
    return Q + m * (n + p) / np.maximum(1 + (n * p).sum(1), .3)[:, None]
def serrer(R):
    """rectangles droits (x0, y0, x1, y1) : là où deux pavés de rangs voisins se chevauchent, chacun recule de moitié ; sans cela le joint de l'un mord sur l'autre (12 mm sont permis : le joint couvre le joint)"""
    R = R.copy(); c = (R[:, :2] + R[:, 2:]) / 2; p = cKDTree(c).query_pairs(float(np.linalg.norm(R[:, 2:] - R[:, :2], axis=1).max()), output_type='ndarray')
    for _ in range(3):
        a, b = p[:, 0], p[:, 1]; k = R[a, 1] + R[a, 3] > R[b, 1] + R[b, 3]; a, b = np.where(k, b, a), np.where(k, a, b); dx = np.minimum(R[a, 2], R[b, 2]) - np.maximum(R[a, 0], R[b, 0]); dy = R[a, 3] - R[b, 1]; o = np.flatnonzero((dx > .004) & (dy > .0132) & (dy < .08))
        if not len(o): break
        h, l = np.zeros(len(R)), np.zeros(len(R)); np.maximum.at(h, a[o], dy[o] / 2 - .006); np.maximum.at(l, b[o], dy[o] / 2 - .006); R[:, 3] -= h; R[:, 1] += l
    return R
def etages(Z, pierre, classe):
    """un numéro par pierre (0 à 5), jamais le même pour deux voisines : le jeu les écarte d'un tiers de millimètre, sinon leurs bords communs clignotent"""
    n = pierre.max() + 1; lo, hi = np.full((n, 2), 1e9), np.full((n, 2), -1e9); np.minimum.at(lo, pierre, Z.min(1)); np.maximum.at(hi, pierre, Z.max(1)); cl = np.zeros(n, int); cl[pierre] = classe; et = np.zeros(n, int)
    for c in np.unique(cl):
        k = np.flatnonzero(cl == c); p = cKDTree((lo[k] + hi[k]) / 2).query_pairs(float(np.linalg.norm(hi[k] - lo[k], axis=1).max()) + .01, output_type='ndarray')
        if not len(p): continue
        a, b = k[p[:, 0]], k[p[:, 1]]; o = (np.minimum(hi[a], hi[b]) - np.maximum(lo[a], lo[b])).min(1) > 0; V = [[] for _ in range(n)]
        for i, j in zip(a[o], b[o]): V[i].append(j); V[j].append(i)
        et[k] = -1
        for i in k:
            pris = {et[j] for j in V[i]}; et[i] = next((e for e in range(6) if e not in pris), 5)
    return et[pierre]
def pieces(P, F, q):
    """les morceaux d'un même tenant parmi les triangles q : leur numéro, triangle par triangle"""
    _, s = np.unique(P[F[q]].reshape(-1, 3), axis=0, return_inverse=True); s = s.reshape(-1, 3); n = s.max() + 1
    return s, connected_components(coo_matrix((np.ones(2 * len(q)), (np.r_[s[:, 0], s[:, 0]], np.r_[s[:, 1], s[:, 2]])), (n, n)), directed=False)[1][s[:, 0]]
def fermer(P, N, F, m, E):
    """les fentes de quelques millimètres entre deux pierres d'une même marche, ou deux planches : les deux bords se rejoignent, il reste le creux des biseaux"""
    P, N = P.copy(), N.copy(); total = 0
    for mat in (2, 4):
        q = np.flatnonzero(m == mat)
        if not len(q): continue
        g = pieces(P, F, q)[1]; X = P[F[q]] * E; n = g.max() + 1; lo, hi = np.full((n, 3), 1e9), np.full((n, 3), -1e9); np.minimum.at(lo, g, X.min(1)); np.maximum.at(hi, g, X.max(1)); t = hi - lo; k = np.flatnonzero((t[:, [0, 2]].min(1) > .08) & (t[:, 1] > .03)); vp = np.zeros(len(P), int) - 1; vp[F[q].ravel()] = np.repeat(g, 3)
        for ax, aut in ((0, (1, 2)), (2, (0, 1))):
            c = np.stack([hi[k][:, ax], *(hi[k][:, a] for a in aut)], 1); d = np.stack([lo[k][:, ax], *(hi[k][:, a] for a in aut)], 1); dist, j = cKDTree(d).query(c, distance_upper_bound=.04)
            for i, (e, jj) in enumerate(zip(dist, j)):
                if jj >= len(k): continue
                a, b = k[i], k[jj]; f = lo[b, ax] - hi[a, ax]
                if a == b or not .002 < f < .02: continue
                mi = (lo[b, ax] + hi[a, ax]) / 2; total += 1
                for p, bord in ((a, hi[a, ax]), (b, lo[b, ax])):   # le bord caché prend l'orientation du dessus ou du devant : plus d'arête à cerner
                    v = np.flatnonzero((vp == p) & (np.abs(P[:, ax] * E - bord) < .002)); w = v[np.abs(N[v, ax].astype(int)) > 60]; P[v, ax] = np.round(mi / E); N[w] = np.where((P[w, 1] * E > hi[p, 1] - .03)[:, None], [0, 127, 0], [0, 0, 127] if ax == 0 else [0, 127, 0])
    return P, N, total
def traiter(d):
    I, o, P, N, C, J, S, F = lire(d); E = I['echelle'] / 32767
    if 'dalle' in I['matieres']: print(d, ': déjà fait'); return
    while len(I['matieres']) < DALLE: I['matieres'].append('-')
    I['matieres'].append('dalle'); m = C[F[:, 0], 3]; q = np.flatnonzero(m == PAVE); P, N, fentes = fermer(P, N, F, m, E); so, piece = pieces(P, F, q); ordre = np.argsort(piece, kind='stable'); q, so = q[ordre], so[ordre]; bornes = np.flatnonzero(np.r_[True, np.diff(piece[ordre]) > 0, True])
    haut = (N[F[q], 1] >= 126).all(1); ote = np.zeros(len(F), bool); neuf, faces, extra, ou, pierre = [], [], [], [], []; compte = {}; base = len(P); X = P * E
    for a, b in zip(bornes, bornes[1:]):
        t = q[a:b][haut[a:b]]; bi = q[a:b][~haut[a:b]]
        if not len(t): continue
        T = so[a:b][haut[a:b]]; id_ = dict(zip(T.ravel().tolist(), F[t].ravel().tolist())); r = contour(T.tolist()); y = float(X[F[t], 1].mean())
        if r is None or len(r) not in (4, 8) or np.ptp(X[F[t], 1]) > .004: compte['autre'] = compte.get('autre', 0) + 1; continue
        v = np.array([id_[k] for k in r]); Q = X[v][:, [0, 2]]
        if len(bi):   # largeur du biseau : le coin le plus loin du dessus
            Z = X[np.unique(F[bi])][:, [0, 2]]; e = np.roll(Q, -1, 0) - Q; l = np.linalg.norm(e, axis=1); g = np.abs(((Z[:, None] - Q[None]) * np.stack([e[:, 1], -e[:, 0]], 1)[None]).sum(2)) / l; f = np.clip(((Z[:, None] - Q[None]) * e[None]).sum(2) / l, 0, l); g = np.linalg.norm(Z[:, None] - Q[None] - e[None] * (f / l)[..., None], axis=2).min(1); w = float(np.median(g[g > .004])) if (g > .004).any() else 0
            if w > .06 or y > .2 or y < -.1: compte['autre'] = compte.get('autre', 0) + 1; continue
        elif -.004 < y < .03: w = .028
        elif .09 < y < .112: w = .014
        else: compte['autre'] = compte.get('autre', 0) + 1; continue
        fin = w < .02; G = rentre(Q, .0235 if fin else .040); ote[q[a:b]] = True   # deux millimètres de trop : les voisines se recouvrent, on ne voit jamais le fond
        if len(r) == 4:
            if np.linalg.norm(Q[1] - Q[0]) + np.linalg.norm(Q[2] - Q[3]) < np.linalg.norm(Q[2] - Q[1]) + np.linalg.norm(Q[0] - Q[3]): G, v = np.roll(G, -1, 0), np.roll(v, -1)
            quads = [(0, 1, 2, 3, 0., 1.)]
        else:   # une pierre taillée en coin : deux arcs de quatre points
            e = np.roll(Q, -1, 0) - Q; e /= np.linalg.norm(e, axis=1)[:, None]; p = np.roll(e, 1, 0); tourne = (e * p).sum(1); k = np.argsort(tourne)[:4]; k0 = next((c for c in k if (c + 3) % 8 in k and (c + 4) % 8 in k and (c + 7) % 8 in k), None)
            if k0 is None: ote[q[a:b]] = False; compte['autre'] = compte.get('autre', 0) + 1; continue
            G, v = np.roll(G, -k0, 0), np.roll(v, -k0); quads = [(i, i + 1, 6 - i, 7 - i, i / 3, (i + 1) / 3) for i in range(3)]
        compte[len(r)] = compte.get(len(r), 0) + 1; lu = sum(np.linalg.norm(G[a_] - G[b_]) + np.linalg.norm(G[c_] - G[d_]) for a_, b_, c_, d_, _, _ in quads) / 2; lv = np.mean([np.linalg.norm(G[b_] - G[c_]) + np.linalg.norm(G[a_] - G[d_]) for a_, b_, c_, d_, _, _ in quads]) / 2
        for a_, b_, c_, d_, u0, u1 in quads:
            k = [a_, b_, c_, d_]; ax = G[b_] + G[c_] - G[a_] - G[d_]; an = np.arctan2(ax[1], ax[0]); an = (an + np.pi / 2) % np.pi - np.pi / 2; retourne = (ax @ [np.cos(an), np.sin(an)]) < 0; ay = G[c_] + G[d_] - G[a_] - G[b_]; envers = (ay @ [-np.sin(an), np.cos(an)]) < 0; us = [u0, u1, u1, u0]; vs = [0, 0, 1, 1]
            if retourne: us = [1 - x for x in us]
            if envers: vs = [1 - x for x in vs]
            z = base + len(neuf); f, g = G[b_] - G[a_], G[c_] - G[a_]; s = 1 if f[0] * g[1] - f[1] * g[0] < 0 else -1; faces += [(z, z + 1, z + 2)[::s], (z, z + 2, z + 3)[::s]]; ou += [t[0]] * 2; pierre.append(a)
            for i, uu, vv in zip(k, us, vs): neuf.append((v[i], G[i][0], y, G[i][1])); extra.append((round(uu * 255), vv * 255, min(127, max(1, round(lu / PAS))), min(127, max(1, round(lv / PAS))) + (128 if fin else 0), int(round(an / (np.pi / 2) * 127)) & 255))
    if not neuf: print(d, ': aucun pavé'); return
    Z = np.array([[g[1], g[3]] for g in neuf]).reshape(-1, 4, 2); lo, hi = Z.min(1), Z.max(1); droit = np.flatnonzero((np.minimum(np.abs(Z - lo[:, None]), np.abs(Z - hi[:, None])).max((1, 2)) < .002) & (np.array(extra)[::4, 3] < 128))
    if len(droit):
        R = serrer(np.concatenate([lo[droit], hi[droit]], 1))
        for i, (x0, y0, x1, y1) in zip(droit, R):
            for k in range(4 * i, 4 * i + 4): g = neuf[k]; neuf[k] = (g[0], x0 if abs(g[1] - lo[i][0]) < .003 else x1, g[2], y0 if abs(g[3] - lo[i][1]) < .003 else y1); e = extra[k]; j = 2 if abs(e[4] - 256 * (e[4] > 127)) > 64 else 3; e = [*e]; e[j] = max(1, round((y1 - y0) / PAS)); extra[k] = tuple(e)
    neuf = np.array(neuf); y, fin = neuf[::4, 2], np.array(extra)[::4, 3] > 127; pierre = np.unique(pierre, return_inverse=True)[1]   # hauteurs : un étage tous les centimètres (decor.js y ajoute 4 mm), et le numéro de la pierre
    classe = np.where(np.abs(y - .1) < .02, 10, np.where((y < .06) & fin, 2, np.where(np.abs(y - .01) < .02, 0, np.floor(y / .01)))).astype(int); neuf[:, 2] = np.repeat(np.round(classe * .01 / E) * E + etages(neuf[:, [1, 3]].reshape(-1, 4, 2), pierre, classe) * E, 4)
    src = neuf[:, 0].astype(int); P2 = np.clip(np.round(neuf[:, 1:] / E), -32767, 32767).astype(np.int16); cat = lambda A, B: np.concatenate([A, B]); C2 = C[src].copy(); C2[:, 3] = DALLE; N2 = np.tile(np.array([0, 127, 0], np.int8), (len(src), 1))
    P, N, C, J, S = cat(P, P2), cat(N, N2), cat(C, C2), cat(J, J[src]), cat(S, S[src]); X = np.concatenate([np.zeros((base, 5), int), np.array(extra)]); tr = np.zeros(len(F), int)
    for i, (a, b, *_) in enumerate(I['tranches']): tr[a // 3:(a + b) // 3] = i
    G = np.array(faces); T = cat(tr[~ote], tr[np.array(ou)]); F = cat(F[~ote], G); k = np.argsort(T, kind='stable'); F, T = F[k], T[k]; u, pr = np.unique(F.ravel(), return_index=True); r = np.argsort(pr); new = np.empty(len(P), np.int64); new[u[r]] = np.arange(len(u)); g = u[r]; P, N, C, J, S, X = (A[g] for A in (P, N, C, J, S, X)); F = new[F]; av = I['sommets'], I['triangles'], os.path.getsize(f'{d}/decor.bin'); l = []
    for i in range(len(I['tranches'])):
        q = np.flatnonzero(T == i)
        if len(q): z = P[np.unique(F[q])] * E; l.append([int(q[0]) * 3, len(q) * 3, *[round(float(x), 2) for x in (*z.min(0), *z.max(0))]])
    I.update(sommets=len(P), triangles=len(F), tranches=l, dalles=int((C[:, 3] == DALLE).sum())); ecrire(d, I, P, N, C, J, S, F, X[C[:, 3] == DALLE])
    print(d, ':', compte, fentes, 'fentes ;', av[0], '->', len(P), 'sommets,', av[1], '->', len(F), 'triangles,', av[2] // 1024, '->', os.path.getsize(f'{d}/decor.bin') // 1024, 'Ko')
if __name__ == '__main__':
    for d in sys.argv[1:]: traiter(d.rstrip('/'))
