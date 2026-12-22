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

class Chantier:
    def __init__(s): s.d = {}; s.m = [Matrix.Identity(4)]; s.col = []; s.lampes = []; s.reperes = {}
    def pousse(s, M): s.m.append(s.m[-1] @ M)
    def tire(s): s.m.pop()
    def add(s, mat, v, f, c, lisse=False):
        M = np.array(s.m[-1]); v = np.asarray(v, float) @ M[:3, :3].T + M[:3, 3]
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

def etalage(B, genre, x0, x1, z0, z1, y=.55):
    """ce qu'on voit derrière la vitrine"""
    w = x1 - x0; n = max(2, int(w / .16)); B.box('interieur', (x0 + x1) / 2, y + .55, z0, w, .03, z1 - z0, nuance('#ffca80', .08), 0)
    for q in range(3 if z1 - z0 > 1.4 else 2):
        z = z0 + .04 + q * (z1 - z0) / (3 if z1 - z0 > 1.4 else 2); B.box('bois', (x0 + x1) / 2, y - .12, z, w, .4, .04, '#7a5232', .005)
        for k in range(n):
            px = x0 + w * (k + .5) / n; c = rnd.random()
            if genre == 'pain': (B.boule('mat', px, y - .15, z + .1, .085, nuance(rnd.choice(('#c98a3f', '#b87530', '#dba55a')), .15), (1, 1.2, .7)) if c < .6 else B.box('mat', px, y - .15, z + .04, .06, .22, .34 if c > .85 else .1, nuance('#c58238', .15), .025, 2))
            elif genre == 'livres': [B.box('mat', px + j * .045 - .05, y - .14, z + .04, .04, .2, rnd.uniform(.22, .34), nuance(rnd.choice(('#a63a32', '#2f5f7a', '#d9a441', '#3f6b4a', '#e8dcc0', '#6a3f5e')), .15), .004) for j in range(3)]
            elif genre == 'fleurs': B.feuilles(px, y - .15, z + .22, .15, ('#5c8c45', '#7bab57'), 40, .06, fleurs=(rnd.choice(('#f2b8c6', '#f6d860', '#ffffff', '#e0567a', '#b48ad0')),), nf=40); B.tour('mat', px, y - .15, z + .04, [(.05, 0), (.075, .14)], '#d9d4c8', 8)
            elif genre == 'pharmacie': B.tour('peinture', px, y - .15, z + .04, [(.05, 0), (.055, .14), (.025, .19), (.03, .25)], nuance(rnd.choice(('#3f8f8a', '#c9e2dc', '#2f6f9a', '#efe9da', '#b5563c')), .1), 10)
            else: [B.box('mat', px, y - .14, z + .04, .12, .16, rnd.uniform(.1, .26), nuance(rnd.choice(('#c8453a', '#e9c46a', '#2a6f77', '#f1e7d0', '#7a9e59', '#d9864a')), .15), .02)]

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
    """dalles le long d'une ligne de façades (points de gauche à droite, le trottoir vient devant)"""
    for (ax, ay), (bx, by) in zip(P, P[1:]):
        L = math.hypot(bx - ax, by - ay); B.pousse(Matrix.Translation((ax, ay, 0)) @ Matrix.Rotation(math.atan2(by - ay, bx - ax), 4, 'Z')); x = -.2
        while x < L + .2:
            l = rnd.uniform(.55, .9); q = -larg
            while q < .3: d = larg / 3; B.box('pave', x + l / 2, q + d / 2, 0, l - .015, d - .015, h + rnd.uniform(-.006, .006), nuance(col, .1), .015); q += d
            x += l
        x = -.2
        while x < L + .2: B.box('pierre', x + .4, -larg - .08, -.02, .79, .16, h + .03, nuance(bord, .08), .025); x += .8
        B.tire()
def place(ax, ay, bx, by): return Matrix.Translation(((ax + bx) / 2, (ay + by) / 2, 0)) @ Matrix.Rotation(math.atan2(by - ay, bx - ax), 4, 'Z'), math.hypot(bx - ax, by - ay)
