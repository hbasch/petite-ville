# (10/12) Piste « Lumière d'hiver » : le Rynek de Wrocław modélisé dans Blender, lumière cuite (Cycles), exporté pour le jeu.
# Démarche d'artiste d'environnement : références réelles (outils/blender/DIRECTION.md), kit modulaire de kamienica,
# palette relevée sur le Rynek, une heure précise (un après-midi de décembre, soleil bas), lumière calculée une fois dans Blender
# et « cuite » dans deux textures : le téléphone n'a plus rien à éclairer, il affiche.
#
# Lancement (sans écran, Blender en module Python) :
#   python3 -m venv /tmp/bvenv && /tmp/bvenv/bin/pip install bpy==5.3.1
#   /tmp/bvenv/bin/python outils/blender/rynek_hiver.py disposition.json assets/hiver [--rapide]
# disposition.json vient du jeu (outils/blender/releve.py) : positions des maisons, arbres, lampes… de la ville polonaise.
import sys, json, math, random, os
import bpy, bmesh
from mathutils import Vector, Matrix

args = [a for a in sys.argv[1:] if not a.startswith('--')]
RAPIDE = '--rapide' in sys.argv
LAYOUT = json.load(open(args[0]))
OUT = args[1]
os.makedirs(OUT, exist_ok=True)
TEX = 1024 if RAPIDE else 2048        # atlas des façades et objets
TEXG = 1024 if RAPIDE else 2048       # sol
TEXF = 512 if RAPIDE else 1024        # lointain
SPP = 12 if RAPIDE else 64            # échantillons de cuisson
EXPO = 1.0
rnd = random.Random(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene

# ---------------------------------------------------------------- repères
RTV = LAYOUT['RTV']; BKV = LAYOUT['BKV']          # u (gauche→droite) et v (vers le fond) de la rue, en x/z du jeu
def s2w(u, v): return (RTV[0] * u + BKV[0] * v, RTV[1] * u + BKV[1] * v)
def g2b(x, y, z): return (x, -z, y)                # jeu (y en haut) → Blender (z en haut) ; l'export glTF fait l'inverse

def fwd_of(F): return tuple(Vector(F.p(0, 0, 1)) - Vector(F.p(0, 0, 0)))
UP = (0, 0, 1)

class Frame:
    """repère local : origine (x, z) du jeu, rotation ry (comme rotation.y de three.js), y en haut"""
    def __init__(s, ox, oz, ry, oy=0.0, lean=0.0): s.ox, s.oz, s.oy, s.c, s.s, s.lean = ox, oz, oy, math.cos(ry), math.sin(ry), lean
    def p(s, lx, ly, lz):
        lx = lx + ly * s.lean                         # léger faux aplomb : les vieilles maisons penchent un peu
        return g2b(s.ox + lx * s.c + lz * s.s, s.oy + ly, s.oz - lx * s.s + lz * s.c)

# ---------------------------------------------------------------- matériaux
MATS = {}
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

def mat(name, col, snow=.0, rough=.9, emit=0.0, noise=.06, kind=None):
    """couleur de base + neige sur les faces tournées vers le ciel (rebords, corniches, toits) + légère variation de teinte"""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    bs = N['Principled BSDF']; bs.inputs['Roughness'].default_value = rough
    base = N.new('ShaderNodeRGB'); base.outputs[0].default_value = srgb(col)
    out = base.outputs[0]
    if noise:
        tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .9; nz.inputs['Detail'].default_value = 3
        L.new(tc.outputs['Object'], nz.inputs['Vector'])
        mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 1 - noise; mr.inputs['To Max'].default_value = 1 + noise
        L.new(nz.outputs['Fac'], mr.inputs['Value'])
        mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
        L.new(out, mul.inputs[6]); cc = N.new('ShaderNodeCombineColor'); [L.new(mr.outputs[0], cc.inputs[i]) for i in range(3)]; L.new(cc.outputs[0], mul.inputs[7]); out = mul.outputs[2]
    if kind == 'bois':   # planches verticales (cabanes du marché de Noël)
        tc = N.new('ShaderNodeTexCoord'); w = N.new('ShaderNodeTexWave'); w.wave_type = 'BANDS'; w.bands_direction = 'X'; w.inputs['Scale'].default_value = 3.2; w.inputs['Distortion'].default_value = .4
        L.new(tc.outputs['Object'], w.inputs['Vector']); mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .78; L.new(w.outputs['Fac'], mr.inputs['Value'])
        mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
        L.new(out, mul.inputs[6]); cc = N.new('ShaderNodeCombineColor'); [L.new(mr.outputs[0], cc.inputs[i]) for i in range(3)]; L.new(cc.outputs[0], mul.inputs[7]); out = mul.outputs[2]
    if kind == 'brique':  # brique gothique du ratusz
        tc = N.new('ShaderNodeTexCoord'); br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 3.6; br.inputs['Mortar Size'].default_value = .012
        br.inputs['Color1'].default_value = srgb(col); br.inputs['Color2'].default_value = srgb('#9a4632'); br.inputs['Mortar'].default_value = srgb('#d8c6a8')
        br.inputs['Brick Width'].default_value = .5; br.inputs['Row Height'].default_value = .18
        L.new(tc.outputs['Object'], br.inputs['Vector']); out = br.outputs['Color']
    if snow > 0:
        geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sep.inputs[0])
        nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 6; tc2 = N.new('ShaderNodeTexCoord'); L.new(tc2.outputs['Object'], nz2.inputs['Vector'])
        cen = N.new('ShaderNodeMath'); cen.operation = 'SUBTRACT'; cen.inputs[1].default_value = .5; L.new(nz2.outputs['Fac'], cen.inputs[0])
        add = N.new('ShaderNodeMath'); add.operation = 'MULTIPLY_ADD'; add.inputs[1].default_value = .3; L.new(cen.outputs[0], add.inputs[0]); L.new(sep.outputs['Z'], add.inputs[2])
        mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 1.0 - snow * .3; mr.inputs['From Max'].default_value = 1.08 - snow * .26; L.new(add.outputs[0], mr.inputs['Value'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(mr.outputs[0], mx.inputs['Factor']); L.new(out, mx.inputs[6]); mx.inputs[7].default_value = srgb('#f4f1ec'); out = mx.outputs[2]
    L.new(out, bs.inputs['Base Color'])
    if emit:
        bs.inputs['Emission Color'].default_value = srgb(col); bs.inputs['Emission Strength'].default_value = emit
    MATS[name] = m; return m

# ---------------------------------------------------------------- constructeur de maillage
class Mesh:
    def __init__(s, name):
        s.name = name; s.bm = bmesh.new(); s.mats = []; s.mi = {}
    def m(s, M):
        if M.name not in s.mi: s.mi[M.name] = len(s.mats); s.mats.append(M)
        return s.mi[M.name]
    def poly(s, pts, M, hint=None):
        """face seule : hint = direction (Blender) vers laquelle elle doit regarder (sinon on la retourne)"""
        vs = [s.bm.verts.new(p) for p in pts]; f = s.bm.faces.new(vs); f.material_index = s.m(M)
        if hint is not None:
            f.normal_update()
            if f.normal.dot(Vector(hint)) < 0: f.normal_flip()
        return f
    def closed(s, n0):
        """oriente vers l'extérieur les faces créées depuis n0 (pièce fermée)"""
        s.bm.faces.ensure_lookup_table(); fs = [s.bm.faces[i] for i in range(n0, len(s.bm.faces))]
        bmesh.ops.recalc_face_normals(s.bm, faces=list(fs))
    def box(s, F, x0, x1, y0, y1, z0, z1, M):
        n0 = len(s.bm.faces)
        P = lambda a, b, c: F.p(a, b, c)
        c = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)]
        vs = [s.bm.verts.new(p) for p in c]; mi = s.m(M)
        for idx in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            f = s.bm.faces.new([vs[i] for i in idx]); f.material_index = mi
        s.closed(n0)

    def prism(s, F, outline, z0, z1, M):
        n0 = len(s.bm.faces)
        """polygone (x, y) dans le plan de la façade, extrudé de z0 à z1"""
        mi = s.m(M); a = [s.bm.verts.new(F.p(x, y, z1)) for x, y in outline]; b = [s.bm.verts.new(F.p(x, y, z0)) for x, y in outline]
        f = s.bm.faces.new(a); f.material_index = mi
        f = s.bm.faces.new(list(reversed(b))); f.material_index = mi
        n = len(outline)
        for i in range(n):
            j = (i + 1) % n; f = s.bm.faces.new([b[i], b[j], a[j], a[i]]); f.material_index = mi
        s.closed(n0)

    def cyl(s, F, x, y0, z, r0, r1, h, M, seg=8, cap=True):
        n0 = len(s.bm.faces)
        mi = s.m(M); lo = []; hi = []
        for k in range(seg):
            t = k / seg * math.tau; lo.append(s.bm.verts.new(F.p(x + math.cos(t) * r0, y0, z + math.sin(t) * r0))); hi.append(s.bm.verts.new(F.p(x + math.cos(t) * r1, y0 + h, z + math.sin(t) * r1)))
        for k in range(seg):
            j = (k + 1) % seg; f = s.bm.faces.new([lo[k], lo[j], hi[j], hi[k]]); f.material_index = mi
        if cap:
            f = s.bm.faces.new(list(reversed(lo))); f.material_index = mi
            if r1 > 1e-4: f = s.bm.faces.new(hi); f.material_index = mi
        s.closed(n0)

    def cone(s, F, x, y0, z, r, h, M, seg=8): s.cyl(F, x, y0, z, r, 0.0001, h, M, seg)
    def ball(s, F, x, y, z, r, M, seg=8, ring=5, sy=1.0):
        n0 = len(s.bm.faces)
        mi = s.m(M); rows = []
        for i in range(1, ring):
            a = math.pi * i / ring; rows.append([s.bm.verts.new(F.p(x + math.sin(a) * math.cos(k / seg * math.tau) * r, y + math.cos(a) * r * sy, z + math.sin(a) * math.sin(k / seg * math.tau) * r)) for k in range(seg)])
        top = s.bm.verts.new(F.p(x, y + r * sy, z)); bot = s.bm.verts.new(F.p(x, y - r * sy, z))
        for k in range(seg):
            j = (k + 1) % seg
            f = s.bm.faces.new([top, rows[0][j], rows[0][k]]); f.material_index = mi
            f = s.bm.faces.new([bot, rows[-1][k], rows[-1][j]]); f.material_index = mi
            for i in range(len(rows) - 1):
                f = s.bm.faces.new([rows[i][k], rows[i][j], rows[i + 1][j], rows[i + 1][k]]); f.material_index = mi
        s.closed(n0)

    def seg_line(s, a, b, r0, r1, M, seg=5):
        n0 = len(s.bm.faces)
        """branche : tronc de cône entre deux points (coordonnées Blender)"""
        a = Vector(a); b = Vector(b); d = (b - a); L = d.length
        if L < 1e-4: return
        z = d.normalized(); x = z.orthogonal().normalized(); y = z.cross(x); mi = s.m(M); lo = []; hi = []
        for k in range(seg):
            t = k / seg * math.tau; o = x * math.cos(t) + y * math.sin(t); lo.append(s.bm.verts.new(a + o * r0)); hi.append(s.bm.verts.new(b + o * r1))
        for k in range(seg):
            j = (k + 1) % seg; f = s.bm.faces.new([lo[k], lo[j], hi[j], hi[k]]); f.material_index = mi
        f = s.bm.faces.new(hi); f.material_index = mi
        s.closed(n0)

    def done(s, bevel=0.0):
        me = bpy.data.meshes.new(s.name); s.bm.to_mesh(me); s.bm.free()
        for M in s.mats: me.materials.append(M)
        ob = bpy.data.objects.new(s.name, me); SC.collection.objects.link(ob)
        if bevel:
            md = ob.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = 1; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(40); md.harden_normals = False
        return ob

