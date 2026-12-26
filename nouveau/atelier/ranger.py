"""python ranger.py <dossier> <ville> <sortie> : range la ville cuite en un seul fichier compact (24 octets par sommet) découpé en tranches,
pour que le jeu ne dessine que ce que la caméra voit."""
import sys, json, os, numpy as np
src, ville, out = sys.argv[1:4]; d = np.load(f'{src}/{ville}-brut.npz'); V, F = d['V'], d['T']; I = json.load(open(f'{src}/{ville}-infos.json')); m = V[:, 15].astype(int)
P, N, A, J, S = V[:, :3], V[:, 3:6], np.clip(V[:, 6:9], 0, 1), V[:, 9:12].copy(), V[:, 12:15].copy(); M = I['matieres']
J[m == M.index('terre')] *= .8; S[m == M.index('terre')] *= .8
srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - .055)
# le bruit du calcul est adouci entre sommets voisins
def adoucir(G, n=1):
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); k = np.bincount(e.ravel(), minlength=len(V)) + 0.
    for _ in range(n):
        R = np.stack([np.bincount(e[:, 0], G[e[:, 1], c], len(V)) + np.bincount(e[:, 1], G[e[:, 0], c], len(V)) for c in range(3)], 1) / np.maximum(k, 1)[:, None]; G = np.where(k[:, None] > 0, G * .5 + R * .5, G)
    return G
# puis entre pierres proches et tournées du même côté : sans cela, une marche ou un pavé sur deux paraît éclairé par hasard
def fondre(G, q, r, k=14):
    from scipy.spatial import cKDTree
    X = np.concatenate([P[q], N[q] * r * 2.2], 1); d, i = cKDTree(X[:, :6]).query(X, k=k * 3, distance_upper_bound=r, workers=-1); ok = i < len(q); w = np.where(ok, np.exp(-(d / r) ** 2 * 2.5), 0); g = np.concatenate([G[q], np.zeros((1, 3))])[i]
    G[q] = (g * w[..., None]).sum(1) / w.sum(1)[:, None]
MASSE = np.flatnonzero(np.isin(m, [M.index(k) for k in ('pave', 'pierre', 'crepi', 'brique', 'terre') if k in M]))
for r in (.35, .5): fondre(S, MASSE, r)
fondre(J, MASSE, .18)
# le fond sous les pavés : une grille serrée (elle suit la rondeur du monde) qui prend la lumière des pavés voisins, assombrie
g = np.flatnonzero((np.ptp(P[F], axis=1).max(1) > 9) & (m[F[:, 0]] == M.index('terre')) & (P[F][:, :, 2].max(1) < .02) & (P[F][:, :, 2].min(1) > -.2))
if len(g):
    from scipy.spatial import cKDTree
    zf = float(P[F[g]][:, :, 2].max()); gx, gy = np.meshgrid(np.linspace(-32, 32, 65), np.linspace(-16, 26, 43)); q = np.stack([gx.ravel(), gy.ravel(), np.full(gx.size, zf)], 1); pv = np.flatnonzero(m == M.index('pave')); i = pv[cKDTree(P[pv, :2]).query(q[:, :2], k=24, workers=-1)[1]]
    n0, k = len(P), (np.arange(42)[:, None] * 65 + np.arange(64)).ravel() + len(P); F = np.concatenate([np.delete(F, g, 0), np.stack([k, k + 1, k + 66], 1), np.stack([k, k + 66, k + 65], 1)]); un = np.ones((len(q), 1))
    A = np.concatenate([A, un * A[F[0] * 0 + np.flatnonzero(m == M.index('terre'))[0]][0]]); J = np.concatenate([J, J[i].mean(1) * .4]); S = np.concatenate([S, S[i].mean(1) * .4]); N = np.concatenate([N, un * [0, 0, 1]]); P = np.concatenate([P, q]); m = np.concatenate([m, np.full(len(q), M.index('terre'))]); V = P
