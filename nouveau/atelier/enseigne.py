"""python enseigne.py <dossier d'une maison> <mot> <police> <couleur #rrvvbb> : refait un mot en relief dont il manque des morceaux, sans rien recuire.
La cuisson retire ce que ses caméras ne voient pas ; sur un écran plus haut, le bas d'une enseigne se voit quand même. Le mot est redessiné à la même place, avec la lumière de ce qui en restait."""
import sys, json, gzip, os, numpy as np, mapbox_earcut as earcut, shapely.geometry as sg
from shapely.ops import unary_union
from shapely import affinity
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from scipy.spatial import cKDTree
import decoller
ICI = os.path.dirname(os.path.abspath(__file__))
def mot(t, police, pas=4):
    """le contour d'un mot, à plat"""
    f = TTFont(os.path.join(ICI, '..', 'polices', police)); g, cm, x, out = f.getGlyphSet(), f.getBestCmap(), 0, []
    kern = {}
    if 'GPOS' in f:   # crénage par paires
        for lk in f['GPOS'].table.LookupList.Lookup:
            for st in lk.SubTable:
                st = getattr(st, 'ExtSubTable', st)
                if st.LookupType != 2: continue
                cov = st.Coverage.glyphs
                for a, b in zip([cm[ord(c)] for c in t], [cm[ord(c)] for c in t[1:]]):
                    if a not in cov or (a, b) in kern: continue
                    if st.Format == 1: v = next((r.Value1 for r in st.PairSet[cov.index(a)].PairValueRecord if r.SecondGlyph == b), None)
                    else: v = st.Class1Record[st.ClassDef1.classDefs.get(a, 0)].Class2Record[st.ClassDef2.classDefs.get(b, 0)].Value1
                    if v is not None and getattr(v, 'XAdvance', 0): kern[a, b] = v.XAdvance
    for k, c in enumerate(t):
        n = cm[ord(c)]; p = DecomposingRecordingPen(g); g[n].draw(p); L, cur = [], []
        for op, a in p.value:
            if op == 'moveTo': cur = [a[0]]
            elif op == 'lineTo': cur.append(a[0])
            elif op == 'curveTo': q = np.array([cur[-1], *a], float); cur += [tuple((1 - u) ** 3 * q[0] + 3 * u * (1 - u) ** 2 * q[1] + 3 * u * u * (1 - u) * q[2] + u ** 3 * q[3]) for u in np.linspace(0, 1, pas + 1)[1:]]
            elif op == 'qCurveTo':
                pts = [np.array(z, float) for z in a]; p0 = np.array(cur[-1], float)
                for i in range(len(pts) - 1): e = pts[i + 1] if i == len(pts) - 2 else (pts[i] + pts[i + 1]) / 2; cur += [tuple((1 - u) ** 2 * p0 + 2 * u * (1 - u) * pts[i] + u * u * e) for u in np.linspace(0, 1, pas + 1)[1:]]; p0 = e
            elif op in ('closePath', 'endPath'): L.append(cur)
        r = sg.Polygon()
        for q in sorted((sg.Polygon(q).buffer(0) for q in L if len(q) > 2), key=lambda q: -q.area): r = r.difference(q) if r.contains(q.representative_point()) else r.union(q)
        out.append(affinity.translate(r, x)); x += f['hmtx'][n][0] + (kern.get((n, cm[ord(t[k + 1])]), 0) if k + 1 < len(t) else 0)
    return out
def ranger(d, I, P, N, C, J, S, F, T):
    """réécrit tout le décor (même format que ranger.py) ; « T » : la tranche de chaque triangle"""
    o = np.argsort(T, kind='stable'); F, T = F[o], T[o]; u, pr = np.unique(F.ravel(), return_index=True); r = np.argsort(pr); new = np.empty(len(P), np.int64); new[u[r]] = np.arange(len(u)); k = u[r]; P, N, C, J, S = P[k], N[k], C[k], J[k], S[k]; F = new[F]; E = I['echelle'] / 32767
    for t in range(len(I['tranches'])): q = np.flatnonzero(T == t); z = P[np.unique(F[q])] * E; I['tranches'][t] = [int(q[0]) * 3, len(q) * 3, *[round(float(x), 2) for x in (*z.min(0), *z.max(0))]]
    pl = []; oc = lambda x, n: [((x >> (8 * k)) & 255).astype(np.uint8).tobytes() for k in range(n)]
    for c in range(3): pl += oc(np.diff(P[:, c].astype(np.int64), prepend=0) & 65535, 2)
    for A, n in ((N, 3), (C, 4), (J, 3), (S, 3)):
        for c in range(n): pl += oc(np.diff(A[:, c].astype(np.int64), prepend=0) & 255, 1)
    f = F.ravel().astype(np.int64); pl += oc(np.maximum.accumulate(np.concatenate([[-1], f[:-1]])) + 1 - f, 4)
    I.update(sommets=len(P), triangles=len(F)); open(f'{d}/decor.bin', 'wb').write(gzip.compress(b''.join(pl), 9, mtime=0)); json.dump(I, open(f'{d}/decor3d.json', 'w'))