# ---------------------------------------------------------------- palette relevée sur le Rynek (photos de référence, DIRECTION.md)
STUC = mat('stuc', '#efe5d0', snow=.9, noise=.04)            # encadrements et corniches en stuc blanc cassé
GRES = mat('gres', '#c8b28a', snow=.9, noise=.08)            # grès de Silésie (soubassements, portails, ratusz)
TUILE = mat('tuile', '#9a4530', snow=1.0, noise=.12)          # tuiles de terre cuite
TUILE2 = mat('tuile2', '#7e3a2b', snow=1.0, noise=.12)
VITRE = mat('vitre', '#2c3b48', noise=0, rough=.3)
CHASSIS = mat('chassis', '#f2ece0', snow=.6, noise=0)
BOIS_P = mat('porte', '#4a2c20', noise=.05)
CUIVRE = mat('cuivre', '#6f9e8b', snow=1.0, noise=.1)
OR = mat('or', '#d6ad4c', noise=0, rough=.4)
FONTE = mat('fonte', '#26332e', snow=.7, noise=0, rough=.6)   # fonte vert sombre des lanternes de Wrocław
LUEUR = mat('lueur', '#ffc46b', emit=6.0, noise=0)          # verre des lanternes allumées (elles s'allument vers 15 h 30 en décembre)
GUIRL = mat('guirlande', '#ffd98a', emit=9.0, noise=0)
BRIQUE = mat('brique', '#b0573f', snow=.7, kind='brique')
SAPIN = mat('sapin', '#2b4d36', snow=.35, noise=.15)
ECORCE = mat('ecorce', '#4b4038', snow=1.0, noise=.1)
BOISM = mat('bois_marche', '#9a6a42', kind='bois', noise=.03)
NEIGE = mat('neige', '#f3f0ea', noise=.03)
GLACE = mat('glace', '#8fa9b8', noise=.08, rough=.2)
BRONZE = mat('bronze', '#6b5034', noise=.1, rough=.5)
ENSEIGNE = mat('enseigne', '#5a1e22', noise=.02)
LETTRE = mat('lettre', '#e7c76a', noise=0, rough=.4)

# murs : teintes des kamienice du Rynek (ocre, saumon, vert sauge, jaune beurre, gris bleu, rose beige), une par maison du jeu
MURS = {'bookshop': '#d98f6e', 'cafe': '#d99a9a', 'bakeryShop': '#93bd98', 'pharmacy': '#e6bb55', 'milkbar': '#8fa9c2', 'florist': '#d79e6e', 'house': '#cdb48a'}
DEVANT = {'bookshop': '#3e4f3c', 'cafe': '#5b2f35', 'bakeryShop': '#6b4a2e', 'pharmacy': '#2f4a3e', 'milkbar': '#7a2a2e', 'florist': '#3f4a5a'}
AUVENT = {'bakeryShop': ('#f2e6cf', '#b8463a'), 'cafe': ('#f2e6cf', '#3f5a4a'), 'milkbar': ('#f2e6cf', '#7a2a2e')}
SIGNS = {'milkbar': 'BAR MLECZNY', 'bakeryShop': 'PIEKARNIA', 'cafe': 'KAWIARNIA', 'pharmacy': 'APTEKA', 'bookshop': 'PAMIĄTKI', 'florist': 'KWIACIARNIA', 'townhall': 'RATUSZ'}
FONT = None
for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'):
    if os.path.exists(f): FONT = bpy.data.fonts.load(f); break

