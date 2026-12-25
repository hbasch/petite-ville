"""Chatterville, atelier : le kit de construction (Blender / Cycles, sans interface).
Tout objet est ajouté à un « chantier » (B) qui regroupe les formes par matière ; la couleur est portée par les sommets.
Repère : x vers la droite, y vers le fond, z vers le haut, en mètres. Un habitant mesure environ 1,55 m."""
import bpy, bmesh, math, random, os
import numpy as np
from mathutils import Matrix, Vector, Euler
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.abspath(os.path.join(ICI, '..', '..'))
rnd = random.Random(7)

def lin(c):
    if not isinstance(c, str): return tuple(c)
    c = c.lstrip('#'); v = [int(c[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v)
def nuance(c, a=.08, r=rnd):
    c = lin(c); k = 1 + r.uniform(-a, a); return tuple(max(0, min(1, x * k * (1 + r.uniform(-a, a) * .35))) for x in c)
def melange(a, b, t): a, b = lin(a), lin(b); return tuple(x + (y - x) * t for x, y in zip(a, b))

def _gab(seg):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2)
    if seg: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.5, segments=seg, profile=.5, affect='EDGES')
    v = np.array([x.co[:] for x in bm.verts]); f = [[q.index for q in p.verts] for p in bm.faces]; bm.free()
    s = np.sign(v); return s, (v - s * .5) / .5 if seg else s * 0, f
def lisse_(P, m, boucle=False):
    """courbe douce par tous les points donnés (Catmull-Rom), m points ajoutés entre deux"""
    P = [np.array(p, float) for p in P]; n = len(P); R = []
    for i in range(n - 1):
        b, c = P[i], P[i + 1]; a = P[i - 1] if i else P[-2] if boucle else 2 * b - c; d = P[i + 2] if i < n - 2 else P[1] if boucle else 2 * c - b
        for k in range(m + 1): t = k / (m + 1); R.append(tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return R + [tuple(P[-1])]
GAB = {k: _gab(k) for k in (0, 1, 2)}
def _sph(n=2):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1)
    v = np.array([x.co[:] for x in bm.verts]); f = [[q.index for q in p.verts] for p in bm.faces]; bm.free(); return v, f
SPH = {k: _sph(k) for k in (1, 2, 3)}

GRANDS = {'mat', 'crepi', 'pierre', 'brique', 'bois', 'peinture', 'zinc', 'ardoise', 'vitre', 'vitre_allumee'}
def decouper(v, f, pas=1.):
    """la lumière est cuite aux sommets : une grande face dont les coins sont pris dans ses voisines (panneau d'enseigne, vitre) serait
    vue toute noire. On la coupe en damier, avec toujours un sommet au milieu ; les bords communs restent soudés."""
    P = [tuple(q) for q in v]; cle = {}; G = []; neuf = False
    def pt(q):
        k = tuple(np.round(q, 4)); 
        if k not in cle: cle[k] = len(P); P.append(tuple(q))
        return cle[k]
    for q in f:
        q = [int(i) for i in q]
        if len(q) != 4: G.append(q); continue
        a, b, c, d = v[q]; eu, ew = max(np.linalg.norm(b - a), np.linalg.norm(c - d)), max(np.linalg.norm(c - b), np.linalg.norm(d - a)); nu, nw = max(1, math.ceil(eu / pas - .2)), max(1, math.ceil(ew / pas - .2))
        if eu * ew > .25: nu, nw = max(nu, 2 if eu > .3 else 1), max(nw, 2 if ew > .3 else 1)
        if nu * nw == 1: G.append(q); continue
        neuf = True; coin = {(0, 0): q[0], (nu, 0): q[1], (nu, nw): q[2], (0, nw): q[3]}
        # coupes décalées : à intervalles réguliers, elles tomberaient toutes sous les joints d'un toit ou sous les lettres d'une enseigne
        fr = lambda i, n, p0, p1: 0. if i == 0 else 1. if i == n else (i + .19) / n if tuple(np.round(p0, 3)) < tuple(np.round(p1, 3)) else (i - .19) / n
        def g(i, j): s, r = fr(i, nu, a, b), fr(j, nw, a, d); return coin[i, j] if (i, j) in coin else pt((a * (1 - s) + b * s) * (1 - r) + (d * (1 - s) + c * s) * r)
        G += [[g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)] for i in range(nu) for j in range(nw)]
    return (np.array(P), G) if neuf else (v, f)