J, S = adoucir(J), adoucir(S); lum = lambda x: x @ np.array([.2126, .7152, .0722]); kj, ks = float(np.percentile(J, 99.9)), float(min(np.percentile(S, 99.7), 9))
E = 40.; v = np.zeros(len(V), np.dtype([('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4), ('j', 'u1', 4), ('s', 'u1', 4)])); xyz = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1)
v['p'][:, :3] = np.clip(np.round(xyz(P) / E * 32767), -32767, 32767); v['n'][:, :3] = np.round(xyz(N) * 127); v['c'][:, :3] = np.round(srgb(A) * 255); v['c'][:, 3] = m; v['j'][:, :3] = np.round(np.clip(J / kj, 0, 1) ** .5 * 255); v['s'][:, :3] = np.round(np.clip(S / ks, 0, 1) ** (1 / 3) * 255)
C = P[F].mean(1); X = np.clip(np.floor((C[:, 0] + 24) / 6).astype(int), 0, 7); H = (C[:, 2] > 4.2) | (C[:, 1] > 9); T = X + 8 * np.where(H, 2 + (C[:, 1] > 9), C[:, 1] > 1); T[np.ptp(P[F], axis=1).max(1) > 9] = 32
if 'cases' in I: T = np.argmin([np.hypot(C[:, 0] - x, C[:, 1] - y) for _, x, y in I['cases']], 0)   # des objets : une tranche par objet, dans l'ordre des cases
o = np.lexsort((m[F[:, 0]], T)); F, T = F[o], T[o]
# les sommets suivent l'ordre des triangles (lecture plus rapide par la carte graphique)
u, pr = np.unique(F.ravel(), return_index=True); r = np.argsort(pr); new = np.empty(len(V), np.int64); new[u[r]] = np.arange(len(u)); v = v[u[r]]; Q = xyz(P)[u[r]]; F = new[F]; tr = []
for t in range(max(33, T.max() + 1)):   # la dernière : les très grands triangles, toujours dessinés
    q = np.flatnonzero(T == t)
    if len(q): z = Q[np.unique(F[q])]; a, b = z.min(0), z.max(0); tr.append([int(q[0]) * 3, len(q) * 3, *[round(float(x), 2) for x in (*a, *b)]])
# compression : composantes séparées, écarts d'un sommet au suivant, octets forts et faibles à part, puis gzip (deux à trois fois plus petit)
pl = []; oct = lambda x, n: [((x >> (8 * k)) & 255).astype(np.uint8).tobytes() for k in range(n)]
for c in range(3): a = v['p'][:, c].astype(np.int64); pl += oct(np.diff(a, prepend=0) & 65535, 2)
for k in 'ncjs':
    for c in range(4 if k == 'c' else 3): a = v[k][:, c].astype(np.int64); pl += oct(np.diff(a, prepend=0) & 255, 1)
f = F.ravel().astype(np.int64); haut = np.maximum.accumulate(np.concatenate([[-1], f[:-1]])) + 1; pl += oct(haut - f, 4)
import gzip; os.makedirs(out, exist_ok=True); open(f'{out}/decor.bin', 'wb').write(gzip.compress(b''.join(pl), 9, mtime=0))
y = P[:, 1]; sel = (y < 9) & (N[:, 2] > -.2); so = I['soleil']; az, el = np.radians([so['az'], so['el']]); L = np.array([np.cos(el) * np.cos(az), np.cos(el) * np.sin(az), np.sin(el)]); jt = lum(J)[sel] + np.maximum(N[sel] @ L, 0) * so['force'] / np.pi * .5
I['force']['soir']['interieur'] = 1.5   # à l'écran, plus fort, les vitrines deviennent blanches
if ville in ('suzhou', 'onomichi'): I['force']['soir']['vitre_allumee'] = 1.3   # les lanternes restent rouges au lieu de rosir
I.update(sommets=len(v), triangles=len(F), echelle=E, kj=round(kj, 4), ks=round(ks, 4), ref=dict(jour=round(float(np.percentile(jt, 88)), 4), soir=round(float(np.percentile(lum(S)[sel], 96)), 4)), tranches=tr); I['ciel'] = {h: [[round(float(c), 4) for c in srgb(np.array(q))] for q in I['ciel'][h]] for h in I['ciel']}
json.dump(I, open(f'{out}/decor3d.json', 'w')); print(len(v), 'sommets', len(F), 'triangles', os.path.getsize(f'{out}/decor.bin') // 1024, 'Ko', kj, ks, I['ref'])
import decoller; decoller.traiter(out)   # les surfaces posées l'une sur l'autre sont écartées de quelques millimètres : sinon elles clignotent
if os.path.isdir(f'{os.path.dirname(os.path.abspath(__file__))}/../villes/{ville}'): import dalles; dalles.traiter(out)   # une ville : chaque pavé devient une seule face, son joint est dessiné par le jeu ; sinon le sol scintille au loin