DECO = Mesh('decor')      # tout ce qui est fixe (maisons, objets) → un seul maillage, un seul atlas
LUM = Mesh('lueurs')      # vitres et lumières : même atlas, matériau à part (la nuit, elles s'allument)
FOND = Mesh('fond')       # lointain (toits du fond, tour de Sainte-Élisabeth, voie ferrée) : petite texture à part

def text_mesh(F, txt, x, y, z, size, M, maxw):
    """lettres peintes en relief (objet texte Blender converti en maillage), ajoutées au décor"""
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = txt; cu.size = size; cu.extrude = .012; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    if FONT: cu.font = FONT
    ob = bpy.data.objects.new('t', cu); SC.collection.objects.link(ob)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    xs = [v.co.x for v in me.vertices]; w = (max(xs) - min(xs)) if xs else 1; k = min(1, maxw / max(w, 1e-3))
    mi = DECO.m(M); vm = {}
    for v in me.vertices: vm[v.index] = DECO.bm.verts.new(F.p(x + v.co.x * k, y + v.co.y * k, z + v.co.z + .012))
    for p in me.polygons:
        try: f = DECO.bm.faces.new([vm[i] for i in p.vertices]); f.material_index = mi
        except ValueError: pass
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)

# ---------------------------------------------------------------- kit de kamienica
def window(F, cx, y0, w, h, ped, deep=.2, glass=True):
    """fenêtre en retrait (embrasure de 20 cm), encadrement de stuc, appui (où la neige se pose), fronton"""
    M = DECO; t = .11
    M.box(F, cx - w / 2 - t, cx - w / 2, y0, y0 + h, -.02, .07, STUC); M.box(F, cx + w / 2, cx + w / 2 + t, y0, y0 + h, -.02, .07, STUC)
    M.box(F, cx - w / 2 - t, cx + w / 2 + t, y0 + h, y0 + h + t, -.02, .07, STUC)
    M.box(F, cx - w / 2 - .16, cx + w / 2 + .16, y0 - .09, y0, -.02, .16, STUC)                 # appui
    if ped == 'tri':
        M.prism(F, [(cx - w / 2 - .22, y0 + h + t), (cx + w / 2 + .22, y0 + h + t), (cx, y0 + h + t + .38)], -.02, .14, STUC)
    elif ped == 'flat':
        M.box(F, cx - w / 2 - .2, cx + w / 2 + .2, y0 + h + t + .04, y0 + h + t + .16, -.02, .15, STUC)
    elif ped == 'arc':
        pts = [(cx + math.cos(a) * (w / 2 + .2), y0 + h + t + math.sin(a) * .3) for a in [i / 8 * math.pi for i in range(9)]]
        M.prism(F, pts, -.02, .13, STUC)
    # embrasure (côtés) et vitre au fond, croisée blanche
    M.box(F, cx - w / 2, cx + w / 2, y0 - .001, y0 + .001, -deep, 0, STUC)
    if glass:
        LUM.poly([F.p(cx - w / 2, y0, -deep), F.p(cx + w / 2, y0, -deep), F.p(cx + w / 2, y0 + h, -deep), F.p(cx - w / 2, y0 + h, -deep)], VITRE, hint=fwd_of(F))
        M.box(F, cx - .03, cx + .03, y0, y0 + h, -deep, -deep + .05, CHASSIS); M.box(F, cx - w / 2, cx + w / 2, y0 + h * .66 - .03, y0 + h * .66 + .03, -deep, -deep + .05, CHASSIS)

def facade_wall(F, W, y0, y1, holes, M, z0=-.22, z1=0.0):
    """mur de façade percé : bandes pleines entre les rangées de baies, trumeaux entre les baies (pas de booléen)"""
    rows = sorted(set((h[2], h[3]) for h in holes))
    y = y0
    for (a, b) in rows:
        if a > y: DECO.box(F, -W / 2, W / 2, y, a, z0, z1, M)
        xs = sorted([(h[0], h[1]) for h in holes if (h[2], h[3]) == (a, b)]); x = -W / 2
        for (p, q) in xs:
            if p > x: DECO.box(F, x, p, a, b, z0, z1, M)
            x = q
        if x < W / 2: DECO.box(F, x, W / 2, a, b, z0, z1, M)
        y = b
    if y < y1: DECO.box(F, -W / 2, W / 2, y, y1, z0, z1, M)

def gable_outline(kind, W, GH):
    hw = W / 2
    if kind == 'step':
        n = 3; th = W * .14; sw = (hw - th) / n; sh = GH / n; pts = [(hw, 0)]; x = hw; y = 0
        for i in range(n): y += sh; pts.append((x, y)); x -= sw; pts.append((x, y))
        pts = pts[:-1] + [(th, GH)]
        left = [(-px, py) for px, py in reversed(pts)]
        return pts + left, [(x0, y0) for x0, y0 in pts[1::2]]
    # baroque : volutes (courbes en S) jusqu'à un attique coiffé d'un petit fronton
    pts = []
    for i in range(13):
        t = i / 12; x = hw - (hw - W * .2) * t; y = GH * .78 * (t - .22 * math.sin(t * math.tau))
        pts.append((x, max(0, y)))
    pts += [(W * .2, GH * .86), (W * .26, GH * .86), (W * .26, GH * .92), (0, GH * 1.08)]
    left = [(-px, py) for px, py in reversed(pts[:-1])]
    return pts + left, [(W * .26, GH * .92)]

