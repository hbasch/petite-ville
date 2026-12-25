"""python nouveau/atelier/chats.py : le chat à adopter, écrit dans personnages/modeles/minou.glb, et ses robes dans personnages/robes/<robe>.jpg.
Une seule forme, debout, tournée vers -y ; moteur/chats.js lui donne ses os d'après la place des sommets (cou, pattes, queue) : garder les mesures ci-dessous en accord avec OS dans chats.js.
Les robes sont peintes d'après la place de chaque point dans l'espace : une nouvelle robe = une fonction dans ROBES."""
import bpy, bmesh, math, os, numpy as np
from mathutils import Vector, noise
ICI = os.path.dirname(os.path.abspath(__file__)); N = 512
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; objets = []
CORPS, OEIL, PUPILLE, REFLET, NEZ, OREILLE, MOUSTACHE = range(7)
def finir(o, part):
    me = o.data; a = me.attributes.new('part', 'INT', 'FACE'); a.data.foreach_set('value', [part] * len(me.polygons)); me.shade_smooth(); objets.append(o); return o
def boule(p, r, part, s=(1, 1, 1), n=3, rot=(0, 0, 0)): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=r, location=p, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return finir(o, part)
mb = bpy.data.metaballs.new('poil'); mb.resolution = mb.render_resolution = .026; mb.threshold = .55; o = bpy.data.objects.new('poil', mb); sc.collection.objects.link(o)
def m(x, y, z, r, s=1.): e = mb.elements.new(); e.co = (x, y, z); e.radius = r; e.stiffness = 2 * s
for y, z, r in ((.34, .37, .27), (.2, .36, .275), (.06, .36, .27), (-.08, .38, .27), (-.18, .42, .25)): m(0, y, z, r)      # corps
for s in (-1, 1):
    for y in (-.17, .31):                                                                                                     # pattes
        for z, r in ((.3, .16), (.2, .135), (.11, .125)): m(s * .105, y, z, r)
        m(s * .105, y - .025, .055, .125); m(s * .105, y - .06, .045, .09)
    m(s * .11, -.34, .64, .235); m(s * .055, -.52, .585, .115)                                                                # joues, museau
m(0, -.32, .7, .33); m(0, -.3, .78, .22); m(0, -.5, .55, .09); m(0, -.24, .5, .2)                                             # tête, menton, cou
for t in np.linspace(0, 1, 15): m(0, .47 + .23 * math.sin(t * 2.3), .4 + .62 * t ** 1.35, .108 - .018 * t)                     # queue dressée
bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o = bpy.context.object
bpy.ops.object.modifier_add(type='DECIMATE'); o.modifiers[-1].ratio = .42; bpy.ops.object.modifier_apply(modifier=o.modifiers[-1].name); finir(o, CORPS)
for s in (-1, 1):
    # oreilles : une coque et son intérieur rose
    for part, e, dy in ((CORPS, 1., 0), (OREILLE, .68, -.028)):
        h, w, d = .2 * e, .105 * e, .05 * e; bm = bmesh.new(); base = [bm.verts.new((w * math.cos(a), d * math.sin(a), 0)) for a in np.linspace(0, 2 * math.pi, 14, False)]; mi = [bm.verts.new((w * .72 * math.cos(a), d * .8 * math.sin(a), h * .55)) for a in np.linspace(0, 2 * math.pi, 14, False)]; ha = [bm.verts.new((w * .2 * math.cos(a), d * .35 * math.sin(a), h)) for a in np.linspace(0, 2 * math.pi, 14, False)]
        for A, B in ((base, mi), (mi, ha)): [bm.faces.new((A[i], A[(i + 1) % 14], B[(i + 1) % 14], B[i])) for i in range(14)]
        bm.faces.new(ha); me = bpy.data.meshes.new('o'); bm.to_mesh(me); bm.free(); q = bpy.data.objects.new('o', me); sc.collection.objects.link(q); q.location = (s * .148, -.3 + dy, .835 + .012 * (part == OREILLE)); q.rotation_euler = (.12, s * .33, s * -.25); bpy.context.view_layer.update(); me.transform(q.matrix_world); q.matrix_world.identity(); finir(q, part)
    a = s * .1; boule((s * .108, -.518, .7), .062, OEIL, (.88, .36, 1.08), 3, (0, 0, s * .32)); boule((s * .104, -.536, .7), .04, PUPILLE, (.62, .26, 1.12), 2, (0, 0, s * .32)); boule((s * .104 + .016, -.548, .724), .013, REFLET, n=1)
    for k in (-1, 0, 1):
        bpy.ops.mesh.primitive_cone_add(vertices=5, radius1=.0042, radius2=.001, depth=.2); q = bpy.context.object; q.rotation_euler = Vector((s * .95, .12, .16 * k + .02)).to_track_quat('Z', 'Y').to_euler(); q.location = (s * .185, -.545, .583 + .024 * k); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); finir(q, MOUSTACHE)