class Chantier:
    def __init__(s): s.d = {}; s.m = [Matrix.Identity(4)]; s.col = []; s.lampes = []; s.reperes = {}
    def pousse(s, M): s.m.append(s.m[-1] @ M)
    def tire(s): s.m.pop()
    def add(s, mat, v, f, c, lisse=False):
        M = np.array(s.m[-1]); v = np.asarray(v, float) @ M[:3, :3].T + M[:3, 3]
        if mat in GRANDS and len(v) < 200 and not isinstance(c, np.ndarray) and np.ptp(v, axis=0).max() > .5: v, f = decouper(v, f)
        d = s.d.setdefault((mat, lisse), dict(v=[], n=[], i=[], c=[], k=0))
        d['v'].append(v); fl = np.concatenate([np.asarray(q) for q in f]) if not isinstance(f, np.ndarray) else f.ravel()
        d['i'].append(fl + d['k']); d['n'].append(np.array([len(q) for q in f]) if not isinstance(f, np.ndarray) else np.full(len(f), f.shape[1]))
        c = np.asarray(lin(c) if not isinstance(c, np.ndarray) else c, float)
        d['c'].append(np.broadcast_to(c, (len(v), 3)) if c.ndim == 1 else c); d['k'] += len(v)
    def box(s, mat, x, y, z, w, d, h, c, b=.02, seg=1, R=None):
        """boîte centrée en x,y et posée sur z ; b = arête arrondie"""
        b = min(b, w / 2.01, d / 2.01, h / 2.01); sg, n, f = GAB[seg if b > 0 else 0]
        v = sg * (np.array([w, d, h]) / 2 - b) + n * b
        if R is not None: v = v @ np.array(R).T
        s.add(mat, v + [x, y, z + h / 2], f, c)
    def prisme(s, mat, poly, y0, y1, c):
        """polygone (x,z) extrudé entre y0 et y1 ; le sens du contour est indifférent"""
        aire = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(poly, [*poly[1:], poly[0]]))
        if aire * (y1 - y0) < 0: poly = list(poly)[::-1]   # à l'envers, la face de devant serait cuite toute noire
        n = len(poly); v = [(x, y0, z) for x, z in poly] + [(x, y1, z) for x, z in poly]
        f = [list(range(n)), list(range(2 * n - 1, n - 1, -1))] + [[i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)]
        s.add(mat, v, f, c)
    def dalle(s, mat, poly, z0, z1, c, b=.018):
        """pierre plate de contour quelconque (x,y convexe, sens direct), bord supérieur chanfreiné"""
        P = np.array(poly, float); n = len(P); e = np.roll(P, -1, 0) - P; e /= np.maximum(np.linalg.norm(e, axis=1), 1e-9)[:, None]; N = np.stack([-e[:, 1], e[:, 0]], 1); Np = np.roll(N, 1, 0)
        Q = P + b * (N + Np) / np.maximum(1 + (N * Np).sum(1), .3)[:, None]; v = [(*q, z0) for q in P] + [(*q, z1 - b) for q in P] + [(*q, z1) for q in Q]
        s.add(mat, v, [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for k in range(2) for i in range(n)] + [[2 * n + i for i in range(n)]], c)
    def tour(s, mat, x, y, z, prof, c, n=16, lisse=True, fonds=True, rond=0, cote=None):
        """profil (r,z) tourné autour de l'axe vertical. Une arête vive du profil (plus de 45°) reste vive ; fonds : ferme les deux bouts ;
        rond : points ajoutés entre deux points du profil, pour une courbe douce ; cote(angle) multiplie le rayon (cannelures, festons) ; c peut donner une couleur par anneau"""
        prof = [tuple(q) for q in prof]; multi = isinstance(c, list)
        if rond: P = lisse_(prof, rond); c = [melange(c[int(i / (rond + 1))], c[min(len(c) - 1, int(i / (rond + 1)) + 1)], i % (rond + 1) / (rond + 1)) for i in range(len(P))] if multi else c; prof = P
        a = np.arange(n) * 2 * math.pi / n; k_ = np.array([cote(t) for t in a]) if cote else np.ones(n); co, si = np.cos(a) * k_, np.sin(a) * k_
        dr = [math.atan2(q[0] - p[0], q[1] - p[1]) if math.dist(p, q) > 1e-6 else None for p, q in zip(prof, prof[1:])]; v, col, f, haut = [], [], [], []; m = 0
        def anneau(k):
            nonlocal m
            r, h = prof[k]; v.append(np.stack([x + r * co, y + r * si, np.full(n, z + h)], 1)); col.append(np.tile(lin(c[k]) if multi else lin(c), (n, 1))); m += 1; return m - 1
        av = anneau(0)
        for k in range(len(prof) - 1):
            ap = anneau(k + 1); f += [[av * n + i, av * n + (i + 1) % n, ap * n + (i + 1) % n, ap * n + i] for i in range(n)]; av = ap
            if lisse and k < len(prof) - 2 and dr[k] is not None and dr[k + 1] is not None and abs((dr[k + 1] - dr[k] + math.pi) % (2 * math.pi) - math.pi) > .79: av = anneau(k + 1)
        for k, sens in ((0, -1), (len(prof) - 1, 1)):
            if fonds and prof[k][0] > 1e-4: q = anneau(k); f.append([q * n + i for i in range(n)][::sens])
        s.add(mat, np.concatenate(v), f, np.concatenate(col), lisse)
    def tore(s, mat, x, y, z, R, r, c, n=24, k=8, ex=1., ey=1., cote=None):
        """anneau couché"""
        A, C = np.linspace(0, 2 * math.pi, n, False), np.linspace(0, 2 * math.pi, k, False); q = [cote(t) if cote else 1 for t in A]
        s.add(mat, [(x + ex * (R * q[i] + r * math.cos(b)) * math.cos(t), y + ey * (R * q[i] + r * math.cos(b)) * math.sin(t), z + r * math.sin(b)) for i, t in enumerate(A) for b in C], [[i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k] for i in range(n) for j in range(k)], c, True)
    def tube(s, mat, pts, r, c, n=8, r2=None, doux=0, bouts=False, plat=None):
        """doux : points ajoutés entre deux points, pour une courbe sans cassure ; r : un rayon, ou un par point ; bouts : ferme les deux bouts ;
        plat : (épaisseur relative, direction de l'épaisseur), pour une sangle ou un ruban"""
        N0 = len(pts); R = list(r) if isinstance(r, (list, tuple)) else [r if r2 is None else r + (r2 - r) * i / (N0 - 1) for i in range(N0)]; q = [(*p, k) for p, k in zip(pts, R)]
        if doux and N0 > 2: q = lisse_(q, doux, math.dist(pts[0], pts[-1]) < 1e-4)
        P = [Vector(p[:3]) for p in q]; v = []; f = []; u = None; boucle = len(P) > 3 and (P[0] - P[-1]).length < 1e-4
        for i, p in enumerate(P):
            t = ((P[i + 1] if i < len(P) - 1 else P[1] if boucle else p) - (P[i - 1] if i else P[-2] if boucle else p)).normalized()
            # le repère suit le tube : recalculé à chaque point, il tournerait d'un coup et pincerait le tube
            if plat: u = Vector(plat[1]) - t * t.dot(Vector(plat[1]))
            else: u = t.orthogonal() if u is None else u - t * u.dot(t)
            if u.length < 1e-6: u = t.orthogonal()
            u.normalize(); w = t.cross(u); e = plat[0] if plat else 1
            v += [tuple(p + (u * math.cos(k * 2 * math.pi / n) * e + w * math.sin(k * 2 * math.pi / n)) * q[i][3]) for k in range(n)]
        for i in range(len(P) - 1): f += [[i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k] for k in range(n)]
        if bouts: m = len(P) - 1; v += v[:n] + v[m * n:m * n + n]; f += [[(m + 1) * n + k for k in range(n)][::-1], [(m + 2) * n + k for k in range(n)]]
        s.add(mat, v, f, c, True)
    def boule(s, mat, x, y, z, r, c, e=(1, 1, 1), n=2): v, f = SPH[n]; s.add(mat, v * np.array(e) * r + [x, y, z], f, c, True)
    def feuilles(s, x, y, z, r, cols, n=900, t=.09, e=(1, 1, .85), fleurs=None, nf=0, plein=.55):
        """boule de feuillage : petites feuilles posées dans une sphère, couleurs variées"""
        g = np.random.default_rng(rnd.randrange(1 << 30)); tot = n + nf
        d = g.normal(size=(tot, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; k = g.uniform(plein, 1, tot) ** .5; P = d * k[:, None] * r * np.array(e) + [x, y, z]
        N = d + g.normal(size=(tot, 3)) * .55; N /= np.linalg.norm(N, axis=1)[:, None]; U = np.cross(N, g.normal(size=(tot, 3))); U /= np.linalg.norm(U, axis=1)[:, None]; W = np.cross(N, U)
        T = t * g.uniform(.7, 1.3, tot)[:, None]; V = np.stack([P - U * T, P - W * T * .55 + N * T * .25, P + U * T, P + W * T * .55 + N * T * .25], 1).reshape(-1, 3)
        F = np.arange(tot * 4).reshape(-1, 4); C = np.array([lin(c) for c in cols])[g.integers(0, len(cols), tot)] * g.uniform(.75, 1.2, tot)[:, None]
        if nf: C[n:] = np.array([lin(c) for c in fleurs])[g.integers(0, len(fleurs), nf)]
        s.add('feuille', V, F, np.repeat(np.clip(C, 0, 1), 4, 0))
    def coeur_vert(s, x, y, z, r, c, e=(1, 1, .85), n=2):
        """le cœur sombre d'un feuillage : on ne voit pas le jour à travers ; chaque sommet a sa nuance, pour s'effacer morceau par morceau devant le joueur"""
        v, f = SPH[n]; g = np.random.default_rng(rnd.randrange(1 << 30)); s.add('feuille', v * np.array(e) * r * g.uniform(.82, 1.12, (len(v), 1)) + [x, y, z], f, np.clip(np.array(lin(c)) * g.uniform(.6, 1.45, (len(v), 1)), 0, 1))
    def touffe(s, x, y, z, r, cols, n=200, t=.08, e=(1, 1, .85), coeur=None, devant=False):
        """boule de feuillage pleine : un cœur sombre, et des feuilles pointues tournées vers le dehors, plus claires en haut. devant : rien au dos, que la caméra ne voit jamais"""
        g = np.random.default_rng(rnd.randrange(1 << 30)); d = g.normal(size=(n * (2 if devant else 1), 3)); d /= np.linalg.norm(d, axis=1)[:, None]
        if devant: d = d[np.argsort(d[:, 1] - d[:, 2] * .3)[:n]]
        P = d * g.uniform(.74, 1.02, n)[:, None] * r * np.array(e) + [x, y, z]; N = d + g.normal(size=(n, 3)) * .34 + [0, 0, .15]; N /= np.linalg.norm(N, axis=1)[:, None]
        U = np.cross(N, g.normal(size=(n, 3))) + np.array([0, 0, -.35]); U -= N * (U * N).sum(1)[:, None]; U /= np.linalg.norm(U, axis=1)[:, None]; W = np.cross(N, U); T = t * g.uniform(.75, 1.25, n)[:, None]
        V = np.stack([P - U * T * .8, P - W * T * .5 + N * T * .2, P + U * T * 1.2 - N * T * .15, P + W * T * .5 + N * T * .2], 1).reshape(-1, 3)
        k = (.80 + .34 * (d[:, 2] * .5 + .5)) * g.uniform(.86, 1.14, n); C = np.array([lin(c) for c in cols])[g.integers(0, len(cols), n)] * k[:, None]
        C = np.repeat(np.clip(C, 0, 1), 4, 0); C[0::4] *= .72; s.add('feuille', V, np.arange(n * 4).reshape(-1, 4), C)
        s.coeur_vert(x, y, z, r * .7, coeur or tuple(q * .3 for q in lin(cols[-1])), e, 2 if r > .22 else 1)
    def corolles(s, P, N, t, c, coeur='#f3c23c', petales=5, creux=.35):
        """de vraies petites fleurs, en P, tournées vers N : pétales arrondis et cœur ; c : une couleur, ou une par fleur"""
        P, N = np.asarray(P, float), np.asarray(N, float); n = len(P); g = np.random.default_rng(rnd.randrange(1 << 30)); N = N / np.linalg.norm(N, axis=1)[:, None]; U = np.cross(N, g.normal(size=(n, 3))); U /= np.linalg.norm(U, axis=1)[:, None]; W = np.cross(N, U); T = t * g.uniform(.85, 1.15, n)[:, None]
        C = np.array([lin(q) for q in (c if isinstance(c, list) else [c] * n)]) * g.uniform(.9, 1.1, n)[:, None]; V, K, a0 = [], [], g.uniform(0, 6.28, n)
        for k in range(petales):
            q = lambda da, l, h: P + (U * np.cos(a0 + 2 * math.pi * k / petales + da)[:, None] + W * np.sin(a0 + 2 * math.pi * k / petales + da)[:, None]) * T * l + N * T * h
            o = math.pi / petales; V.append(np.stack([P, q(-o * .86, .66, creux * .5), q(-o * .42, 1., creux), q(o * .42, 1., creux), q(o * .86, .66, creux * .5)], 1)); K.append(np.stack([C * .55, C * .92, np.minimum(C * 1.12, 1), np.minimum(C * 1.12, 1), C * .92], 1))
        V = np.concatenate(V).reshape(-1, 3); s.add('feuille', V, np.arange(len(V)).reshape(-1, 5), np.clip(np.concatenate(K).reshape(-1, 3), 0, 1))
        V = np.stack([P + U * T * .24 + N * T * .2, P + W * T * .24 + N * T * .2, P - U * T * .24 + N * T * .2, P - W * T * .24 + N * T * .2], 1).reshape(-1, 3); s.add('feuille', V, np.arange(len(V)).reshape(-1, 4), coeur)
    def bouquet(s, x, y, z, r, cols, verts=('#4f7d3a', '#6a9a48', '#86b35a', '#3f6b33'), n=130, t=.05, nf=18, tf=.05, e=(1, 1, .85), coeur='#f3c23c', petales=5):
        """feuillage fleuri : les fleurs vont par trois, en surface, devant et dessus ; une couleur domine"""
        s.touffe(x, y, z, r, verts, n, t, e, devant=True); g = np.random.default_rng(rnd.randrange(1 << 30)); m = max(1, round(nf / 3)); a = (np.arange(m) * 2.4 + g.uniform(0, 6.28)); h = np.linspace(.97, .02, m); d = np.stack([np.sqrt(1 - h * h) * np.cos(a), np.sqrt(1 - h * h) * np.sin(a), h], 1); d[:, 1] = np.where(d[:, 1] > .45, -d[:, 1], d[:, 1])
        d = np.repeat(d, 3, 0) + g.normal(size=(m * 3, 3)) * (.75 * tf / r + .06); d /= np.linalg.norm(d, axis=1)[:, None]; cols = list(cols); g.shuffle(cols); s.corolles(np.array([x, y, z]) + d * np.array(e) * r * 1.03, d + [0, -.15, .2], tf, [cols[0] if k // 3 % 4 or len(cols) == 1 else cols[1] for k in range(m * 3)], coeur, petales)
    def texte(s, mat, t, police, x, y, z, h, c, larg=None, ep=.015, fin=3, autour=None):
        """mot en relief, centré, face vers -y ; fin : finesse des courbes des lettres (1 : trois fois moins de triangles) ; autour : rayon d'un objet rond d'axe vertical en (x, y), que le mot épouse"""
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.font = bpy.data.fonts.load(os.path.join(ICI, '..', 'polices', police), check_existing=True); cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = .03; cu.resolution_u = fin
        o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = o.to_mesh()
        v = np.array([q.co[:] for q in me.vertices]); f = [list(p.vertices) for p in me.polygons]; o.to_mesh_clear(); bpy.data.objects.remove(o)
        w = np.ptp(v[:, 0]); k = h / .72; k = min(k, larg / w) if larg else k
        if autour: a, r = v[:, 0] * k / autour, autour + (v[:, 2] + .03) * ep / .06; return s.add(mat, np.stack([x + r * np.sin(a), y - r * np.cos(a), v[:, 1] * k + z], 1), f, c)
        s.add(mat, np.stack([v[:, 0] * k + x, y - (v[:, 2] + .03) * ep / .06, v[:, 1] * k + z], 1), f, c)
    def rose(s, x, y, z, r, c, vers=(0, 0, 1), rangs=((5, 1., 0.), (5, .7, .3), (3, .42, .5))):
        """fleur double : des rangs de pétales arrondis (combien, rayon, hauteur), foncés au cœur ; vers : où elle regarde"""
        N = Vector(vers).normalized(); U = N.orthogonal().normalized(); W = N.cross(U); V, F, C, c = [], [], [], np.array(nuance(c, .06)); o = Vector((x, y, z)); a0 = rnd.uniform(0, 6)
        for j, (n, R, h) in enumerate(rangs):
            for i in range(n):
                a, w, m, k = a0 + j * .6 + i * 2 * math.pi / n, math.pi / n * 1.12, len(V), rnd.uniform(.9, 1.1)
                for t, q, e, g in ((0, .12, -.28, .5), (-.9, .66, -.05, .8), (-.42, 1, .12, 1.12), (.42, 1, .12, 1.12), (.9, .66, -.05, .8)): V.append(tuple(o + (U * math.cos(a + t * w) + W * math.sin(a + t * w)) * r * R * q + N * r * (h + e * (1.2 if j else .8)))); C.append(np.clip(c * k * g * (1 - .1 * j), 0, 1))
                F.append([m, m + 1, m + 2, m + 3, m + 4])
        s.add('feuille', np.array(V), F, np.array(C))
    def feuille(s, base, vers, L, contour, c, tombe=.25, pli=.22):
        """une grande feuille découpée : contour = (avancée, demi-largeur) en parts de la longueur L ; elle retombe au bout et se plie le long de la nervure"""
        d = Vector(vers).normalized(); w = Vector((-d.y, d.x, 0)); w = w.normalized() if w.length > 1e-4 else Vector((1, 0, 0)); n = w.cross(d) * -1; n = -n if n.z < 0 else n; b = Vector(base); c = np.array(lin(c)); V, F, C = [], [], []
        for u, v in contour: m = b + d * L * u - Vector((0, 0, tombe * L * u * u)); V += [tuple(m)] + [tuple(m + w * q * v * L + n * pli * abs(v) * L) for q in (-1, 1)]; C += [np.minimum(c * 1.35, 1), c * .92, c]
        for i in range(len(contour) - 1): k = 3 * i; F += [[k, k + 3, k + 4, k + 1], [k, k + 2, k + 5, k + 3]]
        s.add('feuille', np.array(V), F, np.array(C))
    def glb(s, nom, x, y, z, h, rot=0):
        av = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(RACINE, 'assets', nom + '.glb')); nv = [o for o in bpy.data.objects if o not in av]
        bpy.context.view_layer.update(); ms = [o for o in nv if o.type == 'MESH']; P = [o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]
        lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); k = h / (hi.z - lo.z)
        M = s.m[-1] @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(k, 4) @ Matrix.Translation((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z))
        for o in ms: w = o.matrix_world.copy(); o.parent = None; o.matrix_world = M @ w
        for o in nv:
            if o.type != 'MESH': bpy.data.objects.remove(o)
    def obstacle(s, x, y, r): p = s.m[-1] @ Vector((x, y, 0)); s.col.append([round(p.x, 2), round(p.y, 2), r])
    def repere(s, n, x, y): p = s.m[-1] @ Vector((x, y, 0)); s.reperes[n] = [round(p.x, 2), round(p.y, 2)]
    def lampe(s, x, y, z, w, c='#ffb765', r=.12): p = s.m[-1] @ Vector((x, y, z)); s.lampes.append((p[:], w, lin(c), r))
    def finir(s):
        tot = 0
        for (mat, li), d in s.d.items():
            v = np.concatenate(d['v']); n = np.concatenate(d['n']); i = np.concatenate(d['i']); c = np.concatenate(d['c']); me = bpy.data.meshes.new(mat)
            me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(len(i)); me.loops.foreach_set('vertex_index', i.astype(np.int32)); me.polygons.add(len(n))
            me.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(n)[:-1]]).astype(np.int32)); me.update(calc_edges=True)
            a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1))], 1).ravel())
            me.shade_smooth() if li else me.shade_flat(); me.materials.append(matiere(mat)); o = bpy.data.objects.new(mat, me); bpy.context.scene.collection.objects.link(o); tot += len(n)
        return tot