def kamienica(b, F, W, H, D, wall, gable, shop, idx):
    WALL = mat('mur_' + b['id'] + str(idx), wall, snow=.9, noise=.045)
    GF = 3.15                       # rez-de-chaussée (boutique)
    nf = max(2, int((H - GF - .3) // 2.55)); fh = (H - GF - .35) / nf
    na = 3 if W < 5.1 else 4; ax = [(-W / 2 + W * (i + .5) / na) for i in range(na)]
    holes = []; wins = []
    for f in range(nf):
        yb = GF + .35 + f * fh; ww = .78 if na == 3 else .7; wh = min(fh - .75, 1.62 - f * .12)
        for i, cx in enumerate(ax):
            holes.append((cx - ww / 2, cx + ww / 2, round(yb + .35, 3), round(yb + .35 + wh, 3))); wins.append((cx, yb + .35, ww, wh, ('tri' if (i % 2 == 0) else 'arc') if f == 0 else ('flat' if f == 1 else None)))
    # corps du bâtiment (derrière la façade)
    DECO.box(F, -W / 2, W / 2, 0, H, -D, -.22, WALL)
    facade_wall(F, W, GF, H, holes, WALL)
    for (cx, y0, ww, wh, ped) in wins: window(F, cx, y0, ww, wh, ped)
    # chaînes d'angle (bossages alternés) et bandeaux d'étage
    for sg in (-1, 1):
        y = GF
        k = 0
        while y < H - .1:
            bw = .42 if k % 2 == 0 else .3; DECO.box(F, sg * W / 2 - (bw if sg > 0 else 0), sg * W / 2 + (0 if sg > 0 else bw), y, min(H, y + .32), -.02, .05, STUC); y += .36; k += 1
    for f in range(nf + 1):
        yb = GF + .35 + f * fh - (.05 if f else 0)
        if f < nf: DECO.box(F, -W / 2 - .03, W / 2 + .03, yb - .12, yb, -.05, .09, STUC)
    # grande corniche
    DECO.box(F, -W / 2 - .12, W / 2 + .12, H - .18, H, -.1, .18, STUC); DECO.box(F, -W / 2 - .2, W / 2 + .2, H, H + .14, -.12, .3, STUC)
    # rez-de-chaussée : soubassement de grès, boutique (vitrine, porte en plein cintre), enseigne peinte
    DECO.box(F, -W / 2, W / 2, 0, .5, -.2, .07, GRES)
    door_x = W * .27 if shop else 0; dw = 1.05; dh = 2.35
    front = DEVANT.get(b['id'], '#4a3a30'); FR = mat('devant_' + b['id'], front, snow=.6, noise=.03)
    vit = (-W / 2 + .45, door_x - dw / 2 - .4) if shop else None
    gf_holes = [(door_x - dw / 2, door_x + dw / 2, .5, dh)]
    if vit: gf_holes.append((vit[0], vit[1], .9, 2.55))
    # mur du rez-de-chaussée : bas, trumeaux, haut
    DECO.box(F, -W / 2, W / 2, .5, .9, -.22, 0, WALL) if vit else None
    xs = sorted([(h[0], h[1]) for h in gf_holes]); x = -W / 2
    for (p, q) in xs:
        if p > x: DECO.box(F, x, p, .9 if vit else .5, GF, -.22, 0, WALL)
        x = q
    DECO.box(F, x, W / 2, .5, GF, -.22, 0, WALL)
    DECO.box(F, door_x - dw / 2, door_x + dw / 2, dh, GF, -.22, 0, WALL)
    if vit: DECO.box(F, vit[0], vit[1], 2.55, GF, -.22, 0, WALL)
    # portail de grès en plein cintre autour de la porte
    arch = [(door_x + math.cos(a) * (dw / 2 + .16), dh - .35 + math.sin(a) * (dw / 2 + .16)) for a in [i / 10 * math.pi for i in range(11)]]
    inner = [(door_x + math.cos(a) * dw / 2, dh - .35 + math.sin(a) * dw / 2) for a in [i / 10 * math.pi for i in range(11)]]
    for i in range(10): DECO.prism(F, [arch[i], arch[i + 1], inner[i + 1], inner[i]], -.02, .1, GRES)
    DECO.box(F, door_x - dw / 2 - .16, door_x - dw / 2, .5, dh - .35, -.02, .1, GRES); DECO.box(F, door_x + dw / 2, door_x + dw / 2 + .16, .5, dh - .35, -.02, .1, GRES)
    DECO.box(F, door_x - dw / 2, door_x + dw / 2, 0, dh + .2, -.22, -.14, FR)        # porte (bois peint)
    for yy in (.5, 1.3): DECO.box(F, door_x - dw / 2 + .12, door_x + dw / 2 - .12, yy, yy + .6, -.14, -.11, FR)
    DECO.box(F, door_x - dw / 2 - .05, door_x + dw / 2 + .05, 0, .5, -.24, .02, GRES)
    if vit:
        DECO.box(F, vit[0] - .06, vit[1] + .06, .82, .9, -.24, .12, GRES)
        LUM.poly([F.p(vit[0], .9, -.16), F.p(vit[1], .9, -.16), F.p(vit[1], 2.55, -.16), F.p(vit[0], 2.55, -.16)], VITRE, hint=fwd_of(F))
        for xx in (vit[0], (vit[0] + vit[1]) / 2, vit[1]): DECO.box(F, xx - .05, xx + .05, .9, 2.55, -.18, -.1, FR)
        DECO.box(F, vit[0], vit[1], 1.95, 2.01, -.18, -.1, FR)
    # bandeau d'enseigne
    if shop and b['id'] in SIGNS:
        DECO.box(F, -W / 2 + .3, W / 2 - .3, 2.72, 3.08, -.02, .06, ENSEIGNE)
        text_mesh(F, SIGNS[b['id']], 0, 2.9, .06, .3, LETTRE, W - .9)
    # auvent rayé (boulangerie, café, bar à lait)
    if b['id'] in AUVENT and vit:
        c1, c2 = AUVENT[b['id']]; A1 = mat('auv1' + b['id'], c1, noise=.03); A2 = mat('auv2' + b['id'], c2, noise=.03)
        x0, x1 = vit[0] - .15, vit[1] + .15; n = 7; sw = (x1 - x0) / n
        for i in range(n):
            a = x0 + i * sw; MM = A1 if i % 2 == 0 else A2
            # pan incliné : quatre coins
            DECO.poly([F.p(a, 2.62, 0), F.p(a + sw, 2.62, 0), F.p(a + sw, 2.12, 1.1), F.p(a, 2.12, 1.1)], MM, hint=UP)
            DECO.poly([F.p(a, 2.12, 1.1), F.p(a + sw, 2.12, 1.1), F.p(a + sw, 1.9, 1.12), F.p(a, 1.9, 1.12)], MM, hint=fwd_of(F))
    # pignon et toit
    GH = 3.1 if gable == 'step' else 2.8
    outline, fin = gable_outline(gable, W - .1, GH)
    sh = [(x, y + H + .14) for x, y in outline]
    big = [(x * 1.04, y * 1.02 + H + .14) for x, y in outline]
    DECO.prism(F, sh, -.45, -.05, WALL); DECO.prism(F, big, -.55, -.12, STUC)
    if gable == 'step':
        for (x, y) in fin:
            for sg in (-1, 1): DECO.ball(F, sg * x, H + .14 + y + .16, -.25, .13, STUC, seg=6, ring=4)
        # deux petites fenêtres et un oculus
        for sg in (-1, 1): window(F, sg * W * .17, H + .55, .5, .9, None, deep=.16)
        DECO.cyl(F, 0, H + 2.05, -.05, .3, .3, .001, STUC, seg=10)
    else:
        window(F, 0, H + .5, .6, 1.0, 'arc', deep=.16)
        DECO.ball(F, 0, H + .14 + GH * 1.08 + .12, -.25, .14, STUC, seg=6, ring=4)
    ridge = H + .14 + GH * .9; rt = TUILE if idx % 2 else TUILE2
    hw = W / 2 + .05
    for sg in (-1, 1):
        DECO.poly([F.p(sg * hw, H + .14, -.4), F.p(0, ridge, -.4), F.p(0, ridge, -D - .2), F.p(sg * hw, H + .14, -D - .2)], rt, hint=UP)
        # rangs de tuiles : petites marches où la neige s'accroche
        for k in range(1, 9):
            t = k / 9; xx = sg * hw * (1 - t); yy = H + .14 + (ridge - H - .14) * t
            DECO.box(F, min(xx, xx + sg * .06), max(xx, xx + sg * .06), yy - .05, yy + .02, -D - .2, -.42, rt)
    DECO.box(F, -.6, -.1, ridge - .6, ridge + .7, -D + .6, -D + 1.1, BRIQUE)        # cheminée
    DECO.box(F, -.68, -.02, ridge + .7, ridge + .8, -D + .52, -D + 1.18, STUC)

def ratusz(b, F, W, H, D):
    """le ratusz : gothique de brique et de grès, pignon à pinacles, horloge astronomique, beffroi à bulbe de cuivre"""
    W2 = W
    DECO.box(F, -W2 / 2, W2 / 2, 0, H, -D, 0, BRIQUE)
    DECO.box(F, -W2 / 2 - .05, W2 / 2 + .05, 0, .6, -D, .08, GRES)
    for y in (3.2, H - .1): DECO.box(F, -W2 / 2 - .06, W2 / 2 + .06, y - .16, y, -D, .1, GRES)
    # baies gothiques (ogives) avec remplage simplifié
    for cx in (-W2 * .3, W2 * .3):
        for (y0, h) in ((1.0, 1.9), (3.6, H - 4.4)):
            w = 1.1; pts = [(cx - w / 2, y0), (cx + w / 2, y0), (cx + w / 2, y0 + h - .5), (cx, y0 + h), (cx - w / 2, y0 + h - .5)]
            DECO.prism(F, [(x + (.14 if x > cx else -.14 if x < cx else 0), y + (.16 if y > y0 + h - .6 else -.1 if y == y0 else 0)) for x, y in pts], -.04, .1, GRES)
            LUM.poly([F.p(x, y, .105) for x, y in pts], VITRE, hint=fwd_of(F))
            DECO.box(F, cx - .04, cx + .04, y0, y0 + h - .15, .1, .14, GRES)
    # portail central en ogive
    pts = [(-.75, 0), (.75, 0), (.75, 2.2), (0, 3.0), (-.75, 2.2)]
    DECO.prism(F, [(x * 1.3, y * 1.07) for x, y in pts], -.02, .14, GRES); DECO.prism(F, pts, -.3, .15, BOIS_P)
    # pignon gothique à redents et pinacles
    GH = 4.0; hw = W2 / 2
    outline = [(hw, 0), (hw, .5)]
    n = 4
    for i in range(n): x = hw - (i + 1) * hw / (n + .6); outline += [(x + hw / (n + .6), .5 + (i + 1) * GH / (n + 1)), (x, .5 + (i + 1) * GH / (n + 1))]
    outline += [(0, GH + .4)]
    left = [(-x, y) for x, y in reversed(outline[:-1])]
    gl = [(x, y + H) for x, y in outline + left]
    DECO.prism(F, gl, -.5, 0, BRIQUE)
    DECO.prism(F, [(x * 1.03, (y - H) * 1.02 + H) for x, y in gl], -.6, -.08, GRES)
    for i in range(n):
        x = hw - (i + 1) * hw / (n + .6) + hw / (n + .6); y = H + .5 + (i + 1) * GH / (n + 1)
        for sg in (-1, 1):
            DECO.box(F, sg * x - .1, sg * x + .1, y, y + .4, -.35, -.15, GRES); DECO.cone(F, sg * x, y + .4, -.25, .13, .65, GRES, seg=6)
    DECO.cone(F, 0, H + GH + .4, -.25, .16, .9, GRES, seg=6)
    # niches aveugles verticales dans le pignon (arcature)
    for cx in (-1.6, -.8, .8, 1.6):
        top = H + .5 + (GH * (1 - abs(cx) / hw)) * .75
        if top > H + 1.2: DECO.box(F, cx - .22, cx + .22, H + .6, top, -.02, .02, GRES)
    # horloge astronomique (cadran bleu nuit, couronne dorée, aiguille)
    cy = H + 1.75
    for r, M, z in ((.86, OR, .03), (.74, mat('cadran', '#22305a', noise=.02), .05)):
        pts = [(math.cos(a / 24 * math.tau) * r, cy + math.sin(a / 24 * math.tau) * r) for a in range(24)]
        DECO.prism(F, pts, z - .03, z, M)
    DECO.prism(F, [(-.03, cy), (.03, cy), (.02, cy + .6), (-.02, cy + .6)], .05, .07, OR)
    DECO.ball(F, 0, cy, .08, .12, OR, seg=8, ring=4)
    # enseigne RATUSZ
    DECO.box(F, -1.4, 1.4, 3.3, 3.7, .08, .14, ENSEIGNE); text_mesh(F, 'RATUSZ', 0, 3.5, .14, .3, LETTRE, 2.5)
    # beffroi : fût de brique, tambour de grès, bulbe et lanterne de cuivre vert, boule dorée
    T = Frame(F.ox, F.oz, 0)
    tz = -2.1; tw = 2.4; ty = H; th = 6.4
    DECO.box(F, -tw / 2, tw / 2, ty, ty + th, tz - tw / 2, tz + tw / 2, BRIQUE)
    DECO.box(F, -tw / 2 - .12, tw / 2 + .12, ty + th, ty + th + .3, tz - tw / 2 - .12, tz + tw / 2 + .12, GRES)
    for sg in (-1, 1):
        for y0 in (ty + 3.8,):
            pts = [(-.35, y0), (.35, y0), (.35, y0 + 1.2), (0, y0 + 1.6), (-.35, y0 + 1.2)]
            DECO.prism(F, pts, tz + tw / 2, tz + tw / 2 + .06, GRES)
    for (cx, cz) in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        DECO.cone(F, cx * (tw / 2 - .05), ty + th + .3, tz + cz * (tw / 2 - .05), .14, 1.1, GRES, seg=6)
    y = ty + th + .3
    DECO.cyl(F, 0, y, tz, tw * .42, tw * .38, 1.5, GRES, seg=8); y += 1.5
    DECO.cyl(F, 0, y, tz, tw * .45, tw * .45, .12, STUC, seg=8); y += .12
    DECO.ball(F, 0, y + .7, tz, tw * .42, CUIVRE, seg=10, ring=6, sy=.85); y += 1.3
    DECO.cyl(F, 0, y, tz, .32, .32, .8, CUIVRE, seg=8); y += .8
    DECO.ball(F, 0, y + .25, tz, .4, CUIVRE, seg=8, ring=5, sy=.7); y += .45
    DECO.cone(F, 0, y, tz, .3, 2.2, CUIVRE, seg=8); y += 2.2
    DECO.ball(F, 0, y + .1, tz, .17, OR, seg=8, ring=4)

# ---------------------------------------------------------------- les maisons du jeu
blds = LAYOUT['blds']
for idx, b in enumerate(blds):
    ry = b['ry']; fx = b['x'] + math.sin(ry) * 1.7; fz = b['z'] + math.cos(ry) * 1.7
    F = Frame(fx, fz, ry, lean=rnd.uniform(-.008, .008))
    W = b['w'] + .2; H = b['h'] + .4
    if b['hall']: ratusz(b, Frame(fx, fz, ry), b['w'], b['h'] + .6, 7.0)
    else: kamienica(b, F, W, H, 7.5, MURS.get(b['id'], '#cdb48a'), 'step' if b['gable'] == 'step' else 'curve', bool(b['shop']), idx)
# entre deux maisons : un mur mitoyen en retrait, pour une rangée continue comme sur le vrai Rynek
for a, c in zip(blds, blds[1:]):
    ax_, az_ = a['x'] + math.sin(a['ry']) * 1.7, a['z'] + math.cos(a['ry']) * 1.7; cx_, cz_ = c['x'] + math.sin(c['ry']) * 1.7, c['z'] + math.cos(c['ry']) * 1.7
    mx, mz = (ax_ + cx_) / 2, (az_ + cz_) / 2; gap = math.hypot(cx_ - ax_, cz_ - az_) - (a['w'] + c['w']) / 2 - .2
    if gap > .02:
        F = Frame(mx, mz, a['ry']); h = min(a['h'], c['h']) + .2
        DECO.box(F, -gap / 2 - .05, gap / 2 + .05, 0, h, -7, -.5, mat('mitoyen', '#b9a68a', snow=.9))

# ---------------------------------------------------------------- arrière-plan : la tour de Sainte-Élisabeth et une ligne de toits
bu = sum(b['x'] for b in blds) / len(blds); bz = sum(b['z'] for b in blds) / len(blds)
for k, (u, v, h, w) in enumerate([(-30, 24, 9, 6), (-20, 22, 11, 7), (-8, 25, 10, 8), (6, 23, 12, 6), (16, 22, 9, 7), (26, 24, 11, 6), (36, 21, 9, 7)]):
    x, z = s2w(u, v); F = Frame(x, z, LAYOUT['camYaw0'])
    FOND.box(F, -w / 2, w / 2, 0, h, -3, 3, mat('fond%d' % (k % 3), ['#c9b79a', '#b8a891', '#c4a690'][k % 3], snow=.9, noise=.05))
    FOND.prism(F, [(-w / 2 - .2, h), (w / 2 + .2, h), (0, h + 2.6)], -3.2, 3.2, TUILE2)
x, z = s2w(-14, 34); F = Frame(x, z, LAYOUT['camYaw0'])
FOND.box(F, -3, 3, 0, 34, -3, 3, BRIQUE); FOND.box(F, -3.3, 3.3, 34, 34.6, -3.3, 3.3, GRES)
for (cx, cz) in ((-1, -1), (1, -1), (-1, 1), (1, 1)): FOND.cone(F, cx * 2.8, 34.6, cz * 2.8, .35, 2.4, GRES, seg=6)
FOND.cyl(F, 0, 34.6, 0, 2.6, 2.2, 3, BRIQUE, seg=8); FOND.cone(F, 0, 37.6, 0, 2.3, 9, CUIVRE, seg=8)
for y0 in (8, 16, 24):
    pts = [(-.6, y0), (.6, y0), (.6, y0 + 3.4), (0, y0 + 4.2), (-.6, y0 + 3.4)]
    FOND.prism(F, pts, 2.95, 3.05, GRES)

# ---------------------------------------------------------------- objets de la place
Z = Frame(0, 0, 0)
def items(i): return [o for o in LAYOUT['items'] if o['id'] == i]
for o in items('streetlamp'):   # lanterne à gaz de Wrocław (fonte vert sombre, lanterne à quatre vitres)
    F = Frame(o['x'], o['z'], LAYOUT['camYaw0'])
    DECO.cyl(F, 0, 0, 0, .2, .17, .5, FONTE, seg=8); DECO.cyl(F, 0, .5, 0, .09, .055, 2.6, FONTE, seg=6); DECO.cyl(F, 0, 3.1, 0, .14, .1, .12, FONTE, seg=6)
    LUM.box(F, -.17, .17, 3.22, 3.72, -.17, .17, LUEUR)
    for sx in (-1, 1):
        for sz in (-1, 1): DECO.box(F, sx * .17 - .02, sx * .17 + .02, 3.22, 3.72, sz * .17 - .02, sz * .17 + .02, FONTE)
    DECO.cone(F, 0, 3.72, 0, .3, .32, FONTE, seg=4); DECO.ball(F, 0, 4.08, 0, .05, FONTE, seg=6, ring=3)
for o in items('bench'):
    F = Frame(o['x'], o['z'], o['ry'] + math.pi)
    for k in range(4): DECO.box(F, -.85, .85, .42 + (k > 1) * (k - 1) * .2, .47 + (k > 1) * (k - 1) * .2, -.2 + (k if k < 2 else 1.7) * .14, -.08 + (k if k < 2 else 1.7) * .14, mat('banc', '#7b5233', snow=.9))
    for sx in (-.7, .7): DECO.box(F, sx - .04, sx + .04, 0, .9, -.2, .22, FONTE)
TOIT_CAB = mat('toit_cabane', '#5a3a26', snow=.5, noise=.04)
def stall(F):    # cabane du marché de Noël (Jarmark Bożonarodzeniowy) : planches, toit enneigé, comptoir, guirlande
    DECO.box(F, -1.25, 1.25, 0, 2.0, -.9, .8, BOISM)
    DECO.box(F, -1.05, 1.05, .95, 1.95, .5, .82, mat('ombre_cab', '#2a1a12', noise=0))
    DECO.box(F, -1.15, 1.15, .9, 1.0, .5, 1.05, BOISM)
    for i in range(6): DECO.box(F, -.95 + i * .36, -.75 + i * .36, 1.0, 1.14 + (i % 3) * .04, .62, .9, mat('marchandise%d' % (i % 4), ['#b8463a', '#d9a04e', '#6f8f4a', '#e8d6b0'][i % 4], noise=.05))
    for sg in (-1, 1): DECO.poly([F.p(-1.5, 2.0, sg * 1.15), F.p(1.5, 2.0, sg * 1.15), F.p(1.5, 2.55, -.05), F.p(-1.5, 2.55, -.05)], TOIT_CAB, hint=UP)
    DECO.prism(F, [(-1.25, 2.0), (1.25, 2.0), (0, 2.5)], -.9, .8, BOISM)
    for i in range(11): LUM.ball(F, -1.4 + i * .28, 1.94 - math.sin(i / 10 * math.pi) * .14, 1.18, .045, GUIRL, seg=5, ring=3)
for o in items('stall'): stall(Frame(o['x'], o['z'], o['ry']))
for o in items('christmastree'):   # grand sapin de la place, boules lumineuses
    F = Frame(o['x'], o['z'], 0)
    DECO.cyl(F, 0, 0, 0, .25, .22, 1.0, ECORCE, seg=6)
    for k, (y, r, h) in enumerate([(.8, 2.0, 2.4), (2.4, 1.6, 2.2), (3.9, 1.2, 2.0), (5.2, .8, 1.8)]):
        DECO.cone(F, 0, y, 0, r, h, SAPIN, seg=10)
        for i in range(9 + k): a = i / (9 + k) * math.tau + k; LUM.ball(F, math.cos(a) * r * .72, y + .35 + (i % 3) * .1, math.sin(a) * r * .72, .07, GUIRL, seg=5, ring=3)
    DECO.ball(F, 0, 7.2, 0, .25, OR, seg=8, ring=4)
for o in items('fountain'):   # fontaine : bassin de grès gelé, socle et petit krasnal de bronze
    F = Frame(o['x'], o['z'], LAYOUT['camYaw0'])
    DECO.cyl(F, 0, 0, 0, 2.3, 2.25, .55, GRES, seg=20); DECO.cyl(F, 0, .55, 0, 2.38, 2.38, .1, GRES, seg=20); DECO.cyl(F, 0, .3, 0, 2.0, 2.0, .3, GLACE, seg=20)
    DECO.cyl(F, 0, 0, 0, .55, .45, 1.4, GRES, seg=8); DECO.cyl(F, 0, 1.4, 0, .7, .7, .14, GRES, seg=8)
    DECO.cyl(F, 0, 1.54, 0, .22, .25, .45, BRONZE, seg=8); DECO.ball(F, 0, 2.1, 0, .17, BRONZE, seg=8, ring=4); DECO.cone(F, 0, 2.18, 0, .17, .4, mat('bonnet', '#8a3a2a'), seg=8)
for o in items('pillory'):    # le pręgierz (pilori gothique de grès, comme sur le Rynek)
    F = Frame(o['x'], o['z'], 0)
    for k in range(3): DECO.cyl(F, 0, k * .18, 0, 1.0 - k * .2, 1.0 - k * .2, .18, GRES, seg=8)
    DECO.cyl(F, 0, .54, 0, .26, .22, 4.6, GRES, seg=8); DECO.cyl(F, 0, 5.1, 0, .34, .34, .2, GRES, seg=8)
    for a in range(4): DECO.cone(F, math.cos(a * math.pi / 2 + .78) * .26, 5.3, math.sin(a * math.pi / 2 + .78) * .26, .07, .5, GRES, seg=5)
    DECO.cyl(F, 0, 5.3, 0, .14, .12, .8, BRONZE, seg=6); DECO.ball(F, 0, 6.2, 0, .12, BRONZE, seg=6, ring=4)
for o in items('postbox'):    # boîte aux lettres de Poczta Polska
    F = Frame(o['x'], o['z'], o['ry'])
    DECO.box(F, -.05, .05, 0, .8, -.05, .05, FONTE); DECO.box(F, -.24, .24, .8, 1.35, -.14, .14, mat('poste', '#d23a2e', snow=.9, noise=.03)); DECO.box(F, -.18, .18, 1.2, 1.24, .14, .16, mat('fente', '#f2c200', noise=0))
def tree(F, s, seed):   # tilleul d'hiver : tronc, branches en trois niveaux, neige sur le dessus des branches, quelques lumières
    r = random.Random(seed)
    def br(a, d, L, rad, lvl):
        b = a + d * L; DECO.seg_line(a, b, rad, rad * .62, ECORCE, seg=5 if lvl < 2 else 4)
        if lvl >= 3:
            if r.random() < .35: LUM.ball(Frame(0, 0, 0), b.x, b.z, -b.y, .05, GUIRL, seg=4, ring=3)
            return
        for k in range(3 if lvl else 4):
            ang = r.uniform(0, math.tau); tilt = r.uniform(.35, .8) if lvl else r.uniform(.45, .7)
            nd = (d * (1 - tilt) + Vector((math.cos(ang), math.sin(ang), 0)) * tilt + Vector((0, 0, .25))).normalized()
            br(b, nd, L * r.uniform(.55, .7), rad * .6, lvl + 1)
    base = Vector(F.p(0, 0, 0)); br(base, Vector((0, 0, 1)), 2.4 * s, .2 * s, 0)
for k, o in enumerate(items('tree')): tree(Frame(o['x'], o['z'], 0), o['s'] * 1.15, 100 + k)

# ---------------------------------------------------------------- la halte et la voie ferrée (au bout gauche de la place)
for o in LAYOUT.get('station', []):
    PU = o['u']; RU = PU - 2.35; G = LAYOUT['camYaw0']
    def at(u, v): x, z = s2w(u, v); return Frame(x, z, G)
    F = at(RU, 2)
    FOND.box(F, -1.35, 1.35, 0, .05, -52, 52, mat('ballast', '#8f877b', snow=.5, noise=.15))
    for k in range(int(104 / .6)):
        dz = -52 + .3 + k * .6; FOND.box(F, -1.0, 1.0, .05, .12, dz - .13, dz + .13, mat('traverse', '#5e4a38', snow=1.0))
    for sg in (-1, 1): FOND.box(F, sg * .62 - .045, sg * .62 + .045, .12, .22, -52, 52, mat('rail', '#5c5e66', noise=0, rough=.4))
    F = at(PU, 3.2)
    DECO.box(F, -.95, .95, 0, .28, -3.7, 3.7, GRES); DECO.box(F, -.95, -.81, .28, .31, -3.7, 3.7, mat('ligne', '#e6c22a', noise=0))
    VERT = mat('vert_halte', '#2f5a45', snow=.8, noise=.03)
    for v in (-1.8, 1.8): DECO.cyl(F, .55, .28, v, .055, .055, 2.3, VERT, seg=6)
    DECO.box(F, -.6, 1.1, 2.56, 2.68, -2.3, 2.3, VERT); DECO.box(F, -.62, 1.12, 2.5, 2.56, -2.35, 2.35, STUC)
    DECO.box(F, .25, .65, .5, .6, -1.05, 1.05, mat('banc', '#7b5233', snow=.9)); DECO.box(F, .62, .7, .6, 1.05, -1.05, 1.05, mat('banc', '#7b5233', snow=.9))
    x, z = s2w(PU, -.2); F = Frame(x, z, G)
    for dx in (-.75, .75): DECO.cyl(F, dx, 0, 0, .045, .045, 2.0, VERT, seg=6)
    DECO.box(F, -.88, .88, 1.8, 2.3, -.04, .04, VERT); DECO.box(F, -.78, .78, 1.87, 2.23, .04, .05, mat('plaque', '#f3e7cf', noise=0))
    text_mesh(F, 'DWORZEC', 0, 2.05, .05, .24, mat('lettre_gare', '#2f3a33', noise=0), 1.4)

# ---------------------------------------------------------------- le sol : dalles de granit, pavés en éventail autour de la fontaine, trottoir
U0, U1, V0, V1 = -34, 34, -16, 16
GROUND = Mesh('sol')
gm = bpy.data.materials.new('sol'); gm.use_nodes = True; nt = gm.node_tree; N = nt.nodes; L = nt.links; bs = N['Principled BSDF']; bs.inputs['Roughness'].default_value = .8
tc = N.new('ShaderNodeTexCoord'); ma = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], ma.inputs['Vector'])
ang = math.atan2(RTV[1], RTV[0]); ma.inputs['Rotation'].default_value = (0, 0, ang)   # dalles alignées sur la rue
br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.0; br.inputs['Brick Width'].default_value = .9; br.inputs['Row Height'].default_value = .6; br.inputs['Mortar Size'].default_value = .025
br.inputs['Color1'].default_value = srgb('#c2c0bc'); br.inputs['Color2'].default_value = srgb('#a8a6a4'); br.inputs['Mortar'].default_value = srgb('#6c6b6e'); br.offset = .5; br.inputs['Bias'].default_value = 0
L.new(ma.outputs[0], br.inputs['Vector'])
# éventail de pavés : anneaux autour de la fontaine (coordonnées polaires)
sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L.new(tc.outputs['Object'], ln.inputs[0])
at = N.new('ShaderNodeMath'); at.operation = 'ARCTAN2'; L.new(sep.outputs['Y'], at.inputs[0]); L.new(sep.outputs['X'], at.inputs[1])
mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; L.new(at.outputs[0], mul.inputs[0]); L.new(ln.outputs['Value'], mul.inputs[1])
cmb = N.new('ShaderNodeCombineXYZ'); L.new(mul.outputs[0], cmb.inputs['X']); L.new(ln.outputs['Value'], cmb.inputs['Y'])
br2 = N.new('ShaderNodeTexBrick'); br2.inputs['Scale'].default_value = 1.0; br2.inputs['Brick Width'].default_value = .2; br2.inputs['Row Height'].default_value = .16; br2.inputs['Mortar Size'].default_value = .02
br2.inputs['Color1'].default_value = srgb('#8f8a84'); br2.inputs['Color2'].default_value = srgb('#a49a8c'); br2.inputs['Mortar'].default_value = srgb('#5f5952'); L.new(cmb.outputs[0], br2.inputs['Vector'])
fan = N.new('ShaderNodeMapRange'); fan.inputs['From Min'].default_value = 6.2; fan.inputs['From Max'].default_value = 5.9; L.new(ln.outputs['Value'], fan.inputs['Value'])
mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(fan.outputs[0], mx.inputs['Factor']); L.new(br.outputs['Color'], mx.inputs[6]); L.new(br2.outputs['Color'], mx.inputs[7])
# grain du granit + neige tassée dans les joints du bord
nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 40; L.new(tc.outputs['Object'], nz.inputs['Vector'])
mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .88; mr.inputs['To Max'].default_value = 1.1; L.new(nz.outputs['Fac'], mr.inputs['Value'])
m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs['Factor'].default_value = 1; L.new(mx.outputs[2], m2.inputs[6])
cc = N.new('ShaderNodeCombineColor'); [L.new(mr.outputs[0], cc.inputs[i]) for i in range(3)]; L.new(cc.outputs[0], m2.inputs[7])
L.new(m2.outputs[2], bs.inputs['Base Color'])
st = 2.0
for i in range(int((U1 - U0) / st)):
    for j in range(int((V1 - V0) / st)):
        u, v = U0 + i * st, V0 + j * st
        pts = [s2w(u, v), s2w(u + st, v), s2w(u + st, v + st), s2w(u, v + st)]
        GROUND.poly([g2b(x, 0, z) for x, z in pts], gm, hint=UP)
