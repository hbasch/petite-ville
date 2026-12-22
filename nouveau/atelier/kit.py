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
        """polygone (x,z) extrudé entre y0 et y1"""
        n = len(poly); v = [(x, y0, z) for x, z in poly] + [(x, y1, z) for x, z in poly]
        f = [list(range(n)), list(range(2 * n - 1, n - 1, -1))] + [[i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)]
        s.add(mat, v, f, c)
    def dalle(s, mat, poly, z0, z1, c, b=.018):
        """pierre plate de contour quelconque (x,y convexe, sens direct), bord supérieur chanfreiné"""
        P = np.array(poly, float); n = len(P); e = np.roll(P, -1, 0) - P; e /= np.maximum(np.linalg.norm(e, axis=1), 1e-9)[:, None]; N = np.stack([-e[:, 1], e[:, 0]], 1); Np = np.roll(N, 1, 0)
        Q = P + b * (N + Np) / np.maximum(1 + (N * Np).sum(1), .3)[:, None]; v = [(*q, z0) for q in P] + [(*q, z1 - b) for q in P] + [(*q, z1) for q in Q]
        s.add(mat, v, [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for k in range(2) for i in range(n)] + [[2 * n + i for i in range(n)]], c)
    def tour(s, mat, x, y, z, prof, c, n=16, lisse=True):
        """profil (r,z) tourné autour de l'axe vertical"""
        a = np.arange(n) * 2 * math.pi / n; v = []; f = []
        for r, h in prof: v += [(x + r * math.cos(t), y + r * math.sin(t), z + h) for t in a]
        for k in range(len(prof) - 1): f += [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for i in range(n)]
        f.append(list(range(n))[::-1]); f.append([(len(prof) - 1) * n + i for i in range(n)]); s.add(mat, v, f, c, lisse)
    def tube(s, mat, pts, r, c, n=8, r2=None):
        P = [Vector(p) for p in pts]; v = []; f = []
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = t.orthogonal().normalized(); w = t.cross(u)
            q = r if r2 is None else r + (r2 - r) * i / (len(P) - 1)
            v += [tuple(p + (u * math.cos(k * 2 * math.pi / n) + w * math.sin(k * 2 * math.pi / n)) * q) for k in range(n)]
        for i in range(len(P) - 1): f += [[i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k] for k in range(n)]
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
    def texte(s, mat, t, police, x, y, z, h, c, larg=None, ep=.015):
        """mot en relief, centré, face vers -y"""
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.font = bpy.data.fonts.load(os.path.join(ICI, '..', 'polices', police), check_existing=True); cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = .03; cu.resolution_u = 3
        o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = o.to_mesh()
        v = np.array([q.co[:] for q in me.vertices]); f = [list(p.vertices) for p in me.polygons]; o.to_mesh_clear(); bpy.data.objects.remove(o)
        w = np.ptp(v[:, 0]); k = h / .72; k = min(k, larg / w) if larg else k
        s.add(mat, np.stack([v[:, 0] * k + x, y - (v[:, 2] + .03) * ep / .06, v[:, 1] * k + z], 1), f, c)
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
    B.box('bois', x, y, z, w, .2, .17, bac, .015)
    for k in range(max(3, int(w / .2))): B.feuilles(x + (k + .5) / max(3, int(w / .2)) * w - w / 2, y - .02, z + .22, .15, ('#4f7d3a', '#6a9a48', '#3f6b33'), 60, .05, fleurs=cols, nf=45)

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
def theiere(B, x, y, z, c): B.boule('peinture', x, y, z + .075, .08, c, (1.15, 1.1, .9)); B.tour('peinture', x, y, z + .14, [(.045, 0), (.02, .02), (.02, .035), (.002, .045)], '#f3d9a0', 10); B.tube('peinture', [(x + .07, y, z + .06), (x + .12, y, z + .08), (x + .145, y, z + .13)], .016, c, 6, .009); B.tube('peinture', [(x - .08, y, z + .11), (x - .135, y, z + .1), (x - .125, y, z + .04), (x - .08, y, z + .04)], .009, c, 6)
def tasse(B, x, y, z, c='#fbf8f1'): B.tour('peinture', x, y, z, [(.055, 0), (.06, .008)], c, 12); B.tour('peinture', x, y, z + .008, [(.024, 0), (.042, .05), (.036, .05)], c, 12)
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
            elif q: rang(.24, lambda x, k: (tasse(B, x, g, z), tasse(B, x, g, z + .055)) if k % 3 else theiere(B, x, g, z, '#c8d2d6'))
            else: rang(.36, lambda x, k: gateau(B, x, g, z, '#8a5234') if k % 3 == 1 else (B.box('mat', x, g, z, .3, .24, .015, '#f4efe2', .004), [croissant(B, x + u, g, z + .015) for u in (-.075, .075)]))
        elif genre == 'the':
            if q % 2: rang(.36, lambda x, k: gateau(B, x, g, z, ('#e9a0b4', '#f0cf7a')[k % 2]) if k % 2 else theiere(B, x, g, z, ('#4f8f8a', '#d98a9a')[k // 2 % 2]))
            else: rang(.27, lambda x, k: theiere(B, x, g, z, ('#e9c46a', '#6f8fc0', '#d98a9a')[k // 3 % 3]) if k % 3 == 0 else (tasse(B, x, g, z), tasse(B, x, g, z + .055)))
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
    B.tour('metal', x, y, 0, [(.2, 0), (.2, .12), (.13, .2), (.11, .55), (.07, .62), (.05, .75), (.045, h - .35), (.08, h - .32), (.05, h - .25), (.05, h)], c, 14)
    B.tour('metal', x, y, h, [(.06, 0), (.12, .05)], c, 6, False); B.tour('lueur', x, y, h + .05, [(.11, 0), (.17, .42)], '#ffd08a', 6, False)
    for k in range(6): t = k * math.pi / 3; B.tube('metal', [(x + .115 * math.cos(t), y + .115 * math.sin(t), h + .05), (x + .18 * math.cos(t), y + .18 * math.sin(t), h + .47)], .012, c, 5)
    B.tour('metal', x, y, h + .47, [(.23, 0), (.2, .05), (.07, .2), (.05, .24), (.02, .33)], c, 6, False); B.lampe(x, y, h - .1, 55, '#ffb25e', .12); B.obstacle(x, y, .3)
def boite_lettres(B, x, y): B.tour('peinture', x, y, 0, [(.24, 0), (.24, .12), (.2, .14), (.2, 1.18), (.25, 1.22), (.25, 1.29), (.18, 1.38), (.02, 1.42)], '#c4241c', 20); B.box('mat', x, y - .195, 1.0, .22, .03, .035, '#151515', .005); B.box('mat', x, y - .2, .68, .13, .02, .18, '#f4efe2', .004); B.obstacle(x, y, .4)
def banc(B, x, y, rot=0, c='#6b4a30', m='#24302c'):
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'))
    for k in range(4): B.box('bois', 0, -.2 + k * .125, .43, 1.7, .105, .045, nuance(c, .1), .012)
    for k in range(3): B.box('bois', 0, .27 + k * .025, .6 + k * .14, 1.7, .035, .11, nuance(c, .1), .012)
    for s in (-.7, .7): B.box('metal', s, 0, .38, .05, .5, .05, m, .01); [B.box('metal', s, q, 0, .05, .06, .4, m, .01) for q in (-.2, .2)]; B.box('metal', s, .3, .4, .05, .05, .55, m, .01); B.box('metal', s, -.02, .66, .05, .5, .035, m, .01)
    B.obstacle(-.5, 0, .45); B.obstacle(.5, 0, .45); B.tire()
def pot(B, x, y, r=.26, h=.42, cols=('#e0567a', '#f6d860', '#ffffff'), c='#b8623c', f=.36):
    B.tour('mat', x, y, 0, [(r * .7, 0), (r * .95, h * .85), (r * 1.08, h * .86), (r * 1.08, h), (r * .8, h)], nuance(c, .1), 14); B.feuilles(x, y, h + f * .6, f, ('#4f7d3a', '#6a9a48', '#86b35a', '#3f6b33'), 260, .07, fleurs=cols, nf=110 if cols else 0)
def table_cafe(B, x, y, nappe=None, chaise='#3f7a5a', n=2):
    B.tour('metal', x, y, 0, [(.2, 0), (.2, .03), (.03, .06), (.03, .68), (.05, .7)], '#26292d', 12); B.tour('mat' if nappe else 'pierre', x, y, .7, [(.36, 0), (.37, .02), (.36, .04)], nappe or '#efeae0', 22)
    B.tour('peinture', x - .12, y - .05, .74, [(.075, 0), (.08, .012)], '#ffffff', 12); B.tour('peinture', x - .12, y - .05, .75, [(.03, 0), (.045, .07), (.035, .07)], '#ffffff', 12); B.boule('mat', x + .13, y - .04, .77, .06, '#cf8f42', (1.5, .8, .6))
    for k in range(n):
        a = [math.pi, 0, math.pi / 2][k]; B.pousse(Matrix.Translation((x + .62 * math.cos(a), y + .62 * math.sin(a) + .05, 0)) @ Matrix.Rotation(a + math.pi / 2, 4, 'Z'))
        B.tour('bois', 0, 0, .43, [(.2, 0), (.21, .02), (.2, .04)], '#d8b27a', 16)
        for u, v in ((-.15, -.15), (.15, -.15), (-.15, .15), (.15, .15)): B.tube('bois', [(u * 1.15, v * 1.15, 0), (u, v, .44)], .016, chaise, 6)
        B.tube('bois', [(-.18, -.15, .44), (-.19, -.21, .8), (-.1, -.23, .92), (.1, -.23, .92), (.19, -.21, .8), (.18, -.15, .44)], .018, chaise, 6); B.tube('bois', [(-.17, -.2, .68), (0, -.23, .72), (.17, -.2, .68)], .014, chaise, 6); B.tire()
    B.obstacle(x, y, .85)
def arbre(B, x, y, h=4.6, r=1.5, cols=('#6f9a3e', '#8bb34d', '#577f34', '#a4c25c'), fleurs=None, tronc='#6b5442', n=1500, grille=True):
    B.tube('bois', [(x, y, 0), (x + .05, y, h * .25), (x - .04, y + .03, h * .5), (x, y, h * .72)], .17, tronc, 10, .09)
    for k in range(6): a = k * 1.05 + .3; B.tube('bois', [(x, y, h * (.4 + .04 * k)), (x + r * .3 * math.cos(a), y + r * .3 * math.sin(a), h * .62), (x + r * .65 * math.cos(a), y + r * .65 * math.sin(a), h * (.72 + .03 * (k % 3)))], .07, tronc, 7, .025)
    for k in range(11): a = k * 2.4; q = r * .62 * math.sqrt(k / 11); B.feuilles(x + q * math.cos(a), y + q * math.sin(a), h * .8 + r * .45 * math.cos(k * 1.7) * (1 - q / r), r * rnd.uniform(.4, .64), cols, int(n / 2.6), .085, fleurs=fleurs, nf=n // 3 if fleurs else 0)
    if grille: B.tour('metal', x, y, 0, [(.62, 0), (.62, .035), (.3, .035)], '#3a3d3f', 20, False)
    B.obstacle(x, y, .4)
def etal(B, x, y, rot, c1, c2, w=2.3):
    B.pousse(Matrix.Translation((x, y, 0)) @ Matrix.Rotation(rot, 4, 'Z'))
    for s in (-1, 1): [B.box('bois', s * (w / 2 - .05), q, 0, .07, .07, 2.15 if q > 0 else 1.95, '#8a623f', .01) for q in (-.45, .45)]
    B.box('bois', 0, 0, .68, w, .95, .06, '#a67a4e', .01); B.box('bois', 0, -.46, .1, w - .1, .03, .58, '#94693f', .01); n = 9
    for k in range(n): px = -w / 2 - .1 + (w + .2) * (k + .5) / n; B.box('tissu', px, -.05, 2.06, (w + .2) / n, 1.5, .035, c1 if k % 2 else c2, 0, R=Matrix.Rotation(.17, 3, 'X')); P = [(px - .13, 1.95), (px, 1.8), (px + .13, 1.95)]; B.prisme('tissu', P, -.8, -.78, c1 if k % 2 else c2)
    F = [('#d8402f', .075), ('#f0a02c', .08), ('#7fae3d', .075), ('#f2d13f', .07), ('#b03a5c', .06), ('#e9743a', .08)]
    for k in range(4):
        px = -w / 2 + .32 + k * (w - .64) / 3
        for j, q in enumerate((-.24, .2)):
            B.box('bois', px, q, .76 + j * .1, .48, .4, .1, '#c79a63', .008); c, r = F[(k + j * 3) % 6]
            for u in range(5):
                for v in range(4): B.boule('peinture', px - .18 + u * .09, q - .13 + v * .09, .88 + j * .1 + rnd.uniform(0, .04), r * .72, nuance(c, .15), n=1)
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
            if dedans(x, yy): B.box('pave', x + ll / 2, yy, z - .12 + rnd.uniform(-.012, .012), ll - .02, p - .02, .13, nuance(col if isinstance(col, str) else rnd.choice(col), .16), .028)
            x += ll
        y += p; r += 1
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
                c = [(max(u, G(q0)), q0), (min(v, D(q0)), q0), (min(v, D(q1)), q1), (max(u, G(q1)), q1)]
                if c[1][0] - c[0][0] < .03 or c[2][0] - c[3][0] < .03: continue
                m = .007; B.dalle('pave' if j else 'pierre', [(c[0][0] + m, q0 + m), (c[1][0] - m, q0 + m), (c[2][0] - m, q1 - m), (c[3][0] + m, q1 - m)], -.02, h + (rnd.uniform(-.005, .005) if j else .03), nuance(col if j else bord, .1 if j else .08), .014 if j else .025)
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
        B.feuilles(px - .03, -.02, pz + .23, .11, ('#5c8c45', '#7bab57'), 40, .05, fleurs=('#a884d8', '#ffffff', '#f6d860'), nf=55); T([(px + .05, .03, pz + .08), (px + .09, .05, pz + .38)], .03, '#cf9145', 'mat', 8, .022)
    B.tire(); B.obstacle(x, y, .7)
def place(ax, ay, bx, by): return Matrix.Translation(((ax + bx) / 2, (ay + by) / 2, 0)) @ Matrix.Rotation(math.atan2(by - ay, bx - ax), 4, 'Z'), math.hypot(bx - ax, by - ay)