ECLAT = {'vitre_allumee': 1., 'lueur': 1., 'interieur': 1.}   # multiplié selon l'heure (voir rendu.py)
MATS = {}
def matiere(nom):
    if nom in MATS: return MATS[nom]
    #            rugosité, grain (échelle, variation, relief), métal, transmission feuille
    R = {'mat': (.75, 6, .10, .06, 0), 'crepi': (.9, 3, .13, .10, 0), 'pierre': (.85, 9, .20, .22, 0), 'pave': (.55, 7, .22, .18, 0), 'bois': (.5, 5, .10, .05, 0), 'peinture': (.32, 4, .05, .02, 0),
         'metal': (.35, 5, .10, .02, .8), 'ardoise': (.5, 8, .2, .1, 0), 'zinc': (.42, 2, .12, .02, .55), 'tissu': (.9, 14, .06, .05, 0), 'feuille': (.6, 1, .05, 0, 0), 'terre': (.95, 5, .3, .2, 0), 'roche': (.9, .35, .35, .5, 0)}
    m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; b = N['Principled BSDF']; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
    if nom in ECLAT:
        b.inputs['Base Color'].default_value = (.02, .02, .02, 1); b.inputs['Roughness'].default_value = .08; L.new(a.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = ECLAT[nom]
    elif nom == 'vitre':
        L.new(a.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .06; b.inputs['Specular IOR Level'].default_value = .9
    else:
        ru, ech, va, re, me = R[nom]; b.inputs['Roughness'].default_value = ru; b.inputs['Metallic'].default_value = me
        g = N.new('ShaderNodeNewGeometry'); t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = ech; t.inputs['Detail'].default_value = 5; L.new(g.outputs['Position'], t.inputs['Vector'])
        mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7; mr.inputs['To Min'].default_value = 1 - va; mr.inputs['To Max'].default_value = 1 + va; L.new(t.outputs[0], mr.inputs[0])
        mx = N.new('ShaderNodeVectorMath'); mx.operation = 'SCALE'; L.new(a.outputs[0], mx.inputs[0]); L.new(mr.outputs[0], mx.inputs['Scale']); L.new(mx.outputs[0], b.inputs['Base Color'])
        if re:
            t2 = N.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = ech * 5; L.new(g.outputs['Position'], t2.inputs['Vector']); bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = min(1, re * 2); bu.inputs['Distance'].default_value = .02 if nom != 'roche' else .6
            L.new(t2.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], b.inputs['Normal'])
        if nom == 'feuille':
            tr = N.new('ShaderNodeBsdfTranslucent'); L.new(a.outputs[0], tr.inputs[0]); ms = N.new('ShaderNodeMixShader'); ms.inputs[0].default_value = .35; L.new(b.outputs[0], ms.inputs[1]); L.new(tr.outputs[0], ms.inputs[2]); L.new(ms.outputs[0], N['Material Output'].inputs[0])
    MATS[nom] = m; return m

# ---------------------------------------------------------------- façades
def libres(x0, x1, z0, z1, trous):
    """intervalles de x non percés sur toute la bande z0..z1"""
    seg = [(x0, x1)]
    for a, b, c, d in trous:
        if d <= z0 + .01 or c >= z1 - .01: continue
        seg = [q for s, e in seg for q in ((s, min(e, a)), (max(s, b), e)) if q[1] - q[0] > .02]
    return seg
def mur(B, w, z0, z1, trous, genre, col, ep=.25):
    x0, x1 = -w / 2, w / 2
    if genre == 'pierre':
        z = z0; k = 0
        while z < z1 - .05:
            h = min(rnd.choice((.26, .3, .34)), z1 - z)
            for a, b in libres(x0, x1, z, z + h, trous):
                x = a - (.3 if k % 2 else 0)
                while x < b - .01:
                    l = rnd.uniform(.45, .8); s, e = max(a, x), min(b, x + l); e = b if b - e < .15 else e
                    if e - s > .03: B.box('pierre', (s + e) / 2, ep / 2 + rnd.uniform(-.012, .012), z, e - s - .012, ep, h - .012, nuance(col, .13), .018)
                    x = e if e == b else x + l
            z += h; k += 1
        for a, b in libres(x0, x1, z0, z1, []): pass
        zs = sorted({z0, z1, *[t[2] for t in trous], *[t[3] for t in trous]}); zs = [q for q in zs if z0 <= q <= z1]
        for s, e in zip(zs, zs[1:]):
            for a, b in libres(x0, x1, s, e, trous): B.box('mat', (a + b) / 2, ep / 2 + .015, s, b - a, ep - .02, e - s, melange(col, '#6b6258', .35), 0)
    else:
        zs = sorted({z0, z1, *[t[2] for t in trous], *[t[3] for t in trous]}); zs = [q for q in zs if z0 <= q <= z1]
        for s, e in zip(zs, zs[1:]):
            for a, b in libres(x0, x1, s, e, trous): B.box('crepi', (a + b) / 2, ep / 2, s, b - a, ep, e - s, col, 0)

def vitrage(B, x, z, w, h, y, allume=.3, rideau=True):
    if rnd.random() < allume: B.box('vitre_allumee', x, y, z, w, .02, h, nuance(rnd.choice(('#ffcf7d', '#ffbf66', '#ffd99a')), .15), 0)
    else: B.box('vitre', x, y, z, w, .02, h, nuance('#25333d', .3), 0)
    if rideau and rnd.random() < .75:
        c = nuance(rnd.choice(('#f4ecdc', '#efe2cc', '#e8dfe0', '#dfe6e4')), .05); r = rnd.random()
        if r < .6:
            for s in (-1, 1): B.prisme('tissu', [(x + s * w / 2, z), (x + s * w / 2, z + h), (x + s * w * .06, z + h), (x + s * w * .36, z + h * .35), (x + s * w * .32, z)][::s], y - .03, y - .015, c)
        else: B.box('tissu', x, y - .025, z + h * rnd.uniform(.45, .7), w, .015, h * .5, c, 0)
def jardiniere(B, x, y, z, w, cols, bac='#5b4636'):
    B.box('bois', x, y, z, w, .2, .17, bac, .015); B.box('bois', x, y, z + .14, w + .03, .23, .035, melange(bac, '#ffffff', .12), .01); n = max(3, int(w / .22))
    for k in range(n): B.bouquet(x + (k + .5) / n * w - w / 2, y - .02, z + .21, .155 * rnd.uniform(.88, 1.12), cols, ('#4f7d3a', '#6a9a48', '#3f6b33'), 34, .055, 9, .042)

def fen_guillotine(B, x, z, w, h, trim='#efe8da', cadre='#f6f2ea', fleurs=None):
    B.box('pierre', x, -.02, z - .14, w + .42, .34, .13, nuance(trim, .05), .02); B.box('pierre', x, .03, z + h, w + .4, .24, .24, nuance(trim, .05), .02)
    for s in (-1, 1): B.box('pierre', x + s * (w / 2 + .075), .05, z, .16, .22, h, nuance(trim, .06), .015)
    vitrage(B, x, z, w, h, .2)
    for s in (-1, 1): B.box('peinture', x + s * (w / 2 - .03), .15, z, .06, .08, h, cadre, .008)
    for q in (0, h / 2 - .03, h - .06): B.box('peinture', x, .14, z + q, w, .09, .06, cadre, .008)
    for s in (-1, 1): B.box('peinture', x + s * w / 6, .165, z, .028, .04, h, cadre, .004)
    for q in (.25, .75): B.box('peinture', x, .165, z + h * q - .015, w, .04, .028, cadre, .004)
    if fleurs: jardiniere(B, x, -.17, z - .02, w + .1, fleurs)
def fen_volets(B, x, z, w, h, volet='#8fa6ac', cadre='#f3efe6', balcon=True, fleurs=None):
    B.box('mat', x, .0, z + h, w + .34, .2, .16, cadre, .02); B.box('mat', x, -.03, z - .1, w + .3, .3, .1, cadre, .02)
    vitrage(B, x, z, w, h, .2)
    for s in (-1, 1):
        B.box('peinture', x + s * (w / 2 - .035), .14, z, .07, .08, h, cadre, .008); B.box('peinture', x + s * .035, .13, z, .06, .08, h, cadre, .008)
        vx = x + s * (w / 2 + w / 4 + .03); B.box('peinture', vx, -.02, z, w / 2, .035, h, nuance(volet, .04), .008)
        for k in range(int(h / .085)): B.box('peinture', vx, -.045, z + .06 + k * .085, w / 2 - .1, .03, .05, nuance(volet, .06), 0, R=Matrix.Rotation(.5, 3, 'X'))
    for q in (0, h * .33, h * .66, h - .06): B.box('peinture', x, .145, z + q, w, .06, .05, cadre, .006)
    if balcon: garde_corps(B, x, z - .02, w + .16, -.14, .55)
    if fleurs: jardiniere(B, x, -.26, z - .02, w + .05, fleurs, '#3a4a3c')
def garde_corps(B, x, z, w, y, h, c='#23262b'):
    for q in (0, h): B.tube('metal', [(x - w / 2, y, z + q), (x + w / 2, y, z + q)], .018, c, 6)
    n = int(w / .11)
    for k in range(n + 1):
        px = x - w / 2 + w * k / n; B.tube('metal', [(px, y, z), (px, y, z + h)], .009, c, 5)
        if k < n and k % 2 == 0: B.tube('metal', [(px + w / n * (.5 + .45 * math.cos(t)), y, z + h * .5 + .09 * math.sin(t)) for t in np.linspace(0, 6.28, 9)], .008, c, 4)
    for s in (-1, 1): B.tube('metal', [(x + s * w / 2, y, z + h), (x + s * w / 2, .02, z + h)], .015, c, 5)
def fen_grille(B, x, z, w, h, entour='#f6efe2', bois='#6d4527', fleurs=None):
    B.box('crepi', x, -.02, z + h, w + .5, .16, .22, entour, .02); B.box('crepi', x, -.05, z - .14, w + .5, .3, .14, entour, .02)
    for s in (-1, 1): B.box('crepi', x + s * (w / 2 + .11), -.01, z, .24, .14, h, entour, .015)
    vitrage(B, x, z, w, h, .22, rideau=False)
    for s in (-1, 1): B.box('bois', x + s * (w / 2 - .06), .15, z, .12, .08, h, bois, .01); B.box('bois', x + s * .04, .15, z, .07, .08, h, bois, .01)
    for q in (0, h * .3, h * .65, h - .1): B.box('bois', x, .16, z + q, w, .06, .09, bois, .01)
    for k in range(6): px = x - w / 2 + w * (k + .5) / 6; B.tube('metal', [(px, -.1, z + .02), (px, -.1, z + h - .02)], .014, '#1f2327', 5)
    for q in (.12, h * .5, h - .12): B.box('metal', x, -.1, z + q, w + .06, .03, .035, '#1f2327', 0)
    if fleurs: jardiniere(B, x, -.24, z - .02, w + .1, fleurs, '#a5522f')

def auvent(B, x, z, w, prof, c1, c2, chute=.55):
    n = max(6, int(w / .32)); a = math.atan2(chute, prof); L = math.hypot(chute, prof)
    for k in range(n):
        c = c1 if k % 2 == 0 else c2; px = x - w / 2 + w * (k + .5) / n; q = w / n
        B.add('tissu', [(px - q / 2, -.02, z), (px + q / 2, -.02, z), (px + q / 2, -prof, z - chute), (px - q / 2, -prof, z - chute), (px - q / 2, -.02, z - .03), (px + q / 2, -.02, z - .03), (px + q / 2, -prof, z - chute - .03), (px - q / 2, -prof, z - chute - .03)],
              [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7]], nuance(c, .03))
        P = [(px - q / 2, z - chute)] + [(px + q / 2 * math.cos(t), z - chute - .13 - .09 * math.sin(t)) for t in np.linspace(math.pi, 0, 7)] + [(px + q / 2, z - chute)]; B.prisme('tissu', P[::-1], -prof - .01, -prof + .01, nuance(c, .03))

def bouteille(B, x, y, z, c, h=.3): B.tour('peinture', x, y, z, [(.04, 0), (.043, h * .55), (.016, h * .75), (.016, h)], c, 10); B.tour('mat', x, y, z + h * .16, [(.0445, 0), (.0445, h * .26)], '#f6ecd6', 10); B.tour('mat', x, y, z + h, [(.019, -.03), (.019, .012)], '#c9973f', 8)
def croissant(B, x, y, z, e=1.): t = np.linspace(-1.25, 1.25, 7); [B.boule('mat', x + .085 * e * math.sin(q), y - .07 * e * math.cos(q) + .04, z + .035 * e, (.052 - .021 * abs(q)) * e, nuance('#c9843a' if k % 2 else '#dba052', .06), (1.1, 1, 1), 1) for k, q in enumerate(t)]
def cadeau(B, x, y, z, w, h, c, r): B.box('mat', x, y, z, w, w, h, c, .012); B.box('mat', x, y, z - .001, w * .2, w + .008, h + .006, r, .004); B.box('mat', x, y, z - .001, w + .008, w * .2, h + .006, r, .004); [B.boule('mat', x + s * .035, y, z + h + .025, .032, r, (1.2, .6, .8), 1) for s in (-1, 1)]
def pot_peint(B, x, y, z, c, c2, e=1.): B.tour('peinture', x, y, z, [(.05 * e, 0), (.09 * e, .07 * e), (.095 * e, .12 * e), (.055 * e, .2 * e), (.07 * e, .24 * e)], c, 14); B.tour('peinture', x, y, z, [(.0965 * e, .085 * e), (.0985 * e, .125 * e)], c2, 14)
def gateau(B, x, y, z, c, creme='#fff6ea'):
    B.tour('peinture', x, y, z, [(.05, 0), (.015, .02), (.015, .08), (.12, .09), (.12, .1)], '#f4f1ea', 16); B.tour('mat', x, y, z + .1, [(.095, 0), (.095, .05)], c, 16); B.tour('mat', x, y, z + .15, [(.099, 0), (.1, .012), (.095, .022)], creme, 16); B.tour('mat', x, y, z + .172, [(.09, 0), (.09, .04)], c, 16); B.tour('mat', x, y, z + .212, [(.095, 0), (.097, .015), (.085, .028)], creme, 16)
    for k in range(6): t = k * math.pi / 3 + .4; B.boule('peinture', x + .06 * math.cos(t), y + .06 * math.sin(t), z + .255, .018, '#c8283a', n=1)
def theiere(B, x, y, z, c, simple=False):
    B.tour('peinture', x, y, z, [(.045, 0), (.05, .008), (.082, .045), (.092, .08), (.078, .118), (.045, .138)], [melange(c, '#000000', .2), c, c, c, c, c], 12 if simple else 20, rond=0 if simple else 1); B.tour('peinture', x, y, z + .136, [(.05, 0), (.047, .012), (.02, .024), (.012, .03), (.018, .042), (.0, .054)], ['#f3d9a0'] * 6 if simple else [melange(c, '#ffffff', .2)] * 3 + ['#f3d9a0'] * 3, 10 if simple else 16, fonds=False)
    d = 1 if simple else 3; B.tube('peinture', [(x + .075, y, z + .055), (x + .118, y, z + .068), (x + .132, y, z + .105), (x + .155, y, z + .132)], [.022, .018, .013, .012], c, 7, doux=d); B.tube('peinture', [(x - .075, y, z + .112), (x - .118, y, z + .118), (x - .138, y, z + .08), (x - .118, y, z + .042), (x - .08, y, z + .038)], .009, c, 6, doux=d)