# trottoir de grandes dalles claires le long des façades, avec une bordure de granit
TROT = mat('trottoir', '#cfc6b6', noise=.05); BORD = mat('bordure', '#8d867c', noise=.05)
for i in range(-26, 26):
    u0, u1 = i, i + 1
    v0 = 9.4 + .006 * u0 * u0 - .3; v1 = 9.4 + .006 * u1 * u1 - .3
    p = [s2w(u0, v0), s2w(u1, v1), s2w(u1, v1 + 3.5), s2w(u0, v0 + 3.5)]
    DECO.poly([g2b(x, .1, z) for x, z in p], TROT, hint=UP)
    q = [s2w(u0, v0 - .25), s2w(u1, v1 - .25), s2w(u1, v1), s2w(u0, v0)]
    DECO.poly([g2b(x, .1, z) for x, z in q], BORD, hint=UP)
    DECO.poly([g2b(x, y, z) for (x, z), y in zip([s2w(u0, v0 - .25), s2w(u1, v1 - .25), s2w(u1, v1 - .25), s2w(u0, v0 - .25)], [0, 0, .1, .1])], BORD, hint=g2b(-BKV[0], 0, -BKV[1]))

ob_deco = DECO.done(bevel=.025); ob_lum = LUM.done(); ob_sol = GROUND.done(); ob_fond = FOND.done()