def refaire(d, texte, police, couleur):
    I, _, P, N, C, J, S, F = decoller.lire(d); E = I['echelle'] / 32767; V = P * E; T = np.concatenate([np.full(t[1] // 3, k) for k, t in enumerate(I['tranches'])]); co = tuple(int(couleur[i:i + 2], 16) for i in (1, 3, 5))
    q = np.flatnonzero((C[F[:, 0], :3] == co).all(1) & (C[F[:, 0], 3] == I['matieres'].index('metal')) & (V[F[:, 0], 1] < 0)); v = V[F[q]]; av, ar = v[..., 2].max(), v[..., 2].min(); fr = q[(v[..., 2] > av - .003).all(1)]; W = V[F[fr]].reshape(-1, 3)
    G = mot(texte, police); b = unary_union(G).bounds; k = np.ptp(W[:, 0]) / (b[2] - b[0]); x0, y0 = W[:, 0].min() - b[0] * k, W[:, 1].max() - b[3] * k; G = [affinity.translate(affinity.scale(g, k, k, origin=(0, 0)), x0, y0) for g in G]
    tout = unary_union(G); reste = unary_union([sg.Polygon(t[:, :2]).buffer(0) for t in V[F[fr]]]); print(f'{d} : {texte}, hauteur {tout.bounds[3] - tout.bounds[1]:.3f} m contre {np.ptp(W[:, 1]):.3f}, surface {tout.area:.4f} m², il en restait {reste.area:.4f}, hors du nouveau contour {reste.difference(tout.buffer(.002)).area:.5f}')
    p, n, f = [], [], []
    for g in G:
        for a in (g.geoms if g.geom_type == 'MultiPolygon' else [g]):
            if a.is_empty or a.area < 1e-7: continue
            R = [np.array(sg.polygon.orient(a).exterior.coords)[:-1], *[np.array(h.coords)[:-1] for h in sg.polygon.orient(a).interiors]]; X = np.concatenate(R); t = earcut.triangulate_float64(X, np.cumsum([len(r) for r in R]).astype(np.uint32)).reshape(-1, 3); f += (t + len(p)).tolist(); p += [[x, y, av] for x, y in X]; n += [[0, 0, 127]] * len(X)
            for r in R:
                for i in range(len(r)): (xa, ya), (xb, yb) = r[i], r[(i + 1) % len(r)]; l = np.hypot(xb - xa, yb - ya) or 1; m = [(yb - ya) / l * 127, (xa - xb) / l * 127, 0]; z = len(p); p += [[xa, ya, av], [xb, yb, av], [xb, yb, ar], [xa, ya, ar]]; n += [m] * 4; f += [[z, z + 2, z + 1], [z, z + 3, z + 2]]
    p = np.array(p); m = cKDTree(W).query(p, k=8)[1]; w = F[fr].ravel()[m]; gris = lambda A: np.round(np.median(A[w].astype(float), 1)).astype(np.uint8); z = len(P); garde = np.ones(len(F), bool); garde[q] = False
    ranger(d, I, np.concatenate([P, np.round(p / E).astype(np.int16)]), np.concatenate([N, np.round(n).astype(np.int8)]), np.concatenate([C, np.tile(np.array([*co, I['matieres'].index('metal')], np.uint8), (len(p), 1))]), np.concatenate([J, gris(J)]), np.concatenate([S, gris(S)]), np.concatenate([F[garde], np.array(f) + z]), np.concatenate([T[garde], np.full(len(f), T[q[0]])]))
if __name__ == '__main__': refaire(sys.argv[1].rstrip('/'), *sys.argv[2:5])