def tasse(B, x, y, z, c='#fbf8f1', simple=False):
    if simple: B.tour('peinture', x, y, z, [(.055, 0), (.06, .008)], c, 12); B.tour('peinture', x, y, z + .008, [(.024, 0), (.042, .05), (.036, .05)], c, 12); return
    B.tour('peinture', x, y, z, [(.03, 0), (.062, .001), (.071, .013), (.06, .008), (0, .007)], c, 18, fonds=False); B.tour('peinture', x, y, z + .008, [(.022, 0), (.026, .006), (.04, .03), (.045, .056), (.041, .056), (.038, .046)], c, 16, fonds=False); B.tour('mat', x, y, z + .05, [(.041, 0), (0, .001)], '#a5622b', 14, fonds=False); B.tube('peinture', [(x + .042, y, z + .052), (x + .066, y, z + .05), (x + .066, y, z + .028), (x + .034, y, z + .022)], .0055, c, 5, doux=2)
def cageot(B, x, y, z, c, r=.042):
    for q in (-1, 1): B.box('bois', x, y + q * .13, z, .3, .015, .09, '#c79a63', .003); B.box('bois', x + q * .145, y, z, .015, .26, .1, '#b98a55', .003)
    [B.boule('peinture', x - .1 + u * .067, y - .085 + v * .085, z + .085 + (.03 if u in (1, 2) and v == 1 else 0) + rnd.uniform(-.008, .008), r, nuance(c, .15), n=1) for u in range(4) for v in range(3)]
def tableau(B, x, y, z, w, h, k):
    B.box('bois', x, y, z, w, .05, h, ('#b98a3a', '#6a4a30', '#d8b45c')[k % 3], .012); B.box('mat', x, y - .02, z + .05, w - .1, .02, h - .1, ('#a9cfe2', '#f3d9a8', '#e6b7a0', '#bcd6c4')[k % 4], 0); y -= .034; w -= .1; h -= .1; z += .05; q = lambda u, v, d=0: (x + (u - .5) * w, y - d, z + v * h)
    if k % 4 == 3: B.tour('mat', x, y, z + h * .12, [(w * .13, 0), (w * .17, h * .2), (w * .1, h * .32)], '#3f6f9a', 12); [B.boule('mat', *q(.5 + .2 * math.cos(t), .66 + .17 * math.sin(t), .004), .075 * w / .6, rnd.choice(('#d8402f', '#f3c23c', '#fbf6ea', '#e0567a')), (1, .15, 1), 1) for t in np.linspace(0, 5.6, 9)]
    else:
        for j, c in enumerate((('#7f9fb5', '#6d9a55', '#d9b34a'), ('#c98a5a', '#8a5f6f', '#5f7a4a'), ('#5f7fa8', '#3f6f8f', '#e9d9a8'))[k % 3]): v = .6 - j * .2; n = 9; B.add('mat', [q(u, 0, .002 * (j + 1)) for u in np.linspace(0, 1, n)] + [q(u, v + .07 * math.sin(u * 5 + j * 2 + k), .002 * (j + 1)) for u in np.linspace(0, 1, n)], [[i, i + 1, i + 1 + n, i + n] for i in range(n - 1)], c)
        B.boule('mat', *q(.72, .82, .002), .05 * w / .6, '#fff1c0', (1, .12, 1), 1)