# ---------------------------------------------------------------- la lumière : un après-midi de décembre (soleil à 9°, ciel froid)
W_ = bpy.data.worlds.new('ciel'); SC.world = W_; W_.use_nodes = True; wn = W_.node_tree.nodes; wl = W_.node_tree.links
bg = wn['Background']; grad = wn.new('ShaderNodeTexGradient'); tcw = wn.new('ShaderNodeTexCoord'); sepw = wn.new('ShaderNodeSeparateXYZ')
wl.new(tcw.outputs['Generated'], sepw.inputs[0])
ramp = wn.new('ShaderNodeValToRGB'); wl.new(sepw.outputs['Z'], ramp.inputs['Fac'])
ramp.color_ramp.elements[0].position = .5; ramp.color_ramp.elements[0].color = srgb('#e9b892')
ramp.color_ramp.elements[1].position = .85; ramp.color_ramp.elements[1].color = srgb('#4a6fb8')
wl.new(ramp.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = .5
sun = bpy.data.lights.new('soleil', 'SUN'); sun.energy = 6.5; sun.color = (1.0, .77, .56); sun.angle = math.radians(2.5)
so = bpy.data.objects.new('soleil', sun); SC.collection.objects.link(so)
# soleil venant de la gauche et de l'avant de la caméra : les façades prennent la lumière rasante, le sol garde de longues ombres
fwd = (-BKV[0], -BKV[1]); lft = (-RTV[0], -RTV[1])
hx, hz = fwd[0] * .55 + lft[0] * .83, fwd[1] * .55 + lft[1] * .83
elev = math.radians(11); d = Vector(g2b(hx * math.cos(elev), math.sin(elev), hz * math.cos(elev))).normalized()
so.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()

# ---------------------------------------------------------------- UV, cuisson, export
SC.render.engine = 'CYCLES'; SC.cycles.device = 'CPU'; SC.cycles.samples = SPP; SC.cycles.max_bounces = 4; SC.cycles.diffuse_bounces = 3
SC.render.bake.margin = 6

def apply_mods(ob):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)