boule((0, -.592, .618), .024, NEZ, (1.25, .75, .8), 2)
bpy.ops.object.select_all(action='DESELECT')
for q in objets: q.select_set(True)
bpy.context.view_layer.objects.active = objets[0]; bpy.ops.object.join(); o = bpy.context.object; me = o.data
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.012); bpy.ops.object.mode_set(mode='OBJECT'); me.calc_loop_triangles()
print('triangles', len(me.loop_triangles), 'boîte', [tuple(round(f(v.co[i] for v in me.vertices), 3) for f in (min, max)) for i in range(3)])
# ---------- où tombe chaque point de l'image sur le chat ----------
P = np.full((N, N, 3), np.nan); Q = np.zeros((N, N), int); uv = me.uv_layers.active.data; part = me.attributes['part'].data
for t in me.loop_triangles:
    a = np.array([uv[l].uv[:] for l in t.loops]) * N; p = np.array([me.vertices[v].co[:] for v in t.vertices]); x0, y0 = np.maximum(np.floor(a.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(a.max(0)).astype(int) + 1, N); d = (a[1, 1] - a[2, 1]) * (a[0, 0] - a[2, 0]) + (a[2, 0] - a[1, 0]) * (a[0, 1] - a[2, 1])
    if abs(d) < 1e-9: continue
    Y, X = np.mgrid[y0:y1, x0:x1] + .5; b0 = ((a[1, 1] - a[2, 1]) * (X - a[2, 0]) + (a[2, 0] - a[1, 0]) * (Y - a[2, 1])) / d; b1 = ((a[2, 1] - a[0, 1]) * (X - a[2, 0]) + (a[0, 0] - a[2, 0]) * (Y - a[2, 1])) / d; b2 = 1 - b0 - b1; e = -.02; ok = (b0 >= e) & (b1 >= e) & (b2 >= e)
    P[y0:y1, x0:x1][ok] = (b0[..., None] * p[0] + b1[..., None] * p[1] + b2[..., None] * p[2])[ok]; Q[y0:y1, x0:x1][ok] = part[t.polygon_index].value
plein = ~np.isnan(P[..., 0])
from scipy.ndimage import distance_transform_edt
i = distance_transform_edt(~plein, return_distances=False, return_indices=True); P = P[i[0], i[1]]; Q = Q[i[0], i[1]]
bruit = lambda e, s=0.: np.array([noise.noise(Vector((q[0] * e + s, q[1] * e, q[2] * e))) for q in P.reshape(-1, 3)]).reshape(N, N)
B1, B2, FIN = bruit(4.2), bruit(9., 5.), bruit(70.); X, Y, Z = P[..., 0], P[..., 1], P[..., 2]; hexa = lambda c: np.array([int(c[k:k + 2], 16) for k in (1, 3, 5)], float); lisse = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def mel(a, c, k): return a + (hexa(c) - a) * k[..., None]
fond = lambda c: np.broadcast_to(hexa(c), (N, N, 3)).copy(); tete = lisse(-.2, -.26, Y) * lisse(.5, .56, Z); queue = lisse(.44, .49, Y) * lisse(.4, .46, Z)
ventre = lisse(.3, .22, Z + B2 * .04) * (Y > -.24); museau = lisse(.15, .1, np.hypot(X, (Z - .575) * 1.1) + B2 * .02) * lisse(-.42, -.47, Y); poitrail = lisse(.13, .07, abs(X) + B2 * .02) * lisse(-.16, -.24, Y) * lisse(.57, .5, Z); bas = lisse(.115, .085, Z + B2 * .02); liste = lisse(.05, .015, abs(X) - (.66 - Z).clip(0) * .3 + B2 * .015) * lisse(-.42, -.47, Y) * lisse(.88, .8, Z)
rayures = lambda f=38.: lisse(.1, .5, np.sin(Y * f + B1 * 3.2 + abs(X) * 5)) * lisse(.2, .34, Z)
def tigre(c, r, clair):
    a = mel(fond(c), clair, np.maximum.reduce([ventre, museau, poitrail * .8, bas * .7])); a = mel(a, r, rayures() * (1 - tete) * (1 - queue) * (1 - ventre) * .85); a = mel(a, r, queue * lisse(.0, .4, np.sin(Z * 42)) * .85)
    front = tete * lisse(.72, .78, Z) * lisse(.2, .6, np.cos(X * 62 + B2)) * (abs(X) < .17); joue = tete * lisse(.13, .17, abs(X)) * lisse(.2, .6, np.sin(Z * 55 + abs(X) * 14)) * (Z < .72); dos = lisse(.035, .015, abs(X)) * lisse(.5, .55, Z) * (1 - tete) * (1 - queue); return mel(mel(a, r, np.maximum(front, joue) * .8), r, dos * .8)
def noirblanc(): return mel(fond('#2b2a33'), '#f8f3ea', np.maximum.reduce([ventre, museau, poitrail, bas, liste]))
def calico():
    a = mel(fond('#faf4e8'), '#d9803a', lisse(.02, .08, B1) * lisse(.24, .34, Z)); a = mel(a, '#3a3238', lisse(.08, .14, bruit(3.6, 9.)) * lisse(.26, .36, Z)); g = tete * lisse(.66, .74, Z + B2 * .03); a = mel(a, '#d9803a', g * (X > .02)); a = mel(a, '#3a3238', g * (X < -.02)); a = mel(a, '#d9803a', queue * lisse(.0, .2, np.sin(Z * 22))); return mel(a, '#faf4e8', np.maximum.reduce([museau, liste, bas]))
def siamois(): masque = lisse(.24, .12, np.hypot(X, Z - .62)) * lisse(-.42, -.49, Y); return mel(fond('#efe2cb'), '#6b4c3d', np.maximum.reduce([masque, queue, lisse(.2, .08, Z), tete * lisse(.88, .93, Z)]) * .92)
ROBES = {'tigre': (lambda: tigre('#b08a62', '#5f4631', '#f1e3cb'), '#a8c84e', '#d98a80'), 'gris': (lambda: tigre('#98a0aa', '#5c636f', '#eef0f0'), '#e0b83c', '#c98a8a'), 'noirblanc': (noirblanc, '#8fd06a', '#e79a9a'), 'calico': (calico, '#d9b23a', '#e79a9a'), 'siamois': (siamois, '#6fb4e6', '#5c4238'), 'noir': (lambda: mel(fond('#34323c'), '#4b4856', lisse(.1, .4, B1)), '#f2c43c', '#4a3f48'),
    'roux': (lambda: tigre('#dd8a3e', '#a5541f', '#fbeed8'), '#7fbf5a', '#e08d84'),   # Misse, le chat de l'histoire de Stockholm
    'blanc': (lambda: mel(fond('#fbf6ec'), '#e6d8c2', np.maximum(queue * lisse(.62, .74, Z), lisse(.1, .5, B1) * .35)), '#5fb0de', '#eaa39c')}   # Tangyuan, le chat de l'histoire de Suzhou
from PIL import Image
os.makedirs(ICI + '/../personnages/robes', exist_ok=True)
for nom, (f, oeil, nez) in ROBES.items():
    a = f() * (1 + FIN * .1)[..., None]
    for k, c in ((OEIL, oeil), (PUPILLE, '#17131a'), (REFLET, '#ffffff'), (NEZ, nez), (OREILLE, '#e8aaa2' if nom != 'siamois' else '#a47868'), (MOUSTACHE, '#fffdf8')): a[Q == k] = hexa(c)
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)[::-1]); im.save(f'{ICI}/../personnages/robes/{nom}.jpg', quality=88)
mat = bpy.data.materials.new('minou'); mat.use_nodes = True; t = mat.node_tree.nodes.new('ShaderNodeTexImage'); im = Image.open(f'{ICI}/../personnages/robes/tigre.jpg').resize((8, 8)); im.save('/tmp/minou.png'); t.image = bpy.data.images.load('/tmp/minou.png'); mat.node_tree.links.new(t.outputs[0], mat.node_tree.nodes['Principled BSDF'].inputs['Base Color']); me.materials.clear(); me.materials.append(mat); me.attributes.remove(me.attributes['part'])
bpy.ops.export_scene.gltf(filepath=ICI + '/../personnages/modeles/minou.glb', export_format='GLB', use_selection=True, export_yup=True)
# planche de contrôle : python chats.py <image>
import sys
if len(sys.argv) > 1:
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y = 1200, 620; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.8, .85, .95, 1)
    for i, nom in enumerate(ROBES):
        q = o.copy(); q.data = me.copy(); sc.collection.objects.link(q); k = mat.copy(); k.node_tree.nodes['Image Texture'].image = bpy.data.images.load(f'{os.path.abspath(ICI)}/../personnages/robes/{nom}.jpg'); q.data.materials[0] = k; q.location = ((i % 3 - 1) * 1.25, 0, -(i // 3) * 1.25); q.rotation_euler = (0, 0, (.0, .6, -.8, .45, -.5, 1.2)[i % 6])
    bpy.data.objects.remove(o); l = bpy.data.lights.new('s', 'SUN'); l.energy = 3; ls = bpy.data.objects.new('s', l); ls.rotation_euler = (.7, .3, 0); sc.collection.objects.link(ls); c = bpy.data.cameras.new('c'); c.lens = 60; co = bpy.data.objects.new('c', c); co.location = (0, -7.2, .9); co.rotation_euler = (1.47, 0, 0); sc.collection.objects.link(co); sc.camera = co; sc.render.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)