def etalage(B, genre, x0, x1, z0, z1, y=.55):
    """ce qu'on voit derrière la vitrine : des objets qu'on reconnaît, rangés par planche"""
    w = x1 - x0; xm = (x0 + x1) / 2; H = z1 - z0; [B.box('interieur', x0 + w * (k + .5) / 4, y - .035, z0, w / 4, .03, H, nuance('#ffca80', .05), 0) for k in range(4)]; g = y - .16
    planches = [z0] if genre in ('galerie', 'tailleur') else [z0 + q * H / 3 for q in range(3)] if H > 1.4 else [z0, z0 + H / 2]
    for q, zp in enumerate(planches):
        B.box('bois', xm, y - .12, zp, w, .4, .04, '#7a5232', .005); z = zp + .04; dernier = q == len(planches) - 1
        def rang(pas, f, marge=.0):
            n = max(1, int(w / pas))
            for k in range(n): f(x0 + w * (k + .5) / n + rnd.uniform(-marge, marge), k)
        r = rnd.randrange(9)
        if genre == 'pain':
            def f(x, k):
                m = (k + q * 2) % 3
                if m == 0:
                    B.tour('bois', x, g, z, [(.1, 0), (.125, .17), (.115, .17)], '#b98a55', 12, False); [B.tube('mat', [(x + u * .6, g + v * .5, z + .05), (x + u, g + v, z + .44)], .03, nuance('#cf9145', .1), 7, .02) for u, v in ((-.08, .03), (0, .05), (.08, .02), (-.035, -.05), (.045, -.05))]
                elif m == 1: B.box('bois', x, g, z, .33, .28, .02, '#d9b27c', .004); [B.boule('mat', x + u, g + .02, z + .075, .085, nuance('#b9762f', .08), (.95, 1.25, .75)) for u in (-.085, .085)]; [B.box('mat', x + u, g - .02 + v, z + .131, .1, .012, .012, '#f0d3a0', .003, R=Matrix.Rotation(.5, 3, 'Z')) for u in (-.085, .085) for v in (-.03, .03)]
                else: B.box('mat', x, g, z, .33, .28, .015, '#f4efe2', .004); [croissant(B, x + u, g + v, z + .015, .95) for u, v in ((-.085, -.06), (.085, -.06), (0, .06))]
            rang(.38, f)
        elif genre == 'patisserie':
            def f(x, k):
                m = (k + q) % 3
                if m == 0: gateau(B, x, g, z, rnd.choice(('#e9a0b4', '#8a5234', '#f0cf7a', '#c9dcae')))
                elif m == 1: B.box('peinture', x, g, z, .28, .26, .015, '#f4f1ea', .004); [(B.tour('mat', x + u, g + v, z + .015, [(.045, 0), (.055, .035)], '#d29a52', 12), B.boule('peinture', x + u, g + v, z + .048, .045, c, (1, 1, .5), 1)) for (u, v), c in zip(((-.065, -.06), (.065, -.06), (-.065, .06), (.065, .06)), ('#c8283a', '#f2c53d', '#7a2f5a', '#c8283a'))]
                else: B.box('peinture', x, g, z, .28, .26, .015, '#f4f1ea', .004); [(B.box('mat', x + u, g, z + .015, .06, .2, .05, '#d8a25c', .022, 2), B.box('mat', x + u, g, z + .058, .05, .18, .016, c, .007)) for u, c in ((-.085, '#4a2a1c'), (0, '#f3a9bc'), (.085, '#4a2a1c'))]
            rang(.33, f)
        elif genre == 'fromage':
            def f(x, k):
                m = (k + q) % 3
                if m == 0: [B.tour('mat', x, g, z + j * .1, [(.12, 0), (.13, .02), (.13, .075), (.12, .095)], c, 20) for j, c in enumerate(('#e3b24a', '#f0d38a')[:1 + k % 2])]
                elif m == 1: B.prisme('mat', [(x - .13, z), (x + .13, z), (x + .13, z + .15), (x - .13, z + .02)], g - .09, g + .09, '#f3cf5e'); [B.boule('mat', x + u, g - .088, z + v, .02, '#d9ae3c', (1, .3, 1), 1) for u, v in ((.07, .08), (.02, .035), (.1, .035))]
                else: B.box('bois', x, g, z, .28, .24, .02, '#c79a63', .004); [B.tour('mat', x + u, g + v, z + .02, [(.05, 0), (.055, .02), (.05, .05)], '#faf5e8', 14) for u, v in ((-.07, -.05), (.07, -.05), (0, .06))]
            rang(.34, f)
        elif genre == 'livres':
            c5 = ('#a63a32', '#2f5f7a', '#d9a441', '#3f6b4a', '#e8dcc0', '#6a3f5e', '#c9743a')
            def f(x, k):
                if (k + q) % 4 == 3: c = rnd.choice(c5[:4]); B.box('mat', x, g + .02, z, .19, .04, .27, c, .005, R=None); B.box('mat', x, g - .003, z + .16, .13, .004, .05, '#f6ecd6', 0); B.box('mat', x, g - .003, z + .06, .09, .004, .015, '#f6ecd6', 0); return
                u = x - .13
                while u < x + .1: e = rnd.uniform(.028, .05); h = rnd.uniform(.22, .32); c = rnd.choice(c5); B.box('mat', u + e / 2, g, z, e - .003, .19, h, nuance(c, .1), .005); B.box('mat', u + e / 2, g - .096, z + h * .72, e - .008, .004, .018, '#f3d9a0', 0); u += e
            rang(.3, f)
        elif genre == 'poste':
            def f(x, k):
                if (k + q) % 3 == 2: [B.box('mat', x, g, z + j * .013, .2, .14, .011, ('#f6f0e0', '#e9dcc0')[j % 2], .002, R=Matrix.Rotation(rnd.uniform(-.15, .15), 3, 'Z')) for j in range(7)]; B.box('mat', x + .06, g - .04, z + .092, .03, .035, .003, '#c8372f', 0); return
                a, h = rnd.uniform(.2, .27), rnd.uniform(.14, .24); B.box('mat', x, g, z, a, .22, h, nuance('#c89a62', .06), .008); B.box('mat', x, g, z, .02, .224, h + .004, '#f1e4c6', 0); B.box('mat', x, g, z + h * .5, a + .004, .224, .014, '#f1e4c6', 0); B.box('mat', x - a * .27, g - .112, z + h * .62, a * .3, .004, h * .25, '#fbf8f0', 0)
            rang(.34, f)
        elif genre == 'fleurs':
            def f(x, k): B.tour('mat', x, g, z, [(.055, 0), (.085, .17)], ('#d9d4c8', '#8fb0b8', '#b8623c')[k % 3], 12); c = ('#f2b8c6', '#f6d860', '#ffffff', '#e0567a', '#b48ad0')[(k + r) % 5]; B.feuilles(x, g, z + .27, .15, ('#5c8c45', '#7bab57'), 45, .06, fleurs=(c, nuance(c, .1)), nf=75)
            rang(.32, f)
        elif genre == 'pharmacie':
            def f(x, k):
                if (k + q) % 4 == 3: B.box('mat', x, g, z, .17, .1, .2, '#fbf8f0', .006); [B.box('mat', x, g - .052, z + .1 - b / 2, a, .004, b, '#2f8a5c', 0) for a, b in ((.09, .03), (.03, .09))]; return
                c = ('#3f8f8a', '#c9e2dc', '#2f6f9a', '#efe9da', '#b5563c')[(k + r) % 5]; B.tour('peinture', x, g, z, [(.06, 0), (.068, .02), (.068, .16), (.045, .185), (.045, .2)], c, 14); B.tour('peinture', x, g, z + .2, [(.052, 0), (.052, .02), (.015, .03), (.02, .055), (.002, .065)], '#f3d9a0', 12); B.tour('mat', x, g, z + .06, [(.0695, 0), (.0695, .06)], '#fbf6ea', 14)
            rang(.21, f)
        elif genre == 'cafe':
            if dernier: rang(.15, lambda x, k: bouteille(B, x, g, z, ('#2f6b45', '#7a2a2a', '#c98a3a', '#2f5f7a', '#e9e2c6')[(k + r) % 5], (.32, .27, .3)[k % 3]))
            elif q: rang(.24, lambda x, k: (tasse(B, x, g, z, simple=True), tasse(B, x, g, z + .055, simple=True)) if k % 3 else theiere(B, x, g, z, '#c8d2d6', True))
            else: rang(.36, lambda x, k: gateau(B, x, g, z, '#8a5234') if k % 3 == 1 else (B.box('mat', x, g, z, .3, .24, .015, '#f4efe2', .004), [croissant(B, x + u, g, z + .015) for u in (-.075, .075)]))
        elif genre == 'the':
            if q % 2: rang(.36, lambda x, k: gateau(B, x, g, z, ('#e9a0b4', '#f0cf7a')[k % 2]) if k % 2 else theiere(B, x, g, z, ('#4f8f8a', '#d98a9a')[k // 2 % 2], True))
            else: rang(.27, lambda x, k: theiere(B, x, g, z, ('#e9c46a', '#6f8fc0', '#d98a9a')[k // 3 % 3], True) if k % 3 == 0 else (tasse(B, x, g, z, simple=True), tasse(B, x, g, z + .055, simple=True)))
        elif genre == 'epicerie':
            if q == 0: rang(.34, lambda x, k: cageot(B, x, g, z, ('#d8402f', '#f0a02c', '#7fae3d', '#f2d13f', '#b03a5c')[(k + r) % 5]))
            else:
                def f(x, k):
                    c = ('#c8372f', '#e9a53a', '#6f9a3e', '#7a2f5a', '#d9743a')[(k + r) % 5]
                    if (k // 4 + q) % 2: B.tour('peinture', x, g, z, [(.055, 0), (.06, .02), (.06, .13), (.05, .15)], c, 12); B.tour('tissu', x, g, z + .15, [(.062, -.012), (.058, .008), (.0, .02)], '#f6ecd6', 12)
                    else: B.tour('metal', x, g, z, [(.055, 0), (.055, .16)], '#c9ccca', 14); B.tour('mat', x, g, z + .02, [(.0565, 0), (.0565, .12)], c, 14); B.tour('mat', x, g, z + .055, [(.0575, 0), (.0575, .045)], '#fbf6ea', 14)
                rang(.17, f)
        elif genre == 'cadeaux':
            def f(x, k):
                m = (k + q) % 3
                if m == 0: cadeau(B, x, g, z, .19, .17, *(('#c8372f', '#fbf6ea'), ('#3f7a9a', '#f3d06a'), ('#6f9a5a', '#fbf6ea'))[(k // 3 + r) % 3])
                elif m == 1: c = ('#b07a45', '#d8b48c')[k // 3 % 2]; B.boule('mat', x, g, z + .08, .08, c, (1, .9, 1)); B.boule('mat', x, g - .01, z + .2, .065, c); [B.boule('mat', x + s * .05, g, z + .255, .026, c, n=1) for s in (-1, 1)]; [B.boule('mat', x + s * .065, g - .05, z + .025, .032, c, n=1) for s in (-1, 1)]; B.boule('mat', x, g - .07, z + .19, .026, '#f0dcbc', n=1); [B.boule('peinture', x + s * .025, g - .068, z + .222, .008, '#1c1714', n=1) for s in (-1, 1)]
                else: pot_peint(B, x, g, z, ('#5f8fa8', '#e9c46a', '#c9607a')[(k // 3 + r) % 3], '#fbf6ea', .95)
            rang(.29, f)
        elif genre == 'poterie': rang(.26, lambda x, k: pot_peint(B, x, g, z, *(('#2f6fb0', '#fbf6ea'), ('#c8452f', '#f3c23c'), ('#f3c23c', '#c23a2a'), ('#1f7a6a', '#f7efe0'), ('#b8327a', '#f3c23c'))[(k + r) % 5], (1, 1.15, .85)[k % 3]))
        elif genre == 'tailleur':
            n = max(1, int(w / .75))
            for k in range(n):
                x = x0 + w * (k + .5) / n; c = ('#33508c', '#8a2f3a', '#3f5a4a')[k % 3]; B.tour('bois', x, g, z, [(.13, 0), (.12, .02), (.018, .04), (.018, .55)], '#6d4527', 12); B.pousse(Matrix.Translation((x, g, z + .5)) @ Matrix.Diagonal((1.25, .75, 1, 1))); B.tour('tissu', 0, 0, 0, [(.13, 0), (.125, .1), (.1, .24), (.135, .42), (.13, .52), (.05, .6), (.035, .66)], c, 18); B.tour('bois', 0, 0, .66, [(.036, 0), (.03, .03), (.0, .05)], '#6d4527', 10); B.box('mat', 0, -.112, .26, .06, .05, .27, '#fbf6ea', .01); [B.boule('peinture', 0, -.14, .06 + j * .07, .011, '#f3d9a0', n=1) for j in range(3)]; B.tire()
                [B.tube('tissu', [(x + .27, g - .08 + j * .08, z + .045 + .0 * j), (x + .27, g - .08 + j * .08, z + .75 - j * .1)], .042, cc, 10) for j, cc in enumerate(('#c9607a', '#d9a441', '#4f8f8a'))] if k < n - 1 or n == 1 else None
        elif genre == 'galerie':
            n = max(1, int(w / .95))
            for k in range(n): x = x0 + w * (k + .5) / n; tableau(B, x, y - .09, z + H * .3, .74, H * .52, k + 1); (pot_peint(B, x, g, z, '#3f6f9a', '#fbf6ea', 1.2) if k % 2 else tableau(B, x, g - .02, z, .42, .36, k + 2))

def devanture(B, w, h, col, nom, etal, police, or_='#f3d9a0', banne=None, cote=1, arc=False, socle=None):
    """boutique en bois peint : soubassement, vitrine, porte en retrait, enseigne en relief"""
    col2 = melange(col, '#ffffff', .16); som = melange(col, '#000000', .25); bh = .62; W = w - .1
    pw = 1.0; dx = cote * (W / 2 - pw / 2 - .28); vx0, vx1 = (-W / 2 + .22, dx - pw / 2 - .12) if cote > 0 else (dx + pw / 2 + .12, W / 2 - .22); hv = h - .95
    for px in (-W / 2 + .11, W / 2 - .11): B.box('peinture', px, -.06, 0, .22, .28, h - .1, col, .015); B.box('peinture', px, -.21, .5, .12, .03, h - 1.4, col2, .01); B.box('peinture', px, -.09, 0, .27, .34, .3, som, .015); B.box('peinture', px, -.1, h - .7, .27, .36, .12, col2, .02)
    B.box('peinture', (vx0 + vx1) / 2, .02, 0, vx1 - vx0, .22, bh, col, .01); n = max(1, round((vx1 - vx0) / .8))
    for k in range(n): B.box('peinture', vx0 + (vx1 - vx0) * (k + .5) / n, -.095, .14, (vx1 - vx0) / n - .16, .03, bh - .26, col2, .012)
    B.box('peinture', (vx0 + vx1) / 2, -.06, bh, vx1 - vx0 + .06, .34, .07, col2, .015); etalage(B, etal, vx0, vx1, bh + .07, hv, .42)
    for k in range(n + 1): B.box('peinture', vx0 + (vx1 - vx0) * k / n, -.02, bh, .055, .09, hv - bh, col, .008)
    B.box('peinture', (vx0 + vx1) / 2, -.02, hv - .42, vx1 - vx0, .07, .045, col, .006)
    B.box('peinture', dx + cote * (pw / 2 + .07), 0, 0, .1, .2, hv, col, .01); B.box('peinture', dx - cote * (pw / 2 + .06), .1, 0, .12, .4, hv, col, .01)
    B.box('peinture', dx, .3, .05, pw - .04, .07, .8, som, .01); B.box('peinture', dx, .25, .2, pw * .6, .04, .5, col2, .015)
    for s in (-1, 1): B.box('peinture', dx + s * (pw / 2 - .08), .3, .85, .12, .07, hv - 1.05, som, .008)
    B.box('peinture', dx, .3, hv - .24, pw, .07, .24, som, .008); B.box('vitre_allumee', dx, .33, .85, pw - .2, .02, hv - 1.05, '#8a5520', 0); B.box('mat', dx, .275, 1.45, .3, .012, .2, '#f8f3e6', .003); B.boule('metal', dx - cote * .36, .23, .98, .035, '#d8a94a')
    B.box('pierre', dx, .05, 0, pw + .1, .6, .06, '#a69c8e', .01); B.box('mat', 0, .95, 0, W, .03, h - .2, '#4a3524', 0); B.box('mat', 0, .5, hv, W, .95, .04, '#5a4532', 0)
    B.box('peinture', 0, -.03, hv, W, .24, h - hv - .12, col, .012); B.box('peinture', 0, -.18, h - .14, W + .16, .5, .14, col2, .025); B.box('peinture', 0, -.12, h - .22, W + .06, .36, .09, som, .02); B.box('peinture', 0, -.155, hv + .02, W - .5, .02, .06, or_, .004)
    B.texte('metal' if or_ == '#f3d9a0' else 'peinture', nom, police, 0, -.15, hv + (h - hv) / 2 + .0, .36, or_, W - .9, .03)
    if banne: auvent(B, (vx0 + vx1) / 2, hv - .02, vx1 - vx0 + .1, 1.05, *banne)
    B.lampe((vx0 + vx1) / 2, .3, hv - .15, 26, '#ffc27a', .15); B.lampe((vx0 + vx1) / 2, -.75, hv - .5, 14, '#ffc27a', .3)
    B.repere(nom, dx, -.9)

# ---------------------------------------------------------------- toits
def pan(B, w, prof, haut, z, genre, col, y0=-.25):
    """pan de toit vers l'avant, couvert rang par rang"""
    a = math.atan2(haut, prof); L = math.hypot(haut, prof); B.pousse(Matrix.Translation((0, y0, z)) @ Matrix.Rotation(a, 4, 'X'))
    B.box('mat', 0, L / 2, -.1, w, L, .09, '#6a5644', 0); pas = .21 if genre == 'ardoise' else .26; lg = .27 if genre == 'ardoise' else .24
    if genre == 'zinc':
        B.box('zinc', 0, L / 2, -.02, w, L, .03, col, .005)
        for k in range(int(w / .5) + 1): B.box('zinc', min(-w / 2 + k * .5, w / 2), L / 2, 0, .035, L, .05, nuance(col, .06), .01)
    else:
        for r in range(int(L / pas) + 1):
            x = -w / 2 - (lg / 2 if r % 2 else 0)
            while x < w / 2:
                s, e = max(x, -w / 2), min(x + lg, w / 2)
                if e - s > .04: B.box('ardoise', (s + e) / 2, min(r * pas + pas * .6, L), rnd.uniform(0, .012), e - s - .01, pas * 1.35, .03 if genre == 'ardoise' else .06, nuance(col, .22), .008, R=Matrix.Rotation(-.09, 3, 'X'))
                x += lg
    B.tire()
def cheminee(B, x, y, z, w=1.0, h=1.5, n=4, col='#b7a68c', genre='pierre', pot='#c26f45'):
    if genre == 'brique':
        for r in range(int(h / .11)):
            m = int(w / .24)
            for k in range(m): B.box('mat', x - w / 2 + (k + .5) * w / m, y, z + r * .11, w / m - .008, .52, .1, nuance(col, .18), .008)
    else: B.box('pierre', x, y, z, w, .55, h, col, .03)
    B.box('pierre', x, y, z + h, w + .14, .68, .12, nuance(col, .08), .03)
    for k in range(n): B.tour('mat', x - w / 2 + w * (k + .5) / n, y, z + h + .12, [(.085, 0), (.075, .1), (.07, .38), (.09, .4), (.09, .47), (.055, .47)], nuance(pot, .15), 10)
def lucarne(B, x, y, z, w=.95, h=1.15, col='#e9e1d0', toit='#57606b', p=1.2):
    B.box('mat', x, y + p / 2, z, w + .22, p, h + .1, col, .02); B.pousse(Matrix.Translation((x, y - .02, z))); vitrage(B, 0, .12, w - .16, h - .18, .0, .35)
    for s in (-1, 1): B.box('peinture', s * (w / 2 - .06), -.03, .08, .07, .06, h - .1, '#f6f2ea', .006)
    for q in (.08, h * .5, h - .08): B.box('peinture', 0, -.03, q, w - .1, .06, .05, '#f6f2ea', .006)
    B.box('peinture', 0, -.03, .08, .05, .06, h - .1, '#f6f2ea', .006); B.prisme('mat', [(-w / 2 - .14, h + .05), (w / 2 + .14, h + .05), (0, h + .5)], 0, p, col)
    for s in (-1, 1): R = Matrix.Rotation(s * math.atan2(.45, w / 2 + .14), 3, 'Y'); B.box('ardoise', s * (w / 4 + .1), p / 2 - .05, h + .27, math.hypot(.45, w / 2 + .2) + .06, p + .16, .05, toit, .01, R=R)
    B.tire()
def pignon(B, w, z, h, col, redents=True, genre='pierre', ep=.3):
    """pignon à redents (maisons écossaises)"""
    n = 7; zs = z
    for k in range(n):
        ww = w * (1 - k / n) ; q = h / n; mur_w = ww
        x = -mur_w / 2
        while x < mur_w / 2 - .01:
            l = min(rnd.uniform(.45, .75), mur_w / 2 - x); B.box('pierre', x + l / 2, ep / 2, zs + k * q, l - .012, ep, q - .01, nuance(col, .12), .018); x += l
        for s in (-1, 1): B.box('pierre', s * (ww / 2 - w / n / 4), ep / 2, zs + (k + 1) * q - .01, w / n / 2 + .06, ep + .12, .08, nuance('#e2d6c0', .05), .015)

# ---------------------------------------------------------------- mobilier
def reverbere(B, x, y, h=3.1, c='#1f3a35', bras=False):
    B.tour('metal', x, y, 0, [(.2, 0), (.2, .05), (.17, .07), (.17, .14), (.12, .2), (.1, .5), (.125, .53), (.125, .57), (.075, .62), (.05, .75), (.045, h - .62), (.075, h - .6), (.075, h - .57), (.045, h - .55), (.045, h - .3), (.09, h - .1), (.13, h)], c, 14); B.tour('metal', x, y, .16, [(.15, 0), (.115, .34)], c, 8, False)
    B.tube('metal', [(x - .3, y, h - .48), (x + .3, y, h - .48)], .016, c, 6); [(B.boule('metal', x + s * .31, y, h - .48, .03, c, n=1), B.tube('metal', [(x + s * .24, y, h - .48), (x + s * .2, y, h - .62), (x + s * .05, y, h - .7)], .012, c, 5, doux=2)) for s in (-1, 1)]
    B.tour('metal', x, y, h, [(.13, -.01), (.14, .02), (.13, .055)], c, 6, False); B.tour('lueur', x, y, h + .05, [(.11, 0), (.17, .42)], '#ffd08a', 6, False)
    for k in range(6): t = k * math.pi / 3; B.tube('metal', [(x + .115 * math.cos(t), y + .115 * math.sin(t), h + .05), (x + .18 * math.cos(t), y + .18 * math.sin(t), h + .47)], .012, c, 5)
    B.tour('metal', x, y, h + .47, [(.23, 0), (.2, .05), (.07, .2), (.05, .24)], c, 6, False); B.boule('metal', x, y, h + .74, .045, c); B.tour('metal', x, y, h + .77, [(.02, 0), (.004, .1)], c, 6); B.lampe(x, y, h - .1, 55, '#ffb25e', .12); B.obstacle(x, y, .3)
def banc(B, x, y, rot=0, c='#6b4a30', m='#24302c'):
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'))
    for k in range(4): B.box('bois', 0, -.2 + k * .125, .43, 1.7, .105, .045, nuance(c, .1), .012)
    for k in range(3): B.box('bois', 0, .27 + k * .025, .6 + k * .14, 1.7, .035, .11, nuance(c, .1), .012)
    for s in (-.7, .7): B.tube('metal', [(s, -.3, .015), (s, -.24, .1), (s, -.23, .3), (s, -.2, .405), (s, .2, .405), (s, .27, .62), (s, .355, 1.02)], .024, m, 7, doux=2, bouts=True); B.tube('metal', [(s, .34, .015), (s, .26, .12), (s, .2, .4)], .024, m, 7, doux=2, bouts=True); B.tube('metal', [(s, -.2, .41), (s, -.27, .56), (s, -.2, .68), (s, .0, .67), (s, .3, .72)], .02, m, 7, doux=2)
    B.obstacle(-.5, 0, .45); B.obstacle(.5, 0, .45); B.tire()
def pot(B, x, y, r=.26, h=.42, cols=('#e0567a', '#f6d860', '#ffffff'), c='#b8623c', f=.36):
    c = nuance(c, .1); B.tour('mat', x, y, 0, [(r * .78, 0), (r * .8, .025), (r * .66, .03), (r * .68, .045), (r * .95, h * .8), (r * 1.1, h * .82), (r * 1.13, h * .98), (r * .98, h), (r * .96, h - .05)], [melange(c, '#000000', .25)] * 3 + [melange(c, '#000000', .12), c, melange(c, '#ffffff', .1), melange(c, '#ffffff', .14), c, melange(c, '#000000', .3)], 18); B.tour('mat', x, y, h - .035, [(r * .97, 0), (0, .012)], '#4a3626', 12, fonds=False)
    B.bouquet(x, y, h + f * .52, f, cols, n=150, t=.06, nf=21, tf=.055) if cols else B.touffe(x, y, h + f * .52, f, ('#4f7d3a', '#6a9a48', '#86b35a', '#3f6b33'), 200, .06)
def muret_fleuri(B, cols, z=.75, verts=('#5c8c45', '#7bab57', '#4a7638', '#93b85f')):
    """les massifs qui dépassent du muret, au premier plan"""
    for s in (-1, 1):
        for k in range(20): c = rnd.choice(cols); B.bouquet(s * (12 + k * .62), -9.5, z + rnd.uniform(0, .3), rnd.uniform(.45, .7), (c, rnd.choice(cols)), verts, n=190, t=.1, nf=24, tf=.085)
def table_cafe(B, x, y, nappe=None, chaise='#3f7a5a', n=2):
    B.tour('metal', x, y, 0, [(.2, 0), (.205, .012), (.16, .03), (.05, .055), (.03, .09), (.026, .4), (.04, .43), (.026, .46), (.03, .66), (.09, .7)], '#26292d', 14); B.tour('mat' if nappe else 'pierre', x, y, .705, [(.35, 0), (.36, .012), (.355, .03)], nappe or '#efeae0', 26); B.tore('metal', x, y, .718, .362, .013, '#c9973f', 26, 6)
    B.tour('peinture', x + .12, y - .06, .735, [(.02, 0), (.09, .002), (.106, .016), (.092, .01), (0, .009)], '#fdfaf2', 16, fonds=False); croissant(B, x + .12, y - .07, .745, .95); tasse(B, x - .13, y - .04, .735)
    for k in range(n):
        a = [math.pi, 0, math.pi / 2][k]; B.pousse(Matrix.Translation((x + .62 * math.cos(a), y + .62 * math.sin(a) + .05, 0)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z'))
        B.tour('bois', 0, 0, .43, [(.185, 0), (.205, .008), (.205, .03), (.18, .038)], ['#a87a48', '#c08f58', '#d0a068', '#dcb881'], 20); B.tour('bois', 0, 0, .466, [(.165, 0), (.15, .004), (0, .002)], ['#b98a50', '#dcb881', '#e6c694'], 20, fonds=False)
        for u in (-1, 1): B.tube('bois', [(u * .19, -.2, 0), (u * .165, -.15, .24), (u * .15, -.14, .44)], .015, chaise, 7, doux=1); B.tube('bois', [(u * .18, .17, 0), (u * .15, .135, .44)], .015, chaise, 7)
        B.tore('bois', 0, 0, .2, .165, .009, chaise, 18, 5)
        B.tube('bois', [(-.16, -.13, .44), (-.185, -.185, .66), (-.15, -.225, .86), (0, -.24, .94), (.15, -.225, .86), (.185, -.185, .66), (.16, -.13, .44)], .016, chaise, 7, doux=2); B.tube('bois', [(-.09, -.15, .45), (-.105, -.2, .66), (0, -.225, .79), (.105, -.2, .66), (.09, -.15, .45)], .011, chaise, 6, doux=2); B.tire()
    B.obstacle(x, y, .85)
PORTS = {   # la couronne d'un arbre : des touffes séparées par des vides (x, y, z, rayon), en parts du rayon ; z part de la hauteur de la couronne ; dernier nombre : aplatissement
    'rond': ([(0, .05, .5, .56), (-.56, -.12, .12, .5), (.58, -.05, .2, .48), (.05, -.5, -.08, .5), (-.28, .5, .02, .46), (.4, .42, -.12, .44), (-.12, -.1, -.42, .4), (.48, -.4, -.38, .3)], .86),
    'parasol': ([(-.1, 0, .46, .5), (.42, .1, .34, .4), (-.62, -.1, .14, .46), (.0, -.46, .08, .48), (.72, -.2, -.02, .42), (.22, .5, .06, .44), (-.42, .42, .0, .4), (-.98, .1, -.22, .32), (1.02, .16, -.26, .3), (-.38, -.62, -.26, .32), (.5, -.62, -.24, .3)], .5),
    'platane': ([(0, .05, .5, .5), (-.5, 0, .36, .44), (.52, .06, .32, .45), (.02, -.44, .22, .46), (-.86, -.12, .02, .4), (.88, -.08, .0, .4), (-.44, -.5, -.08, .4), (.48, -.52, -.06, .38), (-.3, .5, .1, .4), (.36, .5, .06, .4), (-.98, .1, -.32, .28), (1.0, .12, -.34, .27), (.0, -.3, -.3, .3)], .8),
    'nuage': ([(.05, 0, .54, .46), (-.46, -.1, .3, .42), (.5, -.05, .26, .44), (.0, -.42, .12, .42), (-.82, .02, -.04, .33), (.84, .05, -.08, .33), (-.4, -.42, -.2, .34), (.4, -.46, -.2, .36), (.04, .44, .08, .42), (-.62, -.1, -.36, .24), (.68, -.16, -.4, .24)], .78)}
def arbre(B, x, y, h=4.6, r=1.5, cols=('#6f9a3e', '#8bb34d', '#577f34', '#a4c25c'), tronc='#6b5442', n=1500, grille=True, port='rond', t=None, coeur=None):
    """tronc évasé au pied, branches qu'on aperçoit entre les touffes ; n règle le nombre de feuilles"""
    T, e = PORTS[port]; t = t or .1 * max(1, r / 1.8); hc = h * .78; clair = melange(tronc, '#ffffff', .12); k0 = min(1., r / 1.7); pied = Vector((x, y, h * .47))
    B.tube('bois', [(x, y, -.02), (x + .01, y, .14), (x + .05, y, h * .22), (x + .01, y + .02, h * .38), pied], [.27 * k0, .175 * k0, .13 * k0, .115 * k0, .11 * k0], tronc, 12, doux=2)
    for a in (.4, 1.9, 3.5, 5.1): B.tube('bois', [(x + .1 * k0 * math.cos(a), y + .1 * k0 * math.sin(a), .22), (x + .22 * k0 * math.cos(a), y + .22 * k0 * math.sin(a), .07), (x + .4 * k0 * math.cos(a), y + .4 * k0 * math.sin(a), -.03)], [.07 * k0, .06 * k0, .02], tronc, 6, doux=1)
    a0 = rnd.uniform(-.25, .25); S = sum(q[3] ** 2 for q in T)
    for u, v, w, q in T:
        q *= rnd.uniform(.92, 1.08); u, v = u * math.cos(a0) - v * math.sin(a0), u * math.sin(a0) + v * math.cos(a0); c = Vector((x + u * r, y + v * r, hc + w * r)); m = pied.lerp(c, .5) + Vector((u * r * .12, v * r * .12, -.06 * r))
        B.tube('bois', [pied - Vector((0, 0, .15)), m, c], [.085 * k0, .055 * k0, .02], rnd.choice((tronc, clair)), 6, doux=2); B.touffe(*c, q * r, cols, int(n * 2.1 * q * q / S), t, (1, 1, e), coeur)
        for _ in range(3): d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, .5), rnd.uniform(-.5, .8))).normalized(); B.touffe(*(c + Vector((d.x, d.y, d.z * e)) * q * r * .86), q * r * rnd.uniform(.26, .38), cols, int(n * .1 * q * q * 3), t, (1, 1, .9), coeur)
    if grille: B.tour('metal', x, y, 0, [(.62, 0), (.62, .035), (.6, .04), (.3, .04)], '#3a3d3f', 24, False); [B.box('metal', x + .46 * math.cos(a), y + .46 * math.sin(a), .038, .22, .022, .008, '#17191a', 0, R=Matrix.Rotation(a, 3, 'Z')) for a in np.arange(20) * math.pi / 10]
    B.obstacle(x, y, .4)
# ce qu'on trouve sur un étal : rond (deux couleurs, du pied au sommet ; rayon ; étirement ; queue), long (couché), chou (rosette), barquette
PRODUITS = {'pomme': ('rond', '#8f1f1c', '#e0483a', .05, (1, 1, .92), '#5a3d22'), 'verte': ('rond', '#5f8f2c', '#a6cf4e', .05, (1, 1, .92), '#5a3d22'), 'orange': ('rond', '#d06a14', '#f7a02e', .052, (1, 1, .96), None), 'citron': ('rond', '#d9a81c', '#f8de4c', .042, (1.35, 1, 1), None), 'tomate': ('rond', '#a8201a', '#e84a30', .05, (1, 1, .8), '#4f7d3a'), 'grenade': ('rond', '#8a1c2c', '#d0404a', .054, (1, 1, .95), '#8a1c2c'), 'figue': ('rond', '#2f1f3a', '#6a4a7a', .036, (1, 1, 1.15), '#7a8a4a'), 'aubergine': ('long', '#2a1838', '#5f3a74', .036, .2, '#4f7d3a'), 'mangue': ('rond', '#c8452a', '#f6c23a', .056, (1.3, .9, .85), None), 'avocat': ('rond', '#26381c', '#5a7a34', .046, (1.3, .95, .9), None),
            'carotte': ('long', '#e8701c', '#f79a3a', .02, .19, '#5f9440'), 'poireau': ('long', '#f4f2e0', '#cfe0a8', .021, .3, '#3f7a4a'), 'piment': ('long', '#b01c14', '#e23a24', .015, .15, '#4f7d3a'), 'radis': ('rond', '#b8204a', '#e8557a', .03, (1, 1, 1.1), '#5f9440'), 'chou': ('chou', '#2f6b3a', '#9fcf6a', .085), 'salade': ('chou', '#4f8f34', '#c4e07a', .08), 'artichaut': ('chou', '#4a6a44', '#8fa86a', .062), 'nopal': ('raquette', '#3f7a3a', '#79b356', .09), 'fraise': ('barquette', '#a81c1c', '#e8402e', .021), 'myrtille': ('barquette', '#26305a', '#5a6aa8', .017), 'asperge': ('botte', '#6f9a4a', '#5a4a7a', .012), 'fleur': ('fleur', '#e0567a', '#f6d860', .05)}
def produit(B, nom, x, y, z, w=.46, d=.38):
    """remplit un cageot"""
    g, *q = PRODUITS[nom]; c1, c2, r = lin(q[0]), lin(q[1]), q[2]; var = lambda c: nuance(c, .1)
    if g == 'rond':
        e, queue = q[3], q[4]; nx, ny = max(2, int(w / (r * 2.05 * e[0]))), max(2, int(d / (r * 2.15 * e[1])))
        for i in range(nx):
            for j in range(ny):
                u, v, h = x + (i - (nx - 1) / 2 + (.25 if j % 2 else -.25) * (nx > 2)) * w / (nx + .3), y + (j - (ny - 1) / 2) * d / (ny + .1), z + r * .5 + r * .8 * (1 - abs(2 * i / (nx - 1) - 1)) * (0 < j < ny - 1 or ny < 3) + rnd.uniform(-.1, .2) * r
                a, b = var(c1), var(c2); B.pousse(Matrix.Translation((u, v, h)) @ Matrix.Rotation(rnd.uniform(-.5, .5), 4, 'Z') @ Matrix.Diagonal((*e, 1))); B.tour('peinture', 0, 0, 0, [(r * math.sin(t), -r * math.cos(t)) for t in (1.35, 1.95, 2.5, 3.14)], [a, melange(a, b, .55), b, b], 9, fonds=False)
                if queue: B.box('mat', 0, 0, r * .92, r * .22, r * .22, r * .3, queue, 0)
                B.tire()
    elif g == 'long':
        L, tige = q[3], q[4]; n = max(4, int(w / (r * 2.2)))
        for i in range(n * 2):
            u, h = x + ((i % n) - (n - 1) / 2) * w / n + (r if i >= n else 0), z + r * (1.2 if i < n else 2.9); y0 = y - L / 2 + rnd.uniform(-.02, .02) - .03; B.tube('peinture', [(u, y0, h), (u + rnd.uniform(-.01, .01), y0 + L * .5, h + .012), (u, y0 + L, h)], [r * .28, r * .9, r], var(melange(c1, c2, rnd.random())), 7, doux=1)
            B.tube('feuille', [(u, y0 + L, h), (u, y0 + L * 1.15 + .02, h + .01), (u + rnd.uniform(-.03, .03), y0 + L * 1.3 + .05, h + .035)], [r * .7, r * .8, r * .3], tige, 5)
    elif g == 'chou':
        nx, ny = max(1, round(w / (r * 2.2))), max(1, round(d / (r * 2.2)))
        for i in range(nx):
            for j in range(ny):
                X, Y, Z = x + (i - (nx - 1) / 2) * w / nx, y + (j - (ny - 1) / 2) * d / ny, z + r * .55; B.boule('feuille', X, Y, Z, r * .72, var(melange(c1, c2, .75)), (1, 1, .9), 2); V, F, C = [], [], []
                for k in range(16): a, t = k * 2.4, .35 + 1.0 * (k / 15); o = np.array([math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t)]); s_ = np.array([-math.sin(a), math.cos(a), 0]); m = np.cross(o, s_); l = r * (.55 + .3 * k / 15); P = np.array([X, Y, Z]) + o * r * .78; V += [P - m * l * .5, P - s_ * l * .55 + o * r * .1, P + m * l * -.0 + o * r * .22 - m * l * -.62, P + s_ * l * .55 + o * r * .1]; F.append([4 * k, 4 * k + 1, 4 * k + 2, 4 * k + 3]); cc = np.array(melange(c2, c1, k / 15)); C += [cc * .7, cc, np.minimum(cc * 1.25, 1), cc]
                B.add('feuille', np.array(V), F, np.array(C))
    elif g == 'raquette':
        for i in range(8): B.pousse(Matrix.Translation((x + (i % 4 - 1.5) * w / 4.4, y + (.1 if i > 3 else -.08), z + .06 + .03 * (i > 3))) @ Matrix.Rotation(-1.0, 4, 'X') @ Matrix.Rotation(rnd.uniform(-.3, .3), 4, 'Y')); B.boule('peinture', 0, 0, 0, r, var(melange(c1, c2, rnd.random())), (.72, .14, 1.05), 2); [B.boule('mat', u, -.014, v, .006, '#f3ecc8', n=1) for u, v in ((-.025, .03), (.025, .035), (0, -.005), (-.02, -.045), (.026, -.04))]; B.tire()
    elif g == 'barquette':
        for i in range(3):
            for j in range(2): X, Y = x + (i - 1) * w / 3, y + (j - .5) * d / 2; B.box('mat', X, Y, z, w / 3.3, d / 2.2, .05, '#efe6cf', .006); [B.tour('peinture', X + (k % 3 - 1) * r * 1.9, Y + (k // 3 - 1) * r * 2.1, z + .05, [(r, 0), (r * .8, r * .8), (0, r * 1.3)], [c1, c2, c2], 6, fonds=False) for k in range(9)]
    elif g == 'botte':
        for i in range(4): X = x + (i - 1.5) * w / 4; [B.tube('peinture', [(X + .03 * math.cos(k * 1.05), y + .03 * math.sin(k * 1.05), z), (X + .034 * math.cos(k * 1.05), y + .034 * math.sin(k * 1.05), z + .2 + .02 * (k % 2)), (X + .034 * math.cos(k * 1.05), y + .034 * math.sin(k * 1.05), z + .25 + .02 * (k % 2))], [r, r, .003], var(c1), 6) for k in range(7)]; B.tour('mat', X, y, z + .08, [(.049, 0), (.049, .03)], '#c9553a', 10, fonds=False)
    else: [B.bouquet(x + (i - .5) * w / 2, y, z + .1, .13, (q[0], q[1]) if i else (q[1], '#ffffff'), n=40, nf=12, tf=.04) for i in range(2)]
PANIERS = {'edimbourg': ('pomme', 'carotte', 'chou', 'poireau', 'citron', 'verte', 'tomate', 'orange'), 'fraises': ('poireau', 'verte', 'fraise', 'carotte', 'salade', 'pomme', 'myrtille', 'orange'),   # du fond au devant
           'coyoacan': ('mangue', 'piment', 'nopal', 'orange', 'avocat', 'tomate', 'citron', 'grenade'), 'frutas': ('orange', 'nopal', 'mangue', 'carotte', 'fraise', 'avocat', 'grenade', 'piment'), 'verduras': ('piment', 'tomate', 'nopal', 'avocat', 'mangue', 'citron', 'radis', 'verte'),
           'paris': ('artichaut', 'asperge', 'pomme', 'poireau', 'fraise', 'salade', 'radis', 'myrtille'), 'primeurs': ('asperge', 'tomate', 'artichaut', 'carotte', 'salade', 'fraise', 'citron', 'pomme'),
           'istanbul': ('grenade', 'aubergine', 'citron', 'piment', 'figue', 'tomate', 'orange', 'verte'), 'manav': ('orange', 'piment', 'grenade', 'aubergine', 'citron', 'figue', 'verte', 'tomate')}
def etal(B, x, y, rot, c1, c2, w=2.3, paniers='edimbourg'):
    """huit cageots (PANIERS), du fond (4) au devant (4), sous une toile rayée"""
    produits = PANIERS[paniers]
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z')); bois, clair = '#8a623f', '#b98a58'
    for s in (-1, 1): [B.box('bois', s * (w / 2 - .05), q, 0, .07, .07, 2.15 if q > 0 else 1.95, bois, .01) for q in (-.45, .45)]; B.box('bois', s * (w / 2 - .05), 0, 1.9, .05, .9, .05, bois, .01); [B.box('bois', s * (w / 2 - .03), -.34 + .17 * k, .1, .025, .16, .58, nuance('#a07448', .1), .006) for k in range(5)]
    B.box('bois', 0, 0, .68, w + .04, .98, .06, clair, .012); n = max(9, round(w / .24)); [B.box('bois', -w / 2 + .1 + (w - .2) * (k + .5) / n, -.46, .08 + rnd.uniform(0, .012), (w - .2) / n - .008, .03, .6, nuance('#a87a4a', .12), .006) for k in range(n)]; [B.box('bois', 0, -.485, z, w - .1, .025, .06, bois, .008) for z in (.14, .56)]
    B.box('bois', 0, -.45, 1.9, w, .05, .06, bois, .01); n = 9; q = (w + .2) / n
    for k in range(n):
        px = -w / 2 - .1 + (w + .2) * (k + .5) / n; c = c1 if k % 2 else c2; B.box('tissu', px, -.05, 2.06, q, 1.5, .035, c, 0, R=Matrix.Rotation(.17, 3, 'X')); B.prisme('tissu', [(px - q / 2, 1.95), (px - q / 2, 1.87)] + [(px - q / 2 * math.cos(t), 1.87 - .1 * math.sin(t)) for t in np.linspace(0, math.pi, 7)[1:-1]] + [(px + q / 2, 1.87), (px + q / 2, 1.95)], -.8, -.785, c)
    for k in range(8):
        L = min(.49, (w - .64) / 3 - .012); px, j = -w / 2 + .32 + (k % 4) * (w - .64) / 3, k < 4; py, z = (.2 if j else -.24), .75 + .14 * j; B.box('bois', px, py, z, L - .01, .4, .02, '#a87c4c', 0); [B.box('bois', px, py + u * .19, z, L, .018, .1, nuance('#cda570', .08), .004) for u in (-1, 1)]; [B.box('bois', px + u * (L / 2 - .007), py, z, .018, .38, .11, nuance('#c0955f', .08), .004) for u in (-1, 1)]
        if j: B.box('bois', px, py, .74, .4, .34, .15, bois, 0)
        produit(B, produits[k], px, py, z + .05, L - .03); B.pousse(Matrix.Translation((px + .1 * (-1) ** k, py - .205, z + .03)) @ Matrix.Rotation(-.2, 4, 'X')); B.box('mat', 0, 0, 0, .13, .01, .085, '#2a2f30', .004); B.box('mat', 0, -.006, .03, .075, .003, .012, '#fbf6ea', 0); B.box('mat', 0, -.006, .052, .05, .003, .009, '#fbf6ea', 0); B.tire()
    # la balance pendue, un panier et un rouleau de sacs
    X = w / 2 - .42; B.tube('metal', [(X, -.42, 1.92), (X, -.42, 1.72)], .006, '#3a3d3f', 5); B.pousse(Matrix.Translation((X, -.42, 1.62)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('peinture', 0, 0, -.025, [(.1, 0), (.105, .01), (.105, .045), (.095, .05)], '#c8372f', 18); B.tour('mat', 0, 0, .026, [(.085, 0), (0, .001)], '#fbf6ea', 16, fonds=False); B.box('mat', .012, .02, .028, .01, .07, .004, '#2a2f30', 0, R=Matrix.Rotation(.5, 3, 'Z')); B.tire()
    [B.tube('metal', [(X, -.42, 1.52), (X + .13 * math.cos(a), -.42 + .13 * math.sin(a), 1.36)], .004, '#6b7075', 4) for a in (.5, 2.6, 4.7)]; B.tour('metal', X, -.42, 1.33, [(.04, 0), (.12, .013), (.146, .04), (.12, .02), (0, .008)], '#b9c0c4', 18, fonds=False)
    B.lampe(0, 0, 1.8, 14, '#ffc27a', .1); [B.obstacle(q, 0, .7) for q in (-.8, 0, .8)]; B.repere('marché', 0, -1.3); B.tire()
def fanions(B, p, q, cols, creux=.7, n=16, papel=False):
    P = [Vector(p).lerp(Vector(q), k / 40) - Vector((0, 0, creux * 4 * (k / 40) * (1 - k / 40))) for k in range(41)]; B.tube('mat', [t[:] for t in P], .01, '#e9e1d2', 4); d = (Vector(q) - Vector(p)); d.z = 0; d.normalize()
    for k in range(n):
        t = (k + .5) / n; o = Vector(p).lerp(Vector(q), t) - Vector((0, 0, creux * 4 * t * (1 - t))); w = d.length and (Vector(q) - Vector(p)).length / n * .42; c = nuance(cols[k % len(cols)], .05); i = rnd.uniform(-.09, .09)
        pts = [o - d * w, o + d * w, o + d * w + Vector((0, i, -w * 1.7)), o - d * w + Vector((0, i, -w * 1.7))] if papel else [o - d * w * .8, o + d * w * .8, o + Vector((0, i, -w * 2))]
        if papel:
            for u in range(5): a = pts[3].lerp(pts[2], u / 5); b = pts[3].lerp(pts[2], (u + 1) / 5); B.add('tissu', [a[:], b[:], ((a + b) / 2 - Vector((0, 0, w * .22)))[:]], [[0, 1, 2]], c)
        B.add('tissu', [t[:] for t in pts], [list(range(len(pts)))], c)
def ardoise_menu(B, x, y, rot=0, txt='SOUP'):
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(-.16, 4, 'X')); B.box('bois', 0, 0, 0, .56, .04, .95, '#8a5a34', .01); B.box('mat', 0, -.022, .13, .46, .012, .74, '#23282a', .003)
    B.texte('mat', txt, 'Lobster-Regular.ttf', 0, -.03, .7, .13, '#fbf6ea', .4, .004); [B.box('mat', 0, -.03, .5 - k * .1, .3 - .05 * (k % 2), .004, .022, '#e9dfc8', 0) for k in range(4)]; B.tire(); B.obstacle(x, y, .35)

# ---------------------------------------------------------------- sol
def paves(B, x0, x1, y0, y1, col, l=.3, p=.19, z=0, dedans=lambda x, y: True, arcs=False):
    B.box('terre', 0, 5, z - .3, 70, 46, .2, '#5d554c', 0)
    r = 0; y = y0
    while y < y1:
        x = x0 + (l / 2 if r % 2 else 0) + rnd.uniform(-.03, .03)
        while x < x1:
            ll = l * rnd.uniform(.85, 1.15); yy = y + (.28 * abs(math.sin(x * math.pi / 2.6)) if arcs else 0)
            if dedans(x + ll / 2, yy): B.box('pave', x + ll / 2, yy, z - .12 + rnd.uniform(-.012, .012), ll - .02, p - .02, .13, nuance(col if isinstance(col, str) else rnd.choice(col), .16), .028)
            x += ll
        y += p; r += 1
def rogne(P, u, v, m):
    """polygone convexe (sens direct) coupé entre x = u et x = v, puis rentré de m pour le joint ; None s'il n'en reste rien"""
    for lim, s in ((u, 1), (v, -1)):
        Q = []
        for a, b in zip(P, [*P[1:], P[0]]):
            da, db = (a[0] - lim) * s, (b[0] - lim) * s
            if da >= 0: Q.append(a)
            if (da < 0) != (db < 0): t = da / (da - db); Q.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
        P = Q
    P = [p for i, p in enumerate(P) if math.dist(p, P[i - 1]) > .02]
    if len(P) < 3 or sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(P, [*P[1:], P[0]])) < .02: return None
    P = np.array(P); e = np.roll(P, -1, 0) - P; e /= np.linalg.norm(e, axis=1)[:, None]; N = np.stack([-e[:, 1], e[:, 0]], 1); Np = np.roll(N, 1, 0); return P + m * (N + Np) / np.maximum(1 + (N * Np).sum(1), .3)[:, None]
def trottoir(B, P, larg, col, bord='#b9b0a2', h=.1):
    """dalles le long d'une ligne de façades (points de gauche à droite, le trottoir vient devant) : coins d'onglet, bordure jusqu'aux deux bouts"""
    d = [(Vector(b) - Vector(a)).normalized() for a, b in zip(P, P[1:])]; nn = [Vector((-u.y, u.x)) for u in d]; rangs = [-larg - .16, -larg, -larg * 2 / 3, -larg / 3, 0, .3]
    for i, ((ax, ay), (bx, by)) in enumerate(zip(P, P[1:])):
        L = math.hypot(bx - ax, by - ay); B.pousse(Matrix.Translation((ax, ay, 0)) @ Matrix.Rotation(math.atan2(by - ay, bx - ax), 4, 'Z'))
        ta = nn[i - 1].dot(d[i]) / (1 + nn[i - 1].dot(nn[i])) if i else 0; tb = nn[i + 1].dot(d[i]) / (1 + nn[i + 1].dot(nn[i])) if i < len(d) - 1 else 0; ga, gb = .16 * (not i), .16 * (i == len(d) - 1)
        for j, (q0, q1) in enumerate(zip(rangs, rangs[1:])):
            G = lambda q: (ta * q + (ga if j else 0)); D = lambda q: L + tb * q - (gb if j else 0); g0, d0 = min(G(q0), G(q1)), max(D(q0), D(q1)); X = [g0]
            while X[-1] < d0: X.append(X[-1] + (.8 if not j else rnd.uniform(.55, .9)))
            if len(X) > 2 and d0 - X[-2] < .3: X.pop(-2)
            X[-1] = d0 + .01
            for u, v in zip(X, X[1:]):
                c = rogne([(G(q0), q0), (D(q0), q0), (D(q1), q1), (G(q1), q1)], u, v, .007)   # en triangle aux onglets : sans elles, le trottoir a des trous
                if c is not None: B.dalle('pave' if j else 'pierre', c, -.02, h + (rnd.uniform(-.005, .005) if j else .03), nuance(col if j else bord, .1 if j else .08), .014 if j else .025)
        for x in ([0] if ga else []) + ([L - .16] if gb else []): [B.dalle('pierre', [(x + .003, -larg + k * larg / 2 + .007), (x + .157, -larg + k * larg / 2 + .007), (x + .157, -larg + (k + 1) * larg / 2 - .007), (x + .003, -larg + (k + 1) * larg / 2 - .007)], -.02, h + .03, nuance(bord, .08), .025) for k in range(2)]
        B.tire()
def rosace(B, cx, cy, r0, pas, n, large, couleur):
    """anneaux de pierres taillées en coin ; le dernier recouvre le bord des pavés"""
    for k in range(n):
        a, b = r0 + k * pas - pas / 2, r0 + k * pas + pas / 2; q = r0 + k * pas; m = max(8, int(2 * math.pi * q / large)); a = max(a, .05)
        for i in range(m):
            t0, t1 = (i + k * .5) * 2 * math.pi / m, (i + 1 + k * .5) * 2 * math.pi / m; ja, jb = .008 / a, .008 / b
            B.dalle('pave', [(cx + b * math.cos(t), cy + b * math.sin(t)) for t in np.linspace(t0 + jb, t1 - jb, 4)] + [(cx + (a + .016) * math.cos(t), cy + (a + .016) * math.sin(t)) for t in np.linspace(t1 - ja, t0 + ja, 4)], -.12, .022 + rnd.uniform(-.004, .004), couleur(k, i), .014)
def rampe(B, x, sol, ys, haut, c, r=.026):
    """main courante sur poteaux : elle suit la pente et se recourbe aux deux bouts"""
    T = [(x, y, sol(y) + haut) for y in ys]; e = [(x, ys[0] - .2, T[0][2] - .2), (x, ys[0] - .25, T[0][2] - .1), (x, ys[0] - .16, T[0][2] - .02)]; f = [(x, ys[-1] + .16, T[-1][2] + .02), (x, ys[-1] + .24, T[-1][2] - .06), (x, ys[-1] + .2, T[-1][2] - .16)]
    B.tube('metal', e + T + f, r, c, 10); B.tube('metal', [(x, y, z - haut * .5) for (x, y, z) in T], r * .55, c, 6)
    for (_, y, z) in T: B.tube('metal', [(x, y, sol(y) - .02), (x, y, z)], r * .8, c, 8); B.tour('metal', x, y, sol(y), [(.055, 0), (.055, .02), (.03, .05)], c, 10)
def escalier(B, x, larg, y0, n, giron, haut, col, c='#24302c', centre=True, pile=.95):
    """volée de marches en pierres, tenue par deux murets ; rampes sur les murets et au milieu"""
    L = n * giron; e = .3; li = larg - 2 * e; m = max(3, round(li / .95)); p = haut / giron
    for k in range(n):
        g = -li / 2; co = sorted(rnd.uniform(-.12, .12) + (i + 1) * li / m - li / 2 for i in range(m - 1)) + [li / 2]
        for q in co: B.box('pierre', x + (g + q) / 2, y0 + (k + .5) * giron + .02, k * haut - .12, q - g - .008, giron + .06, haut + .12, nuance(col, .07), .018); g = q
    muret = lambda y: max(0, (y - y0)) * p + haut + .22
    for s in (-1, 1):
        xm = x + s * (larg - e) / 2; k = 0; y = y0 + .1
        while y < y0 + L:
            y1 = min(y + .8, y0 + L); a, b = muret(y), muret(y1); B.pousse(Matrix.Translation((xm, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z'))
            B.prisme('pierre', [(y, a - .75), (y1, b - .75), (y1, b), (y, a)], -e / 2, e / 2, nuance(col, .06)); B.prisme('pierre', [(y + .004, a), (y1 - .004, b), (y1 - .004, b + .07), (y + .004, a + .07)], -e / 2 - .035, e / 2 + .035, nuance(melange(col, '#ffffff', .25), .05)); B.tire(); y = y1
        B.box('pierre', xm, y0 - .08, -.02, e + .16, .46, pile, nuance(col, .05), .025); B.box('pierre', xm, y0 - .08, pile - .02, e + .26, .56, .09, melange(col, '#ffffff', .25), .025); B.obstacle(xm, y0 - .1, .3)
        rampe(B, xm, lambda y: muret(y) + .07, [y0 + .55 + i * 1.3 for i in range(int((L - .7) / 1.3) + 1)], .62, c)
    if centre: rampe(B, x, lambda y: (int((y - y0) / giron) + 1) * haut, [y0 + .2 + i * giron * 3 for i in range(int((n - 1) / 3) + 1)], .92, c)
def velo(B, x, y, z, rot=0, c='#3f8f86', panier=True):
    """bicyclette : 1,75 m de long, tournée vers -x"""
    B.pousse(Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(.06, 4, 'X')); T = lambda P, r, q=c, m='peinture', n=8, r2=None: B.tube(m, P, r, q, n, r2); R = .34; av, ar = -.54, .54; mt = '#c9ccca'; cu = '#8a4f2c'
    for u in (av, ar):
        cer = lambda r, a0=0, a1=2 * math.pi, n=33: [(u + r * math.cos(t), 0, R + r * math.sin(t)) for t in np.linspace(a0, a1, n)]
        T(cer(R - .022), .024, '#2a2826', 'mat', 8); T(cer(R - .052, n=29), .012, '#efe3c8', 'peinture', 6); B.pousse(Matrix.Translation((u, 0, R)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('metal', 0, 0, -.045, [(.022, 0), (.028, .01), (.028, .08), (.022, .09)], mt, 10); B.tire()
        for k in range(14): t = k * math.pi / 7; T([(u + .02 * math.cos(t), (-1) ** k * .025, R + .02 * math.sin(t)), (u + (R - .055) * math.cos(t + .12), 0, R + (R - .055) * math.sin(t + .12))], .0035, mt, 'metal', 4)
        G = cer(R + .035, *((.35, 2.75) if u == av else (.2, 2.9)), 17); B.add('peinture', [(px, s * w, pz + dz) for (px, _, pz) in G for s, w, dz in ((-1, .038, -.012), (-1, .02, .006), (1, .02, .006), (1, .038, -.012))], [[i * 4 + j, i * 4 + j + 1, i * 4 + j + 5, i * 4 + j + 4] for i in range(16) for j in range(3)], c, True)
    dir0, dir1 = (-.40, 0, .72), (-.33, 0, .93); pe = (.06, 0, .30); se = (.21, 0, .80)
    [T([(av, s * .05, R), (-.47, s * .05, .56), (-.42, s * .03, .68), dir0], .013) for s in (-1, 1)]; T([dir0, dir1], .02); T([(-.385, 0, .77), (-.2, 0, .5), pe], .02); T([(-.36, 0, .85), (-.16, 0, .6), (.15, 0, .55)], .015); T([pe, se], .018); [(T([pe, (ar, s * .05, R)], .011), T([(.185, s * .02, .72), (ar, s * .05, R)], .010)) for s in (-1, 1)]
    T([se, (.235, 0, .89)], .013, mt, 'metal'); B.boule('mat', .27, 0, .915, .1, cu, (1.05, .85, .36)); B.boule('mat', .16, 0, .92, .07, cu, (1.35, .5, .36)); T([dir1, (-.31, 0, 1.0)], .014, mt, 'metal')
    T([(-.12, -.29, .99), (-.2, -.28, 1.03), (-.3, -.2, 1.04), (-.35, -.07, 1.01), (-.31, 0, 1.0), (-.35, .07, 1.01), (-.3, .2, 1.04), (-.2, .28, 1.03), (-.12, .29, .99)], .012, mt, 'metal'); [T([(-.19, s * .282, 1.024), (-.07, s * .295, .965)], .019, cu, 'mat') for s in (-1, 1)]
    B.pousse(Matrix.Translation((pe[0], -.045, pe[2])) @ Matrix.Rotation(math.pi / 2, 4, 'X')); B.tour('metal', 0, 0, 0, [(.075, 0), (.08, .004), (.075, .008)], mt, 16); B.tire(); T([(pe[0], -.05, pe[2] + .078), (ar, -.05, R + .03)], .005, '#3a3632', 'metal', 5); T([(pe[0], -.05, pe[2] - .078), (ar, -.05, R - .03)], .005, '#3a3632', 'metal', 5)
    for s in (-1, 1): q = (pe[0] + s * .1, s * .075, pe[2] - s * .12); T([(pe[0], s * .055, pe[2]), q], .010, mt, 'metal'); B.box('mat', q[0], q[1] + s * .05, q[2] - .012, .09, .08, .022, '#2a2826', .006)
    T([(.1, .03, .3), (.2, .17, -z + .1 if z < .05 else 0)], .011, mt, 'metal'); [T([(.27, s * .05, .74), (.66, s * .06, .74)], .008, mt, 'metal', 6) for s in (-1, 1)]; [T([(.35 + k * .1, -.05, .74), (.35 + k * .1, .05, .74)], .006, mt, 'metal', 5) for k in range(4)]; [T([(.6, s * .06, .74), (ar, s * .05, R)], .007, mt, 'metal', 5) for s in (-1, 1)]
    if panier:
        px, pz = -.55, .78; B.tour('bois', px, 0, pz, [(.1, 0), (.115, .06), (.13, .12), (.15, .2), (.135, .2), (.12, .12)], '#b98a55', 16, False); [T([(px + r * math.cos(t), r * math.sin(t), pz + q) for t in np.linspace(0, 2 * math.pi, 17)], .010, '#9a6d3c', 'bois', 5) for r, q in ((.112, .03), (.124, .08), (.137, .135), (.15, .195))]; T([(px + .12, 0, pz + .1), (-.36, 0, .87)], .01, mt, 'metal')
        B.bouquet(px - .03, -.02, pz + .23, .13, ('#a884d8', '#ffffff'), n=70, t=.04, nf=9, tf=.034); T([(px + .05, .03, pz + .08), (px + .09, .05, pz + .38)], .03, '#cf9145', 'mat', 8, .022)
    B.tire(); B.obstacle(x, y, .7)
def place(ax, ay, bx, by): return Matrix.Translation(((ax + bx) / 2, (ay + by) / 2, 0)) @ Matrix.Rotation(math.atan2(by - ay, bx - ax), 4, 'Z'), math.hypot(bx - ax, by - ay)