def uv_smart(ob, margin):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=margin, scale_to_bounds=False)
    bpy.ops.uv.pack_islands(margin=margin, rotate=True)
    bpy.ops.object.mode_set(mode='OBJECT')

def bake(obs, img_name, size, planar=None):
    img = bpy.data.images.new(img_name, size, size, float_buffer=True)
    for ob in obs:
        for M in ob.data.materials:
            n = M.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; M.node_tree.nodes.active = n
    bpy.ops.object.select_all(action='DESELECT')
    for ob in obs: ob.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE', 'EMIT'}, margin=6, use_clear=True)
    for ob in obs:
        for M in ob.data.materials:
            for n in [n for n in M.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image == img]: M.node_tree.nodes.remove(n)
    return img

import numpy as np
def save_tonemapped(img, path, expo=1.0, w=None, h=None):
    """courbe de film douce (les blancs ne brûlent pas), légère chaleur dans les tons moyens, sortie sRGB"""
    w = w or img.size[0]; h = h or img.size[1]
    px = np.array(img.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3] * expo
    a, b, c, d, e = 2.51, .03, 2.43, .59, .14
    t = np.clip((px * (a * px + b)) / (px * (c * px + d) + e), 0, 1)
    lum_ = (t * np.array([.2126, .7152, .0722], np.float32)).sum(-1, keepdims=True); t = np.clip(lum_ + (t - lum_) * 1.08, 0, 1)
    s = np.where(t <= .0031308, t * 12.92, 1.055 * np.power(t, 1 / 2.4) - .055)
    out = bpy.data.images.new('o_' + img.name, w, h); o = np.ones((h, w, 4), np.float32); o[:, :, :3] = s; out.pixels = o.ravel()
    out.filepath_raw = path; out.file_format = 'JPEG'; out.save_render(path)
    return out

apply_mods(ob_deco)
# décor et lueurs partagent un atlas : on les joint le temps de déplier les UV, puis on les sépare par matériau
bpy.ops.object.select_all(action='DESELECT'); ob_lum.select_set(True); ob_deco.select_set(True); bpy.context.view_layer.objects.active = ob_deco
bpy.ops.object.join()
uv_smart(ob_deco, .0015)
uv_smart(ob_fond, .004)
# sol : projection de dessus, sans couture
me = ob_sol.data; uvl = me.uv_layers.new(name='UVMap')
xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); S = max(x1 - x0, y1 - y0)
for l in me.loops:
    co = me.vertices[l.vertex_index].co; uvl.data[l.index].uv = ((co.x - x0) / S, (co.y - y0) / S)
print('triangles décor', sum(len(p.vertices) - 2 for p in ob_deco.data.polygons), 'sol', len(me.polygons) * 2, flush=True)
SC.render.image_settings.file_format = 'JPEG'; SC.render.image_settings.quality = 86
import time; t0 = time.time()
img = bake([ob_deco], 'atlas', TEX); print('cuisson décor', round(time.time() - t0), 's', flush=True)
save_tonemapped(img, os.path.join(OUT, 'decor.jpg'), EXPO)
t0 = time.time(); imgs = bake([ob_sol], 'solimg', TEXG); print('cuisson sol', round(time.time() - t0), 's', flush=True)
save_tonemapped(imgs, os.path.join(OUT, 'sol.jpg'), EXPO)
imgf = bake([ob_fond], 'fondimg', TEXF); save_tonemapped(imgf, os.path.join(OUT, 'fond.jpg'), EXPO)
# séparer les lueurs (vitres, verres des lanternes, guirlandes) du décor
bpy.ops.object.select_all(action='DESELECT'); ob_deco.select_set(True); bpy.context.view_layer.objects.active = ob_deco
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT')
for nm in ('vitre', 'lueur', 'guirlande'):
    i = ob_deco.data.materials.find(nm)
    if i >= 0: ob_deco.active_material_index = i; bpy.ops.object.material_slot_select()
bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
lum = [o for o in SC.objects if o.name.startswith('decor.')][0]; lum.name = 'lueurs'; lum.data.name = 'lueurs'
# matériaux réduits à un seul par objet (le jeu met la texture lui-même)
for ob, nm in ((ob_deco, 'decor'), (lum, 'lueurs'), (ob_sol, 'sol'), (ob_fond, 'fond')):
    m = bpy.data.materials.new(nm); ob.data.materials.clear(); ob.data.materials.append(m)
for o in list(SC.objects):
    if o.type != 'MESH': bpy.data.objects.remove(o)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'rynek.glb'), export_format='GLB', use_selection=True, export_normals=False, export_materials='PLACEHOLDER', export_yup=True, export_apply=True)
print('ok', OUT, flush=True)
